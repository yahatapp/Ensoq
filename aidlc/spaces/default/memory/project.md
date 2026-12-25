# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->

## Rules from the m3-design plugin
<!-- plugin:m3-design:rules:0:2ad4e031 -->
<!-- The m3-design plugin owns this section and plugin sync rewrites it; put the team's own rules in team.md, outside this section. -->
### Material Design 3 & Design System Rules (m3-design)

- Base all UI specifications, wireframes, and implementations on **Material Design 3 (M3)** (`DESIGN.md` and `.agents/skills/material-design-3/SKILL.md`).
- Use the 3-tier W3C DTCG tokens under `design/tokens/*.tokens.json` as the single source of truth; compile outputs via `pnpm run tokens:build` and never hand-edit `design/dist/*`.
- **Zero hardcoded design values**: Feature CSS/TSX/components must consume semantic `--md-sys-*` CSS custom properties (or Tailwind v4 `@theme` mappings from `design/dist/tailwind-theme.css`), never raw hex colors or ad-hoc pixel tokens.
- Verify **WCAG 2.1 AA** contrast (`>= 4.5:1` for normal text) in both Light and Dark themes via `pnpm run tokens:audit`.
- Maintain **Figma-to-Code traceability**: Consult `m3-design-figma-handoff.md` and `m3-design-figma-node-map.json` (plus Figma Remote MCP `get_design_context` when authenticated) before implementing UI Units.
- Optimize for **English speed-reading UX**: Constrain prose lines to `55ch–75ch`, preserve structured sentence boundaries (`{ en, ja }`), support keyboard navigation, and respect `prefers-reduced-motion`.
<!-- /plugin:m3-design:rules:0:2ad4e031 -->
