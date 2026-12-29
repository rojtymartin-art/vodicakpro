const CACHE_NAME = 'vodicakpro-v4';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './css/tokens.css',
  './css/base.css',
  './css/layout.css',
  './css/motion.css',
  './css/components.css',
  './js/main.js',
  './js/config.js',
  './js/state.js',
  './js/ui.js',
  './js/data.js',
  './js/svg.js',
  './js/modules/home.js',
  './js/modules/academy.js',
  './js/modules/garage.js',
  './js/modules/driver.js',
  './js/modules/quiz.js',
  './js/modules/pro.js',
  './js/modules/profile.js',
  './data/cars.json',
  './data/facts.json',
  './data/signs.json',
  './data/dashboard.json',
  './data/intersections.json',
  './data/checklist.json',
  './data/gestures.json',
  './data/first-aid.json',
  './data/driver-gear.json',
  './data/questions.json',
  './data/limits-fines.json',
  './data/glossary.json',
  './data/maintenance.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pre vlastné súbory: sieť prvá (aby sa hneď načítali aktualizácie), fallback na cache offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Pre externé zdroje (napr. fotky): cache prvá, inak sieť
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).catch(() => new Response('', { status: 504 }));
    })
  );
});
