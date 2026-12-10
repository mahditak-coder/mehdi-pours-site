# معماری فنی (Architecture) — سایت معرفی شخصی مهدی پورس

> نقش: architect | مرحله: architecture | تاریخ: 2026-12-10 (بازبینی)
> پروژه: `item-1b4eb6` (سایت شخصی / فریلنسری)
> وضعیت: معماری طراحی‌شده و پیاده‌سازی‌شده؛ این سند در این دور با کد موجود تطبیق داده شد (بخش ۰).
> ورودی‌ها: `request.md`، `needs.md`، `market-research.md`، `competitors.md`، `feasibility.md`، `product-spec.md`
> دامنه سند: طراحی فنی، ساختار، رابط‌ها و تصمیم‌های ساختاری. ترتیب پیاده‌سازی در `plan.md` و کد در `src/` می‌آید.

## 0. وضعیت شواهد

> **بازبینی این دور (2026-12-10):** این پروژه در دور قبل به تحویل رسیده و کد واقعی در `src/`، `public/` و `test/` موجود است. در این دور معماری با کد موجود تطبیق داده شد و تست‌ها دوباره اجرا شدند.

| مورد | وضعیت | شاهد |
|---|---|---|
| Node.js `v26.14.0`، npm `12.2.3` | VERIFIED | اجرای `node --version` و `npm --version` در همین جلسه |
| `node:sqlite` با `DatabaseSync`/`StatementSync` | VERIFIED | `Object.keys(require('node:sqlite'))` در جلسه طراحی؛ دیتابیس `data/leads.db` در runtime |
| Schema `leads` + `CHECK` روی `project_type` + insert واقعی | VERIFIED | `test/unit/db.test.mjs` در `npm test` سبز است |
| `node:http` + `fetch` داخلی (server → client) | VERIFIED | `test/integration/api-leads.test.mjs` روی پورت `0` با DB موقت، در `npm test` سبز است |
| `node:test` | VERIFIED | `npm test` → ۴۵ تست، ۴۵ PASS، ۰ FAIL |
| رندر RTL فارسی در Chromium headless | VERIFIED (DOM) | `npm run test:e2e` → ۸/۸ PASS (از جمله «بدون اسکرول افقی در ۳۲۰/۷۶۸/۱۴۴۰») |
| سلامت API و صفحه privacy | VERIFIED (کد) | `src/app.mjs` مسیرهای `/api/health` و `/privacy` را ثبت می‌کند |
| فونت فارسی نصب‌شده در سیستم | NOT FOUND | `fc-list` هیچ فونت فارسی (Vazirmatn/Noto Arabic) نشان نداد → تصمیم D-09 (fallback سیستم) |
| Lighthouse | NOT TESTED | در این محیط اجرا نشده؛ گزارش آن فقط با اجرای واقعی قابل ادعاست |
| محتوای واقعی (تماس، نمونه‌کار) | PENDING | مقادیر `TODO` در `public/content.json` تا تأمین از صاحب محصول |

هر ردیف فقط همان چیزی است که در ستون شاهد نوشته شده؛ موارد `NOT TESTED`/`PENDING` ادعای موفقیت نیستند.

## 1. اهداف و محدودیت‌های معماری

### اهداف
- تحقق FRهای Must در `product-spec.md` (FR-01 تا FR-15) با قرارداد دقیق.
- جداسازی لایه‌ها: HTTP، دامنه (`service`)، داده (`db`) تا هر لایه مستقل تست شود.
- صفر وابستگی runtime خارجی (NFR-06)، سبک برای Termux/Android (حافظه محدود).
- SEO قابل قبول بدون SPA کامل: متن اصلی در HTML اولیه.
- حریم خصوصی پیش‌فرض: هیچ IP خام ذخیره نشود، فقط `ip_hash`.
- داده‌محور: محتوا در `content.json` بدون نیاز به تغییر کد.

### محدودیت‌ها

| محدودیت | اثر معماری |
|---|---|
| `node:sqlite` سنکرون است (`DatabaseSync`) | یک اتصال per-process؛ کوئری‌های کوتاه؛ WAL برای خواندن هم‌زمان |
| بدون وابستگی خارجی | روتر، لاگر، rate limiter، تمپلیت HTML همه دست‌نویس |
| حافظه کم (بدون swap) | بدون باندلر، بدون فریم‌ورک، فونت فقط در صورت وجود فایل محلی |
| بدون بیلد (no build step) | ES Modules خالص در کلاینت (`<script type="module">`) |
| تک‌نمونه (single instance) | rate-limit درون‌حافظه‌ای + لایه persistent در SQLite |

## 2. نمای کلی سیستم

