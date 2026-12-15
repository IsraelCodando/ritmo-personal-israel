const CACHE='ritmo-v6';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./src/style.css','./src/data.js','./src/domain.js','./src/storage.js','./src/views.js','./src/pages.js','./src/art.js','./src/app.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ritmo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 event.respondWith(caches.open(CACHE).then(async cache=>{if(req.mode==='navigate'){try{return await fetch(req)}catch{return await cache.match('./index.html')||Response.error()}}const hit=await cache.match(req);if(hit)return hit;try{const res=await fetch(req);if(res.ok&&FILES.some(f=>new URL(f,self.location).href===req.url))await cache.put(req,res.clone());return res}catch{return Response.error()}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if('focus'in c)return c.focus();return self.clients.openWindow('./')}))});
