import test from 'node:test';
import assert from 'node:assert/strict';
import { hashIp } from '../../src/lib/ip.mjs';
import { loadConfig } from '../../src/lib/config.mjs';
import { requestId } from '../../src/lib/ids.mjs';
import { AppError } from '../../src/lib/errors.mjs';

test('hashIp پایدار است، با salt تغییر می‌کند و IP خام را برنمی‌گرداند', () => {
  const a = hashIp('127.0.0.1', 'salt');
  const b = hashIp('127.0.0.1', 'salt');
  const c = hashIp('127.0.0.1', 'other-salt');

  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^[a-f0-9]{64}$/);
  assert.ok(!a.includes('127.0.0.1'));
});

test('loadConfig پیش‌فرض‌های امن و بدون راز می‌دهد', () => {
  const config = loadConfig({});
  assert.equal(config.port, 3000);
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.rateMax, 5);
  assert.equal(config.rateWindowMs, 600000);
  assert.equal(config.rateGlobalMax, 60);
  assert.equal(config.rateGlobalWindowMs, 3600000);
  assert.equal(config.leadsRetentionDays, 365);
  assert.equal(config.adminToken, '');
  assert.equal(config.allowedOrigin, '');
  assert.ok(config.ipSalt.length >= 16);
  assert.equal(config.ephemeralSalt, true);
});

test('loadConfig مقادیر محیطی را می‌خواند', () => {
  const config = loadConfig({
    PORT: '4000',
    HOST: '0.0.0.0',
    DB_PATH: './tmp/x.db',
    ADMIN_TOKEN: 'secret',
    RATE_MAX: '2',
    RATE_GLOBAL_MAX: '3',
    RATE_GLOBAL_WINDOW_MS: '5000',
    LEADS_RETENTION_DAYS: '30',
    IP_HASH_SALT: 'fixed-salt',
  });
  assert.equal(config.port, 4000);
  assert.equal(config.host, '0.0.0.0');
  assert.equal(config.rateMax, 2);
  assert.equal(config.rateGlobalMax, 3);
  assert.equal(config.rateGlobalWindowMs, 5000);
  assert.equal(config.leadsRetentionDays, 30);
  assert.equal(config.adminToken, 'secret');
  assert.equal(config.ephemeralSalt, false);
  assert.ok(config.dbPath.endsWith('x.db'));
});

test('loadConfig پورت نامعتبر را رد می‌کند', () => {
  assert.throws(() => loadConfig({ PORT: '70000' }), /PORT/);
});

test('requestId یکتاست', () => {
  assert.notEqual(requestId(), requestId());
});

test('AppError فیلدهای تایپ‌دار دارد', () => {
  const error = new AppError('RATE_LIMITED', 'پیام', 429, { retryAfterMs: 10 });
  assert.equal(error.code, 'RATE_LIMITED');
  assert.equal(error.status, 429);
  assert.equal(error.details.retryAfterMs, 10);
  assert.ok(error instanceof Error);
});
