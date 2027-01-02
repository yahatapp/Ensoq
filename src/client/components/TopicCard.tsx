import { CATEGORY_LABELS, type Topic } from "../../shared/types";
import { openExternalUrl } from "../lib/line-mini-app";
import type { FontScale } from "../lib/storage";
import { IconCheck, IconExternal, IconTranslate } from "./Icons";

interface TopicCardProps {
  topic: Topic;
  isRead: boolean;
  fontScale: FontScale;
  titleIsJa: boolean;
  swappedIndices: Set<number>;
  activeSentenceIndex: number | null;
  onToggleTitle: (topicId: string) => void;
  onToggleSentence: (topicId: string, sentenceIndex: number) => void;
  onToggleTopicAll: (topicId: string) => void;
  onToggleRead: (topicId: string) => void;
}

function getCategoryChipClass(_category: Topic["category"]): string {
  return "bg-md-surface-container-high text-md-on-surface-variant";
}

export function TopicCard({
  topic,
  isRead,
  fontScale,
  titleIsJa,
  swappedIndices,
  activeSentenceIndex,
  onToggleTitle,
  onToggleSentence,
  onToggleTopicAll,
  onToggleRead,
}: TopicCardProps) {
  const totalSentences = topic.sentences.length;
  const swappedCount = swappedIndices.size;
  const allJa = totalSentences > 0 && swappedCount === totalSentences && titleIsJa;
  const readMinutes = Math.max(1, Math.round(topic.wordCount / 180));

  return (
    <article
      id={`topic-${topic.id}`}
      class={
        isRead
          ? "rounded-md-large bg-md-surface-container-low/55 border border-md-outline-variant/25 p-5 transition-colors"
          : "rounded-md-large bg-md-surface-container-low border border-md-outline-variant/40 p-5 transition-colors"
      }
      aria-labelledby={`title-${topic.id}`}
    >
      {/* Topic header row */}
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span
            class={`inline-flex items-center px-3 py-1 rounded-md-full text-md-label-medium font-medium ${getCategoryChipClass(topic.category)}`}
          >
            {CATEGORY_LABELS[topic.category].en}
          </span>
          <span class="text-md-label-medium text-md-on-surface-variant tabular-nums">
            {topic.wordCount} words · ~{readMinutes} min
          </span>
        </div>

        <div class="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleTopicAll(topic.id)}
            aria-pressed={allJa}
            class={
              allJa
                ? "touch-target inline-flex items-center gap-1 px-3 rounded-md-full text-md-label-medium font-medium bg-md-primary-container text-md-on-primary-container hover:opacity-90 active:scale-[0.96] transition-transform cursor-pointer"
                : "touch-target inline-flex items-center gap-1 px-3 rounded-md-full text-md-label-medium font-medium text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.96] transition-transform cursor-pointer"
            }
          >
            <IconTranslate className="w-4 h-4" />
            <span>{allJa ? "EN" : "JA"}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleRead(topic.id)}
            aria-pressed={isRead}
            class={
              isRead
                ? "touch-target inline-flex items-center gap-1 px-3 rounded-md-full text-md-label-medium font-medium bg-md-secondary-container text-md-on-secondary-container hover:opacity-90 active:scale-[0.96] transition-transform cursor-pointer"
                : "touch-target inline-flex items-center gap-1 px-3 rounded-md-full text-md-label-medium font-medium text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.96] transition-transform cursor-pointer"
            }
          >
            <IconCheck className="w-4 h-4" />
            <span>{isRead ? "Read" : "Mark read"}</span>
          </button>
        </div>
      </div>

      {/* Swappable topic headline & body */}
      <div class={isRead ? "opacity-75 transition-opacity" : "transition-opacity"}>
        <h2 id={`title-${topic.id}`} class="text-md-title-large leading-snug font-semibold text-md-on-surface mb-4">
          <span
            role="button"
            tabIndex={0}
            aria-pressed={titleIsJa}
            lang={titleIsJa ? "ja" : "en"}
            data-lang={titleIsJa ? "ja" : "en"}
            onClick={() => onToggleTitle(topic.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggleTitle(topic.id);
              }
            }}
            class="topic-title-swap"
          >
            {titleIsJa ? topic.titleJa : topic.titleEn}
          </span>
        </h2>

        {/* In-place inline sentence swap paragraph */}
        <p class="reading-paragraph" data-font-scale={fontScale}>
          {topic.sentences.map((sentence, idx) => {
            const isJa = swappedIndices.has(idx);
            const isActive = activeSentenceIndex === idx;
            return (
              <>
                <span
                  id={`s-${topic.id}-${idx}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isJa}
                  aria-label={
                    isJa
                      ? `Sentence ${idx + 1} shown in Japanese. Tap to switch back to English.`
                      : `Sentence ${idx + 1} in English. Tap to swap to Japanese.`
                  }
                  lang={isJa ? "ja" : "en"}
                  data-lang={isJa ? "ja" : "en"}
                  data-active={isActive ? "true" : "false"}
                  class="sentence-unit"
                  onClick={() => onToggleSentence(topic.id, idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleSentence(topic.id, idx);
                    }
                  }}
                >
                  {isJa ? sentence.ja : sentence.en}
                </span>
                {idx < topic.sentences.length - 1 ? " " : ""}
              </>
            );
          })}
        </p>
      </div>

      {/* Subtle footer metadata */}
      <div class="mt-5 pt-3 border-t border-md-outline-variant/35 flex flex-wrap items-center justify-between gap-2 text-md-label-medium text-md-on-surface-variant">
        <span class="tabular-nums">
          {swappedCount === 0
            ? "Tap any sentence to swap EN ⇄ JA"
            : `${swappedCount}/${totalSentences} sentences in JA`}
        </span>

        <a
          href={topic.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (openExternalUrl(topic.sourceUrl)) {
              e.preventDefault();
            }
          }}
          class="touch-target inline-flex items-center gap-1 px-2 -mr-2 rounded-md-full font-medium text-md-primary hover:bg-md-surface-container-high active:bg-md-surface-container-high transition-colors"
        >
          <span>{topic.sourceName}</span>
          <IconExternal className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}
