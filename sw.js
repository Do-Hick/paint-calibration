// Paint Calibration: versioned offline app shell, scoped to this repository.
const PREFIX='paint-calibration-pwa:'+self.registration.scope+':';
const CACHE=PREFIX+'2ae2a8d415f3';
const url=name=>new URL(name,self.registration.scope).href;
const APP=url('index.html');
const ROOT=url('./');
const ASSETS=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(url);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(address=>new Request(address,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const address=new URL(req.url);
 const key=address.origin+address.pathname;
 const isApp=req.mode==='navigate'&&(key===ROOT||key===APP);
 if(!isApp&&!ASSETS.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(isApp?APP:key);
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response.ok)await cache.put(isApp?APP:key,response.clone());
   return response;
  }catch(error){
   if(isApp)return new Response('Offline files are not available. Reconnect to the internet and open Paint Calibration once.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
   return Response.error();
  }
 })());
});