```
┌──────────────┐   HTTP/1.1   ┌──────────────────────────────────────────────┐
│  بازدیدکننده │ ───────────▶ │  src/server.mjs  (bin: company-site)          │
│  (موبایل/    │              │  readConfig → createApp → listen → signals    │
│   دسکتاپ)    │ ◀─────────── │                                              │
└──────────────┘   HTML/JSON  └───────────────────┬──────────────────────────┘
                                                  │
                              ┌───────────────────▼──────────────────────────┐
                              │  src/app.mjs  → createApp(options)            │
                              │  { handler(req,res), close() }               │
                              └───────────────────┬──────────────────────────┘
                                                  │
                    ┌─────────────────────────────┼─────────────────────────────┐
                    ▼                             ▼                             ▼
        ┌───────────────────┐         ┌─────────────────────┐       ┌────────────────────┐
        │ src/http/          │         │ src/service/         │       │ src/db/             │
        │ router, static,    │  ───▶   │ lead-service,        │ ───▶  │ connection, schema, │
        │ api-leads, respond │         │ validators,          │       │ leads-repo,         │
        │ security headers   │         │ rate-limiter,        │       │ rate-repo           │
        └───────────────────┘         │ content-loader       │       └─────────┬──────────┘
                    │                 └─────────────────────┘                 │
                    ▼                                                         ▼
        ┌───────────────────┐                                     ┌────────────────────┐
        │ public/            │                                     │ data/leads.db       │
        │ index.html, css,   │                                     │ (SQLite, WAL, 600)  │
        │ js, content.json,  │                                     └────────────────────┘
        │ assets/            │
        └───────────────────┘
        src/lib/ (config, logger, errors, ids, ip, constants) در همه لایه‌ها
```

## 3. اصول طراحی

1. **جهت وابستگی یک‌طرفه:** `http → service → db`؛ `lib` مشترک و مستقل از لایه‌های بالاتر.
2. **بدون رسوخ HTTP به دامنه:** سرویس‌ها `req/res` نمی‌بینند؛ ورودی آن‌ها داده خالص است.
3. **بدون SQL در لایه HTTP:** همه SQL در `src/db/` با prepared statement.
4. **خطای تایپ‌دار:** `AppError(code, message)` در سرویس‌ها پرتاب و فقط در لایه HTTP به پاسخ نگاشت می‌شود.
5. **بدون magic number:** حدود (طول بدنه، تعداد درخواست، پنجره زمانی) در `src/lib/constants.mjs`.
6. **Fail fast در startup:** پیکربندی نامعتبر پیش از `listen` متوقف می‌شود.
7. **محتوا داده است، نه کد:** متن‌ها در `public/content.json`؛ تمپلیت فقط ساختار.
8. **Progressive enhancement:** بدون JS هم محتوای اصلی و فرم قابل مشاهده است؛ فیلتر/تم/انیمیشن با JS.
9. **شواهد قبل از ادعا:** هر FR با تست واقعی HTTP + SQLite موقت پوشش داده می‌شود.

## 4. ساختار پروژه

