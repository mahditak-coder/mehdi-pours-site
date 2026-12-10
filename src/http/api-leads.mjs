import { timingSafeEqual } from 'node:crypto';
import { AppError } from '../lib/errors.mjs';
import { LIMITS } from '../lib/constants.mjs';
import { readJsonBody } from './body.mjs';
import { sendJson, sendCsv } from './respond.mjs';

function bearerToken(req) {
  const header = String(req.headers.authorization ?? '');
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : '';
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/**
 * پارامتر عدد صحیح از query string؛ مقدار نامعتبر (اعشاری، منفی، متنی) → پیش‌فرض.
 * این‌گونه مقدار نامعتبر به SQLite نمی‌رسد و ۵۰۰ نمی‌دهد.
 */
function intParam(params, name, fallback, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const raw = params.get(name);
  if (raw === null || raw.trim() === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min) return fallback;
  return Math.min(value, max);
}

function csvEscape(value) {
  const text = value == null ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(items) {
  const columns = ['id', 'name', 'contact', 'project_type', 'description', 'budget', 'timeline', 'created_at'];
  const lines = [columns.join(',')];
  for (const item of items) lines.push(columns.map((column) => csvEscape(item[column])).join(','));
  return `${lines.join('\n')}\n`;
}

/**
 * هندلرهای API درخواست‌ها و سلامت.
 */
export function createLeadsApi({
  leadService,
  adminToken = '',
  allowedOrigin = '',
  checkDb = () => true,
  logger = () => {},
}) {
  function mapError(res, error, ctx) {
    if (res.headersSent) return;
    if (error instanceof AppError) {
      const headers = {};
      if (error.status === 429) {
        headers['Retry-After'] = String(
          Math.max(1, Math.ceil((error.details?.retryAfterMs ?? LIMITS.RATE_WINDOW_MS) / 1000)),
        );
      }
      if (error.details?.errors) {
        sendJson(res, error.status, { ok: false, errors: error.details.errors }, headers);
      } else {
        sendJson(res, error.status, { ok: false, error: error.message }, headers);
      }
      return;
    }
    logger({ level: 'error', event: 'unhandled_error', requestId: ctx?.requestId, message: String(error?.message ?? error) });
    sendJson(res, 500, { ok: false, error: 'خطای سرور' });
  }

  function checkOrigin(req) {
    if (!allowedOrigin) return;
    const origin = req.headers.origin;
    if (origin && origin !== allowedOrigin) {
      throw new AppError('FORBIDDEN_ORIGIN', 'مبدأ درخواست مجاز نیست', 403);
    }
  }

  return {
    /** POST /api/leads */
    async post(req, res, ctx) {
      try {
        checkOrigin(req);
        const body = await readJsonBody(req);
        const result = await Promise.resolve(leadService.submit(body, ctx));
        if (result.id !== null) {
          logger({ event: 'lead_created', requestId: ctx?.requestId, id: result.id });
        }
        sendJson(res, 201, { ok: true, id: result.id });
      } catch (error) {
        mapError(res, error, ctx);
      }
    },

    /** GET /api/leads (فقط با توکن مدیریت) */
    get(req, res, ctx) {
      try {
        if (!adminToken) {
          sendJson(res, 404, { ok: false, error: 'یافت نشد' });
          return;
        }
        if (!safeEqual(bearerToken(req), adminToken)) {
          sendJson(res, 401, { ok: false, error: 'توکن معتبر نیست' }, { 'WWW-Authenticate': 'Bearer' });
          return;
        }
        const url = new URL(req.url, 'http://localhost');
        const limit = intParam(url.searchParams, 'limit', LIMITS.ADMIN_DEFAULT_LIMIT, {
          min: 1,
          max: LIMITS.ADMIN_MAX_LIMIT,
        });
        const offset = intParam(url.searchParams, 'offset', 0);
        const { items, total } = leadService.list({ limit, offset });
        if (url.searchParams.get('format') === 'csv') {
          sendCsv(res, 200, toCsv(items));
          return;
        }
        sendJson(res, 200, { ok: true, total, items });
      } catch (error) {
        mapError(res, error, ctx);
      }
    },

    /** GET /api/health */
    health(req, res) {
      try {
        checkDb();
        sendJson(res, 200, { ok: true, db: 'ok', uptime: Math.round(process.uptime()) });
      } catch {
        sendJson(res, 503, { ok: false, db: 'error' });
      }
    },
  };
}
