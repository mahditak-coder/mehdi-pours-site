import { createHmac } from 'node:crypto';

/**
 * IP خام هرگز ذخیره نمی‌شود؛ فقط HMAC-SHA256(ip) با salt.
 * @param {string} ip
 * @param {string} salt
 */
export function hashIp(ip, salt) {
  return createHmac('sha256', String(salt)).update(String(ip)).digest('hex');
}