```
item-1b4eb6/                     (ریشه پروژه)
├── package.json                 # type: module، scripts: start/test/test:e2e
├── README.md
├── .gitignore                   # data/, *.db, node_modules (محتوا فقط در public/content.json است)
├── architecture.md              # این سند
├── src/
│   ├── server.mjs               # CLI، پیکربندی، listen، SIGINT/SIGTERM، exit code
│   ├── app.mjs                  # createApp → { handler, close }
│   ├── http/
│   │   ├── router.mjs           # تطبیق مسیر/متد، 404/405، Allow header
│   │   ├── static.mjs           # سرو فایل‌های public/ با MIME و امنیت مسیر
│   │   ├── api-leads.mjs        # POST /api/leads و GET /api/leads (توکن)
│   │   ├── respond.mjs          # sendJson/sendHtml/sendFile/هدرها
│   │   ├── body.mjs             # خواندن بدنه JSON با سقف 16 KiB
│   │   └── context.mjs          # requestId، ip، ip_hash، user-agent کوتاه
│   ├── service/
│   │   ├── lead-service.mjs     # اعتبارسنجی → honeypot → rate-limit → save
│   │   ├── validators.mjs       # قواعد فیلدها (نام، تماس، نوع، توضیح، بودجه، زمان)
│   │   ├── rate-limiter.mjs     # پنجره لغزان حافظه‌ای + ثبت در SQLite
│   │   └── content-loader.mjs   # خواندن و اعتبارسنجی content.json
│   ├── db/
│   │   ├── connection.mjs      # DatabaseSync، PRAGMAها، chmod 600
│   │   ├── schema.mjs          # DDL v1 + user_version
│   │   ├── leads-repo.mjs
│   │   └── rate-repo.mjs
│   └── lib/
│       ├── config.mjs          # env + مقادیر پیش‌فرض
│       ├── constants.mjs
│       ├── errors.mjs
│       ├── ids.mjs             # requestId
│       ├── ip.mjs              # ip_hash با salt
│       └── logger.mjs          # JSON line بدون داده حساس
├── public/
│   ├── index.html              # صفحه اصلی (۹ بخش)
│   ├── privacy.html
│   ├── 404.html
│   ├── content.json            # محتوای قابل ویرایش
│   ├── css/
│   │   ├── tokens.css          # رنگ، فاصله، تایپوگرافی، تم روشن/تیره
│   │   └── style.css           # چیدمان بخش‌ها، واکنش‌گرایی RTL
│   ├── js/
│   │   ├── app.mjs             # bootstrap
│   │   ├── render.mjs          # رندر بخش‌های داده‌محور از content.json
│   │   ├── theme.mjs           # تم + localStorage
│   │   ├── theme-init.js       # جلوگیری از پرش رنگ (inline در head)
│   │   ├── nav.mjs             # منوی موبایل، ناوبری فعال، back-to-top
│   │   ├── portfolio.mjs       # فیلتر نمونه‌کار
│   │   ├── icons.mjs           # مجموعه ثابت آیکون‌های SVG داخلی
│   │   ├── year.mjs            # سال جاری در فوتر
│   │   ├── form.mjs            # اعتبارسنجی کلاینت + fetch به API
│   │   └── reveal.mjs          # IntersectionObserver
│   ├── manifest.webmanifest   # PWA سبک (نام، آیکون، theme-color)
│   └── assets/
│       ├── favicon.svg، favicon-32.png، apple-touch-icon.png
│       ├── icon-192.png، icon-512.png
│       ├── og-image.svg، og-image.png
│       └── fonts/              # اختیاری: Vazirmatn.woff2 (اگر مالک تأمین کند)
├── scripts/
│   ├── export-leads.mjs        # خروجی JSON/CSV درخواست‌ها (FR-14)
│   └── purge-leads.mjs         # حذف درخواست‌های قدیمی (نگهداری داده محدود)
├── test/
│   ├── unit/
│   │   ├── validators.test.mjs
│   │   ├── rate-limiter.test.mjs
│   │   └── content-loader.test.mjs
│   ├── integration/
│   │   └── api-leads.test.mjs  # HTTP واقعی روی پورت 0 + DB موقت
│   ├── unit/
│   │   └── db.test.mjs، lib.test.mjs   # Schema، config، ids، errors
│   └── e2e/
│       └── smoke.mjs          # Chromium headless --dump-dom (۸ سناریو)
└── data/                       # در runtime ایجاد می‌شود، در Git نیست
    └── leads.db
```

## 5. تصمیم‌های معماری (ADRهای خلاصه)

| ID | تصمیم | جایگزین‌ها | دلیل | پیامد |
|---|---|---|---|---|
| D-01 | Node خالص + `node:http` بدون فریم‌ورک | Express، Fastify، Hono | NFR-06 (بدون وابستگی)، حافظه کم، مطابق معماری شرکت | روتر و middleware دست‌نویس (~150 خط) |
| D-02 | Vanilla ES Modules در کلاینت بدون بیلد | React/Next/Vue + Vite | ۹ بخش کافی است؛ بیلد سنگین در Termux لازم نیست؛ SEO با HTML پایه | چرخه رندر ساده برای نمونه‌کار/FAQ دستی نوشته می‌شود |
| D-03 | HTML پایه دارای متن اصلی + رندر JS فقط برای بخش‌های تکرارشونده | SPA کامل یا SSR کامل | F-06: SEO و دسترسی بدون JS | محتوای تکراری در دو جا (تمپلیت + content.json) → تست محتوا |
| D-04 | `POST /api/leads` با JSON و پاسخ‌های `201/400/429/500` | فرم-encoded، GraphQL | قرارداد مشخص `product-spec` §9.2، ساده و تست‌پذیر | هیچ |
| D-05 | ذخیره در SQLite با `node:sqlite` (WAL، busy_timeout) | JSON file، Postgres | موجود است [VERIFIED]، تک‌کاربر، قابل پشتیبان‌گیری با کپی فایل | تک‌نویسنده؛ برای صدها تا هزاران درخواست کافی |
| D-06 | rate-limit دو لایه: حافظه‌ای (سریع) + `rate_events` در DB (پایدار بین ری‌استارت) | فقط حافظه | ری‌استارت نباید محدودیت را پاک کند | پاک‌سازی قدیمی‌ها در هر ثبت |
| D-07 | `ip_hash = HMAC-SHA256(ip + salt)` با `IP_HASH_SALT` | ذخیره IP خام | NFR-05 حریم خصوصی | بدون salt پایدار نمی‌توان بین ری‌استارت‌ها تطبیق داد؛ در README توضیح داده می‌شود |
| D-08 | `GET /api/leads` فقط با هدر `Authorization: Bearer ADMIN_TOKEN` | پنل با login | MVP: ابزار CLI + خروجی؛ بدون سیستم احراز هویت | اگر `ADMIN_TOKEN` تنظیم نشود مسیر همیشه `404` می‌دهد |
| D-09 | فونت با fallback زنجیره‌ای؛ فایل Vazirmatn فقط در صورت وجود محلی | دانلود فونت از CDN | در این محیط فونت فارسی نصب نیست [NOT FOUND]؛ offline-first و بدون وابستگی به CDN | ظاهر اولیه با فونت سیستم (Noto Naskh/Tahoma/Arial)؛ افزودن فونت با کپی فایل و یک `@font-face` |
| D-10 | تمام متن‌ها در `content.json` با `TODO` برای اطلاعات نامعلوم | هاردکد در HTML | G-6، FR-10، F-01 | رندر اولیه HTML متن پیش‌فرض دارد؛ JS جایگزین می‌کند |
| D-11 | honeypot `_trap` + حداقل زمان پر کردن فرم (`formStartAt`) | Captcha | بدون وابستگی و بدون رنج کاربر | ربات ساده رد می‌شود؛ Captcha در بک‌لاگ |

