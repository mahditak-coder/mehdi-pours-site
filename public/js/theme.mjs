import { t } from './i18n.mjs';
/** تم روشن/تیره با ذخیره در localStorage و احترام به prefers-color-scheme. */
export function initTheme() {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;

  const media = window.matchMedia('(prefers-color-scheme: light)');
  const stored = () => {
    try {
      return localStorage.getItem('theme');
    } catch {
      return null;
    }
  };

  const reflect = (theme) => {
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.setAttribute('aria-label', theme === 'dark' ? t('تغییر به حالت روشن') : t('تغییر به حالت تیره'));
  };

  const apply = (theme, persist = true) => {
    document.documentElement.setAttribute('data-theme', theme);
    reflect(theme);
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch {
        /* بدون حافظه هم سایت کار می‌کند */
      }
    }
  };

  const initial = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  reflect(initial);

  button.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    apply(current === 'light' ? 'dark' : 'light');
  });

  media.addEventListener('change', (event) => {
    if (!stored()) apply(event.matches ? 'light' : 'dark', false);
  });
}
