const CACHE = 'duyduy-pwa-__CACHE_VERSION__';
const MEDIA = 'duyduy-media-v1';
const PRECACHE = __PRECACHE_URLS__;
// Install the application first. Large recordings and notation images cache as used.
const SHELL = PRECACHE.filter(path => !path.startsWith('/assets/'));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(path, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Retain legacy media for offline use; remove superseded shell-only caches.
    for (const name of await caches.keys()) {
      if (!name.startsWith('duyduy-pwa-') || name === CACHE) continue;
      const cache = await caches.open(name);
      const keys = await cache.keys();
      if (!keys.some(key => new URL(key.url).pathname.startsWith('/assets/'))) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' || ['/sw.js','/pwa-register.js','/version.json'].includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request, {cache:'no-store'});
        if (!response.ok) throw new Error('Network response unavailable');
        if (request.mode !== 'navigate') await cache.put(url.pathname, response.clone());
        return response;
      } catch {
        return (await cache.match(request.mode === 'navigate' ? '/index.html' : url.pathname)) || Response.error();
      }
    })());
    return;
  }
  if (!PRECACHE.includes(url.pathname)) return;
  event.respondWith((async () => {
    const isMedia = url.pathname.startsWith('/assets/');
    const cache = await caches.open(isMedia ? MEDIA : CACHE);
    const hit = await cache.match(url.pathname);
    if (hit) return hit;
    if (isMedia) {
      for (const name of await caches.keys()) {
        if (!name.startsWith('duyduy-pwa-') || name === CACHE) continue;
        const old = await (await caches.open(name)).match(url.pathname);
        if (old) {await cache.put(url.pathname, old.clone());return old;}
      }
    }
    const response = await fetch(request);
    if (response.ok) await cache.put(url.pathname, response.clone());
    return response;
  })());
});
