import { describe, expect, it } from "vitest";
import { parseFeedXml, stripHtmlToText } from "../src/worker/feeds";

describe("stripHtmlToText", () => {
  it("removes HTML tags, scripts, and decodes entities", () => {
    const input = `<p>Introducing <strong>Workers &amp; AI</strong> <script>alert(1)</script> — v2.14 &quot;Fast&quot; &#39;Mode&#39;.</p>`;
    expect(stripHtmlToText(input)).toBe(`Introducing Workers & AI — v2.14 "Fast" 'Mode'.`);
  });

  it("unwraps CDATA blocks", () => {
    expect(stripHtmlToText(`<![CDATA[<p>Hello &amp; world</p>]]>`)).toBe("Hello & world");
  });

  it("strips script and style blocks even with spaces in closing tags", () => {
    const input = `<p>Safe</p><script type="text/javascript">evil();</script ><style>body{display:none}</style\t><span>Text</span>`;
    expect(stripHtmlToText(input)).toBe("Safe Text");
  });
});

describe("parseFeedXml", () => {
  it("parses RSS 2.0 items safely", () => {
    const rss = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>AWS News</title>
          <item>
            <title><![CDATA[AWS launches OIDC support]]></title>
            <link>https://aws.amazon.com/blogs/aws/oidc-support/</link>
            <pubDate>Mon, 28 Dec 2026 08:00:00 GMT</pubDate>
            <description><![CDATA[<p>Use <b>short-lived</b> tokens with e.g. IAM roles.</p>]]></description>
          </item>
          <item>
            <title>Unsafe URL item</title>
            <link>javascript:alert(1)</link>
            <description>Should be skipped.</description>
          </item>
        </channel>
      </rss>`;

    const items = parseFeedXml(rss, { category: "cloud", name: "AWS News Blog" });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      category: "cloud",
      sourceName: "AWS News Blog",
      title: "AWS launches OIDC support",
      url: "https://aws.amazon.com/blogs/aws/oidc-support/",
      snippet: "Use short-lived tokens with e.g. IAM roles.",
    });
  });

  it("parses Atom entries with alternate link", () => {
    const atom = `<?xml version="1.0" encoding="utf-8"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <title>Simon Willison</title>
        <entry>
          <title>Structured JSON outputs in v2.14</title>
          <link rel="alternate" href="https://simonwillison.net/2026/Dec/28/json/" />
          <updated>2026-12-28T05:00:00Z</updated>
          <summary type="html">&lt;p&gt;Testing Next.js &amp;amp; edge AI.&lt;/p&gt;</summary>
        </entry>
      </feed>`;

    const items = parseFeedXml(atom, { category: "ai", name: "Simon Willison" });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      category: "ai",
      sourceName: "Simon Willison",
      title: "Structured JSON outputs in v2.14",
      url: "https://simonwillison.net/2026/Dec/28/json/",
      snippet: "Testing Next.js & edge AI.",
    });
  });

  it("returns empty array for malformed or empty input", () => {
    expect(parseFeedXml("", { category: "tech", name: "Empty" })).toEqual([]);
    expect(parseFeedXml("<not-a-feed>", { category: "tech", name: "Broken" })).toEqual([]);
  });
});
