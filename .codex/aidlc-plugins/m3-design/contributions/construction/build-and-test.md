---
target: build-and-test
plugin: m3-design
adds:
  scopes:
    - m3-design-mvp
  sensors:
    - m3-design-token-audit
fragments:
  - anchor: end-of-steps
    order: 100
---

## fragment: end-of-steps

### M3 Design Token & Contrast Verification (m3-design)

As part of solution verification, execute:

```bash
pnpm run tokens:build && pnpm run tokens:audit -- --report <record>/m3-design-token-audit-summary.json
```

Confirm W3C DTCG token validity, Light/Dark WCAG 2.1 AA contrast ratios
(`>= 4.5:1`), and zero hardcoded color/token violations under `src/` before
finalizing the build summary.
