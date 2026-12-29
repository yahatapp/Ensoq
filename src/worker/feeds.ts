import type { Category, FeedArticleCandidate } from "../shared/types";

export interface FeedSource {
  category: Category;
  name: string;
  url: string;
}

export const FEED_SOURCES: readonly FeedSource[] = [
  {
    category: "cloud",
    name: "AWS News Blog",
    url: "https://aws.amazon.com/blogs/aws/feed/",
  },
  {
    category: "cloud",
    name: "Cloudflare Blog",
    url: "https://blog.cloudflare.com/rss/",
  },
  {
    category: "security",
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
  },
  {
    category: "security",
    name: "Schneier on Security",
    url: "https://www.schneier.com/feed/atom/",
  },
  {
    category: "ai",
    name: "Simon Willison",
    url: "https://simonwillison.net/atom/everything/",
  },
  {
    category: "ai",
    name: "Hugging Face Blog",
    url: "https://huggingface.co/blog/feed.xml",
  },
  {
    category: "tech",
    name: "Hacker News",
    url: "https://hnrss.org/frontpage?points=150",
  },
] as const;

const MAX_FEED_BYTES = 262_144;
const FEED_TIMEOUT_MS = 8_000;
const MAX_SNIPPET_LENGTH = 500;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&amp;/g, "&");
}

function isTagNameChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    ch === "-" ||
    ch === ":"
  );
}

function findTagEnd(input: string, start: number): number {
  let quote: string | null = null;
  for (let i = start; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

function removeHtmlTags(input: string): string {
  const out: string[] = [];
  let skipUntilTag: "script" | "style" | null = null;
  let i = 0;

  while (i < input.length) {
    if (input[i] !== "<") {
      if (!skipUntilTag) out.push(input[i]);
      i++;
      continue;
    }

    let j = i + 1;
    let isClosing = false;
    if (j < input.length && input[j] === "/") {
      isClosing = true;
      j++;
    }

    const nameStart = j;
    while (j < input.length && isTagNameChar(input[j])) {
      j++;
    }
    const tagName = input.slice(nameStart, j).toLowerCase();
    const tagEnd = findTagEnd(input, j);

    if (tagEnd === -1) {
      // Drop incomplete trailing tag markup instead of leaving raw `<...`.
      break;
    }

    if (skipUntilTag) {
      if (isClosing && tagName === skipUntilTag) {
        skipUntilTag = null;
        out.push(" ");
      }
      i = tagEnd + 1;
      continue;
    }

    if (!isClosing && (tagName === "script" || tagName === "style")) {
      const selfClosing = input[tagEnd - 1] === "/";
      if (!selfClosing) {
        skipUntilTag = tagName;
      }
      out.push(" ");
      i = tagEnd + 1;
      continue;
    }

    // Only treat `<...>` as a tag when it starts with a valid tag name, comment, or declaration.
    if (tagName.length > 0 || input[i + 1] === "!" || input[i + 1] === "?") {
      out.push(" ");
      i = tagEnd + 1;
    } else {
      out.push(input[i]);
      i++;
    }
  }

  return out.join("");
}

export function stripHtmlToText(input: string): string {
  const decoded = decodeHtmlEntities(input);
  const stripped = removeHtmlTags(decoded);
  return decodeHtmlEntities(stripped).replace(/\s+/g, " ").trim();
}

function extractTagContent(block: string, tagNames: readonly string[]): string {
  for (const tag of tagNames) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
    const match = block.match(regex);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return "";
}

function extractAtomLink(block: string): string {
  const alternateMatch = block.match(
    /<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["'][^>]*\/?>/i,
  );
  if (alternateMatch?.[1]) {
    return decodeHtmlEntities(alternateMatch[1].trim());
  }
  const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch?.[1]) {
    return decodeHtmlEntities(hrefMatch[1].trim());
  }
  return stripHtmlToText(extractTagContent(block, ["link"]));
}

function sanitizeHttpUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function parseFeedXml(
  xml: string,
  meta: Pick<FeedSource, "category" | "name">,
  limit = 4,
): FeedArticleCandidate[] {
  if (!xml || typeof xml !== "string") return [];

  const rssItems = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(
    (m) => m[1],
  );
  const atomEntries =
    rssItems.length === 0
      ? [...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)].map((m) => m[1])
      : [];

  const rawEntries = rssItems.length > 0 ? rssItems : atomEntries;
  const results: FeedArticleCandidate[] = [];

  for (const entry of rawEntries) {
    if (results.length >= limit) break;

    const title = stripHtmlToText(extractTagContent(entry, ["title"]));
    const rawUrl = rssItems.length > 0
      ? stripHtmlToText(extractTagContent(entry, ["link", "guid"]))
      : extractAtomLink(entry);
    const url = sanitizeHttpUrl(rawUrl);

    if (!title || !url) continue;

    const publishedRaw = stripHtmlToText(
      extractTagContent(entry, ["pubDate", "published", "updated", "dc:date"]),
    );
    const rawSnippet = extractTagContent(entry, [
      "description",
      "summary",
      "content:encoded",
      "content",
    ]);
    const snippet = stripHtmlToText(rawSnippet).slice(0, MAX_SNIPPET_LENGTH);

    results.push({
      category: meta.category,
      sourceName: meta.name,
      title,
      url,
      publishedAt: publishedRaw || new Date().toISOString(),
      snippet: snippet || title,
    });
  }

  return results;
}

async function readBoundedText(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const chunks: string[] = [];
  let totalBytes = 0;

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
  } finally {
    await reader.cancel().catch(() => {});
  }

  return chunks.join("");
}

export async function fetchCandidateArticles(): Promise<FeedArticleCandidate[]> {
  const settled = await Promise.allSettled(
    FEED_SOURCES.map(async (source) => {
      const res = await fetch(source.url, {
        headers: {
          "User-Agent": "EnsoqBot/0.1 (+https://github.com/yahatapp/Ensoq)",
          Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
        },
        signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
      });
      if (!res.ok) {
        throw new Error(`Feed ${source.name} returned HTTP ${res.status}`);
      }
      const xml = await readBoundedText(res, MAX_FEED_BYTES);
      return parseFeedXml(xml, source, 3);
    }),
  );

  const byCategory = new Map<Category, FeedArticleCandidate[]>();
  for (const outcome of settled) {
    if (outcome.status === "fulfilled") {
      for (const item of outcome.value) {
        const list = byCategory.get(item.category) ?? [];
        list.push(item);
        byCategory.set(item.category, list);
      }
    } else {
      console.error(
        JSON.stringify({
          event: "feed_fetch_failed",
          error: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason),
        }),
      );
    }
  }

  const selected: FeedArticleCandidate[] = [];
  const order: Category[] = ["cloud", "security", "ai", "tech"];

  // Pick freshest candidate per category first to guarantee balanced coverage.
  for (const cat of order) {
    const items = byCategory.get(cat) ?? [];
    items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    if (items[0]) selected.push(items[0]);
  }

  // Optionally add one extra AI or Cloud topic if available to reach 5 topics max.
  if (selected.length < 5) {
    const extra = byCategory.get("ai")?.[1] ?? byCategory.get("cloud")?.[1];
    if (extra) selected.push(extra);
  }

  return selected.slice(0, 5);
}
