# توسعه (Development) — سایت معرفی شخصی مهدی پورس

> نقش: `architect` | مرحله: `development` | تاریخ: 2026-12-10 (بازبینی: اجرای مجدد مرحله)
> پروژه: `item-1b4eb6` (سایت شخصی / فریلنسری)
> ورودی‌ها: `request.md`، `needs.md`، `market-research.md`، `competitors.md`، `feasibility.md`، `product-spec.md`، `architecture.md`، `plan.md`
> دامنه سند: آنچه واقعاً ساخته و اجرا شد، دروازه‌های اجراشده، شواهد، و آنچه هنوز باز است.

## ۰. وضعیت شواهد

> **بازبینی این دور (2026-12-10):** پروژه پیش‌تر پیاده و تحویل شده است؛ این دور اجرای مجدد مرحله `development` روی همان درخواست بدون تغییر است. کد موجود بازرسی و تست‌ها دوباره اجرا شدند؛ خروجی کامل در §۰.۱.

| مورد | وضعیت | شاهد |
|---|---|---|
| کد محصول (`src/`، `public/`) | IMPLEMENTED | ۲۲ فایل `src` (~۱٬۰۹۵ خط)، ۱۰ فایل JS کلاینت (~۶۵۶ خط)، ۲ فایل CSS (~۱٬۶۹۹ خط) |
| تست واحد + یکپارچگی | PASS | `npm test` → ۴۵ تست، ۴۵ pass، ۰ fail (در همین دور دوباره اجرا شد؛ `company-output/evidence/G8/rerun-npm-test.log`) |
| E2E مرورگر واقعی (Chromium + CDP) | PASS | `node test/e2e/smoke.mjs` → ۸/۸ بررسی (در همین دور دوباره اجرا شد؛ `company-output/evidence/G6/rerun-e2e.log`) |
| Lighthouse | NOT TESTED | ابزار در محیط نصب نیست (`command -v lighthouse` خالی) |
| Firefox/Safari/اسکرین‌ریدر | NOT TESTED | فقط Chromium در این محیط موجود است |
| اطلاعات تماس، دامنه، نمونه‌کار/نظر واقعی، رزومه | BLOCKED | نیاز به مهدی پورس؛ در سایت `TODO` + برچسب «نمونه»/«به‌زودی» |
| انتشار روی دامنه | BLOCKED | نیاز به دامنه/میزبان و تأیید انسانی |
| دروازه‌های `G0`..`G7` | PASS | `company-output/evidence/G0`..`G7` |

این سند ادعای تست محصول نهایی در همه مرورگرها را نمی‌کند؛ هر ردیف فقط همان چیزی است که در ستون شاهد آمده.

### ۰.۱ بازبینی این دور (2026-12-10)

| بررسی | نتیجه | شاهد |
|---|---|---|
| Node.js / npm | VERIFIED — `v26.14.0` / `12.2.3` | `node --version`، `npm --version` |
| وابستگی‌ها | صفر — `dependencies` و `devDependencies` خالی؛ نسخه `1.0.0` | `package.json` |
| تست واحد + یکپارچگی | **۴۵ pass / ۰ fail** | `company-output/evidence/G8/rerun-npm-test.log` (اجرای واقعی همین دور) |
| E2E مرورگر (Chromium headless + CDP) | **۸/۸ pass** | `company-output/evidence/G6/rerun-e2e.log` |
| راه‌اندازی سرور واقعی | `GET /` → `200`، `GET /privacy` → `200`، مسیر ناموجود → `404`، `/api/health` → `{"ok":true,"db":"ok"}` | اجرای `node src/server.mjs` روی پورت موقت `3917` + `curl`؛ خاموشی تمیز با `SIGTERM` |
| ۹ لنگر بخش‌های صفحه اصلی | هر ۹ لنگر موجود (`#home` … `#contact`) | `grep -o 'id="..."' public/index.html` |
| RTL | `dir="rtl"` روی HTML (۱ مورد) | `grep -c 'dir="rtl"' public/index.html` |
| `innerHTML` در کد اجرایی | صفر (فقط یک اشاره در کامنت `public/js/icons.mjs`) | `grep -rn innerHTML public/js src` |
| راز در کد/کلاینت | پیدا نشد | `grep -rn "TODO_SECRET\|api[_-]key\|password" src public` |
| محتوای واقعی (تماس/نمونه‌کار) | همچنان از سمت مهدی پورس لازم است — ۶ مورد `TODO` | `grep -c TODO public/content.json` |
| Lighthouse | **NOT TESTED** — ابزار در این محیط وجود ندارد | `command -v lighthouse` خالی بود |

