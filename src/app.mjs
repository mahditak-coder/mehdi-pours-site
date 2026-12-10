import fs from 'node:fs';
import path from 'node:path';
import { openDatabase } from './db/connection.mjs';
import { migrate } from './db/schema.mjs';
import { createLeadsRepo } from './db/leads-repo.mjs';
import { createRateRepo } from './db/rate-repo.mjs';
import { createRateLimiter } from './service/rate-limiter.mjs';
import { createLeadService } from './service/lead-service.mjs';
import { loadContent } from './service/content-loader.mjs';
import { createRouter } from './http/router.mjs';
import { createStatic } from './http/static.mjs';
import { createLeadsApi } from './http/api-leads.mjs';
import { requestContext } from './http/context.mjs';
import { sendJson, sendHtml } from './http/respond.mjs';
import { createLogger } from './lib/logger.mjs';

/**
 * ساخت اپلیکیشن: DB، سرویس‌ها، روتر و هندلر HTTP.
 * @param {{config: ReturnType<import('./lib/config.mjs').loadConfig>, logger?: Function}} options
 */
export function createApp({ config, logger = createLogger() }) {
  // Fail fast: محتوای ناقص/خراب پیش از listen متوقف می‌شود.
  loadContent(path.join(config.publicDir, 'content.json'));

  const db = openDatabase(config.dbPath);
  migrate(db);

  const leadsRepo = createLeadsRepo(db);
  const rateRepo = createRateRepo(db);

  // سیاست نگه‌داری ۱۲ ماهه در حریم خصوصی: پاک‌سازی در هر شروع (0 = غیرفعال).
  if (config.leadsRetentionDays > 0) {
    const purged = leadsRepo.deleteOlderThan(config.leadsRetentionDays);
    if (purged > 0) {
      logger({ event: 'leads_purged', count: purged, olderThanDays: config.leadsRetentionDays });
    }
  }

  const rateLimiter = createRateLimiter({ max: config.rateMax, windowMs: config.rateWindowMs });
  const leadService = createLeadService({
    leadsRepo,
    rateRepo,
    rateLimiter,
    rateMax: config.rateMax,
    rateWindowMs: config.rateWindowMs,
    rateGlobalMax: config.rateGlobalMax,
    rateGlobalWindowMs: config.rateGlobalWindowMs,
  });

  const api = createLeadsApi({
    leadService,
    adminToken: config.adminToken,
    allowedOrigin: config.allowedOrigin,
    checkDb: () => {
      db.prepare('SELECT 1').get();
    },
    logger,
  });

  const router = createRouter();
  router.get('/api/health', api.health);
  router.post('/api/leads', api.post);
  router.get('/api/leads', api.get);

  const serveStatic = createStatic(config.publicDir);
  const notFoundHtml = read404(config.publicDir);

  function fail(res, error, ctx) {
    logger({
      level: 'error',
      event: 'request_error',
      requestId: ctx?.requestId,
      message: String(error?.message ?? error),
    });
    if (res.headersSent) {
      res.destroy();
      return;
    }
    sendJson(res, 500, { ok: false, error: 'خطای سرور' });
  }

  const handler = (req, res) => {
    const ctx = requestContext(req, config);
    res.on('finish', () => {
      logger({
        event: 'request',
        requestId: ctx.requestId,
        method: req.method,
        path: String(req.url ?? '').split('?')[0],
        status: res.statusCode,
        durationMs: Date.now() - ctx.startedAt,
      });
    });

    let pathname;
    try {
      pathname = new URL(req.url, 'http://localhost').pathname;
    } catch {
      sendJson(res, 400, { ok: false, error: 'درخواست نامعتبر' });
      return;
    }

    let match;
    try {
      match = router.resolve(req.method, pathname);
    } catch (error) {
      fail(res, error, ctx);
      return;
    }

    if (match.handler) {
      try {
        const result = match.handler(req, res, ctx);
        if (result && typeof result.catch === 'function') result.catch((error) => fail(res, error, ctx));
      } catch (error) {
        fail(res, error, ctx);
      }
      return;
    }

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      if (match.status === 405) {
        sendJson(res, 405, { ok: false, error: 'متد مجاز نیست' }, { Allow: match.allow.join(', ') });
      } else {
        sendJson(res, 404, { ok: false, error: 'یافت نشد' });
      }
      return;
    }

    if (req.method === 'GET' || req.method === 'HEAD') {
      const target =
        pathname === '/' ? '/index.html' : pathname === '/privacy' ? '/privacy.html' : pathname;
      try {
        if (serveStatic(req, res, target)) return;
      } catch (error) {
        fail(res, error, ctx);
        return;
      }
      sendHtml(res, 404, notFoundHtml);
      return;
    }

    sendJson(res, 405, { ok: false, error: 'متد مجاز نیست' }, { Allow: 'GET, HEAD' });
  };

  return {
    handler,
    close() {
      db.close();
    },
  };
}

function read404(publicDir) {
  try {
    return fs.readFileSync(path.join(publicDir, '404.html'), 'utf8');
  } catch {
    return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>۴۰۴</title><h1>صفحه پیدا نشد</h1><a href="/">بازگشت به خانه</a></html>';
  }
}
