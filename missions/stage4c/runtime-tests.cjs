'use strict';
// Run every recovery worker fixture using real CPython and SQLite through test-only adapters.
// This validates the *worker's* data/result protocol and source programs, not CDN/WASM loading.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const dir=__dirname,src=fs.readFileSync(path.join(dir,'recovery-cases.js'),'utf8'),core=fs.readFileSync(path.join(dir,'core-studio.js'),'utf8'),worker=fs.readFileSync(path.join(dir,'recovery-worker.js'),'utf8');
const specs=vm.runInNewContext(src+'\n'+core+'\n({rcCases,rcInput,rcValidate,c4CoreSqlInput,c4CoreReport})');
const clone=x=>JSON.parse(JSON.stringify(x));
function native(program,input){
 const run=spawnSync('python',['-c',program],{input:JSON.stringify(input),encoding:'utf8',timeout:5000,maxBuffer:64000});
 if(run.error||run.status!==0)throw Error(run.error?.message||run.stderr);
 return JSON.parse(run.stdout);
}
const pythonRunner=`import json,sys,tempfile,pathlib,contextlib,io
x=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)/'data.csv';p.write_text(x['csv'])
 g={}
 with contextlib.redirect_stdout(io.StringIO()):
  exec(x['code'],g)
  result=g['solve'](str(p))
 print(json.dumps(result))`;
const sqlRunner=`import sqlite3,json,sys
x=json.load(sys.stdin);c=sqlite3.connect(':memory:')
c.execute(x['schema'])
for row in x['rows']:c.execute(x['insert'],row)
c.execute('PRAGMA query_only=ON')
r=c.execute(x['code'])
print(json.dumps([{'values':r.fetchall()}] if r.description else []))`;
async function execute(input){
 let report;const files=new Map();
 const py={FS:{writeFile:(p,x)=>files.set(p,x),unlink:p=>files.delete(p)},setStdout(){},setStderr(){},toPy:()=>({source:'',destroy(){}}),
  async runPythonAsync(code,{globals}){
   if(!code.startsWith('import json as _rc_json\n')){globals.source=code;return undefined}
   const file=JSON.parse(code.match(/solve\((.+)\)\)$/)[1]);
   return JSON.stringify(native(pythonRunner,{code:globals.source,csv:files.get(file)}));
  }};
 class Database{
  constructor(){this.rows=[];this.closed=false}
  run(q,row){if(q.startsWith('CREATE TABLE'))this.schema=q;else if(q.startsWith('INSERT INTO')){this.insert=q;this.rows.push(clone(row))}else assert.equal(q,'PRAGMA query_only=ON')}
  exec(code){return native(sqlRunner,{schema:this.schema,insert:this.insert,rows:this.rows,code})}
  close(){this.closed=true}
 }
 const self={postMessage:r=>{report=clone(r)}};
 vm.runInNewContext(worker,{self,importScripts(){},loadPyodide:async()=>py,initSqlJs:async()=>({Database}),JSON});
 await self.onmessage({data:clone(input)});assert.ok(report);return report;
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
  const request=clone(specs.rcInput(id));assert.equal(request.datasets.some(d=>Object.hasOwn(d,'expected')),false,id+' leaks expected answers'); // column name expected_checksum is allowed
  const report=await execute({...request,code:code[id]});assert.equal(report.ok,true,JSON.stringify(report));assert.ok(specs.rcValidate(id,report.results),id);pass(id+' real native '+request.lang+' solution passes both datasets');
  const expected=specs.rcCases[id].datasets[0].expected;
  const hardcoded=request.lang==='sql'?'SELECT '+JSON.stringify(expected):'def solve(path):\n    return '+JSON.stringify(expected);
  const spoof=await execute({...request,code:hardcoded});assert.ok(!spoof.ok||!specs.rcValidate(id,spoof.results));pass(id+' literal visible answer cannot pass held-out dataset');
 }
 const multi=await execute({...specs.rcInput('E2'),code:'SELECT * FROM incidents;'});assert.equal(multi.ok,false);pass('SQL multi-row output rejected');
 const write=await execute({...specs.rcInput('E2'),code:'SELECT 400; DROP TABLE incidents;'});assert.equal(write.ok,false);pass('multiple/mutating SQL statements rejected');
 const missing=await execute({...specs.rcInput('E1'),code:'def solve(path):\n    print("BLUE")'});assert.equal(missing.ok,false);pass('Python must return scalar, not print an answer');
 const bad=await execute({...specs.rcInput('E3'),code:'def solve(path) invalid'});assert.equal(bad.ok,false);pass('Python syntax error surfaced');
 for(const [id,q] of [[13,"SELECT SUM(amount) FROM payments WHERE flagged='yes'"],[17,"SELECT region FROM payments WHERE flagged='yes' ORDER BY amount DESC LIMIT 1"]]){
  const request=specs.c4CoreSqlInput(id,q);const report=await execute(request);assert.ok(specs.c4CoreReport(id,report).verified);pass('Core Mission '+id+' SQL proof passes two independent datasets');
  const wrong=await execute(specs.c4CoreSqlInput(id,id===13?'SELECT 4200':"SELECT 'north'"));assert.equal(specs.c4CoreReport(id,wrong).verified,false);pass('Core Mission '+id+' literal answer rejected');
 }
 console.log(count+' native interpreter / worker protocol scenarios passed.');
})().catch(err=>{console.error(err);process.exit(1)});