> صداقت: «کد موجود است و تست‌ها سبزند» یعنی پیاده‌سازی با الزامات این مرحله سازگار است؛ اما این معادل تأیید محتوای واقعی توسط مالک محصول یا PASS برای Lighthouse نیست.

## ۱. چه چیزی ساخته شد

یک سایت فارسی RTL تک‌صفحه‌ای با ۹ بخش، فرم درخواست متصل به API و SQLite، صفحات `/privacy` و `404`، و بدون هیچ وابستگی runtime خارجی.

| لایه | فایل‌ها | کار |
|---|---|---|
| `lib` | `config`، `constants`، `errors`، `ids`، `ip`، `logger` | پیکربندی env، ثابت‌ها، `AppError`، هش IP با HMAC، لاگ JSON بدون داده حساس |
| `db` | `connection`، `schema`، `leads-repo`، `rate-repo` | SQLite با WAL و `busy_timeout`، مهاجرت با `user_version`، prepared statementها |
| `service` | `validators`، `rate-limiter`�� `content-loader`، `lead-service` | اعتبارسنجی/نرمال‌سازی، پنجره لغزان، اعتبارسنجی محتوا، خط لوله ثبت درخواست |
| `http` | `router`، `static`، `body`، `context`، `respond`، `api-leads` | روتر ۴۰۴/۴۰۵، سرو استاتیک ضد path traversal، خواندن JSON با سقف ۱۶ KiB، هدرهای امنیتی، API |
| اجرا | `app.mjs`، `server.mjs` | `createApp → {handler, close}`، signalها، خاموشی تمیز |
| فرانت‌اند | `index.html`، `privacy.html`، `404.html`، `content.json`، `tokens.css`، `style.css`، `js/*` | ۹ بخش، تم روشن/تیره، منوی موبایل، فیلتر نمونه‌کار، فرم با اعتبارسنجی دوطرفه، انیمیشن با احترام به `prefers-reduced-motion` |
| دارایی‌ها | `favicon.svg`، `og-image.svg`، `manifest.webmanifest` | هویت بصری سبک |
| ابزار | `scripts/export-leads.mjs`، `scripts/purge-leads.mjs` | خروجی JSON/CSV و پاک‌سازی نگه‌داری داده |
| تست | `test/unit/*`، `test/integration/api-leads.test.mjs`، `test/e2e/smoke.mjs` | ۴۱ تست/بررسی ماشین‌خوان در مجموع |

## ۲. تصمیم‌های توسعه (افزوده بر ADRهای `architecture.md`)

