#!/usr/bin/env node
/**
 * E2E مرورگر واقعی: Chromium headless + CDP (بدون وابستگی خارجی).
 *
 * پیش‌نیاز: Chromium در محیط (پیش‌فرض `chromium-browser`، با CHROME_BIN قابل تغییر).
 * سرور واقعی روی پورت تصادفی با DB موقت بالا می‌آید؛ در پایان همه چیز پاک می‌شود.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { loadConfig } from '../../src/lib/config.mjs';
import { createApp } from '../../src/app.mjs';

const CHROME_BIN = process.env.CHROME_BIN || 'chromium-browser';
const ADMIN_TOKEN = 'e2e-token';

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

async function waitForDevtools(port, timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {
      /* هنوز بالا نیامده */
    }
    await delay(150);
  }
  throw new Error('Chromium DevTools آماده نشد');
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    this.waiters = new Map();
    this.listeners = new Map();

    ws.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id !== undefined) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      const waiters = this.waiters.get(message.method);
      if (waiters?.length) {
        this.waiters.set(message.method, []);
        for (const resolve of waiters) resolve(message.params);
      }
      for (const handler of this.listeners.get(message.method) ?? []) handler(message.params);
    });
  }

  on(method, handler) {
    const handlers = this.listeners.get(method) ?? [];
    handlers.push(handler);
    this.listeners.set(method, handlers);
  }

  send(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method) {
    return new Promise((resolve) => {
      const waiters = this.waiters.get(method) ?? [];
      waiters.push(resolve);
      this.waiters.set(method, waiters);
    });
  }

  async evaluate(expression, { awaitPromise = true } = {}) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const description =
        result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
      throw new Error(description);
    }
    return result.result.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      /* ignore */
    }
  }
}

