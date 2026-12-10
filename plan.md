# برنامه اجرا (Implementation Plan) — سایت معرفی شخصی مهدی پورس

> نقش: `product_manager` (+ هماهنگی با `architect`) | مرحله: `planning` | تاریخ: 2026-12-10 | نسخه سند: `1.1` (بازبینی در همین دور، اجرای مجدد مرحله)
> بازبینی: 2026-12-10 — اجرای مجدد مرحله روی پروژه‌ای که پیش‌تر پیاده و تحویل شده است؛ دامنه v1 تغییر نکرده و برنامه دور بعد در §۱۱ اضافه شده است.
> پروژه: `item-1b4eb6` (سایت شخصی / فریلنسری)
> ورودی‌ها: `request.md`، `needs.md`، `market-research.md`، `competitors.md`، `feasibility.md`، `product-spec.md`، `architecture.md`
> دامنه این سند: ترتیب اجرا، مایلستون‌ها، وظایف (`T-xx`)، وابستگی‌ها، دروازه‌های کیفیت (`Gx`)، نقش مالک و شاهد لازم برای هر دروازه. قرارداد محصول در `product-spec.md` و طراحی فنی در `architecture.md` تعریف شده‌اند؛ این سند آن‌ها را بازتعریف نمی‌کند.

## ۰. وضعیت شواهد (مهم)

| مورد | وضعیت | شاهد |
|---|---|---|
| اسناد نیاز، بازار، رقبا، امکان‌سنجی، مشخصات و معماری | VERIFIED (موجود) | `needs.md`، `market-research.md`، `competitors.md`، `feasibility.md`، `product-spec.md`، `architecture.md` در همین پوشه |
| کد محصول (`src/`، `public/`، `scripts/`) | IMPLEMENTED (از دور قبل؛ در همین دور فهرست شد) | پوشه‌های `src/`، `public/`، `scripts/` در پوشه پروژه |
| تست‌ها (`test/`) و گزارش تست | VERIFIED در همین دور: **۴۵ pass / ۰ fail** | خروجی واقعی `node --test test/unit test/integration` (Node `v26.14.0`)؛ گزارش دور قبل: `company-output/evidence/G8/test-results.json` |
| بسته تحویل | DELIVERED (از دور قبل) | `delivery/mehdi-pours-site-v1.0.0.tar.gz`، `delivery/SHA256SUMS`، `delivery-manifest.json` (۷۱ فایل، نسخه `1.0.0`) |
| Node.js / npm | VERIFIED | `node --version` → `v26.14.0`؛ `npm --version` → `12.2.3` (اجرا در همین جلسه) |
| `node:sqlite` (`DatabaseSync`/`StatementSync`) | VERIFIED | `Object.keys(require('node:sqlite'))` در همین جلسه: `Database,DatabaseSync,Statement,StatementSync,...` |
| `node:test` | VERIFIED | `typeof require('node:test').test` → `function` |
| Chromium headless | VERIFIED | `chromium-browser --version` → `Chromium 158.0.8127.107` |
| `tar`، `sha256sum` | VERIFIED | مسیر `/data/data/com.termux/files/usr/bin/...` |
| Lighthouse | NOT FOUND | `command -v lighthouse` خالی بود → NFR-01 فقط به‌عنوان هدف؛ در نبود ابزار، وضعیت `NOT TESTED` با دلیل ثبت می‌شود |
| دامنه، میزبانی، اطلاعات تماس و محتوای واقعی | BLOCKED (نیاز به مهدی پورس) | در `product-spec.md` §3 و §15 با `TODO` علامت‌گذاری شده‌اند |

این سند یک **برنامه** است، نه ادعای اجرا. هیچ دروازه‌ای PASS نیست مگر شاهد ماشین‌خوان واقعی در `company-output/evidence/<gate>/` ثبت شود. قاعده: **شواهد قبل از ادعا**.

### ۰.۱ بازبینی این دور (2026-12-10)

پروژه پیش‌تر پیاده و تحویل شده است؛ این دور اجرای مجدد مرحله `planning` روی همان درخواست بدون تغییر است. آنچه در همین دور واقعاً بررسی شد:

| بررسی | نتیجه | شاهد |
|---|---|---|
| فایل‌های پروژه | اسناد همه مراحل + `src/`، `public/`، `test/`، `scripts/`، `delivery/` موجودند | فهرست پوشه |
| تست واحد + یکپارچگی | **۴۵ pass / ۰ fail** (Node `v26.14.0`) | خروجی واقعی `node --test test/unit test/integration` |
| ۹ لنگر بخش‌های صفحه اصلی | هر ۹ لنگر موجود: `#home`، `#services`، `#skills`، `#portfolio`، `#process`، `#testimonials`، `#about`، `#faq`، `#contact` | `grep` روی `public/index.html` |
| چیدمان RTL | `dir="rtl"` روی HTML | `grep -c 'dir="rtl"' public/index.html` → ۱ |
| محتوای جای‌نگهدار | ۶ مورد `TODO` (اطلاعات تماس/نمونه‌کار و…) | `grep -c TODO public/content.json` → ۶ |
| Lighthouse | **NOT TESTED** — ابزار در این محیط موجود نیست | `command -v lighthouse` خالی بود |
| Chromium headless | موجود | `/data/data/com.termux/files/usr/bin/chromium-browser` |
| بسته تحویل | مانیفست ۷۱ فایل، نسخه `1.0.0` | `delivery-manifest.json` |
| تست E2E | ۸ بررسی از دور قبل؛ در این دور دوباره اجرا نشد | `test/e2e/smoke.mjs` + `company-output/evidence/G8/e2e.log` |

