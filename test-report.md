# گزارش تست (Test Report) — سایت معرفی شخصی مهدی پورس

> نقش: `test_engineer` | مرحله: `testing` (اجرای مجدد در همین دور) | تاریخ: 2026-12-10
> پروژه: `item-1b4eb6` | مالک محصول: مهدی پورس
> ورودی‌ها: `product-spec.md` (§13 معیارهای پذیرش)، `architecture.md` (§13 استراتژی تست)، `plan.md` (M8 و دروازه `G8`)
> شواهد ماشین‌خوان: `company-output/evidence/G8/test-results.json`

## ۰. کار انجام‌شده در این دور

پروژه در دورهای قبل پیاده‌سازی و تست شده بود؛ در این دور تست‌ها **از نو اجرا شدند** و سه شکاف واقعی نسبت به معیارهای پذیرش `product-spec.md` §13 پوشش داده شد:

| شکاف | قبلاً | اکنون (تست تقویت‌شده) |
|---|---|---|
| «بدون خطای کنسول در بارگذاری اولیه» (§13.2) | سنجیده نمی‌شد | E2E رخدادهای `Runtime.consoleAPICalled` و `Runtime.exceptionThrown` را ضبط و بررسی می‌کند |
| «پیام موفقیت فقط بعد از ۲۰۱» (§13.2) | فقط متن پیام بررسی می‌شد | E2E کد واقعی پاسخ `/api/leads` را ثبت و `201` بودن آن را assert می‌کند |
| `title`/`meta description`/`OG`/`JSON-LD` (§13.2) و نبود راز در کد کلاینت | بررسی ساختاری ناقص | تست یکپارچگی این موارد را assert می‌کند + تست اسکن `public/` برای `ADMIN_TOKEN`/`Bearer`/`api_key` |

هیچ تستی حذف یا سست نشد؛ فقط پوشش اضافه شد.

## ۱. خلاصه نتیجه (با شاهد)

| مجموعه | دستور | تعداد | نتیجه | شاهد |
|---|---|---|---|---|
| واحد + یکپارچگی | `node --test test/unit test/integration` | ۴۶ تست | **۴۶ pass / ۰ fail** | `company-output/evidence/G8/unit-integration.log` |
| E2E مرورگر واقعی | `node test/e2e/smoke.mjs` | ۹ بررسی | **۹ pass / ۰ fail** | `company-output/evidence/G8/e2e.log` |
| **جمع** | — | **۵۵ بررسی** | **۵۵ pass / ۰ fail** | `company-output/evidence/G8/test-results.json` |
| Lighthouse | `command -v lighthouse` | — | **NOT TESTED** (ابزار نصب نیست) | در `test-results.json` با دلیل ثبت شد |

محیط اجرا: Node.js `v26.14.0`، Chromium headless (نصب‌شده در Termux)، Android/Termux. هیچ وابستگی خارجی نصب نشده است (`dependencies: 0`).

## ۲. آنچه واقعاً تست شد

### ۲.۱ تست واحد (`node:test`)

- **lib**: `loadConfig` (پیش‌فرض‌های امن، خواندن env، رد پورت نامعتبر)، یکتایی `requestId`، فیلدهای `AppError`، پایداری و تغییرپذیری با salt در `hashIp` و اینکه IP خام برنمی‌گردد.
- **validators**: مرزهای نام (۲–۶۰ و کاراکترهای `<`/`>`)، الگوهای موبایل/ایمیل/تلگرام برای راه تماس، فهرست مجاز نوع پروژه، مرزهای توضیح (۱۰–۲۰۰۰)، بودجه/زمان، الزام `privacy`، و برگشت همه خطاها با هم.
- **rate-limiter**: پنجره لغزان تا سقف، رد با `retryAfter`، استقلال کلیدها، پاک‌شدن با `reset`.
- **content-loader**: فایل معتبر، JSON خراب، بخش ضروری جاافتاده، نوع نادرست بخش، فایل ناموجود.
- **db**: `migrate` نسخه ۱ و idempotent، رد مقدار نامعتبر `project_type` توسط `CHECK`، عملیات `create/list/count` و صفحه‌بندی، شمارش/پاک‌سازی `rate_events`.

### ۲.۲ تست یکپارچگی (HTTP واقعی روی پورت 0 + DB موقت)

