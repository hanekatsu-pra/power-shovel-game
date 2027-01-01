CREATE TABLE IF NOT EXISTS v2_leaderboard (
  submission_id TEXT PRIMARY KEY NOT NULL,
  challenge_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 16),
  score INTEGER NOT NULL CHECK(score >= 0),
  critical_count INTEGER NOT NULL CHECK(critical_count BETWEEN 0 AND score / 50),
  achieved_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS v2_leaderboard_order
  ON v2_leaderboard(score DESC, critical_count DESC, achieved_at ASC, submission_id ASC);
