# M3 Components for Web/PWA Reference

## Adaptive Navigation by Window Size Class
| Window Size Class | Width | Recommended M3 Pattern |
| --- | --- | --- |
| Compact | `< 600px` | Bottom Navigation Bar (3–5 destinations) + Top App Bar |
| Medium | `600px–839px` | Navigation Rail (collapsed left rail) + Top App Bar |
| Expanded | `840px–1199px` | Navigation Rail or Standard Drawer; optional list-detail pane |
| Large | `1200px–1599px` | Permanent Navigation Drawer + canonical 2-pane reading layout |
| Extra-large | `>= 1600px` | Centered max-width reading stage with side panels |

## Component Selection & Semantic HTML Mapping
- **Buttons**: `<button>` — Filled (single primary CTA per view), Tonal (secondary emphasis), Outlined (alternative action), Text (inline/tertiary). Height `>= 40px`, touch target `>= 48×48px`.
- **Icon Buttons**: `<button aria-label="...">` with `48×48px` hit area (e.g., toggle translation, theme switch, audio/bookmark).
- **Chips**: Filter chips (`aria-pressed`), Assist chips (quick actions like "Show all JA").
- **Cards**: `<article>` using `surface-container-low` (filled) or `outline-variant` (outlined). Never nest cards inside cards.
- **Dialogs & Bottom Sheets**: Native `<dialog>` or focus-trapped modal with `Escape` close and `scrim` backdrop.
- **Progress Indicators**: Linear progress bar (`role="progressbar"`) for digest generation & reading progress; skeleton placeholders matching final line geometry.
- **Snackbars**: `role="status"` live region using `inverse-surface` / `inverse-on-surface` positioned safely above mobile bottom bar (`env(safe-area-inset-bottom)`).
- **State Layers**: Hover `8%`, Focus `12%`, Pressed `12%`, Dragged `16%` tint of the foreground/content color.