> صداقت: همه مایلستون‌های `M0` تا `M10` پیش‌تر اجرا شده‌اند و بسته تحویل ساخته شده است؛ انتشار واقعی و محتوای واقعی (`M11`) همچنان تا تأیید مهدی پورس `BLOCKED` است. برنامه دور بعد در §۱۱ آمده است.

## ۱. هدف و دامنه اجرا

**هدف:** رساندن محصول به نسخه `1.0.0` قابل تحویل با شواهد قابل بازرسی، مطابق `product-spec.md` و `architecture.md`: یک سایت فارسی RTL تک‌صفحه‌ای، ۹ بخش، فرم درخواست متصل به API و SQLite، صفحات `/privacy` و `404`، SEO پایه و بدون وابستگیruntime خارجی.

| دسته | اقلام | تصمیم این برنامه |
|---|---|---|
| Must | `FR-01` تا `FR-10`، `FR-13`، `FR-15` | پیاده‌سازی + تست؛ پیش‌نیاز انتشار v1 |
| Should | `FR-11`، `FR-12`، `FR-14`، `FR-16` | پیاده‌سازی + تست؛ پیش‌نیاز انتشار v1 |
| Could | `FR-17` (دانلود رزومه) | فقط اگر فایل `resume.pdf` توسط مهدی تأمین شود؛ در غیر این صورت دکمه مخفی می‌ماند |
| Won't | `FR-18` (نسخه انگلیسی کامل `i18n`) | خارج از دامنه v1؛ ساختار داده آماده می‌شود |

**خارج از دامنه v1 (تکرار صریح):** پنل مدیریت با ورود، پرداخت آنلاین، رزرو تقویم، وبلاگ/CMS، اپ موبایل نیتیو، ارسال ایمیل خودکار، انتشار واقعی روی دامنه. (مرجع: `product-spec.md` §12.)

## ۲. تصمیم‌های برنامه

| ID | تصمیم | دلیل | اثر |
|---|---|---|---|
| `PLAN-D01` | ترتیب اجرا مطابق لایه‌بندی `architecture.md` §3: `lib` → `db` → `service` → `http` → فرانت‌اند → تست → بازبینی → بسته‌بندی. | جهت وابستگی یک‌طرفه است؛ هر لایه قبل از لایه بعد قابل تست می‌شود. | مسیر بحرانی `M0` تا `M11`. |
| `PLAN-D02` | هر دروازه فقط با شاهد ماشین‌خوان PASS می‌شود؛ وضعیت‌های مجاز: `PASS`، `FAIL`، `BLOCKED`، `NOT TESTED`. | قاعده شرکت و `product-spec.md` §0. | بدون شاهد، وضعیت `NOT TESTED` ثبت می‌شود، نه PASS. |
| `PLAN-D03` | تا تأیید مهدی، اطلاعات تماس با `TODO` و برچسب «نمونه» نمایش داده می‌شود و لینک‌های تماس غیرفعال (`aria-disabled`) می‌مانند. | `R-02`/`F-01`: ادعای واقعیت جعلی ممنوع. | هیچ لینک واتس‌اپ/تلگرام/ایمیل جعلی فعال نمی‌شود. |
| `PLAN-D04` | نمونه‌کارها و نظرات تا تأیید، با برچسب واضح «نمونه» و `isPlaceholder: true` نمایش داده می‌شوند. | `R-01`: محتوای واقعی هنوز نیست؛ اعتمادسازی بدون دروغ. | حداقل ۶ کارت نمونه‌کار؛ نظرات یا برچسب «نمونه» یا «به‌زودی». |
| `PLAN-D05` | قیمت عددی نمایش داده نمی‌شود؛ پیش‌فرض «مشاوره رایگان» + «قیمت بر اساس مشخصات پروژه». | بازه‌های بودجه در `product-spec.md` نمونه‌اند و تأیید نشده‌اند. | تغییر بعدی فقط با ویرایش `content.json` است. |
| `PLAN-D06` | درخواست‌ها در `SQLite` ذخیره و با `scripts/export-leads.mjs` به `JSON/CSV` برون‌بری می‌شوند؛ ارسال ایمیل خارج از v1 است. | `FR-07`/`FR-14` بدون نیاز به SMTP و کلید. | مقصد درخواست‌ها شفاف و قابل پشتیبان‌گیری است. |
| `PLAN-D07` | صفر وابستگی runtime؛ هر وابستگی جدید نیازمند تصمیم مشترک `product_manager` + `architect` و ثبت در این سند یا `fixes.md` است. | `NFR-06` و محدودیت حافظه Termux. | دروازه `G0` هر وابستگی را رد می‌کند. |
| `PLAN-D08` | فونت فارسی: زنجیره fallback سیستم؛ فایل `Vazirmatn.woff2` فقط اگر مهدی/مالک تأمین کند و محلی باشد. | `D-09` معماری؛ فونت فارسی در سیستم نصب نیست. | ظاهر اولیه با فونت سیستم؛ بدون CDN. |
| `PLAN-D09` | Lighthouse هدف است، نه شاهد؛ اگر در مرحله تست نصب/موجود نبود، `NOT TESTED` با دلیل ثبت می‌شود و معیارهای میانی (E2E، اندازه صفحه، بدون خطای کنسول) جایگزین شاهد می‌شوند. | ابزار در این محیط `NOT FOUND` است. | `NFR-01` صادقانه گزارش می‌شود. |
| `PLAN-D10` | انتشار روی دامنه/میزبان واقعی خارج از این چرخه است؛ بسته تحویل `tar.gz` ساخته می‌شود و انتشار واقعی تا تأیید انسانی `BLOCKED` می‌ماند. | نیاز به دامنه، میزبان و تصمیم مالک؛ سیاست تأیید انسانی. | `M11` می‌تواند تا تأیید `BLOCKED` بماند. |
| `PLAN-D11` | شواهد هر دروازه در `company-output/evidence/Gx/` ذخیره می‌شوند (خارج از بسته `tar.gz`). | قابل بازرسی بودن بدون آلوده‌کردن بسته تحویل. | در گزارش هر مرحله به آن‌ها ارجاع داده می‌شود. |
| `PLAN-D12` | هر تغییر پس از `G8` (پایان تست) با شناسه `FIX-xx` در `fixes.md` ثبت و دروازه‌های متأثر دوباره اجرا می‌شوند. | جلوگیری از رگرسیون. | PASS قبلی بدون اجرای مجدد باطل است. |