- صفحه اصلی (`dir="rtl"`، `#services`، `#contact`، هدرهای امنیتی)، `/privacy`، `manifest`، ۴۰۴ HTML و ۴۰۴ JSON برای `/api/*`.
- **SEO پایه (FR-15)**: وجود `title`، `meta description`، `og:title`، `og:description` و JSON-LD قابل تجزیه با `@type: ProfessionalService` و `name: مهدی پورس`.
- `POST /api/leads` معتبر → `201` و ثبت واقعی رکورد در DB و خواندن آن از `GET /api/leads` (JSON و CSV).
- بدون `privacy` → `400` با خطای همان فیلد و بدون رکورد.
- honeypot پر → پاسخ ظاهری `201` ولی **بدون رکورد**؛ فرم سریع‌تر از ۱.۵ ثانیه → بدون رکورد.
- بدنه: `Content-Type` غلط → `415`، بدنه > ۱۶KiB → `413`، JSON خراب → `400`.
- مدیریت: بدون توکن/توکن اشتباه → `401`؛ بدون `ADMIN_TOKEN` → `404`.
- محدودیت نرخ: درخواست سوم با `RATE_MAX=2` → `429` + `Retry-After`؛ سقف سراسری `RATE_GLOBAL_MAX=2` → `429`.
- `Origin` نامطابق در POST → `403` و Origin مجاز → `201`.
- path traversal (`..%2f`) → `404`.
- `/api/health` → `200`، متد غیرمجاز → `405` + `Allow`؛ `HEAD` با `Content-Length` درست.
- ETag/Last-Modified فایل استاتیک و پاسخ `304`.
- **اسکن امنیتی کد کلاینت**: هیچ‌کدام از الگوهای `ADMIN_TOKEN`، `IP_HASH_SALT`، `Bearer <token>` یا `api_key` در فایل‌های `public/` نیست.

### ۲.۳ تست E2E (Chromium headless با CDP، سرور و DB واقعی)

| بررسی | نتیجه |
|---|---|
| رندر محتوای صفحه اصلی (۵ خدمت، ۶ نمونه‌کار، ۶ FAQ، ۵ مهارت، ۵ مرحله، یک `h1`، `dir=rtl`) | PASS |
| **بدون خطای کنسول در بارگذاری اولیه** (console error + exception) | PASS |
| تغییر تم و ذخیره در `localStorage` | PASS |
| ماندن تم پس از بارگذاری مجدد | PASS |
| فیلتر نمونه‌کار (بازی = ۱، همه = ۶) | PASS |
| فرم خالی ارسال نمی‌شود و خطای هر فیلد نمایش داده می‌شود | PASS |
| ارسال واقعی فرم → **پاسخ ۲۰۱ ثبت‌شده**، پیام موفقیت، و ثبت یک رکورد در DB | PASS |
| منوی موبایل (۳۷۵px) باز می‌شود و با `Esc` بسته می‌شود | PASS |
| بدون اسکرول افقی در عرض‌های ۳۲۰/۷۶۸/۱۴۴۰ (`scrollWidth <= clientWidth`) | PASS |

## ۳. بازرسی چشمی واکنش‌گرایی (اسکرین‌شات‌های تازه همین دور)

اسکرین‌شات‌های صفحه اصلی در سه عرض گرفته و واقعاً بررسی شدند؛ چیدمان RTL در هر سه درست بازآرایی می‌شود (۳۲۰: تک‌ستونه با منوی همبرگری، ۷۶۸: شبکه دوستونه خدمات، ۱۴۴۰: سه‌ستونه با ناوبری افقی) و هیچ عنصری از عرض صفحه بیرون نمی‌زند:

- `company-output/evidence/G8/home-320.png`
- `company-output/evidence/G8/home-768.png`
- `company-output/evidence/G8/home-1440.png`

علاوه بر آن، E2E به‌صورت خودکار در هر سه عرض `scrollWidth <= clientWidth` را اندازه می‌گیرد و سرریز افقی را رد می‌کند (PASS).

## ۴. وضعیت هر الزام کلیدی

