/* Offline: stránka se bere ze sítě, když je k dispozici (aby úpravy přišly hned), jinak z mezipaměti.
   Ostatní soubory (skripty, figurky, Stockfish) se servírují z mezipaměti a na pozadí obnovují. */
const CACHE = 'trener-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.protocol !== 'https:') return;
  if (/generativelanguage|lichess\.(org|ovh)/.test(u.host)) return; /* live data never from cache */
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('./'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