## ۳. استراتژی اجرا و وابستگی مایلستون‌ها

```
M0 ─▶ M1 ─▶ M2 ─▶ M3 ─▶ M4 ─┬─▶ M5 ─▶ M6 ─▶ M7 ─┐
                            └─────────────▶ M8 ─┴─▶ M9 ─▶ M10 ─▶ M11
```

- `M5` (ساختار/محتوا) و `M6` (ظاهر/رفتار) به‌ترتیب وابسته‌اند؛ `M7` (SEO/دسترسی‌پذیری) بعد از `M6`.
- `M8` (تست کامل) فقط پس از `M4` و `M7`.
- `M9` (بازبینی مستقل + اصلاح) پس از `M8` و فقط با `review.md` و `fixes.md`.
- `M10` (ساخت/بسته‌بندی) پس از `M9`.
- `M11` (آماده‌سازی فروش/تحویل) پس از `M10`.
- وزن‌ها نسبی‌اند (۱ = کوچک، ۵ = بزرگ) و تخمین زمانی جعلی ارائه نمی‌شود.

## ۴. مایلستون‌ها، وظایف و دروازه‌ها

### M0 — اسکلت پروژه (وزن ۱)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-01` | `package.json` با `type: module`، `engines.node >= 24`، اسکریپت‌های `start/test/test:e2e/export:leads` و بدون dependency | architect | — | فایل `package.json` |
| `T-02` | `.gitignore` (`data/`، `*.db`، `node_modules/`) + اسکلت `README.md` | architect | T-01 | فایل‌ها |
| `T-03` | ایجاد درخت پوشه‌ها مطابق `architecture.md` §4 (`src/{http,service,db,lib}`، `public/{css,js,assets}`، `scripts`، `test/{unit,integration,e2e}`، `company-output/evidence`) | architect | T-01 | `find` خروجی |

**دروازه `G0` (اسکلت و بدون وابستگی):**
```bash
node -e "const p=require('./package.json'); if(p.dependencies||p.devDependencies) process.exit(1); console.log('deps:0', p.version)"
find src public test scripts -type d | sort
```
انتظار: `deps:0 1.0.0` و کد خروج `0`؛ همه پوشه‌های `architecture.md` §4 موجود باشند. شاهد در `company-output/evidence/G0/`.

### M1 — لایه `lib` (وزن ۲)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-04` | `config.mjs` (env + پیش‌فرض‌های `PORT/HOST/DB_PATH/IP_HASH_SALT/ADMIN_TOKEN/RATE_*`) و `constants.mjs` | architect | T-03 | فایل‌ها |
| `T-05` | `errors.mjs` (`AppError`)، `ids.mjs` (`requestId`)، `logger.mjs` (JSON line بدون داده حساس) | architect | T-04 | فایل‌ها |
| `T-06` | `ip.mjs` (`ip_hash = HMAC-SHA256(ip + salt)`) + `test/unit/lib.test.mjs` | architect | T-05 | تست واحد |

**دروازه `G1`:**
```bash
for f in src/lib/*.mjs; do node --check "$f" || exit 1; done
node --test test/unit/lib.test.mjs
```
انتظار: صفر failure؛ هیچ `import` از `http/service/db` در `lib` نباشد؛ هش IP خام را برنگرداند.

### M2 — لایه `db` (وزن ۳)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-07` | `connection.mjs` (`DatabaseSync`، `WAL`، `busy_timeout=5000`، `chmod 600`، پوشه `data/` با `700`) | architect | T-06 | فایل + اجرای واقعی |
| `T-08` | `schema.mjs` (Schema v1، `user_version=1`، جدول‌های `leads` و `rate_events`، ایندکس‌ها) | architect | T-07 | DDL اجراشده |
| `T-09` | `leads-repo.mjs` (`create/list/count`) و `rate-repo.mjs` (`add/countSince/cleanup`) + `test/unit/db.test.mjs` | architect | T-08 | تست واحد |

**دروازه `G2`:**
```bash
node --test test/unit/db.test.mjs
```
موارد اجباری: باز شدن دوباره DB → `user_version` همچنان `1`؛ `PRAGMA journal_mode` = `wal`؛ `CHECK` روی `project_type` مقدار نامعتبر را رد کند؛ `create` یک رکورد برگرداند؛ `countSince` درست باشد. شاهد: خروجی تست + `PRAGMA table_info(leads)`.

