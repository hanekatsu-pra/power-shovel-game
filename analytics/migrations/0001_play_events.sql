CREATE TABLE IF NOT EXISTS play_events (
  event_id TEXT NOT NULL PRIMARY KEY,
  day_jst TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('page_open', 'challenge_start')),
  browser_day_id TEXT,
  device TEXT NOT NULL CHECK (device IN ('phone', 'tablet', 'pc', 'unknown')),
  source TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('jp', 'overseas', 'unknown'))
);

CREATE INDEX IF NOT EXISTS play_events_by_day ON play_events (day_jst);

CREATE VIEW IF NOT EXISTS play_daily_totals AS
SELECT
  day_jst,
  SUM(kind = 'page_open') AS page_opens,
  SUM(kind = 'challenge_start') AS challenge_starts,
  COUNT(DISTINCT CASE WHEN kind = 'challenge_start' THEN browser_day_id END) AS playing_browsers,
  SUM(kind = 'challenge_start' AND browser_day_id IS NULL) AS starts_without_browser_id
FROM play_events GROUP BY day_jst;

CREATE VIEW IF NOT EXISTS play_daily_breakdown AS
SELECT
  day_jst,
  source,
  device,
  region,
  SUM(kind = 'page_open') AS page_opens,
  SUM(kind = 'challenge_start') AS challenge_starts,
  COUNT(DISTINCT CASE WHEN kind = 'challenge_start' THEN browser_day_id END) AS playing_browsers
FROM play_events GROUP BY day_jst, source, device, region;
