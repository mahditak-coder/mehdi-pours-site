import http from 'node:http';
import { loadConfig } from './lib/config.mjs';
import { createApp } from './app.mjs';

const config = loadConfig();
if (config.ephemeralSalt) {
  console.warn('[config] IP_HASH_SALT تنظیم نشده؛ salt موقت تا پایان این اجرا استفاده می‌شود.');
}

const app = createApp({ config });
const server = http.createServer(app.handler);

server.on('error', (error) => {
  const message =
    error.code === 'EADDRINUSE'
      ? `پورت ${config.port} در حال استفاده است`
      : `خطای سرور: ${error.message}`;
  console.error(`[server] ${message}`);
  process.exitCode = 1;
  try {
    app.close();
  } catch {
    /* ignore */
  }
});

server.listen(config.port, config.host, () => {
  console.log(`Listening on http://${config.host}:${config.port}`);
});

let closing = false;
function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(`[server] دریافت ${signal}؛ خاموشی تمیز…`);
  server.close(() => {
    app.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
