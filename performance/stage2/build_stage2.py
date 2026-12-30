"""Generate schema-compatible Build 0.7G from unchanged 0.7F."""
from pathlib import Path
root=Path(__file__).resolve().parents[2]
s=(root/'NULL_ACCESS_Build_0_7F.html').read_text()
def sub(old,new):
 global s
 assert s.count(old)==1,(old[:150],s.count(old))
 s=s.replace(old,new)
sub('Build 0.7F Development — Performance Stage 1','Build 0.7G Development — Performance Stage 2')
sub('terminal v0.7F DEV','terminal v0.7G DEV')
# Cache only trusted, in-memory validated finance data. All load/import and
# cloud transactions continue validating the complete structure.
sub('function fAttach(base,raw){\n if(raw?.finance){\n  const st=fClone(raw.finance);fValidate(st);',
    'function fAttach(base,raw,live=false){\n if(raw?.finance){\n  const st=live?raw.finance:fClone(raw.finance);if(!live)fValidate(st);')
sub('base.finance=st;base.finSnapshots=Array.isArray(raw.finSnapshots)?fClone(raw.finSnapshots):[];',
    'base.finance=st;base.finSnapshots=Array.isArray(raw.finSnapshots)?(live?raw.finSnapshots:fClone(raw.finSnapshots)):[];')
# Difficulty is the only production in-place financial mutation. Make it use
# the same validate-before-replace transition as every other finance action.
sub('r.mode=mode;save.finance.checkpoints=[{chapter:1,run:fClone(r)}];save.finSnapshots=[];save.finQuote=null;render();return true;',
    'const next=fClone(save.finance);next.run.mode=mode;next.checkpoints=[{chapter:1,run:fClone(next.run)}];fApply(next);save.finSnapshots=[];save.finQuote=null;render();return true;')
sub('const game=fClone(fBaseShape(save));','const game=fClone(p8CompactGame(fBaseShape(save)));')
# Copy all draft data at capture time; the chapter snapshot never mutates.
sub("studio:typeof studioFiles!=='undefined'?{...studioFiles,[studioLang]:$('stCode').value}:null",
    "studio:typeof studioFiles!=='undefined'?fClone({...studioFiles,[studioLang]:$('stCode').value}):null")
# No non-financial command is used for reward/ledger calculation; the last 100
# commands already live in save.commands, and Stage 1 has the separate log.
sub("save.history.push({command:cmd,amount:0});","/* command history is recorded once, in save.commands */")
sub('function cleanCampaign(raw){','function cleanCampaign(raw,live=false){')
sub(' return fAttach(base,raw);',
    ' const result=fAttach(base,raw,live);result.history=p8IncomeHistory(result.history);return result;')
# No shape change on disk or in Firestore. Only known false objective flags
# are omitted on disk. Existing builds already treat missing flags as false.
sub('function loadSave(){',
'''// Stage 2 storage projection. Keep the schema-1 shape, all income history,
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
 function loadSave(){''')
# Skip identical guest payloads; still retry failed writes and save changed data
# immediately. No idle write delay, even for nonfinancial commands.
sub("function persist(){if(accountHydrating)return;try{if(accountSlot){window.NullAccountCheckpoint?.();return;}if(fGuestStorageBlocked){$('saveState').textContent='damaged checkpoint retained · session only';return;}localStorage.setItem(GUEST_KEYS.campaign,JSON.stringify(save));$('saveState').textContent='saved locally'}catch(e){$('saveState').textContent='session only'}}",
'''let p8SavePending=false,p8GuestPayload=null;
 function persist(){
  if(accountHydrating)return;
  if(p7CommandDepth){p8SavePending=true;return;}
  p8SavePending=false;
  try{
   if(accountSlot){window.NullAccountCheckpoint?.();return;}
   if(fGuestStorageBlocked){$('saveState').textContent='damaged checkpoint retained · session only';return;}
   const payload=p8CampaignJSON(save,true);
   if(payload!==p8GuestPayload||localStorage.getItem(GUEST_KEYS.campaign)!==payload){
    localStorage.setItem(GUEST_KEYS.campaign,payload);p8GuestPayload=payload;
   }
   $('saveState').textContent='saved locally';
  }catch(e){p8GuestPayload=null;$('saveState').textContent='session only'}
 }''')
sub('p7FlushTerminal();\n    if(p7RenderPending){p7RenderPending=false;render();}',
    'try{p7FlushTerminal();\n     if(p7RenderPending){p7RenderPending=false;render();}\n    }finally{if(p8SavePending)persist();}')
# Link only the private trusted path to currentPayload. Public cleanBundle and
# packBundle still validate external/imported data. Same wire schema and key.
sub("function cleanBundle(raw){if(!record(raw)||raw.schema!==1||!record(raw.campaign)||!record(raw.studio)||!record(raw.prefs))throw Error('Unsupported or damaged checkpoint. No save has been replaced.');return {schema:1,campaign:cleanCampaign(raw.campaign),studio:cleanStudio(raw.studio),prefs:cleanPrefs(raw.prefs)};}",
'''function p8CleanBundle(raw,live=false){if(!record(raw)||raw.schema!==1||!record(raw.campaign)||!record(raw.studio)||!record(raw.prefs))throw Error('Unsupported or damaged checkpoint. No save has been replaced.');return {schema:1,campaign:cleanCampaign(raw.campaign,live),studio:cleanStudio(raw.studio),prefs:cleanPrefs(raw.prefs)};}
 function cleanBundle(raw){return p8CleanBundle(raw,false);}
 function p8PackBundle(raw){return p8BundleJSON(cleanBundle(raw),false);}
 function p8CurrentPayload(){return p8BundleJSON(p8CleanBundle(snapshot(),true),true);}''')
sub('resumeGuestStory,snapshot,guestSnapshot,freshSnapshot,cleanBundle,switchSlot,',
    'resumeGuestStory,snapshot,guestSnapshot,freshSnapshot,cleanBundle,packBundle:p8PackBundle,currentPayload:p8CurrentPayload,switchSlot,')
sub('function pack(data){return stringify(game.cleanBundle(data))}','function pack(data){return game.packBundle(data)}')
sub('const current=pack(game.snapshot());','const current=game.currentPayload();')
sub('const payload=pack(game.snapshot());if(payload===s.payload)return s.localOk!==false;',
'''const payload=game.currentPayload();if(payload===s.payload){
  if(s.localOk===false)s.localOk=writeCache(s);
  return s.localOk!==false;
 }''')
# Cloud writes remain fully validated; no change to revision compare or cache.
sub("clearTimeout(autoTimer);firstDirtyAt=0;\n indicator('syncing…');",
'''try{decode(payload,false);}catch(e){status('Checkpoint validation failed. Local copy retained; export a backup before reloading.',true);indicator('cloud validation failed · local copy retained');return false;}
 clearTimeout(autoTimer);firstDirtyAt=0;
 indicator('syncing…');''')
out=root/'NULL_ACCESS_Build_0_7G.html';out.write_text(s)
print(out,out.stat().st_size)
