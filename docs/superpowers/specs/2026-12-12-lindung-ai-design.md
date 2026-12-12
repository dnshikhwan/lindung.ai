# Lindung.ai — Design

Date: 2026-12-12
Status: approved by the owner in conversation (architecture); frontend stack added at the same time.
Size: full project, built in phases.

## 1. Intent and why

Lindung.ai is a **PII-safe RAG gateway for banking**. Customer documents and questions pass through a masking layer, so the LLM and the vector store only ever see tokens such as `[NRIC_7F3A91]`, never real values. Authorised staff can restore real values, and every access is audited.

The owner is building it as a **portfolio project to get hired as an AI engineer or backend engineer at a large Malaysian company or bank** (CIMB, Maybank, RHB and similar). Current job ads (December 2026) ask for: Java and Spring Boot, Oracle and PL/SQL, Kafka, Docker/Kubernetes, cloud basics, and for AI roles Python, LangChain, RAG, vector databases, and *data privacy, governance and compliance*. The project is chosen so each of those shows up in something real, and PII handling is the differentiator.

The project is a demonstration. It is not a certified or production system.

## 2. Goals, non-goals, anti-goals

**Goals**
- A working end-to-end demo: upload a document, watch it get masked and indexed, ask questions in a chat, and see answers without PII. Then reveal real values as an authorised user, with the access logged.
- Show skills from the ads: Java/Spring Boot, Oracle PL/SQL, Kafka, Python/LangChain RAG, Docker, tests, CI.
- A clear README and architecture diagram that a recruiter can understand in two minutes.

**Non-goals**
- Production-grade security certification, PDPA or BNM compliance claims.
- Real customer data, multi-tenant SaaS, high availability, Kubernetes manifests (optional later).
- Best-in-class PII detection. Structured PII is in scope for v1. Free-text names are a stretch goal.

**Anti-goals (failure even if it "works")**
- Any real or raw PII reaching the RAG service, the vector store, the LLM, Kafka topics or logs. Raw PII may exist only inside the **trusted zone** (core-java, extractor-python, Oracle), and any model used there (the VLM) must run locally.
- Real or personal data committed to the public repo. Only synthetic data.
- The README claiming the project is compliant or secure for real use.

## 3. Constraints

- Public GitHub repo `dnshikhwan/lindung.ai` (currently empty), cloned to `C:\Users\User\dev\project\lindung.ai`.
- Must run locally with `docker compose up`, at no cost (no paid LLM APIs required).
- Windows 11 development machine.
- Synthetic data only.

## 4. Approaches considered

1. **Java only** (Spring Boot, LangChain4j, Oracle). Most coherent bank stack. Rejected: the CIMB ads want Python and LangChain, and LangChain4j is less known.
2. **Python only** (FastAPI, LangChain). Best match to the AI ads. Rejected: drops Java and PL/SQL, which the owner wants and which the bank ads want.
3. **Hybrid (chosen):** Java and Oracle for masking, auth and audit; Python and LangChain for RAG; Kafka between them for ingestion. Covers both skill sets and mirrors how banks run AI next to core systems. Costs more work.

On messaging: Kafka was compared with a simple queue (BullMQ-style) and plain REST. Kafka is used for the **ingestion pipeline** (several stages, audit trail, replay when masking rules change). Questions use **direct REST calls** because a waiting user needs a reply. A simple queue would be enough for a small real system. Kafka is chosen deliberately because the ads ask for it.

## 5. Architecture

```
                         ┌──────────────── Next.js + shadcn/ui ───────────────┐
                         │ login · documents · doc detail · chat · audit log  │
                         └───────────────────────────┬────────────────────────┘
                                                     │ REST (JWT)
  ═══════ TRUSTED ZONE (raw PII allowed) ═══════
                                          ┌──────────▼──────────┐   REST   ┌──────────────────┐
                                          │  core-java          │◄────────►│ extractor-python │
                                          │  Spring Boot        │ (internal)│ Docling + local  │
                                          │  API + auth + mask  │          │ VLM (Ollama)     │
                                          └──┬────────┬──────┬──┘          └──────────────────┘
                      JDBC (PL/SQL pkgs)     │        │      │
                          ┌──────────────────▼┐   Kafka     │
                          │ Oracle Free       │ (masked     │
                          │ vault, docs,audit │  only)      │
                          └───────────────────┘   │         │
  ═══════ UNTRUSTED ZONE (masked data only) ═════ │ ════════│═══════════════
                                                  │         │ REST (masked text only)
                                                  │  ┌──────▼─────────────┐
                                                  └─►│ rag-python         │
                                                     │ FastAPI+LangChain  │
                                                     │ Qdrant + Ollama    │
                                                     └────────────────────┘
```

### Services

**web** (Next.js, App Router, TypeScript, Tailwind, shadcn/ui)
- Talks only to core-java. Never to RAG, Kafka or Oracle.
- Pages: Login; Documents (upload, status per document: uploaded → masked → indexed); Document detail (masked text with highlighted tokens and a count by PII type); Chat (question, masked answer, citations, and a Reveal button for authorised roles that asks for a reason); Audit log (filters by user, action, date; visible to auditors and admins).
- Auth: core-java issues a JWT. Next.js keeps it in an httpOnly cookie and calls the API from server actions or route handlers. Owner's call to review.

