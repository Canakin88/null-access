'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),{resolveObjectURL}=require('node:buffer'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_8C.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__p9={save:()=>save,active,p9Program,p9Acquire,p9Warm,p9ClearIdle,p9Reset,slots:()=>[...p9Slots],coachSpecs,c4CoreSqlInput,coachPythonInput,rcInput,rcCases,c8Library,acdCurriculum,acdSelect,navigate:uiNavigate};})();") +"),ctx");
function loadEnv(src){const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(src+'\nmodule.exports={env,Storage};',base);return mod.exports;}
const {env,Storage}=loadEnv(source);
const baselineEnv=loadEnv(source.replace('NULL_ACCESS_Build_0_8C.html','NULL_ACCESS_Build_0_7K.html').replace('p9Program,p9Acquire,p9Warm,p9ClearIdle,p9Reset,slots:()=>[...p9Slots],',''));
const clone=x=>JSON.parse(JSON.stringify(x));
const sqlRunner=`import sqlite3,json,sys
x=json.load(sys.stdin);c=sqlite3.connect(':memory:')
try:
 for q,p in x['setup']:
  if p is None:c.executescript(q)
  else:c.execute(q,p)
 output=[];statement=''
 for ch in x['code']:
  statement+=ch
  if ch==';' and sqlite3.complete_statement(statement):
   r=c.execute(statement)
   if r.description:output.append({'columns':[i[0] for i in r.description],'values':r.fetchall()})
   statement=''
 if statement.strip():
  r=c.execute(statement)
  if r.description:output.append({'columns':[i[0] for i in r.description],'values':r.fetchall()})
 print(json.dumps({'output':output}))
except Exception as e:print(json.dumps({'error':str(e)}))`;
const pyRunner=`import contextlib,io,json,sys,tempfile,pathlib,os
x=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as d:
 os.chdir(d)
 for k,v in x['files'].items():pathlib.Path(k.lstrip('/')).write_text(v)
 out,err=io.StringIO(),io.StringIO();problem=''
 try:
  with contextlib.redirect_stdout(out),contextlib.redirect_stderr(err):exec(x['code'],{})
 except BaseException as e:problem=type(e).__name__+': '+str(e)
 print(json.dumps({'out':out.getvalue(),'err':err.getvalue(),'problem':problem}))`;
