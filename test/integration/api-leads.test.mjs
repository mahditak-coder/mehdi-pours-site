import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { loadConfig } from '../../src/lib/config.mjs';
import { createApp } from '../../src/app.mjs';

const PUBLIC_DIR = path.resolve('public');

const validLead = {
  name: 'مهدی',
  contact: '09121234567',
  projectType: 'web-design',
  description: 'یک پروژه خوب برای ساخت سایت معرفی',
  privacy: true,
};

async function startApp(t, overrides = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-api-'));
  const config = loadConfig({
    PORT: '0',
    HOST: '127.0.0.1',
    DB_PATH: path.join(dir, 'leads.db'),
    PUBLIC_DIR,
    ADMIN_TOKEN: 'test-token',
    IP_HASH_SALT: 'test-salt',
    RATE_MAX: '100',
    ...overrides,
  });
  const app = createApp({ config, logger: () => {} });
  const server = http.createServer(app.handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  return { base, config };
}

function postJson(base, body, headers = {}) {
  return fetch(`${base}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function adminTotal(base) {
  const response = await fetch(`${base}/api/leads`, {
    headers: { Authorization: 'Bearer test-token' },
  });
  assert.equal(response.status, 200);
  return (await response.json()).total;
}

test('صفحه اصلی، حریم خصوصی، فایل استاتیک و 404 درست پاسخ می‌دهند', async (t) => {
  const { base } = await startApp(t);

  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  const html = await home.text();
  assert.match(html, /dir="rtl"/);
  assert.match(html, /id="services"/);
  assert.match(html, /id="contact"/);
  assert.equal((html.match(/id="contact"/g) ?? []).length, 1, 'شناسه contact نباید تکراری باشد');
  assert.match(html, /id="contact-input"/);
  assert.match(html, /og:image" content="\/assets\/og-image\.png"/);
  assert.ok(home.headers.get('content-security-policy'));

  // SEO پایه (FR-15): title، description، OG و JSON-LD قابل تجزیه
  assert.match(html, /<title>[^<]*مهدی پورس[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /property="og:title" content="[^"]+"/);
  assert.match(html, /property="og:description" content="[^"]+"/);
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'JSON-LD باید وجود داشته باشد');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld['@type'], 'ProfessionalService');
  assert.equal(ld.name, 'مهدی پورس');

  const privacy = await fetch(`${base}/privacy`);
  assert.equal(privacy.status, 200);
  assert.match(await privacy.text(), /حریم خصوصی/);

  const manifest = await fetch(`${base}/manifest.webmanifest`);
  assert.equal(manifest.status, 200);
  assert.match(manifest.headers.get('content-type'), /manifest\+json/);

  const missing = await fetch(`${base}/this-does-not-exist`);
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /پیدا نشد/);

  const apiMissing = await fetch(`${base}/api/nope`);
  assert.equal(apiMissing.status, 404);
  assert.equal((await apiMissing.json()).ok, false);
});

test('POST معتبر ۲۰۱ می‌دهد و رکورد در DB ثبت و از API خوانده می‌شود', async (t) => {
  const { base } = await startApp(t);

  const created = await postJson(base, validLead);
  assert.equal(created.status, 201);
  const body = await created.json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.id, 'number');

  const listed = await fetch(`${base}/api/leads`, {
    headers: { Authorization: 'Bearer test-token' },
  });
  assert.equal(listed.status, 200);
  const data = await listed.json();
  assert.equal(data.total, 1);
  assert.equal(data.items[0].name, 'مهدی');
  assert.equal(data.items[0].project_type, 'web-design');

  const csv = await fetch(`${base}/api/leads?format=csv`, {
    headers: { Authorization: 'Bearer test-token' },
  });
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  assert.match(await csv.text(), /^id,name,contact/);
});

test('اعتبارسنجی: بدون حریم خصوصی ۴۰۰ با خطای همان فیلد', async (t) => {
  const { base } = await startApp(t);
  const response = await postJson(base, { ...validLead, privacy: false });
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.match(body.errors.privacy, /حریم خصوصی/);
  assert.equal(await adminTotal(base), 0);
});

test('هانی‌پات: پاسخ ظاهری ۲۰۱ ولی هیچ رکوردی ثبت نمی‌شود', async (t) => {
  const { base } = await startApp(t);
  const response = await postJson(base, { ...validLead, _trap: 'bot' });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).id, null);
  assert.equal(await adminTotal(base), 0);
});

test('فرم با زمان پر کردن غیرواقعی (کمتر از ۱.۵ ثانیه) ثبت نمی‌شود', async (t) => {
  const { base } = await startApp(t);
  const response = await postJson(base, { ...validLead, formStartAt: Date.now() });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).id, null);
  assert.equal(await adminTotal(base), 0);
});

test('formStartAt آینده یا متنی حذف بی‌صدا؛ مقدار معتبر گذشته ثبت می‌شود', async (t) => {
  const { base } = await startApp(t);

  const future = await postJson(base, { ...validLead, formStartAt: Date.now() + 60_000 });
  assert.equal(future.status, 201);
  assert.equal((await future.json()).id, null);

  const garbage = await postJson(base, { ...validLead, formStartAt: 'not-a-number' });
  assert.equal(garbage.status, 201);
  assert.equal((await garbage.json()).id, null);

  assert.equal(await adminTotal(base), 0);

  const validOld = await postJson(base, { ...validLead, formStartAt: Date.now() - 5000 });
  assert.equal(validOld.status, 201);
  assert.equal(typeof (await validOld.json()).id, 'number');
  assert.equal(await adminTotal(base), 1);
});

test('limit/offset نامعتبر خطای ۵۰۰ نمی‌دهد و به پیش‌فرض/کرانه می‌رسد', async (t) => {
  const { base } = await startApp(t);
  assert.equal((await postJson(base, validLead)).status, 201);

  for (const query of ['limit=2.5', 'offset=1.5', 'limit=-5', 'offset=-1', 'limit=abc', 'offset=abc']) {
    const response = await fetch(`${base}/api/leads?${query}`, {
      headers: { Authorization: 'Bearer test-token' },
    });
    assert.equal(response.status, 200, query);
    const data = await response.json();
    assert.equal(data.ok, true, query);
    assert.equal(data.total, 1, query);
  }

  const capped = await fetch(`${base}/api/leads?limit=999999`, {
    headers: { Authorization: 'Bearer test-token' },
  });
  assert.equal(capped.status, 200);
});

test('سقف سراسری نرخ: سومین درخواست با RATE_GLOBAL_MAX=2 رد می‌شود', async (t) => {
  const { base } = await startApp(t, { RATE_MAX: '100', RATE_GLOBAL_MAX: '2' });

  assert.equal((await postJson(base, validLead)).status, 201);
  assert.equal((await postJson(base, validLead)).status, 201);

  const third = await postJson(base, validLead);
  assert.equal(third.status, 429);
  assert.ok(Number(third.headers.get('retry-after')) > 0);
});

test('خطاهای بدنه: Content-Type غلط ۴۱۵، بدنه بزرگ ۴۱۳، JSON خراب ۴۰۰', async (t) => {
  const { base } = await startApp(t);

  const wrongType = await fetch(`${base}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'hello',
  });
  assert.equal(wrongType.status, 415);

  const tooLarge = await postJson(base, 'x'.repeat(17 * 1024));
  assert.equal(tooLarge.status, 413);

  const broken = await postJson(base, '{ broken');
  assert.equal(broken.status, 400);
  assert.equal((await broken.json()).ok, false);
});

