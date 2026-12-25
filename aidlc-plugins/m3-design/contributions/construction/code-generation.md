---
target: code-generation
plugin: m3-design
adds:
  scopes:
    - m3-design-mvp
  requires_stage:
    - m3-design-figma-wireframe
  consumes:
    - artifact: m3-design-token-spec
      required: false
    - artifact: m3-design-figma-handoff
      required: false
  sensors:
    - m3-design-token-audit
fragments:
  - anchor: end-of-steps
    order: 100
---

## fragment: end-of-steps

### M3 Token & Figma Design-to-Code Enforcement (m3-design)

For UI Units:
1. Read `m3-design-token-spec.md`, `m3-design-component-catalog.md`, and
   `m3-design-figma-handoff.md` (when present). If Figma Remote MCP is
   authenticated, call `get_design_context` on the target node from
   `m3-design-figma-node-map.json`.
2. Reuse CSS custom properties (`var(--md-sys-*)`) or Tailwind v4 `@theme`
   tokens generated from `design/dist/`. **Never hardcode hex colors or
   ad-hoc spacing/radius pixel values** in components.
3. Run `pnpm run tokens:audit -- --report <record>/m3-design-token-audit-summary.json`
   before completing the Unit checkpoint so the `m3-design-token-audit` sensor
   verifies zero hardcoded color violations and zero WCAG 2.1 AA contrast
   failures.
