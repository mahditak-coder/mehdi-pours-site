import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadContent } from '../../src/service/content-loader.mjs';

const valid = {
  profile: {},
  services: [],
  portfolio: [],
  process: [],
  testimonials: [],
  faq: [],
  skills: {},
  seo: {},
};

function writeTemp(t, text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-content-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'content.json');
  fs.writeFileSync(file, text, 'utf8');
  return file;
}

test('content.json معتبر خوانده می‌شود', (t) => {
  const file = writeTemp(t, JSON.stringify(valid));
  assert.deepEqual(loadContent(file), valid);
});

test('JSON خراب خطای روشن می‌دهد', (t) => {
  const file = writeTemp(t, '{ broken');
  assert.throws(() => loadContent(file), /JSON خراب|معتبر نیست/);
});

test('بخش ضروری جاافتاده رد می‌شود', (t) => {
  const { faq, ...withoutFaq } = valid;
  const file = writeTemp(t, JSON.stringify(withoutFaq));
  assert.throws(() => loadContent(file), /faq/);
});

test('نوع نادرست بخش رد می‌شود', (t) => {
  const file = writeTemp(t, JSON.stringify({ ...valid, services: {} }));
  assert.throws(() => loadContent(file), /services/);
});

test('فایل ناموجود خطای روشن می‌دهد', () => {
  assert.throws(() => loadContent('/tmp/definitely-not-here/content.json'), /پیدا نشد/);
});
