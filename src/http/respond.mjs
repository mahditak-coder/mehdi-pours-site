/** هدرهای امنیتی مشترک همه پاسخ‌ها (architecture.md §6.4). */
export const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
});

export function applyHeaders(res, headers = {}) {
  for (const [key, value] of Object.entries({ ...SECURITY_HEADERS, ...headers })) {
    if (value !== undefined && value !== null) res.setHeader(key, value);
  }
}

/** ارسال بدنه با Content-Length دقیق (برای HEAD هم هدر درست می‌ماند). */
function send(res, status, contentType, payload, headers = {}) {
  const data = Buffer.from(String(payload), 'utf8');
  applyHeaders(res, {
    'Content-Type': contentType,
    'Content-Length': String(data.length),
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.writeHead(status);
  res.end(data);
}

export function sendJson(res, status, body, headers = {}) {
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(body), headers);
}

export function sendHtml(res, status, html, headers = {}) {
  send(res, status, 'text/html; charset=utf-8', html, headers);
}

export function sendCsv(res, status, csv, headers = {}) {
  send(res, status, 'text/csv; charset=utf-8', csv, headers);
}

export function sendEmpty(res, status, headers = {}) {
  applyHeaders(res, { 'Content-Length': '0', ...headers });
  res.writeHead(status);
  res.end();
}
