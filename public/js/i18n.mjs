/**
 * Bilingual layer (fa/en). Persian is the source language and the key; the
 * English dictionary is applied to text nodes and user-facing attributes.
 * Switching language persists the choice and reloads with the right dir.
 */
export const LANG_STORAGE_KEY = 'lang';

const DICT = {
  // header / nav
  'مهدی پورس': 'Mehdi Pours',
  'مپ': 'MP',
  'مهدی پورس — خانه': 'Mehdi Pours — home',
  'ناوبری اصلی': 'Main navigation',
  'خدمات': 'Services',
  'مهارت‌ها': 'Skills',
  'نمونه‌کار': 'Portfolio',
  'فرآیند': 'Process',
  'درباره من': 'About',
  'سؤالات': 'FAQ',
  'درخواست پروژه': 'Start a project',
  'باز کردن منو': 'Open menu',
  'بستن منو': 'Close menu',
  'تغییر حالت روشن/تیره': 'Toggle light/dark mode',
  'تغییر به حالت روشن': 'Switch to light mode',
  'تغییر به حالت تیره': 'Switch to dark mode',
  'تغییر زبان': 'Change language',
  'رفتن به محتوا': 'Skip to content',

  // hero
  'مهدی پورس؛': 'Mehdi Pours;',
  'طراح و توسعه‌دهنده': 'Designer & developer',
  'وب، اپ و بازی': 'of web, apps and games',
  'از ایده تا محصول: سایت، فروشگاه، اپلیکیشن، اتوماسیون و بازی؛ از مشاوره تا تحویل و پشتیبانی.':
    'From idea to product: websites, stores, apps, automation and games; from consulting to delivery and support.',
  'مشاهده نمونه‌کار': 'View portfolio',
  '۵ حوزه تخصص': '5 areas of expertise',
  'مشاوره اولیه رایگان': 'Free initial consultation',
  'تحویل با قرارداد': 'Contract-based delivery',
  'مشاوره رایگان': 'Free consultation',
  'ابزارهای روزمره': 'Everyday tools',

  // sections
  'چه چیزی برای شما می‌سازم؟': 'What can I build for you?',
  'پنج حوزه؛ یک مسیر ساده از ایده تا تحویل.': 'Five areas; one simple path from idea to delivery.',
  'فناوری‌ها و ابزارها': 'Technologies & tools',
  'فقط فهرست واقعی؛ بدون عدد و رتبه ساختگی.': 'A real list only; no invented numbers or rankings.',
  'چند نمونه از کارها': 'A few things I have built',
  'کارت‌های دارای برچسب «نمونه» تا جایگزینی با پروژه‌های واقعی نمایش داده می‌شوند.':
    'Cards marked “sample” stay visible until real projects replace them.',
  'فیلتر نمونه‌کار': 'Portfolio filter',
  'همه': 'All',
  'سایت': 'Web',
  'فروشگاه': 'Store',
  'اپلیکیشن': 'App',
  'اتوماسیون': 'Automation',
  'بازی': 'Games',
  'فرآیند کار': 'How I work',
  'از مشاوره تا پشتیبانی': 'From consulting to support',
  'پنج مرحله روشن؛ تحویل پس از تأیید شما و پرداخت مرحله‌ای با قرارداد.':
    'Five clear steps; delivery after your approval and milestone payments under a contract.',
  'نظرات': 'Testimonials',
  'مشتریان چه می‌گویند؟': 'What clients say',
  'نظرات با برچسب «نمونه» تا تأیید نظرات واقعی.': 'Testimonials marked “sample” until real ones are approved.',

  // about
  'ارتباط مستقیم با سازنده': 'Direct contact with the maker',
  'تحویل شفاف و مستند': 'Transparent, documented delivery',
  'بدون واسطه': 'No middleman',
  'دانلود رزومه (به‌زودی)': 'Download résumé (soon)',
  'رزومه هنوز تأمین نشده است': 'The résumé is not available yet',
  'مهدی پورس | طراحی سایت، فروشگاه اینترنتی، اپلیکیشن، اتوماسیون و بازی':
    'Mehdi Pours | Web, online store, app, automation and game design',
  'خلاصه تخصص‌ها': 'Expertise summary',
  'در یک نگاه': 'At a glance',
  'حوزه‌ها': 'Areas',
  'وب، فروشگاه، اپ، اتوماسیون، بازی': 'Web, store, app, automation, games',
  'سبک کار': 'Working style',
  'مشخصات روشن، تحویل مرحله‌ای': 'Clear specs, milestone delivery',
  'ارتباط': 'Contact',
  'مستقیم با توسعه‌دهنده': 'Directly with the developer',
  'مستندات': 'Documentation',
  'راهنمای استفاده و نگه‌داری': 'Usage and maintenance guide',
  'اطلاعات تماس واقعی پس از تأیید در همین صفحه فعال می‌شود.': 'Real contact details are enabled here once confirmed.',

  // faq / contact
  'سؤالات متداول': 'Frequently asked questions',
  'قبل از شروع بدانید': 'Know this before we start',
  'پروژه‌ای در ذهن داری؟ بنویس.': 'Got a project in mind? Write it down.',
  'فرم را پر کن؛ درخواست در سیستم ثبت می‌شود و برای ادامه با تو تماس می‌گیریم.':
    'Fill in the form; the request is recorded and we contact you to continue.',
  'پاسخ از مسیرهای رسمی اعلام‌شده': 'Replies through the announced official channels',
  'اطلاعات کمینه؛ بدون فروش داده': 'Minimal data; never sold',
  'مسیرهای دیگر:': 'Other channels:',
  'واتساپ': 'WhatsApp',
  'تلگرام': 'Telegram',
  'ایمیل': 'Email',
  'به‌زودی': 'Soon',

  // form
  'نام شما': 'Your name',
  'راه تماس (موبایل، ایمیل یا تلگرام)': 'Contact (phone, email or Telegram)',
  'نمونه: 0912xxxxxxx یا you@example.com یا @username': 'e.g. 0912xxxxxxx or you@example.com or @username',
  'نوع پروژه': 'Project type',
  'انتخاب کنید…': 'Choose…',
  'طراحی سایت': 'Web design',
  'فروشگاه اینترنتی': 'Online store',
  'طراحی و توسعه بازی': 'Game design & development',
  'سایر': 'Other',
  'توضیح پروژه': 'Project description',
  'هدف، مخاطب و هر چیزی که مهم است. (۱۰ تا ۲۰۰۰ حرف)': 'Goal, audience and anything important. (10–2000 characters)',
  'بودجه تقریبی': 'Approximate budget',
  '(اختیاری)': '(optional)',
  'اختیاری)': 'optional)',
  'زیر ۵ میلیون': 'Under 5M',
  '۵ تا ۱۵ میلیون': '5–15M',
  '۱۵ تا ۳۰ میلیون': '15–30M',
  'بیش از ۳۰ میلیون': 'Over 30M',
  'نمی‌دانم': 'I don’t know',
  'بازه زمانی': 'Timeline',
  'فوری': 'Urgent',
  'حدود یک ماه': 'About a month',
  'حدود سه ماه': 'About three months',
  'انعطاف‌پذیر': 'Flexible',
  'با': 'I agree to the',
  'سیاست حریم خصوصی': 'Privacy policy',
  'موافقم.': '.',
  'این فیلد را خالی بگذارید': 'Leave this field empty',
  'ارسال درخواست': 'Send request',
  'در حال ارسال…': 'Sending…',

  // footer
  'لینک‌های فوتر': 'Footer links',
  'دسترسی سریع': 'Quick links',
  'حریم خصوصی': 'Privacy',
  'تماس': 'Contact',
  'مهدی پورس — همه حقوق محفوظ است.': 'Mehdi Pours — All rights reserved.',
  'بازگشت به بالا': 'Back to top',
  'برای فیلتر نمونه‌کار و ارسال فرم، JavaScript لازم است؛ محتوای اصلی بدون آن هم قابل مطالعه است.':
    'JavaScript is needed to filter the portfolio and send the form; the main content is readable without it.',

  // dynamic labels
  'مشاوره درباره این خدمت': 'Ask about this service',
  'نمونه': 'Sample',
  'خروجی:': 'Deliverable:',
  'محتوا در دسترس نیست؛ صفحه را دوباره بارگذاری کنید.': 'Content is unavailable; reload the page.',
  'به‌زودی': 'Soon',

  // form validation / status
  'نام را وارد کنید (۲ تا ۶۰ حرف)': 'Enter your name (2–60 characters)',
  'شماره موبایل، ایمیل یا آیدی معتبر وارد کنید': 'Enter a valid phone number, email or username',
  'نوع پروژه را انتخاب کنید': 'Choose a project type',
  'توضیح پروژه را بنویسید (۱۰ تا ۲۰۰۰ حرف)': 'Describe the project (10–2000 characters)',
  'با سیاست حریم خصوصی موافقت کنید': 'Please accept the privacy policy',
  'درخواست شما ثبت شد. به‌زودی با شما تماس می‌گیریم.': 'Your request was recorded. We will contact you soon.',
  'چند فیلد نیاز به اصلاح دارد.': 'Some fields need attention.',
  'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.': 'Too many requests. Try again in a moment.',
  'ارسال نشد، دوباره تلاش کنید یا از واتساپ/تلگرام استفاده کنید.': 'Sending failed; try again or use WhatsApp/Telegram.',

  // estimator
  'برآوردگر پروژه': 'Project estimator',
  'برآوردگر': 'Estimator',
  'هزینه و زمان پروژه را تخمین بزن': 'Estimate the cost and time of your project',
  'نوع محصول و قابلیت‌ها را انتخاب کن تا بازه تقریبی قیمت و زمان را ببینی.':
    'Pick a product type and features to see an approximate price and time range.',
  'نوع محصول': 'Product type',
  'تعداد صفحه یا بخش': 'Pages or sections',
  'قابلیت‌ها': 'Features',
  'تحویل فوری': 'Rush delivery',
  'برآورد قیمت': 'Price estimate',
  'میلیون تومان': 'million Toman',
  'روز کاری': 'working days',
  'ارسال به فرم درخواست': 'Send to the request form',
  'پرداخت آنلاین': 'Online payment',
  'پیامک/اعلان': 'SMS / notifications',
  'پنل مدیریت': 'Admin panel',
  'دوزبانه': 'Bilingual',
  'کار آفلاین': 'Offline support',
  'داشبورد آماری': 'Analytics dashboard',
  'سایت معرفی': 'Presentation site',
  'فروشگاه': 'Online store',
  'اپلیکیشن': 'App',
  'اتوماسیون': 'Automation',
  'بازی': 'Game',
  'برآورد تقریبی است، نه قیمت نهایی؛ قیمت دقیق پس از مشخصات پروژه اعلام می‌شود.':
    'This is an estimate, not a final price; the exact price is set after the specification.',

  // command palette
  'پالت فرمان': 'Command palette',
  'جستجوی بخش یا دستور…': 'Search a section or command…',
  'ناوبری': 'Navigation',
  'تغییر تم': 'Toggle theme',
  'تغییر زبان': 'Switch language',
  'بستن': 'Close',
  'هیچ نتیجه‌ای نیست': 'No results',
  'رفتن به': 'Go to'
};

