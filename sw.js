// Offline-Hilfe: immer zuerst das Netz (damit alles frisch ist); nur wenn kein Netz da ist, kommt die zuletzt gesehene Fassung
const CACHE = 'bv-offline-1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok && res.type === 'basic') { const k = res.clone(); caches.open(CACHE).then(c => c.put(r, k)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
