# M3 Typography, Shape & Elevation Reference

## 15-Role Type Scale (+ Reading & Code Extensions)
| Role | Size | Line Height | Weight | Tracking | Ensoq Usage |
| --- | --- | --- | --- | --- | --- |
| `display-large/medium/small` | 57 / 45 / 36px | 64 / 52 / 44px | 400 | -0.25 / 0 / 0px | Landing / empty hero |
| `headline-large/medium/small` | 32 / 28 / 24px | 40 / 36 / 32px | 400 | 0px | Daily digest headline |
| `title-large/medium/small` | 22 / 16 / 14px | 28 / 24 / 20px | 400 / 500 / 500 | 0 / 0.15 / 0.1px | Top app bar, card title, section headers |
| `body-large` | 16px | 26px (reading tuned) | 400 | 0.15–0.5px | Primary English speed-reading sentences |
| `body-medium` | 14px | 20px | 400 | 0.25px | Supporting Japanese translation / descriptions |
| `body-small` | 12px | 16px | 400 | 0.4px | Metadata, timestamps, source labels |
| `label-large/medium/small` | 14 / 12 / 11px | 20 / 16 / 16px | 500 | 0.1 / 0.5 / 0.5px | Buttons, tabs, chips, nav labels |

## Reading Measure & Bilingual Pairing
- English prose container: `max-width: 68ch` (ideal range `55ch–75ch`).
- Japanese translation text: paired directly under or beside its sentence with `on-surface-variant` tone so English stays dominant during skimming.
- Reasoning log / code snippets: monospace role (`JetBrains Mono` / `ui-monospace`).

## Shape Scale (Corner Radius)
- `none`: `0px` — Full-bleed canvases, top app bar
- `extra-small`: `4px` — Tooltips, snackbars, inline code chips
- `small`: `8px` — Compact chips, text fields, sentence highlight pill
- `medium`: `12px` — Cards, list groups, menus
- `large`: `16px` — FABs, drawers, floating panels
- `extra-large`: `28px` — Dialogs, bottom sheets
- `full`: `9999px` — Buttons, search bar, pill nav indicators, badges

## Elevation Model
- **Level 0**: Flat (`surface`, `box-shadow: none`)
- **Level 1**: Tonal lift (`surface-container-low`) — Subtle cards
- **Level 2**: Floating controls (`surface-container`) — Search bar, menus
- **Level 3**: Primary overlays (`surface-container-high`) — Dialogs, FAB at rest
- **Level 4–5**: High modals & tooltips
