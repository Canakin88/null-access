'use strict';
const assert=require('node:assert/strict');
const {fixture,fresh,normal,run,advance,dismiss,account,comparable,guestPayload,guestBytes}=require('./profile-stage2.cjs');
const old=fixture('baseline'),next=fixture('candidate');
let n=0;const pass=s=>{n++;console.log('PASS '+s)};
const ids=['finSummary','finStatus','finForecast','finNextBill','finMissionQuote','finSettle','finRentAccept','finLedger','finPerformance','finEvidence','finStories','finRetryArea','finCheckpoint','finDetectiveGate','finBankStats','finLoanEligibility','finLoanQuote','finLoanActive','finRepayQuote','finScoreHistory','finRecoveryList','finRecoveryForecast','uiContextObjectives','uiContextBonus','uiContextNextBill','uiHomeCash','uiHomeQuest','uiHomeTitle','uiHeaderDay','uiHeaderQuest','netSecured','rcMapOps','upgradeGrid','contractGrid','feedGrid','profileData','c7RelayNext'];
// 0.8E intentionally hands new players to Terminal; align the historical baseline view before comparing finance/checkpoints.
function pair(){const a=fresh(old),b=fresh(next);a.win.__p.uiNavigate('game');assert.equal(b.snapshot().campaign.currentView,'game');normal(a);normal(b);return [a,b]}
function eq(a,b,tag,viewIds=ids){assert.deepEqual(comparable(b.snapshot()),comparable(a.snapshot()),tag+' checkpoint');for(const id of viewIds){let u=a.id(id),v=b.id(id);for(const p of ['innerHTML','textContent','disabled','hidden','value'])assert.deepEqual(v[p],u[p],tag+' '+id+'.'+p)}}
function action(es,fn,tag,viewIds){for(const e of es)fn(e,e.win.__p);eq(...es,tag,viewIds)}
async function main(){
 const es=pair(),[a,b]=es;
 action(es,(e,u)=>u.fMode('expert'),'in-place mode');
 action(es,(e,u)=>u.fMode('standard'),'mode reset');
 pass('difficulty, quote, forecast, bank and dashboard match baseline after in-place mode changes');
 action(es,e=>e.run('pwd'),'pwd');action(es,e=>e.run('ls'),'ls');action(es,e=>e.run('hint'),'hint');action(es,e=>e.run('cat welcome.txt'),'Q1 settlement');
 action(es,e=>run(e,'cat /var/log/access.log','grep failed /var/log/access.log','submit ghost_admin'),'Q2 settlement');
 pass('mission flags, hints, rewards and unchanged view outputs match baseline at settlement');
 action(es,(e,u)=>u.uiNavigate('bank'),'bank open');
 action(es,e=>{e.id('finAmount').value='1000';e.id('finTerm').value='2';e.id('finAmount').oninput()},'loan input');
 assert.match(b.id('finLoanQuote').innerHTML,/scheduled interest/);
 action(es,(e,u)=>assert.equal(u.fBorrow(1000,2).ok,true),'loan');
 action(es,e=>run(e,'scan training-node','connect training-node','cat /etc/banner.txt'),'Q3 settlement');
 action(es,e=>{e.id('finRepayAmount').value='1000';e.id('finRepayAmount').oninput()},'repay input');
 action(es,(e,u)=>assert.equal(u.fRepay(100000).ok,true),'repayment');
 pass('bank amount/term, payment quotes and issued/paid loan immediately match baseline');
 action(es,(e,u)=>assert.equal(u.fAcceptRental(),true),'rental approval before render',[]);
 action(es,(e,u)=>u.render(),'rental approval after render');
 assert.match(b.id('finMissionQuote').innerHTML,/Rental authorized/);
 action(es,e=>run(e,'analyze app.conf','grep ORBIT-7 app.conf','submit ORBIT-7'),'Q4 settlement');
 assert.equal(b.snapshot().campaign.finSnapshots.length,2);
 pass('same-state rental authorization and checkpoint creation invalidate finance cache');
 action(es,(e,u)=>u.uiSelectMission(4),'revisit');
 action(es,e=>e.run('cat /tmp/debug.txt'),'bonus');
 action(es,(e,u)=>u.uiSelectMission(5),'current');
 pass('revisited bonus updates market, mission, evidence and financial values');
 const before=b.snapshot();
 b.resetStats();for(let i=0;i<60;i++)b.run('pwd');const stats=b.getStats();
 // First command may legitimately update goal state. Finance depends only on
 // main-objective settlement eligibility; the remaining 59 are identical.
 assert.equal(stats.renderCampaign,60);assert.equal(stats.campaignWrites,60);assert.equal(stats.fForecast||0,0);
 assert.equal(stats.scrollReads,60);assert.equal(b.snapshot().campaign.cash,before.campaign.cash);assert.equal(b.snapshot().campaign.day,before.campaign.day);
 pass('60 harmless commands: 60 actual renders, 60 writes, zero financial forecasts and one scroll read each');
 const t=fresh(next);normal(t);t.win.__p.uiNavigate('game');
 for(let i=0;i<510;i++)t.run('status');
 assert.equal(t.id('terminal').children.length,400);
 assert.match(t.id('terminal').children.at(-1).textContent,/LEVEL 1/);
 assert.ok(t.win.__p.archive().length>1000);
 const archive=t.win.__p.archive().length;t.run('clear');assert.equal(t.id('terminal').children.length,0);assert.equal(t.win.__p.archive().length,archive+1);
 t.run('pwd');assert.equal(t.id('terminal').children.length,2);
 pass('visible scrollback capped at 400, clear is immediate, archive and current output retained');
 for(let i=0;i<4100;i++)t.win.__p.line('entry '+i);
 assert.equal(t.win.__p.archive().length,4000);assert.equal(t.id('terminal').children.length,400);assert.ok(t.win.__p.omitted()>0);assert.equal(t.win.__p.archive().at(-1),'entry 4099');
 // Use a real Blob with an intercepted download URL: no actual browser download.
 let blob,download;const priorURL=t.ctx.URL;
 t.ctx.URL={...priorURL,createObjectURL(b){blob=b;return 'blob:mock';},revokeObjectURL(){}};
 const create=t.ctx.document.createElement;
 t.ctx.document.createElement=tag=>{const el=create(tag);if(tag==='a')el.click=()=>{download=el.download};return el;};
 t.win.__p.exportLog();assert.equal(download,'NULL_ACCESS_terminal_log.txt');const output=await blob.text();assert.match(output,/older entries omitted/);assert.match(output,/entry 4099/);
 pass('bounded export includes omitted-entry count and latest output');
 const saved=t.snapshot();t.win.NullGameAccount.switchSlot('fixture-new',t.win.NullGameAccount.freshSnapshot(),'new_operator');
 assert.ok(!t.win.__p.archive().some(x=>x.includes('entry 4099')));assert.equal(t.snapshot().campaign.cash,1000);assert.match(t.id('profileData').innerHTML,/new_operator/);
 t.win.NullGameAccount.switchSlot(null,saved,'guest_operator');
 assert.ok(!t.win.__p.archive().some(x=>x.includes('entry 4099')));assert.match(t.id('profileData').innerHTML,/guest_operator/);
 pass('operator switching invalidates cached UI and discards previous terminal archive');
 const distress=pair();action(distress,(e,u)=>u.fWait(7,true),'wait 1');action(distress,(e,u)=>u.fWait(7,true),'wait 2');action(distress,(e,u)=>u.fWait(7,true),'wait 3');action(distress,(e,u)=>u.fWait(7,true),'wait 4');
 assert.equal(distress[1].snapshot().campaign.finance.run.status,'bankrupt');
 action(distress,(e,u)=>assert.equal(u.fRestart(1,true),true),'chapter rewind');
 assert.equal(distress[1].snapshot().campaign.day,0);
 assert.ok(!distress[1].win.__p.archive().some(x=>x.includes('BANKRUPT')));
 pass('bankruptcy/restore refreshes all finance and mission views and clears abandoned terminal timeline');
 const mobile=fresh(next,{mobile:true});normal(mobile);mobile.win.__p.uiNavigate('game');run(mobile,'pwd','ls','cat welcome.txt');
 mobile.win.__p.uiNavigate('campaign');assert.match(mobile.id('finSummary').innerHTML,/1,700.00/);
 mobile.win.__p.uiNavigate('bank');assert.match(mobile.id('finLoanEligibility').textContent,/Quest 2/);
 mobile.win.__p.uiNavigate('game');assert.equal(mobile.snapshot().campaign.currentView,'game');
 pass('mobile-mode navigation retains newly settled financial and mission state');
 // Existing guest slot from original build reloaded into candidate.
 const source=fresh(old);advance(source,4);
 const legacy=source.snapshot();const migrated=fresh(next,{storage:source.storage});
 assert.deepEqual(migrated.snapshot().campaign.finance,legacy.campaign.finance);
 assert.deepEqual(migrated.snapshot().campaign.completed,legacy.campaign.completed);assert.deepEqual(migrated.snapshot().studio,legacy.studio);
 pass('0.7F guest progress resumes in 0.8E without schema migration');
 // Extra Stage 2 checks.
 const imported=fresh(old);normal(imported);for(let i=0;i<500;i++)imported.run('status');advance(imported,4);
 imported.id('stCode').value='print("chapter draft")';imported.id('stCode').oninput();
 const rawOld=guestPayload(imported),oldBytes=guestBytes(imported);
 const migrated2=fresh(next,{storage:imported.storage});const newBytes=guestBytes(migrated2);
 assert.ok(newBytes<oldBytes);assert.deepEqual(migrated2.snapshot().campaign.finance,rawOld.campaign.finance);
 assert.equal(migrated2.snapshot().studio.python,'print("chapter draft")');
 assert.equal(migrated2.snapshot().campaign.commands.length,100);
 for(const cp of migrated2.snapshot().campaign.finSnapshots)assert.ok(cp.game&&cp.studio);
 // Open the compacted save in the previous build, on the same simulated origin.
 const reversed=fresh(old,{storage:migrated2.storage});assert.deepEqual(reversed.snapshot().campaign.finance,rawOld.campaign.finance);
 assert.equal(reversed.snapshot().studio.python,'print("chapter draft")');
 assert.deepEqual(reversed.snapshot().campaign.completed,[1,2,3,4]);run(reversed,'cat incident.txt','isolate node-04','submit IR-204');assert.equal(reversed.snapshot().campaign.completed.length,5);
 pass('legacy save compaction and reverse 0.7F compatibility with playable continuation and drafts');
 const hot=fresh(next);normal(hot);hot.win.__p.uiNavigate('game');for(let i=0;i<110;i++)hot.run('status');hot.resetStats();
 for(let i=0;i<60;i++)hot.run('status');assert.equal(hot.getStats().campaignWrites||0,0);
 hot.resetStats();hot.run('hint');assert.equal(hot.getStats().campaignWrites,1);
 hot.resetStats();hot.run('tasks');assert.equal(hot.getStats().campaignWrites,1);
 assert.equal(JSON.parse(hot.storage.getItem('nullaccess_07_save')).currentView,'tasks');
 assert.ok(JSON.parse(hot.storage.getItem('nullaccess_07_save')).states[1].hintIndex>0);
 pass('unchanged command ring skips writes; hints and navigation are committed once, immediately');
 // Failure must not mark a payload as durable. Retrying same state must store it.
 const actualSet=hot.storage.setItem;hot.storage.setItem=()=>{throw Error('quota')};
 hot.run('pwd');assert.match(hot.id('saveState').textContent,/session only/);
 hot.storage.setItem=actualSet;hot.win.__p.persist();assert.equal(JSON.parse(hot.storage.getItem('nullaccess_07_save')).states[1].pwd,true);
 pass('local quota failure retains live progress and retries the same checkpoint');
 // Serialize each critical transition immediately, then reload a fresh VM.
 const critical=fresh(next);normal(critical);run(critical,'pwd','ls','cat welcome.txt','cat /var/log/access.log','grep failed /var/log/access.log','submit ghost_admin');
 assert.equal(critical.win.__p.fBorrow(500,2).ok,true);
 let re=fresh(next,{storage:critical.storage});assert.deepEqual(re.snapshot().campaign.finance,critical.snapshot().campaign.finance);
 assert.equal(re.win.__p.fRepay(50000).ok,true);const latest=guestPayload(re);
 const re2=fresh(next,{storage:re.storage});assert.deepEqual(re2.snapshot().campaign.finance,latest.campaign.finance);
 pass('loan and payoff transactions save synchronously and reload with complete ledgers');
 const badStorage=new next.Storage(new Map());const bad=JSON.parse(JSON.stringify(rawOld.campaign));
 bad.finance.run.economy.ledger[0].cash+=1;const rawBad=JSON.stringify(bad);badStorage.setItem('nullaccess_07_save',rawBad);
 const damaged=fresh(next,{storage:badStorage});damaged.run('pwd');assert.equal(badStorage.getItem('nullaccess_07_save'),rawBad);assert.match(damaged.id('saveState').textContent,/damaged checkpoint retained/);
 const invalid={...rawOld,campaign:bad};assert.throws(()=>damaged.win.NullGameAccount.cleanBundle(invalid));
 pass('damaged ledger rejected and original bytes retained; external checkpoint validation is mandatory');
 // Cross-version account synchronization. Keep original 0.7F session open.
 const oldAcc=fresh(old);advance(oldAcc,4);await account(oldAcc);
 oldAcc.id('stCode').value='print("cloud draft")';oldAcc.id('stCode').oninput();await oldAcc.click('acSave');await oldAcc.tick();
 const key='players/google/saves/campaign07',legacyRemote=oldAcc.backend.get(key);
 const newAcc=fresh(next,{backend:oldAcc.backend,initialUser:oldAcc.user('google'),mobile:true});
 await newAcc.click('accountOpen');await newAcc.tick();assert.equal(newAcc.win.NullGameAccount.slot(),'google');
 assert.equal(newAcc.snapshot().studio.python,'print("cloud draft")');assert.deepEqual(newAcc.snapshot().campaign.finance,oldAcc.snapshot().campaign.finance);
 await newAcc.click('acSave');await newAcc.tick();const compactRemote=newAcc.backend.get(key);
 assert.ok(compactRemote.revision>legacyRemote.revision);assert.ok(compactRemote.payload.length<legacyRemote.payload.length);
 assert.equal(JSON.parse(compactRemote.payload).schema,1);
 const previousClient=fresh(old,{backend:newAcc.backend,initialUser:oldAcc.user('google')});await previousClient.click('accountOpen');await previousClient.tick();
 assert.equal(previousClient.win.NullGameAccount.slot(),'google');assert.equal(previousClient.snapshot().studio.python,'print("cloud draft")');
 assert.deepEqual(previousClient.snapshot().campaign.finance,newAcc.snapshot().campaign.finance);
 pass('old cloud save migrates losslessly except redundant fields, compact payload loads in 0.7F');
 oldAcc.run('status');await oldAcc.click('acSave');await oldAcc.tick();assert.equal(oldAcc.id('acConflict').hidden,false);assert.equal(oldAcc.backend.get(key).revision,compactRemote.revision);
 await oldAcc.click('acUseCloud');await oldAcc.tick();assert.equal(oldAcc.id('acActive').hidden,false);
 pass('stale 0.7F device cannot overwrite the newer compact cloud revision');
 newAcc.win.__p.uiNavigate('game');newAcc.resetStats();newAcc.run('status # unique');assert.equal(newAcc.getStats().fValidate||0,0);assert.equal(newAcc.getStats().storageWrites,2);
 newAcc.resetStats();await newAcc.click('acSave');await newAcc.tick();assert.ok(newAcc.getStats().fValidate>=1);
 pass('trusted checkpoint avoids revalidating unchanged finance; cloud flush validates complete payload');
 const setAccount=newAcc.storage.setItem;newAcc.storage.setItem=()=>{throw Error('quota')};newAcc.id('stCode').value='print("unsynced draft")';newAcc.id('stCode').oninput();
 assert.match(newAcc.id('saveState').textContent,/local storage unavailable/);
 newAcc.storage.setItem=setAccount;newAcc.id('stCode').oninput();
 const localCache=JSON.parse(newAcc.storage.getItem('nullaccess_07_checkpoint_google'));
 assert.equal(JSON.parse(localCache.payload).studio.python,'print("unsynced draft")');assert.equal(localCache.dirty,true);
 pass('account retries identical payload after local storage failure, preserving draft and dirty state');
 const stress=fresh(next);normal(stress);for(let i=0;i<1500;i++)stress.run('status');advance(stress,20);
 assert.ok(guestBytes(stress)<60000);assert.equal(guestPayload(stress).campaign.finance.run.economy.ledger.length,73);
 await account(stress);let end=stress.backend.get(key);assert.ok(end&&Buffer.byteLength(end.payload)<200000);
 assert.ok(stress.win.__p.fHire());await stress.click('acSave');await stress.tick();
 end=JSON.parse(stress.backend.get(key).payload);assert.equal(end.campaign.cash,3700);assert.equal(end.campaign.won,true);
 pass('1500-command stress, full campaign, cloud migration and detective hire stay within save limit');
 console.log(n+' Stage 2 focused tests passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
