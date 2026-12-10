import './year.mjs';
import { renderAll } from './render.mjs';
import { initTheme } from './theme.mjs';
import { initNav } from './nav.mjs';
import { initPortfolio } from './portfolio.mjs';
import { initForm } from './form.mjs';
import { initReveal } from './reveal.mjs';
import { initScene } from './scene.mjs';
import { initMotion } from './motion.mjs';
import { initLang, applyStaticI18n } from './i18n.mjs';
import { initEstimator } from './estimator.mjs';
import { initPalette } from './palette.mjs';

initLang();
applyStaticI18n();

await renderAll();

initTheme();
initNav();
initPortfolio();
initForm();
initReveal();
initScene();
initMotion();
initEstimator();
initPalette();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    const sw = new URL('../sw.js', import.meta.url);
    navigator.serviceWorker.register(sw, { scope: new URL('../', import.meta.url).pathname }).catch((error) => {
      console.warn('[pwa] ثبت Service Worker ناموفق بود:', error.message);
    });
  });
}
