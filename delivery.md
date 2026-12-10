# تحویل نهایی (Delivery) — سایت معرفی شخصی مهدی پورس

> نقش: `release_manager` · مرحله: `delivery` · تاریخ: ۲۰۲۶-۱۲-۱۰
> پروژه: `item-1b4eb6` · نسخه محصول: `1.0.0` · دروازه: `delivery_manifest` (`G11`)
> ورودی‌ها: `packaging.md`، `delivery-manifest.json`، `delivery/SHA256SUMS`، `README.md`، `sales.md`، `pricing.md`، `review.md`، `fixes.md`، `test-report.md`
> هدف این سند: تأیید مجدد واقعی بسته تحویل، حکم رفت/نرفت (Go/No-Go)، فهرست صادقانه موانع و مسیر ادامه برای مهدی.

## ۰. خلاصه وضعیت

| مورد | وضعیت | شاهد تازه (G11) |
|---|---|---|
| صحت هش بسته‌های تحویل | **PASS** | `sha256sum -c` → هر دو `OK` (`company-output/evidence/G11/sha256-check.log`) |
| مانیفست فایل‌به‌فایل | **PASS** | ۷۱ فایل، همه با `sha256` معتبر (`G11/manifest-check.log`) |
| سالم بودن آرشیو و سیاست محرومیت | **PASS** | ۸۷ ورودی؛ هیچ `data/`، `*.db`، `node_modules/`، `company-output/`، `dist/`، `delivery/` (`G11/tar-list.txt`) |
| تطابق آرشیو استخراج‌شده با مانیفست | **PASS** | `verified 71/71; mismatched 0; missing 0; unlisted 0` (`G11/manifest-verify.txt`) |
| تست واحد + یکپارچگی روی بسته استخراج‌شده | **PASS** | `tests 45`، `pass 45`، `fail 0` (`G11/npm-test.log`) |
| تست E2E روی بسته استخراج‌شده | **PASS** | `8/8 passed` (`G11/e2e.log`) |
| اجرای واقعی سرور از بسته و ثبت درخواست | **PASS** | `GET /` → ۲۰۰؛ `POST /api/leads` → ۲۰۱؛ رکورد در SQLite (`G11/runtime-smoke.log`) |
| دروازه `G11` (`delivery_manifest`) | **PASS** | `manifest ok 71` + وجود `README.md` و `sales.md` |
| انتشار عمومی روی دامنه و HTTPS | **BLOCKED** | دامنه/میزبان/اطلاعات تماس واقعی تأیید نشده (`REV-06`، `REV-07`) |
| Lighthouse / axe / Firefox / Safari / دستگاه واقعی | **NOT TESTED** | ابزار در این محیط موجود نیست؛ هیچ نتیجه‌ای جعل نمی‌شود |
| امضای دیجیتال بسته (`GPG`/`Sigstore`) | انجام نشده | کلید امضا در محیط نیست؛ فقط `SHA256` ارائه شده است |

**حکم تحویل:**
- **تحویل محلی/فنی: GO** — بسته `v1.0.0` سالم، هش‌شده، تست‌شده روی خود آرشیو و آماده اجراست.
- **انتشار عمومی: NO-GO** تا تأیید دامنه/میزبان، اطلاعات تماس واقعی و محتوای واقعی توسط مهدی پورس. این تصمیم با تأیید انسانی صاحب کار قابل تغییر است.

## ۱. هویت بسته تحویل (تغییرنکرده از مرحله packaging)

| فایل | بایت | `sha256` |
|---|---|---|
| `delivery/mehdi-pours-site-v1.0.0.tar.gz` | 634963 | `9f488c83397e2d5e6294646a92a6dad83925a2562d1b9606fc3362e29a390e4f` |
| `dist/mehdi-pours-site-1.0.0.tgz` (خروجی `npm pack` مرحله build) | 638604 | `09ba953490597453d0a1b7d21a3efae0ea4348a4beb46c9c1330e4f6eef20ee6` |

بسته مورد تحویل: **`delivery/mehdi-pours-site-v1.0.0.tar.gz`** (۷۱ فایل؛ کد، `public/`، تست، اسکریپت‌ها و اسناد؛ بدون `data/` و `company-output/`).

این بسته **منجمد (frozen)** است. در این مرحله چیزی داخل آرشیو تغییر نکرد؛ چون هر تغییر یک بایت، همه هش‌ها و شواهد تست را باطل می‌کرد. اسناد این مرحله (`delivery.md`) و اسناد فروش (`sales.md`، `pricing.md`) بیرون از آرشیو و به‌صورت اسناد همراه (companion documents) تحویل می‌شوند و هش آن‌ها در `delivery-manifest.json` بخش `release.companionDocuments` ثبت می‌شود.

## ۲. تأییدهای اجراشده در این مرحله (خروجی واقعی، نه ادعا)

محیط: Node.js `v26.14.0` · Termux/Android · Chromium نصب‌شده در محیط.

