'use strict';
// Build 0.7 Stage 2: fictional fixed-term lending reference model.
// Pure integer-cent state transitions. No bank, network, player account or Firebase access.
const assert=require('node:assert/strict');
const {REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL,SCENARIOS,simulate:stage1}=require('./economy-model.cjs');
const CENT=100, START=100000, TARGET=4000000;
const RATE_DENOM=70000; // weekly basis points / 10,000, divided by 7 days
const TIERS=[
 {name:'Excellent',min:750,bps:125,cap:8000},
 {name:'Good',min:670,bps:200,cap:6000},
 {name:'Fair',min:580,bps:300,cap:3500},
 {name:'Watch',min:500,bps:400,cap:1500},
 {name:'Restricted',min:300,bps:null,cap:0}
];
const TERMS=[2,4,6], MIN=500, STEP=100;
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const amount=n=>Math.round(n*CENT);
const dollars=n=>n/CENT;
const validCents=n=>Number.isSafeInteger(n)&&n>=0;
const tier=score=>TIERS.find(t=>score>=t.min)||TIERS.at(-1);
function initial(){return {version:1,day:0,cash:START,score:600,completed:0,coreEarned:0,operatingArrears:0,operatingCharged:0,loan:null,closedLoans:[],lastClosedDay:-1,nextLoanId:1,owned:[],won:false,processedDay:0,ledger:[{id:1,day:0,type:'opening',delta:START,cash:START}],scoreLog:[],missedBills:0,missedInstallments:0,peakDebt:0,peakArrears:0,minCash:START};}
function post(s,type,delta,ref=''){
 assert.ok(Number.isSafeInteger(delta)&&s.cash+delta>=0,'cash cannot go negative');
 s.cash+=delta;s.minCash=Math.min(s.minCash,s.cash);s.ledger.push({id:s.ledger.length+1,day:s.day,type,delta,cash:s.cash,ref});
}
function changeScore(s,n,reason){const old=s.score;s.score=Math.max(300,Math.min(850,old+n));s.scoreLog.push({day:s.day,reason,from:old,to:s.score});}
function arrears(s){return s.operatingArrears+(s.loan?.interestDue||0)+(s.loan?.principalDue||0)}
function debt(s){return (s.loan?.principal||0)+(s.loan?.interestDue||0)+Math.round((s.loan?.interestNumerator||0)/RATE_DENOM)}
function metrics(s){s.peakArrears=Math.max(s.peakArrears,arrears(s));s.peakDebt=Math.max(s.peakDebt,debt(s));}
function maxLoan(s){return Math.min(tier(s.score).cap,Math.floor(dollars(s.coreEarned)*.75/STEP)*STEP)}
function eligibility(s){
 if(s.won||s.completed===20)return 'Campaign closed to new borrowing';
 if(s.completed<2)return 'Complete Quest 2 to unlock the bank';
 if(s.loan)return 'One active loan at a time';
 if(arrears(s)>0)return 'Clear overdue obligations first';
 if(s.day===s.lastClosedDay)return 'New borrowing available next virtual day';
 if(maxLoan(s)<MIN)return 'Credit limit below minimum loan';
 return null;
}
function quote(s,requested,weeks){
 const error=eligibility(s);if(error)return {ok:false,error};
 if(!Number.isInteger(requested)||requested<MIN||requested%STEP!==0||requested>maxLoan(s))return {ok:false,error:'Amount outside credit limit or increments'};
 if(!TERMS.includes(weeks))return {ok:false,error:'Invalid term'};
 const t=tier(s.score),principal=amount(requested),base=Math.floor(principal/weeks);
 const schedule=[];let balance=principal;
 for(let i=1;i<=weeks;i++){
  const p=i===weeks?balance:Math.min(base,balance),interest=Math.round(balance*t.bps/10000);
  balance-=p;schedule.push({day:s.day+7*i,principal:p,interest,payment:p+interest,balance});
 }
 return {ok:true,principal,weeks,bps:t.bps,tier:t.name,limit:maxLoan(s),schedule,totalInterest:sum(schedule.map(x=>x.interest))};
}
function borrow(s,requested,weeks){
 const q=quote(s,requested,weeks);if(!q.ok)return q;
 const id=s.nextLoanId++;s.loan={id,originDay:s.day,original:q.principal,principal:q.principal,principalDue:0,interestDue:0,interestNumerator:0,bps:q.bps,term:weeks,basePrincipal:Math.floor(q.principal/weeks),installments:0,nextDue:s.day+7,paidPrincipal:0,paidInterest:0,interestCharged:0,tier:q.tier};
 post(s,'loan-proceeds',q.principal,String(id));metrics(s);return q;
}
function closeIfSettled(s){
 const l=s.loan;if(!l||l.principal||l.interestDue||l.interestNumerator)return;
 s.closedLoans.push({...l,closedDay:s.day});s.loan=null;s.lastClosedDay=s.day;
}
function payFromCash(s,target,type,ref){
 const p=Math.min(s.cash,target);if(p)post(s,type,-p,ref);return p;
}
// Every incoming settlement and calendar day clears due obligations in this order.
// A cure is rewarded only once across a genuine prior arrears episode (not routine same-day bills).
function clearDue(s,{cure=false}={}){
 const had=arrears(s)>0;
 s.operatingArrears-=payFromCash(s,s.operatingArrears,'operating-payment','Operating arrears / bills');
 const l=s.loan;
 if(l){
  // Closing a matured loan between due dates must also settle the elapsed-day interest.
  if(l.principal>0&&l.principalDue===l.principal&&s.cash>=l.principalDue+l.interestDue&&l.interestNumerator)capitalizeInterest(s);
  const ip=payFromCash(s,l.interestDue,'interest-payment',String(l.id));l.interestDue-=ip;l.paidInterest+=ip;
  const pp=payFromCash(s,l.principalDue,'principal-payment',String(l.id));l.principalDue-=pp;l.principal-=pp;l.paidPrincipal+=pp;
  closeIfSettled(s);
 }
 if(cure&&had&&!arrears(s))changeScore(s,5,'All existing arrears cured');
 metrics(s);
}
function credit(s,type,n,ref=''){assert.ok(validCents(n));post(s,type,n,ref);}
function capitalizeInterest(s){ // make simple accrued interest payable; never add to principal
 const l=s.loan;if(!l)return 0;const due=Math.round(l.interestNumerator/RATE_DENOM);
 l.interestNumerator=0;l.interestDue+=due;l.interestCharged+=due;return due;
}
function repay(s,principal){
 const l=s.loan;
 if(!l||s.won||!validCents(principal)||principal<=0||principal>l.principal||arrears(s))return {ok:false,error:'Invalid prepayment or overdue obligations'};
 const accrued=Math.round(l.interestNumerator/RATE_DENOM);
 if(s.cash<principal+accrued)return {ok:false,error:'Insufficient cash for principal and accrued interest'};
 capitalizeInterest(s);
 if(accrued){post(s,'interest-payment',-accrued,String(l.id));l.interestDue-=accrued;l.paidInterest+=accrued;}
 post(s,'principal-payment',-principal,String(l.id));l.principal-=principal;l.paidPrincipal+=principal;closeIfSettled(s);metrics(s);
 return {ok:true,principal,interest:accrued,total:principal+accrued};
}
function buy(s,id){
 if(s.won||!UPGRADE[id]||s.owned.includes(id)||arrears(s)||s.cash<amount(UPGRADE[id].price))return false;
 post(s,'upgrade',-amount(UPGRADE[id].price),id);s.owned.push(id);return true;
}
function operatingBill(s,n){assert.ok(validCents(n));s.operatingArrears+=n;s.operatingCharged+=n;}
function dayTick(s,{settlement=null,bill=0}={}){
 if(s.won)throw Error('Campaign ended');
 assert.equal(s.processedDay,s.day);assert.ok(validCents(bill));
 const pastArrears=arrears(s)>0;
 s.day++;
 const l=s.loan;if(l)l.interestNumerator+=l.principal*l.bps;
 if(settlement)settlement(s);
 // Pay existing arrears out of the mission's NET settlement before the new scheduled obligations.
 clearDue(s,{cure:pastArrears});
 if(bill)operatingBill(s,bill);
 let due=false;
 if(s.loan&&s.day===s.loan.nextDue){
  const b=s.loan;due=true;capitalizeInterest(s);b.installments++;
  const unbilled=b.principal-b.principalDue;
  b.principalDue+=b.installments>=b.term?unbilled:Math.min(b.basePrincipal,unbilled);
  b.nextDue+=7;
 }
 clearDue(s);
 if(bill){const timely=s.operatingArrears===0;changeScore(s,timely?8:-30,timely?'Operating bill paid on time':'Operating bill overdue');if(!timely)s.missedBills++;}
 if(due){const timely=!s.loan||!(s.loan.interestDue||s.loan.principalDue);changeScore(s,timely?12:-45,timely?'Loan installment paid on time':'Loan installment overdue');if(!timely)s.missedInstallments++;}
 s.processedDay=s.day;metrics(s);validate(s);
}
function canHire(s){return !s.won&&s.completed===20&&s.cash>=TARGET&&!s.loan&&!s.operatingArrears}
function hire(s){if(!canHire(s))return false;post(s,'detective-fee',-TARGET,'Adrian Cross');s.won=true;return true;}
function validate(s){
 assert.ok(validCents(s.cash)&&validCents(s.operatingArrears));assert.ok(s.score>=300&&s.score<=850);
 const l=s.loan;if(l){for(const k of ['principal','principalDue','interestDue','interestNumerator','paidPrincipal','paidInterest'])assert.ok(validCents(l[k]));assert.ok(l.principalDue<=l.principal);assert.equal(l.principal+l.paidPrincipal,l.original);assert.equal(l.interestDue+l.paidInterest,l.interestCharged);assert.ok(l.nextDue>s.day);}
 return true;
}
function reconcile(s){
 assert.equal(sum(s.ledger.map(r=>r.delta)),s.cash);
 const proceeds=sum(s.ledger.filter(r=>r.type==='loan-proceeds').map(r=>r.delta));
 const paid=sum(s.ledger.filter(r=>r.type==='principal-payment').map(r=>-r.delta));
 assert.equal(proceeds-paid,s.loan?.principal||0);
 assert.equal(s.operatingCharged-sum(s.ledger.filter(r=>r.type==='operating-payment').map(r=>-r.delta)),s.operatingArrears);
 assert.equal(paid,sum([...s.closedLoans,...(s.loan?[s.loan]:[])].map(l=>l.paidPrincipal)));
 assert.equal(sum(s.ledger.filter(r=>r.type==='interest-payment').map(r=>-r.delta)),sum([...s.closedLoans,...(s.loan?[s.loan]:[])].map(l=>l.paidInterest)));
 assert.ok(s.ledger.every((r,i)=>r.id===i+1&&r.cash>=0));return validate(s);
}
// Market algorithm identical to approved Stage 1. Matched against the original reference in tests.
function factor(seed,week,market){
 if(market==='normal')return 1;if(market==='shortage')return 1.15;if(market==='quiet')return .90;
 let x=(seed ^ Math.imul(week,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;const r=x/4294967296;return r<.25?.90:r<.75?1:1.15;
}
const CONTRACTS={2:90,4:140,5:170};
function simulateBank(options={}){
 const {mode='standard',purchases=SCENARIOS.fullUpgrades.purchases,bonus=[],contracts=false,delays={},seed=1,market='normal',loanPolicy='none',loanTerm=4,earlyPay=false,liquidityReserve=0,manualLoans={},finalPayoff=true}=options;
 const s=initial(),m=MODES[mode],missedPurchases=[],borrowRequests=[],balance=[],creditPath=[];
 function advance(n,settle){assert.ok(Number.isInteger(n)&&n>=0);for(let i=0;i<n;i++){
  const next=s.day+1;
  const bill=next%7===0?amount(Math.round(m.fixed+m.market*factor(seed,next/7,market))+sum(s.owned.map(id=>UPGRADE[id].week))):0;
  dayTick(s,{settlement:i===n-1?settle:null,bill});
 }}
 for(let q=1;q<=20;q++){
  if(delays[q])advance(delays[q]);
  if(manualLoans[q]){const r=borrow(s,manualLoans[q].amount,manualLoans[q].weeks);borrowRequests.push({q,...r});}
  for(const id of purchases[q]||[]){
   const price=amount(UPGRADE[id].price);
   if(loanPolicy==='purchase-gap'&&s.cash<price+amount(liquidityReserve)&&!eligibility(s)){
    const gap=Math.max(MIN,Math.ceil(dollars(price+amount(liquidityReserve)-s.cash)/STEP)*STEP);
    const requested=Math.min(gap,maxLoan(s));if(requested>=MIN&&s.cash+amount(requested)>=price){const r=borrow(s,requested,loanTerm);borrowRequests.push({q,...r});}
   }
   if(s.cash<price||arrears(s)||!buy(s,id))missedPurchases.push({q,id,reason:'Unavailable cash or overdue obligations; rental fallback'});
  }
  const f=factor(seed,Math.floor(s.day/7)+1,market),fee=amount(Math.round(FEES[Math.floor((q-1)/4)]*m.mission*f));
  advance(DAYS[q-1],st=>{
   const gross=amount(REWARDS[q-1]);credit(st,'quest-reward',gross,String(q));st.coreEarned+=gross;st.completed=q;
   post(st,'mission-fee',-fee,String(q));
   for(const [id,r] of Object.entries(RENTAL))if(r.quests.includes(q)&&!st.owned.includes(id))post(st,'rental',-amount(r.price),id);
   if(bonus.includes(q))credit(st,'bonus',amount(BONUSES[q-1]),String(q));
   if(contracts&&CONTRACTS[q])credit(st,'side-contract',amount(CONTRACTS[q]),String(q));
  });
  if(earlyPay&&s.loan&&!arrears(s)){
   const r=s.loan.principal+Math.round(s.loan.interestNumerator/RATE_DENOM);
   if(s.cash>=r+amount(liquidityReserve))repay(s,s.loan.principal);
  }
  balance.push(s.cash);creditPath.push(s.score);
 }
 if(finalPayoff&&s.loan&&!arrears(s)){
  const due=s.loan.principal+Math.round(s.loan.interestNumerator/RATE_DENOM);
  if(s.cash>=due)repay(s,s.loan.principal);
 }
 reconcile(s);
 const drawn=sum(s.ledger.filter(x=>x.type==='loan-proceeds').map(x=>x.delta));
 const interestPaid=sum(s.ledger.filter(x=>x.type==='interest-payment').map(x=>-x.delta));
 return {state:s,day:s.day,cash:dollars(s.cash),buffer:dollars(s.cash-TARGET-debt(s)-s.operatingArrears),drawn:dollars(drawn),interestPaid:dollars(interestPaid),principal:dollars(s.loan?.principal||0),debt:dollars(debt(s)),arrears:dollars(arrears(s)),score:s.score,peakArrears:dollars(s.peakArrears),minCash:dollars(s.minCash),missedBills:s.missedBills,missedInstallments:s.missedInstallments,missedPurchases,borrowRequests,canHire:canHire(s),balance,creditPath};
}
function percentile(x,p){return [...x].sort((a,b)=>a-b)[Math.round((x.length-1)*p)]}
function monteCarlo(options,n=1000){
 const runs=Array.from({length:n},(_,i)=>simulateBank({...options,market:'random',seed:i+1}));
 return {runs:n,hire:sum(runs.map(r=>+r.canHire)),borrowed:sum(runs.map(r=>+(r.drawn>0))),missedInstallment:sum(runs.map(r=>+(r.missedInstallments>0))),p10:percentile(runs.map(r=>r.buffer),.10),median:percentile(runs.map(r=>r.buffer),.5),p90:percentile(runs.map(r=>r.buffer),.90),medianInterest:percentile(runs.map(r=>r.interestPaid),.5),worstArrears:Math.max(...runs.map(r=>r.peakArrears))};
}
module.exports={initial,tier,maxLoan,eligibility,quote,borrow,repay,buy,dayTick,credit,clearDue,arrears,debt,canHire,hire,reconcile,validate,simulateBank,monteCarlo,TIERS,TERMS,amount,dollars,changeScore};
