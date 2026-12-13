// Holdningsanalyse – gør appen tilgængelig uden internet
const SHELL='holdning-v1.1.1';
const RUNTIME='holdning-runtime-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==RUNTIME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // AI-modellen og dens filer: gem første gang, brug derefter den gemte kopi
  if(url.hostname==='cdn.jsdelivr.net'||url.hostname==='storage.googleapis.com'){
    e.respondWith(caches.open(RUNTIME).then(async c=>{const hit=await c.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)c.put(req,res.clone());return res;}));
    return;
  }
  if(url.origin!==location.origin)return;
  // Appens egne filer: prøv nettet først (så opdateringer kommer med), ellers den gemte kopi
  e.respondWith(fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(SHELL).then(c=>c.put(req,cp));}return res;}).catch(()=>caches.match(req).then(r=>r||caches.match('index.html'))));
});
