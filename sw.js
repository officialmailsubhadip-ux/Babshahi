const CACHE_NAME = 'babshahi-v4.0.2';
const CITY_SVGS = [
  'go','jail','club','gotojail','chance','chest','tax',
  'siliguri','darjeeling','patna','bhubaneswar','guwahati',
  'lucknow','indore','kochi','agra','varanasi','jaipur',
  'chandigarh','surat','ahmedabad','pune','hyderabad',
  'bengaluru','chennai','delhi','mumbai','kolkata',
  'rail','air','utility','water'
].map((n) => `./assets/cities/${n}.svg`);

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './game.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  ...CITY_SVGS
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
