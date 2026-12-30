'use strict';
// Stage 1: compare actual 0.7E and 0.7F builds in the existing
// simulated DOM + Firebase fixture with instrumentation. No real player data,
// browser rendering, WASM, network or production changes.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs');
const funcs=['render','renderCampaign','fRenderFinance','fRenderBank','fRenderRecovery','fForecast','fCapture','fValidate','fFinish','uiRenderAll','uiRenderMission','uiRenderHome','netRender','c7RelayRender','c8FilmSelect','persist','studioSave','studioHighlight','c8Highlight','line','c8PathChoices','c8CompleteOptions','c8RenderComplete'];
function fixture(variant){
 const build=path.join(root,'NULL_ACCESS_Build_0_7'+(variant==='baseline'?'E':'F')+'.html');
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
 window.__p={fCash,fStage,fForecast,fValidate,fRenderFinance,fMode,uiNavigate,active,missions,save:()=>save,studio:()=>studioFiles,c8Open,c8ShowComplete,c8CompleteOptions,render, fBorrow,fRepay,fBuy,fWait,fRestart,fAcceptRental,fFinish,uiSelectMission,fQuoteSummary,fNextBill,showStory,fCapture,rcOpen,rcClose,archive:()=>typeof p7Log==='undefined'?null:p7Log.slice(),omitted:()=>typeof p7Omitted==='undefined'?0:p7Omitted,line,exportLog:()=>typeof p7TerminalExport==='undefined'?null:p7TerminalExport()};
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
  if(q%4===0)sizes.push({completed:q,bytes:Buffer.byteLength(JSON.stringify(e.snapshot())),ledger:u.fCash().ledger.length,history:u.save().history.length,checkpoints:u.save().finance.checkpoints.length});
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
async function main(){
 let fullBaseline;const report={environment:{node:process.version,cpu:fs.readFileSync('/proc/cpuinfo','utf8').match(/model name\s*:\s*(.+)/)?.[1],dom:'simulated DOM, no layout/paint, browser storage is in-memory Map; mocked Firebase; no WASM/network'},scenarios:[],sizes:[]};
 for(const variant of ['baseline','candidate']){
  const f=fixture(variant);
  const before=fresh(f);normal(before);before.resetStats();const initialBytes=Buffer.byteLength(JSON.stringify(before.snapshot()));before.win.__p.uiNavigate('game');
  const early=bench(before,variant+' / fresh / status',60,()=>before.run('status'));
  const pwd=bench(before,variant+' / fresh / pwd repeated',60,()=>before.run('pwd'));
  report.scenarios.push(early,pwd);
  const late=fresh(f);const sizes=advance(late,16);report.sizes.push({variant,initialBytes,afterQuests:sizes});
  late.win.__p.uiNavigate('game');
  const lateStatus=bench(late,variant+' / Q17 / status',60,()=>late.run('status'));
  const latePwd=bench(late,variant+' / Q17 / pwd repeated',60,()=>late.run('pwd'));
  report.scenarios.push(lateStatus,latePwd);
  // Compare equivalent menus after non-settling commands (cash, day, completion unchanged).
  assert.equal(late.snapshot().campaign.completed.length,16);
  assert.ok(late.win.__p.fValidate(late.snapshot().campaign.finance));
  // Same full campaign from scratch through actual settlement and synthetic proof flags for live quests.
  const full=fresh(f);const fullSizes=advance(full,20);assert.equal(full.snapshot().campaign.day,70);assert.equal(full.snapshot().campaign.cash,43700);report.sizes.at(-1).full=fullSizes.at(-1);if(variant==='baseline')fullBaseline=full.snapshot();else assert.deepEqual(full.snapshot(),fullBaseline,'full campaign bundle parity');
  if(true){
   const bundle=full.snapshot();report[variant+'SaveBreakdown']={total:Buffer.byteLength(JSON.stringify(bundle)),campaignFields:Object.fromEntries(Object.entries(bundle.campaign).map(([k,v])=>[k,Buffer.byteLength(JSON.stringify(v))])),studio:Buffer.byteLength(JSON.stringify(bundle.studio)),financeCheckpoints:Buffer.byteLength(JSON.stringify(bundle.campaign.finance.checkpoints)),financeLive:Buffer.byteLength(JSON.stringify(bundle.campaign.finance.run))};
   // A real guest command trace. Save counts + growth from non-financial activity.
   const start=Buffer.byteLength(JSON.stringify(full.snapshot()));full.win.__p.uiNavigate('game');
   const growth=[{commands:0,bytes:start,history:full.win.__p.save().history.length,commandRing:full.win.__p.save().commands.length}];for(let j=0;j<500;j++){full.run('status');if([99,249,499].includes(j))growth.push({commands:j+1,bytes:Buffer.byteLength(JSON.stringify(full.snapshot())),history:full.win.__p.save().history.length,commandRing:full.win.__p.save().commands.length,terminalNodes:full.id('terminal').children.length})}
   report[variant+'SaveGrowth']=growth;
   const editor=fresh(f);editor.win.__p.c8Open('summarize_logs.py');
   const original=editor.id('c8Code').value;
   report.scenarios.push(bench(editor,variant+' / Python library / 40 edits',40,i=>{editor.id('c8Code').value=original+'\n# '+'x'.repeat(i+1);editor.id('c8Code').oninput()}));
   editor.win.__p.uiNavigate('game');report.scenarios.push(bench(editor,variant+' / autocomplete / 80 inputs',80,i=>{const el=editor.id('command');el.value=['p','py','pyt','python t','cat /var/l','grep failed /var/log/a'][i%6];editor.win.__p.c8ShowComplete()}));
   // Run the same 500 harmless commands before the first chapter snapshot to measure checkpoint amplification.
   const earlyGrowth=fresh(f);for(let j=0;j<500;j++)earlyGrowth.run('status');const amplified=advance(earlyGrowth,20);report[variant+'EarlyCommandGrowth']=amplified.at(-1);
  }
  const signed=fresh(f);advance(signed,16);await account(signed);signed.win.__p.uiNavigate('game');report.scenarios.push(bench(signed,variant+' / Q17 / account status',40,()=>signed.run('status')),bench(signed,variant+' / Q17 / account pwd',40,()=>signed.run('pwd')));
  if(false){
  }
 }
 // Isolated formatter microbenchmark: identical strings, fixed sample and warmup.
 const cents=Array.from({length:20000},(_,i)=>i%2===0?i*12345:-i*12345);
 const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});const old=x=>'$'+(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),fast=x=>'$'+fmt.format(x/100);
 assert.ok(cents.every(x=>old(x)===fast(x)));const ms=(fn)=>{const t=performance.now();let chars=0;for(const v of cents)chars+=fn(v).length;return{ms:+(performance.now()-t).toFixed(2),chars}};report.formatter={n:cents.length,original:ms(old),cached:ms(fast)};
 fs.writeFileSync(path.join(__dirname,'stage1_results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});else module.exports={fixture,dismiss,fresh,normal,run,advance,bench,account};
