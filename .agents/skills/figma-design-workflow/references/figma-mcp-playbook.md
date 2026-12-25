# Figma MCP Playbook & Node Map Schema

## Key Remote MCP Tool Calls
- **Create / inspect files**: `create_new_file` (when starting a new Ensoq file), or pass the user-provided Figma file URL/key.
- **Write frames & variables**: Use Figma canvas-write tools with Auto Layout (horizontal/vertical hug/fill) bound to M3 Variables from `design/dist/figma-variables.json`.
- **Read design context**: `get_design_context` and `get_variable_defs` during Construction to translate frames accurately into semantic HTML/CSS/TSX.
- **Visual check**: `get_screenshot` to compare rendered frames against implemented previews.
- **Component link**: Record Code Connect paths linking Figma component variants to `src/components/*`.

## `m3-design-figma-node-map.json` Schema
```json
{
  "schemaVersion": 1,
  "sync_status": "synced | pending_figma_oauth",
  "fileKey": null,
  "fileUrl": null,
  "tokenSource": "design/dist/figma-variables.json",
  "frames": [
    {
      "id": "screen-daily-reader",
      "uxIds": ["UX0.0.1", "UX1.1.1"],
      "breakpoint": "compact | medium | expanded",
      "nodeId": null,
      "autoLayout": {
        "direction": "VERTICAL",
        "padding": "var(--md-sys-spacing-4)",
        "gap": "var(--md-sys-spacing-4)"
      },
      "components": ["TopAppBar", "SentencePairRow", "NavigationBar"]
    }
  ]
}
```

## Notes on Rate Limits
- Starter/View/Collab plans have tight monthly read-tool quotas on Figma MCP. Prefer batching `get_design_context` per finished frame and caching structured specs in `m3-design-figma-handoff.md`.
