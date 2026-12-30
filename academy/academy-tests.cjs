'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),build=path.join(root,'NULL_ACCESS_Build_0_7H.html'),base=path.join(root,'tests/regression.cjs');
const html=fs.readFileSync(build,'utf8'),old=fs.readFileSync(path.join(root,'NULL_ACCESS_Build_0_7G.html'),'utf8');
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'curriculum.json'),'utf8')),worker=fs.readFileSync(path.join(__dirname,'academy-worker.js'),'utf8');
let source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__acd={open:acdOpen,select:acdSelect,navigate:uiNavigate,match:acdMatches,curriculum:acdCurriculum,workerSource:acdWorkerSource,owner:()=>acdOwner,progress:()=>[...acdProgress],id:()=>acdId,mode:()=>acdMode,save:()=>save,studio:()=>studioFiles};})();") +"),ctx");
source+='\nmodule.exports={env,Storage};';const m=new Module(base,module);m.filename=base;m.paths=module.paths;m._compile(source,base);
const {env,Storage}=m.exports;
let passed=0;const pass=s=>{console.log('PASS '+s);passed++};
const clone=x=>JSON.parse(JSON.stringify(x));
function fresh(opts={}){const e=env(opts);let n=0;while(e.id('story05').open&&n++<15)e.id('storyNext').onclick();assert.ok(n<15);e.ctx.Worker=class{constructor(){e.work=this}postMessage(d){this.data=d}terminate(){this.terminated=true}};
 e.win.__acd.navigate('academy');return e;}
const lesson=id=>data.lessons.find(l=>l.id===id);
function select(e,id){e.win.__acd.select(id);}
function respond(e,result){e.work.onmessage({data:result});}
function exercise(e,id){select(e,id);e.id('acdLoadExercise').onclick();}
const validResult=l=>l.lang==='python'?{ok:true,output:l.expected}:{ok:true,results:[l.expected]};
const state=e=>{const s=e.snapshot();delete s.campaign.currentView;return s;};
const pyNative=`import json,sys,tempfile,pathlib,contextlib,io,os
x=json.load(sys.stdin)
with tempfile.TemporaryDirectory() as d:
 os.chdir(d)
 for k,v in x['files'].items(): pathlib.Path(k).write_text(v)
 out=io.StringIO()
 with contextlib.redirect_stdout(out): exec(x['code'],{})
 print(json.dumps(out.getvalue().rstrip('\\n')))`;
