# Landing page refresh — Design

Date: 2026-12-12
Status: approved by the owner.
Size: small change.
Reference: the throwaway preview on branch `spike/landing-mascot`.

## Intent

Make the landing page look more professional and give Lindung.ai a face: a logo and a character that acts out Mask, Ask and Restore.

## Chosen by the owner

- Character: **Perisai**, a shield with a face. The logo is the same shield.
- Colour: **indigo** (OKLCH hue 275) replaces viridian. Amber still means raw personal data.

## Approaches

1. **Animal (pangolin).** Distinctive and local, but looked odd when drawn by hand. Rejected.
2. **Shield, umbrella or turtle.** Simple shapes that draw cleanly. Shield chosen: clearest as a small logo.
3. **Commissioned or generated 3D art.** More lifelike, but needs an outside source and heavier files. Not taken.

## What changes (as in the preview)

- Centred hero: headline, buttons, the character with Mask / Ask / Restore, then the Before/Masked comparison, which the buttons drive.
- Problem and how-it-works sections as open layouts; the repeated Before/After strip and the Principles section are removed.
- New: document screen preview (labelled sample data), how your data is handled, questions, footer columns.
- Roadmap as a compact grid.

## Calls I made (owner may change)

- Ship this before the app prototype. Until the sign-up and log-in screens exist, the header and hero keep **View on GitHub**; issue #13 then swaps in Sign up and Log in. No button leads nowhere.
- The name stays Lindung.ai for now. lindungai.com belongs to a "Lindung AI" unless the owner says it is theirs.

## Done when

- Tests updated and passing, including copy rules; lint, build and static-output check pass.
- Favicon, `icon.svg` and `og.png` use the shield and indigo.
- `DESIGN.md` and `PRODUCT.md` describe the new colour, character and sections.
- Checked at 360px and 1280px, light and dark, with reduced motion and with JavaScript off.

## Left to the builder

File layout, animation timing, and removing the unused characters, palettes and switcher.
