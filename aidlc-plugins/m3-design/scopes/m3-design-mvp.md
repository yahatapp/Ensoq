---
name: m3-design-mvp
plugin: m3-design
depth: Standard
keywords:
  - mvp design
  - m3 mvp
  - design flow
  - ui mvp
  - figma mvp
description: MVP lifecycle extended with UX/IA, Material Design 3 design system/tokens, and Figma wireframes
skeleton: on
runner: true
guard_policy: off
sensors: on
learnings: on
summary_confirmation: on
plan_approval: on
collaborators: off
---

# m3-design-mvp scope

Extends the standard AI-DLC `mvp` scope with a dedicated Designer and UI
Engineer workflow grounded in **Material Design 3 (M3)**, **W3C DTCG design
tokens**, and **Figma wireframes**.

## Extended Flow

1. **Ideation**: Core MVP discovery (`intent-capture`, `feasibility`,
   `scope-definition`, `rough-mockups`) followed by **`m3-design-ia-ux`**
   (Information Architecture, adaptive navigation, speed-reading UX flows,
   state matrix).
2. **Inception**: Full core Inception (`reverse-engineering`,
   `practices-discovery`, `requirements-analysis`, `user-stories`,
   `refined-mockups`, `domain-design`, `units-generation`, `contract-design`,
   `delivery-planning`) extended with **`m3-design-system-tokens`** (M3 HCT
   palettes, W3C DTCG tokens, WCAG 2.1 AA audit, `DESIGN.md`) and
   **`m3-design-figma-wireframe`** (Figma Remote MCP Variables sync,
   wireframes/frames, Code Connect handoff).
3. **Construction**: Full MVP construction (`functional-design`,
   `nfr-requirements`, `nfr-design`, `infrastructure-design`,
   `code-generation`, `build-and-test`, `ci-pipeline`) with token-strict M3
   checks and the `m3-design-token-audit` advisory sensor.
4. **Operation**: Skipped for MVP (promote to `feature` or `enterprise` when
   graduating past MVP).
