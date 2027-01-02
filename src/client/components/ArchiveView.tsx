import { CATEGORY_LABELS, type DigestSummary } from "../../shared/types";
import { IconCloudOff, IconSparkles } from "./Icons";

interface ArchiveViewProps {
  items: DigestSummary[];
  loading: boolean;
  fromCache: boolean;
  error: string | null;
  onSelectDate: (date: string) => void;
  onLoadSample: () => void;
  onRetry: () => void;
  actionBusy: boolean;
}

export function ArchiveView({
  items,
  loading,
  fromCache,
  error,
  onSelectDate,
  onLoadSample,
  onRetry,
  actionBusy,
}: ArchiveViewProps) {
  return (
    <div class="space-y-6">
      <header class="space-y-2">
        <div class="flex items-center gap-2">
          <h1 class="text-md-headline-medium font-semibold tracking-tight text-md-on-surface">
            Archive
          </h1>
          {fromCache && (
            <span class="inline-flex items-center gap-1 px-2 py-1 rounded-md-full bg-md-secondary-container text-md-on-secondary-container text-md-label-small font-medium">
              <IconCloudOff className="w-3.5 h-3.5" />
              Offline copy
            </span>
          )}
        </div>
        <p class="text-md-body-medium text-md-on-surface-variant">
          Revisit past daily digests stored in D1 or cached on this device.
        </p>
      </header>

      {loading ? (
        <div class="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} class="rounded-md-large bg-md-surface-container-low p-5 space-y-3">
              <div class="skeleton-block h-4 w-28" />
              <div class="skeleton-block h-6 w-3/4" />
              <div class="skeleton-block h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error && items.length === 0 ? (
        <div role="alert" class="rounded-md-large bg-md-error-container text-md-on-error-container p-6 space-y-4">
          <p class="text-md-body-medium">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            class="touch-target inline-flex items-center gap-2 px-5 rounded-md-full bg-md-primary text-md-on-primary text-md-label-large font-medium hover:opacity-90 active:opacity-80 transition-opacity cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div class="rounded-md-large bg-md-surface-container-low p-8 text-center space-y-4">
          <p class="text-md-body-large text-md-on-surface-variant">
            No digests have been saved yet.
          </p>
          <button
            type="button"
            disabled={actionBusy}
            onClick={onLoadSample}
            class="touch-target inline-flex items-center gap-2 px-5 rounded-md-full bg-md-primary text-md-on-primary text-md-label-large font-medium hover:opacity-90 active:opacity-80 transition-opacity cursor-pointer"
          >
            <IconSparkles className="w-4 h-4" />
            <span>{actionBusy ? "Loading..." : "Load Sample Digests"}</span>
          </button>
        </div>
      ) : (
        <ul class="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelectDate(item.date)}
                class="w-full text-left rounded-md-large bg-md-surface-container-low border border-md-outline-variant/40 hover:bg-md-surface-container active:bg-md-surface-container-high active:scale-[0.99] p-5 transition-colors cursor-pointer space-y-2"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-md-label-large font-medium text-md-primary tabular-nums">
                    {item.date}
                  </span>
                  <span class="text-md-label-medium text-md-on-surface-variant tabular-nums">
                    {item.topicCount} topics · {item.totalWords} words
                  </span>
                </div>

                <div class="text-md-title-medium font-semibold text-md-on-surface leading-snug">
                  {item.title}
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                  {item.categories.map((cat) => (
                    <span
                      key={cat}
                      class="px-2 py-1 rounded-md-full bg-md-surface-container-highest text-md-on-surface-variant text-md-label-small font-medium"
                    >
                      {CATEGORY_LABELS[cat]?.en ?? cat}
                    </span>
                  ))}
                  {item.sourceMode === "seed" && (
                    <span class="text-md-label-small text-md-on-surface-variant">Sample</span>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
