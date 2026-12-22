'use strict';
// Reproduce Stage 2's synthetic campaign and credit-policy analysis.
const b=require('./bank-model.cjs'),{SCENARIOS}=require('./economy-model.cjs');
const plans={
 standard:SCENARIOS.fullUpgrades,
 standardRental:SCENARIOS.allRental,
 balanced:SCENARIOS.balanced,
 standardLoan:{...SCENARIOS.fullUpgrades,manualLoans:{3:{amount:1000,weeks:4}}},
 standardEarly:{...SCENARIOS.fullUpgrades,manualLoans:{3:{amount:1000,weeks:4}},earlyPay:true,liquidityReserve:850},
 expertRentalFallback:SCENARIOS.expert,
 expertFinance:{...SCENARIOS.expert,loanPolicy:'purchase-gap'},
 expertBonus:SCENARIOS.expertBonuses,
 stressed:{...SCENARIOS.stressed,loanPolicy:'purchase-gap',liquidityReserve:500},
 stressedBonus:{...SCENARIOS.stressed,bonus:SCENARIOS.balanced.bonus,contracts:true,loanPolicy:'purchase-gap',liquidityReserve:500},
 expertReserve:{...SCENARIOS.expert,loanPolicy:'purchase-gap',liquidityReserve:300,earlyPay:true}
};
console.log('DETERMINISTIC CAMPAIGN COMPARISON (normal prices unless scenario specifies shortage; no emergency income)');
console.table(Object.entries(plans).map(([name,p])=>{const r=b.simulateBank(p);return {name,day:r.day,cash:r.cash,buffer:r.buffer,loan:r.drawn,interest:r.interestPaid,score:r.score,minCash:r.minCash,peakArrears:r.peakArrears,late:r.missedInstallments,rentFallback:r.missedPurchases.length,hire:r.canHire}}));
console.log('1,000 seeded market sequences per fixed strategy; modeled outcomes, not human win rates');
console.table(['standard','standardRental','expertRentalFallback','expertFinance','expertBonus','expertReserve'].map(name=>({name,...b.monteCarlo(plans[name])})));
const s=b.initial();s.completed=2;s.coreEarned=180000;s.day=8;s.processedDay=8;s.score=608;
console.log('Example $1,000 Fair credit quote after Quest 2 (game day 8)');
for(const weeks of [2,4,6]){
 const q=b.quote(s,1000,weeks);
 console.log('Term:',weeks,'weeks; total interest:',b.dollars(q.totalInterest),'total repayment:',b.dollars(q.principal+q.totalInterest));
 console.table(q.schedule.map(x=>({day:x.day,principal:b.dollars(x.principal),interest:b.dollars(x.interest),payment:b.dollars(x.payment),balance:b.dollars(x.balance)})));
}
