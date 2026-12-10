/**
 * خطای تایپ‌دار برنامه. لایه دامنه فقط این را پرتاب می‌کند و
 * لایه HTTP آن را به پاسخ نگاشت می‌کند.
 */
export class AppError extends Error {
  /**
   * @param {string} code کد ماشین‌خوان
   * @param {string} message پیام فارسی قابل نمایش
   * @param {number} status کد HTTP
   * @param {{ errors?: Record<string,string>, retryAfterMs?: number, cause?: unknown }} [details]
   */
  constructor(code, message, status = 400, details = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
    if (details.cause !== undefined) this.cause = details.cause;
  }
}
