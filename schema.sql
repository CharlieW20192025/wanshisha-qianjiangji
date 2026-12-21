-- 万史杀 · 千将纪 Cloudflare D1 (SQLite) 跨设备账号数据库表结构
CREATE TABLE IF NOT EXISTS wss_accounts (
  username_key TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  pwd_hash TEXT NOT NULL,
  payload TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wss_accounts_updated ON wss_accounts(updated_at);
