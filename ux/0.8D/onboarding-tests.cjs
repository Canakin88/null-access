'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_8D.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__ob={save:()=>save,obMode,obCurrent,obSetMode,obRender,obLaunch:()=>obLaunchPending,obMilestone:()=>obMilestone,fCash,c7Mode,c7SetMode,uiSelectMission,uiNavigate,showStory};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
let n=0;const pass=x=>{console.log('PASS',x);n++};
const finishStory=e=>{for(let i=0;e.id('story05').open&&i<10;i++)e.id('storyNext').onclick();assert.equal(e.id('story05').open,false);};
const beforeStory=env(),u=beforeStory.win.__ob;const initCash=u.fCash().cash,initDay=u.fCash().day;
assert.equal(u.obLaunch(),true);assert.equal(beforeStory.id('obStoryChoice').hidden,true);
for(let i=0;i<3;i++)beforeStory.id('storyNext').onclick();
assert.equal(beforeStory.id('obStoryChoice').hidden,false);assert.equal(beforeStory.id('obStoryMode').value,'guided');assert.equal(u.c7Mode(),'standard');
beforeStory.id('storyNext').onclick();assert.equal(beforeStory.id('storyNext').textContent,'Open terminal');finishStory(beforeStory);
assert.equal(u.save().currentView,'game');assert.equal(u.fCash().cash,initCash);assert.equal(u.fCash().day,initDay);assert.equal(beforeStory.id('obPanel').hidden,false);
pass('First-run cinematic leads directly to a guided terminal, preserving starting cash and date');
const e=beforeStory;assert.equal(e.id('obExample').textContent,'pwd');assert.match(e.id('obWhy').textContent,/working directory/);
e.id('obInsert').onclick();assert.equal(e.id('command').value,'pwd');assert.equal(u.save().commands.length,0);assert.equal(u.obCurrent().i,0);
e.id('commandForm').dispatch('submit');assert.equal(u.obCurrent().i,1);assert.equal(e.id('obProgress').value,1);assert.equal(e.id('obExample').textContent,'ls');pass('Insert does not execute; Run validates the real objective and advances the lesson');
e.id('command').value='my draft';e.id('obInsert').onclick();assert.equal(e.id('command').value,'my draft');assert.match(e.id('obFeedback').textContent,/draft/);pass('Insert never overwrites an existing command draft');
e.run('not-a-command');assert.equal(u.obCurrent().i,1);assert.match(e.id('obFeedback').textContent,/still open/);assert.equal(u.fCash().cash,initCash);assert.equal(u.fCash().day,initDay);pass('Mistakes are recoverable and do not settle missions or cost time or cash');
e.run('ls');assert.equal(e.id('obExample').textContent,'cat welcome.txt');e.run('cat welcome.txt');assert.deepEqual([...u.save().completed],[1]);assert.equal(e.id('obProgress').value,3);assert.match(e.id('obFeedback').textContent,/First contract settled/);pass('Quest 1 settles once via unchanged campaign and provides contextual Quest 2 handoff');
const after1=env({storage:e.storage}),r=after1.win.__ob;finishStory(after1);assert.equal(r.save().level,2);assert.equal(after1.id('obExample').textContent,'cat /var/log/access.log');
after1.run('cat /var/log/access.log');assert.match(after1.id('obWhy').textContent,/grep/);after1.run('grep failed /var/log/access.log');assert.equal(after1.id('obExample').textContent,'submit USERNAME');assert.doesNotMatch(after1.id('obWhy').textContent+after1.id('obTip').textContent,/ghost_admin/i);
after1.id('obInsert').onclick();assert.equal(after1.id('command').value,'submit ');assert.equal(r.obCurrent().i,2);after1.run('submit wrong');assert.equal(r.obCurrent().i,2);after1.run('submit ghost_admin');assert.deepEqual([...r.save().completed],[1,2]);assert.equal(after1.id('obGraduated').hidden,false);assert.equal(after1.id('obLesson').hidden,true);assert.equal(r.save().level,3);
pass('Refresh resumes the training step; Quest 2 teaches filtering without disclosing the proof answer; graduation follows actual settlement');
const cash=r.fCash().cash;after1.id('obDismiss').onclick();assert.equal(after1.id('obPanel').hidden,true);assert.equal(r.fCash().cash,cash);assert.equal(r.save().level,3);pass('Graduation is dismissible with no added reward or storyline gate');
const independent=env();for(let i=0;i<3;i++)independent.id('storyNext').onclick();independent.id('obStoryMode').onchange({target:{value:'independent'}});finishStory(independent);
assert.equal(independent.win.__ob.obMode(),'independent');assert.equal(independent.id('obPanel').hidden,true);assert.equal(independent.snapshot().campaign.currentView,'game');independent.run('pwd');assert.equal(independent.snapshot().campaign.states[1].pwd,true);
independent.id('obSettingsMode').onchange({target:{value:'guided'}});assert.equal(independent.id('obExample').textContent,'ls');assert.equal(independent.id('obPanel').hidden,false);independent.id('obHide').onclick();assert.equal(independent.id('obPanel').hidden,true);
const reloaded=env({storage:independent.storage});assert.equal(reloaded.win.__ob.obMode(),'independent');assert.equal(reloaded.id('obPanel').hidden,true);pass('Independent route, re-enable, and persistent device preference preserve real objectives');
const expert=env();expert.win.__ob.c7SetMode('expert');assert.equal(expert.win.__ob.obMode(),'independent');expert.id('storySkip').onclick();assert.equal(expert.snapshot().campaign.currentView,'game');assert.equal(expert.id('obPanel').hidden,true);pass('Expert defaults to independent and Skip introduction opens the game without financial activity');
const mobile=env({mobile:true});mobile.id('storySkip').onclick();assert.equal(mobile.id('obPanel').hidden,false);mobile.id('obInsert').onclick();mobile.id('commandForm').dispatch('submit');assert.equal(mobile.id('obExample').textContent,'ls');pass('Mobile DOM fixture supports guided touch insertion and Run');
const saved=env({storage:after1.storage});assert.equal(saved.snapshot().campaign.level,3);assert.equal(saved.id('obPanel').hidden,true);saved.win.__ob.uiNavigate('ossettings');saved.id('c7ReplayIntro').onclick();for(let i=0;i<3;i++)saved.id('storyNext').onclick();assert.equal(saved.id('obStoryChoice').hidden,true);finishStory(saved);assert.equal(saved.snapshot().campaign.currentView,'ossettings');assert.equal(saved.snapshot().campaign.level,3);pass('Returning players are not forced into training; cinematic replay does not reroute or change progress');
saved.win.__ob.uiSelectMission(1);assert.equal(saved.id('obPanel').hidden,true);pass('Revisiting a completed bonus does not re-enable onboarding');
const priorCash=saved.win.__ob.fCash().cash;const priorDay=saved.win.__ob.fCash().day;assert.equal(priorCash,cash);assert.equal(priorDay,r.fCash().day);
const html=fs.readFileSync(build,'utf8'),css=fs.readFileSync(path.join(root,'game-src/styles/10.css'),'utf8');
assert.match(html,/id="obPanel"[\s\S]*?id="commandForm"/);assert.match(css,/\.ob-panel\[hidden\]/);assert.match(css,/@media\(max-width:850px\)\{\.ob-panel/);pass('Guide is normal-flow, near terminal input, with mobile styles and accessible live feedback');
console.log(n+' onboarding scenarios passed (simulated DOM, real game logic).');
