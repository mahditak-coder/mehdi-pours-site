/* Theme init: قبل از رندر CSS اجرا می‌شود تا پرش رنگ نداشته باشیم. */
(function () {
  var theme = 'dark';
  try {
    var stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') {
      theme = stored;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      theme = 'light';
    }
  } catch (error) {
    /* localStorage ممکن است در دسترس نباشد */
  }
  document.documentElement.setAttribute('data-theme', theme);

  /* Language/direction before first paint (fa/rTL by default, en/lTR). */
  var lang = 'fa';
  try {
    var query = new URLSearchParams(window.location.search).get('lang');
    var storedLang = localStorage.getItem('lang');
    if (query === 'en' || query === 'fa') {
      lang = query;
      localStorage.setItem('lang', query);
    } else if (storedLang === 'en') {
      lang = 'en';
    }
  } catch (error) {
    /* بدون localStorage هم فارسی کار می‌کند */
  }
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
})();
