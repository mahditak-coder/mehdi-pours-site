import fs from 'node:fs';
import path from 'node:path';
import { applyHeaders } from './respond.mjs';

const MIME = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
});

/**
 * سرو فایل‌های داخل public/ با محافظت path traversal.
 * در صورت موفقیت true برمی‌گرداند.
 * @param {string} publicDir
 */
export function createStatic(publicDir) {
  const root = path.resolve(publicDir);

  return function serveStatic(req, res, pathname) {
    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      return false;
    }
    if (decoded.includes('\0')) return false;

    const relative = decoded.replace(/^\/+/, '');
    const resolved = path.resolve(root, relative);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) return false;

    let stat;
    try {
      stat = fs.statSync(resolved);
    } catch {
      return false;
    }
    if (!stat.isFile()) return false;

    const type = MIME[path.extname(resolved).toLowerCase()];
    if (!type) return false;

    // اعتبارسنجی کش: ETag پایدار بر پایه اندازه و mtime (بدون خواندن فایل در 304).
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const cacheHeaders = {
      'Cache-Control': 'public, max-age=3600',
      ETag: etag,
      'Last-Modified': new Date(stat.mtimeMs).toUTCString(),
    };
    const ifNoneMatch = String(req.headers['if-none-match'] ?? '');
    if (ifNoneMatch.split(',').some((tag) => tag.trim() === etag)) {
      applyHeaders(res, cacheHeaders);
      res.writeHead(304);
      res.end();
      return true;
    }

    const data = fs.readFileSync(resolved);
    applyHeaders(res, {
      ...cacheHeaders,
      'Content-Type': type,
      'Content-Length': String(data.length),
    });
    res.writeHead(200);
    res.end(req.method === 'HEAD' ? undefined : data);
    return true;
  };
}
