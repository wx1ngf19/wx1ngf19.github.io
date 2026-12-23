// Keep visited, content-addressed assets only. Never intercept navigation,
// analytics, music, worker API responses or unversioned files.
const CACHE = 'reverie-assets-v1';
const base = new URL('./assets/dist/', self.location).href;
function immutable(url) {
  return url.startsWith(base) && /^[\w-]+-(?:[A-Z0-9]{8}\.js|[a-f0-9]{12}\.json)$/.test(url.slice(base.length));
}

async function store(cache, request, response) {
  if (!response.ok || response.redirected || response.status !== 200) return;
  await cache.put(request, response);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - 48)).map(key => cache.delete(key)));
}

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode === 'navigate' || !immutable(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    const hit = await cache?.match(request).catch(() => null);
    if (hit) return hit;
    const response = await fetch(request);
    if (cache) event.waitUntil(store(cache, request, response.clone()).catch(() => {}));
    return response;
  })());
});

// The first page predates its controller. Reuse the HTTP cache on activation
// to seed only the files that page actually fetched.
self.addEventListener('message', event => {
  if (event.data?.type !== 'reverie:warm' || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const url of new Set(event.data.urls.slice(0, 24))) {
      if (typeof url !== 'string' || !immutable(url) || await cache.match(url)) continue;
      const response = await fetch(url, { cache: 'force-cache', mode: 'same-origin' });
      await store(cache, url, response);
    }
  })().catch(() => {}));
});
