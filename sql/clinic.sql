CREATE TABLE IF NOT EXISTS clinic_daily (
  day TEXT NOT NULL, article TEXT NOT NULL, source TEXT NOT NULL,
  platform TEXT NOT NULL, action TEXT NOT NULL,
  events INTEGER NOT NULL, clicked_views INTEGER NOT NULL,
  PRIMARY KEY(day, article, source, platform, action)
);
