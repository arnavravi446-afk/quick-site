/* Quick Rider service worker: lets the app install on a phone and open without a connection.
   Pages and scripts load from the network first, so riders always get the newest version when online. */
const CACHE = 'quick-rider-v1';
const SHELL = ['/', '/index.html', '/orders.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting() });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim() });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res })
    .catch(() => caches.match(req).then(r => r || caches.match('/index.html'))));
});
