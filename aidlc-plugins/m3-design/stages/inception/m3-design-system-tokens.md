---
slug: m3-design-system-tokens
number: 2.95
name: Material Design 3 System & Tokens
plugin: m3-design
phase: inception
execution: CONDITIONAL
condition: Execute when user-facing UI is part of the initiative. Skip for non-UI, API-only, or infrastructure-only initiatives.
lead_agent: m3-design-ui-engineer-agent
support_agents:
  - m3-design-ux-architect-agent
  - aidlc-design-agent
mode: inline
summary_confirmation: required
reviewer: aidlc-product-lead-agent
review_artifact: m3-design-token-spec
reviewer_max_iterations: 2
review_class: advisory
produces:
  - m3-design-token-spec
  - m3-design-component-catalog
  - m3-design-system-questions
consumes:
  - artifact: m3-design-information-architecture
    required: true
  - artifact: m3-design-interaction-matrix
    required: true
  - artifact: design-system-mapping
    required: false
  - artifact: requirements
    required: true
requires_stage:
  - refined-mockups
  - m3-design-ia-ux
sensors:
  - required-sections
  - upstream-coverage
  - m3-design-token-audit
scopes:
  - m3-design-mvp
  - mvp
  - feature
  - enterprise
ars:
  targets: [csu, ve]
  cost: 3
inputs: Information architecture, interaction matrix, refined design-system mapping (when present), and requirements
outputs: m3-design-token-spec.md, m3-design-component-catalog.md, m3-design-system-questions.md (under this stage's record dir, engine-resolved)
---

# Material Design 3 Design System & Tokens

MANDATORY: Follow `stage-protocol.md` for approval gates, question format, and
completion messages.

This stage locks down the Material Design 3 (M3) visual language, HCT-derived
seed color palette, 3-tier W3C DTCG design tokens, component catalog, and
verified WCAG 2.1 AA contrast ratios before Figma wireframe authoring and
Construction.

## Steps

### Step 1: Load Prior Context

- Read `m3-design-information-architecture.md` and `m3-design-interaction-matrix.md` from `<record>/ideation/m3-design-ia-ux/`
- Read `design-system-mapping.md` from `<record>/inception/refined-mockups/` (if present)
- Read `requirements.md` from `<record>/inception/requirements-analysis/`
- Read root `DESIGN.md` and consult `.agents/skills/material-design-3/SKILL.md` and `.agents/skills/design-system-tokens/SKILL.md`.

### Step 2: Generate Clarifying Questions

Create `<record>/inception/m3-design-system-tokens/m3-design-system-questions.md` covering:
- Final brand seed color (hex) and tonal contrast level (`0.0` standard vs elevated contrast)
- Typography pairing (English prose sans-serif, Japanese companion sans-serif, monospace reasoning log font)
- Theme defaults (`system`, `light`, `dark`) and reading-mode surface softness preferences
- Shape personality (standard M3 rounded corners vs subtle expressive accents)

### Step 3: Collect and Analyze Answers

Validate token choices against reading comfort, WCAG 2.1 AA contrast (`>= 4.5:1`), and Web/PWA constraints.

### Step 4: Generate Tokens, Update DESIGN.md, and Audit

1. Run `pnpm run tokens:generate-m3 -- --seed "<hex>"` (with optional `--contrast`).
2. Update static token files under `design/tokens/` if typography, shape, motion, or spacing adjustments were approved.
3. Run `pnpm run tokens:build` to generate `design/dist/tokens.css`, `design/dist/tailwind-theme.css`, `design/dist/tokens.json`, and `design/dist/figma-variables.json`.
4. Run `pnpm run tokens:audit -- --report <record>/inception/m3-design-system-tokens/m3-design-token-audit-summary.json` and confirm 0 contrast failures and 0 schema errors.
5. Update root `DESIGN.md` if any design charter decisions changed.
6. Write:
   - `m3-design-token-spec.md` — Seed color, HCT parameters, 3-tier token mapping (`ref` / `sys` / `comp`), Light/Dark role table, typography/shape/elevation/motion/spacing specs, and audit results.
   - `m3-design-component-catalog.md` — M3 Web/PWA component inventory (semantic HTML + ARIA + `--md-sys-*` tokens), states, responsive rules, and `UX{x}.{y}.{n}` references.

### Step 5: Completion Handoff

Hand completion to `stage-protocol.md` via
`{{INVOKE}} engine orchestrate report --stage m3-design-system-tokens --result <outcome>`.
That `report` call owns every lifecycle transition and advancement; never perform one in prose, and never narrate this bookkeeping to the user.

### Step 6: Present Completion & Request Approval

Completion emoji: :art:
Review path: `<record>/inception/m3-design-system-tokens/`
Standard approval gate (Approve / Request Changes).

## Sensors

Imports: `required-sections`, `upstream-coverage`, `m3-design-token-audit`.
