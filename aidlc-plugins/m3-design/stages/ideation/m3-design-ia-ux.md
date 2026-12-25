---
slug: m3-design-ia-ux
number: 1.65
name: Information Architecture & UX Design
plugin: m3-design
phase: ideation
execution: CONDITIONAL
condition: Execute when user-facing UI is part of the initiative. Skip for non-UI, API-only, or infrastructure-only initiatives.
lead_agent: m3-design-ux-architect-agent
support_agents:
  - aidlc-design-agent
  - aidlc-product-agent
mode: inline
summary_confirmation: required
reviewer: aidlc-product-lead-agent
review_artifact: m3-design-information-architecture
reviewer_max_iterations: 2
review_class: advisory
produces:
  - m3-design-information-architecture
  - m3-design-ux-flows
  - m3-design-interaction-matrix
  - m3-design-ia-ux-questions
consumes:
  - artifact: intent-statement
    required: true
  - artifact: scope-document
    required: true
  - artifact: wireframes
    required: false
  - artifact: user-flow
    required: false
requires_stage:
  - rough-mockups
sensors:
  - required-sections
  - upstream-coverage
scopes:
  - m3-design-mvp
  - mvp
  - feature
  - enterprise
ars:
  targets: [ua, csu]
  cost: 3
inputs: Intent statement, scope definition, and rough mockups (when present)
outputs: m3-design-information-architecture.md, m3-design-ux-flows.md, m3-design-interaction-matrix.md, m3-design-ia-ux-questions.md (under this stage's record dir, engine-resolved)
---

# Information Architecture & UX Design

MANDATORY: Follow `stage-protocol.md` for approval gates, question format, and
completion messages.

This stage expands Ideation's rough mockups into designer-grade Information
Architecture (IA), UX flows, speed-reading ergonomics, and a complete
interaction state matrix before detailed Inception and design-system work.

## Steps

### Step 1: Load Prior Context

- Read `intent-statement.md` from `<record>/ideation/intent-capture/`
- Read `scope-document.md` from `<record>/ideation/scope-definition/`
- Read `wireframes.md` and `user-flow.md` from `<record>/ideation/rough-mockups/` (if present)
- Consult `.agents/skills/ux-ia-interaction/SKILL.md` for IA, reading ergonomics, and state-matrix standards.

### Step 2: Generate Clarifying Questions

Create `<record>/ideation/m3-design-ia-ux/m3-design-ia-ux-questions.md` covering:
- Top-level navigation destinations (3–5 primary routes suited to M3 adaptive nav)
- Core reading session interaction model (sentence-by-sentence reveal, bilingual toggle, keyboard shortcuts)
- Mobile/PWA vs desktop reading priorities across Window Size Classes (Compact / Medium / Expanded)
- Offline / cached digest expectations and error recovery behavior
- Accessibility baseline (WCAG 2.1 AA, keyboard-only navigation, reduced motion, font scaling)

### Step 3: Collect and Analyze Answers

Resolve contradictions between UX ambitions and MVP scope constraints. Confirm assumptions explicitly.

### Step 4: Generate Artifacts

Produce under `<record>/ideation/m3-design-ia-ux/`:
1. `m3-design-information-architecture.md` — Sitemap (Mermaid), screen inventory, domain object model, M3 responsive navigation map (Navigation Bar / Rail / Drawer), heading & landmark outline.
2. `m3-design-ux-flows.md` — End-to-end happy paths and error/recovery flows (Mermaid flowcharts) including first-run onboarding, daily digest reading, sentence translation reveal, and offline PWA usage.
3. `m3-design-interaction-matrix.md` — Per-screen & per-component state matrix (`idle`, `loading`, `empty`, `error`, `offline-pwa`, `focus`), keyboard shortcuts, speed-reading ergonomics (`55ch–75ch` measure, typography rhythm), and `UX0.0.{n}` / `UX{x}.{y}.{n}` IDs.

### Step 5: Completion Handoff

Hand completion to `stage-protocol.md` via
`{{INVOKE}} engine orchestrate report --stage m3-design-ia-ux --result <outcome>`.
That `report` call owns every lifecycle transition and advancement; never perform one in prose, and never narrate this bookkeeping to the user.

### Step 6: Present Completion & Request Approval

Completion emoji: :compass:
Review path: `<record>/ideation/m3-design-ia-ux/`
Standard approval gate (Approve / Request Changes).

## Sensors

Imports: `required-sections`, `upstream-coverage`.
