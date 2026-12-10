import { AppError } from '../lib/errors.mjs';
import { LIMITS } from '../lib/constants.mjs';
import { validateLead } from './validators.mjs';

/**
 * خط لوله ثبت درخواست:
 * honeypot → rate-limit (حافظه + DB هر IP + سقف سراسری) → validate → save → rate record
 *
 * @param {{ leadsRepo: object, rateRepo: object, rateLimiter: object, rateMax?: number, rateWindowMs?: number, rateGlobalMax?: number, rateGlobalWindowMs?: number, now?: () => number }} deps
 */
export function createLeadService({
  leadsRepo,
  rateRepo,
  rateLimiter,
  rateMax = LIMITS.RATE_MAX,
  rateWindowMs = LIMITS.RATE_WINDOW_MS,
  rateGlobalMax = LIMITS.RATE_GLOBAL_MAX,
  rateGlobalWindowMs = LIMITS.RATE_GLOBAL_WINDOW_MS,
  now = () => Date.now(),
}) {
  return {
    /**
     * @param {object} raw بدنه JSON
     * @param {{ipHash?:string, userAgent?:string}} meta
     * @returns {{ok:true, id:number|null, dropped?:boolean}}
     */
    submit(raw, meta = {}) {
      const t = now();
      const body = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

      // 1) honeypot و حداقل زمان پر کردن فرم → پاسخ ظاهری موفق، بدون ثبت
      if (typeof body._trap === 'string' && body._trap.trim() !== '') {
        return { ok: true, id: null, dropped: true };
      }
      // اگر formStartAt ارسال شده باشد باید عدد معتبر و در گذشته باشد.
      // مقدار نامعتبر (متن، آینده) مثل هانی‌پات بی‌صدا حذف می‌شود.
      // نبودن فیلد برای کلاینت‌های غیرمرورگری مجاز است (این لایه فقط دفاع نرم است).
      if (body.formStartAt !== undefined && body.formStartAt !== null && body.formStartAt !== '') {
        const startedAt = Number(body.formStartAt);
        const elapsed = t - startedAt;
        if (!Number.isFinite(startedAt) || elapsed < 0 || elapsed < LIMITS.MIN_FORM_FILL_MS) {
          return { ok: true, id: null, dropped: true };
        }
      }

      // 2) محدودیت نرخ حافظه‌ای (درخواست‌های نامعتبر هم شمارش می‌شوند)
      const key = meta.ipHash || 'unknown';
      const mem = rateLimiter.check(key);
      if (!mem.allowed) {
        throw new AppError('RATE_LIMITED', 'تعداد درخواست‌ها زیاد است. بعداً تلاش کنید.', 429, {
          retryAfterMs: mem.retryAfterMs,
        });
      }

      // 3) محدودیت پایدار هر IP (بعد از ری‌استارت)
      if (rateRepo.countSince(key, t - rateWindowMs) >= rateMax) {
        throw new AppError('RATE_LIMITED', 'تعداد درخواست‌ها زیاد است. بعداً تلاش کنید.', 429, {
          retryAfterMs: rateWindowMs,
        });
      }

      // 3b) سقف سراسری برای مقابله با حمله از چند IP
      if (rateGlobalMax > 0 && rateRepo.countAllSince(t - rateGlobalWindowMs) >= rateGlobalMax) {
        throw new AppError('RATE_LIMITED', 'تعداد درخواست‌ها زیاد است. بعداً تلاش کنید.', 429, {
          retryAfterMs: rateGlobalWindowMs,
        });
      }

      // 4) اعتبارسنجی
      const result = validateLead(body);
      if (!result.ok) {
        throw new AppError('VALIDATION', 'داده‌های ورودی معتبر نیستند', 400, {
          errors: result.errors,
        });
      }

      // 5) ذخیره + ثبت رخداد نرخ
      const { id } = leadsRepo.create({
        ...result.value,
        ipHash: key,
        userAgent: meta.userAgent ?? null,
      });
      rateRepo.add(key, t);

      return { ok: true, id };
    },

    list({ limit = LIMITS.ADMIN_DEFAULT_LIMIT, offset = 0 } = {}) {
      const safeLimit = Number.isInteger(limit)
        ? Math.min(Math.max(1, limit), LIMITS.ADMIN_MAX_LIMIT)
        : LIMITS.ADMIN_DEFAULT_LIMIT;
      const safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
      return { items: leadsRepo.list({ limit: safeLimit, offset: safeOffset }), total: leadsRepo.count() };
    },
  };
}