**core-java** (Java 21, Spring Boot 3, Spring Security, Flyway, Spring Kafka)
- Public API: auth, document upload and status, chat, reveal, audit queries.
- PII detectors in Java (regex plus validation): Malaysian NRIC (`YYMMDD-PB-####`, with date validity), Malaysian mobile and landline numbers, email, payment card numbers (Luhn), bank account numbers (digit patterns with context keywords). Each detector is a small class behind a common interface so more can be added.
- Consumes `doc.uploaded`, calls extractor-python, runs quality validation, masks the structured document **element by element** (paragraphs, table cells, image captions), writes the masked document to Oracle, publishes `doc.masked`.
- Question path: masks the question, calls rag-python, restores tokens in the answer only if the caller's role and a reason allow it.
- Roles: `ANALYST` (sees masked output only), `OFFICER` (may reveal, with reason), `AUDITOR` (audit log only, no reveal), `ADMIN` (users and settings).

**Oracle Free + PL/SQL** (image `gvenzl/oracle-free`, schema managed by Flyway)
- Package `PII_VAULT`: `tokenize(type, value)`, `detokenize(token, user, reason)`, `mask_batch(...)` for masking existing rows in a table, token lookup and counts.
- Tokens are **deterministic** (keyed HMAC of the normalised value), so the same value always yields the same token. This keeps retrieval consistent across documents. Original values are stored **encrypted** (`DBMS_CRYPTO`, AES-256) with the key supplied by environment variable, not stored in the database.
- Package `PII_AUDIT`: append-only audit writes. Triggers or grants prevent updates and deletes on the audit table.
- Tables: `documents` (raw text encrypted), `documents_masked`, `pii_vault`, `audit_log`, `users`.

**extractor-python** (Python 3.12, FastAPI, Docling, local VLM through Ollama)
- Trusted zone. Receives a file from core-java over an internal REST call and returns a structured Docling document (JSON): text, headings, tables, and VLM-written descriptions of images. It does not use Kafka, Qdrant or any hosted model, and it has no Oracle access (core-java stores its output).
- The VLM step sits behind a configuration flag so the demo still works on machines that cannot run a vision model.

**rag-python** (Python 3.12, FastAPI, LangChain, Qdrant client)
- Consumes `doc.masked` (a masked Docling document): chunk, validate chunks, embed, upsert into Qdrant, publish `doc.indexed`.
- `POST /query`: retrieve masked chunks, call the LLM, return masked answer and source chunk ids.
- Never receives raw PII. Has no database credentials for Oracle.
- LLM and embeddings through Ollama (local, free) behind a thin interface so a hosted model can replace it.

**Kafka** (Apache Kafka in KRaft mode in Docker)
- Topics: `doc.uploaded` (carries the document id only, **not** the raw file or text, which stay in the trusted zone), `doc.masked` (carries the masked structured document, which is safe), `doc.indexed`, `audit.events`, and dead-letter topics per consumer.
- Consumer groups: masking, indexer, and a separate group that reads `audit.events` into the audit table.

**Qdrant**: vector store. Chosen over pgvector to avoid a second SQL database and because it is commonly named in ads.

### Data flows

Ingestion (see "Ingestion pipeline and chunking" below): web upload → core-java stores the raw file (encrypted) → `doc.uploaded` → extraction → quality validation → element-wise masking via `PII_VAULT` → `doc.masked` → rag-python chunks, validates chunks, embeds, indexes → `doc.indexed` → status updates in UI.

Question: web → core-java (auth) → mask question → rag-python `/query` (masked) → masked answer → core-java returns it. If the user clicks Reveal and has the OFFICER role, core-java detokenises through `PII_VAULT.detokenize`, which writes the audit record, and returns the restored text.

## 5a. Ingestion pipeline and chunking

The owner uses this pipeline at work, and it is adopted here with a trust boundary added:

```
extraction → quality validation → masking → chunking → chunking validation → embed + index
 (trusted)      (trusted)         (trusted)   (untrusted, masked data only)
```

1. **Extraction** (extractor-python): Docling for text, headings and tables; a **local** VLM for images (descriptions become text). Raw output stays in the trusted zone.
2. **Quality validation** (core-java, on raw output): reject or flag as "needs review" for empty or very short text, high garbled or non-printable ratio, pages with no content, broken table structure, and empty image descriptions. Status and reason are visible in the UI.
3. **Masking** (core-java + `PII_VAULT`): runs on the **structured document, element by element**, so structure survives for the chunker. Masking comes *before* chunking so that PII split across a chunk boundary cannot escape detection.
4. **Chunking** (rag-python): Docling `HybridChunker` (hierarchical and structure-aware) is the default. It keeps headings with their text and table rows with their headers. Recursive splitting is the fallback for unstructured text. The strategy is configurable per document type.
5. **Chunking validation** (rag-python): size within the embedding model's limit (measured on masked text, since tokens add length); no empty or duplicate chunks; table chunks keep their header; no token such as `[NRIC_7F3A91]` split across chunks; and a **PII leak scan** that runs the detectors over every chunk and requires zero hits. A failed chunk batch goes to the dead-letter topic and the document is marked failed.
6. **Embed and index:** `nomic-embed-text` through Ollama; Qdrant point ids derived from `doc_id + chunk_index`, and a document's old points are deleted before re-indexing, so retries and replays are idempotent. Each chunk carries metadata: `doc_id`, `chunk_index`, page, the tokens it contains, and PII counts by type.

