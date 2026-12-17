// Service Worker v3 - Inventario Diario
const C = 'inv-v3';
const F = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const ASSETS = [
  './',
  './index.html',
  './config.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c =>
      Promise.all([
        c.addAll(ASSETS).catch(() => {}),
        ...['app', 'auth', 'database'].map(n =>
          fetch(F + n + '-compat.js', { mode: 'no-cors' })
            .then(r => c.put(F + n + '-compat.js', r))
            .catch(() => {})
        )
      ])
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || ![location.host, 'www.gstatic.com'].includes(u.host)) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok || r.type === 'opaque') {
          const x = r.clone();
          caches.open(C).then(c => c.put(e.request, x));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