### M3 — لایه `service` (وزن ۳)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-10` | `validators.mjs` طبق جدول `architecture.md` §7.2 + `test/unit/validators.test.mjs` (معتبر/نامعتبر/مرزی برای هر فیلد) | architect | T-09 | تست واحد |
| `T-11` | `rate-limiter.mjs` (پنجره لغزان حافظه + پایداری DB با ساعت تزریقی) + تست | architect | T-09 | تست واحد |
| `T-12` | `content-loader.mjs` (اعتبارسنجی `content.json`؛ JSON ناقص → خطای روشن) + تست | architect | T-09 | تست واحد |
| `T-13` | `lead-service.mjs` (خط لوله: `honeypot` → `validate` → `rateLimit` → `save` → لاگ بدون داده حساس) | architect | T-10, T-11 | فایل + تست یکپارچگی در M4 |

**دروازه `G3`:**
```bash
node --test test/unit/validators.test.mjs test/unit/rate-limiter.test.mjs test/unit/content-loader.test.mjs
```
انتظار: صفر failure؛ پیام‌های خطای فارسی دقیقاً مطابق `architecture.md` §7.2.

### M4 — لایه HTTP و API (وزن ۴)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-14` | `respond.mjs` + هدرهای امنیتی (`architecture.md` §6.4) + `body.mjs` (سقف `16 KiB`، فقط JSON، `413/415`) | architect | T-13 | فایل‌ها |
| `T-15` | `router.mjs` (تطبیق مسیر/متد، `404`، `405` + `Allow`) | architect | T-14 | فایل + تست |
| `T-16` | `static.mjs` (MIME whitelist، محافظت path traversal با `startsWith(publicRoot)`) | architect | T-14 | فایل + تست |
| `T-17` | `api-leads.mjs` (`POST /api/leads`، `GET /api/leads` با توکن، `GET /api/health`) | architect | T-13, T-15 | فایل |
| `T-18` | `app.mjs` (`createApp` → `{handler, close}`) + `server.mjs` (listen، `SIGINT/SIGTERM`، exit code) | architect | T-17 | فایل + اجرای واقعی |
| `T-19` | `test/integration/api-leads.test.mjs` (سرور روی پورت `0` + DB موقت در tmp) | test_engineer | T-18 | تست یکپارچگی |

**دروازه `G4`:**
```bash
node --test test/integration/api-leads.test.mjs
```
موارد اجباری: `POST` معتبر → `201` + یک رکورد در DB؛ بدون `privacy` → `400`؛ `honeypot` → بدون رکورد؛ بیش از حد → `429` + `Retry-After`؛ بدنه بزرگ → `413`؛ `Content-Type` غلط → `415`؛ `GET /api/leads` بدون توکن → `404` و توکن اشتباه → `401`؛ مسیر `..` → `404`؛ `/api/health` → `200`. شاهد: خروجی تست + نمونه JSON پاسخ‌ها.

### M5 — ساختار و محتوای فرانت‌اند (وزن ۴)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-20` | `public/content.json` کامل (پروفایل، ۵ خدمت، مهارت‌ها، ۶ نمونه‌کار، فرآیند، نظرات، FAQ، SEO) با `TODO` و برچسب «نمونه» | product_manager | T-12 | فایل JSON + اعتبارسنجی با `content-loader` |
| `T-21` | `public/index.html` با ۹ بخش (`#home`، `#services`، `#skills`، `#portfolio`، `#process`، `#testimonials`، `#about`، `#faq`، `#contact`) + header/footer + متن پایه | ui_ux_designer | T-20 | HTML سمانتیک |
| `T-22` | `public/privacy.html` و `public/404.html` | ui_ux_designer | T-21 | فایل‌ها |
| `T-23` | `public/assets/favicon.svg`، `og-image.svg`، `manifest.webmanifest` | ui_ux_designer | T-21 | فایل‌ها |

**دروازه `G5` (ساختار HTML):**
```bash
node -e "JSON.parse(require('fs').readFileSync('public/content.json','utf8')); console.log('content.json ok')"
grep -o 'id="\(home\|services\|skills\|portfolio\|process\|testimonials\|about\|faq\|contact\)"' public/index.html | sort -u
grep -c 'dir="rtl"' public/index.html
```
انتظار: `content.json ok`؛ هر ۹ لنگر موجود؛ `dir="rtl"` و `lang="fa"` روی `<html>`.

### M6 — ظاهر، رفتار و تجربه کاربری (وزن ۵)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-24` | `css/tokens.css`: رنگ‌ها، تایپوگرافی، فاصله‌ها، تم روشن/تیره با متغیرهای CSS | ui_ux_designer | T-21 | فایل CSS |
| `T-25` | `css/style.css`: چیدمان RTL با ویژگی‌های منطقی، شبکه واکنش‌گرا، Hero گرادیانی، کارت‌ها، انیمیشن ملایم | ui_ux_designer | T-24 | فایل CSS |
| `T-26` | `js/theme.mjs`: تم + `localStorage` + `prefers-color-scheme` | web_dev | T-25 | فایل + تست دستی |
| `T-27` | `js/nav.mjs`: منوی موبایل (`aria-expanded`)، ناوبری فعال، back-to-top | web_dev | T-25 | فایل |
| `T-28` | `js/render.mjs` + `js/portfolio.mjs`: رندر با `textContent`، فیلتر نمونه‌کار | web_dev | T-20, T-25 | فایل |
| `T-29` | `js/form.mjs`: اعتبارسنجی کلاینت، `honeypot`، `formStartAt`، `fetch` به API، وضعیت `loading` و پیام واقعی | web_dev | T-17, T-25 | فایل |
| `T-30` | `js/reveal.mjs` + `js/app.mjs`: `IntersectionObserver` با احترام به `prefers-reduced-motion` و bootstrap | web_dev | T-26..T-29 | فایل |

