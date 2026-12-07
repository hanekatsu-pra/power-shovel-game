CREATE TABLE IF NOT EXISTS play_challenge_results (
  challenge_id TEXT NOT NULL PRIMARY KEY,
  day_jst TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  critical_count INTEGER NOT NULL CHECK (critical_count >= 0 AND critical_count <= score / 50)
);

CREATE INDEX IF NOT EXISTS play_challenge_results_day_score ON play_challenge_results (day_jst, score);

CREATE VIEW IF NOT EXISTS play_daily_results AS
WITH ordered_scores AS (
  SELECT day_jst, score, critical_count,
    ROW_NUMBER() OVER (PARTITION BY day_jst ORDER BY score) AS score_rank,
    COUNT(*) OVER (PARTITION BY day_jst) AS score_count
  FROM play_challenge_results
)
SELECT day_jst,
  COUNT(*) AS challenge_finishes,
  AVG(CASE WHEN score_rank BETWEEN (score_count + 1) / 2 AND (score_count + 2) / 2 THEN score END) AS median_score,
  MAX(score) AS highest_score,
  SUM(critical_count > 0) AS plays_with_critical,
  ROUND(100.0 * SUM(critical_count > 0) / COUNT(*), 1) AS critical_play_percent
FROM ordered_scores
GROUP BY day_jst;
