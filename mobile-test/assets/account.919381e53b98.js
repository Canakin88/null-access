
(()=>{
'use strict';
const game=window.NullGameAccount;
if(!game)return;
const $=id=>document.getElementById(id);
const dialog=$('accountDialog'), sections=['Login','Verify','Profile','Migration','Active','Conflict','Recovery'];
const avatars={ghost:'◈',cipher:'⬡',raven:'◆',pulse:'⊕',spectre:'◉',nova:'✦'};
const MARKER='nullaccess_07_account_session', CACHE='nullaccess_07_checkpoint_';
const SDK='https://www.gstatic.com/firebasejs/13.5.1/';
const config={apiKey:'AIzaSyBIS1kPoQJi9iuBJPKZBC9_TigrcLE3EPc',authDomain:'null-access.firebaseapp.com',projectId:'null-access',storageBucket:'null-access.firebasestorage.app',messagingSenderId:'1027155475236',appId:'1:1027155475236:web:a6f9cab96a4891500f91b1'};
const aliasPattern=/^[a-z0-9_-]{3,20}$/;
const maxBytes=200000;
let modules,auth,db,loading,unsubscribe,session=null,profile=null,remoteConflict=null,legacyCopy=null,user=null,mode='Login',busy=false,epoch=0,sendAt=0,autoTimer,saveInFlight=null,firstDirtyAt=0;
let tabId;
try{tabId=sessionStorage.getItem('nullaccess_07_tab')||crypto.randomUUID();sessionStorage.setItem('nullaccess_07_tab',tabId)}catch(e){tabId=Math.random().toString(36).slice(2)}
const localGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const localSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const localRemove=k=>{try{localStorage.removeItem(k)}catch(e){}};
const stringify=v=>JSON.stringify(v);
const checkpointKey=(uid,tab=false)=>CACHE+uid+(tab?'_'+tabId:'');
function cache(uid){
 for(const k of [checkpointKey(uid,true),checkpointKey(uid)])try{
  const c=JSON.parse(localGet(k));if(c&&c.uid===uid&&typeof c.payload==='string'&&Number.isInteger(c.revision)&&c.revision>=0&&typeof c.dirty==='boolean'&&validProfile(c.profile)){decode(c.payload,false);if(k===checkpointKey(uid,true)&&!c.dirty)continue;return c;}
 }catch(e){}
 return null;
}
function writeCache(s){
 const item=stringify({uid:s.uid,profile:s.profile,payload:s.payload,revision:s.revision,dirty:s.dirty,tabId,savedAt:Date.now()});
 // Keep a per-tab dirty copy plus a browser-wide recovery copy. Clean tabs do not override another pending tab.
 const tabKey=checkpointKey(s.uid,true), sharedKey=checkpointKey(s.uid);
 const tabOk=localSet(tabKey,item);let sharedOk=false;
 try{const shared=JSON.parse(localGet(sharedKey));if(s.dirty||!shared?.dirty||shared.payload===s.payload||shared.tabId===tabId)sharedOk=localSet(sharedKey,item)}catch(e){sharedOk=localSet(sharedKey,item)}
 if(!s.dirty&&tabOk)localRemove(tabKey);
 return s.dirty?tabOk||sharedOk:sharedOk;
}
function validProfile(p){return !!p&&typeof p.alias==='string'&&aliasPattern.test(p.alias)&&Object.hasOwn(avatars,p.avatar)&&p.visibility==='private'}
function decode(payload,remote=true){if(typeof payload!=='string'||(remote&&new TextEncoder().encode(payload).length>maxBytes))throw Error('Checkpoint exceeds the supported size. No data has been replaced.');return game.cleanBundle(JSON.parse(payload))}
function pack(data){return game.packBundle(data)}
function summary(data){const c=data.campaign;return c.completed.length+'/20 quests · $'+c.cash.toLocaleString()+' · Day '+c.day}
function show(next){mode=next;for(const name of sections)$('ac'+name).hidden=name!==next;$('acSignOut').hidden=!user;$('acGuest').textContent=session?'Return to game':user?'Sign out and play as guest':'Continue as guest / close';$('acClose').disabled=busy;}
function status(msg,error=false){$('acStatus').textContent=msg;$('acStatus').dataset.error=String(error)}
function indicator(msg){game.saveStatus(msg);$('accountOpen').textContent=session?'ACCOUNT · '+session.profile.alias.toUpperCase():'ACCOUNT · GUEST';}
function openDialog(){if(!dialog.open)dialog.showModal();}
function closeDialog(){if(!busy)dialog.close()}
function setBusy(value){busy=value;for(const el of dialog.querySelectorAll('button,input,select'))el.disabled=value;if(!value)$('acClose').disabled=false;}
function errorText(e){
 const code=e?.code||'';
 const known={'auth/invalid-credential':'Email or password is incorrect.','auth/invalid-email':'Enter a valid email address.','auth/email-already-in-use':'This email is already registered. Sign in or reset your password.','auth/weak-password':'Choose a stronger password.','auth/popup-blocked':'The browser blocked the Google sign-in window. Open the game in Chrome or Safari and allow popups, or use email sign-in.','auth/popup-closed-by-user':'Google sign-in was cancelled.','auth/cancelled-popup-request':'Google sign-in was cancelled.','auth/unauthorized-domain':'This host is not authorized in Firebase Authentication. Use the authorized GitHub Pages URL.','auth/network-request-failed':'Authentication is unavailable; check your connection.','auth/account-exists-with-different-credential':'This email already uses another sign-in method. Sign in with that method first.','auth/too-many-requests':'Too many attempts. Wait and try again.','permission-denied':'Development cloud slot is not authorized. Your local checkpoint is retained; the original cloud campaign is untouched.','unavailable':'Cloud service unavailable. Your local checkpoint is retained.'};
 return known[code]||('Unable to complete the action'+(code?' ('+code+')':'')+'. Check your connection and account settings.');
}
function alive(token,u){return epoch===token&&auth?.currentUser?.uid===u.uid;}
function refs(uid){return {profile:modules.fs.doc(db,'players',uid),save:modules.fs.doc(db,'players',uid,'saves','campaign07'),legacy:modules.fs.doc(db,'players',uid,'saves','campaign')};}
function parseRemote(snap){
 if(!snap.exists())return null;
 const r=snap.data();
 if(r.schema!==1||!Number.isInteger(r.revision)||r.revision<1||typeof r.payload!=='string')throw Error('Invalid cloud checkpoint.');
 return {revision:r.revision,payload:r.payload,bundle:decode(r.payload)};
}
async function ensureSdk(){
 if(modules)return;
 if(loading)return loading;
 loading=(async()=>{
  const timeout=new Promise((_,reject)=>setTimeout(()=>reject(Error('Firebase connection timed out.')),15000));
  const [app,a,fs]=await Promise.race([Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]),timeout]);
  const instance=app.getApps().length?app.getApp():app.initializeApp(config);
  auth=a.getAuth(instance);db=fs.getFirestore(instance);
  // Default Firebase browser persistence resumes the authenticated user across page loads.
  modules={a,fs};
  unsubscribe=a.onAuthStateChanged(auth,u=>{void authChanged(u)},e=>{status(errorText(e),true);show('Recovery')});
  if(typeof auth.authStateReady==='function')await auth.authStateReady();
 })();
 try{await loading}catch(e){modules=null;throw e}finally{loading=null}
}
function showActive(){
 show('Active');$('acAliasLabel').textContent=session.profile.alias;$('acAvatarIcon').textContent=avatars[session.profile.avatar];$('acAvatarEdit').value=session.profile.avatar;
 $('acCloudSummary').textContent=summary(game.snapshot())+' · Cloud revision '+session.revision+(session.dirty?' · Local changes pending':'');
}
function showConflict(remote){
 remoteConflict=remote;clearTimeout(autoTimer);openDialog();show('Conflict');
 $('acConflictSummary').textContent='This device: '+summary(game.snapshot())+' (based on revision '+session.revision+'). Cloud: '+(remote?summary(remote.bundle)+' (revision '+remote.revision+')':'no checkpoint')+'.';
 $('acUseCloud').disabled=!remote;status('Cloud changed since this device last synchronized. Automatic upload paused.',true);indicator('cloud conflict · local copy kept');
}
function leaveSlot(){
 clearTimeout(autoTimer);firstDirtyAt=0;remoteConflict=null;
 if(session){checkpoint(false);const guest=game.guestSnapshot();session=null;game.switchSlot(null,guest,'rookie_01')}
 profile=null;indicator('guest · saved locally');
}
async function authChanged(u){
 if(user?.uid===u?.uid&&session)return;
 const token=++epoch;
 if(session&&session.uid!==u?.uid)leaveSlot();
 user=u;show(u?'Recovery':'Login');
 if(!u){localRemove(MARKER);profile=null;status('Guest mode. Your progress stays on this device.');return;}
 localSet(MARKER,'1');
 openDialog();
 if(!u.emailVerified){show('Verify');status('Email verification required. Cloud writes are disabled until verified.');return;}
 await connectAccount(u,token);
}
async function connectAccount(u,token=epoch){
 if(!alive(token,u))return;
 show('Recovery');$('acRecoveryText').textContent='Connecting to the private operator profile…';$('acOffline').hidden=true;status('Checking account and cloud checkpoint…');
 try{
  const p=await modules.fs.getDocFromServer(refs(u.uid).profile);
  if(!alive(token,u))return;
  if(!p.exists()){profile=null;show('Profile');status('Verified identity. Choose a unique alias to create your profile.');return}
  profile=p.data();if(!validProfile(profile))throw Error('Invalid profile');
  let remote=null,cloudBlocked=false;
  try{remote=parseRemote(await modules.fs.getDocFromServer(refs(u.uid).save))}catch(e){if(e.code!=='permission-denied')throw e;cloudBlocked=true}
  if(cloudBlocked&&cache(u.uid)){const cached=cache(u.uid);activate(u,profile,cached.payload,cached.revision,cached.dirty,{pause:true});status('Development cloud slot not authorized yet. Account copy stays on this device.',true);return}

  if(!alive(token,u))return;
  const cached=cache(u.uid);
  if(cached?.dirty){
   if(remote&&cached.payload===remote.payload){activate(u,profile,remote.payload,remote.revision,false);return;}
   activate(u,profile,cached.payload,cached.revision,true,{pause:true});
   if(cached.revision===(remote?.revision||0)){remoteConflict=null;showActive();status('Recovered unsynchronized local changes.');schedule();}else showConflict(remote);
   return;
  }
  if(remote){activate(u,profile,remote.payload,remote.revision,false);return;}
  if(cached){show('Recovery');$('acRecoveryText').textContent='The cloud checkpoint is missing. You can recover the local account copy, or retry.';$('acOffline').hidden=false;status('Cloud checkpoint missing; no automatic replacement.',true);return}
  legacyCopy=null;
  try{const old=await modules.fs.getDocFromServer(refs(u.uid).legacy);if(old.exists()){const v=old.data();if(v.schema===1&&typeof v.payload==='string')legacyCopy=JSON.parse(v.payload)}}catch(e){}
  if(!alive(token,u))return;
  show('Migration');$('acImportLegacy').hidden=!legacyCopy;$('acGuestSummary').textContent=summary(game.guestSnapshot());
  status(cloudBlocked?'Build 0.7 cloud rules are not authorized yet. You can start or copy a private local account checkpoint; no old cloud data will be overwritten.':'Profile ready. Choose how to start your separate 0.7 checkpoint.',cloudBlocked);

 }catch(e){
  if(!alive(token,u))return;
  show('Recovery');const cached=cache(u.uid);$('acRecoveryText').textContent='Could not read the cloud checkpoint. Guest progress is untouched.';$('acOffline').hidden=!cached;status(errorText(e),true);
 }
}
function activate(u,p,payload,revision,dirty,{pause=false}={}){
 if(auth?.currentUser?.uid!==u.uid||!u.emailVerified)return;
 const data=decode(payload,false);const s={uid:u.uid,profile:p,payload,revision,dirty};
 session=s;profile=p;remoteConflict=null;firstDirtyAt=0;clearTimeout(autoTimer);
 game.switchSlot(s.uid,data,p.alias);
 // Normalization and opening cinematic may change a snapshot. Preserve the authoritative revision.
 const current=game.currentPayload();if(current!==s.payload){s.payload=current;s.dirty=true;}
 const ok=writeCache(s);s.localOk=ok;showActive();status(dirty?'Account checkpoint restored on this device.':'Cloud checkpoint restored.');indicator(s.dirty?(ok?'local checkpoint · pending cloud':'pending cloud · local storage unavailable'):'cloud saved · r'+revision);
 if(!pause&&s.dirty)schedule();
}
function checkpoint(queue=true){
 const s=session;if(!s||game.slot()!==s.uid)return false;
 const payload=game.currentPayload();if(payload===s.payload){
  if(s.localOk===false)s.localOk=writeCache(s);
  return s.localOk!==false;
 }
 s.payload=payload;s.dirty=true;const ok=writeCache(s);s.localOk=ok;
 indicator(ok?'local checkpoint · pending cloud':'local storage unavailable · save to cloud');
 if(queue&&!remoteConflict&&mode!=='Conflict')schedule();
 return ok;
}
window.NullAccountCheckpoint=checkpoint;
function schedule(){
 if(!session?.dirty||remoteConflict||mode==='Conflict'||saveInFlight||auth?.currentUser?.uid!==session.uid)return;
 const now=Date.now();if(!firstDirtyAt)firstDirtyAt=now;clearTimeout(autoTimer);
 autoTimer=setTimeout(()=>{void flush()},Math.min(2500,Math.max(0,12000-(now-firstDirtyAt))));
}
class SaveConflict extends Error{constructor(remote){super('Revision conflict');this.remote=remote}}
async function flush(){
 const s=session;if(!s||auth?.currentUser?.uid!==s.uid||!auth.currentUser.emailVerified)return false;
 if(remoteConflict!==null||mode==='Conflict')return false;
 checkpoint(false);if(saveInFlight)return saveInFlight;
 if(!s.dirty){status('Cloud checkpoint is up to date.');return true}
 const payload=s.payload,expected=s.revision;
 if(new TextEncoder().encode(payload).length>maxBytes){status('Checkpoint is too large for cloud sync. Export a local backup; progress remains on this device.',true);indicator('cloud size limit · local copy retained');return false;}
 try{decode(payload,false);}catch(e){status('Checkpoint validation failed. Local copy retained; export a backup before reloading.',true);indicator('cloud validation failed · local copy retained');return false;}
 clearTimeout(autoTimer);firstDirtyAt=0;
 indicator('syncing…');
 const task=(async()=>{
  try{
   const next=await modules.fs.runTransaction(db,async tx=>{
    if(auth.currentUser?.uid!==s.uid||session!==s)throw Error('Operator changed');
    const remote=parseRemote(await tx.get(refs(s.uid).save));
    if((remote?.revision||0)!==expected){if(remote?.payload===payload)return remote.revision;throw new SaveConflict(remote)}
    if(auth.currentUser?.uid!==s.uid||session!==s)throw Error('Operator changed');
    tx.set(refs(s.uid).save,{schema:1,revision:expected+1,payload,updatedAt:modules.fs.serverTimestamp()});
    return expected+1;
   });
   if(session!==s||auth.currentUser?.uid!==s.uid)return false;
   s.revision=next;s.dirty=s.payload!==payload;s.localOk=writeCache(s);
   indicator(s.dirty?'local checkpoint · pending cloud':'cloud saved · r'+next);status(s.dirty?'Checkpoint saved; newer local changes are queued.':'Cloud checkpoint saved successfully.');if(mode==='Active')showActive();return true;
  }catch(e){
   if(session!==s)return false;
   if(e instanceof SaveConflict){showConflict(e.remote);return false;}
   indicator('cloud unavailable · local checkpoint');status(errorText(e),true);return false;
  }
 })();
 saveInFlight=task;
 const ok=await task;if(saveInFlight===task)saveInFlight=null;
 if(session===s&&ok&&s.dirty&&!remoteConflict)schedule();
 return ok;
}
function downloadBackup(){
 const data=session?game.snapshot():game.guestSnapshot();
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download='NULL_ACCESS_07_checkpoint.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function action(fn){if(busy)return;setBusy(true);try{await fn()}catch(e){status(errorText(e),true)}finally{setBusy(false);if(mode==='Conflict')$('acUseCloud').disabled=!remoteConflict;}}
async function openAccount(){
 openDialog();if(session){if(mode!=='Conflict')showActive();return}
 if(!modules){show('Login');status('Connecting to Firebase…');await action(async()=>{try{await ensureSdk();if(!auth.currentUser)status('Guest mode. Sign in or continue playing locally.')}catch(e){status('Firebase could not load. Guest play is still available. Try again with an internet connection.',true)}})}
 else if(user){if(!user.emailVerified){show('Verify')}else if(!['Profile','Migration','Recovery'].includes(mode))await connectAccount(user)}
 else show('Login');
}
$('accountOpen').onclick=openAccount;$('profileAccount').onclick=openAccount;
function closeOrGuest(){if(busy)return;if(session){closeDialog();return;}if(user){void doSignOut();return;}game.resumeGuestStory();closeDialog();}
$('acClose').onclick=closeOrGuest;$('acGuest').onclick=closeOrGuest;
dialog.addEventListener('cancel',e=>{e.preventDefault();closeOrGuest()});
function credentials(){return [$('acEmail').value.trim(),$('acPassword').value]}
$('acForm').onsubmit=e=>{e.preventDefault();void action(async()=>{const [email,password]=credentials();await ensureSdk();await modules.a.signInWithEmailAndPassword(auth,email,password);$('acPassword').value='';})};
$('acRegister').onclick=()=>{if(!$('acForm').reportValidity())return;void action(async()=>{const [email,password]=credentials();if(password.length<8){status('Use at least eight characters for a new account.',true);return;}await ensureSdk();const result=await modules.a.createUserWithEmailAndPassword(auth,email,password);$('acPassword').value='';await modules.a.sendEmailVerification(result.user);sendAt=Date.now();status('Verification email sent. Check your inbox and spam folder.');})};
$('acGoogle').onclick=()=>{void action(async()=>{await ensureSdk();const provider=new modules.a.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await modules.a.signInWithPopup(auth,provider);$('acPassword').value='';})};
$('acReset').onclick=()=>{if(!$('acEmail').reportValidity())return;void action(async()=>{await ensureSdk();await modules.a.sendPasswordResetEmail(auth,$('acEmail').value.trim());status('If this email has an account, password reset instructions will be sent.');})};
$('acResend').onclick=()=>void action(async()=>{if(!user||auth.currentUser?.uid!==user.uid)return;if(Date.now()-sendAt<60000){status('Wait one minute before resending.');return}await modules.a.sendEmailVerification(user);sendAt=Date.now();status('Verification message sent.')});
$('acCheck').onclick=()=>void action(async()=>{if(!user)return;const u=user,token=epoch;await modules.a.reload(u);await modules.a.getIdToken(u,true);if(!alive(token,u))return;if(!u.emailVerified){status('Email is not verified yet. Check the message and try again.',true);return}await connectAccount(u,token)});
$('acProfileForm').onsubmit=e=>{e.preventDefault();void action(async()=>{
 const u=user,token=epoch;if(!u?.emailVerified||!alive(token,u))return;
 const alias=$('acAlias').value.trim().toLowerCase(),avatar=$('acAvatar').value;if(!aliasPattern.test(alias)||!Object.hasOwn(avatars,avatar)){status('Choose a valid alias and avatar.',true);return}
 const p={alias,avatar,visibility:'private'};
 try{
  const batch=modules.fs.writeBatch(db);batch.set(modules.fs.doc(db,'aliases',alias),{uid:u.uid});batch.set(refs(u.uid).profile,{...p,createdAt:modules.fs.serverTimestamp(),updatedAt:modules.fs.serverTimestamp()});
  await batch.commit();
 }catch(e){if(e.code==='permission-denied'){status('Alias unavailable, or Firestore rules have not been published. Try another alias or verify the rules.',true);return;}throw e}
 if(alive(token,u)){profile=p;await connectAccount(u,token)}
})};
async function migrate(useGuest){
 const u=user;if(!u?.emailVerified||!profile||auth.currentUser?.uid!==u.uid||mode!=='Migration')return;
 const data=useGuest?game.guestSnapshot():game.freshSnapshot();
 activate(u,profile,pack(data),0,true);await flush();
}
$('acImportLegacy').onclick=()=>void action(async()=>{
 const u=user;if(!u?.emailVerified||!profile||!legacyCopy||mode!=='Migration'||auth?.currentUser?.uid!==u.uid)return;
 if(!confirm('Copy the legacy cloud campaign into the separate 0.7 account slot? The original stays unchanged.'))return;
 const data=game.cleanBundle(legacyCopy);legacyCopy=null;activate(u,profile,pack(data),0,true);await flush();
});
$('acImport').onclick=()=>void action(()=>migrate(true));$('acFresh').onclick=()=>void action(()=>migrate(false));
$('acSave').onclick=()=>void action(flush);
$('acSaveAvatar').onclick=()=>void action(async()=>{
 const s=session;if(!s||auth.currentUser?.uid!==s.uid)return;const avatar=$('acAvatarEdit').value;if(!Object.hasOwn(avatars,avatar))return;
 await modules.fs.updateDoc(refs(s.uid).profile,{avatar,updatedAt:modules.fs.serverTimestamp()});if(session!==s)return;s.profile={...s.profile,avatar};profile=s.profile;writeCache(s);showActive();status('Avatar saved.');
});
$('acReload').onclick=()=>void action(async()=>{
 const s=session;if(!s)return;checkpoint(false);const remote=parseRemote(await modules.fs.getDocFromServer(refs(s.uid).save));if(session!==s)return;
 if((remote?.revision||0)===s.revision){status('This device is on the latest cloud revision.');return}
 if(s.dirty){showConflict(remote);return}
 if(remote)activate(user,s.profile,remote.payload,remote.revision,false);else showConflict(null);
});
$('acBackup').onclick=downloadBackup;$('acConflictBackup').onclick=downloadBackup;
$('acUseCloud').onclick=()=>void action(async()=>{
 if(!session||!remoteConflict)return;
 if(!confirm('Replace this account’s local progress with the cloud checkpoint? The guest save is not affected. Export a backup first if needed.'))return;
 const s=session,r=remoteConflict;activate(user,s.profile,r.payload,r.revision,false);
});
$('acKeepLocal').onclick=()=>void action(async()=>{
 if(!session||mode!=='Conflict')return;
 if(!confirm('Use this device’s checkpoint and replace the cloud copy? Changes on the other device may be lost.'))return;
 session.revision=remoteConflict?.revision||0;session.dirty=true;remoteConflict=null;checkpoint(false);writeCache(session);showActive();await flush();
});
$('acRetry').onclick=()=>void action(async()=>{if(!modules)await ensureSdk();if(user?.emailVerified)await connectAccount(user);else if(user)show('Verify');else show('Login')});
$('acOffline').onclick=()=>void action(async()=>{const u=user,c=u&&cache(u.uid);if(!c||!u.emailVerified)return;activate(u,c.profile,c.payload,c.revision,c.dirty,{pause:true});status('Using this account’s local checkpoint. Cloud sync will retry when possible.');});
async function doSignOut(){return action(async()=>{
 if(session){checkpoint(false);await flush();if(session?.dirty){const kept=writeCache(session);if(!kept){status('Local storage is unavailable. Export the checkpoint before signing out.',true);return}if(!confirm('Cloud sync is pending. Sign out and keep the unsynced account checkpoint on this browser?'))return}}
 await modules.a.signOut(auth);$('acPassword').value='';if(session)leaveSlot();user=null;localRemove(MARKER);show('Login');status('Signed out. Guest progress restored.');game.resumeGuestStory();dialog.close();
})}
$('acSignOut').onclick=doSignOut;
window.addEventListener('online',()=>{if(session?.dirty&&!remoteConflict&&mode!=='Conflict')void flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&session){checkpoint(false);if(session.dirty&&!remoteConflict&&mode!=='Conflict')void flush()}});
window.addEventListener('pagehide',()=>{if(session)checkpoint(false)});
setInterval(()=>{if(session?.dirty&&!saveInFlight&&!remoteConflict&&mode!=='Conflict'&&navigator.onLine)void flush()},30000);
if(localGet(MARKER))void openAccount();
})();