## 6. طراحی لایه HTTP

### 6.1 روتر

```js
// قرارداد داخلی
router.add('GET', '/', handler)
router.add('POST', '/api/leads', handler)
router.add('GET', '/privacy', handler)
router.resolve(method, pathname) // → { handler } | { status: 404 } | { status: 405, allow: ['POST'] }
```

- مسیرها دقیق (بدون پارامتر در MVP)؛ `trailing slash` نرمال می‌شود.
- متد ناموجود روی مسیر موجود → `405` با هدر `Allow` (RFC 9110).
- مسیر ناموجود → صفحه `404.html` با کد `404`، مگر زیر `/api/` که JSON خطا برمی‌گرداند.

### 6.2 مسیرهای نهایی

| متد | مسیر | پاسخ | توضیح |
|---|---|---|---|
| GET | `/` | `200 text/html` | `public/index.html` |
| GET | `/privacy` | `200 text/html` | `public/privacy.html` |
| GET | `/content.json` | `200 application/json` | محتوای قابل ویرایش |
| GET | `/css/*`، `/js/*`، `/assets/*` | `200` با MIME صحیح | فقط داخل `public/` |
| POST | `/api/leads` | `201/400/415/429/500` | ثبت درخواست |
| GET | `/api/leads` | `200/401/404` | فقط با توکن |
| GET | `/api/health` | `200 {"ok":true,"db":"ok"}` | بررسی سلامت |
| * | `/api/*` ناموجود | `404 application/json` | |
| GET | سایر مسیرها | `404 text/html` | `404.html` |

### 6.3 خواندن بدنه

- فقط `Content-Type: application/json`؛ در غیر این صورت `415`.
- سقف `16 KiB`؛ عبور → `413`.
- JSON نامعتبر → `400` با `{ ok:false, errors:{ body: "..." } }`.
- خواندن با timeout کوتاه؛ بدنه ناقص رد می‌شود.

### 6.4 هدرهای امنیت (برای همه پاسخ‌ها)

```
Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
```

`Cache-Control`: فایل‌های استاتیک با `max-age=3600`، HTML و API با `no-store`.

### 6.5 سرو فایل استاتیک (امنیت مسیر)

- مسیر با `decodeURIComponent` → `path.normalize` → اتصال به ریشه `public/` → بررسی `resolved.startsWith(publicRoot)`.
- `..`، مسیر مطلق، symlink خارج از ریشه و null byte → `404` (نه افشای وجود فایل).
- MIME بر اساس پسوند از whitelist ثابت (`html, css, js, mjs, json, svg, png, jpg, webp, woff2, ico, txt`).

## 7. طراحی دامنه (`src/service/`)

### 7.1 خط لوله ثبت درخواست

```
POST /api/leads
 1. parseJson (بدنه) ── خطا → 400
 2. honeypot: _trap غیرخالی یا formStartAt < 1.5s ──→ پاسخ ظاهری 201 بدون ثبت
 3. validate(input) ── خطا → 400 { errors: { field: msg } }
 4. rateLimit(ip_hash) ── بیش از حد → 429
 5. leadsRepo.create(clean) ── خطا → 500
 6. log({ requestId, event:'lead_created', id })   ← بدون نام/تماس در لاگ
 7. 201 { ok: true, id }
```

