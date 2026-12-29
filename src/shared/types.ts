export type Category = "cloud" | "security" | "ai" | "tech";

export const CATEGORIES: readonly Category[] = ["cloud", "security", "ai", "tech"] as const;

export const CATEGORY_LABELS: Record<Category, { en: string; ja: string }> = {
  cloud: { en: "Cloud", ja: "クラウド" },
  security: { en: "Security", ja: "セキュリティ" },
  ai: { en: "Dev AI", ja: "開発者向けAI" },
  tech: { en: "Tech", ja: "主要テック" },
};

export interface SentencePair {
  en: string;
  ja: string;
}

export interface Topic {
  id: string;
  position: number;
  category: Category;
  titleEn: string;
  titleJa: string;
  sourceName: string;
  sourceUrl: string;
  sentences: SentencePair[];
  wordCount: number;
}

export type SourceMode = "workers-ai" | "seed";

export interface Digest {
  id: string;
  date: string;
  title: string;
  summaryNote: string;
  sourceMode: SourceMode;
  model: string;
  createdAt: string;
  topics: Topic[];
}

export interface DigestSummary {
  id: string;
  date: string;
  title: string;
  summaryNote: string;
  sourceMode: SourceMode;
  model: string;
  createdAt: string;
  topicCount: number;
  categories: Category[];
  totalWords: number;
}

export interface FeedArticleCandidate {
  category: Category;
  sourceName: string;
  title: string;
  url: string;
  publishedAt: string;
  snippet: string;
}

export function countEnglishWords(sentences: SentencePair[]): number {
  return sentences.reduce((sum, s) => {
    const words = s.en.trim().split(/\s+/).filter(Boolean).length;
    return sum + words;
  }, 0);
}

export function getJstDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date);
}
