'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),build=path.join(root,'NULL_ACCESS_Build_0_7I.html'),base=path.join(root,'tests/regression.cjs');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__coach={save:()=>save,active,c4Hints,coachSpecs,coachReport,coachPythonInput,coachPythonWorkerSource,c7RelayState,acdId:()=>acdId,navigate:uiNavigate};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
const worker=fs.readFileSync(path.join(__dirname,'mission-python-worker.js'),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));let n=0;const pass=s=>{console.log('PASS '+s);n++;};
function fresh(q=14,mode='standard',mobile=false){
 const prior={cash:35000,day:45,completed:Array.from({length:q-1},(_,i)=>i+1),level:q,seen:[0,1,2,3,4,5],states:{}};
 const e=env({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]])),mobile});
 let k=0;while(e.id('story05').open&&k++<15)e.id('storyNext').onclick();
 const s=e.win.__coach.save();s.finance.run.mode=mode;s.finance.checkpoints[0].run.mode=mode;
 e.ctx.Worker=class{constructor(){e.worker=this}postMessage(data){this.data=data}terminate(){this.terminated=true}};
 e.run('cat /home/rookie/case'+q+'.txt');e.win.__coach.navigate('studio');if(e.win.__coach.active().lang==='sql')e.id('stSql').onclick();return e;
}
const nativePy=`import json,sys,tempfile,pathlib,contextlib,io,os
x=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as d:
 os.chdir(d)
 for k,v in x['files'].items(): pathlib.Path(k).write_text(v)
 out,err=io.StringIO(),io.StringIO()
 problem=''
 try:
  with contextlib.redirect_stdout(out),contextlib.redirect_stderr(err): exec(x['code'],{})
 except BaseException as e: problem=type(e).__name__+': '+str(e)
 print(json.dumps({'out':out.getvalue(),'err':err.getvalue(),'problem':problem}))`;
