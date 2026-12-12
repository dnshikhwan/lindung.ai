---
name: Lindung.ai
description: Flagship banded privacy-layer design system in Shield Viridian, Slate Obsidian, and Warm Amber.
colors:
  shield-viridian: "oklch(0.45 0.125 166)"
  shield-viridian-dark: "oklch(0.76 0.145 166)"
  shield-viridian-soft: "oklch(0.94 0.032 166)"
  shield-viridian-soft-dark: "oklch(0.24 0.055 166)"
  exposure-amber-soft: "oklch(0.95 0.04 55)"
  exposure-amber-text: "oklch(0.41 0.12 42)"
  gallery-white: "oklch(0.992 0.003 250)"
  architectural-stone: "oklch(0.965 0.006 250)"
  obsidian-slate: "oklch(0.125 0.014 250)"
  obsidian-deck: "oklch(0.168 0.015 250)"
typography:
  display:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 1.03
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.75
rounded:
  sm: "0.45rem"
  md: "0.6rem"
  lg: "0.75rem"
  xl: "1.05rem"
  full: "9999px"
spacing:
  section-y: "6rem"
  container-x: "2rem"
  card-p: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.shield-viridian}"
    textColor: "{colors.gallery-white}"
    rounded: "{rounded.full}"
    padding: "14px 28px"
  token-chip:
    backgroundColor: "{colors.shield-viridian-soft}"
    textColor: "{colors.shield-viridian}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  exposed-chip:
    backgroundColor: "{colors.exposure-amber-soft}"
    textColor: "{colors.exposure-amber-text}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
---

# Design System: Lindung.ai

## Overview

**Creative North Star: "Signal Band"**

Lindung.ai uses alternating high-contrast architectural bands to make the boundary between raw personal data and masked AI payloads unmistakable at a glance. Every surface earns its contrast through typography, crisp 1px structural borders, and semantic color discipline rather than decorative gradients, glassmorphism, or generic security clichés.

The system pairs deep cool-tinted obsidian surfaces with gallery-white contrast bands, anchoring all protected states and primary actions in a single Shield Viridian hue while reserving Warm Exposure Amber strictly for unmasked personal fields.

**Key Characteristics:**
- Full-bleed alternating dark and light Signal Bands that pace the page without repetitive card stacks.
- One unified Shield Viridian brand/protected accent (`166deg` OKLCH) and one Exposure Amber semantic cue (`42deg` OKLCH) for raw data.
- Self-hosted `Host Grotesk` display/body typography paired with `JetBrains Mono` strictly for tokens, code, and status telemetry.
- Zero external network requests, full `prefers-reduced-motion` compliance, and complete static readability with JavaScript disabled.

## Colors

A disciplined OKLCH palette built from one cool-slate neutral ramp (`250deg`), one primary Shield Viridian ramp (`166deg`), and one semantic Exposure Amber ramp (`42deg`, 124 degrees away).

### Primary
- **Shield Viridian** (`oklch(0.45 0.125 166)` light / `oklch(0.76 0.145 166)` dark): Primary CTA fill, brand mark fill, completed roadmap nodes, and masked token highlights (`--brand`, `--brand-soft`, `--brand-soft-foreground`).

### Semantic Exposure
- **Exposure Amber** (`oklch(0.41 0.12 42)` light / `oklch(0.85 0.12 62)` dark): Reserved strictly for raw personal data values (IDs, phone numbers, emails, card numbers) in "Before" states and exposure diagrams. Paired with inverted contrast tokens (`--contrast-exposed-*`) when rendered on inverted Signal Bands.

### Neutral
- **Gallery White & Architectural Stone** (`oklch(0.992 0.003 250)` / `oklch(0.965 0.006 250)`): Light-mode ground and subtle elevated surfaces, plus the inverted Signal Band surface in dark mode.
- **Obsidian Slate & Obsidian Deck** (`oklch(0.125 0.014 250)` / `oklch(0.168 0.015 250)`): Dark-mode ground and card surfaces, plus the inverted Signal Band surface in light mode.

### Named Rules
**The One-Hue Protection Rule.** Shield Viridian always means protected, masked, or primary action; Exposure Amber always means raw personal data. Never mix hues or use decorative accent colors.

**The Inverted Contrast Rule.** When a component sits on `--surface-contrast`, it must use contrast-matched semantic tokens (`--surface-contrast-*`, `--contrast-exposed-*`) so contrast holds >= 4.5:1 in both light and dark modes.

## Typography

