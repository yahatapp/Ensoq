import { CATEGORY_LABELS, type DigestSummary } from "../../shared/types";
import { IconCloudOff, IconSparkles } from "./Icons";

interface ArchiveViewProps {
  items: DigestSummary[];
  loading: boolean;
  fromCache: boolean;
  error: string | null;
  onSelectDate: (date: string) => void;
  onLoadSample: () => void;
  actionBusy: boolean;
}

export function ArchiveView({
  items,
  loading,
  fromCache,
  error,
  onSelectDate,
  onLoadSample,
  actionBusy,
}: ArchiveViewProps) {
  return (
    <div class="reading-column space-y-md-6">
      <header class="space-y-md-2">
        <div class="flex items-center gap-md-2">
          <h1 class="text-[1.75rem] font-semibold tracking-tight text-md-on-surface">
            Archive
          </h1>
          {fromCache && (
            <span class="inline-flex items-center gap-md-1 px-md-2 py-md-1 rounded-md-full bg-md-secondary-container text-md-on-secondary-container text-[0.6875rem] font-medium">
              <IconCloudOff className="w-3.5 h-3.5" />
              Offline copy
            </span>
          )}
        </div>
        <p class="text-[0.875rem] text-md-on-surface-variant">
          Revisit past daily digests stored in D1 or cached on this device.
        </p>
      </header>

      {loading ? (
        <div class="space-y-md-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} class="rounded-md-large bg-md-surface-container-low p-md-5 space-y-md-3">
              <div class="skeleton-block h-4 w-28" />
              <div class="skeleton-block h-6 w-3/4" />
              <div class="skeleton-block h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error && items.length === 0 ? (
        <div role="alert" class="rounded-md-large bg-md-error-container text-md-on-error-container p-md-6">
          <p class="text-[0.875rem]">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <div class="rounded-md-large bg-md-surface-container-low p-md-8 text-center space-y-md-4">
          <p class="text-[0.9375rem] text-md-on-surface-variant">
            No digests have been saved yet.
          </p>
          <button
            type="button"
            disabled={actionBusy}
            onClick={onLoadSample}
            class="touch-target inline-flex items-center gap-md-2 px-md-5 rounded-md-full bg-md-primary text-md-on-primary text-[0.875rem] font-medium cursor-pointer"
          >
            <IconSparkles className="w-4 h-4" />
            <span>{actionBusy ? "Loading..." : "Load Sample Digests"}</span>
          </button>
        </div>
      ) : (
        <ul class="space-y-md-3">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelectDate(item.date)}
                class="w-full text-left rounded-md-large bg-md-surface-container-low active:bg-md-surface-container-high active:scale-[0.99] p-md-5 transition-transform cursor-pointer space-y-md-2"
              >
                <div class="flex flex-wrap items-center justify-between gap-md-2">
                  <span class="text-[0.8125rem] font-medium text-md-primary tabular-nums">
                    {item.date}
                  </span>
                  <span class="text-[0.75rem] text-md-on-surface-variant tabular-nums">
                    {item.topicCount} topics · {item.totalWords} words
                  </span>
                </div>

                <div class="text-[1.0625rem] font-semibold text-md-on-surface leading-snug">
                  {item.title}
                </div>

                <div class="flex flex-wrap items-center gap-md-2 pt-md-1">
                  {item.categories.map((cat) => (
                    <span
                      key={cat}
                      class="px-md-2 py-md-1 rounded-md-full bg-md-surface-container-highest text-md-on-surface-variant text-[0.6875rem] font-medium"
                    >
                      {CATEGORY_LABELS[cat]?.en ?? cat}
                    </span>
                  ))}
                  {item.sourceMode === "seed" && (
                    <span class="text-[0.6875rem] text-md-on-surface-variant">Sample</span>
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
