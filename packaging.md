# بسته‌بندی (Packaging) — سایت معرفی شخصی مهدی پورس

> نقش: `release_manager` · مرحله: `packaging` · تاریخ: ۲۰۲۶-۱۲-۱۰
> پروژه: `item-1b4eb6` · نسخه: `1.0.0`
> ورودی‌ها: `build.md` / `build-report.json`، `fixes.md`، `review.md`، `test-report.md`، `plan.md` (M10، `T-41`، دروازه `G10`)
> دامنه: هش‌گذاری و تأیید خروجی ساخته‌شده، ساخت بسته تحویل تمیز، مانیفست فایل‌به‌فایل، و ثبت شواهد واقعی. انتشار روی دامنه در این مرحله انجام نمی‌شود.

## ۰. خلاصه وضعیت

| مورد | وضعیت | شاهد |
|---|---|---|
| هش‌گذاری بسته (`package_hashed`) | **PASS** | `delivery/SHA256SUMS` (دو خط با sha256 کامل) |
| صحت آرشیو بسته تحویل | **PASS** | استخراج واقعی + مقایسه ۷۱/۷۱ فایل با مانیفست (`G10/manifest-verify.txt`) |
| مانیفست فایل‌به‌فایل | **PASS** | `delivery-manifest.json` — ۷۱ فایل، همه با `sha256` معتبر |
| تست مجدد کد بسته‌بندی‌شده | **PASS** | ۴۵/۴۵ تست واحد+یکپارچگی، ۸/۸ E2E (`G10/npm-test.log`، `G10/e2e.log`) |
| انتشار عمومی روی دامنه | **BLOCKED** | دامنه، میزبان و اطلاعات تماس واقعی تأیید نشده (`REV-06`، `REV-07`) |
| Lighthouse / axe / Firefox | **NOT TESTED** | ابزار در محیط موجود نیست؛ هیچ PASS جعلی اعلام نمی‌شود |

## ۱. ورودی‌های بررسی‌شده (چه چیزی را واقعاً دیدم)

| ورودی | یافته |
|---|---|
| `dist/mehdi-pours-site-1.0.0.tgz` | موجود، ۶۳۸۶۰۴ بایت، ساخته‌شده در `2026-12-10T07:51:04.061Z`؛ هیچ فایل منبعی جدیدتر از آن نیست (`find ... -newer` خالی بود) → خروجی build با کد فعلی هم‌خوان است. |
| `fixes.md` | `REV-01`..`REV-05`، `REV-08`..`REV-11` اصلاح و تأییدشده؛ `REV-06`/`REV-07` صادقانه `BLOCKED`. |
| `review.md` | بازبینی مستقل با یافته‌های شماره‌دار؛ هیچ یافته `high` باز بدون تصمیم نمانده است. |
| `test-report.md` | گزارش تست با تفکیک PASS / NOT TESTED / BLOCKED. |
| `plan.md` (§M10، `G10`) | الزام: آرشیو، `SHA256SUMS`، `delivery-manifest.json`، بدون `data/leads.db`. |

## ۲. خروجی‌های این مرحله (فایل‌های واقعی روی دیسک)

| فایل | بایت | sha256 |
|---|---|---|
| `delivery/mehdi-pours-site-v1.0.0.tar.gz` | ۶۳۴۹۶۳ | `9f488c83397e2d5e6294646a92a6dad83925a2562d1b9606fc3362e29a390e4f` |
| `dist/mehdi-pours-site-1.0.0.tgz` | ۶۳۸۶۰۴ | `09ba953490597453d0a1b7d21a3efae0ea4348a4beb46c9c1330e4f6eef20ee6` |
| `delivery/SHA256SUMS` | ۱۹۸ | فایل متنی هش (نه خودش هش می‌شود؛ محتوایش دو خط بالا است) |
| `delivery-manifest.json` | ۱۳۹۱۰ | ۷۱ رکورد فایل + ۲ رکورد artifact با `sha256` |

بسته اصلی و توصیه‌شده برای تحویل: **`delivery/mehdi-pours-site-v1.0.0.tar.gz`**.
خروجی `npm pack` در `dist/` به‌عنوان شاهد مرحله build نگه داشته می‌شود؛ چون قواعد `npm pack` فایل‌های `company-output/` را هم وارد می‌کند، بسته تحویل تمیز از آن ساخته نشد.

## ۳. محتوای بسته تحویل (۷۱ فایل)

| بخش | تعداد | توضیح |
|---|---|---|
| `src/` | ۲۲ | سرور، HTTP، API، سرویس‌ها، دیتابیس (SQLite)، کتابخانه |
| `public/` | ۲۴ | HTML/RTL، CSS، JS، `content.json`، آیکون‌ها و تصاویر PNG/SVG، manifest |
| `test/` | ۷ | واحد، یکپارچگی، E2E (Chromium/CDP) |
| `scripts/` | ۲ | `export-leads.mjs`، `purge-leads.mjs` |
| `docs/` | ۱۳ | معماری، مشخصات، برنامه، بازبینی، اصلاحات، تست، توسعه، build و اسناد نیاز/بازار/رقبا/امکان‌سنجی |
| ریشه | ۳ | `README.md`، `package.json`، `.gitignore` |

ساختار ریشه بسته:

```
mehdi-pours-site-1.0.0/
├── README.md            ← راهنمای اجرا، پیکربندی، API و مدیریت درخواست‌ها
├── package.json         ← بدون dependency خارجی، اسکریپت‌های start/test/...
├── src/ public/ test/ scripts/
└── docs/                ← اسناد پروژه
```

