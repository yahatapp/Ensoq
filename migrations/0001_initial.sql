CREATE TABLE IF NOT EXISTS digests (
  id TEXT PRIMARY KEY,
  digest_date TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary_note TEXT NOT NULL DEFAULT '',
  source_mode TEXT NOT NULL DEFAULT 'workers-ai',
  model TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  digest_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  category TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ja TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  sentences_json TEXT NOT NULL,
  word_count INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (digest_id) REFERENCES digests(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_digests_date ON digests(digest_date DESC);
CREATE INDEX IF NOT EXISTS idx_topics_digest ON topics(digest_id, position ASC);
