import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { EN_DICTIONARY } from '../../public/js/i18n.mjs';

const PUBLIC = path.resolve(import.meta.dirname, '../../public');
const PERSIAN = /[\u0600-\u06FF]/;

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]));
  }
  return typeof value;
}

test('english content mirrors the persian content structure', () => {
  const fa = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'content.json'), 'utf8'));
  const en = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'content.en.json'), 'utf8'));
  assert.deepEqual(shape(fa), shape(en));
});

test('every persian string in the page has an english translation', () => {
  let html = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8');
  html = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const strings = new Set();
  for (const match of html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"/g)) {
    if (PERSIAN.test(match[1])) strings.add(match[1].trim());
  }
  const text = html.replace(/<[^>]+>/g, '\n');
  for (const line of text.split('\n')) {
    const value = line.trim();
    if (value && PERSIAN.test(value)) strings.add(value);
  }
  const missing = [...strings].filter((s) => !EN_DICTIONARY[s]);
  assert.deepEqual(missing, [], `بدون ترجمه: ${missing.join(' | ')}`);
});

test('dictionary values are english and non-empty', () => {
  for (const [key, value] of Object.entries(EN_DICTIONARY)) {
    assert.ok(value && typeof value === 'string', key);
    assert.equal(PERSIAN.test(value), false, `${key} -> ${value}`);
  }
});