const sqlNative=`import json,sys,sqlite3
x=json.load(sys.stdin);db=sqlite3.connect(':memory:',isolation_level=None);db.executescript(x['schema']);out=[];s=''
def run(t):
 c=db.execute(t)
 if c.description:out.append({'columns':[v[0] for v in c.description],'values':c.fetchall()})
for ch in x['code']:
 s+=ch
 if ch==';' and sqlite3.complete_statement(s):run(s);s=''
if s.strip():run(s)
print(json.dumps(out))`;
function native(program,input){const r=spawnSync('python',['-c',program],{input:JSON.stringify(input),encoding:'utf8',timeout:5000,maxBuffer:100000});if(r.status!==0)throw Error(r.stderr||String(r.error));return JSON.parse(r.stdout);}
async function execute(l,code){
 let report,stdout;const files={};const py={FS:{writeFile:(k,v)=>files[k]=v},setStdout:o=>stdout=o.batched,setStderr(){},toPy:()=>({destroy(){}}),async runPythonAsync(c){const output=native(pyNative,{code:c,files});if(output)for(const s of output.split('\n'))stdout(s);}};
 class Database{run(schema){this.schema=schema}exec(code){return native(sqlNative,{schema:this.schema,code})}close(){}}
 const self={postMessage:d=>report=clone(d)};vm.runInNewContext(worker,{self,importScripts(){},loadPyodide:async()=>py,initSqlJs:async()=>({Database})});
 await self.onmessage({data:{lang:l.lang,code,files:data.files,schema:data.schema}});return report;
}
(async()=>{
 assert.equal(data.lessons.length,48);assert.equal(new Set(data.lessons.map(l=>l.id)).size,48);
 for(const lang of ['python','sql'])for(const tier of ['Foundations','Working with data','Applied analysis'])assert.equal(data.lessons.filter(l=>l.lang===lang&&l.tier===tier).length,8);
 for(const l of data.lessons){assert.ok(l.points.length>=3&&l.hints.length>=2&&l.mistake&&l.syntax&&l.task&&l.solution&&l.starter);}
 pass('48 complete lessons; 24 per track, eight per level, explanations, hints and practice');
 const e=fresh();const before=state(e);
 assert.equal(e.id('acdLessonTitle').textContent,lesson('py01').title);assert.equal(e.id('acdLessons').children.length,8);assert.equal(e.id('acdProgressText').textContent,'0 / 48 lessons checked');pass('academy navigation and startup in actual game script');
 e.id('acdSearch').value='dictreader';e.id('acdSearch').oninput();assert.ok(e.id('acdLessons').children.some(b=>b.dataset.lesson==='py15'));
 e.id('acdSearch').value='xyz-no-lesson';e.id('acdSearch').oninput();assert.equal(e.id('acdLessons').children.length,0);e.id('acdSql').onclick();assert.equal(e.win.__acd.id(),'sql01');assert.equal(e.id('acdSearch').value,'');pass('cross-tier search, no-match state and track switching');
 e.id('acdTier').value='Applied analysis';e.id('acdTier').onchange();assert.equal(e.id('acdLessons').children.length,8);e.id('acdLessons').children.at(-1).onclick();assert.equal(e.win.__acd.id(),'sql24');assert.equal(e.id('acdNext').disabled,true);e.id('acdPrev').onclick();assert.equal(e.win.__acd.id(),'sql23');pass('level filtering, lesson selection and next/previous bounds');
 select(e,'py15');assert.match(e.id('acdData').textContent,/academy_events.csv/);e.id('acdHint').onclick();assert.match(e.id('acdHintText').textContent,/Hint 1\/2/);e.id('acdHint').onclick();assert.match(e.id('acdHintText').textContent,/Hint 2\/2/);e.id('acdReveal').onclick();assert.equal(e.id('acdSolutionBox').hidden,false);e.id('acdReveal').onclick();assert.equal(e.id('acdSolutionBox').hidden,true);pass('dataset, two progressive hints and explicit reveal/hide solution');
 select(e,'py01');e.id('acdCode').value='print("edited example")';e.id('acdCode').oninput();e.id('acdLoadExercise').onclick();e.id('acdCode').value='print("edited exercise")';e.id('acdCode').oninput();e.id('acdLoadExample').onclick();assert.equal(e.id('acdCode').value,'print("edited example")');e.id('acdLoadExercise').onclick();assert.equal(e.id('acdCode').value,'print("edited exercise")');select(e,'py02');select(e,'py01');assert.equal(e.id('acdCode').value,'print("edited example")');e.id('acdReset').onclick();assert.equal(e.id('acdCode').value,lesson('py01').example);pass('separate example and exercise drafts, persistent within session, reset');
 e.id('acdRun').onclick();assert.ok(e.work.data.files['academy_events.csv']);assert.equal(e.work.data.code,lesson('py01').example);respond(e,{ok:true,output:lesson('py01').exampleOutput});assert.equal(e.id('acdProgress').value,0);assert.match(e.id('acdStatus').textContent,/Example finished/);pass('example run does not grant exercise completion');
 exercise(e,'py01');e.id('acdRun').onclick();respond(e,{ok:true,output:'different'});assert.match(e.id('acdStatus').textContent,/Not yet/);assert.equal(e.id('acdProgress').value,0);
 e.id('acdLoadSolution').onclick();assert.equal(e.id('acdCode').value,lesson('py01').solution);e.id('acdRun').onclick();respond(e,validResult(lesson('py01')));assert.match(e.id('acdStatus').textContent,/Passed/);assert.equal(e.id('acdProgress').value,1);pass('wrong exercise rejected, solution can be tried, checked result persisted');
 exercise(e,'sql05');e.id('acdRun').onclick();const v=validResult(lesson('sql05'));const bad=clone(v);bad.results[0].columns=['wrong'];respond(e,bad);assert.match(e.id('acdStatus').textContent,/Not yet/);e.id('acdRun').onclick();respond(e,v);assert.equal(e.id('acdProgress').value,2);pass('typed SQL rows and required alias are checked');
 exercise(e,'py02');e.id('acdRun').onclick();const w=e.work;e.id('acdStop').onclick();assert.equal(w.terminated,true);w.onmessage({data:validResult(lesson('py02'))});assert.equal(e.id('acdProgress').value,2);assert.match(e.id('acdStatus').textContent,/stopped/);pass('stop invalidates late worker messages');
 e.id('acdRun').onclick();respond(e,{ok:false,error:'SyntaxError',output:''});assert.match(e.id('acdStatus').textContent,/SyntaxError/);assert.equal(e.id('acdRun').disabled,false);e.ctx.navigator.onLine=false;e.id('acdRun').onclick();assert.match(e.id('acdStatus').textContent,/Offline/);e.ctx.navigator.onLine=true;pass('runtime error and offline fallback leave lesson readable');
 e.id('acdRun').onclick();const running=e.work;e.win.__acd.navigate('game');assert.equal(running.terminated,true);e.win.__acd.navigate('academy');assert.equal(e.id('acdRun').disabled,false);assert.deepEqual(state(e),before);pass('practice and navigation do not mutate campaign, finance or Studio source');
 const re=fresh({storage:e.storage});assert.equal(re.id('acdProgress').value,2);assert.ok(!re.id('acdCode').value.includes('edited exercise'));pass('local completion resumes after refresh; temporary drafts do not persist');
 e.win.NullGameAccount.switchSlot('test-op',e.win.NullGameAccount.freshSnapshot(),'alpha');e.win.__acd.navigate('academy');assert.equal(e.id('acdProgress').value,0);exercise(e,'py01');e.id('acdRun').onclick();respond(e,validResult(lesson('py01')));assert.equal(e.id('acdProgress').value,1);e.win.NullGameAccount.switchSlot(null,e.win.NullGameAccount.guestSnapshot(),'rookie');e.win.__acd.navigate('academy');assert.equal(e.id('acdProgress').value,2);pass('operator progress separated from guest and from cloud schema');
 const mo=fresh({mobile:true});assert.equal(mo.id('acdLessonTitle').textContent,lesson('py01').title);mo.id('acdSql').onclick();assert.equal(mo.win.__acd.id(),'sql01');pass('mobile-mode navigation fixture');
 const broken=fresh({storageFail:true});exercise(broken,'py01');broken.id('acdRun').onclick();respond(broken,validResult(lesson('py01')));assert.equal(broken.id('acdProgress').value,1);assert.match(broken.id('acdProgressNote').textContent,/session only/);pass('storage failure keeps session progress');
 // Native adapters run the ACTUAL embedded worker code, covering every solution.
 assert.equal(e.win.__acd.workerSource,worker);assert.deepEqual(clone(e.win.__acd.curriculum),data);
 for(const l of data.lessons){const result=await execute(l,l.solution);assert.ok(result.ok,l.id+' '+JSON.stringify(result));assert.ok(e.win.__acd.match(l,result),l.id+' result mismatch');}
 pass('all 48 reference solutions execute through actual academy worker protocol using native CPython and SQLite');
 const a=await execute(lesson('py01'),'print(\n');assert.equal(a.ok,false);const b=await execute(lesson('sql01'),'SELECT missing FROM devices;');assert.equal(b.ok,false);const c=await execute(lesson('py01'),'for i in range(300): print(i)');assert.equal(c.ok,false);pass('native worker errors and output limits handled');
 // Each SQL run starts fresh, so a mutation cannot leak into a later lesson.
 const first=await execute(lesson('sql20'),lesson('sql20').solution);assert.ok(first.ok);const second=await execute(lesson('sql01'),'SELECT COUNT(*) FROM devices;');assert.deepEqual(second.results[0].values,[[4]]);pass('SQL mutation isolated in a disposable training database');
 // Mission runtimes, content and account module are byte-identical to 0.7G.
 for(const marker of ['const missions=[','const extra=','const workerSource=','const rcWorkerSource=','const c8WorkerSource=','const c8Films=','const c8Library=','const stories='])assert.equal(html.split('\n').find(x=>x.startsWith(marker)),old.split('\n').find(x=>x.startsWith(marker)),marker);
 assert.equal([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1],[...old.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1]);pass('mission source, original workers, cinematics, account module unchanged');
 console.log(passed+' Academy focused tests passed.');
})().catch(e=>{console.error(e);process.exit(1)});
