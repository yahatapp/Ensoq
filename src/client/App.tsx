import { useCallback, useEffect, useMemo, useState } from "preact/hooks";
import type { Category, Digest, DigestSummary } from "../shared/types";
import { AppShell, type AppView } from "./components/AppShell";
import { ArchiveView } from "./components/ArchiveView";
import { ShortcutDialog } from "./components/ShortcutDialog";
import { TodayView } from "./components/TodayView";
import {
  fetchArchiveList,
  fetchDigestByDate,
  fetchLatestDigest,
  generateLiveDigest,
  seedSampleDigests,
} from "./lib/api";
import {
  initLineMiniApp,
  resolveMiniAppConfig,
  type MiniAppState,
} from "./lib/line-mini-app";
import {
  loadFontScale,
  loadReadTopics,
  saveFontScale,
  saveReadTopics,
  type FontScale,
} from "./lib/storage";

interface Cursor {
  topicId: string;
  sentenceIndex: number;
}

export function App() {
  const [activeView, setActiveView] = useState<AppView>("today");
  const [selectedArchiveDate, setSelectedArchiveDate] = useState<string | null>(null);

  const [digest, setDigest] = useState<Digest | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEmpty, setIsEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  const [archiveItems, setArchiveItems] = useState<DigestSummary[]>([]);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveFromCache, setArchiveFromCache] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  const [actionBusy, setActionBusy] = useState<"generate" | "seed" | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    tone: "error" | "info";
    text: string;
  } | null>(null);

  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [fontScale, setFontScale] = useState<FontScale>(() => loadFontScale());
  const [readTopicIds, setReadTopicIds] = useState<Set<string>>(() => loadReadTopics());

  // Per-sentence and per-title in-place EN ⇄ JA swap state
  const [swappedTitles, setSwappedTitles] = useState<Set<string>>(() => new Set());
  const [swappedSentences, setSwappedSentences] = useState<Record<string, Set<number>>>({});
  // Only set on explicit hardware-keyboard navigation so mobile never shows a stray underline.
  const [activeCursor, setActiveCursor] = useState<Cursor | null>(null);

  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [miniAppState, setMiniAppState] = useState<MiniAppState>(() => {
    const initial = resolveMiniAppConfig({
      VITE_APP_MODE: import.meta.env.VITE_APP_MODE,
      VITE_LIFF_ID: import.meta.env.VITE_LIFF_ID,
    });
    return {
      mode: initial.mode,
      ready: !initial.enabled,
      inClient: false,
      error: null,
    };
  });

  useEffect(() => {
    let cancelled = false;
    void initLineMiniApp().then((state) => {
      if (!cancelled) {
        setMiniAppState(state);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const resetSwapState = useCallback(() => {
    setSwappedTitles(new Set());
    setSwappedSentences({});
    setActiveCategory("all");
    setActiveCursor(null);
  }, []);

  const loadToday = useCallback(async () => {
    setLoading(true);
    setError(null);
    setActionNotice(null);
    const result = await fetchLatestDigest();
    setDigest(result.digest);
    setIsEmpty(result.isEmpty);
    setFromCache(result.fromCache);
    setError(result.error ?? null);
    resetSwapState();
    setLoading(false);
  }, [resetSwapState]);

  const loadArchive = useCallback(async () => {
    setArchiveLoading(true);
    setArchiveError(null);
    const result = await fetchArchiveList();
    setArchiveItems(result.digests);
    setArchiveFromCache(result.fromCache);
    setArchiveError(result.error ?? null);
    setArchiveLoading(false);
  }, []);

  const loadByDate = useCallback(
    async (date: string) => {
      setSelectedArchiveDate(date);
      setActiveView("today");
      setLoading(true);
      setError(null);
      setActionNotice(null);
      const result = await fetchDigestByDate(date);
      setDigest(result.digest);
      setIsEmpty(result.isEmpty);
      setFromCache(result.fromCache);
      setError(result.error ?? null);
      resetSwapState();
      setLoading(false);
    },
    [resetSwapState],
  );

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  const handleNavigate = useCallback(
    (view: AppView) => {
      setActiveView(view);
      setActionNotice(null);
      if (view === "archive") {
        void loadArchive();
      } else if (view === "today" && selectedArchiveDate) {
        setSelectedArchiveDate(null);
        void loadToday();
      }
    },
    [loadArchive, loadToday, selectedArchiveDate],
  );

  const handleLoadSample = useCallback(async () => {
    setActionBusy("seed");
    setActionNotice(null);
    try {
      const seeded = await seedSampleDigests();
      setDigest(seeded);
      setIsEmpty(false);
      setError(null);
      setFromCache(false);
      setSelectedArchiveDate(null);
      resetSwapState();
      setActionNotice({
        tone: "info",
        text: "Loaded 3 sample digests. Tap any sentence to swap EN ⇄ JA in place.",
      });
      if (activeView === "archive") {
        await loadArchive();
      }
    } catch (err) {
      setActionNotice({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to load sample digest.",
      });
    } finally {
      setActionBusy(null);
    }
  }, [activeView, loadArchive, resetSwapState]);

  const handleGenerateLive = useCallback(async () => {
    setActionBusy("generate");
    setActionNotice(null);
    try {
      const result = await generateLiveDigest();
      setDigest(result.digest);
      setIsEmpty(false);
      setError(null);
      setFromCache(false);
      setSelectedArchiveDate(null);
      resetSwapState();
      setActionNotice({
        tone: "info",
        text: "Generated today's digest with Cloudflare Workers AI.",
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Workers AI generation failed.";
      setActionNotice({
        tone: "error",
        text: `Live Workers AI generation unavailable (${detail}). Use "Load Sample Digest" for local preview.`,
      });
    } finally {
      setActionBusy(null);
    }
  }, [resetSwapState]);

  const visibleTopics = useMemo(() => {
    if (!digest) return [];
    if (activeCategory === "all") return digest.topics;
    return digest.topics.filter((t) => t.category === activeCategory);
  }, [digest, activeCategory]);

  const allSwapped = useMemo(() => {
    if (visibleTopics.length === 0) return false;
    return visibleTopics.every((topic) => {
      const titleDone = swappedTitles.has(topic.id);
      const sentSet = swappedSentences[topic.id];
      return titleDone && sentSet && sentSet.size === topic.sentences.length;
    });
  }, [visibleTopics, swappedTitles, swappedSentences]);

  const toggleTitle = useCallback((topicId: string) => {
    setSwappedTitles((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  }, []);

  const toggleSentence = useCallback((topicId: string, sentenceIndex: number) => {
    setSwappedSentences((prev) => {
      const current = new Set(prev[topicId] ?? []);
      if (current.has(sentenceIndex)) current.delete(sentenceIndex);
      else current.add(sentenceIndex);
      return { ...prev, [topicId]: current };
    });
  }, []);

  const toggleTopicAll = useCallback(
    (topicId: string) => {
      const topic = digest?.topics.find((t) => t.id === topicId);
      if (!topic) return;

      const currentCount = swappedSentences[topicId]?.size ?? 0;
      const shouldShowJa = !(currentCount === topic.sentences.length && swappedTitles.has(topicId));

      setSwappedTitles((prev) => {
        const next = new Set(prev);
        if (shouldShowJa) next.add(topicId);
        else next.delete(topicId);
        return next;
      });

      setSwappedSentences((prev) => ({
        ...prev,
        [topicId]: shouldShowJa
          ? new Set(topic.sentences.map((_, i) => i))
          : new Set(),
      }));
    },
    [digest, swappedSentences, swappedTitles],
  );

  const toggleGlobalSwap = useCallback(() => {
    if (visibleTopics.length === 0) return;
    const shouldShowJa = !allSwapped;

    setSwappedTitles((prev) => {
      const next = new Set(prev);
      for (const t of visibleTopics) {
        if (shouldShowJa) next.add(t.id);
        else next.delete(t.id);
      }
      return next;
    });

    setSwappedSentences((prev) => {
      const next = { ...prev };
      for (const t of visibleTopics) {
        next[t.id] = shouldShowJa ? new Set(t.sentences.map((_, i) => i)) : new Set();
      }
      return next;
    });
  }, [allSwapped, visibleTopics]);

  const toggleRead = useCallback((topicId: string) => {
    setReadTopicIds((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      saveReadTopics(next);
      return next;
    });
  }, []);

  const toggleFontScale = useCallback(() => {
    setFontScale((prev) => {
      const next: FontScale = prev === "large" ? "normal" : "large";
      saveFontScale(next);
      return next;
    });
  }, []);

  const flatSentences = useMemo(() => {
    const list: Cursor[] = [];
    for (const t of visibleTopics) {
      for (let i = 0; i < t.sentences.length; i++) {
        list.push({ topicId: t.id, sentenceIndex: i });
      }
    }
    return list;
  }, [visibleTopics]);

  // Quiet hardware-keyboard shortcuts (hidden from touch-first UI)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable ||
        document.querySelector("dialog[open]")
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "?") {
        event.preventDefault();
        setShortcutOpen((o) => !o);
        return;
      }

      if (activeView !== "today" || flatSentences.length === 0) return;

      const currentIdx = activeCursor
        ? flatSentences.findIndex(
            (c) =>
              c.topicId === activeCursor.topicId &&
              c.sentenceIndex === activeCursor.sentenceIndex,
          )
        : -1;

      if (event.key === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        const nextIdx = currentIdx < 0 ? 0 : Math.min(flatSentences.length - 1, currentIdx + 1);
        const next = flatSentences[nextIdx];
        setActiveCursor(next);
        document.getElementById(`s-${next.topicId}-${next.sentenceIndex}`)?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      } else if (event.key === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        const prevIdx = currentIdx < 0 ? 0 : Math.max(0, currentIdx - 1);
        const prev = flatSentences[prevIdx];
        setActiveCursor(prev);
        document.getElementById(`s-${prev.topicId}-${prev.sentenceIndex}`)?.scrollIntoView({
          block: "center",
          behavior: "smooth",
        });
      } else if (event.key === " " || event.key === "t") {
        if (event.key === " " && target?.getAttribute("role") === "button") return;
        event.preventDefault();
        const targetCursor = activeCursor ?? flatSentences[0];
        if (targetCursor) {
          setActiveCursor(targetCursor);
          toggleSentence(targetCursor.topicId, targetCursor.sentenceIndex);
        }
      } else if (event.key === "n" || event.key === "p") {
        event.preventDefault();
        const topicIdx = visibleTopics.findIndex((t) => t.id === activeCursor?.topicId);
        const nextTopicIdx =
          event.key === "n"
            ? Math.min(visibleTopics.length - 1, Math.max(0, topicIdx + 1))
            : Math.max(0, topicIdx - 1);
        const targetTopic = visibleTopics[nextTopicIdx];
        if (targetTopic) {
          setActiveCursor({ topicId: targetTopic.id, sentenceIndex: 0 });
          document.getElementById(`topic-${targetTopic.id}`)?.scrollIntoView({
            block: "start",
            behavior: "smooth",
          });
        }
      } else if (event.key === "a") {
        event.preventDefault();
        toggleGlobalSwap();
      } else if (event.key === "m") {
        event.preventDefault();
        const tid = activeCursor?.topicId ?? visibleTopics[0]?.id;
        if (tid) toggleRead(tid);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeCursor,
    activeView,
    flatSentences,
    toggleGlobalSwap,
    toggleRead,
    toggleSentence,
    visibleTopics,
  ]);

  return (
    <AppShell
      activeView={activeView}
      fontScale={fontScale}
      allSwapped={allSwapped}
      canToggleAll={activeView === "today" && visibleTopics.length > 0}
      isPreview={miniAppState.mode === "preview"}
      onNavigate={handleNavigate}
      onToggleFontScale={toggleFontScale}
      onToggleGlobalSwap={toggleGlobalSwap}
      onOpenShortcuts={() => setShortcutOpen(true)}
    >
      {activeView === "today" ? (
        <TodayView
          digest={digest}
          visibleTopics={visibleTopics}
          loading={loading}
          isEmpty={isEmpty}
          error={error}
          actionBusy={actionBusy}
          actionNotice={actionNotice}
          fromCache={fromCache}
          isArchiveDetail={selectedArchiveDate !== null}
          activeCategory={activeCategory}
          fontScale={fontScale}
          readTopicIds={readTopicIds}
          swappedTitles={swappedTitles}
          swappedSentences={swappedSentences}
          activeCursor={activeCursor}
          onSelectCategory={setActiveCategory}
          onToggleTitle={toggleTitle}
          onToggleSentence={toggleSentence}
          onToggleTopicAll={toggleTopicAll}
          onToggleRead={toggleRead}
          onGenerateLive={() => void handleGenerateLive()}
          onLoadSample={() => void handleLoadSample()}
          onBackToArchive={() => handleNavigate("archive")}
        />
      ) : (
        <ArchiveView
          items={archiveItems}
          loading={archiveLoading}
          fromCache={archiveFromCache}
          error={archiveError}
          onSelectDate={(date) => void loadByDate(date)}
          onLoadSample={() => void handleLoadSample()}
          onRetry={() => void loadArchive()}
          actionBusy={actionBusy !== null}
        />
      )}

      <ShortcutDialog open={shortcutOpen} onClose={() => setShortcutOpen(false)} />
    </AppShell>
  );
}
