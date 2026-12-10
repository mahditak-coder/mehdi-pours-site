# اصلاحات (Fixes) — سایت معرفی شخصی مهدی پورس

> نقش: `architect` · مرحله: `fixes` · تاریخ: ۲۰۲۶-۱۲-۱۰
> پروژه: `item-1b4eb6`
> ورودی‌ها: `review.md` (یافته‌های `REV-01` تا `REV-11`)، `test-output.log`، `test-results.json`
> دامنه: رفع واقعی یافته‌های بازبینی در کد محصول + تست مجدد کامل.

## ۰. وضعیت شواهد پس از اصلاح

| بررسی | نتیجه | شاهد |
|---|---|---|
| تست واحد + یکپارچگی | **PASS** — ۴۵ تست، ۴۵ pass، ۰ fail | `test-results.json`، `test-output.log` |
| E2E مرورگر واقعی (Chromium + CDP) | **PASS** — ۸/۸ | `company-output/evidence/G8/e2e.log` |
| پاک‌سازی نگه‌داری داده | **PASS** — dry-run: ۱، حذف واقعی: ۱، باقی‌مانده: ۱ | اجرای `scripts/purge-leads.mjs` روی DB موقت |
| تصاویر PNG اشتراک‌گذاری/آیکون | **PASS** — ابعاد واقعی بررسی شد | `og-image.png` ۱۲۰۰×۶۳۰، `icon-192` ۱۹۲×۱۹۲، `icon-512` ۵۱۲×۵۱۲، `favicon-32` ۳۲×۳۲، `apple-touch-icon` ۱۸۰×۱۸۰ |

نکته: در شروع این مرحله هیچ تست ناموفقی وجود نداشت (`test-output.log` قبلی: ۳۹/۳۹ PASS)؛ اصلاحات بر پایه یافته‌های بازبینی مستقل (`review.md`) انجام شد، نه ادعای خطای تست.

## ۱. جدول یافته‌ها

| ID | شدت | وضعیت | خلاصه اصلاح |
|---|---|---|---|
| `REV-01` | low | **FIXED** | بازتولید شواهد تست با کد فعلی (۴۵ تست، E2E ۸/۸) |
| `REV-02` | high | **FIXED** | سیاست نگه‌داری ۱۲ ماهه واقعاً پیاده شد: پاک‌سازی در شروع + اسکریپت `purge-leads` |
| `REV-03` | medium | **FIXED** | اعتبارسنجی `limit`/`offset`؛ دیگر `500` نمی‌دهد |
| `REV-04` | high | **FIXED** | `og-image.png` واقعی ۱۲۰۰×۶۳۰ + آیکون‌های PNG |
| `REV-05` | medium | **FIXED** | `formStartAt` آینده/متنی رد می‌شود |
| `REV-06` | blocked | **BLOCKED** | نیاز به اطلاعات واقعی مالک (تماس، نمونه‌کار، رزومه) |
| `REV-07` | blocked | **BLOCKED** | نیاز به تصمیم دامنه/میزبان؛ `canonical` و `og:url` مطلق بعد از آن |
| `REV-08` | low | **FIXED** | حذف شناسه تکراری `contact` |
| `REV-09` | low | **FIXED** | سقف سراسری نرخ واقعاً اعمال می‌شود |
| `REV-10` | low | **FIXED** | `ETag`/`Last-Modified` و پاسخ `304` |
| `REV-11` | low | **FIXED** | `Content-Length` در پاسخ‌های API |

## ۲. جزئیات هر اصلاح

### `REV-01` · شواهد تست
- `test-results.json` ریشه با اجرای واقعی جدید بازتولید شد (۴۵ تست، ۰ fail).
- `company-output/evidence/G8/test-results.json`، `unit-integration.log` و `e2e.log` هم با همان اجراها به‌روز شدند تا دو منبع متناقض نمانند.
- اسکرین‌شات‌های `G8/home-*.png` بازتولید نشدند چون اصلاحات این مرحله ظاهر صفحه را تغییر نداده‌اند (فقط id ورودی فرم و متادیتا).
- **شاهد:** `test-results.json` (`ranAt` جدید)، `company-output/evidence/G8/e2e.log` با `8/8 passed`.

