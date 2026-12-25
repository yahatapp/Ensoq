---
slug: m3-design-figma-wireframe
number: 2.96
name: Figma Wireframes & Handoff
plugin: m3-design
phase: inception
execution: CONDITIONAL
condition: Execute when user-facing UI is part of the initiative. Skip for non-UI, API-only, or infrastructure-only initiatives.
lead_agent: m3-design-ux-architect-agent
support_agents:
  - m3-design-ui-engineer-agent
mode: inline
summary_confirmation: required
reviewer: aidlc-product-lead-agent
review_artifact: m3-design-figma-handoff
reviewer_max_iterations: 2
review_class: advisory
produces:
  - m3-design-figma-handoff
  - m3-design-figma-node-map
  - m3-design-figma-questions
consumes:
  - artifact: m3-design-information-architecture
    required: true
  - artifact: m3-design-ux-flows
    required: true
  - artifact: m3-design-token-spec
    required: true
  - artifact: m3-design-component-catalog
    required: true
requires_stage:
  - m3-design-system-tokens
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
inputs: Information architecture, UX flows, M3 token spec, component catalog, and design/dist/figma-variables.json
outputs: m3-design-figma-handoff.md, m3-design-figma-node-map.json, m3-design-figma-questions.md (under this stage's record dir, engine-resolved)
---

# Figma Wireframes & Handoff

MANDATORY: Follow `stage-protocol.md` for approval gates, question format, and
completion messages.

This stage translates the IA, UX flows, and M3 design tokens into structured
Figma wireframes, responsive frames (Compact / Medium / Expanded), synced Figma
Variables, and a machine-readable node map ready for Construction.

## Steps

### Step 1: Load Prior Context

- Read `m3-design-information-architecture.md` and `m3-design-ux-flows.md` from `<record>/ideation/m3-design-ia-ux/`
- Read `m3-design-token-spec.md` and `m3-design-component-catalog.md` from `<record>/inception/m3-design-system-tokens/`
- Load `design/dist/figma-variables.json`
- Consult `.agents/skills/figma-design-workflow/SKILL.md`.

### Step 2: Generate Clarifying Questions

Create `<record>/inception/m3-design-figma-wireframe/m3-design-figma-questions.md` covering:
- Existing Figma file URL/key (or confirm creating a new Figma file)
- Fidelity target for MVP review (mid-fidelity structural wireframes vs full Light/Dark M3 frames)
- Key interactive prototype paths to link
- Whether Figma Remote MCP OAuth is currently connected in this environment

### Step 3: Build Figma Wireframes (or Graceful Fallback)

- **When Figma Remote MCP (`https://mcp.figma.com/mcp`) is connected**:
  1. Create or open the target Figma file (`create_new_file` / inspect existing file).
  2. Sync M3 Light/Dark Variables from `design/dist/figma-variables.json`.
  3. Build Auto Layout pages (`00_Cover`, `01_IA_Flows`, `02_Wireframes_Compact`, `03_Wireframes_Expanded`, `04_Components_M3`, `05_Handoff_Specs`).
  4. Record actual Figma file URLs, node IDs, and Code Connect mapping plans.
- **When Figma MCP OAuth is NOT yet connected (graceful fallback)**:
  1. Do NOT block progress silently or fake Figma URLs.
  2. Produce exact frame-by-frame Auto Layout specifications (dimensions, padding, gap, token bindings, component variants) and optional standalone HTML/SVG wireframe previews under the record directory.
  3. Mark `sync_status: "pending_figma_oauth"` in `m3-design-figma-node-map.json` and document the exact sync steps for the user to run once authenticated.

### Step 4: Generate Handoff Artifacts

Produce under `<record>/inception/m3-design-figma-wireframe/`:
1. `m3-design-figma-handoff.md` — File & page inventory, breakpoint frames (Compact `<600px`, Medium `600–839px`, Expanded `840px+`), Code Connect component mapping table, open design feedback, and sync instructions.
2. `m3-design-figma-node-map.json` — Structured JSON mapping each screen/component and `UX{x}.{y}.{n}` ID to Figma `fileKey`, `nodeId` (or `null` when pending), breakpoint, and token bindings.

### Step 5: Completion Handoff

Hand completion to `stage-protocol.md` via
`{{INVOKE}} engine orchestrate report --stage m3-design-figma-wireframe --result <outcome>`.
That `report` call owns every lifecycle transition and advancement; never perform one in prose, and never narrate this bookkeeping to the user.

### Step 6: Present Completion & Request Approval

Completion emoji: :triangular_ruler:
Review path: `<record>/inception/m3-design-figma-wireframe/`
Standard approval gate (Approve / Request Changes).

## Sensors

Imports: `required-sections`, `upstream-coverage`.
