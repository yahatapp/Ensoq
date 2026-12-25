# Figma Remote MCP Guidelines (Ensoq)

- Always use Material Design 3 tokens synced from `design/dist/figma-variables.json` when creating or updating Figma Variables and frames.
- When implementing UI from Figma, fetch structured context via `get_design_context` and map all colors, typography, spacing, and corner radii to `--md-sys-*` CSS variables (zero hardcoded hex/px literals).
- Check existing project components before creating new ones; keep Code Connect / `m3-design-figma-node-map.json` updated.
- If Figma Remote MCP OAuth is not authenticated yet, never invent Figma URLs or node IDs. Follow the graceful fallback in `.agents/skills/figma-design-workflow/SKILL.md`: produce Auto Layout frame specs and standalone HTML/SVG previews with `sync_status: "pending_figma_oauth"`.
- Handle exported or placeholder assets carefully; prefer Material Symbols SVG icons and avoid embedding unlicensed external images.
