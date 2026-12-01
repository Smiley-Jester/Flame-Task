/* Service worker. scripts/postbuild.js fills in the three placeholders below. */
const VERSION = '__VERSION__';
const BASE = '__BASE__';
const PRECACHE = __PRECACHE__;
const CACHE = 'week-' + VERSION;

/** %40 and @ must map to the same cache key. */
function normalize(pathname) {
  try {
    return encodeURI(decodeURI(pathname));
  } catch (e) {
    return pathname;
  }
}

function cacheKey(url) {
  return new Request(self.location.origin + normalize(new URL(url).pathname));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(PRECACHE.map((path) => new Request(path, { cache: 'reload' }))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('week-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function shellFromCache() {
  return caches.match(BASE + 'index.html').then((hit) => hit || caches.match(BASE));
}

function networkFirstShell(request) {
  const timeout = new Promise((_, reject) => setTimeout(reject, 3500));
  return Promise.race([fetch(request), timeout]).catch(() => shellFromCache());
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstShell(request));
    return;
  }

  event.respondWith(
    caches.match(cacheKey(request.url)).then((hit) => hit || fetch(request)),
  );
});