| الزام | چگونه سنجیده شد | وضعیت |
|---|---|---|
| `FR-05`/`FR-06` فرم و وضعیت واقعی ارسال | تست واحد + یکپارچگی + E2E (ارسال واقعی، assert 201) | PASS |
| `FR-07` ثبت در SQLite | تست یکپارچگی + E2E (خواندن از API مدیریت) | PASS |
| `FR-08` تم با `localStorage` | E2E (تغییر + رفرش) | PASS |
| `FR-10` محتوای `content.json` | تست واحد `content-loader` + E2E (تعداد کارت‌ها) | PASS |
| `FR-13` honeypot + rate-limit | تست یکپارچگی (۲ سناریو + سقف سراسری) | PASS |
| `FR-15` SEO پایه و JSON-LD | تست یکپارچگی (title/description/OG/JSON-LD) | PASS |
| `NFR-01` Lighthouse ≥ ۹۰ | ابزار موجود نیست | **NOT TESTED** |
| `NFR-02` بدون اسکرول افقی ۳۲۰–۱۴۴۰ | بررسی خودکار E2E + اسکرین‌شات هر سه عرض | PASS |
| `NFR-03` دسترسی‌پذیری | بررسی ساختاری HTML + E2E منو/فرم | PARTIAL (ابزار خودکار a11y نیست) |
| `NFR-04` امنیت | تست یکپارچگی (XSS/مسیر/نرخ/هدر/اسکن راز) + بازبینی کد | PASS |
| `NFR-06` بدون وابستگی | `package.json` بدون dependencies و `npm ls` خالی | PASS |
| `NFR-07` سازگاری مرورگرها | فقط Chromium در محیط موجود است | **NOT TESTED** (بقیه مرورگرها) |
| `NFR-09` پایداری API | تست واحد بدترین حالت‌ها + یکپارچگی | PASS |

## ۵. موارد ثبت‌نشده یا مسدود (بدون ادعای موفقیت)

| مورد | وضعیت | دلیل |
|---|---|---|
| Lighthouse (چهار دسته موبایل) | NOT TESTED | در این محیط نصب نیست؛ در `test-results.json` با دلیل ثبت شد. |
| Firefox / Safari / دستگاه واقعی | NOT TESTED | فقط Chromium headless در دسترس است. |
| ابزار خودکار دسترسی‌پذیری (axe) | NOT TESTED | در دسترس نیست؛ بررسی ساختاری انجام شده. |
| `FR-17` دانلود رزومه | BLOCKED | فایل `resume.pdf` توسط مهدی پورس تأمین نشده است. |
| اطلاعات تماس و دامنه واقعی | BLOCKED | مقادیر `TODO` تا تأیید مالک؛ لینک‌ها عمداً غیرفعال‌اند. |
| فونت `Vazirmatn` محلی | NOT TESTED | فایل فونت موجود نیست؛ زنجیره fallback سیستم استفاده می‌شود. |
| ارسال ایمیل خودکار | خارج از دامنه v1 | طبق `product-spec.md` §12. |
| نسخه انگلیسی (`i18n`) | Won't (این نسخه) | طبق `product-spec.md` §12. |

> توجه: این‌ها شکست تست نیستند؛ محدودیت محیط یا ورودی‌های تأییدنشده هستند و هیچ‌کدام PASS ادعا نشده‌اند.

## ۶. نحوه بازتولید

```bash
npm test            # تست واحد + یکپارچگی (۴۶ تست)
npm run test:e2e    # E2E با Chromium headless (۹ بررسی)
node scripts/export-leads.mjs --format json   # خروجی درخواست‌ها (FR-14)
```

## ۷. نتیجه دروازه `G8`

معیارهای `plan.md` برای `G8`: صفر failure، اجرای E2E، و ثبت `NOT TESTED` برای Lighthouse با دلیل.

- [x] `node --test test/unit test/integration` → ۴۶/۴۶ (۰ failure)
- [x] `node test/e2e/smoke.mjs` → ۹/۹ (۰ failure)
- [x] Lighthouse → `NOT TESTED` با دلیل در `test-results.json`
- [x] شکاف‌های پوشش معیارهای پذیرش در همین دور بسته شدند
- [x] هیچ ادعای PASS بدون لاگ/شاهد ثبت نشده است

**حکم دروازه: PASS** برای تست‌های اجراشده، با ثبت صادقانه `NOT TESTED`ها.

## ۸. فهرست شواهد

- `company-output/evidence/G8/test-results.json` — خلاصه ماشین‌خوان (`totalChecks: 55`، `totalFailures: 0` + `notTested`)
- `company-output/evidence/G8/unit-integration.log` — خروجی کامل تست واحد/یکپارچگی این دور
- `company-output/evidence/G8/e2e.log` — خروجی E2E این دور
- `company-output/evidence/G8/home-320.png`، `home-768.png`، `home-1440.png` — اسکرین‌شات واکنش‌گرایی
