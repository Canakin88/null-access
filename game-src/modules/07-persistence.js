const initial=()=>({cash:1000,day:0,seen:[],won:false,ledger:[],rep:0,level:1,completed:[],bonuses:[],contractsPaid:[],upgrades:[],states:{},history:[],commands:[],currentView:'desktop'});
// Account bridge: the three original storage keys remain the guest slot.
const LEGACY_KEYS={campaign:'nullaccess_v05_save',studio:'nullaccess_v05_studio',prefs:'nullaccess_os06_prefs'};
const GUEST_KEYS={campaign:'nullaccess_07_save',studio:'nullaccess_07_studio',prefs:'nullaccess_07_prefs'};
let fCopyLegacy=false,fGuestStorageBlocked=false;
let accountSlot=null, operatorAlias='rookie_01', accountHydrating=false, parkedGuest=null, parkedGuestKeys=null;
let restoringAccount=false;try{restoringAccount=localStorage.getItem('nullaccess_07_account_session')==='1'}catch(e){}accountHydrating=restoringAccount;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const safeRead=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const cleanNumber=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max?n:fallback;
const stateFlags=new Set('pwd ls readWelcome readSecret readLog foundSuspicious answerLog readArchive scanned connected readBanner readBackup analyzedConfig foundKey submittedKey readDebug readIncident isolated resolved readAudit readAppConfig foundService sqlUsers sqlFailed sqlLocked sqlAnalysts pySummary pyTop pyTimeline sqlTransactions sqlFlaggedHigh sqlNorth pyRisk pyExplain pyExport capSql capPython capClosed pyExecutive caseRead caseProof caseClosed caseBonus'.split(' '));
function cleanCampaign(raw,live=false){
 const base=initial();if(!record(raw))return fAttach(base,null);
 base.cash=cleanNumber(raw.cash,-1e9,1e9,base.cash);base.rep=cleanNumber(raw.rep,0,1e9,0);base.day=cleanNumber(raw.day,0,10000,0);
 const unique=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
 const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=missions.length;
 base.completed=unique(raw.completed,validLevel);base.bonuses=unique(raw.bonuses,validLevel);
 base.contractsPaid=unique(raw.contractsPaid,x=>contracts.some(c=>c.id===x));base.upgrades=unique(raw.upgrades,x=>upgrades.some(u=>u.id===x));
 base.level=Math.min(missions.length,1+base.completed.filter(n=>n<=base.completed.length).length);
 base.seen=unique(raw.seen,n=>Number.isInteger(n)&&n>=0&&n<=6);
 base.commands=Array.isArray(raw.commands)?raw.commands.filter(x=>typeof x==='string').slice(-100):[];
 base.history=Array.isArray(raw.history)?raw.history.filter(x=>record(x)&&typeof x.amount==='number'&&Number.isFinite(x.amount)&&Math.abs(x.amount)<=1e9).map(x=>({amount:x.amount,...(typeof x.command==='string'?{command:x.command}:{}),...(validLevel(x.level)||typeof x.level==='string'?{level:x.level}:{})})):[];
 if(record(raw.states))for(const [k,v] of Object.entries(raw.states))if(validLevel(Number(k))&&String(Number(k))===k&&record(v)){const clean={hintIndex:Math.floor(cleanNumber(v.hintIndex,0,1e6,0))};for(const flag of stateFlags)if(typeof v[flag]==='boolean')clean[flag]=v[flag];base.states[k]=clean;}
 base.ledger=Array.isArray(raw.ledger)?raw.ledger.filter(x=>record(x)&&typeof x.label==='string'&&typeof x.amount==='number'&&Number.isFinite(x.amount)&&Math.abs(x.amount)<=1e9).map(x=>({day:cleanNumber(x.day,0,10000,0),label:x.label,amount:x.amount})):[];
 if(!base.ledger.some(x=>x.amount>0))base.ledger.unshift(...base.history.filter(x=>x.amount>0).map(x=>({day:0,label:'Prior campaign income',amount:x.amount})));
 base.won=raw.won===true&&base.completed.length===missions.length;
 if(typeof raw.currentView==='string'&&document.getElementById(raw.currentView)?.classList.contains('screenview'))base.currentView=raw.currentView;
 const result=fAttach(base,raw,live);result.history=p8IncomeHistory(result.history);return result;
}
// Stage 2 storage projection. Keep the schema-1 shape, all income history,
 // all financial journals/checkpoints, draft source and the recent command ring.
 // Only the duplicate zero-value command rows and explicit inactive flags are
 // redundant; a missing flag is already interpreted as incomplete by the game.
 function p8IncomeHistory(rows){return Array.isArray(rows)?rows.filter(x=>!(x&&x.amount===0&&typeof x.command==='string'&&!Object.hasOwn(x,'level'))):rows;}
 function p8CompactGame(game){
  const out={...game};
  if(Array.isArray(game.history))out.history=p8IncomeHistory(game.history);
  if(record(game.states)){
   out.states=Object.fromEntries(Object.entries(game.states).map(([id,flags])=>[id,record(flags)?Object.fromEntries(Object.entries(flags).filter(([k,v])=>!(stateFlags.has(k)&&v===false))):flags]));
  }
  return out;
 }
 let p8FinanceMemo=null;
 const p8SnapshotMemo=new WeakMap();
 function p8FinanceJSON(st,live){
  if(!live)return JSON.stringify(st);
  // Production fApply replaces the model only after full validation.
  const r=st.run,keys=[st,r,st.checkpoints,r.mode,r.market,r.seed,r.economy.day,r.economy.cash];
  if(p8FinanceMemo&&keys.every((v,i)=>v===p8FinanceMemo.keys[i]))return p8FinanceMemo.json;
  const json=JSON.stringify(st);p8FinanceMemo={keys,json};return json;
 }
 function p8SnapshotJSON(snap,live){
  if(live&&p8SnapshotMemo.has(snap))return p8SnapshotMemo.get(snap);
  const json=JSON.stringify({...snap,game:p8CompactGame(snap.game)});
  if(live)p8SnapshotMemo.set(snap,json);return json;
 }
 function p8CampaignJSON(c,live=false){
  const {finance,finSnapshots,finQuote,...game}=c;
  const base=JSON.stringify(p8CompactGame(game));
  return base.slice(0,-1)+',"finance":'+p8FinanceJSON(finance,live)+',"finSnapshots":['+finSnapshots.map(x=>p8SnapshotJSON(x,live)).join(',')+'],"finQuote":'+JSON.stringify(finQuote??null)+'}';
 }
 function p8BundleJSON(data,live=false){
  return '{"schema":1,"campaign":'+p8CampaignJSON(data.campaign,live)+',"studio":'+JSON.stringify(data.studio)+',"prefs":'+JSON.stringify(data.prefs)+'}';
 }
 function loadSave(){
 let stored=null;try{stored=localStorage.getItem(GUEST_KEYS.campaign)}catch(e){}
 if(stored!==null){try{const raw=JSON.parse(stored);if(!record(raw))throw Error('Invalid save shape');return cleanCampaign(raw)}catch(e){fGuestStorageBlocked=true;console.error('Existing 0.7 save retained:',e);return cleanCampaign(null)}}
 const legacy=safeRead(LEGACY_KEYS.campaign);
 if(legacy&&confirm('Copy your earlier NULL//ACCESS guest campaign into Build 0.7? The original save stays unchanged. New costs apply only from this point.')){try{fCopyLegacy=true;return cleanCampaign(legacy)}catch(e){fCopyLegacy=false;console.error(e)}}
 return cleanCampaign(null)
}
const escapeText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let save=loadSave();
const $=id=>document.getElementById(id);let revisit=0;const active=()=>missions[(revisit||save.level)-1];const state=()=>save.states[active().level]||(save.states[active().level]={pwd:false,ls:false,readWelcome:false,readSecret:false,readLog:false,foundSuspicious:false,answerLog:false,readArchive:false,scanned:false,connected:false,readBanner:false,readBackup:false,analyzedConfig:false,foundKey:false,submittedKey:false,readDebug:false,readIncident:false,isolated:false,resolved:false,readAudit:false,readAppConfig:false,foundService:false,sqlUsers:false,sqlFailed:false,sqlLocked:false,sqlAnalysts:false,pySummary:false,pyTop:false,pyTimeline:false,sqlTransactions:false,sqlFlaggedHigh:false,sqlNorth:false,pyRisk:false,pyExplain:false,pyExport:false,capSql:false,capPython:false,capClosed:false,pyExecutive:false,hintIndex:0});
