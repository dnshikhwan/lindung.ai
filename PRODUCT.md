# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone who wants to use AI assistants on real documents (customer records, case files, statements, operational docs) without exposing personal data to third-party prompts, logs, or servers. Not limited to banking; banking is one example.

## Product Purpose

Lindung.ai is an open-source privacy layer that sits between your documents and AI models. It replaces IDs, phone numbers, emails, and card numbers with deterministic-format tokens before an AI model sees anything, lets the AI answer questions and summarise on masked text, and lets authorised people restore real values afterwards with a recorded reason in an audit log. The landing page exists to make a visitor understand what Lindung.ai does and how in under a minute, framed with flagship SaaS marketing clarity and craft, leading to **Sign up** (`/signup`) — with **Log in** (`/login`) in the header and **GitHub** in the footer.

## Positioning

Mask -> Ask -> Restore with local models by default, raw data kept in a trusted zone, and audited role-gated reveals — open source and inspectable by design, without requiring users to trust a black-box hosted proxy.

## Operating Context

Visitors arrive via GitHub, developer/tech sharing, or direct link on desktop (1280px+) or mobile (360px+), in light or dark system themes, sometimes with JavaScript disabled or `prefers-reduced-motion` enabled. The landing page is hosted as a static export in `web/` and will later become the public `/` route of the full web application.

## Capabilities and Constraints

- Static export (`output: "export"` in Next.js App Router, Tailwind CSS v4, shadcn/ui Base UI `base-nova`, `next-themes`, `lucide-react`).
- Zero server code, forms, waitlists, analytics, cookies, or third-party network requests (no Google Fonts, CDNs, or external images; verified by `node scripts/check-static-output.mjs out`).
- Primary CTA: **Sign up** (`/signup`), with **Log in** (`/login`) in the header and **GitHub** (`https://github.com/dnshikhwan/lindung.ai`) in the footer.
- Forbidden words in visible copy (test-enforced, case-insensitive): `demo`, `try it`, `secure`, `compliant`, `certified` (except in the exact footer line), `trusted by`, `in development`, `guarantee`.
- Must not claim name detection; detected types are strictly IDs, phone numbers, emails, and card numbers.
- Exact footer honesty line: `Open source. Synthetic data only. Not a certified product.`
- Before/after example uses fake synthetic data only (`900101-14-5678`, `012-345 6789`, `4111 1111 1111 1111` -> `[NRIC_7F3A91]`, `[PHONE_2C44D0]`, `[CARD_B81E05]`).
- Roadmap lists 8 phases in order (`Design` done; `Foundation`, `Masking core`, `Extraction`, `Ingestion pipeline`, `RAG`, `Roles and reveal`, `App UI` planned).
- Must render all content with JavaScript disabled and respect `prefers-reduced-motion`.

## Brand Commitments

- Name: **Lindung.ai** ("Lindung" means protect/shelter).
- Character and mark: Perisai, a shield with a face. Brand colour: indigo; amber means raw personal data.
- Craft bar: flagship SaaS marketing polish (Vercel, Spotify, Netflix level of visual authority and rhythm), open to distinct visual worlds.
- Light and dark mode required, defaulting to system preference.

## Evidence on Hand

- Product and landing page specs: `docs/superpowers/specs/2026-12-12-landing-page-design.md`, `docs/superpowers/plans/2026-12-12-landing-page.md`.
- Verified copy module and automated test suite: `web/src/lib/content.ts`, `web/src/__tests__/*.test.ts(x)`.
- Absences not to fabricate: no live backend product (the clickable app prototype runs on synthetic sample data only), no real customer logos, no testimonials, no usage metrics, no certifications, no compliance claims.

## Product Principles

- Raw data stays in a trusted zone; the AI side receives masked tokens and nothing else.
- Local models by default so documents do not have to leave the user's machine.
- Every reveal requires authorisation and a written reason, recorded to an audit log.
- Open source and honest about current phase status.

## Accessibility & Inclusion

- One `h1`, ordered headings with no skipped levels, accessible names on all links and buttons, working skip-to-content link targeting `#main`, status never communicated by colour alone, no horizontal scroll at 360px, WCAG AA contrast in both light and dark modes, full `prefers-reduced-motion` support.
