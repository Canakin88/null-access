// Install only known local release files. No cloud-auth, database or runtime traffic is cached.
const SHELL=[{"path":"index.html","sha256":"49d4ee8ae00a5f966843cf89d5c7c13464d2a09de16f780f8c09ebe94247b21c"},{"path":"manifest.webmanifest","sha256":"bf60d8ef6e65ab6cabed3b60a810015189b2d07cffdf32fe0bc13f7d4e8301b7"},{"path":"assets/account.919381e53b98.js","sha256":"919381e53b98e7b1ff802da06ca1f5ee5541ab8e03bf1d05cff581db94235a8d"},{"path":"assets/game.4693558818d4.js","sha256":"4693558818d40be75ae8c479a01ec36a86a49955059fc86f8b90c66e4ce80794"},{"path":"assets/game.9834a2c6720a.css","sha256":"9834a2c6720a63b8ab21b65cdf4824acf8aedf372a9787c0c47c305670647182"},{"path":"assets/icon-192.4233e1bd5561.png","sha256":"4233e1bd55615950b7001299e52f9da788e259d9c854ff5c20ced395fffa6635"},{"path":"assets/icon-512.27b0b27d4791.png","sha256":"27b0b27d47917ff5525fa3ded6116ac379ca18f91c2d8a386915c05050fa7576"},{"path":"assets/mobile.164286376a65.css","sha256":"164286376a65fad702cba63c68914867125712712dd1399d33f8cb49c96181d5"},{"path":"assets/install-mobile.33442a665c2e.js","sha256":"33442a665c2e46c1f479852f369edebd5bf82e6f4bc0ffd0c37a5ef7b3da31cb"}],MEDIA=[{"path":"assets/chapter-1.30d0c886f159.mp4","sha256":"30d0c886f15902bd93a9cda6ff586ac5368973c01037a260b237308cf1fe8434"},{"path":"assets/chapter-2.dbb1ec3123e2.mp4","sha256":"dbb1ec3123e2007a71ac6cf6e72fd221ec209eaecfd27d6da02565f34ce892d0"},{"path":"assets/chapter-3.b4dc01bcaf3c.mp4","sha256":"b4dc01bcaf3c473340ab6d116410d8b8127f6778b3c02fcffd2a4b14861ce941"},{"path":"assets/chapter-4.c54e7fe56c83.mp4","sha256":"c54e7fe56c83ac65570bb8c131814771e35be86de6bbf8616e1fde4976339b25"},{"path":"assets/chapter-5.3d454176a1a4.mp4","sha256":"3d454176a1a4894e5776a00a5b991382591cffb21a379fffc6e9babd66f4093f"},{"path":"assets/chapter-6.6643faf380d6.mp4","sha256":"6643faf380d692a888932662dc1e6be03db5fd27e51c34022ea11049db45cd6c"}],VERSION="mobile1-08B-5b40acf7b9d6b177";
const SCOPE=new URL(self.registration.scope),PREFIX='nullaccess-mobile:'+SCOPE.href+':',CACHE=PREFIX+VERSION;
const address=f=>new URL(f,SCOPE).href;
const specs=new Map([...SHELL,...MEDIA].map(f=>[address(f.path),f]));
const entry=address('index.html');
const hex=bytes=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
async function verified(response,spec){
 if(!response.ok||response.status!==200||response.redirected||response.type==='opaque')return false;
 try{return hex(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))===spec.sha256;}catch{return false;}
}
async function download(spec,cache){
 const url=address(spec.path);
 if(await cache.match(url))return;
 const response=await fetch(new Request(url,{credentials:'same-origin',cache:'reload',redirect:'error'}));
 if(!await verified(response,spec))throw Error('Unexpected asset content: '+spec.path);
 await cache.put(url,response);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await Promise.all(SHELL.map(f=>download(f,cache)));}
 catch(e){await caches.delete(CACHE);throw e;}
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
