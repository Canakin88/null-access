'use strict';
// Stage 2: compare actual 0.7F and 0.7G builds in the existing
// simulated DOM + Firebase fixture with instrumentation. No real player data,
// browser rendering, WASM, network or production changes.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs');
const funcs=['render','renderCampaign','fRenderFinance','fRenderBank','fRenderRecovery','fForecast','fCapture','fValidate','fFinish','uiRenderAll','uiRenderMission','uiRenderHome','netRender','c7RelayRender','c8FilmSelect','persist','studioSave','studioHighlight','c8Highlight','line','c8PathChoices','c8CompleteOptions','c8RenderComplete'];
function fixture(variant){
 const build=path.join(root,variant==='baseline'?'NULL_ACCESS_Build_0_7F.html':'NULL_ACCESS_Build_0_8A.html');
 let f=fs.readFileSync(base,'utf8').split('const results=[];')[0]
  .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
  .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
  .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
  .replace("const els=new Map(),screenIds=", "let stats={};const inc=(k,n=1)=>{stats[k]=(stats[k]||0)+n};const resetStats=()=>stats={};const getStats=()=>({...stats});const els=new Map(),screenIds=")
  .replace("class Elem{","class Elem{\nget scrollHeight(){inc('scrollReads');return this.children.length}set scrollTop(v){inc('scrollWrites');this._scrollTop=v}get scrollTop(){return this._scrollTop||0}\nset innerHTML(v){this._html=String(v);inc('innerHTML');inc('htmlChars',this._html.length);inc('html:'+this.id)}get innerHTML(){return this._html||''}\nset textContent(v){this._text=String(v);inc('textContent')}get textContent(){return this._text||''}\nset value(v){this._value=String(v);inc('valueWrites')}get value(){return this._value??''}")
  .replace("append(...x){this.children.push(...x)}", "append(...x){inc('append',x.length);this.children.push(...x)}")
  .replace("replaceChildren(...x){this.children=x;", "replaceChildren(...x){inc('replaceChildren');this.children=x;")
  .replace("remove(){}setAttribute(){}", "remove(){}setAttribute(k,v){inc('attrs');(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
  .replace("querySelectorAll(){return []}", "querySelectorAll(){inc('queries');return []}")
  .replace("querySelectorAll(q){return q===", "querySelectorAll(q){inc('queries');return q===")
  .replace("createElement:()=>new Elem()", "createElement:()=>{inc('createElement');return new Elem()}")
  .replace("if(storageFail)storage.setItem", "const originalSet=storage.setItem.bind(storage);storage.setItem=(k,v)=>{inc('storageWrites');inc('storageBytes',Buffer.byteLength(String(v)));if(k==='nullaccess_07_save')inc('campaignWrites');return originalSet(k,v)};\n ctx.__inc=inc;ctx.__now=()=>performance.now();\n if(storageFail)storage.setItem")
  .replace("const fs=require('node:fs'),vm=", "const {performance}=require('node:perf_hooks');const fs=require('node:fs'),vm=")
  .replace("return {ctx,win,id,storage", "return {ctx,win,id,resetStats,getStats,storage");
 const setup=`
 const __wrap=(name,fn,set)=>{set(function(...args){__inc(name);const t=__now();try{return fn.apply(this,args)}finally{__inc('ms:'+name,__now()-t)}})};
 ${funcs.map(n=>"__wrap("+JSON.stringify(n)+","+n+",f=>"+n+"=f);").join('\n')}
 window.__p={fCash,fStage,fForecast,fValidate,fRenderFinance,fMode,uiNavigate,active,missions,save:()=>save,studio:()=>studioFiles,c8Open,c8ShowComplete,c8CompleteOptions,render, fBorrow,fRepay,fBuy,fWait,fRestart,fAcceptRental,fFinish,uiSelectMission,fQuoteSummary,fNextBill,showStory,fCapture,rcOpen,rcClose,fHire,persist,archive:()=>typeof p7Log==='undefined'?null:p7Log.slice(),omitted:()=>typeof p7Omitted==='undefined'?0:p7Omitted,line,exportLog:()=>typeof p7TerminalExport==='undefined'?null:p7TerminalExport()};
 `;
 const injection=setup;
 f=f.replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify(injection)+"+'})();'),ctx");
 f+='\nmodule.exports={env,Storage};';
 const m=new Module(base,module);m.filename=base;m.paths=module.paths;m._compile(f,base);return m.exports;
}
function dismiss(e){let n=0;while(e.id('story05').open&&n++<15)e.id('storyNext').onclick();assert.ok(n<15)}
function fresh(f,opts={}){const e=f.env(opts);dismiss(e);e.ctx.navigator.onLine=false;return e}
function normal(e){const u=e.win.__p;u.save().finance.run.market='normal';u.save().finance.checkpoints[0].run.market='normal';u.save().finQuote=null;u.fRenderFinance()}
function run(e,...cmds){for(const c of cmds)e.run(c);dismiss(e)}
function advance(e,n=20){
 const u=e.win.__p;normal(e);
 const groups=[
 ['pwd','ls','cat welcome.txt'],['cat /var/log/access.log','grep failed /var/log/access.log','submit ghost_admin'],['scan training-node','connect training-node','cat /etc/banner.txt'],['analyze app.conf','grep ORBIT-7 app.conf','submit ORBIT-7'],
 ['cat incident.txt','isolate node-04','submit IR-204'],['sql SELECT * FROM users','sql SELECT * FROM users WHERE status = failed','sql SELECT * FROM users WHERE account_state = locked'],['python summarize_logs.py','python top_account.py'],['sql SELECT * FROM transactions','sql SELECT * FROM transactions WHERE flagged = yes AND amount > 1000'],['python risk_score.py','python explain_risk.py'],['sql SELECT * FROM users WHERE account_state = locked','python correlate_case.py','submit CASE-10']
 ];
 const sizes=[];
 for(let q=1;q<=n;q++){
  if(q<=10)run(e,...groups[q-1]);
  else{const m=u.missions[q-1];run(e,'cat '+m.path);if(m.lang){u.save().states[q].caseProof=true}else run(e,'grep '+m.answer+' '+m.path);run(e,'submit '+m.answer);}
  assert.equal(u.save().completed.length,q,'q'+q);
  if(q%4===0)sizes.push({completed:q,bytes:guestBytes(e),ledger:u.fCash().ledger.length,history:u.save().history.length,checkpoints:u.save().finance.checkpoints.length});
 }
 assert.ok(u.fValidate(u.save().finance));return sizes;
}
function quartile(xs,q){const s=[...xs].sort((a,b)=>a-b);return s[Math.max(0,Math.ceil(q*s.length)-1)]}
const subset=['render','renderCampaign','fRenderFinance','fRenderBank','fRenderRecovery','fForecast','fValidate','uiRenderAll','persist','studioSave','studioHighlight','c8Highlight','innerHTML','htmlChars','textContent','attrs','queries','createElement','replaceChildren','storageWrites','storageBytes','campaignWrites','scrollReads','scrollWrites','c8CompleteOptions','c8RenderComplete'];
function bench(e,label,n,fn){for(let i=0;i<8;i++)fn(i);e.resetStats();const times=[];for(let i=0;i<n;i++){const t=performance.now();fn(i+8);times.push(performance.now()-t)}const st=e.getStats();return{label,n,median_ms:+quartile(times,.5).toFixed(3),p95_ms:+quartile(times,.95).toFixed(3),total_ms:+times.reduce((a,b)=>a+b,0).toFixed(3),counts:Object.fromEntries(subset.filter(k=>k in st).map(k=>[k,st[k]])),renderedPanels:Object.fromEntries(Object.entries(st).filter(([k])=>k.startsWith('html:')).sort((a,b)=>b[1]-a[1]).slice(0,15)),inclusiveMs:Object.fromEntries(Object.entries(st).filter(([k])=>k.startsWith('ms:')).sort((a,b)=>b[1]-a[1]).slice(0,9).map(([k,v])=>[k,+v.toFixed(2)]))}}
async function account(e){
 e.ctx.navigator.onLine=true;await e.click('accountOpen');await e.click('acGoogle');await e.tick();
 e.id('acAlias').value='audit_player';e.id('acAvatar').value='raven';e.id('acProfileForm').onsubmit({preventDefault(){}});await e.tick();await e.click('acImport');await e.tick();assert.equal(e.win.NullGameAccount.slot(),'google');dismiss(e);e.ctx.navigator.onLine=false;
}
function guestPayload(e){const b=e.snapshot();b.campaign=JSON.parse(e.storage.getItem('nullaccess_07_save'));return b;}
function guestBytes(e){return Buffer.byteLength(JSON.stringify(guestPayload(e)),'utf8')}
function comparable(b){const c=JSON.parse(JSON.stringify(b));function game(g){g.history=(g.history||[]).filter(x=>!(x.amount===0&&typeof x.command==='string'&&!Object.hasOwn(x,'level')));for(const flags of Object.values(g.states||{}))for(const [k,v] of Object.entries(flags))if(v===false)delete flags[k];return g}game(c.campaign);for(const s of c.campaign.finSnapshots||[])game(s.game);return c;}
async function main(){
 const report={environment:{node:process.version,cpu:fs.readFileSync('/proc/cpuinfo','utf8').match(/model name\s*:\s*(.+)/)?.[1],dom:'simulated DOM, Map backed local storage, mocked Firebase; no browser layout, WASM or network'},scenarios:[],sizes:[],stress:[]};
 let baselineFull,baselineStress;
 for(const variant of ['baseline','candidate']){
  const f=fixture(variant),full=fresh(f);
  const start=guestBytes(full),afterQuests=advance(full,20),payload=guestPayload(full);
  report.sizes.push({variant,initialBytes:start,afterQuests,finalBytes:guestBytes(full),financialHistory:payload.campaign.finance.run.economy.ledger.length,checkpointCount:payload.campaign.finance.checkpoints.length});
  assert.equal(payload.campaign.cash,43700);assert.equal(payload.campaign.day,70);
  if(variant==='baseline')baselineFull=comparable(payload);else assert.deepEqual(comparable(payload),baselineFull,'campaign parity excluding redundant command rows/inactive flags');
  // Additional early commands amplify the old history across chapter snapshots.
  // Use 500 identical harmless commands and measure the stored bundle.
  const stress=fresh(f);normal(stress);stress.win.__p.uiNavigate('game');
  for(let i=0;i<500;i++)stress.run('status');
  advance(stress,20);
  const sp=guestPayload(stress),bytes=guestBytes(stress);
  report.stress.push({variant,earlyCommands:500,bytes,historyRows:sp.campaign.history.length,commands:sp.campaign.commands.length,cloudLimit:200000});
  if(variant==='baseline')baselineStress=comparable(sp);else assert.deepEqual(comparable(sp),baselineStress);
  // Late campaign varied commands keep changing the recent history; repeated
  // commands after the ring fills are true no-ops, and should stop saving.
  const late=fresh(f);advance(late,16);late.win.__p.uiNavigate('game');
  report.scenarios.push(bench(late,variant+' / Q17 / guest varied',60,i=>late.run('status #'+i)));
  for(let i=0;i<110;i++)late.run('status');
  report.scenarios.push(bench(late,variant+' / Q17 / guest identical',60,()=>late.run('status')));
  const signed=fresh(f);advance(signed,16);await account(signed);signed.win.__p.uiNavigate('game');
  report.scenarios.push(bench(signed,variant+' / Q17 / account varied',40,i=>signed.run('status #'+i)));
  for(let i=0;i<110;i++)signed.run('status');
  report.scenarios.push(bench(signed,variant+' / Q17 / account identical',40,()=>signed.run('status')));
  await signed.click('acSave');await signed.tick();
  const remote=signed.backend.get('players/google/saves/campaign07');
  assert.ok(remote&&remote.payload);report.sizes.at(-1).mockCloudBytes=Buffer.byteLength(remote.payload);
  assert.equal(JSON.parse(remote.payload).schema,1);
 }
 fs.writeFileSync(path.join(__dirname,'stage2_results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});else module.exports={fixture,fresh,normal,run,advance,bench,account,dismiss,guestPayload,guestBytes,comparable};
