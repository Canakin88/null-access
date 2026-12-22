'use strict';
// Build 0.7 Stage 3 — reference model; no real currency, accounts, browser or Firebase.
// All wallet values are integer cents. Stage 1 and 2 modules are used unchanged.
const assert=require('node:assert/strict');
const b=require('./bank-model.cjs');
const {REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL,SCENARIOS}=require('./economy-model.cjs');
const A=b.amount, D=b.dollars, TARGET=A(40000), DEN=70000;
const CONTRACTS=Object.freeze({
 E1:Object.freeze({id:'E1',kind:'emergency',name:'Restore a damaged lab log',unlock:0,gross:700,cost:100,days:1}),
 E2:Object.freeze({id:'E2',kind:'emergency',name:'Reconcile incident records with SQL',unlock:4,gross:1000,cost:150,days:2}),
 E3:Object.freeze({id:'E3',kind:'emergency',name:'Repair the monitoring script',unlock:8,gross:1500,cost:200,days:2}),
 P1:Object.freeze({id:'P1',kind:'final',name:'Audit archive integrity',unlock:20,gross:1500,cost:200,days:2}),
 P2:Object.freeze({id:'P2',kind:'final',name:'Analyze synthetic transaction records',unlock:20,gross:2000,cost:300,days:3}),
 P3:Object.freeze({id:'P3',kind:'final',name:'Build an evidence validation script',unlock:20,gross:2500,cost:400,days:3})
});
const clone=x=>JSON.parse(JSON.stringify(x));
const sum=a=>a.reduce((x,y)=>x+y,0);
const own=(o,k)=>Object.hasOwn(o,k);
function factor(seed,week,market){
 if(market==='normal')return 1;if(market==='shortage')return 1.15;if(market==='quiet')return .90;
 let x=(seed ^ Math.imul(week,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;
 const r=x/4294967296;return r<.25?.90:r<.75?1:1.15;
}
function initial({mode='standard',seed=1,market='normal'}={}){
 assert.ok(own(MODES,mode)&&Number.isSafeInteger(seed)&&['normal','quiet','shortage','random'].includes(market));
 const run={economy:b.initial(),mode,seed,market,streak:0,status:'current',used:[],restructured:false,events:[]};
 return {version:1,run,checkpoints:[{chapter:1,run:clone(run)}],restarts:0,attempts:[]};
}
function active(s){return !['bankrupt','won'].includes(s.run.status);}
function event(r,type,detail={}){r.events.push({id:r.events.length+1,day:r.economy.day,type,...detail});}
function status(s){const r=s.run,e=r.economy;
 if(e.won)return 'won';if(r.streak>=3)return 'bankrupt';
 if(b.arrears(e))return r.streak>=2?'critical':r.streak===1?'distress':'warning';
 return 'current';
}
function refresh(s){const r=s.run,old=r.status;r.status=status(s);if(old!==r.status)event(r,'status',{from:old,to:r.status,streak:r.streak,arrears:b.arrears(r.economy)});}
function weeklyBill(r,next){
 if(next%7)return 0;const m=MODES[r.mode],f=factor(r.seed,next/7,r.market);
 return A(Math.round(m.fixed+m.market*f)+sum(r.economy.owned.map(id=>UPGRADE[id].week)));
}
function tick(s,settlement=null){
 if(!active(s))return false;
 const r=s.run,e=r.economy,had=b.arrears(e)>0,log=e.scoreLog.length;
 b.dayTick(e,{bill:weeklyBill(r,e.day+1),settlement});
 // Full genuine cure resets the streak even between calendar boundaries. A bill
 // immediately becoming overdue after that cure starts a fresh episode.
 const cured=had&&(!b.arrears(e)||e.scoreLog.slice(log).some(x=>x.reason==='All existing arrears cured'));
 if(cured&&r.streak){event(r,'cure',{previousStreak:r.streak});r.streak=0;}
 if(!b.arrears(e))r.streak=0;
 if(e.day%7===0){
  if(b.arrears(e))r.streak++;
  event(r,'weekly-close',{streak:r.streak,arrears:b.arrears(e),cash:e.cash});
 }
 refresh(s);return true;
}
function advance(s,days,settle=null){
 assert.ok(Number.isInteger(days)&&days>0);
 let elapsed=0;
 while(elapsed<days&&active(s)){tick(s,elapsed===days-1?settle:null);elapsed++;}
 return {elapsed,completed:elapsed===days,bankrupt:s.run.status==='bankrupt'};
}
function checkpoint(s){
 const r=s.run,e=r.economy;
 if(!active(s)||b.arrears(e)||![4,8,12,16].includes(e.completed))return false;
 const chapter=e.completed/4+1;
 if(s.checkpoints.some(x=>x.chapter===chapter))return false;
 event(r,'checkpoint',{chapter});s.checkpoints.push({chapter,run:clone(r)});return true;
}
function borrow(s,amount,weeks){return active(s)?b.borrow(s.run.economy,amount,weeks):{ok:false,error:'Campaign locked'};}
function buy(s,id){return active(s)&&b.buy(s.run.economy,id);}
function repay(s,principal){return active(s)?b.repay(s.run.economy,principal):{ok:false,error:'Campaign locked'};}
function hire(s){if(!active(s)||!b.hire(s.run.economy))return false;refresh(s);return true;}
function quoteRestructure(s){
 const r=s.run,e=r.economy,l=e.loan;
 if(!active(s)||r.restructured||!l||l.principalDue<=0)return {ok:false,error:'Requires overdue loan principal and unused restructuring'};
 const term=6,basePrincipal=Math.floor(l.principal/term);
 // Existing due interest and operating arrears remain payable; no amount forgiven.
 return {ok:true,principal:l.principal,rescheduledPrincipal:l.principalDue,interestDue:l.interestDue,accruedInterest:Math.round(l.interestNumerator/DEN),operatingArrears:e.operatingArrears,bps:l.bps,term,basePrincipal,nextDue:e.day+7,scoreChange:-15,fee:0};
}
function restructure(s){
 const q=quoteRestructure(s);if(!q.ok)return q;
 const r=s.run,e=r.economy,l=e.loan,oldDue=l.principalDue,oldStreak=r.streak;
 l.principalDue=0;l.term=q.term;l.basePrincipal=q.basePrincipal;l.installments=0;l.nextDue=q.nextDue;
 r.restructured=true;b.changeScore(e,-15,'One-time restructuring');
 // A genuine removal of ALL overdue obligations resets the streak, but no cure bonus.
 if(!b.arrears(e))r.streak=0;
 event(r,'restructure',{loanId:l.id,rescheduledPrincipal:oldDue,previousStreak:oldStreak,nextDue:q.nextDue});
 refresh(s);b.reconcile(e);return q;
}
function contractEligibility(s,id){
 const r=s.run,e=r.economy,c=own(CONTRACTS,id)?CONTRACTS[id]:null;
 if(!active(s))return 'Campaign locked';
 if(!c||r.used.includes(id))return 'Unknown or already completed recovery contract';
 if(e.completed<c.unlock)return 'Complete more core quests to unlock';
 if(c.kind==='emergency'&&(e.completed===20||!b.arrears(e)))return 'Emergency contracts require overdue obligations during the campaign';
 if(c.kind==='final'&&(e.completed!==20||e.cash-b.debt(e)-e.operatingArrears>=TARGET))return 'Final contracts only for a genuine funding shortfall after Quest 20';
 return null;
}
function contract(s,id){
 const error=contractEligibility(s,id);if(error)return {ok:false,error};
 const c=CONTRACTS[id],r=s.run,e=r.economy,prior=e.cash;
 const result=advance(s,c.days,st=>{
  // Net fee charged from the reward before automatic payment of obligations.
  b.credit(st,'recovery-reward',A(c.gross),id); // expense below uses explicit ledger post
  debit(st,'recovery-fee',A(c.cost),id);
  r.used.push(id);event(r,'recovery-completed',{contract:id,gross:A(c.gross),cost:A(c.cost)});
 });
 return {ok:true,...result,id,net:result.completed?A(c.gross-c.cost):0,cashChange:e.cash-prior};
}
function debit(e,type,n,ref){
 assert.ok(Number.isSafeInteger(n)&&n>=0&&e.cash>=n);
 e.cash-=n;e.minCash=Math.min(e.minCash,e.cash);
 e.ledger.push({id:e.ledger.length+1,day:e.day,type,delta:-n,cash:e.cash,ref});
}
function previewContract(s,id){
 const c=clone(s),result=contract(c,id);if(!result.ok)return result;
 return {...result,day:c.run.economy.day,cash:c.run.economy.cash,arrears:b.arrears(c.run.economy),status:c.run.status,hire:b.canHire(c.run.economy)};
}
function available(s){return Object.keys(CONTRACTS).filter(id=>!contractEligibility(s,id));}
const ORIGINAL_CONTRACTS={2:90,4:140,5:170};
function quest(s,q,{bonus=false,contracts=false}={}){
 const r=s.run,e=r.economy;
 if(!active(s)||q!==e.completed+1||q>20)return {ok:false,error:'Quest unavailable'};
 const m=MODES[r.mode],f=factor(r.seed,Math.floor(e.day/7)+1,r.market);
 const fee=A(Math.round(FEES[Math.floor((q-1)/4)]*m.mission*f));
 const result=advance(s,DAYS[q-1],st=>{
  const gross=A(REWARDS[q-1]);b.credit(st,'quest-reward',gross,String(q));st.coreEarned+=gross;st.completed=q;
  debit(st,'mission-fee',fee,String(q));
  for(const [id,rental] of Object.entries(RENTAL))if(rental.quests.includes(q)&&!st.owned.includes(id))debit(st,'rental',A(rental.price),id);
  if(bonus)b.credit(st,'bonus',A(BONUSES[q-1]),String(q));
  if(contracts&&ORIGINAL_CONTRACTS[q])b.credit(st,'side-contract',A(ORIGINAL_CONTRACTS[q]),String(q));
 });
 if(result.completed)checkpoint(s);
 return {ok:true,...result};
}
function previewQuest(s,q,options={}){
 const c=clone(s),result=quest(c,q,options);if(!result.ok)return result;
 return {...result,day:c.run.economy.day,cash:c.run.economy.cash,arrears:b.arrears(c.run.economy),status:c.run.status};
}
function restart(s,chapter=s.checkpoints.at(-1).chapter,{confirm=false}={}){
 const r=s.run,e=r.economy;
 if(!confirm||e.won||!(r.status==='bankrupt'||(e.completed===20&&!b.canHire(e))))return {ok:false,error:'Restart requires confirmation and bankruptcy or final funding shortfall'};
 const index=s.checkpoints.findIndex(x=>x.chapter===chapter);
 if(index<0)return {ok:false,error:'Checkpoint unavailable'};
 const cp=s.checkpoints[index];
 // Meta-history never participates in balances or scores. Full timeline rewind;
 // earlier checkpoint may be selected if latest is not a viable recovery route.
 s.attempts.push({number:++s.restarts,reason:r.status==='bankrupt'?'bankruptcy':'funding-shortfall',day:e.day,completed:e.completed,cash:e.cash,arrears:b.arrears(e),restoredChapter:cp.chapter});
 s.run=clone(cp.run);s.checkpoints=s.checkpoints.slice(0,index+1);
 event(s.run,'restart',{attempt:s.restarts,chapter:cp.chapter});validate(s);
 return {ok:true,chapter:cp.chapter,day:s.run.economy.day,completed:s.run.economy.completed};
}
function validate(s){
 assert.equal(s.version,1);const r=s.run,e=r.economy;
 assert.ok(own(MODES,r.mode)&&Number.isSafeInteger(r.seed)&&['normal','quiet','shortage','random'].includes(r.market));
 assert.ok(Number.isInteger(r.streak)&&r.streak>=0&&r.streak<=3);
 assert.equal(r.status,status(s));assert.ok(r.streak===0||b.arrears(e)>0);
 assert.ok(typeof r.restructured==='boolean');
 assert.ok(Number.isInteger(e.completed)&&e.completed>=0&&e.completed<=20);
 assert.equal(e.coreEarned,A(sum(REWARDS.slice(0,e.completed))));
 assert.equal(e.processedDay,e.day);b.reconcile(e);
 let running=0;for(const row of e.ledger){running+=row.delta;assert.equal(running,row.cash);assert.ok(row.day<=e.day);}
 assert.deepEqual(e.ledger.filter(x=>x.type==='quest-reward').map(x=>[x.ref,x.delta]),REWARDS.slice(0,e.completed).map((reward,i)=>[String(i+1),A(reward)]));
 if(e.won){assert.equal(e.completed,20);assert.equal(b.debt(e),0);assert.equal(b.arrears(e),0);assert.equal(e.ledger.filter(x=>x.type==='detective-fee').length,1);}

 assert.equal(r.used.length,new Set(r.used).size);assert.ok(r.used.every(id=>own(CONTRACTS,id)));
 for(const id of Object.keys(CONTRACTS)){
  const rewards=e.ledger.filter(x=>x.type==='recovery-reward'&&x.ref===id);
  const fees=e.ledger.filter(x=>x.type==='recovery-fee'&&x.ref===id);
  const used=r.used.includes(id);
  assert.equal(rewards.length,+used);assert.equal(fees.length,+used);
  if(used){assert.equal(rewards[0].delta,A(CONTRACTS[id].gross));assert.equal(fees[0].delta,-A(CONTRACTS[id].cost));}
 }
 assert.equal(r.events.filter(x=>x.type==='restructure').length,+r.restructured);
 assert.ok(r.events.every((x,i)=>x.id===i+1&&x.day<=e.day));
 assert.ok(s.checkpoints.length>=1&&s.checkpoints.length<=5);
 assert.equal(s.checkpoints[0].chapter,1);
 let previous=0;
 for(const cp of s.checkpoints){
  assert.ok(cp.chapter>previous&&cp.chapter<=5);previous=cp.chapter;
  assert.equal(cp.run.economy.completed,(cp.chapter-1)*4);
  assert.ok(!b.arrears(cp.run.economy)&&cp.run.status==='current'&&cp.run.streak===0);
  assert.ok(cp.run.economy.completed<=e.completed&&cp.run.economy.day<=e.day);
  assert.equal(cp.run.mode,r.mode);assert.equal(cp.run.seed,r.seed);assert.equal(cp.run.market,r.market);
  b.reconcile(cp.run.economy);
  const ce=cp.run.economy;
  assert.equal(ce.coreEarned,A(sum(REWARDS.slice(0,ce.completed))));
  assert.equal(ce.processedDay,ce.day);
  assert.deepEqual(ce.ledger,e.ledger.slice(0,ce.ledger.length));
  assert.deepEqual(cp.run.events,r.events.slice(0,cp.run.events.length));
  assert.deepEqual(ce.scoreLog,e.scoreLog.slice(0,ce.scoreLog.length));
  assert.equal(cp.run.restructured,cp.run.events.some(x=>x.type==='restructure'));
  assert.deepEqual(cp.run.used,ce.ledger.filter(x=>x.type==='recovery-reward').map(x=>x.ref));
 }
 assert.equal(s.restarts,s.attempts.length);
 return true;
}
function restore(json){const s=JSON.parse(json);validate(s);return s;}
function payoff(s,reserve=0){
 const e=s.run.economy;if(!e.loan||b.arrears(e))return false;
 if(e.cash<b.debt(e)+A(reserve))return false;
 return repay(s,e.loan.principal).ok;
}
// Fixed policies for sensitivity experiments. Delays are test-only, not a game action.
function simulate(options={}){
 const {mode='standard',market='normal',seed=1,purchases=SCENARIOS.fullUpgrades.purchases,bonus=[],contracts=false,delays={},manualLoans={},loanPolicy='none',loanTerm=4,earlyPay=false,liquidityReserve=0,finalPayoff=true,recover=false,restructurePolicy=false,finalRecovery=false}=options;
 const s=initial({mode,market,seed});let maxStreak=0,missedPurchases=0;
 const observe=()=>{maxStreak=Math.max(maxStreak,s.run.streak);};
 function recoverNow(){
  observe();if(!active(s))return;
  if(restructurePolicy&&s.run.streak>=2&&quoteRestructure(s).ok)restructure(s);
  if(recover){for(const id of available(s).filter(id=>CONTRACTS[id].kind==='emergency')){
   const p=previewContract(s,id);if(!p.ok||!p.completed||p.bankrupt)continue;
   contract(s,id);observe();if(!active(s)||!b.arrears(s.run.economy))break;
  }}
 }
 for(let q=1;q<=20&&active(s);q++){
  // Deliberate virtual-time stress, with recovery choice after each day.
  for(let i=0;i<(delays[q]||0)&&active(s);i++){tick(s);recoverNow();}
  if(!active(s))break;
  const e=s.run.economy;
  if(manualLoans[q])borrow(s,manualLoans[q].amount,manualLoans[q].weeks);
  for(const id of purchases[q]||[]){
   const price=A(UPGRADE[id].price);
   if(loanPolicy==='purchase-gap'&&e.cash<price+A(liquidityReserve)&&!b.eligibility(e)){
    const gap=Math.max(500,Math.ceil(D(price+A(liquidityReserve)-e.cash)/100)*100);
    const requested=Math.min(gap,b.maxLoan(e));
    if(requested>=500&&e.cash+A(requested)>=price)borrow(s,requested,loanTerm);
   }
   if(!buy(s,id))missedPurchases++;
  }
  quest(s,q,{bonus:bonus.includes(q),contracts});observe();
  recoverNow();if(!active(s))break;
  if(earlyPay)payoff(s,liquidityReserve);
 }
 if(active(s)&&s.run.economy.completed===20){
  if(finalPayoff)payoff(s);
  if(finalRecovery){
   for(const id of available(s).filter(id=>CONTRACTS[id].kind==='final')){
    if(b.canHire(s.run.economy)||!active(s))break;
    const p=previewContract(s,id);if(!p.ok||!p.completed||p.bankrupt)continue;
    contract(s,id);observe();if(finalPayoff)payoff(s);
   }
  }
 }
 validate(s);const r=s.run,e=r.economy;
 maxStreak=Math.max(maxStreak,...r.events.filter(x=>x.type==='weekly-close').map(x=>x.streak),0);
 return {state:s,day:e.day,completed:e.completed,cash:D(e.cash),buffer:D(e.cash-TARGET-b.debt(e)-e.operatingArrears),arrears:D(b.arrears(e)),debt:D(b.debt(e)),status:r.status,maxStreak,missedPurchases,score:e.score,emergencies:r.used.filter(x=>x[0]==='E').length,finalContracts:r.used.filter(x=>x[0]==='P').length,restructured:r.restructured,interest:D(sum(e.ledger.filter(x=>x.type==='interest-payment').map(x=>-x.delta))),canHire:active(s)&&b.canHire(e)};
}
module.exports={initial,tick,advance,quest,previewQuest,borrow,buy,repay,hire,quoteRestructure,restructure,contractEligibility,contract,previewContract,available,checkpoint,restart,validate,restore,simulate,CONTRACTS,weeklyBill,status};
