# Ensoq Environment Setup

This document summarizes the development, design-system, and MCP environment configured for Ensoq.

## 1. Installed Tools & Package Scripts

| Tool / Package | Version / Source | Purpose |
| --- | --- | --- |
| `@material/material-color-utilities` | `0.3.0` | M3 HCT tonal palette & Light/Dark scheme generation |
| `style-dictionary` | `4.4.0` | W3C DTCG token compilation (CSS, Tailwind v4, JSON, Figma) |
| `cf` | `1.4.0` | Cloudflare CLI for typed config, local D1 migrations & deployment |
| `@cloudflare/vite-plugin` | `2.x` | Vite integration using `cloudflare.config.ts` |

Key npm/pnpm scripts:
```bash
pnpm run tokens:generate-m3 -- --seed "#F59E0B"   # Regenerate M3 HCT color tokens
pnpm run tokens:build                             # Build CSS / Tailwind v4 / JSON / Figma Variables
pnpm run tokens:audit                             # Validate DTCG schema, WCAG 2.1 AA & src/ hardcodes
```

## 2. Workspace Skills & Figma Remote MCP

### Skills (`.agents/skills/`)
- `material-design-3` — M3 Web/PWA design guidelines, roles, components, motion, 10-category audit
- `design-system-tokens` — W3C DTCG 3-tier token schema & CLI runbook
- `ux-ia-interaction` — IA, reading ergonomics, bilingual sentence-split UX, state matrix
- `figma-design-workflow` — Figma Remote MCP playbook, node map schema, unauthenticated fallback

### Figma Remote MCP (`https://mcp.figma.com/mcp`)
Configured in:
- `.agents/plugins/figma/mcp_config.json` (Antigravity workspace plugin)
- `.mcp.json` (generic MCP clients)

**To authenticate on your machine**:
- **Antigravity App**: Open **Plugins → Installed → MCP Servers** and click **Authenticate** next to `figma`.
- **Antigravity CLI**: Run `/mcp` and authenticate `figma`.

*(Note: While Figma OAuth is unauthenticated, emit Auto Layout frame specs + preview files with `sync_status: "pending_figma_oauth"` instead of fabricating Figma URLs or node IDs.)*

## 3. Pre-Development Checklist
- [ ] Review `DESIGN.md`, `docs/product-seed.md`, and starter seed color `#F59E0B`.
- [ ] Authenticate Figma Remote MCP before syncing Figma Variables and wireframes.
