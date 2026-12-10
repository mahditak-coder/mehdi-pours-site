/* Offline-first service worker for the bilingual site. Scope-aware so it
   works both at the domain root and under the company preview mount. */
const VERSION = 'site-v3';
const BASE = new URL('./', self.location).pathname;
const ASSETS = [
  '',
  'index.html',
  'css/tokens.css',
  'css/style.css',
  'content.json',
  'content.en.json',
  'js/app.mjs',
  'js/i18n.mjs',
  'js/render.mjs',
  'js/theme.mjs',
  'js/theme-init.js',
  'js/nav.mjs',
  'js/portfolio.mjs',
  'js/form.mjs',
  'js/reveal.mjs',
  'js/scene.mjs',
  'js/motion.mjs',
  'js/estimator.mjs',
  'js/estimator-core.mjs',
  'js/palette.mjs'
].map((asset) => BASE + asset);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => caches.match(BASE + 'index.html'))
    )
  );
});
