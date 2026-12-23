const CACHE_NAME = "asrs-tdah-pwa-br-v2";
const APP_URL = new URL("./index.html", self.registration.scope).href;
const STATIC = ["./index.html","./manifest.json","./asrs-icon-192.png","./asrs-icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(STATIC.map(path=>new Request(path,{cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("asrs-tdah-pwa-")&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=="GET" || url.origin!==self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if(event.request.mode==="navigate"){
    event.respondWith((async()=>{
      try {
        const response=await fetch(event.request,{cache:"no-store"});
        if(response.ok) return response;
        throw new Error("Offline or unavailable");
      } catch {
        const cached=await caches.match(APP_URL);
        return cached || new Response("Aplicativo indisponível offline. Conecte-se à internet e abra novamente.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
      }
    })());
  } else if(STATIC.some(path=>new URL(path,self.registration.scope).href===url.href)){
    event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
  }
});
