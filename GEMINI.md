# Ensoq Workspace Rules (Antigravity)

Before designing, reviewing, or implementing features:
1. Review project context in [AGENTS.md](./AGENTS.md), [docs/product-seed.md](./docs/product-seed.md), and [docs/environment-setup.md](./docs/environment-setup.md).
2. Follow the Material Design 3 charter in [DESIGN.md](./DESIGN.md) and load relevant workspace skills under `.agents/skills/`:
   - `material-design-3` — M3 Web/PWA specs, HCT color roles, adaptive layouts, audit checklist
   - `design-system-tokens` — W3C DTCG tokens, Style Dictionary v4 builds, WCAG 2.1 AA audits
   - `ux-ia-interaction` — IA, speed-reading UX ergonomics, state matrices, `UX{x}.{y}.{n}` traceability
   - `figma-design-workflow` — Figma Remote MCP workflow & graceful unauthenticated fallback
3. Enforce zero hardcoded hex colors or ad-hoc spacing/radius pixel values under `src/`; run `pnpm run tokens:audit` to verify.