**دروازه `G6` (کیفیت ظاهر و رفتار):**
```bash
for f in public/js/*.mjs; do node --check "$f" || exit 1; done
grep -R "innerHTML" public/js || true
```
انتظار: بدون خطای syntax؛ `innerHTML` فقط در محل‌های مستند/امن (در حالت ایده‌آل صفر)؛ بررسی دستی: تم پس از رفرش می‌ماند، فیلتر «همه» بازنشانی می‌شود، فرم با فیلد خالی ارسال نمی‌کند، منوی موبایل با `Esc` بسته می‌شود. شاهد: اسکرین‌شات‌های `G7` + یادداشت بررسی دستی.

**چک‌لیست کیفیت طراحی (پذیرش زیبایی‌شناسی):**
- Hero در ۳ ثانیه مشخص می‌کند «مهدی پورس» کیست و چه ۵ حوزه‌ای دارد.
- مقیاس فاصله/تایپوگرافی یکدست؛ بدون متن Lorem ipsum و بدون کارت خالی.
- هر ۵ کارت خدمت آیکون SVG داخلی، توضیح و برچسب زیرخدمت دارند.
- کارت‌های نمونه‌کار کاور تولیدی (گرادیان + آیکون دسته) دارند؛ عکس استوک ممنوع.
- کنتراست متن ≥ AA، حالت `focus` واضح، و بدون اسکرول افقی در 320/768/1440.
- برچسب «نمونه» روی هر محتوای غیرواقعی قابل مشاهده است.

### M7 — SEO، دسترسی‌پذیری و متادیتا (وزن ۲)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-31` | متا تگ‌ها (`title`، `description`، `canonical` با سیاست `TODO-domain`، `og:*`، `twitter:card`، `theme-color`) + `JSON-LD` (`ProfessionalService`/`Person`) | product_manager | T-21 | تگ‌ها در HTML |
| `T-32` | پاس دسترسی‌پذیری: skip link، focus visible، `aria-label`، `aria-describedby` برای خطای فرم، `prefers-reduced-motion`، بررسی کنتراست | ui_ux_designer | T-25 | چک‌لیست + شاهد |

**دروازه `G7` (SEO/a11y):**
```bash
grep -E '<title>|name="description"|property="og:title"|application/ld\+json|dir="rtl"' public/index.html
grep -E 'skip|aria-label|aria-describedby' public/index.html public/js/*.mjs | head -20
```
انتظار: همه الگوها موجود؛ هیچ ادعای `sameAs` برای لینک‌های `TODO` نوشته نشود.

### M8 — تست کامل و شواهد (وزن ۴)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-33` | تکمیل مجموعه تست واحد + یکپارچگی و اجرای کامل | test_engineer | M4, M6 | خروجی تست |
| `T-34` | `test/e2e/smoke.mjs` با Chromium headless `--dump-dom` (سرور واقعی روی پورت `0`) | test_engineer | T-33 | اسکریپت + خروجی |
| `T-35` | اسکرین‌شات در عرض‌های 320/768/1440 و بررسی بدون اسکرول افقی | ui_ux_designer | T-33 | تصاویر در `evidence/G8/` |
| `T-36` | گزارش تست ماشین‌خوان `company-output/evidence/G8/test-results.json` با کلیدهای `tests` و `failures` + ثبت `NOT TESTED` برای Lighthouse | test_engineer | T-33, T-34 | `test-results.json` |

**دروازه `G8` (تست):**
```bash
node --test test/unit test/integration
node test/e2e/smoke.mjs
node -e "const r=require('./company-output/evidence/G8/test-results.json'); console.log('tests',r.tests,'failures',r.failures); if(r.failures!==0) process.exit(1)"
```
انتظار: صفر failure؛ E2E وجود `#services`، ۵ کارت خدمت، `#contact`، `form` و `h1` را تأیید کند؛ Lighthouse `NOT TESTED` با دلیل «ابزار در محیط موجود نیست» ثبت شود. هیچ ادعای PASS بدون این فایل ممنوع است.

### M9 — بازبینی مستقل، امنیت و اصلاح (وزن ۳)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-37` | بازبینی مستقل کد/محصول و نوشتن `review.md` با یافته‌های شماره‌دار | independent_reviewer | M8 | `review.md` |
| `T-38` | بازبینی امنیتی (رازها، هدرها، XSS، path traversal، rate-limit، chmod) + `fixes.md` و اجرای مجدد دروازه‌های متأثر | security_specialist + architect | T-37 | `fixes.md` + تست‌های مجدد |

**دروازه `G9`:**
```bash
test -s review.md && test -s fixes.md
node --test test/unit test/integration
grep -R "TODO_SECRET\|api[_-]key\|password" src public || true
```
انتظار: `review.md` و `fixes.md` واقعی (نه stub)؛ همه `FIX-xx` وضعیت `verified` داشته باشند؛ بدون راز در کد/کلاینت.

