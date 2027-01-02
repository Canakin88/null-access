// 0.8D — cosmetic feedback and offline-capable original audio. No campaign writes.
const imAudioAssets=/* @AUDIO@ */;
const IM_PREF='nullaccess_08d_audio';
const imDefaults={music:false,effects:false,musicLevel:35,effectLevel:50};
let imPrefs={...imDefaults};
try{const p=JSON.parse(localStorage.getItem(IM_PREF)||'null');if(p){for(const k of ['music','effects'])if(typeof p[k]==='boolean')imPrefs[k]=p[k];for(const k of ['musicLevel','effectLevel'])if(Number.isFinite(p[k]))imPrefs[k]=Math.max(0,Math.min(100,Math.round(p[k])));}}catch{}
let imCtx=null,imMusicGain=null,imFxGain=null,imMusicNode=null,imArmed=false,imArmSerial=0,imMusicPending=false,imAudioError='',imPendingCue=null;
const imAudioBuffers=new Map(),imAudioRequests=new Map(),imAudioFailed=new Set(),imFxNodes=new Set();
const imContextClass=()=>window.AudioContext||window.webkitAudioContext;
const imHidden=()=>document.visibilityState==='hidden';
const imStoryOpen=()=>$('story05').open;
const imNarrating=()=>!!c7AudioOwner;
function imPrefsApply(write=false){
 $('imMusic').checked=imPrefs.music;$('imEffects').checked=imPrefs.effects;
 $('imMusicLevel').value=String(imPrefs.musicLevel);$('imEffectLevel').value=String(imPrefs.effectLevel);
 $('imMusicValue').textContent=imPrefs.musicLevel+'%';$('imEffectValue').textContent=imPrefs.effectLevel+'%';
 if(write)try{localStorage.setItem(IM_PREF,JSON.stringify(imPrefs));}catch{}
 imAudioStatus();
}
function imAudioStatus(){
 const desired=imPrefs.music||imPrefs.effects,on=desired&&imArmed&&imCtx?.state==='running';
 $('imAudioToggle').textContent=on?'Audio on':desired?'Enable audio':'Audio off';
 $('imAudioToggle').setAttribute('aria-pressed',String(on));
 $('imAudioToggle').setAttribute('aria-label',on?'Mute game audio':desired?'Enable game audio':'Enable music and effects');
 $('imAudioToggle').disabled=!imContextClass();$('imAudioPreview').disabled=!imContextClass()||!imPrefs.effects;
 $('imAudioState').textContent=!imContextClass()?'Game audio is unavailable in this browser. Visual feedback remains available.':imAudioError||(!desired?'Game audio is off.':!on?'Press Enable audio to start sound on this device.':imHidden()||imStoryOpen()?'Audio paused during cinematics or background activity.':imNarrating()?'Music quiet during narration.':'Audio ready.');
}
function imSetGain(node,value){
 if(!node||!imCtx)return;
 try{node.gain.setTargetAtTime(value,imCtx.currentTime,.035);}catch{node.gain.value=value;}
}
function imStopMusic(){const source=imMusicNode;imMusicNode=null;if(source){try{source.stop();}catch{}try{source.disconnect();}catch{}}}
function imStopEffects(){for(const s of imFxNodes){try{s.stop();}catch{}try{s.disconnect();}catch{}}imFxNodes.clear();}
function imStopAudio(){imStopMusic();imStopEffects();imPendingCue=null;}
// Fetch full local assets (not Range requests), so an installed PWA can use verified cached bytes.
function imGetAudio(key){
 if(imAudioBuffers.has(key))return Promise.resolve(imAudioBuffers.get(key));
 if(imAudioRequests.has(key))return imAudioRequests.get(key);
 if(imAudioFailed.has(key)||!imCtx||!Object.hasOwn(imAudioAssets,key))return Promise.resolve(null);
 const ctx=imCtx;
 const request=(async()=>{try{
  const response=await fetch(imAudioAssets[key]);if(!response.ok)throw Error('Audio unavailable');
  const decoded=await ctx.decodeAudioData(await response.arrayBuffer());if(!decoded||!decoded.duration)throw Error('Invalid audio');
  imAudioBuffers.set(key,decoded);return decoded;
 }catch{imAudioFailed.add(key);imAudioError='Some audio could not be loaded. Gameplay remains available; enable audio again to retry.';imAudioStatus();return null;}
 finally{imAudioRequests.delete(key);}})();
 imAudioRequests.set(key,request);return request;
}
const imCanMusic=()=>imArmed&&imPrefs.music&&imCtx?.state==='running'&&!imHidden()&&!imStoryOpen();
const imCanFx=()=>imArmed&&imPrefs.effects&&imCtx?.state==='running'&&!imHidden()&&!imStoryOpen()&&!imNarrating();
function imStartMusic(){
 if(imMusicNode||imMusicPending||!imCanMusic())return;
 imMusicPending=true;
 void imGetAudio('ambient').then(buffer=>{
  if(!buffer||!imCanMusic()||imMusicNode)return;
  try{const source=imCtx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(imMusicGain);source.start();imMusicNode=source;}
  catch{imAudioError='Music could not start. Audio can be enabled again.';imAudioStatus();}
 }).finally(()=>{imMusicPending=false;});
}
function imPlayCue(key){
 if(!['confirm','message','unlock'].includes(key)||!imCanFx())return false;
 const buffer=imAudioBuffers.get(key);if(!buffer)return false;
 // At most one cue at once. Rapid state changes never create an audio pile-up.
 imStopEffects();try{const s=imCtx.createBufferSource();s.buffer=buffer;s.connect(imFxGain);imFxNodes.add(s);
 s.onended=()=>{imFxNodes.delete(s);try{s.disconnect();}catch{}};s.start();return true;}
 catch{return false;}
}
function imSyncAudio(){
 if(imCtx){
  imSetGain(imMusicGain,imNarrating()?0:imPrefs.musicLevel/100);
  imSetGain(imFxGain,imPrefs.effectLevel/100);
  if(imCanMusic())imStartMusic();else imStopMusic();
  if(!imCanFx())imStopEffects();
  if(imHidden()||!imPrefs.effects)imPendingCue=null;
  if(imPendingCue&&imCanFx()){const cue=imPendingCue;imPendingCue=null;imPlayCue(cue);}
 }
 imAudioStatus();
}
async function imArm(){
 if(!imContextClass()||!(imPrefs.music||imPrefs.effects))return false;
 const serial=++imArmSerial;
 try{
  if(!imCtx){const C=imContextClass();imCtx=new C();imMusicGain=imCtx.createGain();imFxGain=imCtx.createGain();imMusicGain.connect(imCtx.destination);imFxGain.connect(imCtx.destination);imCtx.onstatechange=()=>imSyncAudio();}
  // Resume is issued inside the explicit user gesture; no automatic playback on fresh boot.
  const resume=imCtx.state==='running'?Promise.resolve():imCtx.resume();await resume;
  if(serial!==imArmSerial||!(imPrefs.music||imPrefs.effects))return false;
  imArmed=imCtx.state==='running';imAudioFailed.clear();imAudioError=imArmed?'':'Audio requires a browser gesture. Press Enable audio.';
  if(imPrefs.effects)for(const key of ['confirm','message','unlock'])void imGetAudio(key);
  imSyncAudio();return imArmed;
 }catch{if(serial===imArmSerial){imArmed=false;imAudioError='Audio could not start. Continue with visual feedback.';imAudioStatus();}return false;}
}
function imMute(){
 ++imArmSerial;imArmed=false;imPrefs.music=false;imPrefs.effects=false;imAudioError='';imStopAudio();imPrefsApply(true);
}
function imAudioToggle(){
 if(imArmed&&(imPrefs.music||imPrefs.effects)&&imCtx?.state==='running'){imMute();return;}
 if(!imPrefs.music&&!imPrefs.effects){imPrefs.music=true;imPrefs.effects=true;}imPrefsApply(true);void imArm();
}
function imChangePref(key,value){
 if(!Object.hasOwn(imDefaults,key))return;
 if(key==='music'||key==='effects'){
  imPrefs[key]=!!value;imPrefsApply(true);if(value)void imArm();else imSyncAudio();
 }else{const n=Number(value);if(!Number.isFinite(n))return;imPrefs[key]=Math.round(Math.min(100,Math.max(0,n)));imPrefsApply(true);imSyncAudio();}
}
async function imPreview(){
 if(!imPrefs.effects)return;
 if(await imArm()){const buffer=await imGetAudio('message');if(buffer)imPlayCue('message');}
}
// Story dispatches are deterministic and earned. No simulated contacts make demands, spend money or bypass validation.
const imDispatches=[
 ['RELAY','The line is open','You have a foothold in GHOST’s workspace. Keep the original files intact; we need a reliable trail.'],
 ['RELAY','A pattern, not a suspect','Good catch. Repeated failures deserve a closer look, but they do not prove who took GHOST.'],
 ['RELAY','The range answers','The node checks out. We have a stable source for the next piece of evidence.'],
 ['RELAY','First channel secured','The label is verified. I’m forwarding the incident channel; check the new briefing when you’re ready.'],
 ['RANGE DESK','Incident contained','Your record is clean. Keep the simulated incident separate from the actual GHOST investigation.'],
 ['RANGE DESK','Record cross-check','The database gives us a lead. Cross-check the account with the event records rather than relying on one row.'],
 ['RELAY','A repeatable trail','That script gives us a consistent method. Save your work; repeatable evidence matters more than a lucky result.'],
 ['ARCHIVIST','Fragment received','The ledger review is useful. I’m releasing the next archive in the case sequence.'],
 ['ARCHIVIST','Risk is a signal','The score is evidence for prioritisation, not a judgement. Hold on to the underlying event records.'],
 ['ARCHIVIST','Correlation accepted','Independent records now support a combined lead. Your dossier is taking shape.'],
 ['ARCHIVIST','Archive index matched','The project identifier matches the archive. It narrows the search; it is not a confirmed location.'],
 ['ARCHIVIST','Witness fragment secured','The shift marker has survived the archive. We need independent verification before relying on a further lead.'],
 ['RELAY','Ledger review accepted','The flagged total is repeatable. Keep that audit trail alongside the other records.'],
 ['RELAY','Account frequency verified','You found the recurring account from the data. Frequency on its own does not establish responsibility.'],
 ['ARCHIVIST','Facility marker recovered','The marker is a promising lead. We still need the remaining evidence before a handoff.'],
 ['RELAY','Relay fragment confirmed','The next channel is available. We are getting closer, but stay with the evidence.'],
 ['ARCHIVIST','Individual payment located','You isolated the correct flagged record. Its region is a lead, not a physical address.'],
 ['RELAY','Recovered transmission','The decoded message is now part of the dossier. Retain the original data for verification.'],
 ['RELAY','Final audit passed','The count reconciles. One more verified record remains before the final handoff.'],
 ['CROSS','Dossier received','The contact marker is verified. I can act only when the existing detective funding and debt conditions are met.']
];
let imOwner=null,imCompleted=new Set(),imBonuses=new Set(),imEvent=null,imNewQuest=0;
const imLastQuest=()=>missions.filter(m=>save.completed.includes(m.level)).at(-1)?.level||0;
function imLatestMessage(){
 const n=imLastQuest(),d=imDispatches[n-1];return n?{n,sender:d[0],subject:d[1],body:d[2]}:{n:0,sender:'RELAY',subject:'Waiting for your first finding',body:'Complete the first operation to receive an encrypted field update.'};
}
function imRenderArchive(){
 if(save.currentView!=='mailbox')return;
 const completed=missions.filter(m=>save.completed.includes(m.level)).reverse();
 uiSetMarkup('imInbox',completed.length?completed.map(m=>{const d=imDispatches[m.level-1];return '<article class="im-transmission"><div class="im-transmission-meta"><strong>'+escapeText(d[0])+'</strong><span>After Quest '+m.level+'</span></div><h4>'+escapeText(d[1])+'</h4><p>'+escapeText(d[2])+'</p></article>';}).join(''):'<p class="dim">No field transmissions yet. Complete a mission to receive your first update.</p>');
}
function imRenderLatest(){
 const d=imLatestMessage();
 $('imHomeSender').textContent=d.sender+' · '+(d.n?'Quest '+d.n:'Standby');
 $('imHomeSubject').textContent=d.subject;$('imHomeBody').textContent=d.body;
 $('imRelayMessage').textContent=d.n?d.sender+' // '+d.subject:'No field transmissions yet.';
 $('imChatStatus').textContent=d.n?'Latest verified dispatch: '+d.subject:'Awaiting a verified lead.';
 imRenderArchive();
}
function imDismiss(){imEvent=null;$('imDebrief').hidden=true;}
function imRenderDebrief(){
 const e=imEvent,box=$('imDebrief');box.hidden=!e;if(!e)return;
 const m=missions[e.quest-1],d=imDispatches[e.quest-1];
 $('imDebriefKicker').textContent=e.kind==='mission'?'OPERATION SECURED · '+save.completed.length+'/20':'BONUS SECURED';
 $('imDebriefTitle').textContent=e.kind==='mission'?m.name:m.bonusTitle;
 $('imDebriefBody').textContent=e.kind==='mission'?d[0]+' // '+d[2]+(e.bonus?' Bonus verified: +'+egMoney(m.bonus)+'.':''):'Reward received: '+egMoney(m.bonus)+'. You can now return to the current contract.';
 $('imDebriefNext').textContent=e.kind==='mission'?e.quest===20?'Review detective funding in Finance.':e.quest%4===0?'Chapter secured. Review the next briefing and your caseboard.':'Next operation is ready.':'Revisit other open bonuses in the caseboard.';
 box.classList.remove('im-reveal');box.classList.add('im-reveal');
}
function imMarkEvidence(){
 $('egEvidenceCards').querySelectorAll('[data-eg-finding]').forEach(el=>{el.classList.toggle('im-new-finding',Number(el.dataset.egFinding)===imNewQuest);});
}
function imRefresh(){
 const prior=imOwner===save,completed=new Set(save.completed),bonuses=new Set(save.bonuses);
 if(!prior||[...imCompleted].some(n=>!completed.has(n))||[...imBonuses].some(n=>!bonuses.has(n))){
  imOwner=save;imCompleted=completed;imBonuses=bonuses;imNewQuest=0;imDismiss();imRenderLatest();return;
 }
 const newQuests=[...completed].filter(n=>!imCompleted.has(n)),newBonuses=[...bonuses].filter(n=>!imBonuses.has(n));
 imCompleted=completed;imBonuses=bonuses;
 if(newQuests.length||newBonuses.length){
  const n=newQuests.at(-1)||newBonuses.at(-1);
  imEvent={quest:n,kind:newQuests.length?'mission':'bonus',bonus:newBonuses.includes(n)};
  if(newQuests.length)imNewQuest=n;
  imRenderLatest();imRenderDebrief();
  const cue=newQuests.length?(n%4===0?'unlock':'message'):'confirm';
  if(imArmed&&imPrefs.effects&&imStoryOpen()&&!imHidden())imPendingCue=cue;else imPlayCue(cue);
 }
 imMarkEvidence();
}
function imReset(){
 imOwner=null;imCompleted.clear();imBonuses.clear();imNewQuest=0;imDismiss();imPendingCue=null;imStopEffects();
}
function imOpenCaseboard(){imDismiss();egOpenBoard();imMarkEvidence();}
function imOpenInbox(){setView('mailbox');imRenderArchive();$('imInboxHeading').focus?.();}
function imAskLead(){const d=imLatestMessage();osChat('YOU','What is our latest verified lead?');osChat(d.sender,d.body);}
function imAskNext(){osChat('YOU','What is the next investigative step?');const m=missions[save.level-1];osChat('RELAY',!fActive()?'Review the campaign status in Finance.':save.completed.length===missions.length?'Review the detective fund and outstanding obligations.':egIntel[m.level-1][2]+' Open the operation brief when you are ready.');}
function imInit(){
 imPrefsApply();
 $('imAudioToggle').onclick=imAudioToggle;$('imAudioPreview').onclick=imPreview;
 for(const [id,key] of [['imMusic','music'],['imEffects','effects']])$(id).onchange=e=>imChangePref(key,e.target.checked);
 for(const [id,key] of [['imMusicLevel','musicLevel'],['imEffectLevel','effectLevel']])$(id).oninput=e=>imChangePref(key,e.target.value);
 $('imDebriefClose').onclick=imDismiss;$('imDebriefBoard').onclick=imOpenCaseboard;
 $('imDebriefContinue').onclick=()=>{imDismiss();uiOpenCurrent();};
 $('imHomeInbox').onclick=imOpenInbox;$('imRelayInbox').onclick=imOpenInbox;
 $('imAskLead').onclick=imAskLead;$('imAskNext').onclick=imAskNext;
 document.addEventListener('visibilitychange',imSyncAudio);
 window.addEventListener('pagehide',imStopAudio);
}
