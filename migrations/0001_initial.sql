-- Cloudflare D1 / SQLite
-- created_at: 한국 시간(KST), YYYY-MM-DD HH:MM:SS

-- 1. 검색어 유입 및 전화/견적 전환 추적
CREATE TABLE IF NOT EXISTS conversions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL, -- phone_click | estimate_complete | consult_request
  utm_source TEXT,
  utm_medium TEXT,
  utm_term TEXT, -- URL의 utm_term 값. 실제 검색어가 자동 수집되는 것은 아닙니다.
  device_type TEXT, -- mobile | desktop | tablet
  page_path TEXT,
  stay_seconds INTEGER DEFAULT 0,
  meta_json TEXT, -- JSON 문자열
  created_at TEXT DEFAULT (datetime('now', '+9 hours'))
);

CREATE INDEX IF NOT EXISTS idx_conversions_term ON conversions(utm_term);
CREATE INDEX IF NOT EXISTS idx_conversions_created ON conversions(created_at);

-- 2. 모바일 부고장
CREATE TABLE IF NOT EXISTS obituaries (
  id TEXT PRIMARY KEY,
  deceased_name TEXT NOT NULL,
  age INTEGER,
  funeral_home TEXT NOT NULL,
  room_no TEXT,
  address TEXT,
  burial_site TEXT,
  passed_at TEXT,
  funeral_at TEXT,
  chief_mourners TEXT, -- JSON 문자열
  accounts_json TEXT, -- JSON 문자열
  message TEXT,
  created_at TEXT DEFAULT (datetime('now', '+9 hours'))
);