### `REV-02` · نگه‌داری داده و حریم خصوصی
- `src/lib/config.mjs`: `LEADS_RETENTION_DAYS` (پیش‌فرض ۳۶۵، مقدار `0` = غیرفعال).
- `src/db/leads-repo.mjs`: `countOlderThan(days)` و `deleteOlderThan(days)` با prepared statement و `datetime('now', '-N days')`.
- `src/app.mjs`: در هر شروع سرور، درخواست‌های قدیمی‌تر از دوره نگه‌داری حذف می‌شوند (لاگ `leads_purged`).
- `scripts/purge-leads.mjs` (جدید): `--older-than-days N`، `--db PATH`، `--dry-run`، `--help`؛ رخدادهای نرخ قدیمی را هم پاک می‌کند. `npm run purge:leads`.
- تست واحد `leadsRepo نگه‌داری` اضافه شد (رکورد ۴۰۰ روزه حذف، رکورد جدید می‌ماند، مقدار نامعتبر چیزی حذف نمی‌کند).
- **شاهد:** اجرای واقعی روی DB موقت: `dry-run: 1 ... حذف می‌شد` → `1 ... حذف شد` → `remaining leads: 1`.
- متن حریم خصوصی (`public/privacy.html`) دیگر ادعای بدون پیاده‌سازی نیست.

### `REV-03` · `limit`/`offset` نامعتبر
- `src/http/api-leads.mjs`: تابع `intParam` فقط عدد صحیح و در کرانه را می‌پذیرد؛ مقدار نامعتبر (اعشاری، منفی، متنی) به پیش‌فرض برمی‌گردد و `limit` به `ADMIN_MAX_LIMIT` محدود می‌شود.
- `src/service/lead-service.mjs`: متد `list` هم `NaN`/اعشاری را به پیش‌فرض امن تبدیل می‌کند (دفاع لایه دوم).
- **شاهد:** تست یکپارچگی برای `limit=2.5`، `offset=1.5`، `limit=-5`، `offset=-1`، `limit=abc`، `offset=abc` → همه `200` (قبلاً `500`).

### `REV-04` · تصویر اشتراک‌گذاری و آیکون‌ها
- `og-image.png` واقعی ۱۲۰۰×۶۳۰ از روی `og-image.svg` با Chromium تولید شد.
- `favicon-32.png`، `apple-touch-icon.png` (۱۸۰)، `icon-192.png` و `icon-512.png` تولید و به `manifest.webmanifest` اضافه شدند.
- `public/index.html`: `og:image` به PNG تغییر کرد + `og:image:type/width/height/alt` و `twitter:image`.
- **شاهد:** بررسی هدر PNG: `1200x630`، `192x192`، `512x512`، `32x32`، `180x180`.
- باقی‌مانده: `og:image` و `canonical` با URL مطلق هستند که به دامنه نیاز دارد (`REV-07`).

### `REV-05` · `formStartAt`
- `src/service/lead-service.mjs`: اگر فیلد ارسال شده باشد باید عدد متناهی و در گذشته باشد؛ در غیر این صورت مثل هانی‌پات بی‌صدا حذف می‌شود. مقدار کمتر از `MIN_FORM_FILL_MS` هم حذف می‌شود.
- نبودن فیلد برای کلاینت‌های غیرمرورگری هنوز مجاز است (این لایه فقط دفاع نرم است؛ هانی‌پات و rate-limit لایه‌های اصلی هستند).
- **شاهد:** تست یکپارچگی: مقدار آینده → `201` با `id: null`، مقدار متنی → `201` با `id: null`، مقدار ۵ ثانیه قبل → `201` با `id` عددی و ثبت در DB.

### `REV-08` · شناسه تکراری `contact`
- `public/index.html`: ورودی فرم به `id="contact-input"` تغییر کرد و `label for` هماهنگ شد. `form.mjs` بر اساس `name` کار می‌کند و `render.mjs` با `#contact` به بخش فرم اشاره می‌کند.
- **شاهد:** تست یکپارچگی: تعداد `id="contact"` دقیقاً ۱ و `id="contact-input"` موجود است.

