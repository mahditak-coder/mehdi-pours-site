import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase } from '../../src/db/connection.mjs';
import { migrate, SCHEMA_VERSION } from '../../src/db/schema.mjs';
import { createLeadsRepo } from '../../src/db/leads-repo.mjs';
import { createRateRepo } from '../../src/db/rate-repo.mjs';

function tempDb(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-db-'));
  const db = openDatabase(path.join(dir, 'test.db'));
  t.after(() => {
    try {
      db.close();
    } catch {
      /* already closed */
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return db;
}

test('migrate نسخه ۱ را اعمال می‌کند و idempotent است', (t) => {
  const db = tempDb(t);
  assert.equal(migrate(db), SCHEMA_VERSION);
  migrate(db);
  assert.equal(Number(db.prepare('PRAGMA user_version').get().user_version), 1);
  assert.equal(String(db.prepare('PRAGMA journal_mode').get().journal_mode).toLowerCase(), 'wal');
});

test('CHECK روی project_type مقدار نامعتبر را رد می‌کند', (t) => {
  const db = tempDb(t);
  migrate(db);
  assert.throws(
    () =>
      db
        .prepare(
          "INSERT INTO leads (name, contact, project_type, description) VALUES ('a', 'b', 'wrong', 'd')",
        )
        .run(),
    /CHECK/i,
  );
});

test('leadsRepo ایجاد، خواندن، صفحه‌بندی و شمارش می‌کند', (t) => {
  const db = tempDb(t);
  migrate(db);
  const repo = createLeadsRepo(db);

  const first = repo.create({
    name: 'مهدی',
    contact: '09121234567',
    projectType: 'web-design',
    description: 'توضیح کافی برای پروژه',
    budget: null,
    timeline: null,
    ipHash: 'hash',
    userAgent: 'ua',
  });
  repo.create({
    name: 'سارا',
    contact: 'sara@example.com',
    projectType: 'game-dev',
    description: 'توضیح کافی برای پروژه دوم',
  });

  assert.ok(first.id > 0);
  assert.equal(repo.get(first.id).name, 'مهدی');
  assert.equal(repo.count(), 2);
  assert.equal(repo.list({ limit: 1, offset: 0 }).length, 1);
  assert.equal(repo.list({ limit: 10, offset: 0 })[0].name, 'سارا');
});

test('leadsRepo نگه‌داری: شمارش و حذف درخواست‌های قدیمی', (t) => {
  const db = tempDb(t);
  migrate(db);
  const repo = createLeadsRepo(db);

  const oldLead = repo.create({
    name: 'قدیمی',
    contact: '09121234567',
    projectType: 'other',
    description: 'درخواست قدیمی برای تست نگه‌داری داده',
  });
  const newLead = repo.create({
    name: 'جدید',
    contact: 'new@example.com',
    projectType: 'web-design',
    description: 'درخواست جدید برای تست نگه‌داری داده',
  });
  db.prepare("UPDATE leads SET created_at = datetime('now', '-400 days') WHERE id = ?").run(oldLead.id);

  assert.equal(repo.countOlderThan(365), 1);
  assert.equal(repo.deleteOlderThan(365), 1);
  assert.equal(repo.get(oldLead.id), null);
  assert.ok(repo.get(newLead.id));
  assert.equal(repo.deleteOlderThan(0), 0, 'مقدار غیرمعتبر چیزی حذف نمی‌کند');
});

test('rateRepo رخدادها را در بازه می‌شمارد و پاکسازی می‌کند', (t) => {
  const db = tempDb(t);
  migrate(db);
  const repo = createRateRepo(db);
  const now = Date.now();

  repo.add('h1', now);
  repo.add('h1', now + 1);
  repo.add('h2', now + 2);

  assert.equal(repo.countSince('h1', now - 1000), 2);
  assert.equal(repo.countSince('h1', now + 2), 0);
  assert.equal(repo.countAllSince(now - 1000), 3);

  repo.cleanup(now + 3);
  assert.equal(repo.countAllSince(0), 0);
});
