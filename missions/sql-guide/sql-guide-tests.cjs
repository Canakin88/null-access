'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),build=path.join(root,'NULL_ACCESS_Build_0_7K.html'),base=path.join(root,'tests/regression.cjs');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__sql={save:()=>save,active,coachSpecs,coachSqlWorkerSource,c4CoreSqlInput,navigate:uiNavigate};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
const clone=x=>JSON.parse(JSON.stringify(x));
function fresh(q=17,mode='standard',mobile=false){
 const prior={cash:35000,day:45,completed:Array.from({length:q-1},(_,i)=>i+1),level:q,seen:[0,1,2,3,4,5],states:{}};
 const e=env({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]])),mobile});
 let k=0;while(e.id('story05').open&&k++<15)e.id('storyNext').onclick();
 const s=e.win.__sql.save();s.finance.run.mode=mode;s.finance.checkpoints[0].run.mode=mode;
 e.ctx.Worker=class{constructor(){e.worker=this}postMessage(data){this.data=data}terminate(){this.terminated=true}};
 e.run('cat /home/rookie/case'+q+'.txt');e.win.__sql.navigate('studio');e.id('stSql').onclick();return e;
}
const runner=`import sqlite3,json,sys
x=json.load(sys.stdin);c=sqlite3.connect(':memory:')
c.execute(x['schema'])
for row in x['rows']:c.execute(x['insert'],row)
c.execute('PRAGMA query_only=ON')
try:
 r=c.execute(x['code']);print(json.dumps({'output':[{'columns':[i[0] for i in r.description],'values':r.fetchall()}] if r.description else []}))
except Exception as e:print(json.dumps({'error':str(e)}))`;
async function execute(input,source){
 let report;
 class Database{
  constructor(){this.rows=[];}
  run(q,row){if(q.startsWith('CREATE TABLE'))this.schema=q;else if(q.startsWith('INSERT INTO')){this.insert=q;this.rows.push(clone(row))}else assert.equal(q,'PRAGMA query_only=ON')}
  exec(code){const r=spawnSync('python',['-c',runner],{input:JSON.stringify({schema:this.schema,rows:this.rows,insert:this.insert,code}),encoding:'utf8',timeout:5000});assert.equal(r.status,0,r.stderr);const d=JSON.parse(r.stdout);if(d.error)throw Error(d.error);return d.output;}
  close(){}
 }
 const self={postMessage:r=>{report=clone(r)}};
 vm.runInNewContext(source,{self,importScripts(){},initSqlJs:async()=>({Database}),JSON});
 await self.onmessage({data:clone(input)});assert.ok(report);return report;
}
const proof=(e,q=17)=>!!e.win.__sql.save().states[q]?.caseProof;
async function run(e,code){e.id('stCode').value=code;e.id('stCode').oninput();e.id('stRun').onclick();const w=e.worker,d=await execute(w.data,e.win.__sql.coachSqlWorkerSource);w.onmessage({data:d});return d;}
let n=0;const pass=s=>{console.log('PASS '+s);n++};
(async()=>{
 const e=fresh(),u=e.win.__sql,solution=u.coachSpecs[17].solution;
 assert.equal(u.coachSqlWorkerSource,fs.readFileSync(path.join(__dirname,'mission-sql-worker.js'),'utf8'));assert.match(e.id('stCoachGoal').textContent,/SINGLE largest/);assert.match(e.id('stCoachMethod').textContent,/not outrank/);for(let i=0;i<7;i++)e.id('stCoachHintBtn').onclick();assert.match(e.id('stCoachHint').textContent,/Hint 7\/7/);pass('Q17 guidance and seven progressive hints distinguish individual payments from totals');
 for(const [name,query,results] of [
  ['worked solution',solution,['north','east']],
  ['valid CTE',"WITH flagged_payments AS (SELECT * FROM payments WHERE flagged='yes') SELECT region FROM flagged_payments ORDER BY amount DESC LIMIT 1",['north','east']],
  ['valid correlated maximum',"SELECT region FROM payments WHERE flagged='yes' AND amount=(SELECT MAX(amount) FROM payments WHERE flagged='yes')",['north','east']]
 ]){const x=fresh(),d=await run(x,query);assert.deepEqual(d.results,results);assert.equal(proof(x),true);pass(name+' accepted on both datasets');}
 for(const [name,query,check] of [
  ['literal output',"SELECT 'north'",/visible result is correct/],
  ['ignoring flag','SELECT region FROM payments ORDER BY amount DESC LIMIT 1',/visible result is correct/],
  ['sum by region',"SELECT region FROM payments WHERE flagged='yes' GROUP BY region ORDER BY SUM(amount) DESC LIMIT 1",/visible result is correct/],
  ['select amount',"SELECT amount FROM payments WHERE flagged='yes' ORDER BY amount DESC LIMIT 1",/one column/],
  ['too many columns',"SELECT region,amount FROM payments WHERE flagged='yes' ORDER BY amount DESC LIMIT 1",/1 row\(s\) and 2 column\(s\)/],
  ['too many rows',"SELECT region FROM payments WHERE flagged='yes' ORDER BY amount DESC",/2 row\(s\) and 1 column\(s\)/],
  ['empty result',"SELECT region FROM payments WHERE flagged='invalid' LIMIT 1",/0 row\(s\)/],
  ['wrong table','SELECT region FROM transactions LIMIT 1',/no such table/],
  ['multiple statements','SELECT region FROM payments; DELETE FROM payments;',/one SELECT/],
 ]){const x=fresh();await run(x,query);assert.equal(proof(x),false,name);assert.match(e.id('stCoach').textContent||e.id('stCoachGoal').textContent,/SINGLE largest/);assert.match(x.id('stOut').textContent,check,name);pass(name+' rejected with specific feedback');}
 const partial=fresh();const d=await run(partial,"SELECT region FROM payments WHERE amount=(SELECT MAX(amount) FROM payments WHERE flagged='yes') AND amount>1000");assert.equal(d.results[0],'north');assert.equal(d.results[1],null);assert.match(partial.id('stOut').textContent,/Dataset 1 \(visible\): PASS/);assert.match(partial.id('stCoachAdvice').textContent,/visible result is correct, but an additional dataset returned an invalid result/);assert.equal(proof(partial),false);pass('visible pass retained when additional query returns no row');
 for(const mode of ['assisted','expert']){const x=fresh(17,mode,mode==='assisted'),d=await run(x,solution);assert.deepEqual(d.results,mode==='expert'?['north','east','west']:['north','east']);assert.ok(proof(x));const before=x.win.__sql.save().completed.length;x.id('stCoachReturn').onclick();x.run('submit north');assert.equal(x.win.__sql.save().completed.length,before+1);pass(mode+' solution and separate submit work');}
 const sum=fresh(13),d13=await run(sum,sum.win.__sql.coachSpecs[13].solution);assert.deepEqual(d13.results,[4200,1775]);assert.equal(proof(sum,13),true);pass('Q13 SQL validator remains compatible');
 console.log(n+' SQL guidance focused scenarios passed.');
})().catch(e=>{console.error(e);process.exit(1)});
