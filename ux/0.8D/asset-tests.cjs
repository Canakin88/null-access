'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module'),assert=require('node:assert/strict'),{resolveObjectURL}=require('node:buffer'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),web=path.join(root,'web/0.8D');
const html=fs.readFileSync(path.join(web,'index.html'),'utf8');
const inlined=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,f)=>f.includes('register-sw')?'':'<script>'+fs.readFileSync(path.join(web,f),'utf8')+'</script>');
const temp=path.join(__dirname,'.asset-test-web.html');fs.writeFileSync(temp,inlined);
const clone=x=>JSON.parse(JSON.stringify(x));let count=0;
function pass(s){count++;console.log('PASS',s)}
function fresh(webEdition=false,mobile=false,baseline=false){
 let build=webEdition?temp:path.join(root,baseline?'NULL_ACCESS_Build_0_7L.html':'NULL_ACCESS_Build_0_8D.html');
 let exposure=baseline?'startMatrix,uiStoryOpen,uiStoryClose':'startMatrix,stopMatrix,p10Visibility,p10MotionChanged,c8FilmPlay,c8Chapter:()=>c8Chapter,showStory,uiStoryOpen,uiStoryClose,uiSetMotion,p10MatrixActive:()=>p10MatrixActive';
 const src=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("matchMedia:()=>({matches:mobile,addEventListener(){}})","matchMedia:q=>({matches:q.includes('prefers-reduced-motion')?false:mobile,addEventListener(){}})")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("queueMicrotask,innerWidth:", "queueMicrotask,AbortController,fetch:async()=>({ok:false}),innerWidth:")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__p10={"+exposure+"};})();")+"),ctx");
 const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(src+'\nmodule.exports={env,Storage};',base);
 const {env,Storage}=mod.exports;
 const s={cash:35000,day:45,completed:Array.from({length:16},(_,i)=>i+1),level:17,seen:[0,1,2,3,4,5,6],states:{}};
 const e=env({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(s)]])),mobile});
 e.api=e.win.__p10;const v=e.id('c8FilmVideo');v.play=()=>{v.played=true;return Promise.resolve()};v.pause=()=>{v.paused=true};v.load=()=>{};v.hidden=true;
 let t=0,n=0;const frames=new Map(),timers=new Map(),stats={draws:0,glyphs:0,transforms:[]};
 Object.assign(e.ctx,{devicePixelRatio:2,setTimeout:(fn,ms)=>{timers.set(++n,{fn,at:t+ms});return n},clearTimeout:k=>timers.delete(k),requestAnimationFrame:fn=>{frames.set(++n,fn);return n},cancelAnimationFrame:k=>frames.delete(k)});
 const canvas=e.id('matrixBack');canvas.clientWidth=mobile?390:1440;canvas.clientHeight=800;
 canvas.getContext=()=>({fillRect(){stats.draws++},fillText(){stats.glyphs++},setTransform(...args){stats.transforms.push(args)}});
 e.stats=stats;e.frames=frames;e.rafTimers=timers;e.advance=ms=>{for(let end=t+ms;t<end;){t=Math.min(end,t+1000/60);for(const [k,x] of [...timers])if(x.at<=t){timers.delete(k);x.fn()}const next=[...frames];for(const [k,fn] of next){if(frames.delete(k))fn(t)}}};
 e.open=()=>{e.api.uiStoryOpen();e.api.startMatrix()};e.flush=async()=>{await new Promise(r=>setImmediate(r));await e.tick()};
 return e;
}
async function run(){
 for(const mobile of [false,true]){
  const old=fresh(false,mobile,true),next=fresh(false,mobile);old.open();next.open();old.advance(1000);next.advance(1000);
  console.log('ANIMATION',mobile?'mobile':'desktop',JSON.stringify({old:old.stats,new:next.stats}));assert.ok(next.stats.glyphs<old.stats.glyphs);assert.ok(next.stats.draws<= (mobile?11:21));assert.equal(next.stats.transforms[0][0],mobile?1:1.5);pass((mobile?'mobile':'desktop')+' capped animation work and pixel ratio');
  const before=next.stats.glyphs;next.ctx.document.visibilityState='hidden';next.api.p10Visibility();next.advance(1000);assert.equal(next.stats.glyphs,before);assert.equal(next.frames.size,0);pass('hidden '+(mobile?'mobile':'desktop')+' stops matrix');
  next.ctx.document.visibilityState='visible';next.api.p10Visibility();next.advance(250);assert.ok(next.stats.glyphs>before);next.api.uiStoryClose(false);let closed=next.stats.glyphs;next.advance(500);assert.equal(next.stats.glyphs,closed);assert.equal(next.frames.size,0);pass('foreground resumes; closing stops matrix');
 }
 let e=fresh();e.open();e.advance(200);e.api.uiSetMotion('reduce');let before=e.stats.glyphs;e.advance(1000);assert.equal(e.stats.glyphs,before);assert.equal(e.frames.size,0);pass('reduced-motion setting stops matrix immediately');
 e=fresh();e.ctx.fetch=()=>{throw Error('unexpected network')};e.api.showStory(1);await e.flush();let v=e.id('c8FilmVideo');assert.ok(v.src.startsWith('data:video/mp4;base64,'));assert.equal(v.hidden,false);assert.equal(e.api.p10MatrixActive(),false);pass('standalone plays embedded chapter without network');
 e.api.uiStoryClose(false);assert.equal(v.hidden,true);assert.equal(e.api.c8Chapter(),0);pass('standalone cleanup');
 e=fresh(true);let requests=[];e.ctx.fetch=async(f,opts)=>{requests.push({f,signal:opts.signal});return new Response(fs.readFileSync(path.join(web,f)),{headers:{'Content-Type':'video/mp4'}})};e.api.showStory(2);await e.flush();v=e.id('c8FilmVideo');assert.equal(requests.length,1);assert.match(requests[0].f,/chapter-2\./);assert.equal(resolveObjectURL(v.src).size,fs.statSync(path.join(web,requests[0].f)).size);assert.equal(e.api.p10MatrixActive(),false);const url=v.src;pass('web fetches exactly the selected chapter; video stops matrix');
 e.api.c8FilmPlay();await e.flush();assert.equal(requests.length,1);assert.equal(v.src,url);e.api.uiStoryClose(false);assert.equal(resolveObjectURL(url),undefined);pass('replay reuses blob; closing revokes it');
 e=fresh(true);let resolve,signal;e.ctx.fetch=(f,o)=>{signal=o.signal;return new Promise(r=>resolve=r)};e.api.showStory(3);e.api.uiStoryClose(false);assert.equal(signal.aborted,true);resolve(new Response('late film'));await e.flush();assert.equal(e.id('c8FilmVideo').hidden,true);pass('closing aborts film and rejects stale response');
 e=fresh(true);e.ctx.fetch=async()=>({ok:false});e.api.showStory(4);await e.flush();assert.match(e.id('c8ChapterStatus').textContent,/unavailable/i);assert.equal(e.id('storyArt').hidden,false);assert.equal(e.api.p10MatrixActive(),true);pass('offline film fallback preserves illustrated caption');
 e=fresh(true);requests=[];e.ctx.fetch=async(f)=>{requests.push(f);return new Response(fs.readFileSync(path.join(web,f)),{headers:{'Content-Type':'video/mp4'}})};e.api.uiSetMotion('reduce');e.api.showStory(5);await e.flush();assert.equal(requests.length,0);e.api.c8FilmPlay();await e.flush();assert.equal(requests.length,1);assert.equal(e.id('c8FilmVideo').hidden,false);pass('reduced-motion chapter requires explicit playback');
 e.ctx.document.visibilityState='hidden';e.api.p10Visibility();assert.equal(e.id('c8FilmVideo').paused,true);pass('backgrounding pauses active film');
 e=fresh(true);e.ctx.fetch=(f,o)=>{signal=o.signal;return new Promise(r=>resolve=r)};e.api.showStory(6);e.ctx.document.visibilityState='hidden';e.api.p10Visibility();assert.equal(signal.aborted,true);resolve(new Response('late'));await e.flush();assert.match(e.id('c8ChapterStatus').textContent,/paused/);pass('backgrounding aborts pending film');
 // Exact web asset bytes, hashes, manifest and module composition.
 const manifest=JSON.parse(fs.readFileSync(path.join(web,'manifest.webmanifest')));assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512']);for(const i of manifest.icons){const b=fs.readFileSync(path.join(web,i.src));assert.equal(b.readUInt32BE(16),parseInt(i.sizes));assert.equal(b.readUInt32BE(20),parseInt(i.sizes))}pass('PWA icon dimensions and manifest');
 for(const f of fs.readdirSync(path.join(web,'assets'))){const b=fs.readFileSync(path.join(web,'assets',f));assert.equal(crypto.createHash('sha256').update(b).digest('hex').slice(0,12),f.split('.').at(-2));if(f.endsWith('.mp4'))assert.deepEqual(b,fs.readFileSync(path.join(root,'missions/stage4e/films',f.split('.')[0]+'.mp4')))}pass('all hashed assets and original chapter films verified byte-for-byte');
 assert.ok(!html.includes('data:video/mp4;base64,'));assert.ok(!html.includes('<script>'));assert.ok(fs.readdirSync(path.join(root,'game-src/modules')).length===19&&fs.existsSync(path.join(root,'game-src/modules/13zzz-immersion.js'))&&fs.existsSync(path.join(root,'game-src/modules/13zz-engagement.js'))&&fs.existsSync(path.join(root,'game-src/modules/13z-onboarding.js')));pass('web shell does not inline game or videos; canonical modules exist');
 // Service worker event/cache harness.
 const listeners={},stores=new Map(),scope='https://test.example/game/web/0.8D/',network=[];let offline=false,claimed=false;
 const fetcher=async req=>{const url=typeof req==='string'?req:req.url;network.push(url);if(offline)throw Error('offline');return new Response(fs.readFileSync(path.join(web,url.slice(scope.length))))};
 const caches={async open(key){if(!stores.has(key))stores.set(key,new Map());const m=stores.get(key);return {async addAll(addresses){for(const u of addresses)m.set(u,await fetcher(u))},async match(u){return m.get(u)?.clone()},async put(u,res){m.set(u,res.clone())}}},async keys(){return [...stores.keys()]},async delete(k){return stores.delete(k)}};
 const self={registration:{scope},addEventListener:(n,f)=>listeners[n]=f,skipWaiting:async()=>{},clients:{claim:async()=>{claimed=true}}};
 vm.runInNewContext(fs.readFileSync(path.join(web,'sw.js'),'utf8'),{URL,Request,Response,self,caches,fetch:fetcher});
 async function event(n,args={}){let result;listeners[n]({...args,waitUntil:p=>result=p,respondWith:p=>result=p});return result===undefined?undefined:await result}
 await event('install');assert.equal(network.length,12);assert.equal(network.filter(f=>f.endsWith('.mp3')).length,4);assert.ok(!network.some(f=>f.endsWith('.mp4')));pass('offline shell precaches 12 files including four audio assets, no chapter films');
 stores.set('foreign-cache',new Map());stores.set('nullaccess-shell:'+scope+':old',new Map());await event('activate');assert.ok(claimed);assert.ok(stores.has('foreign-cache'));assert.ok(!stores.has('nullaccess-shell:'+scope+':old'));pass('activation only removes outdated same-scope cache');
 const req=(url,opts={})=>({request:{url,method:'GET',mode:'cors',headers:new Headers(),...opts}});
 const first=fs.readdirSync(path.join(web,'assets')).find(f=>f.startsWith('chapter-1.')),second=fs.readdirSync(path.join(web,'assets')).find(f=>f.startsWith('chapter-2.'));
 const video=scope+'assets/'+first;await event('fetch',req(video));const calls=network.length;offline=true;const cached=await event('fetch',req(video));assert.ok(cached.ok);assert.equal(network.length,calls);pass('requested film remains playable from cache offline');
 const page=await event('fetch',req(scope,{mode:'navigate'}));assert.ok((await page.text()).includes('NULL'));pass('offline navigation restores game shell');
 await assert.rejects(event('fetch',req(scope+'assets/'+second)),/offline/);pass('uncached film safely misses offline cache');
 for(const request of [req('https://www.gstatic.com/firebasejs/a.js'),req('https://cdn.jsdelivr.net/pyodide.js'),req(scope+'api/player'),req(video+'?token=secret'),req(video,{method:'POST'}),req(video,{headers:new Headers({Range:'bytes=0-1'})})])assert.equal(await event('fetch',request),undefined);pass('auth/CDN/API, unknown URLs, POST and Range bypass cache');
 console.log(count+' Stage 4/5 focused scenarios passed.');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.unlinkSync(temp));
