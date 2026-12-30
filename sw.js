// Saves the app's own files so it can be installed and still opens without internet.
// Weather is never saved, so it is always up to date.
const CACHE = 'skysense-app-v2';
const FILES = [
  './',
  'css/style.css',
  'js/script.js',
  'js/pwa.js',
  'manifest.json',
  'images/icons/icon-192.png',
  'images/icons/favicon-32.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // This address shares its storage with other projects, so only clear SkySense's own old files.
    const old = (await caches.keys()).filter(
      (name) => name !== CACHE && (name === 'weather' || name.startsWith('skysense-') || name.includes('/Weather-Application/')),
    );
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

// Use the newest files when online, and the saved ones when offline.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: true });
      if (saved) return saved;
      if (request.mode === 'navigate') return cache.match('./');
      throw error;
    }
  })());
});
