import { AppError } from '../lib/errors.mjs';
import { LIMITS } from '../lib/constants.mjs';

/**
 * خواندن بدنه JSON با سقف حجم. فقط application/json.
 * @param {import('node:http').IncomingMessage} req
 * @param {{maxBytes?: number}} [options]
 * @returns {Promise<Record<string, unknown>>}
 */
export function readJsonBody(req, { maxBytes = LIMITS.BODY_MAX_BYTES } = {}) {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers['content-type'] ?? '')
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (contentType !== 'application/json') {
      reject(new AppError('UNSUPPORTED_MEDIA_TYPE', 'نوع محتوا باید application/json باشد', 415));
      return;
    }

    let size = 0;
    let settled = false;
    const chunks = [];

    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        settled = true;
        // بقیه بدنه را دور بریز تا پاسخ ۴۱۳ سالم ارسال شود (بدون reset اتصال).
        req.removeAllListeners('data');
        req.on('error', () => {});
        req.resume();
        reject(new AppError('PAYLOAD_TOO_LARGE', 'درخواست بزرگ است', 413));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new AppError('INVALID_JSON', 'بدنه درخواست باید یک شیء JSON باشد', 400));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new AppError('INVALID_JSON', 'بدنه JSON معتبر نیست', 400));
      }
    });

    req.on('error', (cause) => {
      if (settled) return;
      settled = true;
      reject(new AppError('BODY_READ_ERROR', 'خواندن درخواست ناموفق بود', 400, { cause }));
    });
  });
}