### M10 — ساخت خروجی و بسته‌بندی (وزن ۲)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-39` | `scripts/export-leads.mjs` (`--format json|csv --out`) + تست روی DB موقت | architect | M4 | اسکریپت + خروجی نمونه |
| `T-40` | ساخت بسته `delivery/mehdi-pours-site-v1.0.0.tar.gz` (کد، `public/`، تست، اسناد، بدون `data/`) | devops | M9, T-39 | فایل `tar.gz` |
| `T-41` | `delivery/SHA256SUMS` و `delivery-manifest.json` (هر فایل با `sha256`) | release_manager | T-40 | فایل‌های هش‌دار |

**دروازه `G10` (بسته‌بندی):**
```bash
tar -tzf delivery/mehdi-pours-site-v1.0.0.tar.gz | head -20
(cd delivery && sha256sum -c SHA256SUMS)
node -e "const m=require('./delivery-manifest.json'); console.log(m.files.length, m.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256)))"
```
انتظار: آرشیو باز شود؛ تمام هش‌ها `OK`؛ مانیفست همه فایل‌ها `sha256` داشته باشند. `data/leads.db` داخل بسته نباشد.

### M11 — آماده‌سازی فروش و تحویل (وزن ۲)

| ID | وظیفه | مالک | وابستگی | خروجی/شاهد |
|---|---|---|---|---|
| `T-42` | `README.md` نهایی (اجرا، ویرایش `content.json`، پشتیبان‌گیری، استقرار) + `sales.md`/`pricing.md` (مدل خدمات، مشاوره رایگان، مسیر تماس) | product_manager + release_manager | M10 | اسناد |
| `T-43` | اجرای نهایی همه دروازه‌ها + `delivery-manifest.json` به‌روز + گزارش وضعیت صادقانه | release_manager | T-42 | گزارش |
| `T-44` | تحویل به مهدی: خلاصه محصول، فهرست `BLOCKED`ها (دامنه/میزبان/اطلاعات تماس/محتوای واقعی) و مسیر ادامه | release_manager | T-43 | `delivery-manifest.json` + پاسخ نهایی |

**دروازه `G11` (تحویل):**
```bash
test -s README.md && test -s sales.md
node -e "const m=require('./delivery-manifest.json'); if(!m.files?.length || !m.files.every(f=>f.sha256)) process.exit(1); console.log('manifest ok', m.files.length)"
```
انتظار: `README.md` و `sales.md` موجود؛ مانیفست معتبر. انتشار واقعی روی دامنه تا تأیید مهدی `BLOCKED` است.

## ۵. ماتریس ردیابی (FR/NFR → وظیفه → شاهد)

| الزام | وظیفه(ها) | شاهد پذیرش |
|---|---|---|
| `FR-01` ناوبری چسبان + CTA | `T-21`، `T-27` | `G5`، `G6` |
| `FR-02` ۵ کارت خدمت | `T-20`، `T-21`، `T-28` | `G5`، `G8` |
| `FR-03` گالری با فیلتر | `T-20`، `T-28` | `G6`، `G8` |
| `FR-04` فرآیند ۵ مرحله‌ای | `T-20`، `T-21` | `G5` |
| `FR-05` اعتبارسنجی دوطرفه فرم | `T-10`، `T-29` | `G3`، `G4`، `G8` |
| `FR-06` وضعیت واقعی ارسال | `T-29` | `G6`، `G8` |
| `FR-07` `POST /api/leads` → SQLite | `T-13`، `T-17`، `T-19` | `G4` |
| `FR-08` تم با `localStorage` | `T-26` | `G6` |
| `FR-09` لینک‌های تماس/اجتماعی | `T-21` | `G5` (با `TODO`/غیرفعال) |
| `FR-10` محتوای `content.json` | `T-12`، `T-20`، `T-28` | `G3`، `G5` |
| `FR-11` پیش‌انتخاب خدمت | `T-29` | `G6` |
| `FR-12` `/privacy` و `404` | `T-22` | `G4`/`G5` |
| `FR-13` `honeypot` + rate-limit | `T-11`، `T-13`، `T-19` | `G4` |
| `FR-14` خروجی JSON/CSV | `T-39` | `G10` |
| `FR-15` SEO پایه + JSON-LD | `T-31` | `G7` |
| `FR-16` favicon/manifest | `T-23` | `G5` |
| `FR-17` رزومه | فقط با فایل واقعی | `BLOCKED` تا تأمین فایل |
| `FR-18` `i18n` | خارج از v1 | `Won't` |
| `NFR-01` Lighthouse ≥ 90 | `T-36` | `NOT TESTED` (ابزار نیست) + معیارهای میانی |
| `NFR-02` واکنش‌گرایی 320–1440 | `T-25`، `T-35` | اسکرین‌شات‌ها |
| `NFR-03` دسترسی‌پذیری | `T-32` | چک‌لیست + `G7` |
| `NFR-04` امنیت | `T-14`، `T-16`، `T-38` | `G4`، `G9` |
| `NFR-05` حریم خصوصی | `T-22`، `T-42` | صفحه + سیاست |
| `NFR-06` بدون وابستگی | `T-01` | `G0` |
| `NFR-07` سازگاری مرورگر | `T-35` | تست محدود Chromium + `NOT TESTED` برای بقیه |
| `NFR-08` زبان/RTL | `T-21`، `T-24` | `G5` |
| `NFR-09` قابلیت اطمینان API | `T-19` | `G4` |

## ۶. سیاست محتوا و جای‌نگهدارها

