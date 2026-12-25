---
name: figma-design-workflow
description: Use the official Figma Remote MCP server (https://mcp.figma.com/mcp) to sync M3 design tokens as Figma Variables, author Auto Layout wireframes and responsive frames, map Code Connect components, and execute design-to-code handoffs (with graceful fallback when OAuth is unauthenticated).
---

# Figma Design Workflow Skill (Remote MCP)

Use this skill during `m3-design-figma-wireframe` and Construction UI Units.

## Remote MCP Endpoint
- Server URL: `https://mcp.figma.com/mcp`
- Configured in: `.agents/plugins/figma/mcp_config.json`, `.codex/config.toml`, and `.mcp.json`
- Authentication: OAuth login on first connection (via Antigravity Plugins/MCP UI or Codex MCP auth).

## End-to-End Workflow
1. **Verify MCP Availability**: Check whether Figma MCP tools (`get_design_context`, `get_variable_defs`, `get_screenshot`, `create_new_file`, canvas-write tools) are active in the session.
2. **File & Page Organization**:
   - `00_Cover` — Project summary, status badge, token version, seed color
   - `01_IA_Flows` — Sitemap, navigation transitions, reading flow diagrams
   - `02_Wireframes_Compact` — Mobile/PWA (`390×844` / `<600px`)
   - `03_Wireframes_Expanded` — Tablet/Desktop (`840px+` & `1280×800`)
   - `04_Components_M3` — Reusable M3 component library (Navigation, Sentence Row, Digest Card, Buttons, Chips, Banner/Snackbar)
   - `05_Handoff_Specs` — State matrices, annotations, Code Connect mapping
3. **Variable Sync**: Import Light/Dark color, spacing, radius, and typography tokens from `design/dist/figma-variables.json`. Bind frames to variables instead of detached hex styles.
4. **Handoff Output**: Write `m3-design-figma-handoff.md` and `m3-design-figma-node-map.json` linking every screen/component and `UX{x}.{y}.{n}` ID to its Figma `fileKey` and `nodeId`.
5. **Design-to-Code**: During `code-generation`, call `get_design_context` on target nodes and implement strictly with `--md-sys-*` CSS variables and existing components.

## Graceful Fallback (When Figma MCP OAuth Is Pending)
- Never invent or fabricate Figma URLs, file keys, or node IDs.
- Emit structured Auto Layout specs (width/height rules, padding, gap, alignment, token bindings, component variants) plus optional standalone HTML/SVG wireframe previews.
- Set `"sync_status": "pending_figma_oauth"` in `m3-design-figma-node-map.json` and document the exact sync steps for the user once OAuth is connected.

## Reference
- [Figma MCP Playbook & Node Map Schema](./references/figma-mcp-playbook.md)
