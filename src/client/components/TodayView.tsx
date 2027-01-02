import { CATEGORIES, CATEGORY_LABELS, type Category, type Digest, type Topic } from "../../shared/types";
import type { FontScale } from "../lib/storage";
import { IconArrowLeft, IconCloudOff, IconRefresh, IconSparkles } from "./Icons";
import { TopicCard } from "./TopicCard";

interface TodayViewProps {
  digest: Digest | null;
  visibleTopics: Topic[];
  loading: boolean;
  isEmpty: boolean;
  error: string | null;
  actionBusy: "generate" | "seed" | null;
  actionNotice: { tone: "error" | "info"; text: string } | null;
  fromCache: boolean;
  isArchiveDetail: boolean;
  activeCategory: Category | "all";
  fontScale: FontScale;
  readTopicIds: Set<string>;
  swappedTitles: Set<string>;
  swappedSentences: Record<string, Set<number>>;
  activeCursor: { topicId: string; sentenceIndex: number } | null;
  onSelectCategory: (cat: Category | "all") => void;
  onToggleTitle: (topicId: string) => void;
  onToggleSentence: (topicId: string, sentenceIndex: number) => void;
  onToggleTopicAll: (topicId: string) => void;
  onToggleRead: (topicId: string) => void;
  onGenerateLive: () => void;
  onLoadSample: () => void;
  onBackToArchive: () => void;
}

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function TodayView({
  digest,
  visibleTopics,
  loading,
  isEmpty,
  error,
  actionBusy,
  actionNotice,
  fromCache,
  isArchiveDetail,
  activeCategory,
  fontScale,
  readTopicIds,
  swappedTitles,
  swappedSentences,
  activeCursor,
  onSelectCategory,
  onToggleTitle,
  onToggleSentence,
  onToggleTopicAll,
  onToggleRead,
  onGenerateLive,
  onLoadSample,
  onBackToArchive,
}: TodayViewProps) {
  if (loading) {
    return (
      <div class="space-y-5" aria-busy="true" aria-label="Loading daily digest">
        <div class="space-y-3">
          <div class="skeleton-block h-5 w-32" />
          <div class="skeleton-block h-9 w-3/4" />
          <div class="skeleton-block h-2 w-full rounded-md-full" />
        </div>
        {[0, 1].map((idx) => (
          <div key={idx} class="rounded-md-large bg-md-surface-container-low p-5 space-y-4">
            <div class="flex justify-between">
              <div class="skeleton-block h-6 w-20 rounded-md-full" />
              <div class="skeleton-block h-6 w-24 rounded-md-full" />
            </div>
            <div class="skeleton-block h-7 w-5/6" />
            <div class="space-y-2">
              <div class="skeleton-block h-5 w-full" />
              <div class="skeleton-block h-5 w-11/12" />
              <div class="skeleton-block h-5 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isEmpty && !digest) {
    return (
      <div class="py-8">
        <div class="rounded-md-extra-large bg-md-surface-container-low p-6 text-center space-y-5">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-md-full bg-md-primary-container text-md-on-primary-container mx-auto">
            <IconSparkles className="w-6 h-6" />
          </div>
          <div class="space-y-2">
            <h1 class="text-md-headline-small font-semibold tracking-tight text-md-on-surface">
              Ready for your first English digest
            </h1>
            <p class="text-md-body-large leading-relaxed text-md-on-surface-variant">
              Ensoq turns Cloud, Security, Dev AI, and Tech news into crisp English paragraphs with
              in-place sentence-level Japanese swap.
            </p>
          </div>

          {actionNotice && (
            <div
              role="alert"
              class={
                actionNotice.tone === "error"
                  ? "rounded-md-medium bg-md-error-container text-md-on-error-container px-4 py-3 text-md-body-medium text-left"
                  : "rounded-md-medium bg-md-secondary-container text-md-on-secondary-container px-4 py-3 text-md-body-medium text-left"
              }
            >
              {actionNotice.text}
            </div>
          )}

          <div class="flex flex-col gap-3 pt-2">
            <button
              type="button"
              disabled={actionBusy !== null}
              onClick={onLoadSample}
              class="touch-target w-full inline-flex items-center justify-center gap-2 px-6 rounded-md-full bg-md-primary text-md-on-primary text-md-label-large font-medium hover:opacity-90 active:opacity-80 active:scale-[0.98] disabled:opacity-60 transition-transform cursor-pointer"
            >
              <IconSparkles className="w-4 h-4" />
              <span>{actionBusy === "seed" ? "Loading sample..." : "Load Sample Digest (Demo)"}</span>
            </button>

            <button
              type="button"
              disabled={actionBusy !== null}
              onClick={onGenerateLive}
              class="touch-target w-full inline-flex items-center justify-center gap-2 px-6 rounded-md-full bg-md-secondary-container text-md-on-secondary-container text-md-label-large font-medium hover:opacity-90 active:opacity-80 active:scale-[0.98] disabled:opacity-60 transition-transform cursor-pointer"
            >
              <IconRefresh className="w-4 h-4" />
              <span>{actionBusy === "generate" ? "Generating..." : "Generate via Workers AI"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error && !digest) {
    return (
      <div class="py-8">
        <div
          role="alert"
          class="rounded-md-large bg-md-error-container text-md-on-error-container p-6 space-y-4"
        >
          <h1 class="text-md-title-large font-semibold">Unable to load digest</h1>
          <p class="text-md-body-medium">{error}</p>
          <button
            type="button"
            onClick={onLoadSample}
            class="touch-target inline-flex items-center gap-2 px-5 rounded-md-full bg-md-primary text-md-on-primary text-md-label-large font-medium hover:opacity-90 active:opacity-80 transition-opacity cursor-pointer"
          >
            Load Sample Digest
          </button>
        </div>
      </div>
    );
  }

  if (!digest) return null;

  const totalTopics = digest.topics.length;
  const completedCount = digest.topics.filter((t) => readTopicIds.has(t.id)).length;
  const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  return (
    <div class="space-y-5">
      {/* Header metadata & progress */}
      <header class="space-y-3">
        {isArchiveDetail && (
          <button
            type="button"
            onClick={onBackToArchive}
            class="touch-target inline-flex items-center gap-2 px-3 -ml-3 rounded-md-full text-md-label-large font-medium text-md-primary hover:bg-md-surface-container-high active:bg-md-surface-container-high transition-colors cursor-pointer"
          >
            <IconArrowLeft className="w-4 h-4" />
            <span>Back to Archive</span>
          </button>
        )}

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-md-label-large font-medium text-md-primary">
              {formatDisplayDate(digest.date)}
            </span>
            {digest.sourceMode === "seed" && (
              <span class="px-2 py-1 rounded-md-full bg-md-surface-container-high text-md-on-surface-variant text-md-label-small font-medium">
                Sample digest
              </span>
            )}
            {fromCache && (
              <span class="inline-flex items-center gap-1 px-2 py-1 rounded-md-full bg-md-secondary-container text-md-on-secondary-container text-md-label-small font-medium">
                <IconCloudOff className="w-3.5 h-3.5" />
                Offline copy
              </span>
            )}
          </div>

          <span class="text-md-label-medium font-medium text-md-on-surface-variant tabular-nums">
            {completedCount} / {totalTopics} read
          </span>
        </div>

        <h1 class="text-md-headline-small leading-tight font-semibold tracking-tight text-md-on-surface">
          {digest.title}
        </h1>

        {/* M3 linear progress indicator */}
        <div
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalTopics}
          aria-label="Daily reading progress"
          class="h-1.5 w-full rounded-md-full bg-md-surface-container-highest overflow-hidden"
        >
          <div
            class="h-full rounded-md-full bg-md-primary transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Category filter chips & optional refresh */}
        <div class="flex items-center justify-between gap-2 pt-1">
          <div
            class="chip-scroller flex items-center gap-2 min-w-0 flex-1"
            role="group"
            aria-label="Filter by category"
          >
            <FilterChip
              active={activeCategory === "all"}
              label="All"
              onClick={() => onSelectCategory("all")}
            />
            {CATEGORIES.map((cat) => (
              <FilterChip
                key={cat}
                active={activeCategory === cat}
                label={CATEGORY_LABELS[cat].en}
                onClick={() => onSelectCategory(cat)}
              />
            ))}
          </div>

          {!isArchiveDetail && (
            <button
              type="button"
              disabled={actionBusy !== null}
              onClick={onGenerateLive}
              aria-label="Generate today's digest with Workers AI"
              class="touch-target shrink-0 inline-flex items-center justify-center rounded-md-full bg-md-surface-container-low text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.95] disabled:opacity-50 transition-transform cursor-pointer"
            >
              <IconRefresh className={actionBusy === "generate" ? "w-4 h-4 animate-spin" : "w-4 h-4"} />
            </button>
          )}
        </div>

        {actionNotice && (
          <div
            role="alert"
            class={
              actionNotice.tone === "error"
                ? "rounded-md-medium bg-md-error-container text-md-on-error-container px-4 py-3 text-md-body-medium"
                : "rounded-md-medium bg-md-secondary-container text-md-on-secondary-container px-4 py-3 text-md-body-medium"
            }
          >
            {actionNotice.text}
          </div>
        )}
      </header>

      {/* Topic cards */}
      {visibleTopics.length === 0 ? (
        <div class="rounded-md-large bg-md-surface-container-low p-6 text-center text-md-body-medium text-md-on-surface-variant">
          No topics match this category today.{" "}
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            class="text-md-primary font-medium underline cursor-pointer"
          >
            Show all topics
          </button>
        </div>
      ) : (
        <div class="space-y-4">
          {visibleTopics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              isRead={readTopicIds.has(topic.id)}
              fontScale={fontScale}
              titleIsJa={swappedTitles.has(topic.id)}
              swappedIndices={swappedSentences[topic.id] ?? new Set()}
              activeSentenceIndex={
                activeCursor?.topicId === topic.id ? activeCursor.sentenceIndex : null
              }
              onToggleTitle={onToggleTitle}
              onToggleSentence={onToggleSentence}
              onToggleTopicAll={onToggleTopicAll}
              onToggleRead={onToggleRead}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FilterChipProps {
  active: boolean;
  label: string;
  onClick: () => void;
}

function FilterChip({ active, label, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      class={
        active
          ? "touch-target snap-start shrink-0 px-4 rounded-md-small text-md-label-large font-medium whitespace-nowrap bg-md-secondary-container text-md-on-secondary-container hover:opacity-90 active:scale-[0.96] transition-transform cursor-pointer"
          : "touch-target snap-start shrink-0 px-4 rounded-md-small text-md-label-large font-medium whitespace-nowrap bg-md-surface-container-low text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.96] transition-transform cursor-pointer"
      }
    >
      {label}
    </button>
  );
}
