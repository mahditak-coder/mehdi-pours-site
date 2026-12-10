import fs from 'node:fs';
import { AppError } from '../lib/errors.mjs';

const REQUIRED = [
  'profile',
  'services',
  'portfolio',
  'process',
  'testimonials',
  'faq',
  'skills',
  'seo',
];

/**
 * خواندن و اعتبارسنجی حداقلی content.json.
 * خطا با پیام روشن و کد 500 پرتاب می‌شود (خطای پیکربندی، نه کاربر).
 * @param {string} filePath
 */
export function loadContent(filePath) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (cause) {
    throw new AppError('CONTENT_MISSING', `فایل محتوا پیدا نشد: ${filePath}`, 500, { cause });
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (cause) {
    throw new AppError('CONTENT_INVALID', 'content.json معتبر نیست (JSON خراب است)', 500, { cause });
  }

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new AppError('CONTENT_INVALID', 'content.json باید یک شیء JSON باشد', 500);
  }

  const missing = REQUIRED.filter((key) => data[key] === undefined || data[key] === null);
  if (missing.length > 0) {
    throw new AppError('CONTENT_INVALID', `بخش‌های ضروری در content.json نیست: ${missing.join(', ')}`, 500);
  }

  for (const key of ['services', 'portfolio', 'process', 'testimonials', 'faq']) {
    if (!Array.isArray(data[key])) {
      throw new AppError('CONTENT_INVALID', `بخش ${key} باید آرایه باشد`, 500);
    }
  }

  return data;
}