### 7.2 قواعد اعتبارسنجی (`validators.mjs`)

| فیلد | قاعده | پیام خطا (فارسی) |
|---|---|---|
| `name` | رشته trim شده، ۲–۶۰ کاراکتر، بدون `<`/`>` | «نام را وارد کنید (۲ تا ۶۰ حرف)» |
| `contact` | ۳–۱۲۰ کاراکتر؛ یکی از: موبایل ایران `^09\d{9}$`، ایمیل `^[^@\s]+@[^@\s]+\.[^@\s]+$`، آیدی تلگرام `^@?[A-Za-z0-9_]{5,32}$` | «شماره موبایل، ایمیل یا آیدی معتبر وارد کنید» |
| `projectType` | یکی از `web-design, ecommerce, mobile-app, automation, game-dev, other` | «نوع پروژه را انتخاب کنید» |
| `description` | ۱۰–۲۰۰۰ کاراکتر | «توضیح پروژه را بنویسید (۱۰ تا ۲۰۰۰ حرف)» |
| `budget` | اختیاری؛ یکی از `under-5m, 5-15m, 15-30m, over-30m, unknown` | «بازه بودجه نامعتبر است» |
| `timeline` | اختیاری؛ یکی از `urgent, 1-month, 3-month, flexible` | «بازه زمانی نامعتبر است» |
| `privacy` | دقیقاً `true` | «با سیاست حریم خصوصی موافقت کنید» |

- نرمال‌سازی: حذف کاراکترهای کنترلی (`\u0000-\u001F` به‌جز `\n`)، یکسان‌سازی فاصله‌ها، trim.
- ذخیره متن خام (نه HTML)؛ همه خروجی‌ها JSON یا در CLI با escape؛ در HTML هرگز درج نمی‌شود.
- فیلدهای ناشناخته نادیده گرفته می‌شوند (whitelist).

### 7.3 محدودیت نرخ

- پنجره لغزان در حافظه: حداکثر `5` درخواست معتبر از یک `ip_hash` در `10` دقیقه؛ حداکثر `60` در ساعت برای کل سرور.
- جدول `rate_events` برای پایدار بودن؛ در هر ثبت رکوردهای قدیمی‌تر از ۱ ساعت حذف می‌شوند.
- درخواست‌های ردشده (honeypot/اعتبارسنجی) هم در شمارش حافظه ثبت می‌شوند تا حمله spam محدود شود.
- پاسخ `429` با هدر `Retry-After: 600`.

## 8. طراحی داده (`src/db/`)

### 8.1 اتصال

```js
const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;
`);
fs.chmodSync(dbPath, 0o600);
```

- پوشه `data/` با `0o700` ساخته می‌شود.
- `close()` در SIGINT/SIGTERM با `db.close()`.

### 8.2 Schema v1 (VERIFIED اجرا در این جلسه برای `leads` و `rate_events`)

```sql
PRAGMA user_version = 1;

