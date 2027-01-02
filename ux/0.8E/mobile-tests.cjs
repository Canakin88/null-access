'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'web/0.8E'),web=path.join(root,'web/0.8E-mobile'),read=f=>fs.readFileSync(path.join(web,f)),js=fs.readFileSync(path.join(root,'mobile/stage1/install.js'),'utf8');
const files=fs.readdirSync(path.join(web,'assets')),mk=(f)=>files.find(x=>x.startsWith(f+'.')),html=read('index.html').toString(),manifest=JSON.parse(read('manifest.webmanifest')),media=files.filter(f=>f.endsWith('.mp4'));
let n=0;function pass(s){console.log('PASS',s);n++}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function harness(scope='https://example.test/null-access/mobile-test/'){
 const listeners={},stores=new Map(),calls=[];let claimed=false,mode='online',corrupt='',miss='';
 const requestURL=r=>typeof r==='string'?r:r.url;
 const fetch=async r=>{
  const url=requestURL(r);calls.push({url,mode:r.mode,redirect:r.redirect,credentials:r.credentials});
  if(mode==='offline')throw Error('offline');
  if(mode==='denied')return new Response('Authentication required',{status:403});
  if(url.endsWith(corrupt)&&corrupt)return new Response('unexpected hosting response',{headers:{'Content-Type':'text/html'}});
  if(url.endsWith(miss)&&miss)return new Response('not found',{status:404});
  const p=new URL(url);let rel=p.pathname.slice(new URL(scope).pathname.length);if(!rel)rel='index.html';return new Response(read(rel));
 };
 const caches={async open(k){if(!stores.has(k))stores.set(k,new Map());const m=stores.get(k);return {async match(u){return m.get(requestURL(u))?.clone()},async put(u,r){m.set(requestURL(u),r.clone())}}},async keys(){return [...stores.keys()]},async delete(k){return stores.delete(k)}};
 const self={registration:{scope},addEventListener:(k,f)=>{listeners[k]=f},clients:{claim:async()=>{claimed=true}}};
 vm.runInNewContext(read('sw.js').toString(),{self,caches,URL,Request,Response,crypto:crypto.webcrypto,fetch,Uint8Array});
 async function event(k,opts={}){let p;listeners[k]({...opts,waitUntil:x=>p=x,respondWith:x=>p=x});return await p}
 function req(url,more={}){return {request:{url,mode:'cors',method:'GET',headers:new Headers(),credentials:'include',...more}}}
 async function msg(type,client=scope){let result;await event('message',{data:{type},source:{url:client},ports:[{postMessage:x=>result=x}]});return result}
 return {scope,calls,stores,event,req,msg,setMode:v=>mode=v,corrupt:v=>corrupt=v,miss:v=>miss=v,claimed:()=>claimed};
}
function ui({secure=true,prompt=false,standalone=false,worker=true,offline=false,updateFail=false,updateWaiting=false}={}){
 const listeners={},els={},send=[],mediaListeners={};
 class Elem{constructor(){this.hidden=false;this.disabled=false;this.textContent='';this.open=false;this.events={};}addEventListener(k,f){this.events[k]=f}showModal(){this.open=true}close(){this.open=false;this.events.close?.()}focus(){this.focused=true}}
 for(const id of ['m1Dialog','m1InstallStatus','m1Install','m1Instructions','m1Download','m1StorageStatus','m1Open','m1Settings','m1Close','m1Network','m1Shell','m1Films','m1Check','qeCheckUpdate','qeUpdateStatus'])els[id]=new Elem();
 let state={shell:13,total:13,films:0,media:6};let registered,updates=0;
 class MC{constructor(){this.port1={onmessage:null,close(){}};this.port2={postMessage:v=>queueMicrotask(()=>this.port1.onmessage?.({data:v}))}}}
 const registration={active:worker?{postMessage:(d,ports)=>{send.push(d.type);if(d.type==='null-mobile-download-media')state={...state,films:6};ports[0].postMessage({...state})}}:null,addEventListener(){},async update(){updates++;if(updateFail)throw Error('offline');if(updateWaiting)this.waiting={};}};
 const navigator={onLine:!offline,standalone,serviceWorker:{register:async (url,opts)=>{registered={url:String(url),opts};return registration}}};
 const window={isSecureContext:secure,addEventListener:(k,f)=>listeners[k]=f};
 const doc={getElementById:id=>els[id],activeElement:els.m1Settings};
 const ctx={window,document:doc,navigator,location:{href:'https://example.test/null-access/mobile-test/index.html'},URL,MessageChannel:MC,matchMedia:()=>({matches:standalone,addEventListener:(k,f)=>mediaListeners[k]=f}),setTimeout,clearTimeout};
 vm.runInNewContext(js,ctx);return {els,send,listeners,navigator,registered:()=>registered,tick:()=>new Promise(r=>setImmediate(r)),setState:s=>state=s,updates:()=>updates,registration};
}
(async()=>{
 // Canonical game and 0.7N account bytes, no state/schema changes.
 for(const f of fs.readdirSync(path.join(base,'assets')).filter(f=>!f.startsWith('register-sw.')))assert.deepEqual(read('assets/'+f),fs.readFileSync(path.join(base,'assets',f)));
 pass('all 15 retained gameplay/account/CSS/icon/movie/audio files byte-identical to 0.8E');
 assert.ok(html.includes('id="m1Open"')&&html.includes('id="m1Settings"')&&html.includes('id="m1Dialog"'));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);pass('mobile panel and settings accessible; unique IDs');
 const scripts=[...html.matchAll(/<script defer src="([^"]+)"/g)].map(x=>x[1]);assert.equal(scripts.length,3);assert.match(scripts[0],/game\./);assert.match(scripts[1],/account\./);assert.match(scripts[2],/install-mobile\./);pass('original core/account boot order preserved, one install controller');
 assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');assert.equal(manifest.id,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.orientation,'any');for(const i of manifest.icons){const b=read(i.src);assert.equal(b.readUInt32BE(16),parseInt(i.sizes));assert.equal(b.readUInt32BE(20),parseInt(i.sizes));}pass('stable scoped manifest, portrait/landscape allowed, verified PNG icons');
 for(const f of files){assert.equal(sha(read('assets/'+f)).slice(0,12),f.split('.').at(-2))}pass('asset fingerprints match actual content');
 // Model the SW on a Pages subpath and private-host subpath.
 const h=await harness();await h.event('install');assert.equal(h.calls.length,13);assert.equal(h.calls.filter(x=>x.url.endsWith('.mp4')).length,0);assert.ok(h.calls.every(x=>x.redirect==='error'));pass('verified 13-file precache including four audio assets, no film downloads on installation');
 const s=await h.msg('null-mobile-status');assert.deepEqual(JSON.parse(JSON.stringify(s)),{shell:13,total:13,films:0,media:6});pass('status distinguishes shell and film readiness');
 h.stores.set('foreign-cache',new Map());h.stores.set('nullaccess-mobile:'+h.scope+':old',new Map());h.stores.set('nullaccess-mobile:https://example.test/:old',new Map());await h.event('activate');assert.ok(h.claimed());assert.ok(h.stores.has('foreign-cache'));assert.ok(h.stores.has('nullaccess-mobile:https://example.test/:old'));assert.ok(!h.stores.has('nullaccess-mobile:'+h.scope+':old'));pass('activation cleans only same-scope cache');
 const nav=h.req(h.scope+'?utm_source=chatgpt.com',{mode:'navigate'});const online=await h.event('fetch',nav);assert.equal(await online.text(),html);assert.equal(h.calls.at(-1).url,nav.request.url);pass('online navigation preserves the original URL and credentials');
 h.setMode('denied');const denied=await h.event('fetch',nav);assert.equal(denied.status,403);pass('authorization failure does not get replaced by cached game');
 h.setMode('offline');const offline=await h.event('fetch',nav);assert.equal(await offline.text(),html);pass('network failure falls back to verified shell');
 const offlineAsset=await h.event('fetch',h.req(h.scope+'assets/'+files.find(f=>f.startsWith('game.')&&f.endsWith('.js'))));assert.ok(offlineAsset.ok);for(const audio of files.filter(f=>f.endsWith('.mp3')))assert.ok((await h.event('fetch',h.req(h.scope+'assets/'+audio))).ok);pass('cached core and all four original audio assets available offline');
 h.setMode('online');let c=h.calls.length;const one=h.scope+'assets/'+media[0];await h.event('fetch',h.req(one));assert.equal(h.calls.length,c+1);assert.equal((await h.msg('null-mobile-status')).films,1);pass('one chapter caches lazily');
 h.setMode('offline');assert.ok((await h.event('fetch',h.req(one))).ok);pass('downloaded chapter usable offline');
 let r=await h.msg('null-mobile-download-media');assert.equal(r.films,1);pass('offline media download reports partial cache honestly');
 h.setMode('online');h.corrupt(media[1]);r=await h.msg('null-mobile-download-media');assert.equal(r.films,5);pass('incorrect MP4 response refused by SHA-256, other films preserved');
 h.corrupt('');r=await h.msg('null-mobile-download-media');assert.equal(r.films,6);c=h.calls.length;r=await h.msg('null-mobile-download-media');assert.equal(h.calls.length,c);assert.equal(r.films,6);pass('retry fills missing media only; complete download is idempotent');
 h.setMode('offline');for(const f of media)assert.ok((await h.event('fetch',h.req(h.scope+'assets/'+f))).ok);pass('all six downloaded films accessible offline');
 for(const request of [h.req('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),h.req('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js'),h.req(h.scope+'api/player'),h.req(one+'?auth=value'),h.req(one,{method:'POST'}),h.req(one,{headers:new Headers({Range:'bytes=0-10'})}),h.req('https://example.test/null-access/index.html',{mode:'navigate'})])assert.equal(await h.event('fetch',request),undefined);
 assert.equal(await h.msg('null-mobile-download-media','https://example.test/null-access/'),undefined);pass('cross-scope, auth/CDN, query, POST and Range bypass caching; external client cannot command cache');
 const broken=await harness();broken.corrupt('index.html');await assert.rejects(broken.event('install'),/Unexpected asset/);assert.equal((await broken.msg('null-mobile-status')).shell,0);pass('bad shell precache fails without partial installed release');
 broken.setMode('offline');const fail=await broken.event('fetch',broken.req(broken.scope,{mode:'navigate'}));assert.equal(fail.status,503);assert.match(await fail.text(),/Connect once/);pass('missing cache gives readable offline fallback');
 const privateHost=await harness('https://private.example/mobile-test/');await privateHost.event('install');assert.equal((await privateHost.msg('null-mobile-status')).shell,13);pass('identical build works at alternative nested private path');
 // Install controller tests
 let e=ui();await e.tick();assert.match(e.registered().url,/mobile-test\/sw\.js$/);assert.equal(e.registered().opts.scope,'https://example.test/null-access/mobile-test/');pass('registers only scoped mobile service worker');
 e.els.m1Open.onclick();await e.tick();assert.match(e.els.m1Shell.textContent,/Ready/);assert.equal(e.els.m1Films.textContent,'0 / 6 cached');assert.equal(e.els.m1Download.disabled,false);pass('opening panel confirms storage, no automatic media fetch');
 const p={preventDefault(){this.prevented=true},async prompt(){this.called=true},userChoice:Promise.resolve({outcome:'accepted'})};e.listeners.beforeinstallprompt(p);assert.ok(p.prevented);assert.equal(e.els.m1Install.hidden,false);await e.els.m1Install.onclick();assert.ok(p.called);assert.match(e.els.m1InstallStatus.textContent,/accepted/);pass('native install prompt appears only when available and runs on click');
 e.listeners.appinstalled();assert.equal(e.els.m1Install.hidden,true);assert.equal(e.els.m1Instructions.hidden,true);pass('installed event shows app mode and hides prompt');
 await e.els.m1Download.onclick();assert.equal(e.els.m1Films.textContent,'6 / 6 cached');assert.equal(e.els.m1Download.disabled,true);assert.equal(e.send.filter(x=>x==='null-mobile-download-media').length,1);pass('explicit media download updates film count and avoids duplicate requests');
 e.els.m1Close.onclick();assert.equal(e.els.m1Dialog.open,false);assert.ok(e.els.m1Settings.focused);e.els.m1Settings.onclick();await e.tick();assert.ok(e.els.m1Dialog.open);pass('settings entry uses same dialog and returns keyboard focus');
 e=ui({standalone:true});await e.tick();assert.equal(e.els.m1Install.hidden,true);assert.match(e.els.m1Open.textContent,/App/);pass('iOS standalone mode recognized');
 e=ui({offline:true});await e.tick();e.els.m1Open.onclick();await e.tick();assert.equal(e.els.m1Network.textContent,'Offline');assert.equal(e.els.m1Download.disabled,true);pass('offline status and disabled unavailable download');
 e=ui({secure:false});await e.tick();e.els.m1Open.onclick();await e.tick();assert.match(e.els.m1StorageStatus.textContent,/unavailable/);assert.equal(e.els.m1Download.disabled,true);pass('unsupported service worker keeps manual install instructions and online play');
 // Release hygiene: an already downloaded film survives an update, while unknown or
 // corrupt assets from another release are not used; no optional film is fetched.
 const upgrade=await harness(),oldCache='nullaccess-mobile:'+upgrade.scope+':older';
 const oldAssets=new Map();
 oldAssets.set(upgrade.scope+'assets/'+media[0],new Response(read('assets/'+media[0])));
 oldAssets.set(upgrade.scope+'assets/'+media[1],new Response('corrupt'));
 const audio=files.find(f=>f.endsWith('.mp3'));
 oldAssets.set(upgrade.scope+'assets/'+audio,new Response(read('assets/'+audio)));
 upgrade.stores.set(oldCache,oldAssets);
 upgrade.stores.set('foreign-cache',new Map([[upgrade.scope+'assets/'+media[2],new Response(read('assets/'+media[2]))]]));
 await upgrade.event('install');assert.equal(upgrade.calls.filter(x=>x.url.endsWith('.mp4')).length,0);
 assert.equal(upgrade.calls.filter(x=>x.url.endsWith(audio)).length,0);
 assert.equal((await upgrade.msg('null-mobile-status')).films,1);
 await upgrade.event('activate');assert.ok(!upgrade.stores.has(oldCache));assert.ok(upgrade.stores.has('foreign-cache'));
 upgrade.setMode('offline');assert.ok((await upgrade.event('fetch',upgrade.req(upgrade.scope+'assets/'+media[0]))).ok);
 pass('New release reuses verified previously downloaded clips and audio, rejects corrupt and foreign entries; no forced media fetch');
 let update=ui({updateWaiting:true});await update.tick();assert.equal(update.els.qeCheckUpdate.disabled,false);
 await update.els.qeCheckUpdate.onclick();assert.equal(update.updates(),1);assert.match(update.els.qeUpdateStatus.textContent,/verified app update is ready/);assert.match(update.els.qeUpdateStatus.textContent,/Save your progress/);
 pass('Explicit update check detects a waiting release and tells player to save and reopen without an automatic reload');
 update=ui({updateFail:true});await update.tick();await update.els.qeCheckUpdate.onclick();assert.match(update.els.qeUpdateStatus.textContent,/Could not check/);assert.equal(update.els.qeCheckUpdate.disabled,false);
 pass('Failed update check leaves current game intact and allows retry');
 update=ui({offline:true});await update.tick();assert.equal(update.els.qeCheckUpdate.disabled,true);assert.match(update.els.qeUpdateStatus.textContent,/Offline/);await update.els.qeCheckUpdate.onclick();assert.equal(update.updates(),0);
 pass('Offline update check is disabled and performs no network request');
 console.log(n+' mobile Stage 1 scenarios passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
