## Material Design 3 & Design System Rules (m3-design)

- Base all UI specifications, wireframes, and implementations on **Material Design 3 (M3)** (`DESIGN.md` and `.agents/skills/material-design-3/SKILL.md`).
- Use the 3-tier W3C DTCG tokens under `design/tokens/*.tokens.json` as the single source of truth; compile outputs via `pnpm run tokens:build` and never hand-edit `design/dist/*`.
- **Zero hardcoded design values**: Feature CSS/TSX/components must consume semantic `--md-sys-*` CSS custom properties (or Tailwind v4 `@theme` mappings from `design/dist/tailwind-theme.css`), never raw hex colors or ad-hoc pixel tokens.
- Verify **WCAG 2.1 AA** contrast (`>= 4.5:1` for normal text) in both Light and Dark themes via `pnpm run tokens:audit`.
- Maintain **Figma-to-Code traceability**: Consult `m3-design-figma-handoff.md` and `m3-design-figma-node-map.json` (plus Figma Remote MCP `get_design_context` when authenticated) before implementing UI Units.
- Optimize for **English speed-reading UX**: Constrain prose lines to `55ch–75ch`, preserve structured sentence boundaries (`{ en, ja }`), support keyboard navigation, and respect `prefers-reduced-motion`.
