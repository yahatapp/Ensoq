---
target: refined-mockups
plugin: m3-design
adds:
  scopes:
    - m3-design-mvp
fragments:
  - anchor: end-of-steps
    order: 100
---

## fragment: end-of-steps

### Material Design 3 & Contrast Baseline (m3-design)

Align every component and interaction decision in `refined-mockups` with
Material Design 3 (`.agents/skills/material-design-3/SKILL.md`), referencing
semantic M3 roles rather than raw hex values, targeting WCAG 2.1 AA (`>= 4.5:1`)
for Light and Dark themes, and assigning `UX{x}.{y}.{n}` IDs so the subsequent
`m3-design-system-tokens` and `m3-design-figma-wireframe` stages can bind
tokens and Figma frames deterministically.
