# Ensoq — Product Seed (Gemini Brainstorming Summary)

- **Source**: https://share.gemini.google/6Jpqooh31LNW (Title: 「英語アプリAPI選定」, 2026-12-18〜12-25)
- **App Name**: **Ensoq** (English + Speed-reading / *sokudoku* inspired one-word coined name)
- **Target Client**: Web / PWA (mobile commute + desktop reading)
- **Design Baseline**: **Material Design 3 (M3)**

## 1. Purpose & Problem Statement
Train fast English reading comprehension (*speed-reading / skimming*) specifically so the user can quickly follow **English AI reasoning / thought logs and daily technical updates**.

## 2. Core MVP Feature
- Generate a daily summary of technical news/topics in **English** using AI.
- Split the summary accurately into **individual sentences** (period-delimited semantics without naive bugs on `e.g.`, `Next.js`, `v2.12`) and display **sentence-level Japanese translations**.
- **Key Implementation Insight**: Avoid calling a translation API per sentence. Request **Structured Outputs (JSON array)** in a single LLM call:
  ```json
  [
    {
      "en": "Cloudflare Workers now supports OIDC bindings.",
      "ja": "Cloudflare WorkersがOIDCバインディングをサポートするようになりました。"
    },
    {
      "en": "This allows keyless outbound calls to services like AWS.",
      "ja": "これにより、AWSなどのサービスへキーレスでアウトバウンド呼び出しが可能になります。"
    }
  ]
  ```

## 3. API & Backend Architecture
- **Selected MVP Choice (Keyless): Cloudflare Workers AI**
  - Built-in Worker `AI` binding with daily free quota and zero API key management.
  - Request Structured Outputs (JSON array of `{ en, ja }`) in a single inference call to prevent period-splitting errors and minimize request count.
  - Optional: place **Cloudflare AI Gateway** in front for rate limiting, caching, and logging.
- **Fallback / Historical Alternatives from Brainstorming**:
  - Google AI Studio (Gemini API Free Tier, e.g., `gemini-3.8-flash` / `gemini-3.5-flash-lite`) — static API key (`wrangler secret put GEMINI_API_KEY`); no GCP WIF/OIDC federation support, and since March 2026 GCP \$300 free trial credits cannot be used for Gemini API / AI Studio.
  - OpenAI API credits (only bundled with ChatGPT Pro / Business, not Plus \$20)
  - Google AI Pro / Ultra subscriptions (separate from external Gemini API free tier)
  - Vertex AI via Workers OIDC federation (requires GCP billing account; no permanent free tier)
  - Meta Muse API & Z.ai hosted API (no permanent free tier for developer APIs)

## 4. Planned UI/UX Direction (To Be Detailed in `m3-design-mvp`)
- Calm, low-chrome **Material Design 3** reading workspace.
- English-first presentation with tap/click/keyboard sentence-level Japanese reveal.
- Adaptive layout across Compact (mobile PWA bottom nav), Medium (rail), and Expanded (desktop multi-pane).
- Light & Dark theme support generated from an HCT seed color, WCAG 2.1 AA contrast verified.
- Offline caching of daily digests for commuting.
