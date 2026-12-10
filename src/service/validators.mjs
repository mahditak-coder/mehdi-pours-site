import { LIMITS, PROJECT_TYPES, BUDGETS, TIMELINES } from '../lib/constants.mjs';

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * نرمال‌سازی متن ورودی: حذف کاراکترهای کنترلی (به‌جز newline)،
 * یکسان‌سازی فاصله‌ها و trim.
 */
export function cleanText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(CONTROL_CHARS, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .trim();
}

const PHONE_RE = /^09\d{9}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const TELEGRAM_RE = /^@?[A-Za-z0-9_]{5,32}$/;

export function isValidContact(contact) {
  return PHONE_RE.test(contact) || EMAIL_RE.test(contact) || TELEGRAM_RE.test(contact);
}

/**
 * اعتبارسنجی سمت سرور. خروجی داده پاک‌شده (whitelist) است.
 * @returns {{ok:true, value:object}|{ok:false, errors:Record<string,string>}}
 */
export function validateLead(input = {}) {
  const errors = {};

  const name = cleanText(input.name);
  if (name.length < LIMITS.NAME_MIN || name.length > LIMITS.NAME_MAX || /[<>]/.test(name)) {
    errors.name = 'نام را وارد کنید (۲ تا ۶۰ حرف)';
  }

  const contact = cleanText(input.contact);
  if (
    contact.length < LIMITS.CONTACT_MIN ||
    contact.length > LIMITS.CONTACT_MAX ||
    !isValidContact(contact)
  ) {
    errors.contact = 'شماره موبایل، ایمیل یا آیدی معتبر وارد کنید';
  }

  const projectType = cleanText(input.projectType);
  if (!PROJECT_TYPES.includes(projectType)) {
    errors.projectType = 'نوع پروژه را انتخاب کنید';
  }

  const description = cleanText(input.description);
  if (
    description.length < LIMITS.DESCRIPTION_MIN ||
    description.length > LIMITS.DESCRIPTION_MAX
  ) {
    errors.description = 'توضیح پروژه را بنویسید (۱۰ تا ۲۰۰۰ حرف)';
  }

  const budget = input.budget == null || input.budget === '' ? null : cleanText(input.budget);
  if (budget !== null && !BUDGETS.includes(budget)) {
    errors.budget = 'بازه بودجه نامعتبر است';
  }

  const timeline =
    input.timeline == null || input.timeline === '' ? null : cleanText(input.timeline);
  if (timeline !== null && !TIMELINES.includes(timeline)) {
    errors.timeline = 'بازه زمانی نامعتبر است';
  }

  if (input.privacy !== true) {
    errors.privacy = 'با سیاست حریم خصوصی موافقت کنید';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, contact, projectType, description, budget, timeline } };
}
