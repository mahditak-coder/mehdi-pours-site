#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { openDatabase } from '../src/db/connection.mjs';
import { createLeadsRepo } from '../src/db/leads-repo.mjs';
import { createRateRepo } from '../src/db/rate-repo.mjs';
import { LIMITS } from '../src/lib/constants.mjs';

const HELP = `پاک‌سازی درخواست‌های قدیمی (سیاست نگه‌داری حریم خصوصی)

استفاده:
  node scripts/purge-leads.mjs [--older-than-days N] [--db PATH] [--dry-run]

پیش‌فرض‌ها:
  --older-than-days ${LIMITS.LEADS_RETENTION_DAYS}  --db ./data/leads.db (یا DB_PATH)
  با --dry-run فقط تعداد رکوردهای قابل حذف چاپ می‌شود.

نمونه cron روزانه:
  0 3 * * * cd /مسیر/پروژه && node scripts/purge-leads.mjs >> logs/purge.log 2>&1
`;

function parseArgs(argv) {
  const args = {
    days: LIMITS.LEADS_RETENTION_DAYS,
    db: process.env.DB_PATH || './data/leads.db',
    dryRun: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--older-than-days') args.days = Number(argv[++i]);
    else if (arg === '--db') args.db = argv[++i];
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`آرگومان ناشناخته: ${arg}`);
  }
  if (!Number.isInteger(args.days) || args.days < 1) {
    throw new Error('older-than-days باید عدد صحیح مثبت باشد');
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(HELP);
    return;
  }
  const dbPath = path.resolve(args.db);
  if (!fs.existsSync(dbPath)) throw new Error(`دیتابیس پیدا نشد: ${dbPath}`);

  const db = openDatabase(dbPath);
  try {
    const leads = createLeadsRepo(db);
    const rates = createRateRepo(db);

    if (args.dryRun) {
      const count = leads.countOlderThan(args.days);
      process.stdout.write(
        `[purge-leads] dry-run: ${count} درخواست قدیمی‌تر از ${args.days} روز حذف می‌شد.\n`,
      );
      return;
    }

    const removed = leads.deleteOlderThan(args.days);
    rates.cleanup(Date.now() - LIMITS.RATE_RETENTION_MS);
    process.stdout.write(`[purge-leads] ${removed} درخواست قدیمی‌تر از ${args.days} روز حذف شد.\n`);
  } finally {
    db.close();
  }
}

try {
  main();
} catch (error) {
  console.error(`[purge-leads] ${error.message}`);
  process.exitCode = 1;
}
