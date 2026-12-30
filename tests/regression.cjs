'use strict';
// Run with Node 18+. Executes both real inline scripts with a small DOM and fake Firebase SDK.
// No credentials, real network, browser engine or production Firebase project is required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const rootBuild=path.join(__dirname,'../NULL_ACCESS_Build_0_6_1.html');
const file=process.argv[2]||(fs.existsSync(rootBuild)?rootBuild:path.join(__dirname,'../dev/NULL_ACCESS_Build_0_6_1.html'));
const html=fs.readFileSync(file,'utf8'), scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const clone=x=>JSON.parse(JSON.stringify(x));
class Storage{constructor(map=new Map()){this.map=map}getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,String(v))}removeItem(k){this.map.delete(k)}}
function env({storage=new Storage(),backend=new Map(),initialUser=null,mobile=false,storageFail=false}={}){
 const els=new Map(),screenIds=new Set([...html.matchAll(/<section id="([^"]+)" class="screenview/g)].map(m=>m[1]));
 class Elem{
  constructor(id=''){this.id=id;this.children=[];this.handlers={};this.textContent='';this.innerHTML='';this.value='';this.hidden=false;this.disabled=false;this.style={};this.dataset={};this.className='';this.open=false;this.checked=false;this.classList={set:new Set(screenIds.has(id)?['screenview']:[]),contains(c){return this.set.has(c)},add(c){this.set.add(c)},remove(c){this.set.delete(c)},toggle(c,force){const yes=force??!this.set.has(c);yes?this.set.add(c):this.set.delete(c);return yes}}}
  // Support terminal trimming without changing the legacy mock's toast behavior.
  get firstElementChild(){return this.id==='terminal'?this.children[0]||null:null}
  removeChild(x){const i=this.children.indexOf(x);if(i<0)throw Error('Not a child');return this.children.splice(i,1)[0]}
  append(...x){this.children.push(...x)}appendChild(x){this.append(x);return x}prepend(x){this.children.unshift(x)}replaceChildren(...x){this.children=x;this.textContent='';this.innerHTML=''}remove(){}setAttribute(){}querySelectorAll(){return []}querySelector(){return null}focus(){}reportValidity(){return true}addEventListener(n,f){(this.handlers[n]??=[]).push(f)}dispatch(n,e={}){for(const f of this.handlers[n]||[])f({preventDefault(){},target:this,...e})}showModal(){this.open=true}close(){this.open=false}getContext(){return null}click(){this.onclick?.({preventDefault(){},target:this});this.dispatch('click');} 
 }
 for(const hit of html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g))els.set(hit[1],new Elem(hit[1]));
 els.set('hire05',new Elem('hire05'));els.get('story05').hidden=true;
 const id=x=>els.get(x)||null;
 const nav=new Elem('nav'),body=new Elem('body');
 const document={body,visibilityState:'visible',getElementById:id,querySelector(q){return q==='.nav'?nav:null},querySelectorAll(q){return q==='.screenview'?[...screenIds].map(id):[]},createElement:()=>new Elem(),createTextNode:t=>({textContent:t}),createDocumentFragment:()=>new Elem(),addEventListener(){}};
 const callbacks=[];const auth={currentUser:initialUser,authStateReady:async()=>{}};
 function change(u){auth.currentUser=u;for(const cb of callbacks)void cb(u);}
 const user=(uid,verified=true)=>({uid,emailVerified:verified,email:uid+'@test.example'});
 let verificationSent=0;let offline=false,failWrite=false;
 const app={getApps:()=>[],initializeApp:()=>({}),getApp:()=>({})};
 const a={getAuth:()=>auth,onAuthStateChanged(_a,cb){callbacks.push(cb);queueMicrotask(()=>cb(auth.currentUser));return()=>{}},GoogleAuthProvider:class{setCustomParameters(){}},signInWithPopup:async()=>{const u=user('google');change(u);return {user:u}},signInWithEmailAndPassword:async(_a,email)=>{const u=user(email.split('@')[0]);change(u);return {user:u}},createUserWithEmailAndPassword:async(_a,email)=>{const u=user(email.split('@')[0],false);change(u);return {user:u}},sendEmailVerification:async()=>{verificationSent++},reload:async()=>{},getIdToken:async()=>'',sendPasswordResetEmail:async()=>{},signOut:async()=>change(null)};
 const get=(k)=>({exists:()=>backend.has(k),data:()=>clone(backend.get(k))});
 const fsdk={getFirestore:()=>({}),doc:(_db,...parts)=>parts.join('/'),getDocFromServer:async key=>{if(offline)throw Object.assign(Error('offline'),{code:'unavailable'});return get(key)},serverTimestamp:()=>123,writeBatch(){const writes=[];return {set(k,v){writes.push([k,clone(v)])},async commit(){if(offline)throw Object.assign(Error('offline'),{code:'unavailable'});for(const [k] of writes)if(backend.has(k))throw Object.assign(Error('denied'),{code:'permission-denied'});for(const [k,v] of writes)backend.set(k,v)}}},runTransaction:async(_db,f)=>{if(offline||failWrite)throw Object.assign(Error('offline'),{code:'unavailable'});const writes=[];const r=await f({get:async k=>get(k),set:(k,v)=>writes.push([k,clone(v)])});for(const [k,v] of writes)backend.set(k,v);return r},updateDoc:async(k,v)=>backend.set(k,{...backend.get(k),...clone(v)})};
 const win={addEventListener(){}},timers=new Map();let n=0;
 const ctx={document,window:win,localStorage:storage,sessionStorage:new Storage(),console,matchMedia:()=>({matches:mobile,addEventListener(){}}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(fn,ms)=>{timers.set(++n,{fn,ms});return n},clearTimeout:k=>timers.delete(k),setInterval:()=>1,clearInterval(){},confirm:()=>true,navigator:{onLine:true},TextEncoder,crypto:{randomUUID:()=>Math.random().toString(36)},devicePixelRatio:1,URL,Blob,queueMicrotask,innerWidth:mobile?390:1440,innerHeight:900, fakeImport:async url=>url.includes('firebase-app')?app:url.includes('firebase-auth')?a:fsdk};
 if(storageFail)storage.setItem=()=>{throw Error('quota')};
 Object.assign(win,{document});Object.defineProperty(ctx,'window',{value:win});vm.createContext(ctx);
 vm.runInContext(scripts[0],ctx,{filename:'game-core.js'});
 if(scripts.length>1)vm.runInContext(scripts[1].replace(/import\(SDK\+/g,'fakeImport(SDK+'),ctx,{filename:'account-module.js'});
 return {ctx,win,id,storage,backend,auth,change,user,verificationSent:()=>verificationSent,offline:v=>offline=v,failWrite:v=>failWrite=v,timers,async tick(){for(let i=0;i<20;i++)await Promise.resolve()},run(cmd){id('command').value=cmd;id('commandForm').dispatch('submit')},async click(x){await id(x).onclick?.({preventDefault(){}});for(let i=0;i<20;i++)await Promise.resolve()},guest:()=>JSON.parse(storage.getItem('nullaccess_v05_save')),snapshot:()=>clone(win.NullGameAccount.snapshot())};
}
const results=[];
function pass(name){results.push(name);console.log('PASS',name)}
async function main(){
 const e=env();assert.equal(e.guest().cash,1000);assert.equal(e.guest().level,1);if(scripts.length===1){for(const cmd of ['pwd','ls','cat welcome.txt'])e.run(cmd);assert.deepEqual(e.guest().completed,[1]);assert.equal(e.guest().cash,1800);pass('original Build 0.6: quest 1 and local save');return}
 for(const cmd of ['pwd','ls','cat welcome.txt'])e.run(cmd);
 assert.deepEqual(e.guest().completed,[1]);assert.equal(e.guest().cash,1800);assert.equal(e.guest().day,4);pass('guest quest, balance, calendar and original save key');
 e.id('stCode').value='print("guest")';e.id('stCode').oninput();e.id('stSql').onclick();e.id('stCode').value='SELECT 42;';e.id('stCode').oninput();e.id('osTheme').value='amber';e.id('osTheme').onchange();
 const guestBefore=clone(e.guest());assert.equal(e.snapshot().studio.sql,'SELECT 42;');
 await e.click('accountOpen');await e.tick();e.id('acEmail').value='alpha@test.example';e.id('acPassword').value='test12345';await e.click('acRegister');await e.tick();
 assert.equal(e.verificationSent(),1);assert.equal(e.id('acVerify').hidden,false);assert.equal(e.backend.size,0);assert.equal(e.win.NullGameAccount.slot(),null);pass('email registration blocks private profile/cloud before verification');
 e.auth.currentUser.emailVerified=true;await e.click('acCheck');await e.tick();assert.equal(e.id('acProfile').hidden,false);
 e.id('acAlias').value='NIGHT_01';e.id('acAvatar').value='raven';e.id('acProfileForm').onsubmit({preventDefault(){}});await e.tick();
 assert.equal(e.backend.get('aliases/night_01').uid,'alpha');assert.equal(e.backend.get('players/alpha').visibility,'private');assert.equal(e.id('acMigration').hidden,false);pass('lowercase alias reservation and private profile');
 await e.click('acImport');await e.tick();assert.equal(e.win.NullGameAccount.slot(),'alpha');assert.deepEqual(e.snapshot().campaign.completed,[1]);assert.equal(e.snapshot().studio.python,'print("guest")');assert.equal(e.snapshot().studio.sql,'SELECT 42;');assert.equal(e.snapshot().prefs.theme,'amber');assert.equal(e.backend.get('players/alpha/saves/campaign').revision,1);assert.deepEqual(e.guest(),guestBefore);pass('guest migration copies campaign, code and desktop without overwriting guest');
 e.run('cat /var/log/access.log');e.run('grep ghost_admin /var/log/access.log');e.run('submit ghost_admin');await e.click('acSave');await e.tick();
 assert.deepEqual(e.snapshot().campaign.completed,[1,2]);assert.equal(e.backend.get('players/alpha/saves/campaign').revision,2);assert.deepEqual(e.guest(),guestBefore);pass('account quest progression and manual cloud revision');
 e.id('stCode').value='print("account edit")';e.id('stCode').oninput();const scheduled=[...e.timers.values()].find(x=>x.ms===2500);assert.ok(scheduled);scheduled.fn();await e.tick();assert.equal(e.backend.get('players/alpha/saves/campaign').revision,3);pass('debounced automatic cloud save');
 const reloaded=env({storage:e.storage,backend:e.backend,initialUser:e.user('alpha')});await reloaded.tick();
 assert.equal(reloaded.win.NullGameAccount.slot(),'alpha');assert.equal(reloaded.snapshot().studio.python,'print("account edit")');assert.equal(reloaded.guest().cash,guestBefore.cash);pass('persisted authentication automatically restores account after refresh');

 e.id('acAvatarEdit').value='nova';await e.click('acSaveAvatar');await e.tick();assert.equal(e.backend.get('players/alpha').avatar,'nova');
 const device2=env({backend:e.backend,initialUser:e.user('alpha'),mobile:true});device2.storage.setItem('nullaccess_061_account_session','1');await device2.click('accountOpen');await device2.tick();
 assert.equal(device2.win.NullGameAccount.slot(),'alpha');assert.deepEqual(device2.snapshot().campaign.completed,[1,2]);assert.equal(device2.snapshot().studio.python,'print("account edit")');assert.equal(device2.id('acAvatarIcon').textContent,'✦');pass('second device resumes cloud checkpoint and avatar (mobile-mode fixture)');
 device2.run('pwd');await device2.click('acSave');await device2.tick();assert.equal(e.backend.get('players/alpha/saves/campaign').revision,4);
 e.run('ls');await e.click('acSave');await e.tick();assert.equal(e.id('acConflict').hidden,false);assert.equal(e.backend.get('players/alpha/saves/campaign').revision,4);pass('stale device cannot silently overwrite newer cloud revision');
 await e.click('acUseCloud');await e.tick();assert.equal(e.id('acActive').hidden,false);assert.equal(e.snapshot().campaign.commands.at(-1),'pwd');pass('explicit cloud conflict resolution');
 e.offline(true);e.run('ls');await e.click('acSave');await e.tick();assert.match(e.id('saveState').textContent,/cloud unavailable/);await e.click('acSignOut');await e.tick();assert.equal(e.win.NullGameAccount.slot(),null);assert.deepEqual(e.guest().completed,[1]);assert.equal(e.snapshot().studio.python,'print("guest")');pass('offline failure keeps account checkpoint and sign-out restores independent guest');
 e.offline(false);e.change(e.user('alpha'));await e.tick();assert.equal(e.win.NullGameAccount.slot(),'alpha');assert.equal(e.snapshot().campaign.commands.at(-1),'ls');pass('unsynced account checkpoint resumes after sign-out/sign-in');
 await e.click('acSave');await e.tick();await e.click('acSignOut');await e.tick();await e.click('accountOpen');await e.click('acGoogle');await e.tick();
 assert.equal(e.id('acProfile').hidden,false);e.id('acAlias').value='night_01';e.id('acProfileForm').onsubmit({preventDefault(){}});await e.tick();assert.match(e.id('acStatus').textContent,/Alias unavailable/);assert.equal(e.backend.get('aliases/night_01').uid,'alpha');e.id('acAlias').value='second';e.id('acProfileForm').onsubmit({preventDefault(){}});await e.tick();await e.click('acFresh');await e.tick();assert.equal(e.win.NullGameAccount.slot(),'google');assert.equal(e.snapshot().campaign.cash,1000);assert.equal(e.snapshot().studio.python.includes('guest'),false);pass('Google auth flow, duplicate alias rejection and fresh second-account isolation');
 const corrupt=env({storage:new Storage(new Map([['nullaccess_v05_save','{"cash":1000,"history":[{"amount":"<script>"}],"states":{"1":{"pwd":"bad","ls":true}},"ledger":[{"day":1,"amount":2,"label":"<img src=x onerror=alert(1)>"}]}']]))});
 assert.equal(corrupt.snapshot().campaign.history.length,0);assert.equal(corrupt.snapshot().campaign.states['1'].pwd,undefined);assert.equal(corrupt.snapshot().campaign.states['1'].ls,true);assert.match(corrupt.id('campaignData').innerHTML,/&lt;img/);assert.doesNotMatch(corrupt.id('campaignData').innerHTML,/<img/);pass('corrupt save normalization and HTML escaping');
 const localOnly=env({storageFail:true});for(const cmd of ['pwd','ls','cat welcome.txt'])localOnly.run(cmd);assert.deepEqual(localOnly.snapshot().campaign.completed,[1]);assert.equal(localOnly.snapshot().campaign.cash,1800);pass('guest gameplay remains available when browser storage fails');
 const rootOriginal=path.join(__dirname,'../NULL_ACCESS_Build_0_6.html');const originalPath=fs.existsSync(rootOriginal)?rootOriginal:path.join(__dirname,'../source/NULL_ACCESS_Build_0_6.html');if(fs.existsSync(originalPath)){const old=fs.readFileSync(originalPath,'utf8');for(const marker of ['const missions=[','const extra=','const workerSource=','const stories=','function advanceDay(']){const l=old.split('\n').find(x=>x.startsWith(marker)),r=html.split('\n').find(x=>x.startsWith(marker));assert.equal(r,l,marker+' unchanged');}pass('original quest definitions, runtime worker, story and expense function unchanged');}
 console.log(results.length+' focused regression scenarios passed (simulated DOM and Firebase).');
}
main().catch(e=>{console.error(e);process.exit(1)});
