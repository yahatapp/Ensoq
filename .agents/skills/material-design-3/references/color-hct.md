# M3 Color & HCT System Reference

## Generative Pipeline
`Seed color (#RRGGBB)` → `HCT (Hue, Chroma, Tone)` → `5+ Tonal Palettes` (Primary, Secondary, Tertiary, Neutral, Neutral Variant, Error) → `Light & Dark SchemeTonalSpot` → `Semantic CSS Variables (--md-sys-color-*)`.

## Core Semantic Roles (Always Pair Foreground & Container)
| Surface / Container | Foreground Role | Usage |
| --- | --- | --- |
| `primary` | `on-primary` | High-emphasis CTAs, active indicators |
| `primary-container` | `on-primary-container` | Tonal buttons, selected nav pills, active chips |
| `secondary` | `on-secondary` | Supporting interactive accents |
| `secondary-container` | `on-secondary-container` | Filter chips, subtle active surfaces |
| `tertiary` | `on-tertiary` | Balanced highlight accent (e.g., reading streak / glossary hint) |
| `tertiary-container` | `on-tertiary-container` | Highlighted sentence translation / badge |
| `error` | `on-error` | Destructive actions, critical validation errors |
| `error-container` | `on-error-container` | Inline error banners |
| `surface` | `on-surface` | Primary page canvas and main reading prose |
| `surface` / `surface-container-*` | `on-surface-variant` | Secondary metadata, Japanese hint captions, icons |
| `inverse-surface` | `inverse-on-surface` | Snackbars, tooltips |

## Surface Container Hierarchy
Use progressive tone steps instead of borders/drop shadows:
- `surface-container-lowest`: Highest contrast reading sheet inside a tinted canvas
- `surface-container-low`: Elevated subtle cards, reading controls
- `surface-container`: Navigation bars/rails, standard containers
- `surface-container-high`: Dialogs, expanded sheets, search bars
- `surface-container-highest`: Input wells, active pressed containers

## Borders & Scrim
- `outline`: Interactive input borders, high-emphasis dividers
- `outline-variant`: Hairline subtle dividers (`1px`)
- `scrim`: Modal backdrops (with controlled opacity)
