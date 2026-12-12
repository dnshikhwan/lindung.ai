# App Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A clickable prototype of the Lindung app in `web/`, on sample data, reachable from the landing page.

**Architecture:** Static-exported Next.js routes. All state is one pure reducer in `web/src/lib/app/`, held in React context and saved to `sessionStorage`. Screens only read state and dispatch actions, so a later API client can replace the store.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, shadcn (`base-nova`), Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-12-app-prototype-design.md`

## Global Constraints

- `output: "export"`: no server code, cookies, analytics or third-party requests; `node scripts/check-static-output.mjs out` passes.
- Read the relevant guide in `web/node_modules/next/dist/docs/` before writing Next.js code (`web/AGENTS.md`).
- Every app, login and signup screen shows the text `Sample data`.
- No password or email inputs, no file input, no free-text chat box.
- Roles are exactly `ANALYST`, `OFFICER`, `AUDITOR`, `ADMIN`.
- Copy passes `web/src/__tests__/forbidden.ts`; no name-detection claim.
- Follow `DESIGN.md`: viridian = masked or primary action, amber = raw personal data, every status has a text label, mono only for tokens, payloads and counters.
- Light and dark mode; no horizontal scroll at 360px.
- Synthetic data only.
- Branches start from `develop`; PRs target `develop`.

## Review Focus

1. Opening or refreshing an `/app` URL with no session: goes to `/login`, no crash (Task 2).
2. Switching account while values are revealed: raw values disappear (Task 6).
3. Reveal reason that is only spaces: refused, no audit entry (Tasks 1, 6).
4. `sessionStorage` blocked or holding bad JSON: the app starts fresh (Task 1).
5. Unknown `?id=`, or the same sample added twice: "not found" message; two distinct rows (Tasks 4, 5).

---

### Task 1: Sample data and store

**Files:**
- Create: `web/src/lib/app/types.ts`, `permissions.ts`, `samples.ts`, `reducer.ts`, `store.tsx`
- Test: `web/src/__tests__/app-reducer.test.ts`

**Interfaces (produces):**

```ts
export type Role = "ANALYST" | "OFFICER" | "AUDITOR" | "ADMIN";
export type DocStatus = "uploaded" | "masked" | "indexed" | "needs_review" | "failed";
export type PiiType = "NRIC" | "PHONE" | "EMAIL" | "CARD";
export type Segment = { text: string } | { token: string; type: PiiType };
export type Doc = { id: string; name: string; status: DocStatus; addedAt: string; segments: Segment[]; reason?: string };
export type Account = { id: string; name: string; role: Role; addedAt: string };
export type AuditAction = "LOGIN" | "UPLOAD" | "ASK" | "REVEAL" | "USER_ADDED" | "ROLE_CHANGED";
export type AuditEntry = { id: string; at: string; userName: string; role: Role; action: AuditAction; documentName?: string; reason?: string };
export type State = { workspace: string; accounts: Account[]; currentId: string | null; docs: Doc[]; audit: AuditEntry[] };
export type Action =
  | { type: "createWorkspace"; workspace: string; name: string }
  | { type: "login"; accountId: string }
  | { type: "logout" }
  | { type: "addSample"; sampleId: string }
  | { type: "advance"; docId: string }
  | { type: "ask"; questionId: string }
  | { type: "reveal"; questionId: string; reason: string }
  | { type: "addUser"; name: string; role: Role }
  | { type: "setRole"; accountId: string; role: Role };