async function connectCdp(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await response.json();
  const target = targets.find((item) => item.type === 'page');
  if (!target) throw new Error('هدف صفحه در Chromium پیدا نشد');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  return new Cdp(ws);
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-e2e-'));
  const config = loadConfig({
    PORT: '0',
    HOST: '127.0.0.1',
    DB_PATH: path.join(tmp, 'leads.db'),
    PUBLIC_DIR: path.resolve('public'),
    ADMIN_TOKEN,
    IP_HASH_SALT: 'e2e-salt',
    RATE_MAX: '100',
  });

  const app = createApp({ config, logger: () => {} });
  const server = http.createServer(app.handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const debugPort = await freePort();
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${path.join(tmp, 'chrome-profile')}`,
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore', detached: true },
  );

  const results = [];
  let cdp;
  try {
    await waitForDevtools(debugPort);
    cdp = await connectCdp(debugPort);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const consoleErrors = [];
    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type !== 'error') return;
      consoleErrors.push(params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
    });
    cdp.on('Runtime.exceptionThrown', (params) => {
      const details = params.exceptionDetails;
      consoleErrors.push(details?.exception?.description ?? details?.text ?? 'exception');
    });

    const firstLoad = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: `${base}/` });
    await firstLoad;

    const check = async (name, fn) => {
      try {
        results.push({ name, pass: true, detail: await fn() });
      } catch (error) {
        results.push({ name, pass: false, detail: String(error?.message ?? error) });
      }
    };

    const waitReady = `(async () => {
      const started = Date.now();
      while (Date.now() - started < 8000) {
        if (document.querySelectorAll('.service-card').length === 5) return true;
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      throw new Error('محتوا رندر نشد');
    })()`;

    await check('رندر محتوای صفحه اصلی', async () => {
      await cdp.evaluate(waitReady);
      const counts = await cdp.evaluate(`({
        services: document.querySelectorAll('.service-card').length,
        portfolio: document.querySelectorAll('.portfolio-card').length,
        faq: document.querySelectorAll('.faq-item').length,
        skills: document.querySelectorAll('.skill-group').length,
        process: document.querySelectorAll('.process-step').length,
        h1: document.querySelectorAll('h1').length,
        dir: document.documentElement.dir
      })`);
      const expected = { services: 5, portfolio: 6, faq: 6, skills: 5, process: 5, h1: 1, dir: 'rtl' };
      if (JSON.stringify(counts) !== JSON.stringify(expected)) throw new Error(JSON.stringify(counts));
      return counts;
    });

    await check('بدون خطای کنسول در بارگذاری اولیه', async () => {
      await delay(300);
      if (consoleErrors.length > 0) throw new Error(consoleErrors.join(' | '));
      return 'بدون خطا';
    });

    await check('تغییر تم و ذخیره در localStorage', async () => {
      const result = await cdp.evaluate(`(() => {
        const before = document.documentElement.dataset.theme;
        document.querySelector('.theme-toggle').click();
        const after = document.documentElement.dataset.theme;
        return { before, after, stored: localStorage.getItem('theme') };
      })()`);
      if (result.before === result.after) throw new Error('تم تغییر نکرد');
      if (result.stored !== result.after) throw new Error('تم ذخیره نشد');
      return result;
    });

    await check('ماندن تم پس از بارگذاری مجدد', async () => {
      const expected = await cdp.evaluate(`localStorage.getItem('theme')`);
      const reloaded = cdp.once('Page.loadEventFired');
      await cdp.send('Page.reload', { ignoreCache: true });
      await reloaded;
      await cdp.evaluate(waitReady);
      const actual = await cdp.evaluate(`document.documentElement.dataset.theme`);
      if (actual !== expected) throw new Error(`expected ${expected}, got ${actual}`);
      return actual;
    });

    await check('فیلتر نمونه‌کار', async () => {
      const result = await cdp.evaluate(`(() => {
        const count = () => [...document.querySelectorAll('.portfolio-card')].filter((card) => !card.hidden).length;
        document.querySelector('[data-filter="game"]').click();
        const game = count();
        document.querySelector('[data-filter="all"]').click();
        const all = count();
        return { game, all };
      })()`);
      if (result.game !== 1 || result.all !== 6) throw new Error(JSON.stringify(result));
      return result;
    });

    await check('فرم خالی ارسال نمی‌شود و خطاها نمایش داده می‌شوند', async () => {
      const errors = await cdp.evaluate(`(() => {
        document.getElementById('lead-form').requestSubmit();
        return ['name','contact','projectType','description','privacy'].map((name) => document.getElementById(name + '-error').textContent);
      })()`);
      if (errors.some((text) => !text)) throw new Error(JSON.stringify(errors));
      return errors;
    });

    await check('ارسال واقعی فرم و ثبت درخواست در DB', async () => {
      const outcome = await cdp.evaluate(`(async () => {
        await new Promise((resolve) => setTimeout(resolve, 1600));
        const calls = [];
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
          const response = await originalFetch(...args);
          calls.push({ url: String(args[0]), status: response.status });
          return response;
        };
        const set = (name, value) => {
          const field = document.querySelector('#lead-form [name="' + name + '"]');
          field.value = value;
          field.dispatchEvent(new Event('input', { bubbles: true }));
        };
        set('name', 'مهدی تست');
        set('contact', '09121234567');
        set('projectType', 'automation');
        set('description', 'این یک توضیح تست واقعی برای پروژه اتوماسیون است');
        const privacy = document.querySelector('[name="privacy"]');
        privacy.checked = true;
        privacy.dispatchEvent(new Event('input', { bubbles: true }));
        const before = {
          errors: ['name','contact','projectType','description','privacy'].map((name) => document.getElementById(name + '-error').textContent).filter(Boolean),
          disabled: document.querySelector('.btn-submit').disabled,
        };
        document.querySelector('.btn-submit').click();
        const started = Date.now();
        while (Date.now() - started < 8000) {
          const text = document.getElementById('form-status').textContent;
          if (text.includes('ثبت شد') || calls.length > 0) {
            await new Promise((resolve) => setTimeout(resolve, 200));
            return { before, calls, status: document.getElementById('form-status').textContent, statusClass: document.getElementById('form-status').className };
          }
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
        return { before, calls, status: document.getElementById('form-status').textContent, statusClass: document.getElementById('form-status').className };
      })()`);
      if (!outcome.status.includes('ثبت شد')) throw new Error(JSON.stringify(outcome));
      const leadCall = outcome.calls.find((call) => call.url.includes('/api/leads'));
      if (!leadCall) throw new Error('درخواستی به /api/leads ارسال نشد');
      if (leadCall.status !== 201) throw new Error(`پاسخ API ${leadCall.status} بود، نه 201`);
      const response = await fetch(`${base}/api/leads`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
      });
      const data = await response.json();
      if (data.total !== 1) throw new Error(`DB total: ${data.total}`);
      return { status: outcome.status, total: data.total };
    });

    await check('منوی موبایل باز و با Esc بسته می‌شود', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 375,
        height: 800,
        deviceScaleFactor: 1,
        mobile: true,
      });
      const result = await cdp.evaluate(`(() => {
        const toggle = document.querySelector('.nav-toggle');
        const nav = document.getElementById('primary-nav');
        const visible = getComputedStyle(toggle).display !== 'none';
        toggle.click();
        const opened = toggle.getAttribute('aria-expanded') === 'true' && nav.classList.contains('is-open');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const closed = toggle.getAttribute('aria-expanded') === 'false' && !nav.classList.contains('is-open');
        return { visible, opened, closed };
      })()`);
      if (!result.visible || !result.opened || !result.closed) throw new Error(JSON.stringify(result));
      return result;
    });

    await check('بدون اسکرول افقی در ۳۲۰/۷۶۸/۱۴۴۰', async () => {
      const measured = [];
      for (const width of [320, 768, 1440]) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width,
          height: 900,
          deviceScaleFactor: 1,
          mobile: width < 768,
        });
        const sizes = await cdp.evaluate(`({
          inner: window.innerWidth,
          html: document.documentElement.scrollWidth,
          body: document.body.scrollWidth
        })`);
        measured.push({ width, ...sizes });
        if (sizes.html > sizes.inner || sizes.body > sizes.inner) {
          throw new Error(`overflow at ${width}px: ${JSON.stringify(sizes)}`);
        }
      }
      return measured;
    });
  } finally {
    cdp?.close();
    try {
      process.kill(-chrome.pid, 'SIGKILL');
    } catch {
      try {
        chrome.kill('SIGKILL');
      } catch {
        /* ignore */
      }
    }
    await new Promise((resolve) => server.close(resolve));
    app.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const failures = results.filter((result) => !result.pass);
  for (const result of results) {
    console.log(`${result.pass ? 'PASS' : 'FAIL'}  ${result.name}${result.pass ? '' : ` → ${result.detail}`}`);
  }
  console.log(`\n${results.length - failures.length}/${results.length} passed`);
  if (failures.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error('[e2e]', error);
  process.exitCode = 1;
});
