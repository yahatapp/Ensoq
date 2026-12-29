import {
  CATEGORIES,
  countEnglishWords,
  type Category,
  type Digest,
  type FeedArticleCandidate,
  type SentencePair,
  type Topic,
} from "../shared/types";

export const DIGEST_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "summaryNote", "topics"],
  properties: {
    title: { type: "string" },
    summaryNote: { type: "string" },
    topics: {
      type: "array",
      minItems: 1,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "category",
          "titleEn",
          "titleJa",
          "sourceName",
          "sourceUrl",
          "sentences",
        ],
        properties: {
          category: { type: "string", enum: [...CATEGORIES] },
          titleEn: { type: "string" },
          titleJa: { type: "string" },
          sourceName: { type: "string" },
          sourceUrl: { type: "string" },
          sentences: {
            type: "array",
            minItems: 3,
            maxItems: 6,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["en", "ja"],
              properties: {
                en: { type: "string" },
                ja: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
} as const;

interface RawAiDigestPayload {
  title: string;
  summaryNote?: string;
  topics: Array<{
    category: string;
    titleEn: string;
    titleJa: string;
    sourceName: string;
    sourceUrl: string;
    sentences: Array<{ en: string; ja: string }>;
  }>;
}

function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    if (u.protocol === "https:" || u.protocol === "http:") {
      return u.toString();
    }
  } catch {
    // Fallback below
  }
  return "https://news.ycombinator.com/";
}

function extractJsonObject(raw: unknown): unknown {
  if (raw && typeof raw === "object") {
    if ("response" in raw) {
      const inner = (raw as { response: unknown }).response;
      if (inner && typeof inner === "object") return inner;
      if (typeof inner === "string") return extractJsonObject(inner);
    }
    return raw;
  }

  if (typeof raw !== "string") {
    throw new Error("Workers AI returned an unexpected empty response.");
  }

  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error("Failed to parse JSON from Workers AI response.");
  }
}

export function parseAndValidateAiDigest(
  raw: unknown,
  digestDate: string,
  model: string,
): Digest {
  const parsed = extractJsonObject(raw) as Partial<RawAiDigestPayload>;

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid digest payload: expected an object.");
  }
  if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) {
    throw new Error("Invalid digest payload: topics array is missing or empty.");
  }

  const digestId = `digest-${digestDate}`;
  const topics: Topic[] = [];

  for (let i = 0; i < parsed.topics.length; i++) {
    const item = parsed.topics[i];
    if (!item || typeof item !== "object") continue;

    const titleEn = typeof item.titleEn === "string" ? item.titleEn.trim() : "";
    const titleJa = typeof item.titleJa === "string" ? item.titleJa.trim() : "";
    if (!titleEn || !titleJa || !Array.isArray(item.sentences)) continue;

    const sentences: SentencePair[] = item.sentences
      .filter(
        (s): s is SentencePair =>
          Boolean(s) &&
          typeof s.en === "string" &&
          typeof s.ja === "string" &&
          s.en.trim().length > 0 &&
          s.ja.trim().length > 0,
      )
      .map((s) => ({
        en: s.en.trim(),
        ja: s.ja.trim(),
      }));

    if (sentences.length === 0) continue;

    const category: Category = isCategory(String(item.category))
      ? (item.category as Category)
      : "tech";

    topics.push({
      id: `${digestId}-topic-${i + 1}`,
      position: i + 1,
      category,
      titleEn,
      titleJa,
      sourceName:
        typeof item.sourceName === "string" && item.sourceName.trim()
          ? item.sourceName.trim()
          : "Tech Feed",
      sourceUrl: normalizeUrl(typeof item.sourceUrl === "string" ? item.sourceUrl : ""),
      sentences,
      wordCount: countEnglishWords(sentences),
    });
  }

  if (topics.length === 0) {
    throw new Error("Invalid digest payload: no valid topics remained after validation.");
  }

  return {
    id: digestId,
    date: digestDate,
    title:
      typeof parsed.title === "string" && parsed.title.trim()
        ? parsed.title.trim()
        : `Daily Tech Digest — ${digestDate}`,
    summaryNote:
      typeof parsed.summaryNote === "string" ? parsed.summaryNote.trim() : "",
    sourceMode: "workers-ai",
    model,
    createdAt: new Date().toISOString(),
    topics,
  };
}

export function buildDigestMessages(
  digestDate: string,
  candidates: FeedArticleCandidate[],
): Array<{ role: "system" | "user"; content: string }> {
  const system = [
    "You are an expert bilingual technical editor for Ensoq, an English speed-reading app for Japanese software engineers.",
    "Given candidate technical news items, produce a concise daily digest as strict JSON matching the provided schema.",
    "Rules:",
    "- Write 3 to 5 topics using the provided candidates (preserve each candidate's sourceName, sourceUrl, and category).",
    "- For each topic, write 4 to 6 crisp, accurate, natural technical English sentences (`en`).",
    "- Pair every single English sentence 1-to-1 with a clear, faithful Japanese translation (`ja`).",
    "- Each `en` entry MUST be exactly one complete sentence so abbreviations like `e.g.`, `Next.js`, `v2.14`, or `CVE-2026-1234` stay intact inside the sentence.",
    "- Keep tone analytical, calm, and practical for engineers training fast reading of technical logs and announcements.",
  ].join("\n");

  const formattedCandidates = candidates
    .map(
      (c, idx) =>
        `${idx + 1}. [${c.category}] ${c.sourceName}\n   Title: ${c.title}\n   URL: ${c.url}\n   Snippet: ${c.snippet}`,
    )
    .join("\n\n");

  const user = [
    `Date (JST): ${digestDate}`,
    "Candidate articles:",
    formattedCandidates,
    "",
    "Generate the structured bilingual JSON digest.",
  ].join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export async function generateDigestWithAI(
  env: Env,
  digestDate: string,
  candidates: FeedArticleCandidate[],
): Promise<Digest> {
  if (candidates.length === 0) {
    throw new Error("No candidate RSS articles were retrieved to summarize.");
  }

  const model = env.AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
  const messages = buildDigestMessages(digestDate, candidates);

  // Use Workers AI binding with JSON Mode Structured Outputs.
  const aiInput = {
    messages,
    response_format: {
      type: "json_schema" as const,
      json_schema: DIGEST_JSON_SCHEMA,
    },
    max_tokens: 3072,
    temperature: 0.3,
  };

  const result = await env.AI.run(
    model as Parameters<typeof env.AI.run>[0],
    aiInput as Parameters<typeof env.AI.run>[1],
  );

  return parseAndValidateAiDigest(result, digestDate, model);
}
