---
name: Lindung.ai
description: Flagship banded privacy-layer design system in Shield Indigo, Slate Obsidian, and Warm Amber.
colors:
  shield-indigo: "oklch(0.47 0.18 275)"
  shield-indigo-dark: "oklch(0.74 0.13 275)"
  shield-indigo-soft: "oklch(0.945 0.03 275)"
  shield-indigo-soft-dark: "oklch(0.25 0.06 275)"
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
    backgroundColor: "{colors.shield-indigo}"
    textColor: "{colors.gallery-white}"
    rounded: "{rounded.full}"
    padding: "14px 28px"
  token-chip:
    backgroundColor: "{colors.shield-indigo-soft}"
    textColor: "{colors.shield-indigo}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  exposed-chip:
    backgroundColor: "{colors.exposure-amber-soft}"
    textColor: "{colors.exposure-amber-text}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
---

# Design System: Lindung.ai

<!-- impeccable:design-map -->
Name: Lindung.ai
Colors: primary: shield-indigo oklch(0.47 0.18 275); neutral: obsidian-slate oklch(0.125 0.014 250); semantic-exposure: exposure-amber-text oklch(0.41 0.12 42)
Fonts: Host Grotesk (display, headline, title, body); JetBrains Mono (mono)
Type sizes: display 4.5rem, headline 2.25rem, title 1.25rem, body 1.125rem, mono 0.9375rem
Spacing: section-y 6rem, container-x 2rem, card-p 2rem
Radius: sm 0.45rem, md 0.6rem, lg 0.75rem, xl 1.05rem, full 9999px
North Star: "Signal Band"
Rules:
- The One-Hue Protection Rule. Shield Indigo always means protected, masked, or primary action; Exposure Amber always means raw personal data.
- The Inverted Contrast Rule. When a component sits on `--surface-contrast`, it must use contrast-matched semantic tokens (`--surface-contrast-*`, `--contrast-exposed-*`) so contrast holds >= 4.5:1 in both light and dark modes.
Don't:
- Don't add eyebrow kickers above section headings or decorative purple/neon gradients.
- Don't introduce external fonts, CDNs, analytics, or remote image URLs.
- Don't use forbidden marketing words (`demo`, `try it`, `secure`, `compliant`, `certified` outside the footer line, `trusted by`, `in development`, `guarantee`) or claim name detection.
Do:
- Do use semantic CSS variables (`bg-brand`, `bg-surface-contrast`, `text-muted-foreground`) for every color so light and dark themes stay contrast-verified.
- Do keep `JetBrains Mono` strictly for tokens, document payloads, and tabular counters.
- Do pair every status color with an explicit text label (`Done`, `Planned`, `Masked`, `Exposed`).
- Do wrap all code/token payloads with `whitespace-pre-wrap break-words` so `360px` viewports never scroll horizontally.
Components (6): BrandMark, Primary Action Button, HeroStage (Signature Component), Engineering Timeline (Roadmap), Masked Token Chip, Exposed Field Chip
Full: .impeccable/design-full.md (read a section when you need its detail)

## Character: Perisai

A shield with a face, and the brand mark. In the landing hero it acts out Mask, Ask and Restore and drives the Before/Masked comparison. Flat shapes with a dark outline, a brand-coloured shield and a cream face. Motion stops under `prefers-reduced-motion`.
