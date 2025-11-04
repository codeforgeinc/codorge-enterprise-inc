const CACHE_NAME = 'cf-cache-v1';
const OFFLINE_URL = 'offline.html';
const PRECACHE = [
  '/', 'index.html', 'clients.html', 'privacy.html', 'terms.html', '404.html', 'offline.html',
  'assets/css/custom.css', 'assets/js/main.js', 'assets/js/consent.js', 'assets/js/i18n.js', 'assets/js/clients.js',
  'assets/logo.svg', 'assets/favicon.svg', 'assets/og-cover.svg',
  'assets/i18n/en.json', 'assets/i18n/sw.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE.filter(Boolean));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const resp = await fetch(request);
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, resp.clone());
      return resp;
    } catch (e) {
      const offline = await caches.match(OFFLINE_URL);
      return offline || new Response('Offline', { status: 503 });
    }
  })());
});

