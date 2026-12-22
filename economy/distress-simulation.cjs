'use strict';
// Deterministic reference scenarios & market sensitivity; no actual player data.
const d=require('./distress-model.cjs'),b=require('./bank-model.cjs'),{SCENARIOS}=require('./economy-model.cjs');
const allRecovery={recover:true,restructurePolicy:true,finalRecovery:true};
const bridge={...SCENARIOS.expert,manualLoans:{3:{amount:1000,weeks:4}},purchases:{3:['suite'],6:['ram'],13:['cpu'],15:['net']},delays:{4:28}};
const shortfall={...SCENARIOS.stressed,loanPolicy:'purchase-gap',liquidityReserve:500};
const longDelay={...bridge,delays:{4:35}};
const plans={
 standard:SCENARIOS.fullUpgrades,standardRental:SCENARIOS.allRental,
 expert:SCENARIOS.expert,expertRecovery:{...SCENARIOS.expert,...allRecovery},
 expertFinance:{...SCENARIOS.expert,loanPolicy:'purchase-gap'},expertFinanceRecovery:{...SCENARIOS.expert,loanPolicy:'purchase-gap',...allRecovery},
 stress:shortfall,stressRecovery:{...shortfall,...allRecovery},
 bridge,bridgeRecovery:{...bridge,...allRecovery},
 severe:longDelay,severeRecovery:{...longDelay,...allRecovery}
};
function compact(o){const {state,...r}=d.simulate(o);return r;}
console.log('DETERMINISTIC CAMPAIGN COMPARISONS (normal market unless specified; deliberate virtual stress delays are test fixtures)');
console.table(Object.entries(plans).map(([name,o])=>{const r=compact(o);return {name,day:r.day,quests:r.completed,cash:r.cash,buffer:r.buffer,arrears:r.arrears,score:r.score,streak:r.maxStreak,emergency:r.emergencies,final:r.finalContracts,restructured:r.restructured,interest:r.interest,bankrupt:r.status==='bankrupt',hire:r.canHire};}));
console.log('A negative buffer before Q20 is NOT a comparable endgame shortfall. No real-time idle delay charges.');
function stats(o,n=1000){
 const a=Array.from({length:n},(_,i)=>compact({...o,market:'random',seed:i+1}));
 const finished=a.filter(r=>r.completed===20),scores=finished.map(r=>r.buffer).sort((a,b)=>a-b);
 return {runs:n,hire:a.filter(r=>r.canHire).length,bankrupt:a.filter(r=>r.status==='bankrupt').length,finished:finished.length,emergency:a.filter(r=>r.emergencies).length,restructured:a.filter(r=>r.restructured).length,post:a.filter(r=>r.finalContracts).length,medianFinalBuffer:scores.length?scores[Math.floor((scores.length-1)*.5)]:null};
}
console.log('1,000 seeded market sequences per fixed strategy; not player win probabilities');
console.table(['standard','standardRental','expert','expertRecovery','expertFinance','expertFinanceRecovery','bridge','bridgeRecovery','severe','severeRecovery'].map(name=>({name,...stats(plans[name])})));
const s=d.simulate(bridge).state;console.log('Chapter checkpoint retry example:',{before:{day:s.run.economy.day,completed:s.run.economy.completed,status:s.run.status},available:s.checkpoints.map(x=>x.chapter)});
console.log('Confirmed restart:',d.restart(s,undefined,{confirm:true}),{cash:b.dollars(s.run.economy.cash),credit:s.run.economy.score,arrears:b.dollars(b.arrears(s.run.economy)),restarts:s.restarts});
const e=d.initial();for(let i=0;i<28;i++)d.tick(e);
console.log('Unpaid obligations example, no quest activity (synthetic time stress):',e.run.events.filter(x=>x.type==='weekly-close').map(x=>({day:x.day,arrears:b.dollars(x.arrears),streak:x.streak,cash:b.dollars(x.cash)})));
