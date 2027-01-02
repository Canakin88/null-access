// Scoped to this versioned development web folder. No account/auth/network API caching.
const SHELL=["index.html","manifest.webmanifest","assets/game.f000b7c827e1.css","assets/game.696ab095c69c.js","assets/account.919381e53b98.js","assets/register-sw.ccd299b46ddb.js","assets/icon-192.4233e1bd5561.png","assets/icon-512.27b0b27d4791.png","assets/ambient.83af0bdc5e59.mp3","assets/confirm.125e1fc3e3bd.mp3","assets/message.dc269372efce.mp3","assets/unlock.9ebb1a710916.mp3"],MEDIA=["assets/chapter-1.30d0c886f159.mp4","assets/chapter-2.dbb1ec3123e2.mp4","assets/chapter-3.b4dc01bcaf3c.mp4","assets/chapter-4.c54e7fe56c83.mp4","assets/chapter-5.3d454176a1a4.mp4","assets/chapter-6.6643faf380d6.mp4"],VERSION="0.8D-60b3c630509c";
const SCOPE=new URL(self.registration.scope);
const PREFIX='nullaccess-shell:'+SCOPE.href+':';
const CACHE=PREFIX+VERSION;
const address=f=>new URL(f,SCOPE).href;
const allow=new Set([...SHELL,...MEDIA].map(address));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL.map(address)); // deliberately excludes every MP4
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
 })());
});
async function ownAsset(request,key){
 let cache;
 try{cache=await caches.open(CACHE);const saved=await cache.match(key);if(saved)return saved;}catch{}
 const response=await fetch(request);
 // Cache only a full successful response for exact known immutable assets.
 if(cache&&response.ok&&response.status===200){try{await cache.put(key,response.clone());}catch{}}
 return response;
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||req.headers.has('Range'))return;
 const url=new URL(req.url);if(url.origin!==SCOPE.origin)return;
 if(req.mode==='navigate'&&(url.pathname===SCOPE.pathname||url.pathname===new URL('index.html',SCOPE).pathname)){
  event.respondWith(ownAsset(new Request(address('index.html'),{credentials:'same-origin'}),address('index.html')));return;
 }
 if(allow.has(url.href))event.respondWith(ownAsset(req,url.href));
});
