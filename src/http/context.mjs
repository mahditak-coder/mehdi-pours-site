import { requestId as newRequestId } from '../lib/ids.mjs';
import { hashIp } from '../lib/ip.mjs';
import { LIMITS } from '../lib/constants.mjs';

/** IP کلاینت؛ در MVP به proxy اعتماد نمی‌کنیم. */
export function getClientIp(req) {
  return req.socket?.remoteAddress ?? '';
}

/**
 * زمینه هر درخواست: شناسه، IP هش‌شده، user-agent محدود، زمان شروع.
 * @param {import('node:http').IncomingMessage} req
 * @param {{ipSalt:string}} config
 */
export function requestContext(req, config) {
  const ip = getClientIp(req);
  return {
    requestId: newRequestId(),
    ip,
    ipHash: hashIp(ip, config.ipSalt),
    userAgent: String(req.headers['user-agent'] ?? '').slice(0, LIMITS.USER_AGENT_MAX),
    startedAt: Date.now(),
  };
}