CREATE TABLE IF NOT EXISTS leads (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  contact      TEXT NOT NULL,
  project_type TEXT NOT NULL CHECK (project_type IN
               ('web-design','ecommerce','mobile-app','automation','game-dev','other')),
  description  TEXT NOT NULL,
  budget       TEXT,
  timeline     TEXT,
  ip_hash      TEXT,
  user_agent   TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads(project_type);

CREATE TABLE IF NOT EXISTS rate_events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash    TEXT NOT NULL,
  created_at INTEGER NOT NULL      -- epoch میلی‌ثانیه
);
CREATE INDEX IF NOT EXISTS idx_rate_ip_time ON rate_events(ip_hash, created_at);
```

- Migration: `schema.mjs` نسخه `user_version` را می‌خواند و فقط DDLهای جدیدتر را اجرا می‌کند (بدون ابزار خارجی).
- `user_agent` حداکثر ۲۵۰ کاراکتر (بریده‌شده) ذخیره می‌شود.

### 8.3 Repositoryها

| متد | SQL |
|---|---|
| `leadsRepo.create(input)` | `INSERT INTO leads (...) VALUES (?,?,?,?,?,?,?,?)` → `{ id }` |
| `leadsRepo.list({ limit, offset })` | `SELECT ... ORDER BY id DESC LIMIT ? OFFSET ?` |
| `leadsRepo.count()` | `SELECT COUNT(*) AS n FROM leads` |
| `rateRepo.add(ipHash, now)` | `INSERT` + `DELETE FROM rate_events WHERE created_at < ?` |
| `rateRepo.countSince(ipHash, since)` | `SELECT COUNT(*) FROM rate_events WHERE ip_hash = ? AND created_at >= ?` |

### 8.4 خروجی درخواست‌ها (FR-14)

`scripts/export-leads.mjs`:
```
node scripts/export-leads.mjs --format json|csv --out leads.json
```
ستون‌های CSV: `id,name,contact,project_type,description,budget,timeline,created_at` (بدون `ip_hash`/`user_agent` به‌طور پیش‌فرض).

## 9. قرارداد API

### `POST /api/leads`

درخواست:
```json
{
  "name": "مهدی",
  "contact": "09121234567",
  "projectType": "web-design",
  "description": "یک سایت معرفی برای استودیو بازی می‌خواهم",
  "budget": "5-15m",
  "timeline": "1-month",
  "privacy": true,
  "_trap": "",
  "formStartAt": 1733800000000
}
```

پاسخ‌ها:

| کد | بدنه |
|---|---|
| `201` | `{ "ok": true, "id": 12 }` |
| `400` | `{ "ok": false, "errors": { "contact": "شماره موبایل، ایمیل یا آیدی معتبر وارد کنید" } }` |
| `413` | `{ "ok": false, "error": "درخواست بزرگ است" }` |
| `415` | `{ "ok": false, "error": "نوع محتوا باید application/json باشد" }` |
| `429` | `{ "ok": false, "error": "تعداد درخواست‌ها زیاد است. بعداً تلاش کنید." }` (هدر `Retry-After`) |
| `500` | `{ "ok": false, "error": "خطای سرور" }` |

### `GET /api/leads`
- هدر: `Authorization: Bearer <ADMIN_TOKEN>`
- بدون توکن تنظیم‌شده → `404` (عدم افشای وجود مسیر).
- توکن اشتباه → `401`.
- پارامترها: `limit` (پیش‌فرض 50، حداکثر 200)، `offset`، `format=json|csv`.
- پاسخ: `{ ok:true, total, items:[...] }` یا `text/csv`.

### `GET /api/health`
```json
{ "ok": true, "db": "ok", "uptime": 123 }
```
اگر `SELECT 1` روی DB خطا بدهد: `503`.

## 10. طراحی فرانت‌اند

### 10.1 اصول
- HTML سمانتیک (`header, nav, main, section, article, footer`)، ترتیب عنوان‌ها `h1` → `h2` → `h3`.
- `dir="rtl"` و `lang="fa"` روی `html`.
- CSS با متغیرها و ویژگی‌های منطقی (`margin-inline`, `padding-block`, `inset-inline`) برای RTL.
- بدون اسکرول افقی ۳۲۰px تا ۱۴۴۰px: `max-width: 100%`، تصاویر `object-fit`، تست در عرض‌های 320/768/1440.

### 10.2 ساختار صفحه اصلی (IDهای لنگر)

```
header.site-header[data-nav]
  a.brand → #home
  nav#primary-nav (aria-expanded روی دکمه)
  button.theme-toggle[aria-label]
  a.cta-primary → #contact

main
  section#home.hero
  section#services
  section#skills
  section#portfolio
  section#process
  section#testimonials
  section#about
  section#faq
  section#contact  (فرم)

footer.site-footer
  a.whatsapp  a.telegram  a.email  a.github  a.linkedin
  p.copyright  a → /privacy
  button.back-to-top
