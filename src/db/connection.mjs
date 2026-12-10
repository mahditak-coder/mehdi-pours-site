import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * باز کردن اتصال SQLite با تنظیمات امن و پایدار.
 * پوشه داده با دسترسی 700 و فایل دیتابیس با 600 ساخته می‌شود.
 * @param {string} dbPath
 */
export function openDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    try {
      fs.chmodSync(dir, 0o700);
    } catch {
      /* برخی فایل‌سیستم‌ها chmod را پشتیبانی نمی‌کنند */
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
  `);

  if (dbPath !== ':memory:') {
    try {
      fs.chmodSync(dbPath, 0o600);
    } catch {
      /* غیرحیاتی */
    }
  }
  return db;
}
