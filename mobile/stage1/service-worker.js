// Install only known local release files. No cloud-auth, database or runtime traffic is cached.
const SHELL=/* @SHELL@ */,MEDIA=/* @MEDIA@ */,VERSION=/* @VERSION@ */;
const SCOPE=new URL(self.registration.scope),PREFIX='nullaccess-mobile:'+SCOPE.href+':',CACHE=PREFIX+VERSION;
const address=f=>new URL(f,SCOPE).href;
const specs=new Map([...SHELL,...MEDIA].map(f=>[address(f.path),f]));
const entry=address('index.html');
const hex=bytes=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
async function verified(response,spec){
 if(!response.ok||response.status!==200||response.redirected||response.type==='opaque')return false;
 try{return hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))===spec.sha256;}catch{return false;}
}
// Retain already downloaded immutable media and shell assets across releases.
// Never trust old cache bytes without validating the new release's digest.
async function reuse(spec,cache,previous){
 for(const old of previous){
  try{const candidate=await old.match(address(spec.path));if(candidate&&await verified(candidate,spec)){await cache.put(address(spec.path),candidate);return true;}}catch{}
 }
 return false;
}
async function download(spec,cache,previous=[]){
 const url=address(spec.path);
 if(await cache.match(url))return;
 if(await reuse(spec,cache,previous))return;
 const response=await fetch(new Request(url,{credentials:'same-origin',cache:'reload',redirect:'error'}));
 if(!await verified(response,spec))throw Error('Unexpected asset content: '+spec.path);
 await cache.put(url,response);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const previous=[];
 try{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)previous.push(await caches.open(key));}catch{}
 try{await Promise.all(SHELL.map(f=>download(f,cache,previous)));}
 catch(e){await caches.delete(CACHE);throw e;}
 // Copy optional cached films only; never fetch films as part of installation.
 await Promise.all(MEDIA.map(f=>reuse(f,cache,previous)));
 // Wait for older clients to close; never forcibly reload an active coding session.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
async function navigation(request){
 // Respect hosting authentication, redirects and explicit HTTP errors online. Use the verified
 // local app shell only when the network request throws.
 try{return await fetch(request);}
 catch{
  try{const cached=await (await caches.open(CACHE)).match(entry);if(cached)return cached;}catch{}
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline</title><body style="background:#070b10;color:#d8e8ed;font:16px system-ui;padding:24px"><h1>NULL//ACCESS is offline</h1><p>Connect once to prepare the game shell. Your local and cloud checkpoints have not been reset.</p></body>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
 }
}
async function ownAsset(request,spec){
 let cache;
 try{cache=await caches.open(CACHE);const saved=await cache.match(request.url);if(saved)return saved;}catch{}
 const response=await fetch(request);
 if(cache&&await verified(response,spec)){try{await cache.put(request.url,response.clone());}catch{}}
 return response;
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||req.headers.has('Range'))return;
 const url=new URL(req.url);if(url.origin!==SCOPE.origin)return;
 if(req.mode==='navigate'&&(url.pathname===SCOPE.pathname||url.pathname===new URL('index.html',SCOPE).pathname)){
  event.respondWith(navigation(req));return;
 }
 // No query strings or cross-origin writes; filenames are exact, immutable release assets.
 const spec=specs.get(url.href);if(spec)event.respondWith(ownAsset(req,spec));
});
async function report(cache){
 const tally=async list=>(await Promise.all(list.map(f=>cache.match(address(f.path))))).filter(Boolean).length;
 return {shell:await tally(SHELL),total:SHELL.length,films:await tally(MEDIA),media:MEDIA.length};
}
self.addEventListener('message',event=>{
 const type=event.data?.type,port=event.ports?.[0];
 if(!port||!['null-mobile-status','null-mobile-download-media'].includes(type)||!event.source?.url)return;
 const client=new URL(event.source.url);if(client.origin!==SCOPE.origin||!client.pathname.startsWith(SCOPE.pathname))return;
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(CACHE);
   if(type==='null-mobile-download-media')for(const spec of MEDIA){try{await download(spec,cache)}catch{}}
   port.postMessage(await report(cache));
  }catch{port.postMessage({shell:0,total:SHELL.length,films:0,media:MEDIA.length});}
 })());
});
