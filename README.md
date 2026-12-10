# سایت معرفی شخصی مهدی پورس

سایت تک‌صفحه‌ای فارسی (RTL) برای معرفی خدمات و دریافت درخواست پروژه‌های فریلنسری:
طراحی سایت، فروشگاه اینترنتی، اپلیکیشن، اتوماسیون و طراحی/توسعه بازی.

- **بدون وابستگی خارجی**: فقط Node.js و ماژول‌های داخلی (`node:http`، `node:sqlite`، `node:test`).
- **بدون مرحله build**: کلاینت ES Modules خالص است.
- **داده‌محور**: متن‌ها و نمونه‌کارها در `public/content.json` قابل ویرایش‌اند.
- **فرم واقعی**: `POST /api/leads` → اعتبارسنجی → محدودیت نرخ → ذخیره در SQLite.

## اجرا

```bash
node --version           # نیاز: >= 24
npm start                # یا: node src/server.mjs
# → Listening on http://127.0.0.1:3000
```

سپس `http://127.0.0.1:3000` را باز کنید.

### متغیرهای محیطی

| نام | پیش‌فرض | توضیح |
|---|---|---|
| `PORT` | `3000` | پورت سرور |
| `HOST` | `127.0.0.1` | برای میزبانی: `0.0.0.0` |
| `DB_PATH` | `./data/leads.db` | مسیر SQLite |
| `IP_HASH_SALT` | تصادفی در هر اجرا | برای یکسان ماندن هش IP بین ری‌استارت‌ها ثابت بگذارید |
| `ADMIN_TOKEN` | خالی | بدون آن، `GET /api/leads` همیشه `404` است |
| `RATE_MAX` / `RATE_WINDOW_MS` | `5` / `600000` | محدودیت نرخ هر IP |
| `RATE_GLOBAL_MAX` / `RATE_GLOBAL_WINDOW_MS` | `60` / `3600000` | سقف سراسری همه IPها (۰ = غیرفعال) |
| `LEADS_RETENTION_DAYS` | `365` | نگه‌داری درخواست‌ها؛ قدیمی‌تر در شروع سرور حذف می‌شود (۰ = غیرفعال) |
| `ALLOWED_ORIGIN` | خالی | برای بررسی `Origin` در `POST` |
| `PUBLIC_DIR` | `./public` | ریشه فایل‌های استاتیک |

نمونه اجرای محلی با توکن مدیریت:

```bash
ADMIN_TOKEN=یک-توکن-تصادفی IP_HASH_SALT=یک-salt-ثابت npm start
```

## تست

```bash
npm test                 # تست واحد + یکپارچگی (node:test)
npm run test:unit
npm run test:integration
```

تست یکپارچگی سرور واقعی روی پورت تصادفی با دیتابیس موقت اجرا می‌کند و هرگز به `data/leads.db` واقعی دست نمی‌زند.

## ساختار

```
src/
  server.mjs        اجرای سرور، signalها، exit code
  app.mjs           createApp → { handler, close }
  http/             router، static، API، خواندن بدنه، هدرها
  service/          validators، rate-limiter، content-loader، lead-service
  db/               connection، schema/migration، repositoryها
  lib/              config، constants، errors، ids، ip، logger
public/
  index.html، privacy.html، 404.html، content.json
  css/ (tokens + style)  js/ (theme، nav، render، portfolio، form، reveal)
  assets/ (favicon، og-image)  manifest.webmanifest
scripts/export-leads.mjs    خروجی JSON/CSV از دیتابیس
scripts/purge-leads.mjs     پاک‌سازی درخواست‌های قدیمی (نگه‌داری ۱۲ ماهه)
test/unit/  test/integration/  test/e2e/
```

## ویرایش محتوا

- همه متن‌ها و نمونه‌کارها: `public/content.json`
- اطلاعات تماس فعلاً `TODO` است و در سایت «به‌زودی» نمایش داده می‌شود. پس از تأیید، مقدار واقعی را جایگزین کنید؛ لینک‌ها خودکار فعال می‌شوند.
- عکس/رزومه: فایل را در `public/assets/` بگذارید و مسیر را در محتوا/HTML به‌روز کنید.
- فونت فارسی: در صورت داشتن `Vazirmatn.woff2`، در `public/assets/fonts/` قرار دهید و `@font-face` را در `tokens.css` فعال کنید (در این محیط فونت نصب نیست؛ fallback سیستم فعال است).

## مدیریت درخواست‌ها

```bash
# مشاهده JSON (با توکن پیکربندی‌شده)
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://127.0.0.1:3000/api/leads

# CSV
curl -H "Authorization: Bearer $ADMIN_TOKEN" "http://127.0.0.1:3000/api/leads?format=csv&limit=200"

# خروجی از دیتابیس
node scripts/export-leads.mjs --format json --out leads.json
node scripts/export-leads.mjs --format csv --out leads.csv

# پاک‌سازی درخواست‌های قدیمی‌تر از ۳۶۵ روز (dry-run برای مشاهده تعداد)
node scripts/purge-leads.mjs --dry-run
node scripts/purge-leads.mjs --older-than-days 365
```

پاک‌سازی خودکار در هر شروع سرور هم اجرا می‌شود (`LEADS_RETENTION_DAYS`). برای اجرای دوره‌ای می‌توانید `npm run purge:leads` را در cron بگذارید.

پشتیبان‌گیری: کافی است فایل `data/leads.db` (و در صورت وجود `-wal`/`-shm`) را کپی کنید.

## API

| متد | مسیر | پاسخ |
|---|---|---|
| `GET` | `/api/health` | `200 {ok, db, uptime}` |
| `POST` | `/api/leads` | `201`, `400`, `413`, `415`, `429`, `500` |
| `GET` | `/api/leads` | فقط با `Authorization: Bearer <ADMIN_TOKEN>`؛ `200`/`401`/`404` |

بدنه `POST /api/leads`:

```json
{
  "name": "مهدی",
  "contact": "09121234567",
  "projectType": "web-design",
  "description": "یک پروژه خوب برای ساخت سایت",
  "budget": "5-15m",
  "timeline": "1-month",
  "privacy": true,
  "_trap": "",
  "formStartAt": 1733800000000
}
```

نوع پروژه‌های مجاز: `web-design`، `ecommerce`، `mobile-app`، `automation`، `game-dev`، `other`.

## امنیت و حریم خصوصی

- IP خام ذخیره نمی‌شود؛ فقط HMAC-SHA256 با salt (`ip_hash`).
- هدرهای امنیتی (CSP، nosniff، frame deny و…) در همه پاسخ‌ها.
- prepared statement برای همه کوئری‌ها؛ مسیر فایل‌ها در برابر path traversal محافظت می‌شود.
- honeypot + حداقل زمان پر کردن فرم + rate-limit حافظه‌ای و پایدار در SQLite.
- سیاست حریم خصوصی: `/privacy`

## وضعیت صادقانه (TODOها)

- [ ] اطلاعات تماس واقعی، دامنه و میزبانی (نیاز به مهدی پورس)
- [ ] نمونه‌کار و نظرات واقعی (این نوشته‌ها با برچسب «نمونه» نمایش داده می‌شوند)
- [ ] `resume.pdf` و عکس شخصی
- [ ] فونت `Vazirmatn.woff2` (اختیاری)
- [ ] اجرای Lighthouse در مرحله تست (در این محیط ابزار موجود نیست → `NOT TESTED`)
