# Lindung.ai Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and prepare for deployment a static, accessible landing page for Lindung.ai in `web/`.

**Architecture:** A Next.js App Router site exported statically. All copy lives in `web/src/lib/content.ts`, which tests scan for forbidden claims. Each page section is its own small component under `web/src/components/landing/`.

**Tech Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, `next-themes`, `lucide-react`, Vitest, React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-12-landing-page-design.md` (parent: `docs/superpowers/specs/2026-12-12-lindung-ai-design.md`)

## Global Constraints

- Work on a feature branch `feature/landing-page` created from `develop`. Commit often. Do not push to `main`.
- App lives in `web/`. Monorepo, no Nx or Turborepo.
- Static output (`output: "export"`). No server code, API routes, forms, analytics, cookies or third-party requests (no Google Fonts, no external scripts or images).
- Forbidden words in visible copy (case-insensitive): `demo`, `try it`, `secure`, `compliant`, `certified` (except the exact footer line), `trusted by`, `in development`, `guarantee`.
- Must not claim name detection. Detected types listed: IDs, phone numbers, emails, card numbers.
- Primary and only call to action: "View on GitHub" → `https://github.com/dnshikhwan/lindung.ai`.
- Footer line exactly: `Open source. Synthetic data only. Not a certified product.`
- Before/after example uses fake data exactly as in the spec.
- Light and dark mode, system preference by default. Responsive from 360px wide.
- Node 26 and npm 12 are installed locally.

## Review Focus

- Mobile (360px): no horizontal scroll; the before/after example wraps instead of overflowing.
- No-JavaScript visit: all content still renders (page is static; theme toggle may be inert).
- Dark mode: text and the highlighted tokens keep readable contrast.
- Reduced-motion users: no animation runs.
- Accessibility: one `h1`, ordered headings, every link and button has an accessible name, theme toggle has a label, skip-to-content link works.
- Copy drift: a later edit adds a forbidden claim; the content test must fail.
- Network: the built HTML references no external origin.

---

## File Structure

```
web/
  package.json, tsconfig.json, next.config.ts, postcss/tailwind config, components.json
  vitest.config.ts, vitest.setup.ts
  src/app/layout.tsx          # html shell, metadata, ThemeProvider, skip link
  src/app/page.tsx            # composes sections
  src/app/globals.css
  src/lib/content.ts          # all copy and data
  src/components/ui/          # shadcn: button, card
  src/components/theme-toggle.tsx
  src/components/landing/header.tsx
  src/components/landing/hero.tsx
  src/components/landing/problem.tsx
  src/components/landing/how-it-works.tsx   # includes MaskExample
  src/components/landing/principles.tsx
  src/components/landing/roadmap.tsx
  src/components/landing/footer.tsx
  src/__tests__/*.test.tsx
.github/workflows/web.yml     # path-filtered CI for web/
```

---

### Task 1: Scaffold `web/` with test tooling

