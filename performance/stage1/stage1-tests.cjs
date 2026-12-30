'use strict';
const assert=require('node:assert/strict');
const {fixture,fresh,normal,run,advance,dismiss,account}=require('./profile_stage1.cjs');
const old=fixture('baseline'),next=fixture('candidate');
let n=0;const pass=s=>{n++;console.log('PASS '+s)};
const ids=['finSummary','finStatus','finForecast','finNextBill','finMissionQuote','finSettle','finRentAccept','finLedger','finPerformance','finEvidence','finStories','finRetryArea','finCheckpoint','finDetectiveGate','finBankStats','finLoanEligibility','finLoanQuote','finLoanActive','finRepayQuote','finScoreHistory','finRecoveryList','finRecoveryForecast','taskBoard','levelList','uiContextObjectives','uiContextBonus','uiContextReward','uiContextNextBill','uiHomeCash','uiHomeQuest','uiHomeTitle','uiHeaderDay','uiHeaderQuest','netSecured','rcMapOps','upgradeGrid','contractGrid','feedGrid','profileData','c7RelayNext'];
function pair(){const a=fresh(old),b=fresh(next);normal(a);normal(b);return [a,b]}
function eq(a,b,tag,viewIds=ids){assert.deepEqual(b.snapshot(),a.snapshot(),tag+' checkpoint');for(const id of viewIds){let u=a.id(id),v=b.id(id);for(const p of ['innerHTML','textContent','disabled','hidden','value'])assert.deepEqual(v[p],u[p],tag+' '+id+'.'+p)}}
function action(es,fn,tag,viewIds){for(const e of es)fn(e,e.win.__p);eq(...es,tag,viewIds)}
async function main(){
 const es=pair(),[a,b]=es;
 action(es,(e,u)=>u.fMode('expert'),'in-place mode');
 action(es,(e,u)=>u.fMode('standard'),'mode reset');
 pass('difficulty, quote, forecast, bank and dashboard match baseline after in-place mode changes');
 action(es,e=>e.run('pwd'),'pwd');action(es,e=>e.run('ls'),'ls');action(es,e=>e.run('hint'),'hint');action(es,e=>e.run('cat welcome.txt'),'Q1 settlement');
 action(es,e=>run(e,'cat /var/log/access.log','grep failed /var/log/access.log','submit ghost_admin'),'Q2 settlement');
 pass('mission flags, hints, rewards and all view outputs match baseline at settlement');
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
 pass('0.7E guest progress resumes in 0.7F without schema migration');
 console.log(n+' Stage 1 focused tests passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
