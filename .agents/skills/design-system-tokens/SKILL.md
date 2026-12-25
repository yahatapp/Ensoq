---
name: design-system-tokens
description: Manage Ensoq's 3-tier W3C DTCG design tokens, Material Design 3 HCT palette generation, Style Dictionary v4 builds (CSS, Tailwind v4, JSON, Figma Variables), and WCAG 2.1 AA / zero-hardcode audits.
---

# Design System & W3C DTCG Tokens Skill

Use this skill whenever adding, updating, compiling, or auditing design tokens in Ensoq.

## Single Source of Truth
- **Authoring files**: `design/tokens/*.tokens.json` (W3C DTCG format using `$value` and `$type`)
- **Generated outputs** (never hand-edit):
  - `design/dist/tokens.css` — `:root` Light + `[data-theme="dark"]` & `@media (prefers-color-scheme: dark)` CSS Custom Properties
  - `design/dist/tailwind-theme.css` — Tailwind v4 `@theme` mapping to `--md-sys-*`
  - `design/dist/tokens.json` — Flat resolved dictionary for tooling/inspection
  - `design/dist/figma-variables.json` — Light/Dark Variable collection for Figma sync

## Three-Tier Token Architecture
1. `ref.*` — Raw HCT tonal palettes generated from a seed color. Never used directly in feature UI.
2. `sys.*` — Semantic M3 roles (`color`, `typography`, `shape`, `elevation`, `motion`, `spacing`, `breakpoint`). Primary API for components.
3. `comp.*` — Optional component-specific aliases referencing `sys.*`.

## CLI Runbook
```bash
# 1. Regenerate M3 HCT color palettes & Light/Dark roles from a seed color
pnpm run tokens:generate-m3 -- --seed "#1A6B6B"

# Optional elevated contrast level (0.0 standard, 0.5 medium, 1.0 high)
pnpm run tokens:generate-m3 -- --seed "#1A6B6B" --contrast 0.0

# 2. Compile all tokens via Style Dictionary v4
pnpm run tokens:build

# 3. Audit DTCG schema, WCAG 2.1 AA contrast, and src/ hardcoded values
pnpm run tokens:audit

# 4. Emit AI-DLC sensor JSON report
pnpm run tokens:audit -- --report <record>/m3-design-token-audit-summary.json
```

## Strict Rules
- Never hand-edit files in `design/dist/`.
- Never hardcode hex colors or raw pixel spacing/radius values in feature code under `src/` when a semantic token exists.
- Whenever modifying any token, run `tokens:build && tokens:audit` and verify 0 errors and 0 WCAG contrast failures.

## References
- [W3C DTCG Schema & Naming Conventions](./references/dtcg-schema.md)
