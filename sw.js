// Network first, cached copy when offline. Bump VERSION on every change.
const VERSION='readingvocab-7';
const FILES=['./','index.html','manifest.json','icon-180.png','icon-512.png','background.webp','background.js','tile.webp','angel.webp','devil.webp','herald.webp','seraph.webp','fiend.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('readingvocab-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(VERSION).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())));
});
