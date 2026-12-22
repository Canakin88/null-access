'use strict';
// NULL//ACCESS 0.7 Stage 1. Pure cash-flow reference model; no live game or Firebase access.
// Signed cash is a financing-gap diagnostic, NOT an allowed negative wallet in the proposed game.
const assert=require('node:assert/strict');
const START=1000, DETECTIVE=40000;
const REWARDS=[800,1000,1200,1400,1600,1800,2000,2400,2600,3200,2500,3000,3500,4000,4500,5000,5500,6500,8000,12000];
const DAYS=REWARDS.map((_,i)=>i<2?4:i<16?3:5);
const BONUSES=REWARDS.map((_,i)=>i<10?190:310);
const FEES=[100,200,350,500,650];
const UPGRADE={suite:{price:2500,week:45},ram:{price:1800,week:25},cpu:{price:3200,week:40},net:{price:4500,week:60}};
const MODES={
  assisted:{fixed:450,market:200,mission:.75},
  standard:{fixed:450,market:400,mission:1},
  expert:{fixed:450,market:600,mission:1.35}
};
const PLANNED={4:['suite'],6:['ram'],13:['cpu'],15:['net']};
// Proposed simulated workstation rental, posted only upon completed quest settlement.
const RENTAL={
 suite:{price:800,quests:[4,11,15,20]},
 ram:{price:220,quests:[6,7,8,9,10,13,14,17,18,19]},
 cpu:{price:750,quests:[13,14,17,18,19]},
 net:{price:1650,quests:[15,16,20]}
};
const REQUIRED={4:['suite']};
const EARLY={3:['ram'],4:['suite'],5:['cpu'],7:['net']};
const HALF=REWARDS.map((_,i)=>i+1).filter(n=>n%2===1);
const ALL=REWARDS.map((_,i)=>i+1);
const CONTRACTS={2:90,4:140,5:170};
const sum=arr=>arr.reduce((a,b)=>a+b,0);
function factor(seed,week,market){
  if(market==='normal')return 1;
  if(market==='shortage')return 1.15;
  if(market==='quiet')return .90;
  // Stable per-seed, per-week market; no rerolls when reloading or changing navigation.
  let x=(seed ^ Math.imul(week,0x9e3779b9))>>>0;
  x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;
  const r=x/4294967296;
  return r<.25?.90:r<.75?1:1.15;
}
function simulate({mode='standard',purchases=PLANNED,bonus=[],contracts=false,delays={},seed=1,market='normal',rental=true}={}){
  assert.ok(MODES[mode]);const m=MODES[mode];
  let cash=START,day=0,minCash=START,owned=new Set(),balance=[];
  const totals={quest:0,bonus:0,contract:0,weekly:0,upkeep:0,mission:0,upgrade:0,rental:0};const ledger=[];
  const post=(type,delta,label)=>{cash+=delta;totals[type]+=Math.abs(delta);minCash=Math.min(minCash,cash);ledger.push({day,type,delta,cash,label})};
  function advance(n,onLastDay){assert.ok(Number.isInteger(n)&&n>=0);for(let i=0;i<n;i++){
    day++;if(i===n-1&&onLastDay)onLastDay();
    if(day%7===0){
      const k=day/7,f=factor(seed,k,market);
      post('weekly',-Math.round(m.fixed+m.market*f),'Operating bill '+k);
      const upkeep=sum([...owned].map(id=>UPGRADE[id].week));
      if(upkeep)post('upkeep',-upkeep,'Upgrade upkeep '+k);
    }
  }}
  for(let i=0;i<20;i++){
    const quest=i+1;if(delays[quest])advance(delays[quest]);
    for(const id of purchases[quest]||[]){assert.ok(UPGRADE[id]&&!owned.has(id));post('upgrade',-UPGRADE[id].price,'Buy '+id);owned.add(id);}
    if(quest===4&&!rental)assert.ok(owned.has('suite'),'Quest 4 requires Forensics Suite');
    const f=factor(seed,Math.floor(day/7)+1,market);
    const fee=Math.round(FEES[Math.floor(i/4)]*m.mission*f);
    advance(DAYS[i],()=>{post('quest',REWARDS[i],'Quest '+quest);
    post('mission',-fee,'Quest settlement costs '+quest);
    if(rental)for(const [id,r] of Object.entries(RENTAL))if(r.quests.includes(quest)&&!owned.has(id))post('rental',-r.price,'Lab rental '+id+' / quest '+quest);
    if(bonus.includes(quest))post('bonus',BONUSES[i],'Bonus '+quest);
    if(contracts&&CONTRACTS[quest])post('contract',CONTRACTS[quest],'Existing side contract');});
    balance.push(cash);
  }
  const recomputed=START+totals.quest+totals.bonus+totals.contract-totals.weekly-totals.upkeep-totals.mission-totals.upgrade-totals.rental;
  assert.equal(cash,recomputed);
  const buffer=cash-DETECTIVE;
  return {day,cash,buffer,minCash,bridge:Math.max(0,-minCash),feasibleWithoutFinance:minCash>=0&&buffer>=0,totals,balance,ledger};
}
const SCENARIOS={
  assisted:{mode:'assisted',purchases:PLANNED,bonus:HALF,contracts:true},
  frugalWithoutRental:{purchases:REQUIRED,rental:false},
  frugal:{purchases:REQUIRED},
  allRental:{purchases:{}},
  balanced:{purchases:PLANNED,bonus:HALF,contracts:true},
  fullUpgrades:{purchases:PLANNED},
  perfect:{purchases:PLANNED,bonus:ALL,contracts:true},
  shortage:{purchases:PLANNED,market:'shortage'},
  stressed:{purchases:EARLY,delays:{4:7,11:7,16:7},market:'shortage'},
  expert:{mode:'expert',purchases:PLANNED},
  expertBonuses:{mode:'expert',purchases:PLANNED,bonus:HALF,contracts:true}
};
function percentile(x,p){return [...x].sort((a,b)=>a-b)[Math.round((x.length-1)*p)]}
function monteCarlo(options,n=1000){
 const runs=Array.from({length:n},(_,i)=>simulate({...options,market:'random',seed:i+1}));
 return {runs:n,p10:percentile(runs.map(r=>r.buffer),.10),median:percentile(runs.map(r=>r.buffer),.5),p90:percentile(runs.map(r=>r.buffer),.90),worst:Math.min(...runs.map(r=>r.buffer)),bridgeWorst:Math.max(...runs.map(r=>r.bridge)),winWithoutFinance:runs.filter(r=>r.feasibleWithoutFinance).length/n};
}
function runTests(){
 assert.equal(sum(REWARDS),72500);assert.equal(sum(DAYS),70);assert.equal(sum(BONUSES),5000);assert.equal(sum(Object.values(UPGRADE).map(x=>x.price)),12000);
 assert.equal(START+sum(REWARDS)-10*850-12000-DETECTIVE,13000);
 const b=simulate(SCENARIOS.balanced), f=simulate(SCENARIOS.fullUpgrades), h=simulate(SCENARIOS.shortage), p=simulate(SCENARIOS.perfect), s=simulate(SCENARIOS.stressed);
 assert.equal(b.day,70);assert.equal(b.totals.weekly,8500);assert.equal(b.totals.mission,7200);assert.equal(b.totals.bonus,2500);assert.equal(b.totals.contract,400);assert.equal(b.totals.upgrade,12000);
 assert.equal(f.buffer+2900,b.buffer);assert.equal(f.totals.rental,0);assert.equal(simulate(SCENARIOS.allRental).totals.rental,14100);assert.equal(p.buffer,b.buffer+2500);
 assert.ok(f.feasibleWithoutFinance);assert.ok(h.feasibleWithoutFinance);assert.ok(s.bridge>0);assert.ok(s.buffer<0);
 assert.deepEqual(simulate({...SCENARIOS.balanced,market:'random',seed:42}),simulate({...SCENARIOS.balanced,market:'random',seed:42}));
 assert.ok(monteCarlo(SCENARIOS.fullUpgrades).winWithoutFinance===1);
 assert.ok(monteCarlo(SCENARIOS.allRental).winWithoutFinance===1);
 assert.ok(monteCarlo(SCENARIOS.expertBonuses).winWithoutFinance===1);
 assert.ok(monteCarlo({...SCENARIOS.expertBonuses,purchases:{}}).winWithoutFinance===1);
 assert.ok(simulate(SCENARIOS.frugal).buffer>0);
 // Check 1,000 seeds for model conservation and reachability in the normal planned schedule.
 for(let seed=1;seed<=1000;seed++){
  const r=simulate({...SCENARIOS.fullUpgrades,market:'random',seed});
  assert.ok(r.cash>=DETECTIVE&&r.minCash>=0);
 }
 console.log('PASS: baseline invariants, cash conservation, bonus/contract totals, stress gap, deterministic markets and reachable planned-purchase and rental routes across sampled markets.');
}
if(require.main===module){
 runTests();
 const compact=Object.entries(SCENARIOS).map(([name,s])=>{const r=simulate(s);return{name,day:r.day,cash:r.cash,buffer:r.buffer,minCash:r.minCash,bridge:r.bridge,weekly:r.totals.weekly,mission:r.totals.mission,upkeep:r.totals.upkeep,upgrade:r.totals.upgrade,bonus:r.totals.bonus,contract:r.totals.contract,rental:r.totals.rental}});
 console.table(compact);
 console.table(['balanced','fullUpgrades','allRental','expert','expertBonuses'].map(name=>({name,...monteCarlo(SCENARIOS[name])})));
 console.log(JSON.stringify({balanced:simulate(SCENARIOS.balanced).balance,fullUpgrades:simulate(SCENARIOS.fullUpgrades).balance,stressed:simulate(SCENARIOS.stressed).balance}));
}
module.exports={simulate,monteCarlo,SCENARIOS,REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL};
