'use strict';
// Run full 0.7D script in existing simulated DOM; speech is a controllable browser API fixture.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const base=path.join(__dirname,'../../tests/regression.cjs'),build=path.resolve(process.argv[2]||path.join(__dirname,'../../NULL_ACCESS_Build_0_7E.html'));
let src=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx", "vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/, 'window.__test={save:()=>save,fCash,fStage,fWait,fMode,c7SetMode,c7RelayState,c7Mode,c7Guidance:()=>c7Prefs,c7IntroIndex:()=>c7IntroIndex,c7StoryPlaying:()=>c7StoryPlaying,c7StoryNarrate,c7RepeatedFailures,rcOpen,rcRun,rcProofCurrent,rcSettle,missions,c7DatasetCount,c7ExpertPyInput,rcInput,rcValidate,c4CoreSqlInput,c4CoreReport,c7ExpertPyReport};})();'),ctx");
src+='\nmodule.exports={env,Storage,html};';
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(src,base);
const {env,Storage,html}=mod.exports;
const clone=x=>JSON.parse(JSON.stringify(x));
let count=0;function pass(name){count++;console.log('PASS',name)}
function dismiss(e){let n=0;while(e.id('story05').open&&n++<15)e.id('storyNext').onclick();assert.ok(n<15,'story queue terminates')}
function create(opts){const e=env(opts);e.ctx.Worker=class{constructor(){e.worker=this}postMessage(data){this.data=data}terminate(){this.terminated=true}};return e}
function fresh(opts){const e=create(opts);dismiss(e);return e}
function normal(e){const t=e.win.__test;t.save().finance.run.market='normal';t.save().finance.checkpoints[0].run.market='normal';t.save().finQuote=null;}
function q1(e){for(const cmd of ['pwd','ls','cat welcome.txt'])e.run(cmd);dismiss(e);}
function speech(e){
 const spoken=[];let cancels=0;e.win.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 e.win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'Test voice'}],speak:u=>spoken.push(u),cancel:()=>{cancels++}};
 return {spoken,cancels:()=>cancels};
}
(()=>{
 const e=create(),u=e.win.__test;assert.equal(u.c7IntroIndex(),0);assert.match(e.id('storyTitle').textContent,/Incoming/);assert.match(e.id('storyArt').innerHTML,/data-scene="0"/);assert.equal(e.id('c7IntroModeArea').hidden,false);assert.equal(u.c7Mode(),'standard');
 e.id('c7IntroMode').onchange({target:{value:'assisted'}});assert.equal(u.c7Mode(),'assisted');assert.match(e.id('c7IntroModeDetail').textContent,/650/);
 const day=u.save().day,cash=u.save().cash;e.id('storyNext').onclick();assert.equal(u.c7IntroIndex(),1);assert.match(e.id('storyArt').innerHTML,/data-scene="1"/);e.id('c7StoryPrev').onclick();assert.equal(u.c7IntroIndex(),0);
 e.id('storyNext').onclick();e.id('storyNext').onclick();e.id('storyNext').onclick();assert.equal(u.c7IntroIndex(),3);e.id('storyNext').onclick();assert.equal(u.c7IntroIndex(),-1);assert.match(e.id('storyTitle').textContent,/Disappearance/);dismiss(e);
 assert.equal(u.save().day,day);assert.equal(u.save().cash,cash);pass('four opening illustrations, difficulty selection, previous/next, original chapter queue, no economic cost');
 assert.equal(e.id('c7RelayAction').hidden,false);assert.match(e.id('c7RelayNext').textContent,/Try: pwd/);
 q1(e);assert.equal(u.save().completed.length,1);assert.equal(u.save().cash<1800,true);assert.equal(u.c7SetMode('expert'),false);assert.equal(e.id('c7SettingsMode').disabled,true);
 e.id('c7Guidance').onchange({target:{value:'brief'}});assert.equal(u.c7Guidance().guidance,'brief');assert.equal(u.c7Mode(),'assisted');assert.equal(e.id('c7RelayAction').hidden,true);pass('Assisted has guided input; mode locks after financial activity and guidance remains adjustable');
 assert.match(e.id('c7RelayNext').textContent,/Read \/var\/log\/access.log/);
 e.run('grep failed /var/log/access.log');assert.equal(u.save().states[2].foundSuspicious,false);e.run('cat /var/log/access.log');assert.match(e.id('c7RelayNext').textContent,/grep failed/);
 e.run('grep 08:02 /var/log/access.log');assert.equal(u.save().states[2].foundSuspicious,false);
 e.run('grep failed /var/log/access.log');assert.equal(u.save().states[2].foundSuspicious,true);assert.match(e.id('c7RelayNext').textContent,/Submit the account name/);assert.doesNotMatch(e.id('c7RelayNext').textContent,/ghost_admin/);
 e.run('submit GHOST_ADMIN');assert.equal(u.save().completed.length,2);pass('Quest 2 read prerequisite, meaningful failed-log filter, one-row rejection, and correct submission');
 const legacy=fresh(),l=legacy.win.__test;q1(legacy);legacy.run('cat /var/log/access.log');legacy.run('grep ghost_admin /var/log/access.log');assert.equal(l.save().states[2].foundSuspicious,true);pass('older Quest 2 username-search route still works');
 const mob=fresh({mobile:true}),m=mob.win.__test;assert.equal(mob.id('c7Relay').dataset.collapsed,'true');assert.match(mob.id('c7RelayMini').textContent,/directory/);mob.id('c7RelayToggle').onclick();assert.equal(mob.id('c7Relay').dataset.collapsed,'false');
 const saved=fresh({mobile:true,storage:mob.storage});assert.equal(saved.id('c7Relay').dataset.collapsed,'false');pass('mobile compact next objective and accessible expand control persist');
 const v=create(),voices=speech(v);v.id('c7StoryPlay').onclick();assert.equal(v.win.__test.c7StoryPlaying(),true);assert.equal(voices.spoken.length,1);assert.match(voices.spoken[0].text,/RELAY/);
 voices.spoken[0].onend();const timer=[...v.timers.values()].find(x=>x.ms===350);assert.ok(timer);timer.fn();assert.equal(v.win.__test.c7IntroIndex(),1);assert.equal(voices.spoken.length,2);
 v.id('c7StoryPlay').onclick();assert.equal(v.win.__test.c7StoryPlaying(),false);voices.spoken[1].onend();assert.equal(v.win.__test.c7IntroIndex(),1);
 v.id('storySkip').onclick();assert.equal(v.id('story05').open,false);assert.equal(v.win.__test.c7IntroIndex(),-1);pass('narration advances on speech end; pause/skip invalidate callbacks and stop voice');
 const noVoice=create();noVoice.id('c7StoryPlay').onclick();assert.match(noVoice.id('c7SceneCount').textContent,/captions/);const fallback=[...noVoice.timers.values()].find(x=>x.ms===6500);assert.ok(fallback);fallback.fn();assert.equal(noVoice.win.__test.c7IntroIndex(),1);noVoice.id('storySkip').onclick();pass('unsupported speech falls back to timed visual captions');
 const audio=fresh(),au=audio.win.__test,sp=speech(audio);audio.id('c7QuickSpeak').onclick();assert.ok(sp.spoken.at(-1).text.includes('Quest 1'));audio.id('c7AutoVoice').onclick();assert.equal(audio.id('c7AutoVoice').attrs['aria-pressed'],'true');const n=sp.spoken.length;
 audio.run('pwd');assert.ok(sp.spoken.length>n);assert.match(sp.spoken.at(-1).text,/Step 2/);const n2=sp.spoken.length;audio.run('pwd');assert.equal(sp.spoken.length,n2);audio.id('c7AutoVoice').onclick();audio.run('ls');assert.equal(sp.spoken.length,n2);pass('Relay speaks only on user activation or meaningful objective changes; mute works');
 const expert=fresh(),x=expert.win.__test;normal(expert);assert.equal(x.c7SetMode('expert'),true);assert.equal(x.c7DatasetCount(),3);assert.match(expert.id('c7SettingsModeDetail').textContent,/1050/);assert.equal(x.rcInput('E1','expert').datasets.length,3);assert.equal(x.rcValidate('E1',['BLUE','VIOLET'],'expert'),false);assert.equal(x.rcValidate('E1',['BLUE','VIOLET','SILVER'],'expert'),true);
 x.fWait(7,true);x.fWait(7,true);assert.ok(x.rcOpen('E1'));assert.ok(x.rcRun());assert.equal(expert.worker.data.datasets.length,3);expert.worker.onmessage({data:{ok:true,results:['BLUE','VIOLET']}});assert.equal(x.rcProofCurrent(),false);
 x.rcRun();expert.worker.onmessage({data:{ok:true,results:['BLUE','VIOLET','SILVER']}});assert.ok(x.rcProofCurrent());assert.equal(x.rcSettle(),true);pass('Expert recovery rejects two results and settles only after three pass');
 assert.equal(x.c4CoreSqlInput(13,'SELECT 1','expert').datasets.length,3);assert.equal(x.c4CoreReport(13,{ok:true,results:[4200,1775]},'expert').verified,false);
 assert.equal(x.c4CoreReport(13,{ok:true,results:[4200,1775,1000]},'expert').verified,true);assert.equal(x.c7ExpertPyInput(14,'print(1)').datasets.length,3);assert.equal(x.c7ExpertPyReport(14,{ok:true,results:['admin','relay','auditor']}).verified,true);pass('Expert SQL and Python require three typed/printed results');
 const prior={cash:28000,day:45,completed:Array.from({length:13},(_,i)=>i+1),level:14,seen:[0,1,2,3,4],states:{}};
 const py=fresh({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]]))}),p=py.win.__test;
 p.save().finance.run.mode='expert';p.save().finance.checkpoints[0].run.mode='expert';
 py.run('cat /home/rookie/case14.txt');py.id('stPy').onclick();py.id('stCode').value='print("sample")';py.id('stCode').oninput();py.id('stRun').onclick();
 assert.equal(py.worker.data.lang,'campaign-python');assert.equal(py.worker.data.datasets.length,3);py.worker.onmessage({data:{ok:true,results:['admin','relay']}});assert.notEqual(p.save().states[14].caseProof,true);
 py.id('stRun').onclick();py.worker.onmessage({data:{ok:true,results:['admin','relay','auditor']}});assert.equal(p.save().states[14].caseProof,true);py.run('submit admin');assert.equal(p.save().completed.length,14);pass('Expert live campaign UI dispatches the 3-dataset Python worker and only accepts a complete report');
 assert.match(html,/data:image\/webp;base64,/);assert.match(html,/id="c7Relay"/);assert.match(html,/id="c7IntroMode"/);pass('self-contained original art atlas and assistant controls bundled');
 console.log(count+' Stage 4D experience scenarios passed.');
})()