test('دسترسی مدیریت: بدون توکن ۴۰۱، توکن اشتباه ۴۰۱', async (t) => {
  const { base } = await startApp(t);

  const noToken = await fetch(`${base}/api/leads`);
  assert.equal(noToken.status, 401);

  const wrongToken = await fetch(`${base}/api/leads`, {
    headers: { Authorization: 'Bearer wrong' },
  });
  assert.equal(wrongToken.status, 401);
});

test('بدون ADMIN_TOKEN مسیر مدیریت همیشه ۴۰۴ است', async (t) => {
  const { base } = await startApp(t, { ADMIN_TOKEN: '' });
  const response = await fetch(`${base}/api/leads`, {
    headers: { Authorization: 'Bearer anything' },
  });
  assert.equal(response.status, 404);
});

test('محدودیت نرخ: درخواست سوم با RATE_MAX=2 پاسخ ۴۲۹ و Retry-After می‌گیرد', async (t) => {
  const { base } = await startApp(t, { RATE_MAX: '2' });

  assert.equal((await postJson(base, validLead)).status, 201);
  assert.equal((await postJson(base, validLead)).status, 201);

  const third = await postJson(base, validLead);
  assert.equal(third.status, 429);
  assert.ok(Number(third.headers.get('retry-after')) > 0);
  assert.match((await third.json()).error, /زیاد/);
});