| ID | تصمیم | دلیل | پیامد |
|---|---|---|---|
| `D-DEV-01` | اسکریپت اولیه تم به‌صورت فایل خارجی `public/js/theme-init.js` (کلاسیک، قبل از CSS) | CSP سرور `script-src 'self'` است و اسکریپت inline را بلاک می‌کند؛ معماری §10.5 اسکریپت inline را پیشنهاد داده بود | بدون پرش رنگ، سازگار با CSP، بدون نیاز به `unsafe-inline` |
| `D-DEV-02` | آیکون‌های SVG با `document.createElementNS` ساخته می‌شوند، نه `innerHTML` | رعایت SEC-01 و دروازه `G6` | صفر مورد `innerHTML` در کد اجرایی (فقط یک اشاره در کامنت) |
| `D-DEV-03` | E2E با Chromium headless و پروتکل CDP (بدون وابستگی) | `--dump-dom` فقط DOM اولیه را می‌دهد و رفتار (تم، فیلتر، فرم، منو) را نمی‌سنجد؛ WebSocket در Node موجود است [VERIFIED] | ۸ بررسی واقعی مرورگری، از جمله ثبت واقعی درخواست در DB |
| `D-DEV-04` | بدنه بیش از حد بزرگ: اتصال بسته نمی‌شود؛ بدنه دور ریخته و پاسخ `413` ارسال می‌شود | `req.destroy()` باعث reset اتصال و از دست رفتن پاسخ می‌شد [مشاهده در تست] | کلاینت پاسخ تمیز `413` می‌گیرد |
| `D-DEV-05` | `GET /api/leads` بدون هدر توکن `401` می‌دهد؛ فقط وقتی `ADMIN_TOKEN` تنظیم نشده باشد `404` | رفتار استاندارد HTTP و هم‌راستا با D-08 | تست یکپارچگی همین را تأیید می‌کند |
| `D-DEV-06` | اطلاعات تماس واقعی در HTML به‌صورت تودرتوی غیرفعال (`span`) هستند و فقط با مقدار واقعی در `content.json` به `<a>` تبدیل می‌شوند | PLAN-D03: بدون لینک جعلی | هیچ واتساپ/تلگرام/ایمیل جعلی فعال نیست |

## ۳. دروازه‌های اجراشده (G0..G7)

همه دستورها در همین پوشه پروژه اجرا شدند؛ خروجی کامل در `company-output/evidence/` است.

| دروازه | دستور خلاصه | نتیجه | شاهد |
|---|---|---|---|
| `G0` | بررسی بدون dependency + درخت پوشه‌ها | **PASS** — `deps:0 1.0.0` | `evidence/G0/output.txt` |
| `G1` | `node --check` روی `src/lib/*` + تست `lib` | **PASS** — ۶/۶ | `evidence/G1/output.txt` |
| `G2` | تست `db` + `PRAGMA table_info(leads)` | **PASS** — ۴/۴، `journal_mode=wal`، `user_version=1` | `evidence/G2/output.txt` |
| `G3` | تست `validators`/`rate-limiter`/`content-loader` | **PASS** — ۱۷/۱۷ | `evidence/G3/output.txt` |
| `G4` | تست یکپارچگی HTTP + DB موقت | **PASS** — ۱۲/۱۲ | `evidence/G4/output.txt`، `evidence/G4/full-suite.txt` |
| `G5` | `content.json` + ۹ لنگر + `dir/lang` + دارایی‌ها | **PASS** | `evidence/G5/output.txt` |
| `G6` | `node --check` کلاینت + صفر `innerHTML` + رندر DOM + E2E | **PASS** — ۵ خدمت، ۶ نمونه‌کار، ۶ FAQ، ۵ مهارت، ۵ مرحله، ۳ نظر؛ E2E ۸/۸؛ بدون خطای JS/CSP | `evidence/G6/output.txt`، `evidence/G6/e2e-output.txt` |
| `G7` | متادیتای SEO + قلاب‌های a11y + اسکرین‌شات ۳ عرض | **PASS** (Lighthouse `NOT TESTED`) | `evidence/G7/output.txt`، `evidence/G7/home-{320,768,1440}.png` |

نکته `G7`: بدون ابزار اندازه‌گیری خودکار کنتراست/`axe`، بررسی دسترسی‌پذیری ساختاری است (aria، label، skip link، ترتیب عنوان‌ها، `prefers-reduced-motion`)؛ کنتراست رنگ‌ها در توکن‌ها به‌سمت AA تنظیم شد، نه اندازه‌گیری‌شده.

## ۴. خلاصه تست‌ها

| مجموعه | تعداد | نتیجه | توضیح |
|---|---|---|---|
| واحد | ۲۸ | PASS | `lib` ۶، `db` ۵، `validators` ۹، `rate-limiter` ۳، `content-loader` ۵ |
| یکپارچگی | ۱۷ | PASS | صفحات، `201` واقعی + رکورد DB، `400`، honeypot، زمان فرم (معتبر/آینده/متنی)، `413/415`، `401/404` توکن، `429` + `Retry-After`، سقف سراسری، `403` Origin، path traversal، صفحه‌بندی نامعتبر، `ETag/304`، `HEAD/Content-Length`، health، `405` |
| E2E مرورگر | ۸ | PASS | رندر محتوا، تم + `localStorage`، ماندن تم پس از reload، فیلتر، فرم خالی، ارسال واقعی فرم + رکورد DB، منوی موبایل + `Esc`، بدون اسکرول افقی در 320/768/1440 |
| Lighthouse | — | NOT TESTED | ابزار در محیط نیست |

