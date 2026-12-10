/**
 * لاگر خط‌محور JSON. فقط فیلدهای مجاز را می‌نویسد؛
 * نام/تماس/توضیح پروژه هرگز لاگ نمی‌شوند.
 */
export function createLogger({ stream = process.stdout } = {}) {
  return function log(entry = {}) {
    const safe = {
      ts: new Date().toISOString(),
      level: entry.level || 'info',
      event: entry.event || 'log',
      requestId: entry.requestId,
      method: entry.method,
      path: entry.path,
      status: entry.status,
      durationMs: entry.durationMs,
      id: entry.id,
      message: entry.message,
    };
    for (const key of Object.keys(safe)) if (safe[key] === undefined) delete safe[key];
    stream.write(`${JSON.stringify(safe)}\n`);
  };
}
