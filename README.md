# Lindung.ai

**A PII-safe RAG gateway for banking.** *Lindung* is Malay for "to protect".

Documents and questions pass through a masking layer before they reach a language model. The LLM and the vector store only ever see tokens such as `[NRIC_7F3A91]`, never the real values. Authorised staff can restore real values, and every access is audited.

> **Status: design phase + static app prototype.** The architecture is written and approved, and a clickable frontend prototype on synthetic sample data lives in `web/`. Backend services are not built yet. See the [design doc](docs/superpowers/specs/2026-12-12-lindung-ai-design.md).
>
> **This is a portfolio and learning project, not a certified or production system.** It makes no claim of PDPA or BNM compliance. It uses synthetic data only. Do not put real customer data into it.

## How it works

```
extraction → quality validation → masking → chunking → chunking validation → embed + index
 (trusted)      (trusted)         (trusted)   (untrusted zone: masked data only)
```

| Service | Stack | Role |
|---|---|---|
| `web` | Next.js, TypeScript, Tailwind, shadcn/ui | Login, documents, masked document view, chat, audit log |
| `core-java` | Java 21, Spring Boot 3, Spring Security, Spring Kafka, Flyway | API, auth and roles, PII detectors, element-wise masking, reveal |
| Oracle Free | PL/SQL (`PII_VAULT`, `PII_AUDIT`) | Encrypted token vault, documents, append-only audit trail |
| `extractor-python` | Python, FastAPI, Docling, local VLM (Ollama) | Extracts text, tables and image descriptions. Raw PII stays in the trusted zone. |
| `rag-python` | Python, FastAPI, LangChain, Qdrant, Ollama | Chunks, validates chunks, embeds, retrieves and answers, on masked data only |
| Kafka | Apache Kafka (KRaft) | Ingestion pipeline and audit events. Carries masked data only. |

Questions use a direct REST call instead of Kafka: the question is masked, answered from masked chunks, and restored only for authorised roles.

## Planned features

- Detection of Malaysian PII: NRIC, phone numbers, email, payment cards (Luhn-checked), bank account numbers
- Deterministic tokens, so the same value always maps to the same token across documents
- Encrypted vault with role-based reveal (`ANALYST`, `OFFICER`, `AUDITOR`, `ADMIN`) and a required reason for each reveal
- Quality validation after extraction, and chunk validation with a runtime **PII leak scan**
- Hierarchical chunking (Docling `HybridChunker`), with a comparison against recursive and semantic chunking
- Runs locally with `docker compose up`, using free local models

## Roadmap

1. Foundation: monorepo, Docker Compose, CI
2. Masking core: detectors, PL/SQL vault and audit, synthetic data
3. Extraction and quality validation
4. Ingestion pipeline over Kafka
5. RAG and retrieval
6. Question path, roles and reveal
7. Frontend
8. Polish: diagrams, chunking-strategy comparison, demo

## Limitations

- Regex-based detection will miss some PII. Names and other free-text PII are a stretch goal.
- Local LLMs and vision models are slower and weaker than hosted ones.
- Docling and the VLM are heavy on a laptop. The VLM step is optional.

## Landing page and app prototype

A static Next.js landing page and clickable sample-data app prototype (`/signup`, `/login`, `/app/*`) live in `web/` (Tailwind and shadcn/ui, no analytics, cookies or third-party requests).

```bash
cd web
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest, including copy-rule checks
npm run build    # static export to web/out
```

Deploying on Vercel: framework Next.js, root directory `web`, output directory `out`.

## Repository layout (planned)

```
services/core-java/
services/extractor-python/
services/rag-python/
web/
db/
docs/
docker-compose.yml
```

## License

To be decided.
