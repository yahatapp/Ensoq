# Ensoq Design System Charter (Material Design 3)

**Ensoq** follows **Google Material Design 3 (M3)** on Web/PWA platforms, tailored for distraction-free English technical speed-reading and bilingual sentence-by-sentence comprehension.

## 1. Visual Language & Seed Color
- **Seed Color**: `#3F624D` (Sage / Forest Green — HCT `H:161 C:23 T:38`, `SchemeNeutral`, `contrast: 0.0`). Can be tuned anytime using `pnpm run tokens:generate-m3 -- --seed "#3F624D" --scheme "neutral"`.
- **Themes**: Light and Dark themes are first-class (`[data-theme="light" | "dark"]` and `@media (prefers-color-scheme: dark)`).
- **Hierarchy**: Separate reading surfaces using M3 tonal surface containers (`surface-container-lowest` → `surface-container-highest`) rather than heavy borders or nested card shadows.

## 2. Two-Tier W3C DTCG Token Architecture
- **Source of Truth**: `design/tokens/*.tokens.json` (`$value` / `$type`).
  - `ref.*` — Raw HCT tonal palettes (generated; never used directly in components)
  - `sys.*` — Semantic M3 roles (`color`, `typescale`, `shape`, `elevation`, `motion`) and layout guardrails (`breakpoint`, `touch-target`)
  - **Generic Spacing**: Delegated directly to Tailwind CSS standard 4px scale (`p-4`, `gap-2`, `space-y-4`, etc.) to avoid redundant numeric tokens
- **Compiled Outputs** (`pnpm run tokens:build`, never hand-edit):
  - `design/dist/tokens.css` — CSS Custom Properties
  - `design/dist/tailwind-theme.css` — Tailwind v4 `@theme` bindings
  - `design/dist/tokens.json` — Flat resolved dictionary
  - `design/dist/figma-variables.json` — Light/Dark Variable collection for Figma sync

## 3. Ensoq Reading-Ergonomics Principles
- **English-first skimming with in-place swap**: Present clean English prose in natural paragraphs first; tapping, clicking, or pressing `Space`/`t` swaps **that sentence itself in place** between English (`lang="en"`) and Japanese (`lang="ja"`) using M3 `secondary-container` / `on-secondary-container`, avoiding vertical expansion and keeping eye movement minimal.
- **Comfortable scan measure**: Limit reading column width to `55ch–75ch` (`--md-sys-typescale-reading-en-max-measure: 68ch`).
- **Accurate sentence boundaries**: Use server-generated structured JSON (`[{ "en": "...", "ja": "..." }]`) instead of naive period splitting (`e.g.`, `Next.js`).
- **Language attributes**: Mark English sentences with `lang="en"` and Japanese translations with `lang="ja"`.
- **Keyboard & PWA ergonomics**: `>= 48×48px` touch targets on Compact viewports, full keyboard navigation on desktop, visible `:focus-visible` outlines, and `prefers-reduced-motion: reduce` support.

## 4. Figma-to-Code Policy
- Remote Figma MCP endpoint: `https://mcp.figma.com/mcp`
- Sync M3 variables from `design/dist/figma-variables.json` into Figma before creating wireframes/components.
- Maintain `m3-design-figma-handoff.md` and `m3-design-figma-node-map.json` linking screens and `UX{x}.{y}.{n}` IDs to Figma nodes.
- Never invent Figma URLs or node IDs when OAuth is unauthenticated.

## 5. Do's and Don'ts
- **Do**: Reference `var(--md-sys-*)` CSS custom properties or `@theme` mappings in every component.
- **Do**: Run `pnpm run tokens:audit` after token or UI changes (WCAG 2.1 AA `>= 4.5:1`).
- **Don't**: Hardcode hex colors (`#xxxxxx`) or ad-hoc spacing/radius pixel values under `src/`.
- **Don't**: Hand-edit files under `design/dist/`.
- **Don't**: Rely on maintenance-mode `@material/web` internals for core product architecture; use semantic HTML + ARIA + M3 tokens.

## 6. Related Skills & Docs
- `.agents/skills/material-design-3/SKILL.md`
- `.agents/skills/design-system-tokens/SKILL.md`
- `.agents/skills/ux-ia-interaction/SKILL.md`
- `.agents/skills/figma-design-workflow/SKILL.md`
- `docs/product-seed.md`
- `docs/environment-setup.md`