**Display & Body Font:** Self-hosted `Host Grotesk` (variable `300–800`, `/fonts/host-grotesk-latin.woff2`) delivers tight, architectural SaaS authority with clean legibility across 360px–1440px.
**Data & Token Font:** Self-hosted `JetBrains Mono` (variable `400–700`, `/fonts/jetbrains-mono-latin.woff2`) is reserved for masked tokens, synthetic document payloads, and tabular phase/progress counters.

### Hierarchy
- **Display (`h1`)** (`700`, `4.5rem` desktop / `2.25rem` mobile, `1.03` line-height, `-0.035em` tracking): Single hero statement.
- **Headline (`h2`)** (`700`, `2.25rem`, `1.15` line-height, `-0.03em` tracking): Section titles, never preceded by decorative eyebrow kickers.
- **Title (`h3`)** (`700`, `1.25rem`, `1.3` line-height, `-0.02em` tracking): Pipeline steps (`Mask`, `Ask`, `Restore`) and Principle titles.
- **Body** (`400`, `1.125rem` / `1rem`, `1.6` line-height, `60–62ch` max measure): Explanations and section prose.
- **Mono Data** (`500–600`, `0.875rem–0.9375rem`, `1.75` line-height, `tabular-nums`): Document payloads, `[TYPE_HEX]` tokens, and roadmap indices.

## Layout

Centered `max-w-6xl` (`72rem`) container with responsive horizontal padding (`16px` mobile, `24px` tablet, `32px` desktop) inside full-bleed alternating section bands (`py-16 sm:py-24`). Grids collapse cleanly to single column at `360px` with `overflow-x: clip` and `whitespace-pre-wrap break-words` on all code blocks to guarantee zero horizontal scroll.

## Elevation & Depth

Flat tonal layering with crisp `1px` hairline borders (`--border`) is the primary separation mechanism. Ambient shadow (`shadow-xl`) is reserved solely for the flagship `HeroStage` product frame so it lifts cleanly off the opening band without cluttering lower sections.

## Shapes

- **Pill (`9999px`):** Primary CTA, segmented stage controls, status badges (`Done` / `Planned`, `Masked`, `Stays local`).
- **Architectural Container (`16px` / `rounded-2xl`):** `HeroStage`, joined 3-step pipeline rail, Before/After diff viewer, Principles hairline bento grid.
- **Inner Panels & Icon Tiles (`12px` / `rounded-xl`):** Sub-cards and icon frames.
- **Inline Tokens (`4–6px`):** `<mark>` masked tokens and raw exposed value chips.

## Components

- **BrandMark:** Custom `28×28` geometric bracket-shield emblem in `--brand` and `--brand-foreground`, paired with `Lindung.ai` wordmark.
- **Primary Action Button:** High-contrast pill (`--brand` fill, `--brand-foreground` text, `14px 28px` padding) with subtle `hover:opacity-90` and `2px` focus-visible outline.
- **HeroStage (Signature Component):** Inverted Signal Band product window with `Before`, `After (Masked)`, and `Restored` segmented buttons (`aria-pressed`), bilateral Raw vs AI Payload panels, and live status readout. Defaults to `After (Masked)` statically for no-JS visitors.
- **Pipeline Rail & MaskExample:** Joined 3-column hairline grid (`Mask → Ask → Restore`) paired with a bilateral Before/After diff block highlighting `[NRIC_7F3A91]`, `[PHONE_2C44D0]`, and `[CARD_B81E05]` in `<mark>` elements.
- **Hairline Bento Grid (Principles):** `gap-px` bordered 2×2 grid on the inverted Signal Band.
- **Engineering Timeline (Roadmap):** Continuous vertical track with filled Shield Viridian checkmark node for `Done` and numbered hollow nodes (`02–08`) for `Planned`, paired with a progress bar and explicit text status pills.

## Do's and Don'ts

### Do:
- **Do** use semantic CSS variables (`bg-brand`, `bg-surface-contrast`, `text-muted-foreground`) for every color so light and dark themes stay contrast-verified.
- **Do** keep `JetBrains Mono` strictly for tokens, document payloads, and tabular counters.
- **Do** pair every status color with an explicit text label (`Done`, `Planned`, `Masked`, `Exposed`).
- **Do** wrap all code/token payloads with `whitespace-pre-wrap break-words` so `360px` viewports never scroll horizontally.

### Don't:
- **Don't** add eyebrow kickers above section headings or decorative purple/neon gradients.
- **Don't** introduce external fonts, CDNs, analytics, or remote image URLs.
- **Don't** use forbidden marketing words (`demo`, `try it`, `secure`, `compliant`, `certified` outside the footer line, `trusted by`, `in development`, `guarantee`) or claim name detection.
