/* Stage 1: installation and verified shell/media status only. No game or account state writes. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),dialog=$('m1Dialog');
if(!dialog)return;
const status=$('m1InstallStatus'),install=$('m1Install'),guide=$('m1Instructions'),download=$('m1Download'),storage=$('m1StorageStatus');
const standalone=matchMedia('(display-mode: standalone)');
let promptEvent=null,registration=null,registerError=false,installedEvent=false,busy=false,serial=0,last=null,returnFocus=null,checkingUpdate=false;
const updateButton=$('qeCheckUpdate'),updateStatus=$('qeUpdateStatus');
function renderUpdate(message=''){
 if(!updateButton||!updateStatus)return;
 updateButton.disabled=checkingUpdate||!registration||navigator.onLine===false||typeof registration.update!=='function';
 const pending=registration?.waiting,installing=registration?.installing;
 updateStatus.textContent=message||(pending?'A verified app update is ready. Save your progress, close all open copies of NULL//ACCESS, then reopen. No reinstall or data clearing needed.':installing?'Preparing app files. Keep this connection available. Your current session will not be restarted.':registerError?'Update checks unavailable in this browser. Online play can still work.':navigator.onLine===false?'Offline. Connect to check for a new build.':registration?'No waiting update detected. Check for an update when connected.':'Checking update availability…');
}
if(updateButton)updateButton.onclick=async()=>{
 if(updateButton.disabled||checkingUpdate)return;
 checkingUpdate=true;renderUpdate('Checking for a newer verified release…');
 try{await registration.update();renderUpdate();}
 catch{renderUpdate('Could not check for updates. Your current game and saves were not changed. Try again when connected.');}
 finally{checkingUpdate=false;updateButton.disabled=!registration||navigator.onLine===false||typeof registration.update!=='function';}
};
function installed(){return installedEvent||standalone.matches||navigator.standalone===true;}
function updateInstall(){
 const active=installed();
 install.hidden=active||!promptEvent;
 guide.hidden=active;
 $('m1Open').textContent=active?'App / offline settings':'Install / app settings';
 status.textContent=active?'Running in installed app mode, or installed in this browser.':promptEvent?'Install this game directly from your browser.':'Use the browser instructions below. Installation availability depends on your browser.';
}
function network(){const online=navigator.onLine!==false;$('m1Network').textContent=online?'Online (browser reports)':'Offline';return online;}
function renderStorage(){
 const online=network();
 $('m1Shell').textContent=last?last.shell===last.total?'Ready on this device':last.shell+' / '+last.total+' cached':registerError?'Unavailable':'Not confirmed';
 $('m1Films').textContent=last?last.films+' / '+last.media+' cached':'Not confirmed';
 download.disabled=busy||!online||!registration?.active||!last||last.films===last.media;
 download.textContent=last&&last.films===last.media?'All chapter films cached':'Download all chapter films (300 KB)';
}
function send(type,timeout=10000){
 const target=registration?.active;
 if(!target)return Promise.reject(Error('Offline service worker is not active yet. Reload once while connected.'));
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel();let timer;
  const finish=(ok,value)=>{clearTimeout(timer);channel.port1.close();ok?resolve(value):reject(value)};
  timer=setTimeout(()=>finish(false,Error('No storage response yet. Try again while connected.')),timeout);
  channel.port1.onmessage=e=>{const v=e.data;if(v&&typeof v.shell==='number'&&typeof v.total==='number'&&typeof v.films==='number'&&typeof v.media==='number')finish(true,v);else finish(false,Error('Invalid offline storage response.'))};
  try{target.postMessage({type},[channel.port2]);}catch(e){finish(false,e);}
 });
}
async function refresh(){
 const ticket=++serial;
 if(busy)return;
 try{const result=await send('null-mobile-status');if(ticket!==serial)return;last=result;storage.textContent=last.shell===last.total?'Game shell verified in offline storage.':'Offline files are not complete yet.';}
 catch(e){if(ticket!==serial)return;last=null;storage.textContent=registerError?'Offline registration unavailable in this browser. Online play remains available.':String(e.message||e);}
 if(ticket===serial)renderStorage();
}
function onState(worker){worker?.addEventListener?.('statechange',()=>{renderUpdate();if(dialog.open&&worker.state==='activated')void refresh()});}
if('serviceWorker' in navigator&&window.isSecureContext){
 const scope=new URL('./',location.href);
 navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.href}).then(reg=>{
  registration=reg;onState(reg.installing);onState(reg.waiting);
  reg.addEventListener('updatefound',()=>{onState(reg.installing);renderUpdate();});renderUpdate();
  if(dialog.open)void refresh();
 }).catch(()=>{registerError=true;renderStorage();renderUpdate();});
}else{registerError=true;}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;updateInstall();});
window.addEventListener('appinstalled',()=>{installedEvent=true;promptEvent=null;updateInstall()});
standalone.addEventListener?.('change',updateInstall);
window.addEventListener('online',()=>{renderStorage();renderUpdate();if(dialog.open)void refresh()});
window.addEventListener('offline',()=>{renderStorage();renderUpdate()});
function openDialog(){returnFocus=document.activeElement;updateInstall();renderStorage();renderUpdate();if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}void refresh();}
$('m1Open').onclick=openDialog;$('m1Settings').onclick=openDialog;
$('m1Close').onclick=()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');returnFocus?.focus?.();};
dialog.addEventListener('close',()=>returnFocus?.focus?.());
$('m1Check').onclick=()=>void refresh();
install.onclick=async()=>{
 if(!promptEvent)return;
 const pending=promptEvent;promptEvent=null;install.hidden=true;
 try{await pending.prompt();const choice=await pending.userChoice;updateInstall();status.textContent=choice?.outcome==='accepted'?'Installation accepted. Open the new app icon after your browser completes installation.':'Installation cancelled. You may use the browser menu later.';}
 catch{updateInstall();status.textContent='Installation prompt unavailable. Use the browser menu.';}
};
download.onclick=async()=>{
 if(busy||download.disabled)return;
 busy=true;++serial;renderStorage();storage.textContent='Downloading the chapter films…';
 try{last=await send('null-mobile-download-media',120000);storage.textContent=last.films===last.media?'All chapter films verified in storage.':'Some films could not be stored. Reconnect and try again.';}
 catch(e){storage.textContent=String(e.message||e);}
 finally{busy=false;renderStorage();}
};
updateInstall();renderStorage();renderUpdate();
})();
