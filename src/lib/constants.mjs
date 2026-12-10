/**
 * ثابت‌های مشترک دامنه و لایه‌های بالاتر.
 * هیچ magic number ای نباید بیرون از این فایل تکرار شود.
 */
export const LIMITS = Object.freeze({
  BODY_MAX_BYTES: 16 * 1024,
  NAME_MIN: 2,
  NAME_MAX: 60,
  CONTACT_MIN: 3,
  CONTACT_MAX: 120,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 2000,
  USER_AGENT_MAX: 250,
  RATE_MAX: 5,
  RATE_WINDOW_MS: 10 * 60 * 1000,
  RATE_GLOBAL_MAX: 60,
  RATE_GLOBAL_WINDOW_MS: 60 * 60 * 1000,
  RATE_RETENTION_MS: 60 * 60 * 1000,
  MIN_FORM_FILL_MS: 1500,
  ADMIN_DEFAULT_LIMIT: 50,
  ADMIN_MAX_LIMIT: 200,
  LEADS_RETENTION_DAYS: 365,
});

export const PROJECT_TYPES = Object.freeze([
  'web-design',
  'ecommerce',
  'mobile-app',
  'automation',
  'game-dev',
  'other',
]);

export const BUDGETS = Object.freeze(['under-5m', '5-15m', '15-30m', 'over-30m', 'unknown']);

export const TIMELINES = Object.freeze(['urgent', '1-month', '3-month', 'flexible']);
