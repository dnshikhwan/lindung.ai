---
name: ui-shadcn
description: Always build Lindung.ai web UI with shadcn/ui components (base-nova) from web/src/components/ui, installing any needed primitives via npx shadcn@latest add before writing custom markup.
---

# Lindung.ai shadcn/ui Policy

When building or updating any UI in `web/`:

1. **Always use shadcn/ui primitives first.** Check `web/src/components/ui/` for existing components (`Button`, `Card`, `Badge`, `Select`, `Separator`, etc.) before writing raw HTML elements or custom styled wrappers.
2. **Install missing components via the CLI.** If a screen needs a primitive not yet in `web/src/components/ui/` (e.g. `table`, `input`, `field`, `tabs`, `alert`, `dialog`, `empty`, `skeleton`, `dropdown-menu`), install it from `web/`:
   ```bash
   cd web
   npx shadcn@latest add <component> -y
   ```
3. **Follow `base-nova` (Base UI) conventions.** This project uses `"style": "base-nova"` (`@base-ui/react`) in `web/components.json`:
   - Use `render={<Link href="..." />} nativeButton={false}` on `Button` (not `asChild`).
   - Pass `items` to `Select` and wrap `SelectItem` inside `SelectGroup`.
   - Use `Badge` instead of custom styled `<span>` pills, `Separator` instead of `<hr>` / divider borders, and `flex flex-col gap-*` instead of `space-y-*`.
   - Review newly added files in `web/src/components/ui/` after running `shadcn add` to verify imports and aliases (`@/lib/utils` / `cn`).
4. **Respect `DESIGN.md` semantic tokens.** Keep Shield Viridian for protected/masked/primary actions, Exposure Amber strictly for raw personal data, and neutral semantic tokens (`bg-surface`, `text-muted-foreground`, `border-border`) for everything else.
