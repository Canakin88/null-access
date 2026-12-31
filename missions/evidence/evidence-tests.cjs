'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_7J.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__ev={save:()=>save,active,state,c4Hints,c7RelayState,c8CompleteOptions,uiObjectiveLabel,simTokens,simGrepArgs,simLiteralMatches,uiHintText,archive:()=>p7Log.slice()};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
const clone=x=>JSON.parse(JSON.stringify(x));let n=0;const pass=s=>{console.log('PASS '+s);n++;};
function fresh(q=16,mobile=false){
 const prior={cash:35000,day:45,completed:Array.from({length:q-1},(_,i)=>i+1),level:q,seen:[0,1,2,3,4,5],states:{}};
 const e=env({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(prior)]])),mobile});let k=0;while(e.id('story05').open&&k++<15)e.id('storyNext').onclick();return e;
}
function flags(e,q=16){return e.win.__ev.save().states[q]||{}}
function output(e){return e.id('terminal').children.map(x=>x.textContent).join('\n');}
const run=(e,...cmd)=>cmd.forEach(c=>e.run(c));
const assertProof=(e,q=16)=>assert.equal(!!flags(e,q).caseProof,true);
const assertNoProof=(e,q=16)=>assert.equal(!!flags(e,q).caseProof,false);
const e=fresh(),u=e.win.__ev;
run(e,'cat /home/rookie/case16.txt');assert.equal(flags(e).caseRead,true);assert.match(u.c7RelayState().next,/Evidence marker line/);assert.match(u.uiObjectiveLabel(u.active(),u.active().steps[1]),/Use grep/);assertNoProof(e);pass('Q16 step 2 explicitly says grep must display the marker line');
run(e,'hint');assert.match(u.uiHintText(u.active()),/Part 2/);run(e,'hint','hint');assert.match(u.uiHintText(u.active()),/grep "Evidence marker" \/home\/rookie\/case16.txt/);assert.ok(!u.c4Hints(u.active()).join(' ').includes('RELAY-4'));pass('step-aware hints progress to a usable command without revealing the identifier');
run(e,'grep Blackout case16.txt');assertNoProof(e);assert.match(output(e),/did not return the Evidence marker line/);run(e,'grep MISSING case16.txt');assertNoProof(e);assert.match(output(e),/No matches found/);run(e,'grep Evidence case15.txt');assertNoProof(e);assert.match(output(e),/search the current case file/);pass('title-only, no match and wrong-file searches explain why proof is still incomplete');
run(e,'submit RELAY-4');assertNoProof(e);assert.match(output(e),/Part 2 is still incomplete/);pass('correct identifier alone cannot bypass the search prerequisite');
const money=clone(u.save().finance);
run(e,'grep -inF "Evidence marker" ./case16.txt');assertProof(e);assert.match(output(e),/3:Evidence marker: RELAY-4/);assert.match(output(e),/Part 2 verified/);assert.deepEqual(clone(u.save().finance),money);run(e,'submit WRONG');assert.match(output(e),/submitted value does not match/);assert.equal(u.save().completed.length,15);run(e,'submit RELAY-4');assert.equal(u.save().completed.length,16);pass('quoted alternate grep with flags and a relative path validates Q16; only correct submission settles');
for(const cmd of ['grep RELAY-4 /home/rookie/case16.txt','grep "RELAY-4" case16.txt',"grep 'RELAY-4' case16.txt",'grep relay case16.txt','GREP -i relay-4 case16.txt','grep -- "Evidence marker" case16.txt','grep -w "Evidence marker" case16.txt','grep -n "Evidence marker" /home/rookie/./case16.txt']){
 const x=fresh();run(x,'cat "./case16.txt"',cmd);assertProof(x);pass('valid equivalent command: '+cmd);
}
const x=fresh();run(x,'grep "Evidence marker" case16.txt');assertNoProof(x);assert.match(output(x),/read the file first/);run(x,'cd /tmp','cat case16.txt');assert.notEqual(flags(x).caseRead,true);assert.match(output(x),/File not found/);run(x,'cat /home/rookie/case16.txt','grep "Evidence marker" /home/rookie/case16.txt');assertProof(x);pass('actual resolved file must be read before search; wrong working directory cannot fake the read');
const malformed=fresh();run(malformed,'cat case16.txt','grep "Evidence marker case16.txt');assertNoProof(malformed);assert.match(output(malformed),/Unclosed quote/);run(malformed,'grep -z RELAY-4 case16.txt');assertNoProof(malformed);assert.match(output(malformed),/Unsupported grep option/);run(malformed,'grep "" case16.txt');assertNoProof(malformed);assert.match(output(malformed),/Usage: grep/);pass('malformed or unsupported commands get actionable errors and cannot grant proof');
const aut=fresh().win.__ev;assert.ok(Array.from(aut.c8CompleteOptions('grep -in "Evidence marker" /home/rookie/case1'),a=>a.label).includes('/home/rookie/case16.txt'));assert.equal(aut.c8CompleteOptions('grep REL').length,0);pass('autocomplete accepts flag and quoted phrase without suggesting evidence identifiers');
for(const q of [11,12,15,20]){const a=fresh(q);const m=a.win.__ev.active();run(a,'cat "'+m.path+'"','grep "Evidence marker" "'+m.path+'"');assertProof(a,q);run(a,'submit '+m.answer);assert.ok(a.win.__ev.save().completed.includes(q));pass('file-evidence guide and validation also support Q'+q);}
const coding=fresh(14);run(coding,'cat ./case14.txt','grep "Developer Studio" case14.txt');assert.equal(flags(coding,14).caseRead,true);assertNoProof(coding,14);run(coding,'submit admin');assert.match(output(coding),/Run & validate/);pass('Python/SQL proof still requires Code Studio');
const bonus=fresh();run(bonus,'cd /tmp','cat bonus16.txt');assert.notEqual(flags(bonus).caseBonus,true);run(bonus,'cat "/home/rookie/bonus16.txt"');assert.equal(flags(bonus).caseBonus,true);pass('bonus reads use real resolved simulated paths; genuine bonus preserved');
const mob=fresh(16,true);run(mob,'cat case16.txt','grep "Evidence marker" case16.txt');assertProof(mob);pass('mobile-mode fixture completes the same search');
const q2=fresh(2);run(q2,'cat /var/log/access.log','grep -in failed /var/log/access.log');assert.equal(flags(q2,2).foundSuspicious,true);pass('original Q2 raw matching still works with line number display');
console.log(n+' Evidence Guidance focused scenarios passed.');