export const EN_DICTIONARY = DICT;

export function getLang() {
  try {
    const query = new URLSearchParams(window.location.search).get('lang');
    if (query === 'en' || query === 'fa') return query;
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'fa') return stored;
  } catch {
    /* no window/localStorage (e.g. tests) */
  }
  if (typeof document !== 'undefined' && document.documentElement.lang === 'en') return 'en';
  return 'fa';
}

export function isEnglish() {
  return getLang() === 'en';
}

/** Translates a Persian source string when the current language is English. */
export function t(source) {
  if (!isEnglish()) return source;
  const key = String(source ?? '').trim();
  return DICT[key] ?? source;
}

export function setLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang === 'en' ? 'en' : 'fa');
  } catch {
    /* ignore */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang === 'en' ? 'en' : 'fa');
  window.location.assign(url.toString());
}

export function initLang() {
  document.documentElement.lang = getLang();
  document.documentElement.dir = isEnglish() ? 'ltr' : 'rtl';
  const button = document.querySelector('[data-lang-toggle]');
  if (!button) return;
  button.textContent = isEnglish() ? 'FA' : 'EN';
  button.setAttribute('aria-label', t('تغییر زبان'));
  button.addEventListener('click', () => setLang(isEnglish() ? 'fa' : 'en'));
}

/** Applies the English dictionary to the static DOM (text nodes and attributes). */
export function applyStaticI18n(root = document) {
  if (!isEnglish()) return;
  const skipTags = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE']);
  const attrs = ['aria-label', 'title', 'placeholder', 'alt'];
  const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || skipTags.has(parent.tagName) || parent.closest('[data-no-i18n]')) continue;
    const raw = node.nodeValue;
    const key = raw.trim();
    if (!key || !DICT[key]) continue;
    const leading = raw.match(/^\s*/)[0];
    const trailing = raw.match(/\s*$/)[0];
    node.nodeValue = leading + DICT[key] + trailing;
  }
  for (const element of root.querySelectorAll('*')) {
    if (element.closest('[data-no-i18n]')) continue;
    for (const attr of attrs) {
      const value = element.getAttribute(attr);
      if (value && DICT[value.trim()]) element.setAttribute(attr, DICT[value.trim()]);
    }
  }
}