export type Permission = "documents" | "upload" | "chat" | "reveal" | "audit" | "users";
export function can(role: Role, permission: Permission): boolean;
export function reducer(state: State, action: Action, now: string): State;
export const seedState: State; // one account per role, three indexed docs, one needs_review, one failed
export const SAMPLES: { id: string; name: string; segments: Segment[]; outcome: "indexed" | "needs_review" | "failed"; reason?: string }[];
export const QUESTIONS: { id: string; text: string; answer: Segment[]; sourceSampleId: string | null }[]; // one has null source
export const VAULT: Record<string, string>; // token -> synthetic raw value
export function AppStoreProvider(props: { children: React.ReactNode; initial?: State }): JSX.Element;
export function useStore(): { state: State; ready: boolean; dispatch(action: Action): void; me: Account | null };
```

Permissions: ANALYST = documents, upload, chat. OFFICER = ANALYST plus reveal. AUDITOR = audit. ADMIN = documents, upload, chat, audit, users.

- [ ] **Step 1: Write the failing tests**
  - `can` returns the table above for all 24 role/permission pairs.
  - `createWorkspace` gives one ADMIN account, signed in, with no docs and no audit entries.
  - `addSample` twice gives two docs with different ids, status `uploaded`; `advance` moves `uploaded` → `masked` → the sample's `outcome` (a `needs_review` or `failed` sample goes straight from `uploaded`).
  - `reveal` by OFFICER with reason `"Customer dispute"` appends a `REVEAL` entry with that reason; `reveal` by ANALYST, or with reason `"   "`, returns the same state object.
  - An action the current role lacks permission for returns the same state object.
  - Every token in `SAMPLES`, `seedState.docs` and `QUESTIONS` has a `VAULT` entry.
  - `AppStoreProvider` renders `seedState` accounts when `sessionStorage` holds `"{bad"` or when `getItem` throws.
- [ ] **Step 2:** `cd web && npm test` — new tests FAIL.
- [ ] **Step 3:** Implement. Storage key `lindung-prototype`; `ready` is false until storage has been read after mount.
- [ ] **Step 4:** `npm test` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype store and sample data`.

### Task 2: App shell

**Files:**
- Create: `web/src/app/app/layout.tsx`, `web/src/app/app/page.tsx`, `web/src/components/app/shell.tsx`, `web/src/components/app/guard.tsx`, `web/src/components/app/sample-badge.tsx`
- Test: `web/src/__tests__/app-shell.test.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `<AppShell>{children}</AppShell>`, `<Guard permission={Permission}>{children}</Guard>`, `<SampleBadge />`, `homeFor(role: Role): "/app/documents" | "/app/audit"`.

- [ ] **Step 1: Failing tests:** nav for ANALYST shows Documents and Chat only; AUDITOR shows Audit log only; ADMIN shows Documents, Chat, Audit log, Users. Header shows `Sample data` and an account switcher; choosing another account dispatches `login`. `Guard` without permission shows `Not available to your role` and not its children. With `currentId: null` and `ready: true`, the router replaces to `/login`. With JavaScript off, the page says `This screen needs JavaScript.` (`<noscript>`).
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. `/app` redirects client-side to `homeFor(role)`.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype app shell`.

### Task 3: Sign up and log in

**Files:**
- Create: `web/src/app/signup/page.tsx`, `web/src/app/login/page.tsx`, `web/src/components/app/signup-form.tsx`, `web/src/components/app/login-picker.tsx`
- Test: `web/src/__tests__/auth-screens.test.tsx`

**Interfaces:** Consumes Task 1 `createWorkspace`, `login`; Task 2 `homeFor`, `SampleBadge`.

- [ ] **Step 1: Failing tests:** signup has exactly two text inputs, `Workspace name` and `Your name`; submit with either blank does nothing; valid submit goes to `/app/documents` as ADMIN. Login lists one button per account with its role; choosing the auditor goes to `/app/audit`. Neither screen renders `input[type=password]` or `input[type=email]`. Both pass `FORBIDDEN`.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. Login offers the current workspace's accounts and a `Start over with the sample workspace` button.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype sign up and log in`.

### Task 4: Documents

**Files:**
- Create: `web/src/app/app/documents/page.tsx`, `web/src/components/app/documents-table.tsx`, `add-sample.tsx`, `status-label.tsx`
- Test: `web/src/__tests__/documents.test.tsx`

**Interfaces:** Produces `<StatusLabel status={DocStatus} />` with text `Uploaded`, `Masked`, `Indexed`, `Needs review`, `Failed`; `piiCount(doc: Doc): number` in `documents-table.tsx`.

