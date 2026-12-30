'use strict';
// Replay Stage 4B's integration scenarios on Stage 4C; adapt only the deliberately changed proof mechanism.
// Fake Worker transport here; runtime-tests.cjs independently executes actual source against native interpreters.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const base=path.join(__dirname,'../../economy/live/integration-tests.cjs');
const build=path.resolve(process.argv[2]||path.join(__dirname,'../../NULL_ACCESS_Build_0_7E.html'));
let source=fs.readFileSync(base,'utf8')
 .replace("const build=path.resolve(process.argv[2]||path.join(__dirname,'../../NULL_ACCESS_Build_0_7B.html'));","const build="+JSON.stringify(build)+";")
 .replace("window.__fin={fCash","window.__fin={rcOpen,rcRun,rcSettle,rcClose,rcValidate,rcProofCurrent,rcId:()=>rcId,rcProof:()=>rcProof,rcCases,c4MapOpen,netSelect,netRender,c4Hints,c4CoreReport,fCash")
 .replace("const fresh=opts=>{const e=env(opts);dismiss(e);return e};",`const fresh=opts=>{const e=env(opts);dismiss(e);e.ctx.navigator.onLine=false;e.ctx.Worker=class{constructor(){e.worker=this}postMessage(data){this.data=data}terminate(){this.terminated=true}};return e};
function validate(e,id,results){const u=e.win.__fin;assert.equal(u.rcOpen(id),true);assert.equal(u.rcRun(),true);assert.equal(e.worker.data.datasets.length,2);e.worker.onmessage({data:{ok:true,results}});return u.rcProofCurrent();}
function settle(e,id,results){assert.ok(validate(e,id,results));return e.win.__fin.rcSettle();}`)
 .replace("assert.equal(p.fRecovery('E1','BLUE',true).ok,true)","assert.equal(settle(poor,'E1',['BLUE','VIOLET']),true)")
 .replace("assert.equal(h.fRecovery('P1','archive-b',true).ok,true)","assert.equal(settle(short,'P1',['archive-b','archive-q']),true)")
 .replace("console.log(count+' Stage 4B integration scenarios passed.');",`
 // Stage 4C specific checks: user-visible proof gate, stale states, account safety, map and hints.
 const lab=fresh(),v=lab.win.__fin;normal(lab);v.fWait(7,true);v.fWait(7,true);
 const initial=clone(lab.snapshot());assert.equal(v.rcOpen('E2'),false);assert.equal(v.fRecovery('E1','BLUE',true).ok,false);
 assert.equal(v.rcOpen('E1'),true);assert.equal(lab.id('rcWorkspace').hidden,false);assert.equal(lab.id('rcPractice').hidden,true);
 assert.equal(v.rcSettle(),false);assert.equal(v.rcRun(),true);
 const post=lab.worker.data;assert.equal(post.lang,'python');assert.ok(post.datasets.every(d=>!('expected' in d)));
 lab.worker.onmessage({data:{ok:true,results:['BLUE','BLUE']}});
 assert.equal(v.rcProofCurrent(),false);assert.equal(lab.id('rcSettle').disabled,true);assert.equal(v.save().day,initial.campaign.day);assert.equal(v.save().cash,initial.campaign.cash);pass('recovery requires two real result reports; literal answer and locked contract blocked');
 assert.equal(validate(lab,'E1',['BLUE','VIOLET']),true);lab.id('rcCode').value+='\\n# changed';lab.id('rcCode').oninput();assert.equal(v.rcProofCurrent(),false);assert.equal(v.rcSettle(),false);pass('editing recovery draft invalidates verification');
 assert.equal(validate(lab,'E1',['BLUE','VIOLET']),true);const beforeSettle=v.save().day;lab.ctx.confirm=()=>false;assert.equal(v.rcSettle(),false);assert.equal(v.save().day,beforeSettle);lab.ctx.confirm=()=>true;
 assert.equal(v.rcSettle(),true);assert.ok(v.fStage().used.includes('E1'));assert.equal(v.rcOpen('E1'),false);assert.equal(lab.id('rcPractice').hidden,false);
 assert.deepEqual(lab.snapshot().studio,initial.studio);pass('confirmed settlement only once; original Python/SQL drafts untouched');
 const stale=fresh(),w=stale.win.__fin;normal(stale);w.fWait(7,true);w.fWait(7,true);assert.equal(w.rcOpen('E1'),true);assert.equal(w.rcRun(),true);
 const delayed=stale.worker;w.rcClose();delayed.onmessage({data:{ok:true,results:['BLUE','VIOLET']}});assert.equal(w.rcProofCurrent(),false);assert.equal(stale.snapshot().campaign.finance.run.used.length,0);pass('late worker callback after closing cannot authorize a reward');
 const staleFinance=fresh(),sf=staleFinance.win.__fin;normal(staleFinance);sf.fWait(7,true);sf.fWait(7,true);assert.equal(validate(staleFinance,'E1',['BLUE','VIOLET']),true);sf.fWait(7,true);assert.equal(sf.rcProofCurrent(),false);assert.equal(sf.rcSettle(),false);pass('financial checkpoint changes expire existing validation');
 const cancel=fresh(),ca=cancel.win.__fin;normal(cancel);ca.fWait(7,true);ca.fWait(7,true);ca.rcOpen('E1');ca.rcRun();const pending=cancel.worker;cancel.id('rcStop').onclick();assert.equal(pending.terminated,true);pending.onmessage({data:{ok:true,results:['BLUE','VIOLET']}});assert.equal(ca.rcProofCurrent(),false);
 ca.rcRun();cancel.worker.onmessage({data:{ok:false,error:'SyntaxError'}});assert.match(cancel.id('rcStatus').textContent,/Execution error/);assert.equal(cancel.id('rcSettle').disabled,true);pass('runtime stop and error are free and cannot authorize settlement');
 const changing=fresh(),ch=changing.win.__fin;normal(changing);ch.fWait(7,true);ch.fWait(7,true);ch.rcOpen('E1');ch.rcRun();const changingWorker=changing.worker;
 changing.win.NullGameAccount.switchSlot('new-test',changing.win.NullGameAccount.freshSnapshot(),'new-test');changingWorker.onmessage({data:{ok:true,results:['BLUE','VIOLET']}});assert.equal(ch.rcId(),'');assert.equal(ch.rcProofCurrent(),false);assert.equal(ch.save().cash,1000);pass('account switch cancels in-flight recovery and discards temporary draft');
 const map=fresh(),m=map.win.__fin;normal(map);m.netSelect(5);assert.match(map.id('rcMapGoal').textContent,/locked/);assert.match(map.id('rcMapOps').innerHTML,/data-map-quest="17"[^>]+disabled/);assert.equal(m.c4MapOpen(17),false);m.netSelect(1);assert.equal(m.c4MapOpen(1),true);q1(map);assert.match(map.id('rcMapOps').innerHTML,/01 · First Contact[\\s\\S]*Complete/);assert.equal(m.c4Hints(m.missions[12]).length,3);assert.ok(!m.c4Hints(m.missions[12]).join(' ').includes('4200'));assert.ok(!m.c4Hints(m.missions[15]).join(' ').includes('RELAY-4'));pass('map navigation respects locks and progress; hints avoid evidence answers');
 const mobile=fresh({mobile:true}),mo=mobile.win.__fin;normal(mobile);mo.fWait(7,true);mo.fWait(7,true);assert.equal(mo.rcOpen('E1'),true);assert.equal(mobile.id('rcWorkspace').hidden,false);assert.equal(mobile.snapshot().campaign.currentView,'studio');mo.rcClose(true);assert.equal(mobile.snapshot().campaign.currentView,'campaign');pass('mobile-mode recovery opens and returns to finance');
 for(const [quest,answer,alternate,sql] of [[13,4200,1775,"SELECT SUM(amount) FROM payments WHERE flagged='yes'"],[17,'north','east',"SELECT region FROM payments WHERE flagged='yes' ORDER BY amount DESC LIMIT 1"]]){
  const prior={cash:25000,day:42,completed:Array.from({length:quest-1},(_,i)=>i+1),level:quest,seen:[0,1,2,3,4,5],states:{}};
  const qe=fresh({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]]))}),qa=qe.win.__fin;
  run(qe,'cat /home/rookie/case'+quest+'.txt');qe.id('stSql').onclick();qe.id('stCode').value=sql;qe.id('stCode').oninput();qe.id('stRun').onclick();assert.equal(qe.worker.data.datasets.length,2);
  qe.worker.onmessage({data:{ok:true,results:[answer,answer]}});assert.notEqual(qa.save().states[quest].caseProof,true);
  qe.id('stRun').onclick();qe.worker.onmessage({data:{ok:true,results:[answer,alternate]}});assert.equal(qa.save().states[quest].caseProof,true);
  assert.equal(qa.save().completed.length,quest-1);run(qe,'submit '+answer);assert.equal(qa.save().completed.length,quest);verify(qe);pass('original Quest '+quest+' requires two SQL results and separate terminal submission');
 }
 // An actual Build 0.7B-generated guest checkpoint must load without migration or loss.
 const olderPath=path.join(__dirname,'../../NULL_ACCESS_Build_0_7B.html');
 let olderSrc=fs.readFileSync(base,'utf8').split('const results=[];')[0].replace("const file=process.argv[2]||","const file="+JSON.stringify(olderPath)+"||").replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')").replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}");
 olderSrc+='\\nmodule.exports={env};';const om=new Module(base,module);om.filename=base;om.paths=module.paths;om._compile(olderSrc,base);
 const older=om.exports.env();dismiss(older);q1(older);older.id('stCode').value='print("old 0.7B draft")';older.id('stCode').oninput();
 const original=older.snapshot(),newer=fresh({storage:new Storage(older.storage.map)}),resumed=newer.snapshot();
 assert.deepEqual(resumed.campaign.finance,original.campaign.finance);assert.deepEqual(resumed.campaign.completed,[1]);assert.equal(resumed.studio.python,original.studio.python);pass('actual 0.7B guest save resumes in 0.7C with same finance timeline and code');
 console.log(count+' Stage 4E campaign scenarios passed (original script offline fallback) (simulated DOM and Worker transport).');`);
const m=new Module(base,module);m.filename=base;m.paths=module.paths;m._compile(source,base);