### `REV-09` · سقف سراسری نرخ
- `src/lib/config.mjs`: `RATE_GLOBAL_MAX` و `RATE_GLOBAL_WINDOW_MS` (پیش‌فرض ۶۰ در ساعت).
- `src/service/lead-service.mjs`: قبل از اعتبارسنجی، `rateRepo.countAllSince` بررسی می‌شود و در عبور از سقف `429` با `Retry-After` برمی‌گردد.
- `src/app.mjs`: پیکربندی به سرویس داده می‌شود.
- **شاهد:** تست یکپارچگی با `RATE_GLOBAL_MAX=2`: دو ارسال `201`، ارسال سوم `429` با `Retry-After` مثبت.

### `REV-10` · کش فایل‌های استاتیک
- `src/http/static.mjs`: `ETag` ضعیف بر پایه اندازه + `mtime`، `Last-Modified`، و پاسخ `304` برای `If-None-Match` (بدون خواندن فایل و بدون بدنه).
- **شاهد:** تست یکپارچگی: `GET /css/style.css` → `ETag` و `Last-Modified`؛ درخواست دوم با `If-None-Match` → `304` با بدنه خالی.

### `REV-11` · `Content-Length` پاسخ‌های API
- `src/http/respond.mjs`: `sendJson`/`sendHtml`/`sendCsv`/`sendEmpty` طول واقعی UTF-8 را تنظیم می‌کنند؛ برای `HEAD` هم هدر درست است (Node بدنه را حذف می‌کند).
- **شاهد:** تست یکپارچگی: `HEAD /api/health` → `200`، `Content-Length` برابر طول واقعی بدنه `GET`، بدنه خالی.

## ۳. موارد مسدود یا تست‌نشده (صادقانه)

| مورد | وضعیت | دلیل / مسیر ادامه |
|---|---|---|
| `REV-06` اطلاعات تماس، نمونه‌کار و نظر واقعی، رزومه، عکس | **BLOCKED** | نیاز به ورودی مهدی پورس؛ در سایت با برچسب «به‌زودی»/«نمونه» نمایش داده می‌شود |
| `REV-07` دامنه، میزبان، `canonical`، `og:url` مطلق | **BLOCKED** | نیاز به تصمیم مالک درباره دامنه/میزبان و تأیید انسانی انتشار |
| Lighthouse / axe / Firefox / Safari / دستگاه واقعی | **NOT TESTED** | ابزار و مرورگر در این محیط موجود نیست؛ هیچ PASS جعلی اعلام نمی‌شود |
| فونت فارسی `Vazirmatn.woff2` | اختیاری | fallback سیستم فعال است |

## ۴. فایل‌های تغییر یافته

| فایل | نوع تغییر |
|---|---|
| `src/lib/constants.mjs` | حذف نیازی به magic number؛ نگه‌داری پیش‌فرض |
| `src/lib/config.mjs` | پارامترهای سقف سراسری و نگه‌داری |
| `src/service/lead-service.mjs` | `formStartAt`، سقف سراسری، دفاع `list` |
| `src/db/leads-repo.mjs` | `countOlderThan` / `deleteOlderThan` |
| `src/app.mjs` | پاک‌سازی شروع + سیم‌کشی سقف سراسری |
| `src/http/api-leads.mjs` | اعتبارسنجی عددی `limit`/`offset` |
| `src/http/respond.mjs` | `Content-Length` دقیق |
| `src/http/static.mjs` | `ETag` / `Last-Modified` / `304` |
| `public/index.html` | `og:image` PNG، آیکون‌های PNG، حذف id تکراری |
| `public/manifest.webmanifest` | آیکون‌های PNG |
| `public/assets/og-image.png` و آیکون‌های PNG | جدید (تولید شده با Chromium) |
| `scripts/purge-leads.mjs` | جدید |
| `package.json` | `purge:leads` |
| `test/unit/db.test.mjs`، `test/unit/lib.test.mjs`، `test/integration/api-leads.test.mjs` | تست‌های جدید برای همه اصلاحات |
| `README.md`، `development.md` | مستندسازی پارامترها و ابزار جدید |
| `test-results.json`، `test-output.log`، `company-output/evidence/G8/*` | بازتولید شواهد |

## ۵. بازتولید

```bash
npm test            # ۴۵ تست، همه PASS
npm run test:e2e    # ۸/۸ با Chromium
npm run purge:leads -- --dry-run
```
