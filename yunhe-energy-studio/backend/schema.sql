CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  parameters TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS scenarios_created ON scenarios(created_at);
