#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { openDatabase } from '../src/db/connection.mjs';
import { createLeadsRepo } from '../src/db/leads-repo.mjs';

const HELP = `خروجی درخواست‌های پروژه

استفاده:
  node scripts/export-leads.mjs [--format json|csv] [--out FILE] [--db PATH] [--limit N] [--offset N]

پیش‌فرض‌ها:
  --format json  --db ./data/leads.db (یا DB_PATH)  --limit 1000  --offset 0
  بدون --out، خروجی در ترمینال چاپ می‌شود.
`;

function parseArgs(argv) {
  const args = {
    format: 'json',
    out: '',
    db: process.env.DB_PATH || './data/leads.db',
    limit: 1000,
    offset: 0,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--format') args.format = argv[++i];
    else if (arg === '--out') args.out = argv[++i];
    else if (arg === '--db') args.db = argv[++i];
    else if (arg === '--limit') args.limit = Number(argv[++i]);
    else if (arg === '--offset') args.offset = Number(argv[++i]);
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`آرگومان ناشناخته: ${arg}`);
  }
  if (!['json', 'csv'].includes(args.format)) throw new Error('format باید json یا csv باشد');
  if (!Number.isInteger(args.limit) || args.limit < 1) throw new Error('limit باید عدد مثبت باشد');
  if (!Number.isInteger(args.offset) || args.offset < 0) throw new Error('offset باید عدد نامنفی باشد');
  return args;
}

function csvEscape(value) {
  const text = value == null ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(items) {
  const columns = ['id', 'name', 'contact', 'project_type', 'description', 'budget', 'timeline', 'created_at'];
  const lines = [columns.join(',')];
  for (const item of items) lines.push(columns.map((column) => csvEscape(item[column])).join(','));
  return `${lines.join('\n')}\n`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(HELP);
    return;
  }
  if (!fs.existsSync(args.db)) throw new Error(`دیتابیس پیدا نشد: ${args.db}`);

  const db = openDatabase(path.resolve(args.db));
  try {
    const repo = createLeadsRepo(db);
    const items = repo.list({ limit: args.limit, offset: args.offset });
    const output = args.format === 'csv' ? toCsv(items) : `${JSON.stringify(items, null, 2)}\n`;
    if (args.out) {
      fs.writeFileSync(args.out, output, { encoding: 'utf8', mode: 0o600 });
      console.error(`نوشته شد: ${args.out} (${items.length} رکورد)`);
    } else {
      process.stdout.write(output);
    }
  } finally {
    db.close();
  }
}

try {
  main();
} catch (error) {
  console.error(`[export-leads] ${error.message}`);
  process.exitCode = 1;
}
