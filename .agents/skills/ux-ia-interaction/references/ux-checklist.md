# UX, IA & Reading Ergonomics Checklist

## Information Architecture
- [ ] Primary navigation has 3–5 clear destinations matching M3 Navigation Bar / Rail / Drawer.
- [ ] Every screen has a unique title, URL route, purpose statement, and primary action.
- [ ] Heading hierarchy (`h1` → `h2` → `h3`) and landmark regions (`header`, `nav`, `main`, `article`, `footer`) are defined.

## Bilingual Sentence-Split UX
- [ ] Sentences originate from structured JSON (`[{ "en": "...", "ja": "..." }]`) rather than naive `.` splitting (`e.g.`, `Next.js`, `v2.12`).
- [ ] Individual sentence reveal AND "Show/Hide all Japanese" toggle are supported.
- [ ] Active/focused sentence is clearly highlighted using tonal container + left indicator bar (not color alone).
- [ ] `lang="en"` and `lang="ja"` attributes are specified for correct screen-reader pronunciation and font fallback.

## State Matrix Coverage (Required per Screen)
| State | Expected UX |
| --- | --- |
| `idle` | Clean content display, clear primary CTA |
| `loading` | Geometry-matched skeletons or M3 linear progress indicator |
| `empty` | Friendly guidance + single clear action to populate/start |
| `error` | Inline error message in `error-container`, preserve context, explicit Retry button |
| `offline-pwa` | Serve cached digests; show subtle offline chip; queue non-destructive actions or disable live generation clearly |
| `focus` | High-contrast `:focus-visible` indicator and predictable tab sequence |