**Files:**
- Create: everything under `web/` from the tools below; `web/vitest.config.ts`, `web/vitest.setup.ts`, `web/src/__tests__/smoke.test.tsx`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm run lint`, `npm test` (Vitest, jsdom) in `web/`; shadcn `Button` and `Card` in `web/src/components/ui/`; path alias `@/` → `web/src/`.

- [ ] **Step 1:** Create the branch: `git switch develop && git switch -c feature/landing-page`.
- [ ] **Step 2:** Scaffold with `npx create-next-app@latest web` (TypeScript, Tailwind, ESLint, App Router, `src/` dir, alias `@/*`, no Turbopack prompts that require login). Run `npx shadcn@latest init` inside `web/` then `npx shadcn@latest add button card`.
- [ ] **Step 3:** Install `next-themes lucide-react` and dev dependencies `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`. Add `"test": "vitest run"` to `package.json`. Configure `vitest.config.ts` (jsdom, `@` alias, setup file importing `@testing-library/jest-dom/vitest`).
- [ ] **Step 4:** Set `output: "export"` and `images: { unoptimized: true }` in `next.config.ts`. Remove any `next/font/google` usage from the scaffold; use the system font stack in `globals.css`.
- [ ] **Step 5:** Write `smoke.test.tsx`: render a `<Button>Hello</Button>` and assert `getByRole("button", { name: "Hello" })` is in the document.
- [ ] **Step 6:** Run `npm test` in `web/`. Expected: 1 passed. Run `npm run build`. Expected: succeeds and creates `web/out/`.
- [ ] **Step 7:** Add `web/node_modules`, `web/.next`, `web/out` to the root `.gitignore`. Commit: `git commit -m "feat(web): scaffold Next.js app with shadcn and Vitest"`.

---

### Task 2: Content module with copy rules

**Files:**
- Create: `web/src/lib/content.ts`, `web/src/__tests__/content.test.ts`

**Interfaces:**
- Produces from `content.ts`:
  - `GITHUB_URL: string` (`https://github.com/dnshikhwan/lindung.ai`)
  - `FOOTER_NOTE: string` (the exact footer line)
  - `hero: { headline: string; subline: string; cta: string }`
  - `problem: { title: string; body: string }`
  - `steps: { title: "Mask" | "Ask" | "Restore"; body: string }[]` (three items, in that order)
  - `example: { before: string; after: string }` (strings exactly as in the spec)
  - `principles: { title: string; body: string }[]` (four items)
  - `roadmap: { name: string; status: "done" | "planned" }[]` (eight items, in spec order, only the first is `done`)
  - `allCopy(): string` returns every user-visible string joined, excluding `FOOTER_NOTE`.

- [ ] **Step 1: Write the failing tests** in `content.test.ts`:
  - `GITHUB_URL` equals `https://github.com/dnshikhwan/lindung.ai`.
  - `FOOTER_NOTE` equals `Open source. Synthetic data only. Not a certified product.`
  - `allCopy()` matches none of the forbidden words from Global Constraints (one assertion per word, case-insensitive).
  - `allCopy()` does not match `/\bnames?\b/i` as a detected type: assert `hero.subline` and `steps` text contain neither "name" nor "names".
  - `steps.map(s => s.title)` equals `["Mask","Ask","Restore"]`.
  - `example.before` contains `900101-14-5678`; `example.after` contains `[NRIC_7F3A91]`, `[PHONE_2C44D0]`, `[CARD_B81E05]` and none of the raw digits `900101`, `5678`, `4111`.
  - `roadmap` has 8 entries; only `roadmap[0].status === "done"`.
- [ ] **Step 2:** Run `npm test -- content` in `web/`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `content.ts` exporting the values above. Copy follows the spec's Content section; hero headline `Use AI on your documents without exposing personal data.`; roadmap names in order: Design, Foundation, Masking core, Extraction, Ingestion pipeline, RAG, Roles and reveal, App UI.
- [ ] **Step 4:** Run `npm test -- content`. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "feat(web): add landing page content with copy rule tests"`.

---

### Task 3: Layout, header, theme toggle, hero

**Files:**
- Create: `web/src/components/theme-toggle.tsx`, `web/src/components/landing/header.tsx`, `web/src/components/landing/hero.tsx`, `web/src/__tests__/hero.test.tsx`
- Modify: `web/src/app/layout.tsx`, `web/src/app/globals.css`

**Interfaces:**
- Consumes: `hero`, `GITHUB_URL` from `@/lib/content`.
- Produces: `<Header />`, `<Hero />` (no props); `<ThemeToggle />` renders a button with accessible name `Toggle theme`. `layout.tsx` wraps children in `next-themes` `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`), sets `<html lang="en" suppressHydrationWarning>`, sets metadata (title `Lindung.ai — Use AI without exposing personal data`, description from `hero.subline`), and renders a first-in-DOM skip link `Skip to content` targeting `#main`.

- [ ] **Step 1: Write failing tests** in `hero.test.tsx`:
  - `Hero` renders exactly one `h1` whose text equals `hero.headline`.
  - It renders a link named `View on GitHub` with `href` equal to `GITHUB_URL`.
  - `Header` renders links named `How it works`, `Roadmap`, `GitHub`, and a button named `Toggle theme`.
- [ ] **Step 2:** Run `npm test -- hero`. Expected: FAIL.
- [ ] **Step 3:** Implement the components and layout. Header is sticky with anchor links `#how-it-works` and `#roadmap`. Hero uses shadcn `Button asChild` around an `<a>` with `target="_blank"` and `rel="noreferrer"`.
- [ ] **Step 4:** Run `npm test -- hero`. Expected: PASS. Run `npm run dev`, open the page, and check light and dark mode by eye.
- [ ] **Step 5:** Commit: `git commit -m "feat(web): add layout, header, theme toggle and hero"`.

---

### Task 4: Problem and How it works (with the before/after example)

**Files:**
- Create: `web/src/components/landing/problem.tsx`, `web/src/components/landing/how-it-works.tsx`, `web/src/__tests__/how-it-works.test.tsx`

**Interfaces:**
- Consumes: `problem`, `steps`, `example` from `@/lib/content`.
- Produces: `<Problem />`, `<HowItWorks />`. `HowItWorks` has `id="how-it-works"` and an internal `MaskExample` that shows `example.before` and `example.after` in `<code>` blocks that wrap (`whitespace-pre-wrap break-words`), each labelled `Before` and `After`. Tokens in the after text are highlighted by wrapping each `[TYPE_HEX]` match in a `<mark>`.

- [ ] **Step 1: Write failing tests:**
  - `HowItWorks` renders three step headings in the order Mask, Ask, Restore (`h3`).
  - The `After` block contains three `mark` elements with text `[NRIC_7F3A91]`, `[PHONE_2C44D0]`, `[CARD_B81E05]`.
  - The `Before` block contains no `mark` elements.
  - `Problem` renders `problem.title` as an `h2`.
- [ ] **Step 2:** Run `npm test -- how-it-works`. Expected: FAIL.
- [ ] **Step 3:** Implement. Splitting the after string on `/(\[[A-Z]+_[0-9A-F]+\])/` to build the highlighted spans is enough.
- [ ] **Step 4:** Run the test. Expected: PASS. Check the example at 360px width in the browser devtools: no horizontal scroll.
- [ ] **Step 5:** Commit: `git commit -m "feat(web): add problem and how-it-works sections"`.

---

### Task 5: Principles, roadmap and footer

**Files:**
- Create: `web/src/components/landing/principles.tsx`, `web/src/components/landing/roadmap.tsx`, `web/src/components/landing/footer.tsx`, `web/src/__tests__/sections.test.tsx`

**Interfaces:**
- Consumes: `principles`, `roadmap`, `GITHUB_URL`, `FOOTER_NOTE` from `@/lib/content`.
- Produces: `<Principles />`, `<Roadmap />` (with `id="roadmap"`), `<Footer />`. Roadmap renders an ordered list; each item shows its name and a text status (`Done` or `Planned`), not colour alone.

- [ ] **Step 1: Write failing tests:**
  - `Principles` renders four items.
  - `Roadmap` renders eight list items; exactly one contains the text `Done`; seven contain `Planned`.
  - `Footer` contains the exact `FOOTER_NOTE` text and a link to `GITHUB_URL`.
- [ ] **Step 2:** Run `npm test -- sections`. Expected: FAIL.
- [ ] **Step 3:** Implement the three components with shadcn `Card` where it fits.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "feat(web): add principles, roadmap and footer"`.

---

### Task 6: Assemble the page, accessibility and no-network checks

**Files:**
- Modify: `web/src/app/page.tsx`
- Create: `web/src/__tests__/page.test.tsx`, `web/scripts/check-static-output.mjs`

**Interfaces:**
- Consumes: all section components.
- Produces: `page.tsx` renders `<Header />`, then `<main id="main">` containing Hero, Problem, HowItWorks, Principles, Roadmap, then `<Footer />`. `check-static-output.mjs <dir>` reads every `.html` in `<dir>` and exits non-zero if any `src`, `href`, or `url(` references an `http(s)://` origin other than `github.com/dnshikhwan/lindung.ai`.

- [ ] **Step 1: Write failing tests** in `page.test.tsx`:
  - The page has exactly one `h1`.
  - Heading levels never skip (for example no `h3` before an `h2`).
  - Every `a` and `button` has a non-empty accessible name.
  - Rendered text matches none of the forbidden words (reuse the list from `content.test.ts`; export it from a small test helper `web/src/__tests__/forbidden.ts`).
- [ ] **Step 2:** Run `npm test -- page`. Expected: FAIL.
- [ ] **Step 3:** Compose `page.tsx`. Add `@media (prefers-reduced-motion: reduce)` rules to `globals.css` that disable transitions and animations.
- [ ] **Step 4:** Run `npm test`. Expected: all pass. Run `npm run build`, then `node scripts/check-static-output.mjs out`. Expected: exit code 0 and the message `no external origins`.
- [ ] **Step 5:** Run `npm run lint`. Expected: no errors. Open the built site (`npx serve out`) and check at 360px and 1280px, in light and dark mode, and with JavaScript disabled in devtools: all content is visible.
- [ ] **Step 6:** Commit: `git commit -m "feat(web): assemble landing page with accessibility and static output checks"`.

---

### Task 7: CI and deployment preparation

**Files:**
- Create: `.github/workflows/web.yml`
- Modify: `README.md` (add a short "Landing page" section)

**Interfaces:**
- Produces: a workflow that runs on pushes and pull requests touching `web/**` or the workflow file; steps: checkout, setup Node, `npm ci`, `npm run lint`, `npm test`, `npm run build`, `node scripts/check-static-output.mjs out`, all with `working-directory: web`.

- [ ] **Step 1:** Write the workflow with path filters for `web/**`. Pin Node to a version that matches local (26).
- [ ] **Step 2:** Add to the README a "Landing page" section: how to run (`cd web && npm install && npm run dev`) and the Vercel settings (framework Next.js, root directory `web`, output `out`). Do not add a live URL yet.
- [ ] **Step 3:** Push the branch: `git push -u origin feature/landing-page`. Expected: the workflow runs and passes on GitHub (check with `gh run list --branch feature/landing-page`).
- [ ] **Step 4:** Open a pull request into `develop` (`gh pr create --base develop`). Do not merge or deploy.
- [ ] **Step 5 (needs the owner's confirmation first):** Deploy to Vercel with root directory `web`. Only after the owner says yes, because this makes the page public. Then add the live URL to the README in a follow-up commit.

---

## Self-review notes

- Spec coverage: header, hero, problem, how it works with the example, principles, roadmap and footer are in Tasks 3 to 5; forbidden-claim rules and the name-detection rule are in Task 2; static, no-network and accessibility checks in Task 6; hosting and the confirm-before-deploy rule in Task 7.
- The spec's roadmap has eight items and only Design is done; Task 2 pins both.
- Types: `steps`, `example`, `roadmap`, `principles`, `GITHUB_URL`, `FOOTER_NOTE` are named identically in Task 2's interface and the later tasks that consume them.