```

### 10.3 رندر داده‌محور

- `render.mjs` با `fetch('/content.json')` بخش‌های `services, portfolio, process, testimonials, faq, skills` را می‌سازد.
- متن‌ها با `textContent` درج می‌شوند؛ **هرگز `innerHTML` با داده محتوا** (XSS).
  - استثنا: آیکون‌های SVG از مجموعه ثابت داخلی (dict `ICONS`) انتخاب می‌شوند، نه از content.json.
- اگر `fetch` شکست بخورد: HTML پایه با محتوای پیش‌فرض نمایش داده می‌شود و در کنسول خطای صریح می‌ماند.
- `testimonials` با `isPlaceholder:true` برچسب «نمونه» می‌گیرند.

### 10.4 فرم (`form.mjs`)

- `novalidate` + اعتبارسنجی دستی مطابق §7.2 (پیام یکسان با سرور).
- `formStartAt = Date.now()` هنگام mount؛ در ارسال ارسال می‌شود.
- دکمه حین ارسال `disabled` + `aria-busy="true"` + متن «در حال ارسال…».
- موفقیت فقط وقتی `res.status === 201` و `body.ok === true`؛ سپس پیام موفقیت و `form.reset()`.
- خطای `400`: `errors` زیر هر فیلد + `aria-invalid` + `aria-describedby`.
- خطای شبکه/`429`/`500`: پیام کلی + لینک واتساپ/تلگرام.
- پیش‌انتخاب نوع پروژه: کلیک روی کارت خدمت → `select[name=projectType].value = id` و اسکرول به فرم.

### 10.5 تم (`theme.mjs`)
- ترتیب: `localStorage['theme']` → `prefers-color-scheme` → روشن.
- کلاس `data-theme="dark|light"` روی `html`؛ بدون پرش رنگ (script کوچک inline در `<head>`).
- دکمه با آیکون خورشید/ماه و `aria-label` به‌روزشده.

### 10.6 دسترسی‌پذیری و حرکت
- Skip link «رفتن به محتوا».
- Focus visible با `outline: 2px solid var(--accent)`.
- منوی موبایل: `Esc` و کلیک بیرون می‌بندد؛ focus trap ساده.
- همه انیمیشن‌ها داخل `@media (prefers-reduced-motion: no-preference)`.
- کنتراست متن حداقل 4.5:1 روی رنگ‌های پایه (باید در تست بررسی شود).

### 10.7 SEO
- `<title>`، `meta description`، `canonical`، `og:*`، `twitter:card`، `theme-color`.
- `JSON-LD`:
```json
{
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "name": "مهدی پورس",
  "description": "...",
  "areaServed": "IR",
  "knowsAbout": ["طراحی سایت", "فروشگاه اینترنتی", "اپلیکیشن", "اتوماسیون", "توسعه بازی"],
  "url": "TODO-domain"
}
```
همچنین `Person` با `sameAs` برای لینک‌های اجتماعی (وقتی TODO پر شد).
- `favicon.svg` و `manifest.webmanifest` سبک (FR-16).

## 11. امنیت و حریم خصوصی

| ID | تهدید | کنترل |
|---|---|---|
| SEC-01 | XSS از محتوای فرم | ذخیره JSON، درج با `textContent`، CSP بدون `unsafe-eval`، بدون `innerHTML` |
| SEC-02 | Path traversal | نرمال‌سازی + `startsWith(publicRoot)` + whitelist MIME |
| SEC-03 | SQL injection | فقط prepared statement با پارامتر |
| SEC-04 | Spam/DoS فرم | honeypot، حداقل زمان، rate-limit، سقف 16 KiB، محدودیت طول فیلدها |
| SEC-05 | افشای داده در لاگ | لاگر فقط `requestId, event, id, status, duration` |
| SEC-06 | Header injection | مقدار هدرها فقط ثابت یا از whitelist؛ بدون درج ورودی کاربر |
| SEC-07 | Clickjacking | `X-Frame-Options: DENY` + `frame-ancestors 'none'` |
| SEC-08 | افشای مسیر مدیریت | `GET /api/leads` بدون توکن → `404` |
| SEC-09 | دسترسی فایل DB | chmod `600` فایل و `700` پوشه |
| SEC-10 | CSRF | API فقط JSON (بدون فرم cross-origin معتبر)؛ `Origin` نامطابق برای POST رد می‌شود (`403`) |

## 12. پیکربندی و عملیات

### متغیرهای محیطی (`src/lib/config.mjs`)

| نام | پیش‌فرض | توضیح |
|---|---|---|
| `PORT` | `3000` | پورت سرور |
| `HOST` | `127.0.0.1` | پیش‌فرض لوکال؛ برای میزبانی `0.0.0.0` |
| `DB_PATH` | `./data/leads.db` | مسیر SQLite |
| `IP_HASH_SALT` | تصادفی در startup + هشدار | اگر تنظیم نشود بین ری‌استارت‌ها تغییر می‌کند |
| `ADMIN_TOKEN` | (خالی) | اگر خالی باشد `GET /api/leads` همیشه `404` |
| `RATE_MAX` / `RATE_WINDOW_MS` | `5` / `600000` | محدودیت نرخ هر IP |
| `ALLOWED_ORIGIN` | (خالی) | برای بررسی `Origin` در POST |

### اسکریپت‌ها (`package.json`)

```json
{
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node src/server.mjs",
    "test": "node --test test/unit test/integration",
    "test:e2e": "node test/e2e/smoke.mjs",
    "export:leads": "node scripts/export-leads.mjs"
  }
}
```

### چرخه عمر
- `server.mjs`: ایجاد `data/` → `createApp` → `listen` → چاپ `Listening on http://host:port` → در `SIGINT/SIGTERM`: `server.close()` + `app.close()` + exit `0`.
- خطای پورت گرفته‌شده → پیام روشن و exit `1`.

