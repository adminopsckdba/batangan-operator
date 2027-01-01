// Naikkan versi setiap kali file diperbarui
const CACHE = 'batangan-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('batangan-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Data API (POST / script.google.com) tidak pernah disimpan di cache
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  const statis = url.origin === location.origin ||
    ['cdn.tailwindcss.com', 'cdn.jsdelivr.net'].includes(url.hostname);
  if (req.method !== 'GET' || !statis) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