**Retrieval:** cosine similarity, top 4 to 5 chunks. The question is masked with the same deterministic tokens; if it contains a token, the search filters to chunks containing that token, because embeddings match opaque ids poorly.

**Chunking strategies considered:** fixed-length (baseline only; cuts tables and sentences), recursive (fallback), hierarchical/structure-aware (default), semantic (slower, and embeddings treat tokens as noise), parent-child and sentence-window (better answers, more storage and complexity), contextual or late chunking (needs LLM calls). Phase 7 compares hierarchical, recursive and semantic on a small synthetic question set and records the results in the README.

## 6. Decisions made by the owner

- Name: Lindung.ai (Malay *lindung*, "to protect").
- Services: a PII masking service and a RAG service, connected through Kafka.
- Stack: Java, Spring Boot, PL/SQL (Oracle), LangChain, Next.js, shadcn/ui.
- Ingestion pipeline: extraction (Docling for text and tables, VLM for images) → quality validation → chunking → chunking validation, as used in the owner's work. Chunking strategies (fixed, hierarchical, semantic and others) are to be compared.
- Synthetic data only, free or local LLM, public repo.

## 7. Decisions made by the designer (owner may change)

- RAG in Python rather than LangChain4j, to match the ads.
- Direct REST for the question path; Kafka only for ingestion and audit.
- Raw files and text stay in the trusted zone (encrypted in Oracle); Kafka never carries raw PII.
- Extraction runs in a separate Python service in the trusted zone, because Docling is Python and needs the raw file. The VLM must be local.
- Masking happens before chunking, on the structured document, element by element.
- Hierarchical chunking (`HybridChunker`) as the default, recursive as fallback.
- Deterministic tokens, encrypted vault, key from environment.
- Qdrant, Ollama, Flyway, Testcontainers, GitHub Actions.
- One monorepo: `services/core-java`, `services/rag-python`, `web`, `db`, `docs`, `docker-compose.yml`.
- Names, addresses and other free-text PII are a stretch goal, not v1.
- Role set (ANALYST, OFFICER, AUDITOR, ADMIN) and the JWT-in-httpOnly-cookie approach.

## 8. Phases

1. **Foundation:** monorepo, Docker Compose with Oracle, Kafka, Qdrant, Ollama; Flyway baseline; CI skeleton.
2. **Masking core:** detectors, `PII_VAULT` and `PII_AUDIT` packages, unit and integration tests, synthetic data generator (including synthetic PDFs, tables and images).
3. **Extraction and quality validation:** extractor-python with Docling and the optional local VLM, quality checks, "needs review" status.
4. **Ingestion pipeline:** upload API, Kafka flow through masking, chunking, chunking validation and indexing, dead-letter handling.
5. **RAG:** retrieval with token filter, `/query`, citations.
6. **Question path and reveal:** auth and roles, masked question, reveal with reason, audit.
7. **Frontend:** the pages above in Next.js and shadcn/ui.
8. **Polish:** README with diagram and screenshots, chunking-strategy comparison, test report, demo script, optional extras (name detection, masking recall evaluation, Kubernetes manifests).

## 9. Testing and quality

- Detector tests with valid and invalid samples per PII type, including edge cases (NRIC with an invalid date, Luhn failures).
- A **leak test** that runs the full pipeline on synthetic documents and asserts no raw synthetic PII appears in Kafka messages, Qdrant payloads, rag-python logs or LLM prompts. This is the project's key test.
- PL/SQL package tests (utPLSQL or JUnit through JDBC), Testcontainers for Kafka and Oracle, pytest for rag-python, and basic frontend tests.
- GitHub Actions runs the lot.

## 10. Left to the builder

Package and class naming, detector regex details, chunk size and overlap, prompt wording, exact table columns and indexes, UI layout details within the pages listed, and the exact test tooling for PL/SQL.

## 11. Risks

- **Oracle Free image size and start time** on a Windows machine with Docker. Fall back to documenting the setup if resources are tight.
- **Local LLM quality and speed** on a laptop. Keep models small and make the model name configurable.
- **Scope.** This is a lot. The phases are ordered so the project is demonstrable after phase 6 even if the frontend is basic.
- **Docling and VLM weight.** Both are heavy on a laptop. The VLM is behind a flag, and the demo must work with text and tables only.
- **Docling JSON schema.** Core-java has to walk it to mask elements, and the schema can change between Docling versions. Pin the version.
- **Trusted zone is larger.** A Python service now handles raw PII, so the README must state the boundary and the "local models only" rule clearly.
- **Detection recall.** Regex will miss things. The README should say so plainly.
