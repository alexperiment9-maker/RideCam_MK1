const C = 'ridecam-mk1-v6';
const FILES = ['./', './index.html', './manifest.json', './icon.png'];
const KEEP = /^(https:\/\/(cdn\.jsdelivr\.net|storage\.googleapis\.com|tfhub\.dev|www\.kaggle\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\/)/;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url, same = u.startsWith(self.location.origin);
  if (!same && !KEEP.test(u)) return; // map tiles and others: network only
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)).catch(() => {}); }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
