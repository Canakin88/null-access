'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_8E.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("setAttribute(){}querySelectorAll()","setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}querySelectorAll()")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__qe={save:()=>save,uiNavigate,uiPrefs:()=>uiPrefs,p7Log:()=>p7Log,qeFollow:()=>qeFollowOutput};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
let n=0;const pass=x=>{console.log('PASS',x);n++};
const fresh=(storage=new Storage(),mobile=false)=>{const e=env({storage,mobile});for(let i=0;e.id('story05').open&&i<10;i++)e.id('storyNext').onclick();return e;};
const e=fresh(),u=e.win.__qe,body=e.ctx.document.body,t=e.id('terminal');
assert.equal(body.dataset.qeContrast,'standard');assert.equal(body.dataset.qeFocus,'false');assert.equal(u.qeFollow(),true);assert.equal(body.dataset.qeWrap,'true');
pass('New and historic saves retain standard visuals, auto-follow and no forced focus mode');
const snap=JSON.stringify(e.snapshot()),money=u.save().cash;
e.id('qeContrast').onchange({target:{value:'high'}});e.id('qeWrap').onchange({target:{checked:false}});e.id('qeTermFocus').onclick();
assert.equal(body.dataset.qeContrast,'high');assert.equal(body.dataset.qeWrap,'false');assert.equal(body.dataset.qeFocus,'true');assert.equal(e.id('qeCodeFocus').attrs['aria-pressed'],'true');
assert.equal(JSON.stringify(e.snapshot()),snap);assert.equal(u.save().cash,money);
pass('High contrast, wrap and focus preferences are device-local and never update save payload');
u.uiNavigate('desktop');assert.equal(body.dataset.qeWork,'false');u.uiNavigate('studio');assert.equal(body.dataset.qeWork,'true');u.uiNavigate('campaign');assert.equal(body.dataset.qeWork,'false');u.uiNavigate('game');assert.equal(body.dataset.qeWork,'true');
pass('Focus mode applies only to actual Terminal/Code Studio views, never Finance or Mission Control');
const re=fresh(e.storage,true);assert.equal(re.ctx.document.body.dataset.qeContrast,'high');assert.equal(re.ctx.document.body.dataset.qeFocus,'true');assert.equal(re.id('qeWrap').checked,false);
re.id('uiResetDisplay').onclick();assert.equal(re.ctx.document.body.dataset.qeContrast,'standard');assert.equal(re.ctx.document.body.dataset.qeWrap,'true');assert.equal(re.ctx.document.body.dataset.qeFocus,'false');
pass('Preferences survive reload and mobile layout; reset restores standard display');
const bad=fresh(new Storage(new Map([['nullaccess_07_ui_device',JSON.stringify({contrast:'broken',focus:'true',wrap:4})]])));
assert.equal(bad.win.__qe.uiPrefs().contrast,'standard');assert.equal(bad.win.__qe.uiPrefs().focus,false);assert.equal(bad.win.__qe.uiPrefs().wrap,true);
pass('Invalid preference fields fall back safely');
t.scrollHeight=500;t.scrollTop=117;e.id('qeFollow').onclick();e.run('pwd');assert.equal(t.scrollTop,117);assert.equal(u.qeFollow(),false);assert.equal(e.id('qeFollow').attrs['aria-pressed'],'false');
e.id('qeLatest').onclick();assert.equal(t.scrollTop,500);assert.equal(u.qeFollow(),false);t.scrollHeight=650;e.id('qeFollow').onclick();assert.equal(t.scrollTop,650);assert.equal(u.qeFollow(),true);t.scrollHeight=777;e.run('ls');assert.equal(t.scrollTop,777);
pass('Follow output can pause during real commands; Latest jumps without changing follow, resume works');
const before=JSON.stringify(e.snapshot()),log=u.p7Log().length;e.id('command').value='cat welcome.txt';e.id('qeClearDraft').onclick();assert.equal(e.id('command').value,'');assert.equal(u.p7Log().length,log);assert.equal(JSON.stringify(e.snapshot()),before);assert.equal(e.id('c8Suggestions').hidden,true);
pass('Clear input discards only unsent text, not history, objective flags, money or terminal output');
e.run('cat welcome.txt');assert.equal(u.save().completed[0],1);assert.equal(u.save().level,2);
pass('Quest 1 still settles through actual validator with new controls enabled');
const html=fs.readFileSync(build,'utf8'),css=fs.readFileSync(path.join(root,'game-src/styles/11.css'),'utf8');
assert.match(html,/id="qeFollow" aria-pressed="true"/);assert.match(html,/id="qeContrast"/);assert.match(css,/body\[data-qe-wrap=true\] #terminal .line/);assert.match(css,/body\[data-qe-wrap=false\] #terminal .line\{white-space:pre;/);assert.match(css,/body\[data-qe-focus=true\]\[data-qe-work=true\] \.ticker/);assert.match(css,/\.brand-sub\{display:block/);assert.match(css,/#uiMobileNav\{position:static\}/);
pass('Semantic controls, wrapping, visible build identifier and short-viewport styles present');
console.log(n+' accessibility and workspace scenarios passed (simulated DOM).');
