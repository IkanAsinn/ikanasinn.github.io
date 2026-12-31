/* Keeps the heavy, versioned files on the device after the first visit.
   Frame packs live under assets/seq/<version>/, so a new render gets a new
   path and never collides with an old copy. Everything else goes to the
   network as usual. */
const CACHE = 'case-v1';
const KEEP = /\/assets\/(seq\/v\d+|fonts)\//;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !KEEP.test(new URL(request.url).pathname)) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(request);
    if (hit) return hit;
    const res = await fetch(request);
    if (res.ok && res.status === 200) e.waitUntil(cache.put(request, res.clone()).catch(() => {}));
    return res;
  }));
});
