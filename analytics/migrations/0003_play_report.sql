CREATE VIEW IF NOT EXISTS "プレイ状況一覧" AS
WITH report_days AS (
  SELECT day_jst FROM play_daily_totals
  UNION
  SELECT day_jst FROM play_daily_results
),
report AS (
  SELECT days.day_jst AS report_day, 0 AS section_order, '日別合計' AS section,
    NULL AS source, NULL AS device, NULL AS region,
    COALESCE(totals.page_opens, 0) AS page_opens,
    COALESCE(totals.challenge_starts, 0) AS challenge_starts,
    COALESCE(totals.playing_browsers, 0) AS playing_browsers,
    COALESCE(totals.starts_without_browser_id, 0) AS uncounted_starts,
    COALESCE(results.challenge_finishes, 0) AS challenge_finishes,
    results.median_score, results.highest_score,
    COALESCE(results.plays_with_critical, 0) AS plays_with_critical,
    results.critical_play_percent
  FROM report_days AS days
  LEFT JOIN play_daily_totals AS totals USING (day_jst)
  LEFT JOIN play_daily_results AS results USING (day_jst)
  UNION ALL
  SELECT day_jst, 1, '流入・端末別', source, device, region,
    page_opens, challenge_starts, playing_browsers,
    NULL, NULL, NULL, NULL, NULL, NULL
  FROM play_daily_breakdown
)
SELECT report_day AS "日付（日本時間）",
  section AS "集計区分",
  CASE
    WHEN source GLOB 'ep[1-4]-description' THEN '第' || substr(source, 3, 1) || '話の概要欄'
    WHEN source GLOB 'ep[1-4]-qr' THEN '第' || substr(source, 3, 1) || '話のQR'
    WHEN source IS NOT NULL THEN '不明'
  END AS "流入元",
  CASE device WHEN 'pc' THEN 'PC' WHEN 'phone' THEN 'スマホ'
    WHEN 'tablet' THEN 'タブレット' WHEN 'unknown' THEN '不明' END AS "端末",
  CASE region WHEN 'jp' THEN '日本' WHEN 'overseas' THEN '海外'
    WHEN 'unknown' THEN '不明' END AS "地域",
  page_opens AS "ページ表示回数",
  challenge_starts AS "開始回数",
  playing_browsers AS "プレイしたブラウザ数",
  challenge_finishes AS "完走回数",
  median_score AS "収納個数の中央値",
  highest_score AS "最高収納個数",
  plays_with_critical AS "クリティカル達成回数",
  critical_play_percent AS "クリティカル達成率（％）",
  uncounted_starts AS "ブラウザを識別できなかった開始回数"
FROM report
ORDER BY report_day DESC, section_order, source, device, region;
