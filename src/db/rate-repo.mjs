import { LIMITS } from '../lib/constants.mjs';

/**
 * رخدادهای محدودیت نرخ برای پایدار ماندن بین ری‌استارت‌ها.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function createRateRepo(db) {
  const addStmt = db.prepare('INSERT INTO rate_events (ip_hash, created_at) VALUES (?, ?)');
  const cleanupStmt = db.prepare('DELETE FROM rate_events WHERE created_at < ?');
  const countIp = db.prepare(
    'SELECT COUNT(*) AS n FROM rate_events WHERE ip_hash = ? AND created_at >= ?',
  );
  const countAll = db.prepare('SELECT COUNT(*) AS n FROM rate_events WHERE created_at >= ?');

  return {
    add(ipHash, at) {
      addStmt.run(ipHash, at);
      cleanupStmt.run(at - LIMITS.RATE_RETENTION_MS);
    },
    countSince(ipHash, since) {
      return Number(countIp.get(ipHash, since).n);
    },
    countAllSince(since) {
      return Number(countAll.get(since).n);
    },
    cleanup(before) {
      cleanupStmt.run(before);
    },
  };
}
