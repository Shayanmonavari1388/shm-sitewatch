PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS account_profiles (
  user_id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  interval_minutes INTEGER NOT NULL DEFAULT 15,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  last_checked_at TEXT,
  last_status TEXT,
  last_status_code INTEGER,
  last_response_ms INTEGER,
  last_health_score INTEGER,
  public_status_enabled INTEGER NOT NULL DEFAULT 0,
  public_slug TEXT
);
CREATE INDEX IF NOT EXISTS idx_sites_user ON sites(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sites_due ON sites(enabled, last_checked_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_public_slug ON sites(public_slug);
CREATE TABLE IF NOT EXISTS checks (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  checked_at TEXT NOT NULL,
  ok INTEGER NOT NULL,
  status_code INTEGER NOT NULL,
  response_ms INTEGER NOT NULL,
  final_url TEXT NOT NULL,
  title TEXT,
  meta_description TEXT,
  canonical TEXT,
  robots_ok INTEGER NOT NULL DEFAULT 0,
  sitemap_ok INTEGER NOT NULL DEFAULT 0,
  security_score INTEGER NOT NULL DEFAULT 0,
  seo_score INTEGER NOT NULL DEFAULT 0,
  health_score INTEGER NOT NULL DEFAULT 0,
  headers_json TEXT,
  error TEXT
);
CREATE INDEX IF NOT EXISTS idx_checks_site_time ON checks(site_id, checked_at DESC);
CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL,
  resolved_at TEXT,
  type TEXT NOT NULL,
  message TEXT
);
CREATE INDEX IF NOT EXISTS idx_incidents_site ON incidents(site_id, started_at DESC);
CREATE TABLE IF NOT EXISTS alert_settings (
  user_id TEXT PRIMARY KEY,
  telegram_chat_id TEXT,
  email TEXT,
  webhook_url TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);
CREATE TABLE IF NOT EXISTS alert_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  site_id TEXT,
  site_name TEXT,
  channel TEXT NOT NULL,
  event TEXT NOT NULL,
  ok INTEGER NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alert_log_user ON alert_log(user_id, created_at DESC);
