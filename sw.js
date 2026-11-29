const prefix = 'cocktail-lab-' + self.registration.scope + '-';
const version = prefix + '1.0.0';
const assets = ['./','./index.html','./style.css','./main.js','./model.js','./store.js','./recipes.json',
  './manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png','./img/hero.webp',
  ...Array.from({length:100},(_,index) => './img/'+String(index+1).padStart(3,'0')+'.webp')];
self.addEventListener('install',event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate',event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch',event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(version).then(async cache => {
    const cached = await cache.match(event.request);
    if (cached) return cached;
    if (event.request.mode === 'navigate') {
      try { return await fetch(event.request); }
      catch { return cache.match('./index.html'); }
    }
    return fetch(event.request);
  }));
});
