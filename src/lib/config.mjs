import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { LIMITS } from './constants.mjs';

function toInt(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/**
 * پیکربندی را از متغیرهای محیطی می‌خواند و مقادیر پیش‌فرض امن می‌دهد.
 * @param {NodeJS.ProcessEnv|Record<string,string|undefined>} env
 */
export function loadConfig(env = process.env) {
  const port = toInt(env.PORT, 3000);
  if (port > 65535) throw new Error('PORT نامعتبر است');
  const host = env.HOST || '127.0.0.1';
  const dbPath = path.resolve(env.DB_PATH || './data/leads.db');
  const publicDir = path.resolve(env.PUBLIC_DIR || './public');
  const ipSalt = env.IP_HASH_SALT || randomBytes(16).toString('hex');

  return Object.freeze({
    port,
    host,
    dbPath,
    publicDir,
    ipSalt,
    ephemeralSalt: !env.IP_HASH_SALT,
    adminToken: env.ADMIN_TOKEN || '',
    allowedOrigin: env.ALLOWED_ORIGIN || '',
    rateMax: toInt(env.RATE_MAX, LIMITS.RATE_MAX),
    rateWindowMs: toInt(env.RATE_WINDOW_MS, LIMITS.RATE_WINDOW_MS),
    rateGlobalMax: toInt(env.RATE_GLOBAL_MAX, LIMITS.RATE_GLOBAL_MAX),
    rateGlobalWindowMs: toInt(env.RATE_GLOBAL_WINDOW_MS, LIMITS.RATE_GLOBAL_WINDOW_MS),
    // 0 یعنی پاک‌سازی خودکار غیرفعال است.
    leadsRetentionDays: toInt(env.LEADS_RETENTION_DAYS, LIMITS.LEADS_RETENTION_DAYS),
  });
}
