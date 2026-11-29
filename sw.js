/* Кол-центр: Смена — service worker (офлайн + обновления). MADE BY PESSIMIST
   Стратегия: сеть в приоритете (всегда свежая версия), при отсутствии сети — кэш. */
const CACHE = 'cc-ios-v1';
const PRECACHE = [
 "./",
 "index.html",
 "style.css",
 "manifest.webmanifest",
 "version.json",
 "icon.png",
 "icons/apple-touch-icon.png",
 "ios.js",
 "audio.js",
 "data.js",
 "data2.js",
 "extras.js",
 "game.js",
 "gfx.js",
 "home.js",
 "scene2.js",
 "v108.js",
 "v110.js",
 "v111.js",
 "v112.js",
 "v113.js",
 "v114.js",
 "v115.js",
 "v116.js",
 "v117.js",
 "v118.js",
 "v119.js",
 "v120.js",
 "v121.js",
 "v122.js",
 "v123.js",
 "v124.js",
 "v125.js",
 "v126.js",
 "v127.js",
 "v128.js",
 "v129.js",
 "v130.js",
 "v131.js",
 "v132.js",
 "v133.js",
 "v134.js",
 "v135.js",
 "v136.js",
 "v137.js",
 "v138.js",
 "v139.js",
 "v140.js",
 "v141.js",
 "v142.js",
 "v143.js",
 "v144.js",
 "v145.js",
 "v146.js",
 "v147.js",
 "v148.js",
 "v149.js",
 "v150.js",
 "v151.js",
 "v152.js",
 "v153.js"
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(r);
      if (res && res.ok) c.put(r, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(r, {ignoreSearch: true});
      if (hit) return hit;
      if (r.mode === 'navigate') { const idx = await c.match('index.html'); if (idx) return idx; }
      throw err;
    }
  })());
});
