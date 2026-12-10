const SCHEMA_VERSION = 1;

const DDL_V1 = `
CREATE TABLE IF NOT EXISTS leads (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  contact      TEXT NOT NULL,
  project_type TEXT NOT NULL CHECK (project_type IN
               ('web-design','ecommerce','mobile-app','automation','game-dev','other')),
  description  TEXT NOT NULL,
  budget       TEXT,
  timeline     TEXT,
  ip_hash      TEXT,
  user_agent   TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(project_type);

CREATE TABLE IF NOT EXISTS rate_events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash    TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_ip_time ON rate_events(ip_hash, created_at);
`;

function readVersion(db) {
  const row = db.prepare('PRAGMA user_version').get();
  return Number(row?.user_version ?? 0);
}

/**
 * مهاجرت ساده بر اساس PRAGMA user_version.
 * @returns {number} نسخه نهایی
 */
export function migrate(db) {
  if (readVersion(db) < 1) {
    db.exec('BEGIN');
    try {
      db.exec(DDL_V1);
      db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  return readVersion(db);
}

export { SCHEMA_VERSION };
