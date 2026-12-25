# Ensoq Workspace Rules (Antigravity)

This repository uses **AI-DLC v2** (Codex `.agents/` harness) extended with the **`m3-design`** plugin and default scope **`m3-design-mvp`**.

Before designing, reviewing, or implementing features:
1. Follow the AI-DLC rules and conventions in [AGENTS.md](./AGENTS.md).
2. Review product context in [docs/product-seed.md](./docs/product-seed.md) and setup details in [docs/environment-setup.md](./docs/environment-setup.md).
3. Follow the Material Design 3 charter in [DESIGN.md](./DESIGN.md) and load relevant workspace skills under `.agents/skills/`:
   - `material-design-3` — M3 Web/PWA specs, HCT color roles, adaptive layouts, audit checklist
   - `design-system-tokens` — W3C DTCG tokens, Style Dictionary v4 builds, WCAG 2.1 AA audits
   - `ux-ia-interaction` — IA, speed-reading UX ergonomics, state matrices, `UX{x}.{y}.{n}` traceability
   - `figma-design-workflow` — Figma Remote MCP workflow & graceful unauthenticated fallback
4. Enforce zero hardcoded hex colors or ad-hoc spacing/radius pixel values under `src/`; run `pnpm run tokens:audit` to verify.
5. Application development starts only after user review and push of this environment setup.