| # | دستور | نتیجه واقعی |
|---|---|---|
| ۱ | `cd delivery && sha256sum -c SHA256SUMS` | `mehdi-pours-site-v1.0.0.tar.gz: OK` و `../dist/mehdi-pours-site-1.0.0.tgz: OK` |
| ۲ | `node -e "..."` روی `delivery-manifest.json` | `files: 71`، `all-sha256-valid: true`، `artifacts: 2` |
| ۳ | `tar -tzf delivery/mehdi-pours-site-v1.0.0.tar.gz` | ۸۷ ورودی؛ ورودی ممنوع: `none` |
| ۴ | استخراج واقعی + مقایسه هش/اندازه هر فایل با مانیفست | `verified 71/71; mismatched 0; missing 0; unlisted 0` |
| ۵ | `npm test` داخل بسته استخراج‌شده | `tests 45` · `pass 45` · `fail 0` · `duration_ms 1775` |
| ۶ | `npm run test:e2e` داخل بسته استخراج‌شده | `8/8 passed` (شامل بدون اسکرول افقی در ۳۲۰/۷۶۸/۱۴۴۰) |
| ۷ | اجرای سرور از بسته: `PORT=3299 ... node src/server.mjs` | `GET /` → ۲۰۰ (عنوان: «مهدی پورس \| طراحی سایت، فروشگاه اینترنتی، اپلیکیشن، اتوماسیون و بازی»)؛ `GET /content.json` → ۲۰۰ |
| ۸ | `POST /api/leads` (داده معتبر) و `GET /api/leads` با `ADMIN_TOKEN` | `POST` → ۲۰۱؛ خروجی ادمین: `{"ok":true,"total":1,...}`؛ ردیف در SQLite: `1` |
| ۹ | دروازه `G11`: `test -s README.md && test -s sales.md` و بررسی مانیفست | `manifest ok 71` → **PASS** |

شواهد ۱ تا ۹ در `company-output/evidence/G11/` ذخیره شده‌اند. یک نکته صادقانه: در اولین تلاش برای `POST`، داده آزمایشی نامعتبر (`projectType: "web"`) با کد ۴۰۰ رد شد؛ این رفتار **درست** اعتبارسنجی است، نه باگ. تست موفق با `projectType: "web-design"` تکرار شد و کد ۲۰۱ گرفت.

## ۳. محتوای بسته تحویل

| بخش | تعداد | توضیح |
|---|---|---|
| `src/` | ۲۲ | سرور، HTTP، API، سرویس‌ها، دیتابیس (SQLite)، کتابخانه |
| `public/` | ۲۴ | HTML فارسی/RTL، CSS، JS، `content.json`، آیکون‌ها و تصاویر، manifest |
| `test/` | ۷ | واحد، یکپارچگی، E2E |
| `scripts/` | ۲ | `export-leads.mjs`، `purge-leads.mjs` |
| `docs/` | ۱۳ | اسناد پروژه (نیاز، بازار، رقبا، امکان‌سنجی، مشخصات، معماری، برنامه، بازبینی، اصلاحات، تست، توسعه، build، request) |
| ریشه | ۳ | `README.md`، `package.json`، `.gitignore` |

مشخصات محصول: بدون وابستگی خارجی (فقط ماژول‌های داخلی Node)، بدون مرحله build، داده‌محور از `public/content.json`، فرم واقعی با اعتبارسنجی دوطرفه، محدودیت نرخ، ذخیره در SQLite، پنل مدیریت خواندن درخواست‌ها و خروجی JSON/CSV.

## ۴. یادداشت انتشار (Release Notes) — `v1.0.0`

- **محصول:** سایت تک‌صفحه‌ای معرفی شخصی و دریافت سفارش فریلنسری برای مهدی پورس (طراحی سایت، فروشگاه، اپلیکیشن، اتوماسیون، بازی).
- **قابلیت‌ها:** ناوبری چسبان با `CTA`، پنج کارت خدمت، گالری نمونه‌کار با فیلتر، فرآیند پنج‌مرحله‌ای همکاری، فرم درخواست با اعتبارسنجی دوطرفه و پیام خطای فارسی، تم روشن/تاریک با `localStorage`، صفحه حریم خصوصی، صفحه ۴۰۴، `manifest.webmanifest` و آیکون‌ها.
- **سمت سرور:** `node:http`، `node:sqlite`، `POST /api/leads`، `GET /api/leads` (فقط با `ADMIN_TOKEN`)، محدودیت نرخ هر IP و سقف سراسری، هش IP با salt، نگهداری/حذف خودکار درخواست‌های قدیمی، هدرهای امنیتی، CORS کنترل‌شده.
- **کیفیت:** ۴۵/۴۵ تست واحد و یکپارچگی، ۸/۸ E2E، بدون وابستگی `npm`، اجرا روی Node.js `>= 24`.
- **مجوز/مالکیت:** پروژه خصوصی (`private: true`) برای مهدی پورس؛ متن مجوز نهایی توسط مالک تعیین شود.

## ۵. موانع و موارد BLOCKED / NOT TESTED (بدون ادعای موفقیت)