test('Origin نامطابق در POST رد می‌شود (۴۰۳)', async (t) => {
  const { base } = await startApp(t, { ALLOWED_ORIGIN: 'https://example.com' });

  const evil = await postJson(base, validLead, { Origin: 'https://evil.test' });
  assert.equal(evil.status, 403);

  const good = await postJson(base, validLead, { Origin: 'https://example.com' });
  assert.equal(good.status, 201);
});

test('Path traversal مسدود می‌شود', async (t) => {
  const { base } = await startApp(t);
  const response = await fetch(`${base}/..%2fpackage.json`);
  assert.equal(response.status, 404);
});

test('سلامت سرویس و متد غیرمجاز', async (t) => {
  const { base } = await startApp(t);

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  const body = await health.json();
  assert.equal(body.ok, true);
  assert.equal(body.db, 'ok');

  const wrongMethod = await fetch(`${base}/api/leads`, { method: 'DELETE' });
  assert.equal(wrongMethod.status, 405);
  assert.match(wrongMethod.headers.get('allow'), /GET/);
  assert.match(wrongMethod.headers.get('allow'), /POST/);
});

test('فایل استاتیک ETag و Last-Modified دارد و If-None-Match پاسخ ۳۰۴ می‌گیرد', async (t) => {
  const { base } = await startApp(t);

  const first = await fetch(`${base}/css/style.css`);
  assert.equal(first.status, 200);
  const etag = first.headers.get('etag');
  assert.ok(etag, 'ETag باید ست شود');
  assert.ok(first.headers.get('last-modified'));
  await first.arrayBuffer();

  const second = await fetch(`${base}/css/style.css`, {
    headers: { 'If-None-Match': etag },
  });
  assert.equal(second.status, 304);
  assert.equal((await second.text()).length, 0);
});

test('HEAD روی API هدر Content-Length درست و بدنه خالی دارد', async (t) => {
  const { base } = await startApp(t);

  const get = await fetch(`${base}/api/health`);
  const body = await get.text();
  const head = await fetch(`${base}/api/health`, { method: 'HEAD' });

  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-length'), String(Buffer.byteLength(body)));
  assert.equal((await head.text()).length, 0);
});

test('کد کلاینت هیچ راز یا توکن سروری ندارد', () => {
  const forbidden = /ADMIN_TOKEN|IP_HASH_SALT|Bearer\s+[A-Za-z0-9._-]{8,}|api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i;
  const offenders = [];

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(js|mjs|json|html|webmanifest)$/.test(entry.name)) {
        if (forbidden.test(fs.readFileSync(full, 'utf8'))) offenders.push(path.relative(PUBLIC_DIR, full));
      }
    }
  };
  walk(PUBLIC_DIR);

  assert.deepEqual(offenders, [], `راز در فایل‌های عمومی: ${offenders.join(', ')}`);
});
