---
name: ux-ia-interaction
description: Conduct designer-grade Information Architecture, user flow mapping, English speed-reading / bilingual sentence-split UX ergonomics, complete UI state matrices, and UX{x}.{y}.{n} traceability for Ensoq.
---

# UX, Information Architecture & Interaction Design Skill

Use this skill during Ideation (`m3-design-ia-ux`, `rough-mockups`) and Inception (`refined-mockups`, `user-stories`) to turn product ideas into rigorous, user-centered interaction specifications.

## Ensoq Reading-First UX Principles
1. **English-first speed reading**: Present clean, distraction-free English technical prose first so the user trains direct English comprehension (e.g., following AI reasoning logs).
2. **Non-destructive sentence-split translation**: Pair each server-structured sentence `{ en, ja }` so tapping, clicking, or pressing a shortcut toggles its Japanese translation smoothly without losing scroll position or causing jarring layout shifts.
3. **Optimal scan measure**: Constrain English body text to `55ch–75ch` (`~68ch` default) with generous line-height (`1.6–1.7`) and subtle visual grouping.
4. **Low-friction daily habit**: Make today's digest reachable in one tap from launch, show concise reading progress, and support offline PWA caching for commuting/mobile reading.
5. **Keyboard-first desktop flow**: Define single-key or `j`/`k`/`Space`/`t` shortcuts (with visible shortcut hints and input-focus guards) so engineers can skim rapidly without reaching for a mouse.

## Core Deliverables
1. **Sitemap & Adaptive Navigation** (Mermaid diagram + M3 Bar/Rail/Drawer mapping)
2. **Domain Object Model** (Digest, Topic/Tag, Sentence Pair `{ en, ja }`, Bookmark/Vocabulary, Reading Session)
3. **User Flows & Recovery Paths** (onboarding, daily digest read, reveal translation, generate/refresh error, offline fallback)
4. **Complete UI State Matrix** (`idle`, `loading`, `empty`, `error`, `offline-pwa`, `focus`)
5. **Traceable Decisions** (`UX0.0.{n}` app-wide, `UX{x}.{y}.{n}` story-scoped)

## Reference
- [UX, IA & Reading Ergonomics Checklist](./references/ux-checklist.md)
