'use strict';
// Exercise the actual Stage 4D worker source using real CPython and SQLite behind test-only runtime adapters.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const specs=vm.runInNewContext(read('missions/stage4c/recovery-cases.js')+'\n'+read('missions/stage4d/difficulty.js')+'\n'+read('missions/stage4c/core-studio.js')+"\nconst studioCSV='username,status\\nadmin,failed\\nguest,success\\nadmin,failed\\noperator_07,failed\\nadmin,failed\\nguest,failed\\n';\n({rcCases,c7RecoveryDatasets,c7ExpertPyInput,c7ExpertPyReport,c7ExpertSQLRows,c7ExpertSQLExpected,c7ExpertPyExpected})");
const worker=read('missions/stage4d/challenge-worker.js');
const nativePy=`import json,sys,tempfile,pathlib,contextlib,io,os
x=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as d:
 os.chdir(d)
 for k,v in x['files'].items(): pathlib.Path(k.lstrip('/')).write_text(v)
 g={}
 output=io.StringIO()
 with contextlib.redirect_stdout(output):
  exec(x['code'],g)
  result=g['solve'](x['path'].lstrip('/')) if x.get('path') else None
 print(json.dumps({'result':result,'stdout':output.getvalue()}))`;
const nativeSql=`import sqlite3,json,sys
x=json.load(sys.stdin);c=sqlite3.connect(':memory:');c.execute(x['schema'])
for row in x['rows']:c.execute(x['insert'],row)
c.execute('PRAGMA query_only=ON');r=c.execute(x['code'])
print(json.dumps([{'values':r.fetchall()}] if r.description else []))`;
function native(program,input){const r=spawnSync('python',['-c',program],{input:JSON.stringify(input),encoding:'utf8',timeout:4000,maxBuffer:64000});if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr);return JSON.parse(r.stdout)}
async function execute(input){
 let report,stdout;const files=new Map();
 const py={FS:{writeFile:(p,x)=>files.set(p,x),unlink:p=>files.delete(p)},setStdout:v=>{stdout=v.batched},setStderr(){},toPy:()=>({source:'',destroy(){}}),
  async runPythonAsync(code,{globals}){
   if(code.startsWith('import json as _rc_json\n')){const p=JSON.parse(code.match(/solve\((.+)\)\)$/)[1]);return JSON.stringify(native(nativePy,{code:globals.source,files:Object.fromEntries(files),path:p}).result)}
   if(input.lang==='campaign-python'){const r=native(nativePy,{code,files:Object.fromEntries(files)});for(const line of r.stdout.trimEnd().split('\n'))stdout(line);return;}
   globals.source=code;return undefined;
  }};
 class Database{constructor(){this.rows=[]}run(q,row){if(q.startsWith('CREATE TABLE'))this.schema=q;else if(q.startsWith('INSERT INTO')){this.insert=q;this.rows.push(row)}else assert.equal(q,'PRAGMA query_only=ON')}exec(code){return native(nativeSql,{schema:this.schema,insert:this.insert,rows:this.rows,code})}close(){}}
 const self={postMessage:r=>{report=JSON.parse(JSON.stringify(r))}};vm.runInNewContext(worker,{self,importScripts(){},loadPyodide:async()=>py,initSqlJs:async()=>({Database}),JSON});
 await self.onmessage({data:JSON.parse(JSON.stringify(input))});return report;
}
const code={
 E1:'import csv\ndef solve(path):\n    with open(path) as f:\n        return next(r["marker"] for r in csv.DictReader(f) if r["status"]=="CORRUPT")',
 E2:"SELECT SUM(amount) FROM incidents WHERE status='open';",
 E3:'import csv\ndef solve(path):\n    with open(path) as f:\n        return sum(int(r["value"])==0 for r in csv.DictReader(f))',
 P1:'import csv\ndef solve(path):\n    with open(path) as f:\n        return next(r["archive"] for r in csv.DictReader(f) if r["expected_checksum"]!=r["actual_checksum"])',
 P2:"SELECT SUM(amount) FROM payments WHERE flagged='yes';",
 P3:'import csv\ndef solve(path):\n    with open(path) as f:\n        return len({r["record"] for r in csv.DictReader(f) if r["status"]=="fail"})'
};
let count=0;function pass(x){count++;console.log('PASS',x)}
(async()=>{
 for(const id of Object.keys(code)){
  const c=specs.rcCases[id],ds=specs.c7RecoveryDatasets(id,'expert'),request={lang:c.lang,code:code[id],table:c.table||null,columns:c.columns||null,datasets:ds.map(d=>c.lang==='python'?{csv:d.csv}:{rows:d.rows})};
  const r=await execute(request);assert.equal(r.ok,true,JSON.stringify(r));assert.deepEqual(r.results,Array.from(ds,d=>d.expected));
  pass('Expert '+id+' executes all 3 independent datasets using native '+c.lang);
 }
 for(const [quest,q,expected] of [[13,"SELECT SUM(amount) FROM payments WHERE flagged='yes'",[4200,1775,1000]],[17,"SELECT region FROM payments WHERE flagged='yes' ORDER BY amount DESC LIMIT 1",['north','east','west']]]){
  const r=await execute({lang:'sql',table:'payments',columns:[['region','TEXT'],['amount','INTEGER'],['flagged','TEXT']],code:q,datasets:[{rows:[['north',2400,'yes'],['south',1800,'yes'],['west',95,'no']]},{rows:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]},{rows:specs.c7ExpertSQLRows}]});
  assert.equal(r.ok,true,JSON.stringify(r));assert.deepEqual(r.results,expected);pass('Expert core SQL '+quest+' returns 3 correct typed scalars');
 }
 const scripts={14:'import csv\nfrom collections import Counter\nwith open("access_logs.csv") as f:\n    c=Counter(r["username"] for r in csv.DictReader(f) if r["status"]=="failed")\nprint(c.most_common(1)[0][0])',18:'import base64\nwith open("message.txt") as f:\n    print(base64.b64decode(f.read()).decode())',19:'import csv\nwith open("access_logs.csv") as f:\n    print(sum(r["status"]=="failed" for r in csv.DictReader(f)))'};
 for(const id of [14,18,19]){const r=await execute(specs.c7ExpertPyInput(id,scripts[id]));assert.ok(specs.c7ExpertPyReport(id,r).verified,JSON.stringify(r));pass('Expert core Python '+id+' executes original print-based exercise across 3 fresh datasets');}
 const hard=await execute(specs.c7ExpertPyInput(14,'print("admin")'));assert.equal(specs.c7ExpertPyReport(14,hard).verified,false);pass('hard-coded first dataset answer rejected in expert Python');
 const bad=await execute({lang:'sql',code:'SELECT 1',table:'payments',columns:[['amount','INTEGER']],datasets:[{rows:[[1]]}]});assert.equal(bad.ok,false);pass('unsupported dataset count rejected');
 console.log(count+' Stage 4D native interpreter and worker-protocol scenarios passed.');
})().catch(err=>{console.error(err);process.exit(1)});