**سیاست محرومیت (واقعاً بررسی شد):** `data/`، هر فایل `*.db`/`-wal`/`-shm`، `node_modules/`، `company-output/`، `dist/` و `delivery/` داخل آرشیو نیستند. بررسی با `grep` روی لیست آرشیو: هیچ موردی یافت نشد.

## ۴. تأییدهای اجراشده (با خروجی واقعی، نه ادعا)

محیط: Node.js `v26.14.0`، Chromium `158.0.8127.107`، Termux/Android.

| # | دستور | نتیجه واقعی | شاهد |
|---|---|---|---|
| ۱ | `npm test` | `tests 45`، `pass 45`، `fail 0` (exit 0) | `company-output/evidence/G10/npm-test.log` |
| ۲ | `npm run test:e2e` | `8/8 passed` (exit 0) — شامل بدون اسکرول افقی در ۳۲۰/۷۶۸/۱۴۴۰ | `company-output/evidence/G10/e2e.log` |
| ۳ | `tar -tzf delivery/mehdi-pours-site-v1.0.0.tar.gz` | ۸۷ ورودی (فایل + دایرکتوری)، آرشیو سالم باز می‌شود | `company-output/evidence/G10/tar-list.txt` |
| ۴ | بررسی ورودی ممنوع در آرشیو | `none` | همان فایل، بخش «forbidden entries» در §۳ |
| ۵ | `cd delivery && sha256sum -c SHA256SUMS` | `mehdi-pours-site-v1.0.0.tar.gz: OK` و `../dist/mehdi-pours-site-1.0.0.tgz: OK` | خروجی ترمینال؛ خود `delivery/SHA256SUMS` |
| ۶ | `node -e "const m=require('./delivery-manifest.json'); console.log(m.files.length, m.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256)))"` | `71 true` | `delivery-manifest.json` |
| ۷ | استخراج واقعی آرشیو و مقایسه هش/اندازه هر فایل با مانیفست | `verified 71/71; mismatched 0; missing 0` | `company-output/evidence/G10/manifest-verify.txt` |

تست‌ها روی کد همین بسته اجرا شدند؛ بسته پیش از اجرای تست ساخته شد ولی محتوایش از فایل‌های منبع فعلی است و مانیفست همان محتوا را تأیید می‌کند. اگر بعد از این مرحله فایلی تغییر کند، PASS باطل است و باید دوباره بسته‌بندی و تست شود.

## ۵. دروازه `package_hashed`

معیار دروازه در `quality-gates.mjs`: وجود فایل هش با یک `sha256` ۶۴ کاراکتری.

- فایل: `delivery/SHA256SUMS`
- محتوا: دو خط معتبر با هش ۶۴ کاراکتری (بسته تحویل + خروجی build)
- تأیید صحت هش‌ها: `sha256sum -c` → هر دو `OK`

**حکم دروازه: PASS** (شاهد ماشین‌خوان موجود است).

## ۶. موارد BLOCKED و NOT TESTED (بدون ادعای موفقیت)

| مورد | وضعیت | دلیل / مسیر رفع |
|---|---|---|
| دامنه، میزبان، HTTPS، `canonical` و `og:url` مطلق | **BLOCKED** | تصمیم مالک لازم است (`REV-07`)؛ در سایت `TODO-domain` ثبت شده. |
| اطلاعات تماس واقعی، نمونه‌کار/نظر واقعی، عکس و `resume.pdf` | **BLOCKED** | نیاز به ورودی مهدی پورس (`REV-06`)؛ در سایت «به‌زودی»/«نمونه» با لینک غیرفعال است. |
| Lighthouse (چهار دسته)، axe، Firefox/Safari و دستگاه واقعی | **NOT TESTED** | ابزار/مرورگر در این محیط نصب نیست؛ هیچ نتیجه‌ای جعل نمی‌شود. |
| فونت فارسی `Vazirmatn.woff2` | اختیاری | فایل موجود نیست؛ fallback سیستم فعال است. |
| امضای دیجیتال بسته (GPG/Sigstore) | انجام نشده | کلید امضا در این محیط وجود ندارد؛ فقط هش SHA256 ارائه شده است. |

## ۷. بازتولید

```bash
# ۱) تأیید هش‌ها
cd delivery && sha256sum -c SHA256SUMS && cd ..

# ۲) تأیید مانیفست
node -e "const m=require('./delivery-manifest.json'); console.log(m.files.length, m.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256)))"

# ۳) استخراج و اجرا
mkdir -p /data/data/com.termux/files/usr/tmp/opencode/pkg-check
tar -xzf delivery/mehdi-pours-site-v1.0.0.tar.gz -C /data/data/com.termux/files/usr/tmp/opencode/pkg-check
cd /data/data/com.termux/files/usr/tmp/opencode/pkg-check/mehdi-pours-site-1.0.0
npm test
npm run test:e2e
npm start          # http://127.0.0.1:3000
```

## ۸. تحویل به مرحله بعد (`sales_readiness`)

بسته‌بندی کامل است؛ برای مرحله بعد باقی می‌ماند:

1. `sales.md` / `pricing.md` (مدل خدمات، مشاوره رایگان، مسیر تماس) برای دروازه `sales_assets`.
2. `delivery-manifest.json` به‌عنوان ورودی دروازه `delivery_manifest` (در این مرحله ساخته و تأیید شد).
3. تصمیم مالک برای دامنه/میزبان/اطلاعات تماس؛ تا آن زمان انتشار واقعی `BLOCKED` است و تأیید انسانی لازم دارد.
