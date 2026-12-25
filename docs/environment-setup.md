# Ensoq Environment Setup & Extended AI-DLC v2 Workflow

This document summarizes the development, design-system, MCP, and workflow environment prepared before application development begins.

## 1. Extended AI-DLC v2 Flow (`m3-design-mvp`)

Default project scope is configured to **`m3-design-mvp`** in `aidlc.settings.json`, powered by the local validated AI-DLC v2 plugin at `aidlc-plugins/m3-design/` (composed into `.codex/` and `.agents/skills/`).

```mermaid
flowchart TD
    subgraph Init["Phase 0: Initialization"]
        I0["0.1-0.3 Scaffold / Detection / State Init"]
    end
    subgraph Ideation["Phase 1: Ideation"]
        S11["1.1 intent-capture"] --> S13["1.3 feasibility"]
        S13 --> S14["1.4 scope-definition"]
        S14 --> S16["1.6 rough-mockups"]
        S16 --> S18["1.8 m3-design-ia-ux (NEW)"]
    end
    subgraph Inception["Phase 2: Inception"]
        S21["2.1 reverse-engineering"] --> S22["2.2 practices-discovery"]
        S22 --> S23["2.3 requirements-analysis"]
        S23 --> S24["2.4 user-stories"]
        S24 --> S25["2.5 refined-mockups"]
        S25 --> S26["2.6 domain-design"]
        S26 --> S27["2.7 units-generation"]
        S27 --> S28["2.8 contract-design"]
        S28 --> S29["2.9 delivery-planning"]
        S29 --> S210["2.10 m3-design-system-tokens (NEW)"]
        S210 --> S211["2.11 m3-design-figma-wireframe (NEW)"]
    end
    subgraph Construction["Phase 3: Construction"]
        S31["3.1 functional-design"] --> S32["3.2 nfr-requirements"]
        S32 --> S33["3.3 nfr-design"]
        S33 --> S34["3.4 infrastructure-design"]
        S34 --> S35["3.5 code-generation (+ token/Figma checks)"]
        S35 --> S36["3.6 build-and-test (+ token audit)"]
        S36 --> S37["3.7 ci-pipeline"]
    end
    I0 --> S11
    S18 --> S21
    S211 --> S31
```

<!-- Text fallback: Phase 0 (0.1-0.3) -> Phase 1 Ideation (1.1 intent-capture, 1.3 feasibility, 1.4 scope-definition, 1.6 rough-mockups, 1.8 m3-design-ia-ux) -> Phase 2 Inception (2.1-2.9 core stages, 2.10 m3-design-system-tokens, 2.11 m3-design-figma-wireframe) -> Phase 3 Construction (3.1-3.4 design stages, 3.5 code-generation with Figma/token checks, 3.6 build-and-test with token audit, 3.7 ci-pipeline). Operation phase is skipped for MVP. -->

### Added Plugin Primitives (`aidlc-plugins/m3-design/`)
- **Scope**: `m3-design-mvp` (23 stages total after Initialization)
- **Agents**:
  - `m3-design-ux-architect-agent` — IA, user flows, reading ergonomics, interaction matrix, Figma wireframes
  - `m3-design-ui-engineer-agent` — M3 HCT palettes, W3C DTCG tokens, Style Dictionary builds, WCAG 2.1 AA audits
- **New Stages**:
  - `m3-design-ia-ux` (Ideation `1.8`)
  - `m3-design-system-tokens` (Inception `2.10`)
  - `m3-design-figma-wireframe` (Inception `2.11`)
- **Sensor**: `m3-design-token-audit` (`bun .codex/tools/aidlc-sensor-m3-design-token-audit.ts`) — advisory check over `m3-design-token-audit-summary.json`
- **Memory & Templates**:
  - Rules injected into `aidlc/spaces/default/memory/project.md`
  - Required-sections templates under `aidlc/spaces/default/memory/templates/`

## 2. Installed CLI Tools & Package Scripts

| Tool / Package | Version / Source | Purpose |
| --- | --- | --- |
| `aidlc` | `2.12.0` (`~/.local/bin/aidlc`) | AI-DLC v2 native CLI (`codex` harness) |
| `@material/material-color-utilities` | `0.3.0` | M3 HCT tonal palette & Light/Dark scheme generation |
| `style-dictionary` | `4.4.0` | W3C DTCG token compilation (CSS, Tailwind v4, JSON, Figma) |
| `wrangler` | `4.177.0` | Cloudflare Workers local dev & deployment CLI |

Key npm/pnpm scripts:
```bash
pnpm run tokens:generate-m3 -- --seed "#1A6B6B"   # Regenerate M3 HCT color tokens
pnpm run tokens:build                             # Build CSS / Tailwind v4 / JSON / Figma Variables
pnpm run tokens:audit                             # Validate DTCG schema, WCAG 2.1 AA & src/ hardcodes
pnpm run aidlc:doctor                             # Check AI-DLC health
pnpm run aidlc:plugin:validate                    # Validate aidlc-plugins/m3-design
pnpm run aidlc:plugin:build                       # Rebuild Codex projection of m3-design
pnpm run aidlc:plugin:list                        # Check installed vs composed plugin state
pnpm run aidlc:plugin:sync                        # Re-compose plugin after changes
```

> **Note on OverlayFS containers**: In container environments where overlayfs reports different `st_dev` for directories vs files, `aidlc engine plugin sync` may reject overwriting existing files. On standard Linux/macOS filesystems it runs directly without issue.

## 3. Workspace Skills & Figma Remote MCP

### Skills (`.agents/skills/`)
- `material-design-3` — M3 Web/PWA design guidelines, roles, components, motion, 10-category audit
- `design-system-tokens` — W3C DTCG 3-tier token schema & CLI runbook
- `ux-ia-interaction` — IA, reading ergonomics, bilingual sentence-split UX, state matrix
- `figma-design-workflow` — Figma Remote MCP playbook, node map schema, unauthenticated fallback
- Plus generated AI-DLC runner skills (`aidlc`, `m3-design-mvp`, `m3-design-ia-ux`, `m3-design-system-tokens`, `m3-design-figma-wireframe`, etc.)

### Figma Remote MCP (`https://mcp.figma.com/mcp`)
Configured in three places for portability:
- `.agents/plugins/figma/mcp_config.json` (Antigravity workspace plugin)
- `.codex/config.toml` (`[mcp_servers.figma]`)
- `.mcp.json` (generic MCP clients)

**To authenticate on your machine**:
- **Antigravity App**: Open **Plugins → Installed → MCP Servers** and click **Authenticate** next to `figma`.
- **Antigravity CLI**: Run `/mcp` and authenticate `figma`.
- **Codex CLI**: Start `codex` in the repo, trust project hooks if prompted, and complete Figma MCP OAuth when invoked.

*(Note: While Figma OAuth is unauthenticated, `m3-design-figma-wireframe` follows the documented fallback: emitting Auto Layout frame specs + preview files with `sync_status: "pending_figma_oauth"`.)*

## 4. Pre-Push Review Checklist
- [ ] Confirm two local commits on `main`: initial empty commit + environment setup commit (no app code under `src/`).
- [ ] Review `DESIGN.md`, `docs/product-seed.md`, `aidlc-plugins/m3-design/`, and starter seed color `#1A6B6B`.
- [ ] Push to GitHub when satisfied: `git push -u origin main`.
- [ ] Authenticate Figma Remote MCP before running `m3-design-figma-wireframe`.
- [ ] Begin MVP development with `/aidlc` (or `$aidlc` / `m3-design-mvp`).
