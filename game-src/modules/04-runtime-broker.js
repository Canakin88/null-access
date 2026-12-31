const p9WorkerHost=/* @WORKER:p9WorkerHost.js@ */;
// One shared idle engine per language, plus disposable overflow for independent concurrent apps.
// Never retain a Python interpreter after executing arbitrary learner code.
const P9_IDLE={sql:90000,python:30000};
const p9Slots=new Set();let p9Serial=0;
const p9Sources=new Map();
function p9Program(lang){
 if(p9Sources.has(lang))return p9Sources.get(lang);
 // The old practice runner used a worker-scoped database that was freed by termination.
 // A reused host must close it explicitly; the factory still creates a fresh closure per job.
 const practice=workerSource.slice(0,-1)+'finally{if(db)db.close();}}';
 const routes=lang==='sql'?{campaign:coachSqlWorkerSource,recovery:rcWorkerSource,academy:acdWorkerSource,practice}:{campaign:coachPythonWorkerSource,recovery:rcWorkerSource,academy:acdWorkerSource,practice,library:c8WorkerSource};
 const code='const RUNTIME_LANGUAGE='+JSON.stringify(lang)+';\nconst ROUTE_FACTORIES=Object.freeze({'+Object.entries(routes).map(([name,source])=>JSON.stringify(name)+':function(self,importScripts,loadPyodide,initSqlJs){\n'+source+'\nreturn self.onmessage;\n}').join(',')+'});\n'+p9WorkerHost;
 p9Sources.set(lang,code);return code;
}
function p9Drop(slot){
 if(!slot||slot.dead)return;
 slot.dead=true;p9Slots.delete(slot);clearTimeout(slot.idle);clearTimeout(slot.warmTimer);
 slot.lease=null;slot.warm=null;try{slot.worker.terminate();}catch{}
}
function p9Idle(slot){
 clearTimeout(slot.idle);
 if(slot.dead||slot.lease||slot.warm)return;
 if(document.visibilityState==='hidden'||!slot.ready||slot.overflow){p9Drop(slot);return;}
 slot.idle=setTimeout(()=>p9Drop(slot),P9_IDLE[slot.lang]);
}
function p9New(lang,overflow=false){
 const url=URL.createObjectURL(new Blob([p9Program(lang)],{type:'text/javascript'}));
 let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url)}
 const slot={lang,worker,overflow,ready:false,dead:false,lease:null,warm:null,idle:null,warmTimer:null};
 p9Slots.add(slot);
 worker.onmessage=({data})=>{
  if(slot.dead||!data||!Number.isSafeInteger(data.p9Job))return;
  if(slot.warm?.id===data.p9Job){
   const warm=slot.warm;slot.warm=null;clearTimeout(slot.warmTimer);
   slot.ready=data.p9Ready===true&&data.payload?.ok===true;
   warm.note(slot.ready?(slot.lang==='sql'?'SQL':'Python')+' runtime prepared. Run within '+(P9_IDLE[slot.lang]/1000)+' seconds.':'Runtime unavailable. Try again when connected.');
   if(!slot.ready){const lease=slot.lease;p9Drop(slot);lease?.onerror?.({message:data.payload?.error||'Runtime preparation failed'});return;}
   p9Idle(slot);return;
  }
  const lease=slot.lease;if(!lease||lease.id!==data.p9Job||lease.done)return;
  slot.ready=data.p9Ready===true;
  if(data.p9Final===true)lease.finished=true;
  else if(data.p9Final!==false)return;
  lease.onmessage?.({data:data.payload});
 };
 worker.onerror=e=>{
  if(slot.dead)return;
  const lease=slot.lease,warm=slot.warm;p9Drop(slot);
  warm?.note('Runtime unavailable. Check your connection and retry.');
  lease?.onerror?.(e);
 };
 return slot;
}
function p9Available(lang){return [...p9Slots].find(s=>s.lang===lang&&!s.dead&&!s.overflow&&!s.lease);}
function p9Acquire(lang,route){
 const available=p9Available(lang);
 const slot=available||p9New(lang,[...p9Slots].some(s=>s.lang===lang&&!s.dead&&!s.overflow));
 clearTimeout(slot.idle);
 const lease={id:++p9Serial,done:false,finished:false,onmessage:null,onerror:null,postMessage(input){
  if(lease.done||slot.dead||slot.lease!==lease)throw Error('Runtime session is no longer active.');
  slot.worker.postMessage({...input,p9Job:lease.id,p9Route:route});
 },terminate(){
  if(lease.done)return;lease.done=true;if(slot.lease===lease)p9Drop(slot);
 },release(){
  if(lease.done)return;lease.done=true;
  if(slot.lease!==lease)return;slot.lease=null;
  if(lang==='python'||!lease.finished||!slot.ready||slot.overflow)p9Drop(slot);
  else p9Idle(slot);
 }};
 slot.lease=lease;return lease;
}
function p9Warm(lang,note){
 if(navigator.onLine===false){note('Offline: live runtimes require an initial connection.');return;}
 let slot=p9Available(lang);
 if(slot?.ready){note('Runtime already prepared. Run your code when ready.');p9Idle(slot);return;}
 if(slot?.warm){note('Runtime is already preparing…');return;}
 if(!slot&&[...p9Slots].some(s=>s.lang===lang&&!s.dead)){note('Runtime is busy. Wait for the current run.');return;}
 try{
  slot=slot||p9New(lang);clearTimeout(slot.idle);
  const warm={id:++p9Serial,note};slot.warm=warm;note('Preparing '+(lang==='sql'?'SQL':'Python')+'…');
  slot.warmTimer=setTimeout(()=>{if(slot.warm===warm){const lease=slot.lease;p9Drop(slot);note('Preparation timed out. Try again.');lease?.onerror?.({message:'Runtime preparation timed out'});}},60000);
  slot.worker.postMessage({p9Job:warm.id,p9Route:'prepare'});
 }catch(e){if(slot)p9Drop(slot);note('Runtime preparation unavailable. Try Run or check your connection.');}
}
function p9CancelPrepared(lang){for(const slot of [...p9Slots])if(slot.lang===lang&&!slot.lease){const warm=slot.warm;p9Drop(slot);warm?.note('Runtime preparation cancelled.');}}
function p9Reset(){for(const slot of [...p9Slots])p9Drop(slot);}
function p9ClearIdle(){for(const slot of [...p9Slots])if(!slot.lease){const warm=slot.warm;p9Drop(slot);warm?.note('Preparation paused when the page became hidden.');}}
function p9Setup(){
 for(const [btn,status,stop,lang,busy] of [['stPrepare','stStatus','stStop',()=>studioLang,()=>studioBusy],['c8Prepare','c8RunStatus','c8Stop',()=> 'python',()=>!!c8Pending],['rcPrepare','rcStatus','rcStop',()=>rcCases[rcId]?.lang,()=>rcBusy],['acdPrepare','acdStatus','acdStop',()=>acdLang,()=>acdBusy]]){
  $(btn).onclick=()=>{const l=lang();if(l&&!busy())p9Warm(l,text=>{if(l===lang()&&!busy()){$(status).textContent=text;if(stop!=='stStop')$(stop).disabled=!/preparing/i.test(text);}});};
  const stopAction=$(stop).onclick;$(stop).onclick=e=>{p9CancelPrepared(lang());return stopAction?.(e);};
 }
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')p9ClearIdle();});
 window.addEventListener('pagehide',()=>{studioStop('Runtime reset');c8Stop('Runtime reset',true);rcStop('Runtime reset');acdStop('Runtime reset');p9Reset();});
}