| مورد | وضعیت | مسئول رفع | مسیر رفع |
|---|---|---|---|
| دامنه، میزبان، HTTPS، `canonical` و `og:url` مطلق | **BLOCKED** (`REV-07`) | مهدی پورس | انتخاب دامنه/میزبان؛ ثبت در `public/content.json` و `index.html` (جای `TODO-domain`)؛ سپس انتشار و تست HTTPS |
| اطلاعات تماس واقعی: تلفن، واتس‌اپ، ایمیل، تلگرام، گیت‌هاب، لینکدین | **BLOCKED** (`REV-06`) | مهدی پورس | مقادیر real در `public/content.json` → `contact` (الان همه `TODO`) |
| نمونه‌کار واقعی با لینک دمو و نظر مشتری واقعی | **BLOCKED** | مهدی پورس | جای‌گذاری در `portfolio`/`testimonials` و حذف `isPlaceholder` |
| عکس شخصی و `resume.pdf` | **BLOCKED** | مهدی پورس | افزودن فایل‌ها و لینک در سایت |
| Lighthouse (چهار دسته)، axe، Firefox/Safari، دستگاه واقعی | **NOT TESTED** | تیم | ابزار در این محیط نیست؛ پس از انتشار روی محیط دارای ابزار اجرا شود |
| امضای دیجیتال بسته (`GPG`/`Sigstore`) | انجام نشده | release_manager | ساخت کلید امضا و افزودن فایل امضا به `delivery/` |
| قالب قرارداد/فاکتور | **NOT READY** | product_manager | تدوین و بررسی حقوقی/مالیاتی |
| فونت فارسی `Vazirmatn.woff2` | اختیاری | تیم | فایل موجود نیست؛ fallback سیستم فعال است |

> هیچ‌کدام از موارد بالا با ادعای «انجام شد» پوشانده نشده‌اند. هر تغییر محتوا یا دامنه، بسته جدید و هش/تست مجدد لازم دارد.

## ۶. دستور تحویل و اجرا (Handover)

```bash
# ۱) تأیید هش‌ها
cd delivery && sha256sum -c SHA256SUMS && cd ..

# ۲) تأیید مانیفست
node -e "const m=require('./delivery-manifest.json'); console.log(m.files.length, m.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256)))"

# ۳) استخراج و اجرا
mkdir -p /data/data/com.termux/files/usr/tmp/opencode/handover
tar -xzf delivery/mehdi-pours-site-v1.0.0.tar.gz -C /data/data/com.termux/files/usr/tmp/opencode/handover
cd /data/data/com.termux/files/usr/tmp/opencode/handover/mehdi-pours-site-1.0.0
npm test && npm run test:e2e
ADMIN_TOKEN=یک-توکن-تصادفی npm start   # http://127.0.0.1:3000
```

- ویرایش محتوا: `public/content.json` (متن، خدمات، نمونه‌کار، تماس).
- پشتیبان‌گیری: فایل SQLite مسیر `DB_PATH` (پیش‌فرض `./data/leads.db`) و `public/content.json`.
- استقرار: هر میزبان Node.js `>= 24`؛ `HOST=0.0.0.0`، `PORT`، `IP_HASH_SALT` ثابت، `ADMIN_TOKEN` قوی، و HTTPS در جلوی سرور (reverse proxy).
- مدیریت درخواست‌ها: `GET /api/leads` با هدر `Authorization: Bearer <ADMIN_TOKEN>` یا `npm run export:leads -- --format csv --out leads.csv`.

## ۷. مسیر ادامه (نسخه بعدی)

1. مهدی مقادیر `TODO` را در `public/content.json` پر کند (تماس، نمونه‌کار واقعی، نظر، عکس، رزومه).
2. دامنه/میزبان انتخاب و `TODO-domain` جای‌گذاری شود.
3. بسته `v1.1.0` دوباره ساخته شود: `npm test` + `npm run test:e2e` → آرشیو جدید → `SHA256SUMS` و `delivery-manifest.json` جدید → این سند (`delivery.md`) به‌روز شود.
4. پس از انتشار: Lighthouse/axe/Firefox و HTTPS واقعی تست شوند.
5. اسناد فروش (`sales.md`، `pricing.md`) پس از تأیید قیمت‌ها به بسته نسخه بعد اضافه شوند.

## ۸. فهرست شواهد

| شاهد | مسیر |
|---|---|
| بررسی هش | `company-output/evidence/G11/sha256-check.log` |
| بررسی مانیفست | `company-output/evidence/G11/manifest-check.log`، `G11/manifest-verify.txt` |
| لیست آرشیو | `company-output/evidence/G11/tar-list.txt` |
| تست واحد/یکپارچگی | `company-output/evidence/G11/npm-test.log` |
| تست E2E | `company-output/evidence/G11/e2e.log` |
| اجرای واقعی سرور | `company-output/evidence/G11/runtime-smoke.log` |
| نتیجه ماشین‌خوان مرحله | `company-output/evidence/G11/delivery-results.json` |
| مانیفست تحویل | `delivery-manifest.json` (بخش `release`) |
