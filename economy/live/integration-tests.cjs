'use strict';
// Stage 4B tests use the real bundled HTML and existing lightweight DOM/Firebase fixture.
// Test-only access to the private game closure is inserted in memory, never in the release build.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),Module=require('node:module');
const base=path.join(__dirname,'../../tests/regression.cjs');
const build=path.resolve(process.argv[2]||path.join(__dirname,'../../NULL_ACCESS_Build_0_7B.html'));
let fixture=fs.readFileSync(base,'utf8').split('const results=[];')[0];
fixture=fixture.replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replace("vm.runInContext(scripts[0],ctx", "vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/, 'window.__fin={fCash,fStage,fQuote,fQuoteSummary,fNextBill,fForecast,fActive,fBuy,fBorrow,fRepay,fRestructure,fRecovery,fRestart,fWait,fMode,fHire,fAcceptRental,fValidate,fFinish,fRenderFinance,fCapture,fMissionContext,uiSelectMission,uiNavigate,active,missions,save:()=>save,studio:()=>studioFiles,B,D,E,fClone,fSync,fRefresh};})();'),ctx");
fixture+='\nmodule.exports={env,Storage,html,scripts};';
const m=new Module(base,module);m.filename=base;m.paths=module.paths;m._compile(fixture,base);
const {env,Storage,html,scripts}=m.exports;
const clone=x=>JSON.parse(JSON.stringify(x));
let count=0;const pass=name=>{count++;console.log('PASS',name)};
const dismiss=e=>{while(e.id('story05').open)e.id('storyNext').onclick()};
const fresh=opts=>{const e=env(opts);dismiss(e);return e};
const run=(e,...cmds)=>{for(const c of cmds)e.run(c);dismiss(e)};
const q1=e=>run(e,'pwd','ls','cat welcome.txt');
const q2=e=>run(e,'cat /var/log/access.log','grep ghost_admin /var/log/access.log','submit ghost_admin');
const q3=e=>run(e,'scan training-node','connect training-node','cat /etc/banner.txt');
const q4=e=>run(e,'analyze app.conf','grep ORBIT-7 app.conf','submit ORBIT-7');
function normal(e){const u=e.win.__fin,s=u.save().finance;s.run.market='normal';s.checkpoints[0].run.market='normal';u.save().finQuote=null;u.fRenderFinance()}
function verify(e){const u=e.win.__fin;assert.ok(u.fValidate(u.save().finance));assert.equal(u.fCash().cash/100,u.save().cash);assert.equal(u.fCash().day,u.save().day);assert.equal(u.fCash().completed,u.save().completed.length);assert.ok(u.save().cash>=0)}
async function main(){
 const e=fresh(),u=e.win.__fin;normal(e);assert.equal(u.fCash().cash,100000);assert.equal(u.fStage().mode,'standard');assert.equal(u.fQuote().fee,10000);assert.equal(u.fNextBill().amount,85000);assert.match(e.id('finLoanEligibility').textContent,/Quest 2/);pass('fresh economy: starting funds, Standard, market quote, bank locked');
 assert.equal(u.fMode('expert'),true);assert.equal(u.fQuote().fee,13500);assert.equal(u.fMode('standard'),true);assert.equal(u.fQuote().fee,10000);pass('difficulty can be chosen only before financial activity');
 const before=clone(e.snapshot());u.fForecast();run(e,'help','hint');assert.equal(u.save().day,0);assert.equal(u.save().cash,1000);assert.equal(u.fCash().ledger.length,1);pass('hints, failed attempts, forecasts and navigation spend no time or funds');
 q1(e);assert.equal(u.save().cash,1700);assert.equal(u.save().day,4);assert.deepEqual(clone(u.save().completed),[1]);assert.equal(u.fMode('expert'),false);verify(e);pass('Quest 1 gross 800 minus 100 fee, four virtual days, fixed difficulty');
 q2(e);assert.equal(u.save().cash,1750);assert.equal(u.save().day,8);assert.equal(u.fCash().score,608);assert.equal(u.B.maxLoan(u.fCash()),1300);verify(e);pass('Quest 2 weekly bill paid once, score 608, bank unlock limit');
 const q=u.B.quote(u.fCash(),1000,4);assert.equal(q.totalInterest,7500);assert.equal(q.schedule[0].day,15);assert.equal(u.fBorrow(1000,4).ok,true);assert.equal(u.save().cash,2750);assert.equal(u.fBorrow(500,2).ok,false);verify(e);pass('fixed-term loan quote and one-loan cap');
 q3(e);assert.equal(u.save().day,11);const r=u.fRepay(100000);assert.equal(r.ok,true);assert.equal(r.interest,1286);assert.equal(u.fCash().loan,null);assert.equal(u.fBorrow(500,2).ok,false);verify(e);pass('three-day early payoff at $12.86 interest, no same-day recycling');
 const cash=u.save().cash;q4(e);assert.equal(u.save().completed.length,4);assert.equal(u.save().day,14);assert.equal(u.fCash().cash,Math.round(cash*100)+140000-10000-80000-85000);assert.ok(u.fCash().ledger.some(x=>x.type==='rental'&&x.ref==='suite'));assert.equal(u.fCash().owned.includes('suite'),false);assert.equal(u.save().finance.checkpoints.at(-1).chapter,2);assert.equal(u.save().finSnapshots.at(-1).chapter,2);verify(e);pass('Quest 4 can rent Forensics, charges once at settlement, same-day bill, chapter checkpoint');
 const q4cash=u.save().cash;assert.equal(u.uiSelectMission(4),true);run(e,'cat /tmp/debug.txt');assert.equal(u.fCash().cash,Math.round(q4cash*100)+19000);run(e,'cat /tmp/debug.txt');assert.equal(u.fCash().cash,Math.round(q4cash*100)+19000);verify(e);pass('revisiting completed quest bonus gives one payment and no extra time');
 const re=fresh({storage:e.storage});assert.equal(re.snapshot().campaign.cash,e.snapshot().campaign.cash);assert.equal(re.snapshot().campaign.finance.run.seed,e.snapshot().campaign.finance.run.seed);assert.equal(re.snapshot().campaign.finance.run.economy.ledger.length,e.snapshot().campaign.finance.run.economy.ledger.length);verify(re);pass('reload preserves market seed, financial ledger, cash and checkpoint');
 // Complete a full campaign through the real settlement hook (coding proof flags for live-runtime missions only).
 const all=fresh(),a=all.win.__fin;normal(all);
 q1(all);q2(all);q3(all);q4(all);
 run(all,'cat incident.txt','isolate node-04','submit IR-204');
 run(all,'sql SELECT * FROM users','sql SELECT * FROM users WHERE status = failed','sql SELECT * FROM users WHERE account_state = locked');
 run(all,'python summarize_logs.py','python top_account.py');
 run(all,'sql SELECT * FROM transactions','sql SELECT * FROM transactions WHERE flagged = yes AND amount > 1000');
 run(all,'python risk_score.py','python explain_risk.py');
 run(all,'sql SELECT * FROM users WHERE account_state = locked','python correlate_case.py','submit CASE-10');
 assert.equal(a.save().completed.length,10,'first ten original operations');
 for(let n=11;n<=20;n++){const m=a.missions[n-1];run(all,'cat '+m.path);if(m.lang){a.save().states[n].caseProof=true}else run(all,'grep '+m.answer+' '+m.path);run(all,'submit '+m.answer);assert.equal(a.save().completed.length,n,'quest '+n)}
 assert.equal(a.save().day,70);assert.equal(a.save().cash,43700);verify(all);assert.ok(Buffer.byteLength(JSON.stringify(all.snapshot()))<200000,'full campaign within cloud size limit');assert.equal(a.fHire(),true);assert.equal(a.save().cash,3700);assert.equal(a.fHire(),false);verify(all);pass('20-quest all-rental settlement: $43,700 before hire, $3,700 after, no duplicate fee (coding proofs fixture)');
 // Bankruptcy and emergency challenges using deliberate confirmed wait.
 const poor=fresh(),p=poor.win.__fin;normal(poor);assert.equal(p.fWait(7,true),true);assert.equal(p.save().cash,150);p.fWait(7,true);assert.equal(p.fStage().streak,1);assert.equal(p.fCash().operatingArrears,70000);const day=p.save().day;assert.equal(p.fRecovery('E1','wrong',true).ok,false);assert.equal(p.save().day,day);assert.equal(p.fRecovery('E1','BLUE',true).ok,true);assert.equal(p.fCash().operatingArrears,10000);assert.equal(p.fRecovery('E1','BLUE',true).ok,false);p.fWait(7,true);assert.equal(p.fStage().streak,2);p.fWait(7,true);assert.equal(p.fStage().status,'bankrupt');assert.equal(p.fWait(7,true),false);assert.equal(p.fBuy('ram'),false);assert.equal(p.fRestart(1,false),false);verify(poor);pass('one-time recovery proof, wrong answer free, three unpaid closes bankruptcy, actions freeze');
 assert.equal(p.fRestart(1,true),true);assert.equal(p.save().day,0);assert.equal(p.save().cash,1000);assert.equal(p.save().finance.restarts,1);assert.equal(p.fStage().used.length,0);verify(poor);pass('confirmed checkpoint rewinds all money, recovery claims, flags and time');
 // Old guest keys copied rather than overwritten.
 const legacy={cash:1800,day:4,completed:[1],bonuses:[],upgrades:[],seen:[0,1],currentView:'desktop',states:{1:{pwd:true,ls:true,readWelcome:true}},ledger:[{day:4,label:'Old quest',amount:800}]};
 const storage=new Storage(new Map([['nullaccess_v05_save',JSON.stringify(legacy)],['nullaccess_v05_studio',JSON.stringify({python:'print("legacy")',sql:'SELECT 42;'})]]));
 const old=fresh({storage}),o=old.win.__fin;assert.equal(o.save().cash,1800);assert.equal(o.save().day,4);assert.equal(o.save().finance.migrated,true);assert.equal(old.snapshot().studio.python,'print("legacy")');assert.equal(JSON.stringify(legacy),storage.getItem('nullaccess_v05_save'));assert.equal(o.fCash().ledger.length,1);verify(old);pass('legacy guest copied to new save slot, code preserved, no retroactive fees');
 q2(old);assert.equal(o.save().completed.length,2);assert.equal(storage.getItem('nullaccess_v05_save'),JSON.stringify(legacy));verify(old);pass('migrated campaign advances with new fees while legacy record stays unchanged');
 // A final funding shortfall has limited, proof-gated contracts, and the detective gate is enforced.
 const finalLegacy={cash:38800,day:66,completed:Array.from({length:20},(_,i)=>i+1),level:20,bonuses:[],upgrades:[],states:{}};
 const short=fresh({storage:new Storage(new Map([['nullaccess_v05_save',JSON.stringify(finalLegacy)]]))}),h=short.win.__fin;
 assert.equal(h.fHire(),false);assert.equal(h.fRecovery('P1','archive-a',true).ok,false);assert.equal(h.fRecovery('P1','archive-b',true).ok,true);
 assert.equal(h.save().cash,40100);assert.equal(h.fRecovery('P1','archive-b',true).ok,false);assert.equal(h.fHire(),true);verify(short);pass('completed campaign shortfall: limited final proof contracts unlock detective only after funding');
 const damaged=new Storage(new Map([['nullaccess_07_save','{bad json']]));
 const damagedRun=fresh({storage:damaged});q1(damagedRun);assert.equal(damaged.getItem('nullaccess_07_save'),'{bad json');pass('unreadable new guest save is retained rather than overwritten');
 // Distress loan installment and restructure synthetic route using real actions.
 const loan=fresh(),l=loan.win.__fin;normal(loan);q1(loan);q2(loan);assert.ok(l.fBorrow(1300,2).ok);assert.ok(l.fBuy('suite'));l.fWait(7,true);assert.ok(l.fCash().loan.principalDue>0);const orig=l.fCash().loan.principal;const rq=l.fRestructure();assert.equal(rq.ok,true);assert.equal(l.fCash().loan.principal,orig);assert.equal(l.fCash().loan.term,6);assert.equal(l.fRestructure().ok,false);verify(loan);pass('actual missed installment and one-time restructure retain principal and rate');
 // Cloud schema: mock profile identity and old document, explicit copy to isolated path.
 const legacyBundle={schema:1,campaign:legacy,studio:{python:'print("cloud")',sql:'SELECT 1;'},prefs:{theme:'ice',wall:'grid'}};
 const backend=new Map([['players/cloud',{alias:'cloud_01',avatar:'ghost',visibility:'private'}],['players/cloud/saves/campaign',{schema:1,revision:7,payload:JSON.stringify(legacyBundle)}]]);
 const c=fresh({backend,initialUser:{uid:'cloud',emailVerified:true,email:'cloud@test.example'}});await c.click('accountOpen');await c.tick();assert.equal(c.id('acMigration').hidden,false);assert.equal(c.id('acImportLegacy').hidden,false);await c.click('acImportLegacy');await c.tick();assert.equal(c.win.NullGameAccount.slot(),'cloud');assert.equal(c.snapshot().campaign.cash,1800);assert.equal(c.snapshot().studio.python,'print("cloud")');assert.equal(backend.get('players/cloud/saves/campaign').revision,7);assert.equal(backend.get('players/cloud/saves/campaign07').revision,1);pass('mock verified legacy cloud checkpoint copied into campaign07; original path unmodified');
 assert.ok(c.win.__fin.fValidate(c.snapshot().campaign.finance));
 console.log(count+' Stage 4B integration scenarios passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
