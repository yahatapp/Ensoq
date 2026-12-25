# M3 Motion & Accessibility Reference

## Motion Easing Curves
- **Emphasized decelerate** (`cubic-bezier(0.05, 0.7, 0.1, 1)`): Elements entering screen (sheet open, translation drawer reveal).
- **Emphasized accelerate** (`cubic-bezier(0.3, 0, 0.8, 0.15)`): Elements exiting screen.
- **Standard** (`cubic-bezier(0.2, 0, 0, 1)`): State toggles, selection pills, hover/focus transitions.

## Duration Tokens
- `short1–short4`: `50ms / 100ms / 150ms / 200ms` — Micro-interactions, ripples, icon flips, sentence highlight.
- `medium1–medium4`: `250ms / 300ms / 350ms / 400ms` — Translation reveal expansion, card resize, view crossfade.
- `long1–long4`: `450ms / 500ms / 550ms / 600ms` — Modal/sheet transitions, large container transforms.

Always honor `@media (prefers-reduced-motion: reduce)` by collapsing transform animations to subtle instant or `<= 100ms` opacity fades.

## Accessibility Baseline (WCAG 2.1 AA)
- **Contrast**: `>= 4.5:1` for normal text, `>= 3.0:1` for large text (`>= 24px` regular or `>= 18.66px` bold) and UI component boundaries.
- **Keyboard**: Every interactive control reachable by `Tab`, operable by `Enter`/`Space`, modal dismissible with `Esc`, visible `:focus-visible` ring (`>= 2px` outline with offset).
- **Screen Readers**: Semantic `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`; logical `h1` → `h2` → `h3`; `lang="en"` on English sentences and `lang="ja"` on Japanese translations!
- **Touch & Zoom**: `>= 48×48px` tap targets; support `200%` text zoom without clipping or horizontal scroll.
- **Non-color cues**: Never signal active/error/completed state with color alone (pair with icon, weight, or label).
