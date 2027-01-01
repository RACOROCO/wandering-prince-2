// Network first, so a new version arrives on the next visit; the cache only serves when offline.
const C='wprince2-0.4.0';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wprince2-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)) return; e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.status===200){ const q=r.clone(); caches.open(C).then(c=>c.put(e.request,q)); } return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true}))); });
