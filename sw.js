// Erst Netz, dann Cache: Änderungen kommen sofort an, offline läuft die App trotzdem.
const CACHE = 'frag-die-gans-v1';
const DATEIEN = ['./', 'style.css', 'app.js', 'rad.js', 'inhalt.js', 'manifest.json', 'gans-watschelt.webp', 'bilder/festival.svg', 'bilder/therme.svg', 'bilder/maultaschen.svg', 'bilder/wandern.svg', 'bilder/geschenk.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // ponytail: bei sehr schlechtem Netz wartet der Start bis zu 3 s, dann greift der Cache
      const antwort = await fetch(e.request.url, { cache: 'no-cache', signal: AbortSignal.timeout(3000) });
      if (antwort.ok) await cache.put(e.request.url, antwort.clone());
      return antwort;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});
