import type { Category, Digest, DigestSummary, SentencePair, SourceMode, Topic } from "../shared/types";

interface DigestRow {
  id: string;
  digest_date: string;
  title: string;
  summary_note: string;
  source_mode: string;
  model: string;
  created_at: string;
}

interface TopicRow {
  id: string;
  digest_id: string;
  position: number;
  category: string;
  title_en: string;
  title_ja: string;
  source_name: string;
  source_url: string;
  sentences_json: string;
  word_count: number;
}

interface DigestSummaryRow extends DigestRow {
  topic_count: number;
  categories_csv: string | null;
  total_words: number | null;
}

function mapTopicRow(row: TopicRow): Topic {
  let sentences: SentencePair[] = [];
  try {
    const parsed = JSON.parse(row.sentences_json) as unknown;
    if (Array.isArray(parsed)) {
      sentences = parsed.filter(
        (s): s is SentencePair =>
          Boolean(s) && typeof s.en === "string" && typeof s.ja === "string",
      );
    }
  } catch {
    sentences = [];
  }

  return {
    id: row.id,
    position: row.position,
    category: row.category as Category,
    titleEn: row.title_en,
    titleJa: row.title_ja,
    sourceName: row.source_name,
    sourceUrl: row.source_url,
    sentences,
    wordCount: row.word_count,
  };
}

function mapDigest(row: DigestRow, topicRows: TopicRow[]): Digest {
  return {
    id: row.id,
    date: row.digest_date,
    title: row.title,
    summaryNote: row.summary_note,
    sourceMode: (row.source_mode === "seed" ? "seed" : "workers-ai") as SourceMode,
    model: row.model,
    createdAt: row.created_at,
    topics: topicRows.map(mapTopicRow),
  };
}

export async function getLatestDigest(db: D1Database): Promise<Digest | null> {
  const row = await db
    .prepare(
      `SELECT id, digest_date, title, summary_note, source_mode, model, created_at
       FROM digests
       ORDER BY digest_date DESC
       LIMIT 1`,
    )
    .first<DigestRow>();

  if (!row) return null;

  const topicsResult = await db
    .prepare(
      `SELECT id, digest_id, position, category, title_en, title_ja, source_name, source_url, sentences_json, word_count
       FROM topics
       WHERE digest_id = ?
       ORDER BY position ASC`,
    )
    .bind(row.id)
    .all<TopicRow>();

  return mapDigest(row, topicsResult.results);
}

export async function getDigestByDate(db: D1Database, digestDate: string): Promise<Digest | null> {
  const row = await db
    .prepare(
      `SELECT id, digest_date, title, summary_note, source_mode, model, created_at
       FROM digests
       WHERE digest_date = ?
       LIMIT 1`,
    )
    .bind(digestDate)
    .first<DigestRow>();

  if (!row) return null;

  const topicsResult = await db
    .prepare(
      `SELECT id, digest_id, position, category, title_en, title_ja, source_name, source_url, sentences_json, word_count
       FROM topics
       WHERE digest_id = ?
       ORDER BY position ASC`,
    )
    .bind(row.id)
    .all<TopicRow>();

  return mapDigest(row, topicsResult.results);
}

export async function listDigestSummaries(db: D1Database, limit = 30): Promise<DigestSummary[]> {
  const result = await db
    .prepare(
      `SELECT d.id, d.digest_date, d.title, d.summary_note, d.source_mode, d.model, d.created_at,
              COUNT(t.id) AS topic_count,
              GROUP_CONCAT(DISTINCT t.category) AS categories_csv,
              COALESCE(SUM(t.word_count), 0) AS total_words
       FROM digests d
       LEFT JOIN topics t ON t.digest_id = d.id
       GROUP BY d.id
       ORDER BY d.digest_date DESC
       LIMIT ?`,
    )
    .bind(limit)
    .all<DigestSummaryRow>();

  return result.results.map((row) => ({
    id: row.id,
    date: row.digest_date,
    title: row.title,
    summaryNote: row.summary_note,
    sourceMode: (row.source_mode === "seed" ? "seed" : "workers-ai") as SourceMode,
    model: row.model,
    createdAt: row.created_at,
    topicCount: Number(row.topic_count ?? 0),
    categories: row.categories_csv
      ? (row.categories_csv.split(",").filter(Boolean) as Category[])
      : [],
    totalWords: Number(row.total_words ?? 0),
  }));
}

export async function saveDigest(db: D1Database, digest: Digest): Promise<void> {
  // Replace any existing digest for the same date atomically inside a batch.
  const existing = await db
    .prepare(`SELECT id FROM digests WHERE digest_date = ?`)
    .bind(digest.date)
    .first<{ id: string }>();

  const statements: D1PreparedStatement[] = [];
  if (existing) {
    statements.push(db.prepare(`DELETE FROM topics WHERE digest_id = ?`).bind(existing.id));
    statements.push(db.prepare(`DELETE FROM digests WHERE id = ?`).bind(existing.id));
  }

  statements.push(
    db
      .prepare(
        `INSERT INTO digests (id, digest_date, title, summary_note, source_mode, model, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        digest.id,
        digest.date,
        digest.title,
        digest.summaryNote,
        digest.sourceMode,
        digest.model,
        digest.createdAt,
      ),
  );

  for (const topic of digest.topics) {
    statements.push(
      db
        .prepare(
          `INSERT INTO topics (id, digest_id, position, category, title_en, title_ja, source_name, source_url, sentences_json, word_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          topic.id,
          digest.id,
          topic.position,
          topic.category,
          topic.titleEn,
          topic.titleJa,
          topic.sourceName,
          topic.sourceUrl,
          JSON.stringify(topic.sentences),
          topic.wordCount,
        ),
    );
  }

  await db.batch(statements);
}
