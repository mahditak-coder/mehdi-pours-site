import { randomUUID } from 'node:crypto';

/** شناسه یکتای هر درخواست برای لاگ‌ها. */
export function requestId() {
  return randomUUID();
}
