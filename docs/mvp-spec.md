# Ensoq MVP Specification

## 1. Overview
Ensoq is a distraction-free English technical speed-reading Web/PWA built on a single Cloudflare Worker (Static Assets + Hono API + Cron Trigger).

- **Frontend**: Preact + Vite (`@cloudflare/vite-plugin` v2) + Tailwind CSS v4
- **Backend**: Hono on Cloudflare Workers (`cloudflare.config.ts` + `cf` CLI) + D1 (`DB`) + Workers AI (`AI`)
- **Design System**: Material Design 3 (M3) from seed `#F59E0B` (`oklch(76.9% 0.188 70.08)`, `SchemeTonalSpot`)
- **Auth (MVP)**: None (personal-use MVP; digests stored in D1, read progress/preferences/offline cache in browser `localStorage`)

## 2. Content Pipeline
### RSS / Atom Sources
| Category | Sources |
| --- | --- |
| `cloud` | AWS News Blog (`https://aws.amazon.com/blogs/aws/feed/`), Cloudflare Blog (`https://blog.cloudflare.com/rss/`) |
| `security` | The Hacker News (`https://feeds.feedburner.com/TheHackersNews`), Schneier on Security (`https://www.schneier.com/feed/atom/`) |
| `ai` | Simon Willison's Weblog (`https://simonwillison.net/atom/everything/`), Hugging Face Blog (`https://huggingface.co/blog/feed.xml`) |
| `tech` | Hacker News Frontpage (`https://hnrss.org/frontpage?points=150`) |

### Generation Flow
- Daily Cron Trigger (`0 21 * * *` UTC = 06:00 JST) calls `scheduled()`.
- Fetches feeds concurrently with bounded response size (256 KB per feed) and 8s timeout.
- Sends selected candidates to Workers AI (`env.AI.run`) with **Structured Outputs (`response_format: { type: "json_schema", json_schema }`)** to produce **3–5 topics × 4–6 sentences (`{ en, ja }`)** in a single inference call.
- Stores validated result in D1 (`digests`, `topics`).

## 3. D1 Schema (`migrations/0001_initial.sql`)
- `digests`: `id`, `digest_date` (UNIQUE), `title`, `summary_note`, `source_mode` (`workers-ai` | `seed`), `model`, `created_at`
- `topics`: `id`, `digest_id` (FK CASCADE), `position`, `category`, `title_en`, `title_ja`, `source_name`, `source_url`, `sentences_json`, `word_count`

## 4. API Endpoints
| Method & Path | Description |
| --- | --- |
| `GET /api/health` | Health check (`{ ok, timestamp }`) |
| `GET /api/digests` | List recent `DigestSummary[]` (newest first, limit 30) |
| `GET /api/digests/latest` | Return latest full `Digest` (`404` if empty) |
| `GET /api/digests/:date` | Return full `Digest` for `YYYY-MM-DD` |
| `POST /api/digests/generate` | Run live RSS + Workers AI generation for today (JST); optional `{ fallbackToSeed }` |
| `POST /api/digests/seed` | Seed 3 curated bilingual sample digests idempotently for local dev/demo |

## 5. Core Reading UX — In-Place Inline Sentence Swap
- Natural English paragraphs (`max-width: 68ch`, `lang="en"`).
- Tapping/clicking a sentence (or pressing `Space` / `t` on the active sentence) swaps **that exact sentence in place** to its Japanese translation (`lang="ja"`) highlighted with `--md-sys-color-primary-container` / `--md-sys-color-on-primary-container`.
- Tapping/pressing again reverts it to English. Multiple sentences can be swapped independently.
- Topic headline also swaps EN ⇄ JA on click/tap.
- Per-topic and global **All EN ⇄ All JA** toggles are provided.

### Keyboard Shortcuts (Desktop)
| Key | Action |
| --- | --- |
| `j` / `k` (or `↓` / `↑`) | Move active sentence focus forward / backward |
| `Space` / `t` | Swap active sentence EN ⇄ JA in place |
| `n` / `p` | Jump to next / previous topic |
| `a` | Toggle all sentences in current digest EN ⇄ JA |
| `m` | Mark/unmark active topic as read |
| `?` | Open keyboard shortcuts dialog |

### Adaptive Navigation & UI States
- **Compact (`< 600px`)**: Sticky top bar + bottom Navigation Bar (`>= 48×48px` targets).
- **Medium / Expanded (`>= 600px`)**: Left Navigation Rail + centered tonal reading column.
- **States**: `loading` (tonal skeletons), `empty` (onboarding with Generate & Demo Seed actions), `error` (`error-container` banner with retry & sample fallback), `offline` (`secondary-container` cached indicator), `ready`, `focus` (keyboard cursor underline + `:focus-visible` ring).