اجرا:

```bash
npm test            # ۴۵ تست واحد + یکپارچگی
npm run test:e2e    # ۸ بررسی مرورگری (نیازمند Chromium)
```

## ۵. محدودیت‌ها و موارد باز

| # | مورد | وضعیت | مسیر ادامه |
|---|---|---|---|
| 1 | اطلاعات تماس واقعی (موبایل، واتس‌اپ، ایمیل، تلگرام، GitHub، LinkedIn) | BLOCKED | مقدار `TODO` در `public/content.json` را جایگزین کنید؛ لینک‌ها خودکار فعال می‌شوند |
| 2 | دامنه و میزبانی | BLOCKED | `TODO-domain`؛ سپس `canonical` و `og:url` اضافه شود |
| 3 | نمونه‌کار و نظرات واقعی | BLOCKED | جایگزینی آیتم‌های `isPlaceholder: true` در `content.json` |
| 4 | رزومه `resume.pdf` و عکس شخصی | BLOCKED | فایل در `public/assets/` و فعال‌سازی دکمه |
| 5 | فونت فارسی `Vazirmatn.woff2` | اختیاری | فایل محلی + `@font-face`؛ در نبود آن، fallback سیستم فعال است |
| 6 | Lighthouse و تست مرورگرهای دیگر | NOT TESTED | مرحله تست/انتشار با ابزار موجود |
| 7 | ارسال ایمیل خودکار درخواست‌ها | خارج از دامنه v1 | SMTP در فاز بعد |
| 8 | نسخه انگلیسی | خارج از دامنه v1 | فاز `i18n` بعدی |
| 9 | انتشار روی دامنه | BLOCKED | نیاز به تأیید انسانی |

## ۶. اجرای محلی

```bash
npm start
# http://127.0.0.1:3000
```

برای دریافت درخواست‌ها با توکن مدیریت:

```bash
ADMIN_TOKEN=یک-توکن-تصادفی IP_HASH_SALT=یک-salt-ثابت npm start
curl -H "Authorization: Bearer یک-توکن-تصادفی" http://127.0.0.1:3000/api/leads
```

جزئیات کامل: `README.md`.

## ۷. معیار خروج این مرحله

- [x] اسکلت پروژه بدون dependency (`G0`).
- [x] لایه‌های `lib` → `db` → `service` → `http` با تست (`G1`..`G4`).
- [x] فرانت‌اند ۹ بخشی، RTL، تم، فیلتر و فرم متصل به API (`G5`، `G6`).
- [x] SEO پایه، متادیتا و قلاب‌های دسترسی‌پذیری (`G7`).
- [x] E2E مرورگر واقعی با ثبت واقعی درخواست در DB (این دور دوباره اجرا شد: ۸/۸).
- [x] بدون راز در کد کلاینت؛ IP خام ذخیره نمی‌شود.
- [x] بسته‌بندی تحویل ساخته شده و هش‌ها معتبرند: `delivery/mehdi-pours-site-v1.0.0.tar.gz`، `sha256sum -c` → OK (این دور بررسی شد).
- [ ] Lighthouse و سازگاری مرورگرهای دیگر (NOT TESTED در این محیط).
- [ ] تأیید محتوای واقعی توسط مهدی پورس (BLOCKED).
- [ ] انتشار واقعی روی دامنه (`M11`) (BLOCKED تا تأیید انسانی).

**تحویل به مرحله بعد:** کد، تست‌ها و بسته تحویل در همین پوشه آماده‌اند؛ مرحله `testing`/`release` می‌تواند روی شواهد موجود ادامه دهد. تنها موارد باز، ورودی‌های مهدی پورس (اطلاعات تماس/دامنه/محتوای واقعی) و اجرای Lighthouse در محیطی با ابزار است.
