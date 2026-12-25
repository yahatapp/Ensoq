---
name: material-design-3
description: Design, implement, and audit Web/PWA user interfaces using Google Material Design 3 (M3) and M3 Expressive principles, HCT color roles, typography/shape/elevation/motion tokens, adaptive Window Size Classes, and WCAG 2.1 AA accessibility.
---

# Material Design 3 (Web/PWA) Skill

Use this skill whenever designing, reviewing, or implementing UI for **Ensoq**.

## Core M3 Principles
1. **Personal**: Derive Light and Dark themes deterministically from a single brand seed color using HCT tonal palettes (`@material/material-color-utilities`).
2. **Adaptive**: Transform navigation and pane layouts across all 5 M3 Window Size Classes (`Compact`, `Medium`, `Expanded`, `Large`, `Extra-large`).
3. **Expressive (Intentional)**: Use shape, typography contrast, and spring/emphasized motion sparingly to reinforce hierarchy and focus — never to clutter speed-reading content.

## Web/PWA Implementation Strategy
- Build with **semantic HTML + accessible ARIA patterns** styled via Ensoq's compiled CSS custom properties (`design/dist/tokens.css`) or Tailwind v4 `@theme` (`design/dist/tailwind-theme.css`).
- Treat Material Design 3 specifications as the contract; do not depend on maintenance-mode `@material/web` internals for new product architecture.
- Use **tonal surface containers** (`surface-container-lowest` → `surface-container-highest`) for separation instead of nested bordered cards or heavy shadows.
- Reserve **shadows** strictly for physically overlapping surfaces (FAB, dialogs, menus, modal drawers, bottom sheets).

## Mandatory References
Load only the reference file needed for the current task:
- [Color & HCT System](./references/color-hct.md) — 29+ semantic color roles, surface container hierarchy, Light/Dark pairing rules
- [Typography, Shape & Elevation](./references/typography-shape-elevation.md) — 15-role type scale, EN/JA + monospace reading roles, corner families, elevation levels
- [Components for Web/PWA](./references/components-web-pwa.md) — Adaptive navigation, buttons, cards, chips, dialogs, sheets, progress, snackbars
- [Motion & Accessibility](./references/motion-accessibility.md) — Emphasized/standard easing curves, durations, reduced motion, WCAG 2.1 AA rules

## 10-Category M3 Compliance Audit Checklist
Score screens/PRs across these 10 checks before approval:
1. Semantic color roles only (zero raw hex literals in components)
2. Tonal surface hierarchy instead of excessive borders/shadows
3. Foreground/background contrast `>= 4.5:1` (`>= 3:1` for large text/UI chrome) in Light **and** Dark themes
4. Correct M3 typography role & readable measure (`55ch–75ch` for English reading)
5. Consistent M3 shape corner tokens (`none` → `full`)
6. Minimum `48×48px` interactive touch targets on touch/compact viewports
7. Adaptive layout across `Compact` / `Medium` / `Expanded`
8. Complete UI states (`idle`, `loading`, `empty`, `error`, `offline`, `focus`)
9. Motion tokens & `prefers-reduced-motion: reduce` fallback
10. Semantic landmarks, heading order, keyboard navigation, and visible focus ring
