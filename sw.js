const CACHE_NAME = 'wms-cache-v23';
const ASSETS = [
  './',
  './index.html',
  './admin.html',
  './firebase-config.js',
  './auth.js',
  './employees.js',
  './manifest.json',
  './manual.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // ข้าม Request ที่ไม่ใช่ GET หรือเป็น External API (เช่น Firebase, Power Automate, CDN) เพื่อไม่ให้หน่วงการเชื่อมต่อ
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) {
    return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
