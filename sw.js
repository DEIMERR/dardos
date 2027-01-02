/* Sin conexión: se guarda la app entera. Con conexión, la página se pide primero a la red para recibir versiones nuevas. */
/* la lectura de la cámara (unos 8 MB) va en su propia caja: no se vuelve a bajar con cada versión de la app */
const LECTURA="dardos-lectura",CAJA="dardos-3de200f5b2",TODO=["./","manifest.webmanifest","icono-180.png","icono-192.png","icono-512.png"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(CAJA).then(c=>c.addAll(TODO)))});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith("dardos-")&&k!==CAJA&&k!==LECTURA).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const{request:r}=e;if(r.method!=="GET"||!r.url.startsWith(registration.scope))return;
  if(r.mode==="navigate")e.respondWith(fetch(r,{cache:"no-cache",signal:AbortSignal.timeout(4000)}).then(x=>{if(x.ok&&/\/(index\.html)?$/.test(new URL(r.url).pathname)){/* solo la app: otra página no puede ocupar su sitio */const c=x.clone();e.waitUntil(caches.open(CAJA).then(k=>k.put("./",c)))}return x}).catch(()=>caches.match("./")));
  else if(r.url.includes("/lectura/"))e.respondWith(caches.open(LECTURA).then(async k=>{const ya=await k.match(r);if(ya)return ya;const x=await fetch(r);if(x.ok){const c=x.clone();e.waitUntil(k.put(r,c).then(async()=>{for(const q of await k.keys())if(new URL(q.url).pathname===new URL(r.url).pathname&&q.url!==r.url)k.delete(q)}))}return x}));
  else e.respondWith(caches.match(r).then(x=>x??fetch(r)))});
