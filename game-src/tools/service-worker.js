// Scoped to this versioned development web folder. No account/auth/network API caching.
const SHELL=/* @SHELL@ */,MEDIA=/* @MEDIA@ */,VERSION=/* @CACHE_VERSION@ */;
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