- [ ] **Step 1: Failing tests:** columns Name, Status, PII found, Added; empty workspace shows `No documents yet` and the add button; adding a sample shows `Uploaded`, then with fake timers `Masked`, then `Indexed`; same sample twice gives two rows; `needs_review` and `failed` rows show `–` for PII found; no `input[type=file]`; passes `FORBIDDEN`.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. Advance every 1200 ms; a doc left mid-way by a reload resumes. Name links to `/app/document?id=<id>`. At 360px the table becomes stacked rows.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype documents screen`.

### Task 5: Document detail

**Files:**
- Create: `web/src/app/app/document/page.tsx`, `web/src/components/app/document-detail.tsx`, `masked-text.tsx`
- Test: `web/src/__tests__/document-detail.test.tsx`

**Interfaces:** Produces `<MaskedText segments={Segment[]} revealed={boolean} />` (tokens as viridian chips; when `revealed`, `VAULT` values in amber with the word `Raw`).

- [ ] **Step 1: Failing tests:** shows masked tokens and a count per PII type; never renders any `VAULT` value; `needs_review` and `failed` show `doc.reason`; unknown `?id=` shows `Document not found` with a link to Documents; `Ask about this document` links to `/app/chat?doc=<id>`.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. `useSearchParams` sits inside a `Suspense` boundary for static export.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype document detail`.

### Task 6: Chat and reveal

**Files:**
- Create: `web/src/app/app/chat/page.tsx`, `web/src/components/app/chat.tsx`, `reveal-form.tsx`
- Test: `web/src/__tests__/chat.test.tsx`

**Interfaces:** Consumes `QUESTIONS`, `MaskedText`, `ask`, `reveal`.

- [ ] **Step 1: Failing tests:** before asking, only suggested questions show; asking shows `Answering…`, then a masked answer with a source link; the null-source question shows `No matching document`; ANALYST sees `Only an officer can reveal values`; OFFICER must enter a reason (blank or spaces shows `Enter a reason`); a valid reason shows raw values; switching account hides them; no text input except the reason field.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. Revealed state is local to the component, keyed by account id, and never saved to storage. With `?doc=`, list questions for that document's sample first.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype chat and reveal`.

### Task 7: Audit log

**Files:**
- Create: `web/src/app/app/audit/page.tsx`, `web/src/components/app/audit-log.tsx`
- Test: `web/src/__tests__/audit-log.test.tsx`

- [ ] **Step 1: Failing tests:** columns Time, User, Role, Action, Document, Reason, newest first; filters for user, action and date narrow rows; no entries shows `Nothing recorded yet`; filters with no match show `No entries match`; ANALYST gets `Not available to your role`; no `VAULT` value appears.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. `seedState.audit` has at least five entries over two dates.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype audit log`.

### Task 8: Users

**Files:**
- Create: `web/src/app/app/users/page.tsx`, `web/src/components/app/users.tsx`
- Test: `web/src/__tests__/users.test.tsx`

- [ ] **Step 1: Failing tests:** columns Name, Role, Added; adding `Aina` as OFFICER adds a row and a `USER_ADDED` entry; blank name does nothing; changing a role adds `ROLE_CHANGED`; your own role cannot be changed; non-ADMIN gets `Not available to your role`.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test && npm run build` — PASS.
- [ ] **Step 5:** Commit `feat(web): add prototype users screen`.

### Task 9: Landing page entry points

Do this last, so the buttons never lead nowhere.

**Files:**
- Modify: `web/src/components/landing/header.tsx`, `hero.tsx`, `footer.tsx`, `web/src/lib/content.ts`, `web/src/__tests__/hero.test.tsx`, `PRODUCT.md`, `.impeccable/surfaces/web-src-app-page-tsx.md`, `README.md`

**Interfaces:** `hero.cta` becomes `"Sign up"`.

- [ ] **Step 1: Failing tests:** header has `Log in` → `/login` and `Sign up` → `/signup`, visible at 360px, and no GitHub link; hero primary link is `Sign up` → `/signup`; footer keeps the GitHub link; theme toggle stays.
- [ ] **Step 2:** `npm test` — FAIL.
- [ ] **Step 3:** Implement. Below `sm`, hide `How it works` and `Roadmap` to make room. Update the "single CTA" wording in `PRODUCT.md` and the surface brief to Sign up, with GitHub in the footer.
- [ ] **Step 4:** `npm run lint && npm test && npm run build && node scripts/check-static-output.mjs out` — PASS. Click through sign up → add document → add officer → ask → reveal → audit log at 360px and 1280px, light and dark.
- [ ] **Step 5:** Commit `feat(web): lead the landing page into the prototype`.
