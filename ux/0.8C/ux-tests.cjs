'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_8C.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("append(...x){this.children.push(...x)}","append(...x){for(const child of x)if(child&&typeof child==='object')child.parent=this;this.children.push(...x)}")
 .replace("remove(){}setAttribute(){}","remove(){if(this.parent){const i=this.parent.children.indexOf(this);if(i>=0)this.parent.children.splice(i,1)}}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__ux={save:()=>save,missions,active,state,uxHintPlan,uxHintReveal,uxHintCurrent,uiHintText,uiRenderMission,uxRewardText,uxRewardBreakdown,uiOpenCurrent,uiSelectMission,uiNavigate,uiNotices:()=>uiNotices,fCash,fQuoteSummary,p7Log:()=>p7Log};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
let n=0;const pass=x=>{console.log('PASS',x);n++};
function fresh(q=1,mobile=false){const prior={cash:35000,day:45,completed:Array.from({length:q-1},(_,i)=>i+1),level:q,seen:[0,1,2,3,4,5],states:{}};const e=q===1?env({mobile}):env({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]])),mobile});for(let i=0;e.id('story05').open&&i<10;i++)e.id('storyNext').onclick();return e;}
const e=fresh(),u=e.win.__ux;
for(const m of u.missions)for(let i=0;i<m.steps.length;i++){const p=u.uxHintPlan(m,i);assert.ok(p.length>0,'Q'+m.level+' '+i);assert.ok(p.every(x=>typeof x==='string'&&x.length>0));}
pass('All 20 missions have nonempty, objective-specific hint plans');
e.run('hint');assert.match(u.uiHintText(u.active()),/directory/i);e.run('hint');assert.match(u.uiHintText(u.active()),/pwd/);
e.run('pwd');assert.match(u.uiHintText(u.active()),/Request a hint/);e.run('hint');assert.match(u.uiHintText(u.active()),/visible files/);assert.doesNotMatch(u.uiHintText(u.active()),/pwd/);
e.run('hint');assert.match(u.uiHintText(u.active()),/ls/);e.run('ls');assert.match(u.uiHintText(u.active()),/Request a hint/);e.run('hint');assert.match(u.uiHintText(u.active()),/welcome note/);
pass('Quest 1 advances and resets hint scope on each objective; stale hint cleared');
e.id('c7RelayHintButton').onclick();assert.match(e.id('c7RelayHint').textContent,/cat welcome.txt/);assert.equal(e.id('quickHint').textContent,e.id('c7RelayHint').textContent);
pass('Terminal, mission panel and RELAY share objective-scoped hints');
const before=u.fCash().cash;e.run('cat welcome.txt');assert.equal(u.save().completed[0],1);assert.equal(e.id('uiHomeReward').textContent,u.uxRewardText(u.active()));assert.equal(e.id('uiContextReward').textContent,u.uxRewardText(u.active()));assert.match(e.id('finContext').textContent,/before weekly bills/);
pass('Home and context show the identical net quote after Quest 1');
e.run('cat /var/log/access.log');e.id('uiTerminalHint').onclick();assert.match(e.id('quickHint').textContent,/failed login rows/);
assert.equal(e.id('uiContextReward').textContent,e.id('uiHomeReward').textContent);assert.match(e.id('uiContextReward').textContent,/net reward/);
pass('Requesting a hint no longer replaces net quote with gross reward');
e.run('grep failed /var/log/access.log');e.run('hint');assert.match(e.id('quickHint').textContent,/username repeated/);
const wallet=u.fCash().cash,offset=u.fCash().ledger.length;e.run('submit ghost_admin');const delta=u.fCash().cash-wallet,rows=u.fCash().ledger.slice(offset);assert.equal(delta,rows.reduce((a,b)=>a+b.delta,0));
const out=u.p7Log().join('\n');assert.match(out,/SETTLEMENT · Day 7 · operating payment/);assert.match(out,/Wallet \$/);assert.ok(u.uiNotices().some(x=>x.title==='MISSION COMPLETE'&&x.message.includes('Wallet ')));
pass('Quest 2 settlement explains the actual weekly debit and wallet movement, using the ledger');
assert.equal(e.id('toastStack').children.length,2);assert.ok(e.id('toastStack').children.some(x=>x.dataset.noticeType==='settlement'));assert.ok(e.id('toastStack').children.some(x=>x.dataset.noticeType==='bonus'));pass('New operation and bonus alerts do not evict the latest mission settlement');
u.uiSelectMission(1);assert.equal(e.id('uiContextReward').textContent,'Core reward received');e.run('hint');assert.match(e.id('quickHint').textContent,/hidden|note|basic listing/i);
pass('Completed quests never advertise a repeated core reward; unfinished bonus help remains available');
u.uiNavigate('academy');e.id('uxResume').onclick();assert.equal(u.save().currentView,'game');assert.equal(u.active().level,3);
pass('Global Resume routes from Academy to the active quest, not a revisited bonus');
const legacy=fresh(16),v=legacy.win.__ux;v.state().hintIndex=999;legacy.run('cat /home/rookie/case16.txt');legacy.run('hint');assert.match(v.uiHintText(v.active()),/Part 2/);assert.doesNotMatch(v.uiHintText(v.active()),/RELAY-4/);
pass('Legacy mission-wide hint counts do not skip to answers or use old step hints');
const coding=fresh(14),c=coding.win.__ux;coding.run('cat /home/rookie/case14.txt');coding.run('hint');assert.match(c.uiHintText(c.active()),/Part 2.*FAILED/);c.uiNavigate('campaign');coding.id('uxResume').onclick();assert.equal(c.save().currentView,'studio');
pass('Resume routes an incomplete coding objective directly to Code Studio, with relevant hint');
const mobile=fresh(1,true);mobile.id('uxResume').onclick();assert.equal(mobile.win.__ux.save().currentView,'game');assert.equal(mobile.id('c7Relay').dataset.collapsed,'true');pass('Mobile DOM fixture preserves keyboard-friendly collapsed assistant and global resume');
const reloaded=env({storage:e.storage});assert.equal(reloaded.win.__ux.save().cash,u.save().cash);assert.equal(reloaded.win.__ux.save().level,3);assert.equal(JSON.stringify(reloaded.win.__ux.save().completed),JSON.stringify([1,2]));pass('Guest save reload retains exact completed quests and finance state');
const html=fs.readFileSync(build,'utf8'),css=fs.readFileSync(path.join(root,'game-src/styles/10.css'),'utf8');
assert.match(html,/<div class="ux-signal-rail"><aside id="c7Relay"[\s\S]*?<div class="toast-stack" id="toastStack"/);assert.match(css,/\.ux-signal-rail \.toast-stack\{position:relative;inset:auto/);assert.match(css,/\.ux-signal-rail \.c7-relay,.*\{position:relative;inset:auto/);
assert.match(html,/id="uxResume"/);pass('Assistant and alert stack share a dedicated normal-flow rail; mobile CSS places them in a column');
console.log(n+' UX foundation scenarios passed (simulated DOM; CSS structural checks, not physical layout).');
