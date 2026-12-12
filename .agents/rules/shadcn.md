---
trigger: always_on
---

# Always Use shadcn/ui in `web/`

- Always use shadcn/ui components from `web/src/components/ui/` when building UI in `web/`.
- If a needed component (e.g. `badge`, `select`, `input`, `table`, `field`, `alert`, `separator`, `dialog`, `empty`) is not installed yet, install it with `npx shadcn@latest add <component> -y` from `web/` instead of hand-rolling raw HTML/Tailwind equivalents.
- Follow `base-nova` (`@base-ui/react`) composition rules (`render` + `nativeButton={false}` instead of `asChild`, `SelectGroup` around `SelectItem`, `gap-*` instead of `space-y-*`) and `DESIGN.md` semantic tokens.
