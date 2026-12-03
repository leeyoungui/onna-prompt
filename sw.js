const ROOT = new URL('./', self.location).pathname;
const CACHE_VERSION = 'onna-prompt-v3.0.2';
const CORE_CACHE = `core-${CACHE_VERSION}`;
const ASSET_CACHE = `assets-${CACHE_VERSION}`;
const CORE_FILES = [
  './',
  './index.html',
  './offline.html',
  './privacy.html',
  './404.html',
  './manifest.webmanifest',
  './assets/onnaedulab-logo.png',
  './assets/onna-hero-3d.png',
  './assets/onna-guide-upload.png',
  './assets/onna-guide-style.png',
  './assets/onna-guide-think.png',
  './assets/onna-guide-thumbs.png',
  './assets/onna-guide-tablet.png',
  './assets/onna-guide-share.png',
  './assets/onna-guide-teacher.png',
  './assets/onna-guide-welcome.png',
  './assets/onna-guide-point.png',
  './assets/onna-guide-celebrate.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/social/og-onna-prompt.jpg',
  './js/analytics.js',
  './js/pwa.js',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CORE_CACHE).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => ![CORE_CACHE, ASSET_CACHE].includes(key)).map(key => caches.delete(key)))).then(() => self.clients.claim())
  );
});
async function networkFirst(req){
  const cache = await caches.open(CORE_CACHE);
  try{
    const fresh = await fetch(req);
    cache.put(req, fresh.clone());
    return fresh;
  }catch(err){
    const cached = await cache.match(req);
    return cached || caches.match('./offline.html');
  }
}
async function staleWhileRevalidate(req){
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(req);
  const fetchPromise = fetch(req).then(res => {
    if(res && res.status === 200) cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  return cached || fetchPromise || Response.error();
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin) return;
  // do not cache data URLs or blob / uploaded image previews
  if(url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if(req.mode === 'navigate'){
    event.respondWith(networkFirst(req));
    return;
  }
  if(/\.(png|jpg|jpeg|webp|svg|gif|ico)$/.test(url.pathname) || url.pathname.startsWith(ROOT + 'assets/') || url.pathname.startsWith(ROOT + 'js/')){
    event.respondWith(staleWhileRevalidate(req));
    return;
  }
});
