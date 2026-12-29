import { Hono } from "hono";
import { getJstDateString } from "../shared/types";
import { generateDigestWithAI } from "./ai-digest";
import { getDigestByDate, getLatestDigest, listDigestSummaries, saveDigest } from "./db";
import { fetchCandidateArticles } from "./feeds";
import { buildSeedDigests } from "./seed-data";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const app = new Hono<{ Bindings: Env }>();

async function runDailyGeneration(env: Env, digestDate: string) {
  const startedAt = Date.now();
  const candidates = await fetchCandidateArticles();
  console.log(
    JSON.stringify({
      event: "rss_candidates_fetched",
      digestDate,
      count: candidates.length,
    }),
  );
  const digest = await generateDigestWithAI(env, digestDate, candidates);
  await saveDigest(env.DB, digest);
  console.log(
    JSON.stringify({
      event: "digest_generated",
      digestDate,
      topics: digest.topics.length,
      model: digest.model,
      durationMs: Date.now() - startedAt,
    }),
  );
  return digest;
}

app.get("/api/health", (c) => {
  return c.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get("/api/digests", async (c) => {
  try {
    const items = await listDigestSummaries(c.env.DB, 30);
    return c.json({ digests: items });
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "list_digests_failed",
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return c.json({ error: "database_error", message: "Failed to load digest archive." }, 500);
  }
});

app.get("/api/digests/latest", async (c) => {
  try {
    const digest = await getLatestDigest(c.env.DB);
    if (!digest) {
      return c.json({ error: "no_digests", message: "No digests stored yet." }, 404);
    }
    return c.json({ digest });
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "get_latest_failed",
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return c.json({ error: "database_error", message: "Failed to load latest digest." }, 500);
  }
});

app.get("/api/digests/:date", async (c) => {
  const dateParam = c.req.param("date");
  if (!DATE_PATTERN.test(dateParam)) {
    return c.json({ error: "invalid_date", message: "Expected YYYY-MM-DD date format." }, 400);
  }
  try {
    const digest = await getDigestByDate(c.env.DB, dateParam);
    if (!digest) {
      return c.json({ error: "not_found", message: `No digest found for ${dateParam}.` }, 404);
    }
    return c.json({ digest });
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "get_digest_by_date_failed",
        date: dateParam,
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return c.json({ error: "database_error", message: "Failed to load digest." }, 500);
  }
});

app.post("/api/digests/seed", async (c) => {
  try {
    const digests = buildSeedDigests(getJstDateString());
    for (const digest of digests) {
      await saveDigest(c.env.DB, digest);
    }
    console.log(
      JSON.stringify({
        event: "seed_digests_saved",
        count: digests.length,
        latestDate: digests[0].date,
      }),
    );
    return c.json({ digest: digests[0], seededCount: digests.length });
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "seed_digests_failed",
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return c.json({ error: "seed_failed", message: "Failed to seed sample digests." }, 500);
  }
});

app.post("/api/digests/generate", async (c) => {
  const today = getJstDateString();
  let fallbackToSeed = false;
  try {
    const body = (await c.req.json().catch(() => null)) as { fallbackToSeed?: boolean } | null;
    fallbackToSeed = Boolean(body?.fallbackToSeed);
  } catch {
    fallbackToSeed = false;
  }

  try {
    const digest = await runDailyGeneration(c.env, today);
    return c.json({ digest, generated: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      JSON.stringify({
        event: "generate_digest_failed",
        digestDate: today,
        error: message,
      }),
    );

    if (fallbackToSeed) {
      const seedDigests = buildSeedDigests(today);
      await saveDigest(c.env.DB, seedDigests[0]);
      return c.json({
        digest: seedDigests[0],
        generated: false,
        fallbackUsed: true,
        warning: message,
      });
    }

    return c.json(
      {
        error: "generation_failed",
        message: "Live Workers AI generation is unavailable right now.",
        detail: message,
      },
      502,
    );
  }
});

export default {
  fetch: app.fetch,
  scheduled(controller, env, ctx) {
    const digestDate = getJstDateString(new Date(controller.scheduledTime));
    ctx.waitUntil(
      runDailyGeneration(env, digestDate).catch((err) => {
        console.error(
          JSON.stringify({
            event: "scheduled_generation_failed",
            digestDate,
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }),
    );
  },
} satisfies ExportedHandler<Env>;
