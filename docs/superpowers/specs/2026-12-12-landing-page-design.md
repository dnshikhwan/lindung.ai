# Lindung.ai Landing Page — Design

Date: 2026-12-12
Status: approved by the owner in conversation.
Size: small change (one static page).
Parent design: [2026-12-12-lindung-ai-design.md](2026-12-12-lindung-ai-design.md)

## Intent

A public page that explains Lindung.ai to **anyone who wants to use AI without exposing personal data**. It is not aimed at banks specifically; banking is one example. The owner wants to go live right away, even though the product is not built yet.

## Goals

- A visitor understands in under a minute what Lindung does and how.
- One clear action: **View on GitHub**.
- Fast, accessible, responsive, light and dark mode.
- Becomes the public `/` route of the real app in `web/` later.

## Non-goals and anti-goals

- No forms, waitlist, analytics, cookies or third-party requests. A privacy project must not collect data.
- No "Try it" or "Demo" buttons: nothing is runnable yet.
- No "In development" badge (owner's call). The page must still not mislead:
  - no claims such as "secure", "compliant", "trusted by", "certified";
  - copy describes what Lindung does **by design**;
  - the roadmap shows honest status per phase;
  - the footer says "Open source. Synthetic data only. Not a certified product."
- Names in free text are a stretch goal in the main design, so the page must **not** claim name detection. It lists IDs, phone numbers, emails and card numbers.

## Content

1. **Header:** wordmark "Lindung.ai", links to How it works, Roadmap, GitHub; theme toggle.
2. **Hero:** headline "Use AI on your documents without exposing personal data." Sub-line: "Lindung replaces IDs, phone numbers, emails and card numbers with tokens before an AI model sees anything. You can restore the real values afterwards, and every access is logged." Primary button: View on GitHub.
3. **Problem:** short text on why sending real personal data to an AI service is risky.
4. **How it works:** three steps, Mask → Ask → Restore, with a before/after example:
   - Before: `Customer NRIC 900101-14-5678 called from 012-345 6789 about card 4111 1111 1111 1111`
   - After: `Customer NRIC [NRIC_7F3A91] called from [PHONE_2C44D0] about card [CARD_B81E05]`
   - Tokens in the example are illustrative and use fake data.
5. **Principles:** raw data stays in a trusted zone; local models by default; every reveal is audited with a reason; open source.
6. **Roadmap:** Design (done), Foundation, Masking core, Extraction, Ingestion pipeline, RAG, Roles and reveal, App UI (planned). Updated by hand as phases complete.
7. **Footer:** GitHub link `https://github.com/dnshikhwan/lindung.ai`, licence note, the honesty line above.

## Build decisions (designer's calls)

- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, in `web/`. Static output.
- Copy lives in one content module so it can be tested for forbidden claims.
- Theme toggle via `next-themes`. System-preference default.
- Fonts: system font stack or a self-hosted font. No Google Fonts request.
- Tests: Vitest and React Testing Library.
- Hosting: Vercel free tier, root directory `web`. **Deploy only after the owner confirms**, because it makes the page public.

## Left to the builder

Visual design within shadcn conventions (spacing, colour palette, icons from `lucide-react`), exact wording of the Problem and Principles sections within the rules above, and the Open Graph image.