| محتوا | مقدار نسخه اول | برچسب/رفتار | مالک تأیید |
|---|---|---|---|
| نام | مهدی پورس | واقعی | — |
| عنوان | طراح و توسعه‌دهنده وب، اپ و بازی | واقعی | — |
| تلفن/واتس‌اپ/تلگرام/ایمیل/GitHub/LinkedIn | `TODO` | «نمونه» + لینک غیرفعال | مهدی پورس |
| دامنه | `TODO-domain` | `canonical` حذف یا کامنت تا تأیید | مهدی پورس |
| نمونه‌کار | ۶ کارت (حداقل ۳ کارت «نمونه») | `isPlaceholder` + کاور تولیدی | مهدی پورس |
| نظرات مشتریان | با برچسب «نمونه» یا «به‌زودی» | هرگز نظر جعلی بدون برچسب | مهدی پورس |
| قیمت | «مشاوره رایگان» + «قیمت بر اساس مشخصات» | بدون عدد | مهدی پورس |
| رزومه | دکمه مخفی تا وجود `resume.pdf` | `FR-17` | مهدی پورس |
| فونت | fallback سیستم | `Vazirmatn.woff2` فقط محلی | مهدی پورس |

## ۷. ریسک‌ها و کاهش‌ها (ارجاع + ریسک‌های برنامه)

| ID | ریسک | اثر | کاهش |
|---|---|---|---|
| `F-01`/`R-02` | نبود اطلاعات تماس واقعی | فرم بدون مقصد ظاهری | `PLAN-D03`؛ `TODO` + غیرفعال؛ تغییر فقط با `content.json` |
| `F-02`/`R-03` | فونت فارسی | کندی/ظاهر متفاوت | `PLAN-D08`؛ fallback + فونت اختیاری محلی |
| `F-03`/`NFR-01` | Lighthouse موجود نیست | ادعای عملکرد ناممکن | `PLAN-D09`؛ `NOT TESTED` + معیارهای میانی |
| `F-05` | اسپم فرم | شلوغی DB | honeypot + rate-limit دو لایه + سقف طول |
| `F-06` | SEO ضعیف | دیده نشدن | متن اصلی در HTML پایه + متا + `JSON-LD` |
| `A-04` | حافظه Termux | کندی/کرش | بدون بیلد و بدون `node_modules` سنگین |
| `R-01` | نمونه‌کار واقعی نیست | گالری ضعیف | `PLAN-D04`؛ کاور تولیدی + برچسب «نمونه» |
| `PLAN-R-01` | فراموش شدن شواهد دروازه‌ها (`test-results.json`، `SHA256SUMS`، `delivery-manifest.json`) | FAIL در مراحل بعد | این اقلام در `T-36`، `T-41`، `T-43` صریحاً وظیفه دارند |
| `PLAN-R-02` | اشتباه گرفتن محتوای نمونه با واقعی | آسیب اعتماد | برچسب «نمونه» + `TODO` قابل مشاهده |
| `PLAN-R-03` | گسترش دامنه (نسخه انگلیسی، پنل، پرداخت) | تأخیر | دامنه v1 در §۱ قفل شده است |

## ۸. ورودی‌های باز از مهدی پورس (با پیش‌فرض اجرا)

| # | سؤال | پیش‌فرض این برنامه | اثر تغییر |
|---|---|---|---|
| 1 | اطلاعات تماس و دامنه؟ | `TODO` + «نمونه» + لینک غیرفعال | فقط `content.json` و متادیتا |
| 2 | نمونه‌کار و تصاویر واقعی؟ | ۶ کارت با برچسب «نمونه» | جایگزینی داده‌ها بدون تغییر کد |
| 3 | نمایش بازه قیمت؟ | «مشاوره رایگان» + «قیمت بر اساس مشخصات» | بخش قیمت `content.json` |
| 4 | ایمیل خودکار درخواست‌ها؟ | خارج از v1؛ DB + خروجی JSON/CSV | افزودن SMTP در فاز بعد |
| 5 | عکس شخصی و `resume.pdf`؟ | مونوگرام «مپ» + دکمه رزومه مخفی | افزودن فایل به `assets/` |
| 6 | نسخه انگلیسی؟ | خارج از v1 | فاز `i18n` بعدی |

## ۹. زمان‌بندی نسبی (بدون تخمین جعلی)

| مایلستون | وزن | وابسته به |
|---|---|---|
| M0 اسکلت | ۱ | — |
| M1 lib | ۲ | M0 |
| M2 db | ۳ | M1 |
| M3 service | ۳ | M2 |
| M4 HTTP/API | ۴ | M3 |
| M5 ساختار/محتوا | ۴ | M4 |
| M6 ظاهر/رفتار | ۵ | M5 |
| M7 SEO/a11y | ۲ | M6 |
| M8 تست | ۴ | M4، M7 |
| M9 بازبینی/اصلاح | ۳ | M8 |
| M10 بسته‌بندی | ۲ | M9 |
| M11 فروش/تحویل | ۲ | M10 |

`feasibility.md` §5 تخمین ~۶ روز کاری برای MVP انسانی داده است [برآورد]. این برنامه وزن نسبی را جایگزین عدد قطعی می‌کند تا ادعای زمان جعلی نشود.

## ۱۰. معیار خروج این مرحله