## 13. استراتژی تست

| لایه | ابزار | نمونه موارد |
|---|---|---|
| واحد | `node:test` | validators: هر فیلد معتبر/نامعتبر/مرزی؛ rate-limiter با ساعت تزریقی؛ content-loader با JSON ناقص/نامعتبر |
| یکپارچگی | `node:test` + سرور روی پورت `0` + DB موقت | `POST` معتبر → `201` و یک رکورد در DB؛ بدون `privacy` → `400`؛ honeypot → بدون رکورد؛ بیش از حد → `429`؛ بدنه بزرگ → `413`؛ `Content-Type` غلط → `415`؛ `GET /api/leads` بدون توکن → `404`؛ فایل ناموجود → `404`؛ `..` در مسیر → `404` |
| E2E | Chromium headless `--dump-dom` | صفحه بالا می‌آید؛ وجود `#services`، ۵ کارت، `#contact`، `form`، عنوان `h1`؛ بدون خطای سرور در لاگ |
| دستی | مرورگر | Tab navigation، تم، عرض‌های 320/768/1440 |
| Lighthouse | اگر موجود | در غیر این صورت `NOT TESTED` با دلیل ثبت می‌شود |

قاعده: تست یکپارچگی همیشه DB موقت در پوشه tmp می‌سازد و بعد حذف می‌کند؛ هرگز به `data/leads.db` واقعی نمی‌نویسد.

## 14. SLOها و سنجه‌های هدف (هدف، نه ادعا)

| سنجه | هدف | نحوه سنجش |
|---|---|---|
| زمان پاسخ `POST /api/leads` | < 100ms محلی | لاگ `duration` در تست یکپارچگی |
| حجم صفحه اول (HTML+CSS+JS بدون فونت) | < 150 KB | `ls -l` مجموع فایل‌ها |
| Lighthouse موبایل (۴ دسته) | ≥ 90 | فقط اگر در مرحله تست موجود باشد |
| بدون اسکرول افقی | 320–1440px | تست دستی/اسکرین‌شات |
| تست‌ها | همه سبز | `npm test` |

## 15. ریسک‌های فنی و کاهش

| ID | ریسک | اثر | کاهش |
|---|---|---|---|
| A-01 | رندر سمت کلاینت بخش‌های داده‌محور و SEO ناقص | متوسط | Content اصلی در HTML پایه؛ JSON-LD در head |
| A-02 | نبود فونت فارسی محلی | کم | زنجیره fallback سیستم (D-09)؛ افزودن فونت اختیاری |
| A-03 | نوشتن هم‌زمان SQLite (WAL) با API و CLI خروجی | کم | `busy_timeout=5000`؛ عملیات کوتاه |
| A-04 | محدودیت حافظه Termux | متوسط | بدون بیلد، بدون `node_modules` سنگین |
| A-05 | تفاوت پیام‌های اعتبارسنجی کلاینت/سرور | کم | جدول قواعد مشترک به‌صورت مستند و تست واحد |
| A-06 | اسپم حتی با honeypot | متوسط | rate-limit دو لایه؛ Captcha در بک‌لاگ |

## 16. معیار خروج این مرحله

- [x] نمای کلی، لایه‌بندی و جهت وابستگی مشخص شد.
- [x] ساختار پروژه فایل‌به‌فایل تعریف شد.
- [x] ADRها با جایگزین، دلیل و پیامد ثبت شد.
- [x] Schema و روتر و قرارداد API دقیق شد.
- [x] مدل تهدید و کنترل‌ها مستند شد.
- [x] استراتژی تست و SLOهای هدف نوشته شد.
- [x] Schema `leads/rate_events`، HTTP و Chromium headless در همین جلسه بررسی شد [VERIFIED].
- [x] تطبیق معماری با پیاده‌سازی موجود: `npm test` (۴۵/۴۵) و `npm run test:e2e` (۸/۸) در این دور دوباره اجرا شدند.
- [ ] تأیید صاحب محصول برای موارد باز (اطلاعات تماس، نمونه‌کار، قیمت) پیش از انتشار عمومی.

## 17. سؤالات باز (همان سؤالات `product-spec` §15، خلاصه)
1. اطلاعات تماس واقعی (شماره، ایمیل، تلگرام، واتس‌اپ، GitHub، LinkedIn) و دامنه؟
2. نمونه‌کار واقعی و تصاویر؟
3. نمایش بازه قیمت یا فقط «مشاوره رایگان»؟
4. ایمیل خودکار هم لازم است یا ذخیره در DB + خروجی کافی است؟
5. فایل فونت `Vazirmatn.woff2` و `resume.pdf` تأمین می‌شود؟
