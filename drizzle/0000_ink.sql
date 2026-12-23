CREATE TABLE IF NOT EXISTS worksheet_ink (
  user_id TEXT NOT NULL,
  page_id TEXT NOT NULL,
  rev INTEGER NOT NULL DEFAULT 0,
  strokes TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (user_id, page_id)
);
