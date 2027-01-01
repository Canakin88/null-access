const osApps={desktop:'Mission Control',game:'Terminal',tasks:'Missions',contracts:'Contracts',upgrades:'Marketplace',studio:'Code Studio',campaign:'Investigation & Finance',bank:'NULL//BANK',academy:'Academy',dictionary:'Reference',intel:'Intel',feed:'Signals',profile:'Profile',filemanager:'Files',mailbox:'Mailbox',securechat:'Secure Chat',ossettings:'Settings'};
const osOpen=new Set(['desktop','game']);let osZ=110,osFolder='/home/rookie',osSelected='';const osMobile=matchMedia('(max-width:850px), (pointer:coarse) and (max-width:1100px)');let osPrefs={theme:'matrix',wall:'default'};osPrefs=cleanPrefs(safeRead(GUEST_KEYS.prefs)||(fCopyLegacy?safeRead(LEGACY_KEYS.prefs):null));
function osApply(){document.body.dataset.osTheme=osPrefs.theme;document.body.dataset.osWall=osPrefs.wall;$('osTheme').value=osPrefs.theme;$('osWall').value=osPrefs.wall;try{if(accountHydrating)return;if(accountSlot){window.NullAccountCheckpoint?.();return;}localStorage.setItem(GUEST_KEYS.prefs,JSON.stringify(osPrefs))}catch(e){}}
function osButton(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
function osDockRender(){uiRenderDock()}
const coreView=setView;setView=uiNavigate;
function osRefresh(view){if(view==='desktop'){uiRenderHome();fMissionContext();}if(view==='campaign')p7RefreshFinance();if(view==='bank')fRenderBank();if(view==='mailbox'){const host=$('osMail');host.replaceChildren();for(const m of missions.filter(x=>x.level<=save.level)){const card=document.createElement('article');card.className='upgrade';const h=document.createElement('h3');h.textContent='Case '+m.level+' — '+(m.title||m.name)+(save.completed.includes(m.level)?' [Completed]':' [Active]');const p=document.createElement('p');p.textContent=m.desc;card.append(h,p,osButton('Open task board',()=>setView('tasks')));host.append(card)}}if(view==='filemanager')osFilesRender()}
function osFilesRender(){const host=$('osFiles');host.replaceChildren();$('osPath').textContent=osFolder;const prefix=osFolder==='/'?'/':osFolder+'/';const q=$('osSearch').value.toLowerCase();const entries=new Map();for(const path of Object.keys(files)){if(!path.startsWith(prefix))continue;const rest=path.slice(prefix.length),name=rest.split('/')[0];if(!name||(! $('osHidden').checked&&name.startsWith('.'))||!name.toLowerCase().includes(q))continue;entries.set(name,rest.includes('/'))}for(const [name,dir] of [...entries].sort((a,b)=>Number(b[1])-Number(a[1])||a[0].localeCompare(b[0]))){host.append(osButton((dir?'[DIR] ':'[FILE] ')+name,()=>{const path=prefix+name;if(dir){osFolder=path;osFilesRender()}else{osSelected=path;$('osFileName').textContent=path;$('osPreview').textContent=files[path];$('osRead').disabled=false}}))}if(!entries.size)host.textContent='No matching entries.'}
$('osUp').onclick=()=>{osFolder=normalizePath(osFolder+'/..');osFilesRender()};$('osSearch').oninput=osFilesRender;$('osHidden').onchange=osFilesRender;$('osRead').onclick=()=>{if(osSelected){if(osSelected.startsWith('/code/python/')&&Object.hasOwn(c8Library.scripts,osSelected.split('/').at(-1))){c8Open(osSelected.split('/').at(-1));return}setView('game');$('command').value='cat '+osSelected;executeCommand()}};
uiInitWindows();

function osChat(who,msg){const p=document.createElement('p');p.textContent=who+' // '+msg;$('osChatLog').append(p)}osChat('RELAY','Secure training channel online. What do you need?');for(const [q,reply] of [['Current operation',()=>active().desc],['How do I proceed?',()=> 'Review your task board and use the terminal hint command.'],['Financial status',()=> 'Available funds: $'+save.cash.toLocaleString()+'. Next weekly bill: '+fMoney(fNextBill().amount)+'.'],['Programming help',()=> 'Open the Academy or Developer Studio for practice.']])$('osChatChoices').append(osButton(q,()=>{osChat('YOU',q);osChat('RELAY',reply())}));$('osTheme').onchange=()=>{osPrefs.theme=$('osTheme').value;osApply()};$('osWall').onchange=()=>{osPrefs.wall=$('osWall').value;osApply()};$('osResetLayout').onclick=()=>{document.querySelectorAll('.screenview').forEach(uiResetWindow);setView('desktop')};osMobile.addEventListener('change',()=>{if(osMobile.matches)document.querySelectorAll('.screenview').forEach(uiResetWindow);setView(save.currentView)});osApply();uiInit();
// Only data, never credentials or tokens, crosses this bridge.
function cleanPrefs(raw){return {theme:['matrix','amber','ice'].includes(raw?.theme)?raw.theme:'matrix',wall:['default','grid','plain'].includes(raw?.wall)?raw.wall:'default'}}
function cleanStudio(raw){const result={python:typeof raw?.python==='string'?raw.python:studioDefaults.python,sql:typeof raw?.sql==='string'?raw.sql:studioDefaults.sql};const scripts=c8CleanEdits(raw?.scripts);if(Object.keys(scripts).length)result.scripts=scripts;return result;}
function p8CleanBundle(raw,live=false){if(!record(raw)||raw.schema!==1||!record(raw.campaign)||!record(raw.studio)||!record(raw.prefs))throw Error('Unsupported or damaged checkpoint. No save has been replaced.');return {schema:1,campaign:cleanCampaign(raw.campaign,live),studio:cleanStudio(raw.studio),prefs:cleanPrefs(raw.prefs)};}
 function cleanBundle(raw){return p8CleanBundle(raw,false);}
 function p8PackBundle(raw){return p8BundleJSON(cleanBundle(raw),false);}
 function p8CurrentPayload(){return p8BundleJSON(p8CleanBundle(snapshot(),true),true);}
const snapshot=()=>({schema:1,campaign:save,studio:{...studioFiles,[studioLang]:$('stCode').value},prefs:osPrefs});
const guestStored=()=>({campaign:safeRead(GUEST_KEYS.campaign),studio:safeRead(GUEST_KEYS.studio),prefs:safeRead(GUEST_KEYS.prefs)});
const guestSnapshot=()=>{if(!accountSlot)return snapshot();const latest=guestStored(), prior=parkedGuestKeys||{}, parked=parkedGuest||freshSnapshot();return {schema:1,campaign:record(latest.campaign)&&JSON.stringify(latest.campaign)!==JSON.stringify(prior.campaign)?cleanCampaign(latest.campaign):parked.campaign,studio:record(latest.studio)&&JSON.stringify(latest.studio)!==JSON.stringify(prior.studio)?cleanStudio(latest.studio):parked.studio,prefs:record(latest.prefs)&&JSON.stringify(latest.prefs)!==JSON.stringify(prior.prefs)?cleanPrefs(latest.prefs):parked.prefs}};
const freshSnapshot=()=>({schema:1,campaign:cleanCampaign(null),studio:{...studioDefaults},prefs:cleanPrefs(null)});
function switchSlot(uid,raw,alias){
 const next=cleanBundle(raw);if(uid&&!accountSlot){parkedGuest=cleanBundle(snapshot());parkedGuestKeys=guestStored();}accountHydrating=true;
 try{
  studioStop('Runtime reset for operator change');uiStoryClose(false);storyQueue=[];uiResetPresentation();
  accountSlot=uid;acdSyncOwner();operatorAlias=alias||'rookie_01';$('operatorAlias').textContent=operatorAlias;
  save=next.campaign;studioFiles=next.studio;osPrefs=next.prefs;revisit=0;cwd='/home/rookie';connectedHost='';historyCursor=save.commands.length;
  studioLang='python';studioHint=0;$('stCode').value=studioFiles.python;$('stFile').textContent='analysis.py';$('stOut').textContent='';studioHighlight();osApply();
  p7ClearTerminal(true);$('command').value='';$('toastStack').replaceChildren();
  $('osChatLog').replaceChildren();osChat('RELAY','Secure training channel online. What do you need?');
  osFolder='/home/rookie';osSelected='';$('osSearch').value='';$('osPreview').textContent='';$('osFileName').textContent='Select a file';$('osRead').disabled=true;
  document.querySelectorAll('.screenview').forEach(uiResetWindow);
  osOpen.clear();osOpen.add('desktop');osOpen.add('game');printWelcome();render();setView(osApps[save.currentView]?save.currentView:'desktop');
  obPrepareIntro();if(!save.seen.includes(0)){storyQueue=[1];showStory(0)}else if(!save.seen.includes(Math.ceil(save.level/4)))showStory(Math.ceil(save.level/4));
 }finally{accountHydrating=false;}
 $('saveState').textContent=accountSlot?'account checkpoint':'saved locally';if(!accountSlot){parkedGuest=null;parkedGuestKeys=null;persist();studioSave();osApply();}
}
function resumeGuestStory(){if(accountSlot)return;obPrepareIntro();if(!save.seen.includes(0)){storyQueue=[1];showStory(0)}else if(!save.seen.includes(Math.ceil(save.level/4)))showStory(Math.ceil(save.level/4));persist()}
window.NullGameAccount=Object.freeze({resumeGuestStory,snapshot,guestSnapshot,freshSnapshot,cleanBundle,packBundle:p8PackBundle,currentPayload:p8CurrentPayload,switchSlot,slot:()=>accountSlot,saveStatus:text=>{$('saveState').textContent=text}});

p9Setup();p10Setup();printWelcome();render();if(fCopyLegacy&&!accountHydrating)studioSave();if(!restoringAccount)resumeGuestStory();setView(osApps[save.currentView]?save.currentView:'desktop');accountHydrating=false;$('bootWarning').hidden=true;
})();
