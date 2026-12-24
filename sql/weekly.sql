-- Monday start, Taiwan time. Current week is partial.
SELECT date(day,'-6 days','weekday 1') AS monday,
  sum(CASE WHEN action='view' THEN events ELSE 0 END) AS views,
  sum(CASE WHEN action='line' THEN events ELSE 0 END) AS line_clicks,
  sum(clicked_views) AS clicked_views,
  round(100.0*sum(clicked_views)/nullif(sum(CASE WHEN action='view' THEN events ELSE 0 END),0),2) AS ctr_pct
FROM clinic_daily GROUP BY monday ORDER BY monday DESC;
