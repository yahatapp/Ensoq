# UX & Information Architecture Methodology (Ensoq / M3)

## 1. Information Architecture Checklist
- **Sitemap**: Keep primary destinations to 3–5 top-level views suited for M3 Navigation Bar (Compact) / Navigation Rail (Medium) / Navigation Drawer (Expanded).
- **Object Model**: Define core domain objects (e.g., Daily Digest, Sentence Pair `{ en, ja }`, Reading Session, Vocabulary/Bookmark Note) and their relationships.
- **Progressive Disclosure**: Surface the English text first for speed-reading focus; reveal sentence-level Japanese translation on tap, click, or keyboard shortcut without shifting layout destructively.

## 2. Reading Ergonomics & Cognitive Load
- Constrain primary English prose width to `55ch–75ch` (comfortable scanning measure).
- Use consistent sentence boundaries generated server-side via structured JSON (`[{ "en": "...", "ja": "..." }]`) rather than naive client-side period splitting.
- Minimize competing chrome during active reading sessions; provide a calm focus state.

## 3. Interaction & State Matrix
Every screen and interactive component must specify behavior for:
1. `idle` — Default ready state
2. `loading` — Skeleton or M3 linear/circular progress without layout jump
3. `empty` — Helpful action-oriented empty state (first run / no saved items)
4. `error` — Recoverable inline message with retry action (never lose user context)
5. `offline-pwa` — Cached digest availability and clear sync status
6. `focus` — Keyboard focus ring visibility, tab order, and landmark navigation

## 4. Traceability Convention
Assign `UX{x}.{y}.{n}` IDs for story-specific interaction decisions and `UX0.0.{n}` for app-wide rules (breakpoints, theme toggle, WCAG baseline, keyboard shortcuts).

## 5. Figma Wireframe Structure
- Organize pages: `00_Cover`, `01_IA_Flows`, `02_Wireframes_Compact`, `03_Wireframes_Expanded`, `04_Components_M3`, `05_Handoff_Specs`.
- Use Auto Layout everywhere so frames mirror CSS Flexbox/Grid behavior.
- Bind colors, spacing, typography, and corner radii to M3 Variables synced from `design/dist/figma-variables.json`.