function native(code,files){
 const r=spawnSync('python',['-c',nativePy],{input:JSON.stringify({code,files}),encoding:'utf8',timeout:4000,maxBuffer:100000});
 if(r.status!==0)throw Error(r.stderr||String(r.error));return JSON.parse(r.stdout);
}
async function execute(input){
 let report,stdout,stderr;const files={};
 const py={FS:{writeFile:(k,v)=>files[k]=v,unlink:k=>delete files[k]},setStdout:o=>stdout=o.batched,setStderr:o=>stderr=o.batched,toPy:()=>({destroy(){}}),async runPythonAsync(code){const r=native(code,files);for(const [out,fn] of [[r.out,stdout],[r.err,stderr]])if(out)for(const l of out.replace(/\n$/,'').split('\n'))fn(l);if(r.problem)throw Error(r.problem);}};
 const self={postMessage:d=>report=clone(d)};vm.runInNewContext(worker,{self,importScripts(){},loadPyodide:async()=>py});
 await self.onmessage({data:clone(input)});return report;
}
function run(e,code){e.id('stCode').value=code;e.id('stCode').oninput();e.id('stRun').onclick();return e.worker;}
const send=(w,result)=>w.onmessage({data:result});
const proof=e=>!!e.win.__coach.save().states[e.win.__coach.active().level]?.caseProof;
(async()=>{
 const e=fresh(),u=e.win.__coach,goal=u.coachSpecs[14];
 assert.equal(e.id('stCoach').hidden,false);assert.match(e.id('stCoachGoal').textContent,/most FAILED/);assert.match(e.id('stCoachTests').textContent,/2 validation/);assert.match(u.c7RelayState().next,/2 datasets/);assert.equal(e.id('stRun').textContent,'Run & validate mission');pass('Q14 step 2 explicitly describes the task, format and independent validation');
 assert.ok(u.c4Hints(u.active()).length>=6);const orig='existing output';e.id('stOut').textContent=orig;for(let i=0;i<6;i++)e.id('stCoachHintBtn').onclick();assert.match(e.id('stCoachHint').textContent,/Hint 6\/6/);assert.equal(e.id('stOut').textContent,orig);pass('six progressive hints do not replace code output');
 e.id('stCoachStudy').onclick();assert.equal(u.acdId(),'py21');assert.equal(e.snapshot().campaign.currentView,'academy');u.navigate('studio');pass('mission study link opens relevant academy lesson');
 assert.equal(e.id('stCoachAnswer').hidden,true);e.id('stCoachReveal').onclick();assert.equal(e.id('stCoachAnswer').hidden,false);e.id('stCoachLoad').onclick();assert.equal(e.id('stCode').value,goal.solution);assert.equal(proof(e),false);pass('opt-in worked solution loads but never grants proof');
 const before=clone(e.snapshot().campaign.finance);
 const hard=run(e,'print("admin")');assert.equal(hard.data.datasets.length,2);
 const r=await execute(hard.data);assert.deepEqual(r.results,['admin','admin']);send(hard,r);
 assert.equal(proof(e),false);assert.match(e.id('stStatus').textContent,/Validation failed/);assert.match(e.id('stOut').textContent,/Dataset 1 \(visible\): PASS/);assert.match(e.id('stOut').textContent,/Dataset 2 \(additional\): FAIL/);assert.match(e.id('stCoachAdvice').textContent,/visible result is correct/);assert.deepEqual(e.snapshot().campaign.finance,before);pass('reproduced reported admin output: visible pass, additional fail, actionable feedback, no reward');
 const all='import csv\nfrom collections import Counter\nwith open("access_logs.csv") as f:\n    c=Counter(r["username"] for r in csv.DictReader(f))\nprint(c.most_common(1)[0][0])';
 const allRun=run(e,all),allResult=await execute(allRun.data);assert.equal(allResult.results[0],'admin');assert.notEqual(allResult.results[1],'relay');send(allRun,allResult);assert.equal(proof(e),false);pass('alternate data detects counting successful events as well as failures');
 const altCode='import csv\nfrom collections import Counter\nwith open("access_logs.csv") as f:\n    c=Counter(r["username"] for r in csv.DictReader(f) if r["status"]=="failed")\nprint(c.most_common(1)[0][0])';
 const correct=run(e,altCode),correctResult=await execute(correct.data);assert.deepEqual(correctResult.results,['admin','relay']);send(correct,correctResult);assert.equal(proof(e),true);assert.match(e.id('stStatus').textContent,/accepted/);assert.equal(e.id('stCoachReturn').hidden,false);assert.deepEqual(e.snapshot().campaign.finance,before);e.id('stCoachReturn').onclick();assert.equal(e.snapshot().campaign.currentView,'game');e.run('submit admin');assert.equal(e.win.__coach.save().completed.length,14);pass('alternative valid Counter solution passes both datasets and separate submission completes Q14');
 const cases=[['assisted',2],['standard',2],['expert',3]];
 for(const [mode,count] of cases){const x=fresh(14,mode),w=run(x,x.win.__coach.coachSpecs[14].solution),d=await execute(w.data);assert.equal(w.data.datasets.length,count);assert.equal(d.results.length,count);send(w,d);assert.equal(proof(x),true);pass('Q14 worked solution runs correctly in '+mode+' mode');}
 const missing=fresh(),no=run(missing,'x=5');send(no,await execute(no.data));assert.match(missing.id('stCoachAdvice').textContent,/missing print/);assert.equal(proof(missing),false);pass('missing print produces explicit troubleshooting');
 const fmt=fresh(),formatted=run(fmt,goal.solution.replace('print(top_account)','print("Account:",top_account)'));send(formatted,await execute(formatted.data));assert.equal(proof(fmt),false);assert.match(fmt.id('stCoachAdvice').textContent,/no label/);pass('formatted result is distinguished from required scalar');
 const exc=fresh(),err=run(exc,goal.solution+'\nif top_account != "admin": raise ValueError("test")');send(err,await execute(err.data));assert.equal(proof(exc),false);assert.match(exc.id('stCoachAdvice').textContent,/visible result is correct, but an additional dataset could not execute/);assert.match(exc.id('stCoachChecks').children[1].textContent,/ValueError/);pass('alternate-only runtime error preserves visible pass and identifies failing dataset');
 const debug=fresh(),d=run(debug,goal.solution.replace('print(top_account)','print(attempts)\nprint("  "+top_account+"  ")'));send(d,await execute(d.data));assert.equal(proof(debug),true);pass('valid code with earlier debug output and surrounding whitespace accepted');
 const stop=fresh(),pending=run(stop,goal.solution);stop.id('stStop').onclick();send(pending,{ok:true,results:['admin','relay']});assert.equal(proof(stop),false);assert.ok(pending.terminated);const next=run(stop,goal.solution);stop.id('stSql').onclick();send(next,{ok:true,results:['admin','relay']});assert.equal(proof(stop),false);assert.ok(next.terminated);pass('stop and language switch reject stale worker replies');
 const account=fresh(),w=run(account,goal.solution);account.win.NullGameAccount.switchSlot('other',account.win.NullGameAccount.freshSnapshot(),'other');send(w,{ok:true,results:['admin','relay']});assert.equal(account.win.__coach.save().completed.length,0);assert.equal(account.id('stCoach').hidden,true);pass('account change cancels pending validation and resets guidance');
 for(const q of [18,19])for(const mode of ['standard','expert']){const x=fresh(q,mode),w=run(x,x.win.__coach.coachSpecs[q].solution);send(w,await execute(w.data));assert.equal(proof(x),true);pass('Q'+q+' solved using native Python in '+mode+' mode');}
 for(const [q,answer,alt] of [[13,4200,1775],[17,'north','east']]){const x=fresh(q),w=run(x,x.win.__coach.coachSpecs[q].solution);send(w,{ok:true,results:[answer,answer]});assert.equal(proof(x),false);assert.match(x.id('stCoachAdvice').textContent,/visible result is correct/);send(run(x,x.win.__coach.coachSpecs[q].solution),{ok:true,results:[answer,alt]});assert.ok(proof(x));pass('Q'+q+' SQL shows the independent checks and retains the proof gate');}
 const mobile=fresh(14,'standard',true);mobile.id('stCoachHintBtn').onclick();assert.equal(mobile.id('stCoachHint').hidden,false);assert.equal(mobile.id('stCoach').hidden,false);pass('mobile-mode fixture exposes coding guide and hints');
 assert.equal(u.coachPythonWorkerSource,worker);console.log(n+' Mission Coach focused scenarios passed (real native CPython adapter and simulated DOM/worker transport).');
})().catch(e=>{console.error(e);process.exit(1)});
