/* Mika's World — minimal service worker.
   Cache-first ONLY for static assets (icons, manifest, styles, JS bundles,
   fonts and images under /assets/). HTML, API and any other request are
   never intercepted and always go to the network. */
const CACHE = 'mika-static-v1';
const PRECACHE = [
  '/manifest.webmanifest',
  '/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/styles.css',
  '/js/app.js',
  '/js/data.js',
  '/js/lessons.js',
  '/js/model.js',
  '/js/recipes.js',
  '/js/studio.js',
  '/js/utils.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(pathname) {
  return pathname === '/styles.css'
    || pathname === '/manifest.webmanifest'
    || pathname === '/apple-touch-icon.png'
    || pathname.startsWith('/js/')
    || pathname.startsWith('/icons/')
    || pathname.startsWith('/assets/');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!isStaticAsset(url.pathname)) return; // everything else: network, untouched
  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
