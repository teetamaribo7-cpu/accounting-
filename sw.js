/* Accounting Revision – offline cache. Change VERSION when you upload a new index.html. */
const VERSION = "acc-rev-v1.1";
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install", e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate", e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("acc-rev-")&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch", e=>{
  if(e.request.method!=="GET") return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit=>{
    if(hit) return hit;
    return fetch(e.request).then(res=>{
      if(res && (res.ok || res.type==="opaque")){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(e.request, copy)); }
      return res;
    }).catch(()=> e.request.mode==="navigate" ? caches.match("./index.html") : undefined);
  }));
});
