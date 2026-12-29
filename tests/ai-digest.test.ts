import { describe, expect, it } from "vitest";
import { parseAndValidateAiDigest } from "../src/worker/ai-digest";

describe("parseAndValidateAiDigest", () => {
  const samplePayload = {
    title: "Edge AI and Security Brief",
    summaryNote: "Daily summary",
    topics: [
      {
        category: "ai",
        titleEn: "Structured Outputs Preserve Technical Abbreviations",
        titleJa: "構造化出力により技術略語が正確に保持される",
        sourceName: "Simon Willison",
        sourceUrl: "https://simonwillison.net/2026/example",
        sentences: [
          {
            en: "Frameworks like Next.js v16.2 ship built-in schema checks, e.g. for API payloads.",
            ja: "Next.js v16.2のようなフレームワークは、APIペイロード向けなどのスキーマ検証を標準搭載しています。",
          },
          {
            en: "Requesting paired sentences avoids naive period splitting bugs.",
            ja: "文ペアをまとめて要求することで、単純なピリオド分割のバグを回避できます。",
          },
          {
            en: "Both English and Japanese remain strictly aligned.",
            ja: "英語と日本語が厳密に対応したまま維持されます。",
          },
        ],
      },
    ],
  };

  it("accepts pre-parsed Workers AI response objects", () => {
    const digest = parseAndValidateAiDigest(
      { response: samplePayload },
      "2026-12-28",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    );

    expect(digest.date).toBe("2026-12-28");
    expect(digest.sourceMode).toBe("workers-ai");
    expect(digest.topics).toHaveLength(1);
    expect(digest.topics[0].sentences[0].en).toContain("Next.js v16.2");
    expect(digest.topics[0].sentences[0].en).toContain("e.g.");
    expect(digest.topics[0].wordCount).toBeGreaterThan(20);
  });

  it("parses JSON strings wrapped in markdown code fences", () => {
    const fenced = "```json\n" + JSON.stringify(samplePayload) + "\n```";
    const digest = parseAndValidateAiDigest({ response: fenced }, "2026-12-28", "test-model");
    expect(digest.topics).toHaveLength(1);
    expect(digest.topics[0].category).toBe("ai");
  });

  it("rejects payloads missing valid topics", () => {
    expect(() =>
      parseAndValidateAiDigest({ response: { title: "Empty", topics: [] } }, "2026-12-28", "m"),
    ).toThrow(/topics/i);
  });

  it("falls back unknown categories to tech and invalid URLs safely", () => {
    const digest = parseAndValidateAiDigest(
      {
        title: "Mixed",
        topics: [
          {
            ...samplePayload.topics[0],
            category: "unknown-cat",
            sourceUrl: "javascript:void(0)",
          },
        ],
      },
      "2026-12-28",
      "m",
    );
    expect(digest.topics[0].category).toBe("tech");
    expect(digest.topics[0].sourceUrl).toBe("https://news.ycombinator.com/");
  });
});