- [x] ترتیب اجرا و وابستگی مایلستون‌ها مشخص شد.
- [x] هر مایلستون وظایف شماره‌دار (`T-01`..`T-44`) با مالک، وابستگی و خروجی دارد.
- [x] هر مایلستون دروازه کیفیت (`G0`..`G11`) با دستور و انتظار قابل بازرسی دارد.
- [x] ماتریس ردیابی `FR`/`NFR` → وظیفه → شاهد نوشته شد.
- [x] سیاست محتوا/جای‌نگهدار و ریسک‌ها مستند شد.
- [x] اقلام موردنیاز دروازه‌های بعدی (`test-results.json`، `SHA256SUMS`، `delivery-manifest.json`، `review.md`، `fixes.md`، `sales.md`) در وظایف صریح شده‌اند.
- [ ] تأیید مهدی پورس برای پیش‌فرض‌های §۸ (پیش از انتشار واقعی؛ توسعه می‌تواند با مقادیر نمونه ادامه یابد).
- [x] بازبینی این دور: تست‌ها دوباره اجرا و سبز شدند؛ ۹ لنگر صفحه اصلی و RTL تأیید شدند (شاهدها در §۰.۱).
- [ ] انتشار واقعی روی دامنه + تکمیل محتوای واقعی (اطلاعات تماس، نمونه‌کار، نظرات): `BLOCKED` تا تأیید مهدی پورس.

**وضعیت تحویل:** همه مایلستون‌ها `M0`–`M10` پیش‌تر اجرا شده‌اند و بسته تحویل (`delivery/mehdi-pours-site-v1.0.0.tar.gz`) ساخته شده است؛ انتشار واقعی (`M11`) `BLOCKED` است. مرجع قرارداد: `product-spec.md`؛ مرجع ساختار: `architecture.md`؛ برنامه دور بعد: §۱۱.

## ۱۱. برنامه دور بعد (Backlog اولویت‌دار)

مبنا: وضعیت واقعی §۰.۱ و ورودی‌های باز §۸. این بخش یک **برنامه پیشنهادی** است، نه ادعای انجام؛ هر آیتم فقط بعد از تأیید مهدی پورس و با شاهد قابل اجرا در فازهای بعد قرار می‌گیرد.

### ۱۱.۱ اولویت `P0` (پیش‌نیاز انتشار واقعی و اعتماد)

| ID | آیتم | چرا | معیار پذیرش (شاهد) | مالک پیشنهادی |
|---|---|---|---|---|
| `B-01` | تکمیل اطلاعات تماس واقعی (تلفن/واتس‌اپ، ایمیل، تلگرام، GitHub، LinkedIn) و دامنه | ۶ مورد `TODO` در `public/content.json` | `grep -c TODO public/content.json` → ۰؛ لینک‌ها واقعی و فعال | مهدی پورس + `web_dev` |
| `B-02` | محتوای واقعی نمونه‌کار و نظرات (یا تأیید صریح برچسب «نمونه») | گالری و نظرات فعلی جای‌نگهدارند | داده واقعی در `content.json`؛ برچسب «نمونه» حذف یا صریحاً تأیید شود | مهدی پورس |
| `B-03` | انتشار روی دامنه و میزبان با HTTPS | `PLAN-D10` — `BLOCKED` | دامنه عمومی با HTTPS و پاسخ `200`؛ شاهد: خروجی `curl -I` | `devops` + مهدی پورس |
| `B-04` | اجرای Lighthouse یا شاهد جایگزین رسمی | `NFR-01` = `NOT TESTED` | گزارش Lighthouse ≥ ۹۰ برای چهار دسته، یا ثبت رسمی `NOT TESTED` با معیارهای میانی | `test_engineer` |
| `B-05` | تأیید فرم، بازه‌های بودجه، زمان‌بندی و کپی نهایی | سؤالات باز §۸ | تأیید مکتوب؛ حذف برچسب‌های `[نیاز به تأیید مهدی]` از `product-spec.md` | مهدی پورس |

### ۱۱.۲ اولویت `P1` (رشد و جذب مشتری)

| ID | آیتم | معیار پذیرش |
|---|---|---|
| `B-06` | نسخه انگلیسی کامل (`i18n`) | سوییچ زبان؛ همه بخش‌ها ترجمه؛ `hreflang` |
| `B-07` | بلاگ/مقالات برای SEO | حداقل ۲ مقاله واقعی؛ `sitemap`؛ متادیتا |
| `B-08` | گالری ویدئو/دموی بازی | حداقل ۱ ویدئوی واقعی با اجازه انتشار |
| `B-09` | ارسال ایمیل خودکار برای هر lead | ایمیل در صندوق مهدی؛ بدون کلید در کد |
| `B-10` | پنل مدیریت ساده درخواست‌ها | ورود امن با توکن؛ لیست و خروجی درخواست‌ها |

### ۱۱.۳ اولویت `P2` (اختیاری/آتی)

| ID | آیتم | معیار پذیرش |
|---|---|---|
| `B-11` | رزرو جلسه (اتصال تقویم) | رزرو واقعی بدون تداخل |
| `B-12` | نمایش بازه قیمت تأییدشده | بازه‌های تأییدشده در `content.json` |
| `B-13` | دانلود رزومه (`FR-17`) | `resume.pdf` واقعی و لینک فعال |
| `B-14` | فونت فارسی محلی و صیقل بصری | `Vazirmatn.woff2` محلی + `font-display: swap` |

### ۱۱.۴ ترتیب پیشنهادی دور بعد

`B-01`، `B-02` و `B-05` (ورودی‌های مهدی) → `B-04` (تست عملکرد) → `B-03` (انتشار) → سپس `B-06` تا `B-10`.