function native(program,input){
 const r=spawnSync('python',['-c',program],{input:JSON.stringify(input),encoding:'utf8',timeout:4000,maxBuffer:90000});
 if(r.status!==0)throw Error(r.stderr||String(r.error));return JSON.parse(r.stdout);
}
function engine(stats,send,options={}){
 class Database{
  constructor(){this.setup=[];stats.open++;}
  run(q,p){this.setup.push([q,p===undefined?null:clone(p)])}
  exec(code){const d=native(sqlRunner,{code,setup:this.setup});if(d.error)throw Error(d.error);return d.output;}
  close(){stats.closed++;}
 }
 const self={postMessage:send};return vm.createContext({self,importScripts(){stats.imports++},
  async initSqlJs(){stats.sqlLoads++;if(options.failLoad)throw Error('fixture load failure');return {Database};},
  async loadPyodide(){
   stats.pyLoads++;if(options.failLoad)throw Error('fixture load failure');
   const files={};let stdout=()=>{},stderr=()=>{};
   return {FS:{writeFile:(k,v)=>files[k]=v,unlink:k=>delete files[k]},setStdout:x=>stdout=x.batched,setStderr:x=>stderr=x.batched,toPy:()=>({source:'',destroy(){}}),
    async runPythonAsync(code,opts){
     if(code.startsWith('import json as _rc_json\n')){const file=JSON.parse(code.match(/solve\((.+)\)\)$/)[1]);const r=native(pyRunner,{files,code:opts.globals.source+'\nimport json\nprint(json.dumps(solve('+JSON.stringify(file.replace(/^\//,''))+')))'});
      if(r.problem)throw Error(r.problem);return r.out.trim();}
     if(opts?.globals)opts.globals.source=code;
     // Function declaration is safe to execute independently; code is rerun in the solve adapter above.
     const r=native(pyRunner,{files,code});
     for(const [v,f] of [[r.out,stdout],[r.err,stderr]])if(v)for(const line of v.replace(/\n$/,'').split('\n'))f(line);
     if(r.problem)throw Error(r.problem);
    }};
  }
 });
}
function fresh(q=17,mode='standard',mobile=false,options={}){
 const prior={cash:35000,day:45,completed:Array.from({length:q-1},(_,i)=>i+1),level:q,seen:[0,1,2,3,4,5],states:{}};
 const api=options.baseline?baselineEnv:{env,Storage};const e=api.env({storage:new api.Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]])),mobile}),stats={created:0,terminated:0,imports:0,sqlLoads:0,pyLoads:0,open:0,closed:0},workers=[];
 let k=0;while(e.id('story05').open&&k++<15)e.id('storyNext').onclick();
 const s=e.win.__p9.save();s.finance.run.mode=mode;s.finance.checkpoints[0].run.mode=mode;
 e.ctx.Worker=class{
  constructor(url){const blob=resolveObjectURL(url);assert.ok(blob);workers.push(this);stats.created++;this.messages=[];this.ctx=engine(stats,d=>{this.messages.push(clone(d));if(!this.terminated)this.onmessage?.({data:d});},options);this.ready=blob.text().then(src=>{vm.runInContext(src,this.ctx);});this.tasks=[];this.terminated=false;}
  postMessage(data){this.data=clone(data);const d=clone(data);this.tasks.push(this.ready.then(()=>this.terminated?undefined:this.ctx.self.onmessage({data:d})));} 
  terminate(){if(!this.terminated){this.terminated=true;stats.terminated++;}}
 };
 e.stats=stats;e.workers=workers;e.flush=async()=>{for(let i=0;i<3;i++)await Promise.all(workers.flatMap(w=>w.tasks));};
 e.run('cat /home/rookie/case'+q+'.txt');e.win.__p9.navigate('studio');
 if(e.win.__p9.active().lang==='sql')e.id('stSql').onclick();return e;
}
const proof=(e,q=17)=>!!e.win.__p9.save().states[q]?.caseProof;const solution=e=>e.win.__p9.coachSpecs[e.win.__p9.active().level]?.solution;
function start(e,code){e.id('stCode').value=code;e.id('stCode').oninput();e.id('stRun').onclick();}
async function run(e,code){start(e,code);await e.flush();return e.id('stOut').textContent;}
function leaseRun(e,lang,route,input){const l=e.win.__p9.p9Acquire(lang,route);let result; l.onmessage=({data})=>{if(Object.hasOwn(data,'ok')){result=data;l.release();}};l.postMessage(input);return e.flush().then(()=>{assert.ok(result);return clone(result)});}
let n=0;function pass(s){n++;console.log('PASS '+s);}
(async()=>{
 const e=fresh();assert.equal(e.stats.created,0);for(const lang of ['sql','python'])new vm.Script(e.win.__p9.p9Program(lang));pass('no engine loads at startup; both actual generated hosts parse');
 const before=clone(e.win.__p9.save().finance);
 await run(e,"SELECT 'north'");assert.equal(proof(e),false);assert.equal(e.stats.sqlLoads,1);assert.match(e.id('stOut').textContent,/Dataset 2 \(additional\): FAIL/);
 await run(e,solution(e));assert.ok(proof(e));assert.equal(e.stats.created,1);assert.equal(e.stats.sqlLoads,1);assert.equal(e.stats.open,4);assert.equal(e.stats.closed,4);assert.deepEqual(clone(e.win.__p9.save().finance),before);pass('Q17 wrong and valid queries reuse SQL engine; four isolated databases close; proof grants no money');
 e.id('stCoachReturn').onclick();e.run('submit north');assert.equal(e.win.__p9.save().completed.length,17);pass('separate submission still completes quest');
 const p=fresh(18);p.id('stSql').onclick();await run(p,"UPDATE payments SET amount=9999; SELECT amount FROM payments WHERE region='north';");assert.match(p.id('stOut').textContent,/9999/);
 await run(p,"SELECT amount FROM payments WHERE region='north'");assert.match(p.id('stOut').textContent,/2400/);assert.equal(p.stats.sqlLoads,1);assert.equal(p.stats.open,p.stats.closed);pass('practice updates work and are cleared before next query');
 const q=fresh(17),u=q.win.__p9;
 const practice=await leaseRun(q,'sql','academy',{lang:'sql',code:'SELECT COUNT(*) AS n FROM events;',schema:u.acdCurriculum.schema,files:{}});
 assert.ok(practice.ok,JSON.stringify(practice));await run(q,solution(q));assert.equal(q.stats.sqlLoads,1);assert.equal(q.stats.created,1);assert.equal(q.stats.open,q.stats.closed);pass('academy SQL and campaign share engine but not database');
 const rc=await leaseRun(q,'sql','recovery',{...u.rcInput('P2'),code:"SELECT SUM(amount) FROM payments WHERE flagged='yes'"});assert.ok(rc.ok);assert.deepEqual(rc.results,[2575,1045]);assert.equal(q.stats.sqlLoads,1);pass('recovery SQL runner shares module and keeps independent datasets');
 const w=fresh();w.id('stPrepare').onclick();await w.flush();assert.equal(w.stats.sqlLoads,1);assert.equal(w.stats.open,0);assert.equal(proof(w),false);await run(w,solution(w));assert.equal(w.stats.sqlLoads,1);pass('SQL warmup does not execute learner code or award proof');
 const rapid=fresh();rapid.id('stPrepare').onclick();start(rapid,solution(rapid));await rapid.flush();assert.ok(proof(rapid));assert.equal(rapid.stats.created,1);assert.equal(rapid.stats.sqlLoads,1);pass('run immediately after preparation is serialized and does not double-load');
 const stale=fresh();await run(stale,"SELECT 'north'");const physical=stale.workers[0],old=clone(physical.messages.at(-1));start(stale,solution(stale));physical.onmessage({data:old});assert.equal(proof(stale),false);assert.equal(stale.id('stRun').disabled,true);await stale.flush();assert.ok(proof(stale));pass('late message from a prior job on the same worker cannot validate a fresh run');
 const stop=fresh();start(stop,solution(stop));const pending=stop.workers[0],id=pending.data.p9Job;stop.id('stStop').onclick();pending.onmessage({data:{p9Job:id,p9Final:true,p9Ready:true,payload:{ok:true,results:['north','east']}}});await stop.flush();assert.ok(pending.terminated);assert.equal(proof(stop),false);await run(stop,solution(stop));assert.ok(proof(stop));assert.equal(stop.stats.created,2);pass('stop terminates worker and late proof cannot complete the mission; retry works');
 const concurrent=fresh(),v=concurrent.win.__p9,a=v.p9Acquire('sql','campaign'),b=v.p9Acquire('sql','campaign');
 const req=v.c4CoreSqlInput(17,solution(concurrent));let done=0;for(const l of [a,b]){l.onmessage=({data})=>{assert.ok(data.ok);done++;l.release();};l.postMessage(req);}
 await concurrent.flush();assert.equal(done,2);assert.equal(concurrent.stats.created,2);assert.equal(v.slots().length,1);assert.equal(concurrent.stats.terminated,1);pass('concurrent applications use independent overflow worker, retain only one idle SQL engine');
 const idle=fresh();await run(idle,solution(idle));const timer=[...idle.timers.values()].find(t=>t.ms===90000);assert.ok(timer);timer.fn();assert.equal(idle.win.__p9.slots().length,0);assert.equal(idle.stats.terminated,1);pass('idle SQL worker is evicted after 90 seconds');
 const hide=fresh();hide.id('stPrepare').onclick();await hide.flush();hide.win.__p9.p9ClearIdle();assert.equal(hide.stats.terminated,1);pass('background-idle cleanup discards unused prepared sessions');
 const py=fresh(14,'standard',true);py.id('stPrepare').onclick();await py.flush();assert.equal(py.stats.pyLoads,1);assert.equal(proof(py,14),false);await run(py,solution(py));assert.ok(proof(py,14));assert.equal(py.stats.pyLoads,1);assert.equal(py.stats.terminated,1);await run(py,solution(py));assert.equal(py.stats.pyLoads,2);assert.equal(py.stats.terminated,2);pass('prepared Python job uses preloaded interpreter, then retires it before next code execution');
 const expert=fresh(14,'expert');await run(expert,solution(expert));assert.ok(proof(expert,14));assert.match(expert.id('stOut').textContent,/Dataset 3 \(additional\): PASS/);pass('expert Python retains all three independent file datasets');
 const pyPractice=fresh(17);const d=await leaseRun(pyPractice,'python','academy',{lang:'python',code:'print(3+4)',files:{},schema:''});assert.ok(d.ok);assert.equal(d.output,'7');assert.equal(pyPractice.stats.terminated,1);pass('Python academy route executes and retires single-use worker');
 const library=fresh(17),libs=library.win.__p9.c8Library;const lr=await leaseRun(library,'python','library',{code:libs.scripts['risk_score.py'].code,datasets:libs.fixtures.slice(0,2)});assert.ok(lr.ok,JSON.stringify(lr));assert.equal(lr.reports.length,2);pass('editable mission Python library keeps progress and result protocol');
 const recover=fresh(17);const rd=await leaseRun(recover,'python','recovery',{...recover.win.__p9.rcInput('P3'),code:'import csv\ndef solve(path):\n    with open(path) as f:\n        return len({r["record"] for r in csv.DictReader(f) if r["status"]=="fail"})'});assert.ok(rd.ok,JSON.stringify(rd));assert.deepEqual(rd.results,[4,2]);pass('Python recovery executes solve(path) on independent files');
 const change=fresh();await run(change,solution(change));change.id('stPy').onclick();change.id('stPrepare').onclick();await change.flush();assert.equal(change.win.__p9.slots().length,2);change.win.NullGameAccount.switchSlot('different',change.win.NullGameAccount.freshSnapshot(),'test');assert.equal(change.win.__p9.slots().length,0);assert.equal(change.stats.terminated,2);pass('account switch evicts prepared and cached engine state');
 const timeout=fresh();start(timeout,solution(timeout));const t=[...timeout.timers.values()].find(x=>x.ms===60000);assert.ok(t);t.fn();await timeout.flush();assert.equal(proof(timeout),false);assert.match(timeout.id('stStatus').textContent,/timed out/);assert.equal(timeout.stats.terminated,1);pass('time limit terminates busy session and awards no proof');
 const fail=fresh(17,'standard',false,{failLoad:true});fail.id('stPrepare').onclick();await fail.flush();assert.equal(fail.win.__p9.slots().length,0);assert.match(fail.id('stStatus').textContent,/unavailable/);assert.equal(proof(fail),false);pass('failed prepare is retired and gives actionable status');
 const cancelWarm=fresh();cancelWarm.id('stPrepare').onclick();const preparation=cancelWarm.workers[0];cancelWarm.id('stStop').onclick();await cancelWarm.flush();assert.ok(preparation.terminated);assert.equal(cancelWarm.win.__p9.slots().length,0);assert.equal(proof(cancelWarm),false);pass('manual stop also cancels unused preparation');
 const offline=fresh();offline.ctx.navigator.onLine=false;offline.id('stPrepare').onclick();assert.equal(offline.stats.created,0);assert.match(offline.id('stStatus').textContent,/Offline/);pass('offline prepare makes no request');
 // Count actual route initializations in like-for-like ten-query traces; timings include test adapter overhead, not WASM.
 const iterations=10,trace=fresh(18);trace.id('stSql').onclick();let t0=performance.now();for(let i=0;i<iterations;i++)await run(trace,'SELECT COUNT(*) FROM payments');const warmMs=performance.now()-t0;
 const cold=fresh(18,'standard',false,{baseline:true});cold.id('stSql').onclick();t0=performance.now();for(let i=0;i<iterations;i++){await run(cold,'SELECT COUNT(*) FROM payments');assert.match(cold.id('stOut').textContent,/COUNT\(\*\).*3/s);}const coldMs=performance.now()-t0;
 assert.equal(trace.stats.sqlLoads,1);assert.equal(cold.stats.sqlLoads,10);assert.equal(trace.stats.closed,10);assert.equal(cold.stats.terminated,10);assert.equal(cold.stats.open,10);assert.equal(trace.id('stOut').textContent,cold.id('stOut').textContent);pass('ten identical actual 0.7K versus 0.7N SQL runs: one engine init vs ten, identical visible output');
 const bench={iterations,cold:{...cold.stats,elapsedMs:coldMs},warm:{...trace.stats,elapsedMs:warmMs},note:'Actual 0.7K and 0.7N UI + worker code through native SQLite adapter. 0.7K frees practice DB by worker termination; 0.7N calls close for every database. Timings include test-only CPython subprocess overhead; no physical WASM/network timing.'};
 fs.writeFileSync(path.join(__dirname,'runtime-results.json'),JSON.stringify(bench,null,2));console.log(JSON.stringify(bench));console.log(n+' Stage 3 runtime focused scenarios passed.');
})().catch(e=>{console.error(e);process.exit(1)});
