
window.addEventListener("error",function(){var el=document.getElementById("bootWarning");if(el&&!el.hidden)el.textContent="Game initialization failed. Try opening in a full browser or reloading. Your saved data has not been intentionally erased.";});
(()=>{'use strict';
const missions=[
{level:1,name:'First Contact',title:'Map your workspace',desc:'Learn the terminal basics and locate the welcome note.',pay:100,bonus:50,bonusTitle:'Find the hidden note',hint:['Start by checking where you are.','List the directory, then read welcome.txt.'],bonusHint:'Look for a file that does not appear in the basic listing.',steps:[{id:'pwd',label:'Confirm your current directory',test:s=>s.pwd},{id:'ls',label:'List workspace files',test:s=>s.ls},{id:'read',label:'Read welcome.txt',test:s=>s.readWelcome}],bonusTest:s=>s.readSecret},
{level:2,name:'Log Detective',title:'Investigate the access logs',desc:'Read the access log, filter failed entries, then submit the account with repeated failures.',brief:'First read /var/log/access.log. Then run grep failed /var/log/access.log to show failed login rows. Compare the usernames and submit only the one that appears repeatedly.',pay:180,bonus:80,bonusTitle:'Recover the archived clue',hint:['Read access.log before searching it.','Try grep with a username or the word failed.'],bonusHint:'The archive is in /var/archives; inspect files there.',steps:[{id:'log',label:'Read access.log',test:s=>s.readLog},{id:'grep',label:'Filter repeated failed logins: grep failed /var/log/access.log',test:s=>s.foundSuspicious},{id:'answer',label:'Submit the repeated account name: submit ACCOUNT',test:s=>s.answerLog}],bonusTest:s=>s.readArchive},
{level:3,name:'Host Recon',title:'Inspect the training host',desc:'Discover the host services, connect to the mock node and retrieve its banner.',pay:280,bonus:120,bonusTitle:'Check the forgotten backup',hint:['Scan the host named training-node.','Only connect after you have scanned it.'],bonusHint:'Look around /opt/backup for a stray configuration file.',steps:[{id:'scan',label:'Scan training-node',test:s=>s.scanned},{id:'connect',label:'Connect to training-node',test:s=>s.connected},{id:'banner',label:'Read /etc/banner.txt',test:s=>s.readBanner}],bonusTest:s=>s.readBackup},
{level:4,name:'Config Leak',title:'Trace a leaked API key',desc:'Analyze a mock configuration and submit the key label (not a real secret).',pay:420,bonus:180,bonusTitle:'Audit the debug artifact',hint:['Use analyze app.conf to extract its clues.','The task asks for the key label, not a real credential.'],bonusHint:'A debug file was left under /tmp; read it and identify its marker.',steps:[{id:'config',label:'Analyze app.conf',test:s=>s.analyzedConfig},{id:'grepkey',label:'Find the key label',test:s=>s.foundKey},{id:'submit',label:'Submit label: ORBIT-7',test:s=>s.submittedKey}],bonusTest:s=>s.readDebug},
{level:5,name:'Incident Response',title:'Close the incident safely',desc:'Review the incident bundle, isolate the mock host, and submit the incident code.',brief:'A training endpoint has triggered an alert. Read the incident record, isolate only the named simulated host, then close the case using the incident identifier. Do not skip the evidence review.',pay:650,bonus:300,bonusTitle:'Write the final audit note',hint:['Read incident.txt and inspect the host state.','Use isolate node-04, then submit IR-204.','Exact sequence: cat incident.txt → isolate node-04 → submit IR-204.'],bonusHint:'The audit template is in /reports. Find and read it.',steps:[{id:'incident',label:'Read incident.txt',test:s=>s.readIncident},{id:'isolate',label:'Isolate node-04',test:s=>s.isolated},{id:'resolve',label:'Submit incident code: IR-204',test:s=>s.resolved}],bonusTest:s=>s.readAudit},
{level:6,name:'Database Dossier',title:'Query the user database',desc:'Use SQL against a fictional database to find failed logins and identify a locked account.',brief:'The range team exported a small users table after repeated failed logins. Query the database, filter for failed status, and identify the account marked locked. SQL keywords are case-insensitive; use the sql prefix to run a sandbox query.',pay:800,bonus:350,bonusTitle:'Find all analyst accounts',hint:['Start with sql SELECT * FROM users to inspect the table.','Filter with WHERE status = failed.','Try: sql SELECT username, status FROM users WHERE status = failed. Bonus: query WHERE role = analyst.'],bonusHint:'Use SQL to filter users where role = analyst.',steps:[{id:'dball',label:'Inspect the users table with SELECT',test:s=>s.sqlUsers},{id:'dbfailed',label:'Filter rows where status is failed',test:s=>s.sqlFailed},{id:'dblock',label:'Identify the locked account',test:s=>s.sqlLocked}],bonusTest:s=>s.sqlAnalysts},
{level:7,name:'Python Log Lab',title:'Automate a log summary',desc:'Run a training Python script to count failed events and extract the noisiest account.',brief:'A manual log review is too slow. Read and run the supplied Python source in Code Studio or the terminal. Read its output carefully, then run the detail report for the account with the most failed attempts.',pay:950,bonus:400,bonusTitle:'Generate the timeline report',hint:['Run python summarize_logs.py to count failed events.','Then run python top_account.py to identify the account.','Exact commands: python summarize_logs.py, then python top_account.py. Bonus: python timeline.py.'],bonusHint:'Run python timeline.py to see events ordered by timestamp.',steps:[{id:'pycount',label:'Count failed events with summarize_logs.py',test:s=>s.pySummary},{id:'pytop',label:'Identify the top account with top_account.py',test:s=>s.pyTop}],bonusTest:s=>s.pyTimeline},
{level:8,name:'Fraud Analytics',title:'Find suspicious transactions',desc:'Query the transactions table to isolate high-value flagged payments.',brief:'The simulated finance team wants a quick audit of flagged transfers. Use SQL filters rather than scanning every row manually. The dataset is synthetic and contains no real personal or financial information.',pay:1200,bonus:500,bonusTitle:'Compare flagged transactions by region',hint:['Inspect with sql SELECT * FROM transactions.','Filter with WHERE flagged = yes.','Try: sql SELECT id, amount, region FROM transactions WHERE flagged = yes AND amount > 1000. Bonus: filter region = north.'],bonusHint:'Try WHERE flagged = yes AND region = north.',steps:[{id:'txall',label:'Inspect the transactions table',test:s=>s.sqlTransactions},{id:'txflag',label:'Find flagged payments above 1,000',test:s=>s.sqlFlaggedHigh}],bonusTest:s=>s.sqlNorth},
{level:9,name:'Python Risk Model',title:'Score the event stream',desc:'Use Python scripts to calculate a simple risk score and explain its drivers.',brief:'The cyber-range team uses a deliberately simple scoring model: failed logins add 2 points each, and a privileged account adds 3 more. Run the risk script and then inspect the explanation output. This is a teaching model, not a real security product.',pay:1450,bonus:600,bonusTitle:'Export the risk breakdown',hint:['Run python risk_score.py to calculate the training score.','Run python explain_risk.py to show the scoring components.','Exact commands: python risk_score.py, then python explain_risk.py. Bonus: python export_risk.py.'],bonusHint:'Run python export_risk.py to generate a simulated CSV preview.',steps:[{id:'risk',label:'Calculate the risk score',test:s=>s.pyRisk},{id:'explain',label:'Inspect the score explanation',test:s=>s.pyExplain}],bonusTest:s=>s.pyExport},
{level:10,name:'The Glass Archive',title:'Complete the analyst capstone',desc:'Combine SQL evidence and Python analysis to produce a final case summary.',brief:'Final operation: investigate the training incident by finding the suspicious account in SQL, running the correlation script, and generating a final case summary. Complete both evidence steps before submitting the case code.',pay:2200,bonus:1000,bonusTitle:'Produce the executive summary',hint:['Use SQL to find the locked account in users.','Run python correlate_case.py to correlate the evidence.','Sequence: sql SELECT username, status FROM users WHERE account_state = locked; then python correlate_case.py. Submit CASE-10 after both.'],bonusHint:'Run python executive_summary.py after the main case is closed.',steps:[{id:'capdb',label:'Query the locked account using SQL',test:s=>s.capSql},{id:'capcorrelate',label:'Correlate evidence with Python',test:s=>s.capPython},{id:'capclose',label:'Submit CASE-10',test:s=>s.capClosed}],bonusTest:s=>s.pyExecutive}
];
const extra=[["Digital Footprints", 2500, "Obsidian", "Identify the project named in the archive.", null], ["Silent Witness", 3000, "NIGHTSHIFT", "Identify the witness shift.", null], ["Broken Ledger", 3500, "4200", "Calculate the total of flagged payments.", "sql"], ["Ghost in the Machine", 4000, "admin", "Identify the account with most failed logins.", "python"], ["The Hidden Archive", 4500, "EMBER", "Identify the facility in the archive index.", null], ["Blackout Protocol", 5000, "RELAY-4", "Identify the failed relay.", null], ["Corporate Shadows", 5500, "north", "Find the region with the largest flagged payment.", "sql"], ["Operation Cipher", 6500, "GHOST", "Decode the supplied base64 message.", "python"], ["The Insider", 8000, "5", "Count failed events in the evidence dataset.", "python"], ["The Last Transmission", 12000, "CROSS", "Recover the detective contact from the final transcript.", null]];
const rewards=[800,1000,1200,1400,1600,1800,2000,2400,2600,3200];missions.forEach((m,i)=>{m.pay=rewards[i];m.bonus=190;});
extra.forEach(([name,pay,answer,clue,lang],i)=>{const level=i+11;const path='/home/rookie/case'+level+'.txt';const steps=[{label:'Read '+path,test:s=>s.caseRead},{label:lang?'Run a correct '+lang+' solution in Developer Studio':'Search the case file for the evidence marker',test:s=>s.caseProof},{label:'Submit the recovered evidence with submit CODE',test:s=>s.caseClosed}];missions.push({level,name,title:name,desc:clue,brief:'Authorized fictional investigation. Read the case file, '+(lang?'open Developer Studio and solve the coding task':'search the evidence using grep')+', then submit the recovered marker.',pay,bonus:310,bonusTitle:'Inspect the supplementary note',bonusHint:'Read /home/rookie/bonus'+level+'.txt before submitting.',hint:['cat '+path,lang?'Open Developer Studio; read the exercise and run your code.':'grep '+answer+' '+path,'submit '+answer],steps,bonusTest:s=>s.caseBonus,answer,lang,path,clue});});
const contracts=[
{id:'c1',name:'Archive Recovery',desc:'Recover an archived training marker from an old operations folder.',pay:90,objective:'Read /var/archives/old-note.txt',test:s=>s.readArchive,clue:'Try cd /var/archives, then ls and cat old-note.txt.',requires:1},
{id:'c2',name:'Configuration Audit',desc:'Inspect the demo application configuration and locate its service name.',pay:140,objective:'Read app.conf and locate demo-api',test:s=>s.readAppConfig && s.foundService,clue:'Use cat app.conf, then grep demo-api app.conf.',requires:2},
{id:'c3',name:'Debug Trace',desc:'Recover the trace marker left in a temporary debug file.',pay:170,objective:'Read /tmp/debug.txt',test:s=>s.readDebug,clue:'The file is under /tmp. Use cd /tmp, ls, then cat debug.txt.',requires:3}
];
const upgrades=[{id:'ram',name:'Memory Expansion',desc:'Unlocks faster analysis and advanced log parsing.',price:1800,tier:2,kind:'hardware'},{id:'cpu',name:'Multi-core Processor',desc:'Required to process advanced forensic bundles.',price:3200,tier:3,kind:'hardware'},{id:'suite',name:'Forensics Suite',desc:'Adds analyze and deeper file-inspection tools.',price:2500,tier:2,kind:'software'},{id:'net',name:'Network Toolkit',desc:'Improves simulated host reconnaissance.',price:4500,tier:3,kind:'software'}];
const FinanceModels=(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg||'Financial invariant failed')};
 const assert={ok:check,equal:(a,b,msg)=>check(a===b,msg),deepEqual:(a,b,msg)=>check(JSON.stringify(a)===JSON.stringify(b),msg)};
 const mods={};
 const req=id=>id==='node:assert/strict'?assert:mods[id];
{const module={exports:{}};(function(require,module){
'use strict';
// NULL//ACCESS 0.7 Stage 1. Pure cash-flow reference model; no live game or Firebase access.
// Signed cash is a financing-gap diagnostic, NOT an allowed negative wallet in the proposed game.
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
// Proposed simulated workstation rental, posted only upon completed quest settlement.
const RENTAL={
 suite:{price:800,quests:[4,11,15,20]},
 ram:{price:220,quests:[6,7,8,9,10,13,14,17,18,19]},
 cpu:{price:750,quests:[13,14,17,18,19]},
 net:{price:1650,quests:[15,16,20]}
};
module.exports={REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL};

})(req,module);mods['./economy-model.cjs']=module.exports;}
{const module={exports:{}};(function(require,module){
'use strict';
// Build 0.7 Stage 2: fictional fixed-term lending reference model.
// Pure integer-cent state transitions. No bank, network, player account or Firebase access.
const assert=require('node:assert/strict');
const {REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL}=require('./economy-model.cjs');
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
module.exports={initial,tier,maxLoan,eligibility,quote,borrow,repay,buy,dayTick,credit,clearDue,arrears,debt,canHire,hire,reconcile,validate,TIERS,TERMS,amount,dollars,changeScore};

})(req,module);mods['./bank-model.cjs']=module.exports;}
{const module={exports:{}};(function(require,module){
'use strict';
// Build 0.7 Stage 3 — reference model; no real currency, accounts, browser or Firebase.
// All wallet values are integer cents. Stage 1 and 2 modules are used unchanged.
const assert=require('node:assert/strict');
const b=require('./bank-model.cjs');
const {REWARDS,DAYS,BONUSES,UPGRADE,MODES,FEES,RENTAL}=require('./economy-model.cjs');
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
module.exports={initial,tick,advance,quest,previewQuest,borrow,buy,repay,hire,quoteRestructure,restructure,contractEligibility,contract,previewContract,available,checkpoint,restart,validate,restore,CONTRACTS,weeklyBill,status};

})(req,module);mods['./distress-model.cjs']=module.exports;}
return {economy:mods['./economy-model.cjs'],bank:mods['./bank-model.cjs'],distress:mods['./distress-model.cjs']};})();
// Stage 4B adapter. The browser bundle includes the approved Stage 1–3 reference models.
// The financially authoritative timeline is save.finance.run.economy (integer cents).
// Legacy cash/day/ownership fields are mirrors for the original game UI.
const F=FinanceModels, B=F.bank, D=F.distress, E=F.economy, FC=B.amount, FD=B.dollars;
const fClone=x=>JSON.parse(JSON.stringify(x));
const fSum=a=>a.reduce((x,y)=>x+y,0);
const p7Currency=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fMoney=c=>'$'+p7Currency.format(FD(c));
const fOwnedNames={suite:'Forensics Suite',ram:'Memory Expansion',cpu:'Multi-core Processor',net:'Network Toolkit'};
const fSeed=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]}catch{return Math.floor(Math.random()*4294967296)}};
function fMarket(seed,week,market){
 if(market==='normal')return 1;if(market==='quiet')return .9;if(market==='shortage')return 1.15;
 let x=(seed^Math.imul(week,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;const r=x/4294967296;return r<.25?.9:r<.75?1:1.15;
}
function fStage(s=save){return s.finance.run}
function fCash(s=save){return fStage(s).economy}
function fActive(s=save){return !['bankrupt','won'].includes(fStage(s).status)}
function fSync(s=save){const e=fCash(s);s.cash=FD(e.cash);s.day=e.day;s.upgrades=[...e.owned];s.won=e.won}
function fEvent(r,type,detail={}){r.events.push({id:r.events.length+1,day:r.economy.day,type,...detail})}
function fRefresh(st){const r=st.run,old=r.status;if(!B.arrears(r.economy))r.streak=0;r.status=D.status(st);if(old!==r.status)fEvent(r,'status',{from:old,to:r.status,streak:r.streak,arrears:B.arrears(r.economy)})}
function fBaseShape(s){return Object.fromEntries(Object.entries(s).filter(([k])=>!['finance','finSnapshots','finQuote'].includes(k)))}
function fCheckNumber(n,min=0,max=1e12){return Number.isSafeInteger(n)&&n>=min&&n<=max}
function fValidate(st){
 if(!st||st.version!==1||!st.run||!st.run.economy||!Array.isArray(st.checkpoints)||!Array.isArray(st.attempts)||!Array.isArray(st.run.events))throw Error('Damaged economy checkpoint');
 const r=st.run,e=r.economy;
 if(!Object.hasOwn(E.MODES,r.mode)||!fCheckNumber(r.seed,0,4294967295)||!['random','normal','quiet','shortage'].includes(r.market)||!fCheckNumber(r.streak,0,3)||r.status!==D.status(st)||!fCheckNumber(e.day,0,10000)||!fCheckNumber(e.completed,0,20)||e.processedDay!==e.day||!Array.isArray(e.owned)||e.owned.some(x=>!Object.hasOwn(E.UPGRADE,x))||new Set(e.owned).size!==e.owned.length||!Array.isArray(r.used)||new Set(r.used).size!==r.used.length||r.used.some(x=>!Object.hasOwn(D.CONTRACTS,x))||!fCheckNumber(st.restarts,0,10000)||st.restarts!==st.attempts.length||r.streak>0&&!B.arrears(e))throw Error('Invalid economy values');
 if(!Array.isArray(e.ledger)||e.ledger.length>2000||!Array.isArray(e.scoreLog)||!Array.isArray(e.closedLoans)||st.checkpoints.length<1||st.checkpoints.length>5||r.events.length>2000)throw Error('Invalid financial history');
 B.reconcile(e);
 let balance=0;for(const row of e.ledger){balance+=row.delta;if(!fCheckNumber(row.cash)||row.cash!==balance||!fCheckNumber(row.day,0,e.day)||typeof row.type!=='string')throw Error('Invalid cash ledger')}
 if(e.coreEarned!==FC(fSum(E.REWARDS.slice(0,e.completed))))throw Error('Invalid completed reward total');
 const initialCount=st.legacyCompleted||0;
 if(!fCheckNumber(initialCount,0,e.completed))throw Error('Invalid migration count');
 const rewardRows=e.ledger.filter(x=>x.type==='quest-reward');
 if(rewardRows.length!==e.completed-initialCount||rewardRows.some((x,i)=>x.ref!==String(initialCount+i+1)||x.delta!==FC(E.REWARDS[initialCount+i])))throw Error('Duplicate or missing quest settlement');
 for(const id of Object.keys(D.CONTRACTS)){const rows=e.ledger.filter(x=>x.ref===id&&x.type==='recovery-reward'),fees=e.ledger.filter(x=>x.ref===id&&x.type==='recovery-fee');if(rows.length!==+r.used.includes(id)||fees.length!==+r.used.includes(id)||rows.some(x=>x.delta!==FC(D.CONTRACTS[id].gross))||fees.some(x=>x.delta!==-FC(D.CONTRACTS[id].cost)))throw Error('Invalid recovery ledger')}
 let prev=0;for(const cp of st.checkpoints){if(!fCheckNumber(cp.chapter,1,5)||cp.chapter<=prev||cp.run?.seed!==r.seed||cp.run?.mode!==r.mode||cp.run?.market!==r.market||cp.run?.economy?.completed>e.completed||cp.run?.economy?.day>e.day)throw Error('Invalid chapter checkpoint');prev=cp.chapter;B.reconcile(cp.run.economy);if(JSON.stringify(cp.run.economy.ledger)!==JSON.stringify(e.ledger.slice(0,cp.run.economy.ledger.length)))throw Error('Checkpoint timeline mismatch')}
 if(!st.migrated)D.validate(st);
 return true;
}
function fAttach(base,raw,live=false){
 if(raw?.finance){
  const st=live?raw.finance:fClone(raw.finance);if(!live)fValidate(st);
  if(st.run.economy.completed!==base.completed.length||base.completed.some((n,i)=>n!==i+1))throw Error('Campaign and financial progress differ');
  base.finance=st;base.finSnapshots=Array.isArray(raw.finSnapshots)?(live?raw.finSnapshots:fClone(raw.finSnapshots)):[];
  if(base.finSnapshots.length>5||base.finSnapshots.some(x=>!st.checkpoints.some(cp=>cp.chapter===x.chapter)||!x.game||!Array.isArray(x.game.completed)||x.game.completed.length!==st.checkpoints.find(cp=>cp.chapter===x.chapter).run.economy.completed))throw Error('Invalid campaign checkpoints');
  base.finQuote=raw.finQuote&&fCheckNumber(raw.finQuote.quest,1,20)&&fCheckNumber(raw.finQuote.fee,0,300000)&&fCheckNumber(raw.finQuote.week,1,1500)?{quest:raw.finQuote.quest,fee:raw.finQuote.fee,week:raw.finQuote.week,rentalAccepted:raw.finQuote.rentalAccepted===true}:null;
  fSync(base);return base;
 }
 // Copy only the legacy timeline, not its storage key. No fees or interest are backdated.
 const st=D.initial({seed:fSeed(),market:'random'}),r=st.run,e=r.economy;
 const contiguous=base.completed.every((n,i)=>n===i+1);
 if(!contiguous)throw Error('Legacy quest order is invalid');
 if(raw&& (base.day||base.completed.length||base.cash!==1000||base.upgrades.length||base.bonuses.length||base.ledger.length||base.history.length||Object.keys(base.states).length)){
  st.migrated=true;st.legacyCompleted=base.completed.length;
  e.day=e.processedDay=Math.floor(base.day);e.completed=base.completed.length;e.coreEarned=FC(fSum(E.REWARDS.slice(0,e.completed)));
  e.cash=Math.max(0,FC(base.cash));e.operatingArrears=e.operatingCharged=Math.max(0,-FC(base.cash));e.owned=[...base.upgrades];e.won=base.won;e.minCash=e.cash;e.peakArrears=e.operatingArrears;
  e.ledger=[{id:1,day:e.day,type:'legacy-opening',delta:e.cash,cash:e.cash,ref:'Copied prior campaign balance'}];
  r.status=D.status(st);
  st.checkpoints=[{chapter:Math.min(5,Math.floor(e.completed/4)+1),run:fClone(r)}];
 }
 base.finance=st;base.finSnapshots=[];base.finQuote=null;fSync(base);return base;
}
function fQuote(s=save){
 const q=s.level,r=fStage(s),e=r.economy;
 if(e.completed===20)return null;
 if(!s.finQuote||s.finQuote.quest!==q){const week=Math.floor(e.day/7)+1;s.finQuote={quest:q,week,fee:FC(Math.round(E.FEES[Math.floor((q-1)/4)]*E.MODES[r.mode].mission*fMarket(r.seed,week,r.market))),rentalAccepted:false}}
 return s.finQuote;
}
function fRentals(q,s=save){return Object.entries(E.RENTAL).filter(([id,v])=>v.quests.includes(q)&&!fCash(s).owned.includes(id)).map(([id,v])=>({id,name:fOwnedNames[id],cost:FC(v.price)}))}
function fQuoteSummary(q=save.level){if(q!==save.level||save.completed.includes(q))return null;const p=fQuote(),r=fRentals(q);if(!p)return null;return {p,r,fee:p.fee,rental:fSum(r.map(x=>x.cost)),net:FC(E.REWARDS[q-1])-p.fee-fSum(r.map(x=>x.cost))}}
function fAcceptRental(){const q=fQuoteSummary();if(!q||!q.r.length||!fActive())return false;if(!q.p.rentalAccepted&&!confirm('Rent '+q.r.map(x=>x.name).join(', ')+' for '+fMoney(q.rental)+'? Charged only if this mission completes, from its reward.'))return false;q.p.rentalAccepted=true;persist();return true}
function fDebit(e,type,n,ref){if(!fCheckNumber(n)||e.cash<n)throw Error('Invalid settlement');e.cash-=n;e.minCash=Math.min(e.minCash,e.cash);e.ledger.push({id:e.ledger.length+1,day:e.day,type,delta:-n,cash:e.cash,ref})}
function fCredit(st,type,cents,ref){const e=st.run.economy;B.credit(e,type,cents,ref);B.clearDue(e,{cure:true});fRefresh(st)}
function fCapture(){
 const st=save.finance,cp=st.checkpoints.at(-1);
 if(save.finSnapshots.some(x=>x.chapter===cp.chapter)||cp.run.economy.completed!==save.completed.length||cp.run.economy.day!==save.day)return;
 const game=fClone(p8CompactGame(fBaseShape(save)));
 // Store only the data needed to rewind the game timeline. The financial checkpoint is separate.
 save.finSnapshots.push({chapter:cp.chapter,game,studio:typeof studioFiles!=='undefined'?fClone({...studioFiles,[studioLang]:$('stCode').value}):null});
}
function fApply(next){fValidate(next);save.finance=next;fSync(save)}
function fAnnounceChange(before){const after=fStage().status;if(after!==before){toast('FINANCIAL STATUS',after.toUpperCase()+' · overdue '+fMoney(B.arrears(fCash())),after==='current'?'mission':'bonus');line('FINANCE // '+after.toUpperCase()+' · '+fMoney(B.arrears(fCash()))+' overdue',after==='current'?'info':'warn');if(after==='bankrupt')setView('campaign')}}
function fQuestTransition(st,q,quote,bonus){
 return D.advance(st,E.DAYS[q-1],e=>{
  const gross=FC(E.REWARDS[q-1]);B.credit(e,'quest-reward',gross,String(q));e.coreEarned+=gross;e.completed=q;
  fDebit(e,'mission-fee',quote.fee,String(q));
  for(const [id,r] of Object.entries(E.RENTAL))if(r.quests.includes(q)&&!e.owned.includes(id))fDebit(e,'rental',FC(r.price),id);
  if(bonus)B.credit(e,'bonus',FC(E.BONUSES[q-1]),String(q));
 });
}
function fFinish(){
 if(!fActive())return;
 const m=active(),flags=state(),before=fStage().status,earnedBonus=m.bonusTest(flags)&&!save.bonuses.includes(m.level);
 if(taskDone(m)&&!save.completed.includes(m.level)&&m.level===fCash().completed+1){
  const info=fQuoteSummary(m.level);if(!info)return;
  if(info.r.length&&!info.p.rentalAccepted&&!fAcceptRental()){line('Settlement paused. Accept the rental in Finance or purchase the missing tools; your objectives are retained.','warn');render();return}
  const cashBefore=fCash().cash,ledgerBefore=fCash().ledger.length;
  const next=fClone(save.finance),result=fQuestTransition(next,m.level,info.p,earnedBonus);
  // A mission can be interrupted before its reward by a third unpaid closing.
  if(result.bankrupt&&!result.completed&&!confirm('Forecast: bankruptcy occurs before this mission pays. Proceed anyway? Choose Cancel to seek recovery.')){render();return}
  if(result.completed){
   D.checkpoint(next);fApply(next);save.completed.push(m.level);save.rep+=m.pay;save.history.push({level:m.level,amount:m.pay});
   if(earnedBonus){save.bonuses.push(m.level);save.rep+=Math.floor(m.bonus/2);save.history.push({level:m.level,amount:m.bonus})}
   save.level=Math.min(20,m.level+1);save.finQuote=null;
   line('MISSION COMPLETE: '+m.title+' · gross '+fMoney(FC(m.pay))+' · mission fees and rental '+fMoney(info.fee+info.rental)+' · contract net '+fMoney(info.net),'info');
   const rows=fCash().ledger.slice(ledgerBefore),movement=fCash().cash-cashBefore;
   const signed=n=>(n<0?'−':'+')+fMoney(Math.abs(n)),other=rows.filter(x=>!['quest-reward','mission-fee','rental','bonus'].includes(x.type));
   for(const row of other)line('SETTLEMENT · Day '+row.day+' · '+row.type.replaceAll('-',' ')+' '+signed(row.delta),row.delta<0?'warn':'info');
   const summary='Wallet '+fMoney(cashBefore)+' → '+fMoney(fCash().cash)+' ('+signed(movement)+')'+(other.length?' · includes '+other.map(x=>x.type.replaceAll('-',' ')+' '+signed(x.delta)).join(', '):'');
   line(summary,movement<0?'warn':'info');toast('MISSION COMPLETE',m.title+' · '+summary,'settlement');
   if(earnedBonus)toast('BONUS OBJECTIVE COMPLETE',m.bonusTitle+' · +$'+m.bonus,'bonus');
   fCapture();if(m.level<20){if(m.level%4===0)showStory(m.level/4+1);announceMission()}else line('All core operations complete. Review the detective fund and outstanding obligations.','warn');
  }else{fApply(next);line('Mission interrupted before settlement. No reward was earned.','warn')}
 }else if(earnedBonus){
  const next=fClone(save.finance);fCredit(next,'bonus',FC(m.bonus),String(m.level));fApply(next);save.bonuses.push(m.level);save.rep+=Math.floor(m.bonus/2);save.history.push({level:m.level,amount:m.bonus});toast('BONUS OBJECTIVE COMPLETE',m.bonusTitle+' · +$'+m.bonus,'bonus');line('BONUS COMPLETE: '+m.bonusTitle+' +$'+m.bonus,'warn');
 }
 fAnnounceChange(before);render();
}
function fBuy(id){
 if(!fActive()||!Object.hasOwn(E.UPGRADE,id))return false;
 const st=fClone(save.finance);if(!D.buy(st,id)){line('Purchase unavailable: insufficient funds, already owned, or overdue obligations.','warn');return false}
 fApply(st);line('PURCHASE CONFIRMED: '+fOwnedNames[id]+' · '+fMoney(FC(E.UPGRADE[id].price)),'info');render();return true;
}
function fClaim(id){
 const c=contracts.find(x=>x.id===id);if(!fActive()||!c||save.contractsPaid.includes(id)||save.level<c.requires||![1,2,3,4,5].some(n=>c.test(save.states[n]||{})))return false;
 const before=fStage().status,st=fClone(save.finance);fCredit(st,'side-contract',FC(c.pay),id);fApply(st);save.contractsPaid.push(id);save.rep+=Math.floor(c.pay/2);save.history.push({level:'contract:'+id,amount:c.pay});line('CONTRACT PAID: '+c.name+' +$'+c.pay,'info');fAnnounceChange(before);render();return true;
}
function fBorrow(amount,weeks){
 if(!fActive())return {ok:false,error:'Campaign locked'};
 const st=fClone(save.finance),q=D.borrow(st,amount,weeks);if(q.ok){fApply(st);render()}return q;
}
function fRepay(cents){
 if(!fActive())return {ok:false,error:'Campaign locked'};
 const st=fClone(save.finance),q=D.repay(st,cents);if(q.ok){fApply(st);render()}return q;
}
function fRestructure(){
 const before=fStage().status,st=fClone(save.finance),q=D.restructure(st);if(q.ok){fApply(st);fAnnounceChange(before);render()}return q;
}
function fWait(days,confirmed=false){
 if(!confirmed||!fActive()||days!==7)return false;
 const before=fStage().status,st=fClone(save.finance);D.advance(st,days);fApply(st);fAnnounceChange(before);render();return true;
}
function fMode(mode){
 const r=fStage(),e=r.economy;
 if(!Object.hasOwn(E.MODES,mode)||!fActive()||save.finance.migrated||e.day||e.completed||e.ledger.length!==1)return false;
 const next=fClone(save.finance);next.run.mode=mode;next.checkpoints=[{chapter:1,run:fClone(next.run)}];fApply(next);save.finSnapshots=[];save.finQuote=null;render();return true;
}
function fHire(){
 if(!fActive())return false;
 const st=fClone(save.finance);if(!D.hire(st))return false;
 fApply(st);render();showStory(6);return true;
}
function fRestart(chapter,confirmed=false){
 const st=save.finance,r=st.run,e=r.economy;
 if(!confirmed||e.won||!(r.status==='bankrupt'||(e.completed===20&&!B.canHire(e))))return false;
 const cp=st.checkpoints.find(x=>x.chapter===chapter),snap=save.finSnapshots.find(x=>x.chapter===chapter);
 if(!cp||!snap)return false;
 const next=fClone(st),i=next.checkpoints.findIndex(x=>x.chapter===chapter);
 next.attempts.push({number:++next.restarts,reason:r.status==='bankrupt'?'bankruptcy':'funding-shortfall',day:e.day,completed:e.completed,cash:e.cash,arrears:B.arrears(e),restoredChapter:chapter});
 next.run=fClone(cp.run);next.checkpoints=next.checkpoints.slice(0,i+1);fEvent(next.run,'restart',{attempt:next.restarts,chapter});
 fValidate(next);
 const snapshots=fClone(save.finSnapshots.filter(x=>x.chapter<=chapter)),restored=cleanCampaign({...fClone(snap.game),finance:next,finSnapshots:snapshots});
 studioStop('Chapter checkpoint restored');uiStoryClose(false);storyQueue=[];save=restored;revisit=0;cwd='/home/rookie';connectedHost='';historyCursor=save.commands.length;uiResetPresentation();
 if(snap.studio){studioFiles=cleanStudio(snap.studio);$('stCode').value=studioFiles[studioLang];studioSave()}
 p7ClearTerminal(true);printWelcome();render();setView('desktop');persist();toast('CHECKPOINT RESTORED','Chapter '+chapter+' · only the selected timeline was restored.','mission');return true;
}

// Original synthetic teaching fixtures. All amounts are fictional; no live host or real user data.
// Each Python solution defines solve(path) and returns a scalar; SQL returns one scalar cell.
const rcCases={
 E1:{lang:'python',level:'Beginner',brief:'RELAY // A corrupted relay log threatens a small client contract. Recover the marker without altering the evidence.',
  task:'Read the CSV file and return the marker from the record with status CORRUPT.',
  skills:'CSV reading · comparison · return values',
  starter:'import csv\n\ndef solve(path):\n    # Read the rows and return the matching marker.\n    pass\n',
  hints:['Use csv.DictReader to read named columns.','Loop over the rows and compare row["status"] to "CORRUPT".','Return row["marker"] from inside the matching if block.'],
  datasets:[{csv:'time,relay,status,marker\n08:01,relay-1,VERIFIED,RED\n08:02,relay-2,CORRUPT,BLUE\n08:03,relay-3,VERIFIED,AMBER\n',expected:'BLUE'},{csv:'time,relay,status,marker\n09:00,relay-4,CORRUPT,VIOLET\n09:01,relay-5,VERIFIED,GREEN\n',expected:'VIOLET'}]},
 E2:{lang:'sql',level:'Beginner',brief:'FINANCE DESK // The incident register does not reconcile. Identify the open obligations so a client can close their books.',
  task:'Return one cell containing the sum of amount for records with status open.',
  skills:'SELECT · WHERE · SUM',
  starter:'-- Table: incidents(id INTEGER, status TEXT, amount INTEGER)\nSELECT * FROM incidents;\n',
  hints:['Inspect the status and amount columns.','Use WHERE to keep open records.','Use SUM(amount) instead of * in the SELECT clause.'],
  table:'incidents',columns:[['id','INTEGER'],['status','TEXT'],['amount','INTEGER']],
  datasets:[{rows:[[1,'open',140],[2,'closed',900],[3,'open',260],[4,'closed',120]],expected:400},{rows:[[7,'closed',999],[8,'open',315],[9,'open',80],[10,'open',12]],expected:407}]},
 E3:{lang:'python',level:'Intermediate',brief:'RELAY // A monitoring feed is dropping samples. Replace the broken quality check with a reusable analysis function.',
  task:'Read the sample CSV via the provided path and return the number of records whose numeric value is zero.',
  skills:'CSV · integer conversion · counting',
  starter:'import csv\n\ndef solve(path):\n    # Count the zero-valued samples.\n    count = 0\n    return count\n',
  hints:['The value column is read as text by DictReader.','Convert the value with int() before comparing to zero.','Increase count by one for each zero, then return count.'],
  datasets:[{csv:'sample,value\n1,2\n2,0\n3,5\n4,0\n5,3\n6,0\n',expected:3},{csv:'sample,value\n1,0\n2,8\n3,0\n4,2\n5,0\n6,0\n7,1\n',expected:4}]},
 P1:{lang:'python',level:'Intermediate',brief:'CROSS // The investigator needs a clean archive index before accepting the last evidence package. Find the invalid archive entry.',
  task:'Compare expected and actual checksums in the archive CSV; return the identifier of the one mismatched archive.',
  skills:'CSV · comparing columns · reusable functions',
  starter:'import csv\n\ndef solve(path):\n    # Return the identifier, not the checksum.\n    pass\n',
  hints:['Read the CSV using the provided path.','Compare expected_checksum and actual_checksum for each row.','Return row["archive"] when the checksum columns differ.'],
  datasets:[{csv:'archive,expected_checksum,actual_checksum\narchive-a,31,31\narchive-b,74,47\narchive-c,83,83\n',expected:'archive-b'},{csv:'archive,expected_checksum,actual_checksum\narchive-z,19,19\narchive-q,62,26\narchive-k,81,81\n',expected:'archive-q'}]},
 P2:{lang:'sql',level:'Intermediate',brief:'CROSS // A client will fund the evidence transfer if the flagged-payment register can be reconciled. The table contains only synthetic data.',
  task:'Return one cell containing the total amount of flagged payments (flagged = yes), across all regions.',
  skills:'Aggregation · filters · ignoring irrelevant columns',
  starter:'-- Table: payments(id INTEGER, region TEXT, flagged TEXT, amount INTEGER)\nSELECT region, amount FROM payments;\n',
  hints:['Only the flagged and amount columns affect the answer.','Filter flagged rows using WHERE.','Aggregate with SUM(amount) and do not GROUP BY region.'],
  table:'payments',columns:[['id','INTEGER'],['region','TEXT'],['flagged','TEXT'],['amount','INTEGER']],
  datasets:[{rows:[[1,'north','yes',1250],[2,'south','no',300],[3,'north','yes',875],[4,'west','yes',450]],expected:2575},{rows:[[1,'west','no',9000],[2,'north','yes',315],[3,'south','yes',610],[4,'north','yes',120]],expected:1045}]},
 P3:{lang:'python',level:'Advanced',brief:'CROSS // Before the detective can use the reconstructed trail, produce an independent failed-record count across two sealed evidence batches.',
  task:'Read the CSV and return the number of distinct record IDs that have at least one fail event. Repeated failures for the same ID count once. Ignore ok and skipped events.',
  skills:'CSV · sets · deduplication · validation',
  starter:'import csv\n\ndef solve(path):\n    # Count only failed records.\n    pass\n',
  hints:['The first row contains column names, not an event.','Compare the status exactly to "fail"; ignore skipped and ok.','Add matching row["record"] values to a set, then return len(the_set).'],
  datasets:[{csv:'record,status\n1,ok\n2,fail\n3,ok\n4,fail\n5,fail\n6,ok\n7,fail\n8,skipped\n2,fail\n5,fail\n',expected:4},{csv:'record,status\n1,skipped\n2,fail\n3,ok\n4,skipped\n5,ok\n6,fail\n6,fail\n',expected:2}]}
};
function rcPublicDataset(id){const c=rcCases[id],d=c.datasets[0];return c.lang==='python'?d.csv:c.columns.map(col=>col[0]).join(',')+'\n'+d.rows.map(row=>row.join(',')).join('\n');}
function rcInput(id,mode=c7Mode()){const c=rcCases[id];return {lang:c.lang,table:c.table||null,columns:c.columns||null,datasets:c7RecoveryDatasets(id,mode).map(d=>c.lang==='python'?{csv:d.csv}:{rows:d.rows})};}
function rcValidate(id,results,mode=c7Mode()){const c=rcCases[id],ds=c?c7RecoveryDatasets(id,mode):[];return !!c&&Array.isArray(results)&&results.length===ds.length&&ds.every((d,i)=>typeof results[i]===typeof d.expected&&results[i]===d.expected);}

const p9WorkerHost="// Shared worker host. The route factories are generated from the existing task runners.\n// SQL shares only its runtime module; each route owns and disposes its own databases.\n// Python is prepared once, used for one job, and retired by the main-thread broker.\nlet sqlPromise=null,pythonPromise=null,engineReady=false,usedPython=false;\nconst imported=new Set(),nativeImport=importScripts.bind(globalThis),send=self.postMessage.bind(self);\nfunction importOnce(...urls){for(const url of urls){if(!imported.has(url)){nativeImport(url);imported.add(url);}}}\nasync function getSQL(options){\n if(!sqlPromise)sqlPromise=Promise.resolve().then(()=>initSqlJs(options)).then(x=>{engineReady=true;return x;}).catch(e=>{sqlPromise=null;throw e;});\n return sqlPromise;\n}\nasync function getPython(options){\n if(!pythonPromise)pythonPromise=Promise.resolve().then(()=>loadPyodide(options)).then(x=>{engineReady=true;return x;}).catch(e=>{pythonPromise=null;throw e;});\n return pythonPromise;\n}\nfunction prepare(){\n if(RUNTIME_LANGUAGE==='sql'){\n  importOnce('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');\n  return getSQL({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});\n }\n importOnce('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');\n return getPython({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});\n}\nlet queue=Promise.resolve();\nasync function dispatch(data){\n const job=data?.p9Job;if(!Number.isSafeInteger(job))return;\n const post=(payload,final=true)=>send({p9Job:job,p9Final:final,p9Ready:engineReady,payload});\n if(data.p9Route==='prepare'){\n  try{if(usedPython)throw Error('Python session already used.');await prepare();post({ok:true});}\n  catch(e){post({ok:false,error:String(e).slice(0,1800)});}\n  return;\n }\n try{\n  if(RUNTIME_LANGUAGE==='sql'&&data.lang!=='sql')throw Error('Incorrect SQL run request.');\n  if(RUNTIME_LANGUAGE==='python'&&data.p9Route!=='library'&&!['python','campaign-python'].includes(data.lang))throw Error('Incorrect Python run request.');\n  const factory=ROUTE_FACTORIES[data.p9Route];if(typeof factory!=='function'||!Object.hasOwn(ROUTE_FACTORIES,data.p9Route))throw Error('Unknown code workspace.');\n  if(RUNTIME_LANGUAGE==='python'){if(usedPython)throw Error('Python session already used.');usedPython=true;}\n  let final;\n  const io={onmessage:null,postMessage(value){if(value?.phase==='run'&&!Object.hasOwn(value,'ok'))post(value,false);else final=value;}};\n  const run=factory(io,importOnce,getPython,getSQL);\n  const {p9Job,p9Route,...request}=data;\n  await run({data:request});\n  // The original runner has now completed its finally blocks before the next job can start.\n  post(final??{ok:false,error:'Runtime returned no result.'});\n }catch(e){post({ok:false,error:String(e).slice(0,1800),out:String(e).slice(0,1800)});}\n}\nself.onmessage=({data})=>{queue=queue.then(()=>dispatch(data),()=>dispatch(data));return queue;};\n";
// One shared idle engine per language, plus disposable overflow for independent concurrent apps.
// Never retain a Python interpreter after executing arbitrary learner code.
const P9_IDLE={sql:90000,python:30000};
const p9Slots=new Set();let p9Serial=0;
const p9Sources=new Map();
function p9Program(lang){
 if(p9Sources.has(lang))return p9Sources.get(lang);
 // The old practice runner used a worker-scoped database that was freed by termination.
 // A reused host must close it explicitly; the factory still creates a fresh closure per job.
 const practice=workerSource.slice(0,-1)+'finally{if(db)db.close();}}';
 const routes=lang==='sql'?{campaign:coachSqlWorkerSource,recovery:rcWorkerSource,academy:acdWorkerSource,practice}:{campaign:coachPythonWorkerSource,recovery:rcWorkerSource,academy:acdWorkerSource,practice,library:c8WorkerSource};
 const code='const RUNTIME_LANGUAGE='+JSON.stringify(lang)+';\nconst ROUTE_FACTORIES=Object.freeze({'+Object.entries(routes).map(([name,source])=>JSON.stringify(name)+':function(self,importScripts,loadPyodide,initSqlJs){\n'+source+'\nreturn self.onmessage;\n}').join(',')+'});\n'+p9WorkerHost;
 p9Sources.set(lang,code);return code;
}
function p9Drop(slot){
 if(!slot||slot.dead)return;
 slot.dead=true;p9Slots.delete(slot);clearTimeout(slot.idle);clearTimeout(slot.warmTimer);
 slot.lease=null;slot.warm=null;try{slot.worker.terminate();}catch{}
}
function p9Idle(slot){
 clearTimeout(slot.idle);
 if(slot.dead||slot.lease||slot.warm)return;
 if(document.visibilityState==='hidden'||!slot.ready||slot.overflow){p9Drop(slot);return;}
 slot.idle=setTimeout(()=>p9Drop(slot),P9_IDLE[slot.lang]);
}
function p9New(lang,overflow=false){
 const url=URL.createObjectURL(new Blob([p9Program(lang)],{type:'text/javascript'}));
 let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url)}
 const slot={lang,worker,overflow,ready:false,dead:false,lease:null,warm:null,idle:null,warmTimer:null};
 p9Slots.add(slot);
 worker.onmessage=({data})=>{
  if(slot.dead||!data||!Number.isSafeInteger(data.p9Job))return;
  if(slot.warm?.id===data.p9Job){
   const warm=slot.warm;slot.warm=null;clearTimeout(slot.warmTimer);
   slot.ready=data.p9Ready===true&&data.payload?.ok===true;
   warm.note(slot.ready?(slot.lang==='sql'?'SQL':'Python')+' runtime prepared. Run within '+(P9_IDLE[slot.lang]/1000)+' seconds.':'Runtime unavailable. Try again when connected.');
   if(!slot.ready){const lease=slot.lease;p9Drop(slot);lease?.onerror?.({message:data.payload?.error||'Runtime preparation failed'});return;}
   p9Idle(slot);return;
  }
  const lease=slot.lease;if(!lease||lease.id!==data.p9Job||lease.done)return;
  slot.ready=data.p9Ready===true;
  if(data.p9Final===true)lease.finished=true;
  else if(data.p9Final!==false)return;
  lease.onmessage?.({data:data.payload});
 };
 worker.onerror=e=>{
  if(slot.dead)return;
  const lease=slot.lease,warm=slot.warm;p9Drop(slot);
  warm?.note('Runtime unavailable. Check your connection and retry.');
  lease?.onerror?.(e);
 };
 return slot;
}
function p9Available(lang){return [...p9Slots].find(s=>s.lang===lang&&!s.dead&&!s.overflow&&!s.lease);}
function p9Acquire(lang,route){
 const available=p9Available(lang);
 const slot=available||p9New(lang,[...p9Slots].some(s=>s.lang===lang&&!s.dead&&!s.overflow));
 clearTimeout(slot.idle);
 const lease={id:++p9Serial,done:false,finished:false,onmessage:null,onerror:null,postMessage(input){
  if(lease.done||slot.dead||slot.lease!==lease)throw Error('Runtime session is no longer active.');
  slot.worker.postMessage({...input,p9Job:lease.id,p9Route:route});
 },terminate(){
  if(lease.done)return;lease.done=true;if(slot.lease===lease)p9Drop(slot);
 },release(){
  if(lease.done)return;lease.done=true;
  if(slot.lease!==lease)return;slot.lease=null;
  if(lang==='python'||!lease.finished||!slot.ready||slot.overflow)p9Drop(slot);
  else p9Idle(slot);
 }};
 slot.lease=lease;return lease;
}
function p9Warm(lang,note){
 if(navigator.onLine===false){note('Offline: live runtimes require an initial connection.');return;}
 let slot=p9Available(lang);
 if(slot?.ready){note('Runtime already prepared. Run your code when ready.');p9Idle(slot);return;}
 if(slot?.warm){note('Runtime is already preparing…');return;}
 if(!slot&&[...p9Slots].some(s=>s.lang===lang&&!s.dead)){note('Runtime is busy. Wait for the current run.');return;}
 try{
  slot=slot||p9New(lang);clearTimeout(slot.idle);
  const warm={id:++p9Serial,note};slot.warm=warm;note('Preparing '+(lang==='sql'?'SQL':'Python')+'…');
  slot.warmTimer=setTimeout(()=>{if(slot.warm===warm){const lease=slot.lease;p9Drop(slot);note('Preparation timed out. Try again.');lease?.onerror?.({message:'Runtime preparation timed out'});}},60000);
  slot.worker.postMessage({p9Job:warm.id,p9Route:'prepare'});
 }catch(e){if(slot)p9Drop(slot);note('Runtime preparation unavailable. Try Run or check your connection.');}
}
function p9CancelPrepared(lang){for(const slot of [...p9Slots])if(slot.lang===lang&&!slot.lease){const warm=slot.warm;p9Drop(slot);warm?.note('Runtime preparation cancelled.');}}
function p9Reset(){for(const slot of [...p9Slots])p9Drop(slot);}
function p9ClearIdle(){for(const slot of [...p9Slots])if(!slot.lease){const warm=slot.warm;p9Drop(slot);warm?.note('Preparation paused when the page became hidden.');}}
function p9Setup(){
 for(const [btn,status,stop,lang,busy] of [['stPrepare','stStatus','stStop',()=>studioLang,()=>studioBusy],['c8Prepare','c8RunStatus','c8Stop',()=> 'python',()=>!!c8Pending],['rcPrepare','rcStatus','rcStop',()=>rcCases[rcId]?.lang,()=>rcBusy],['acdPrepare','acdStatus','acdStop',()=>acdLang,()=>acdBusy]]){
  $(btn).onclick=()=>{const l=lang();if(l&&!busy())p9Warm(l,text=>{if(l===lang()&&!busy()){$(status).textContent=text;if(stop!=='stStop')$(stop).disabled=!/preparing/i.test(text);}});};
  const stopAction=$(stop).onclick;$(stop).onclick=e=>{p9CancelPrepared(lang());return stopAction?.(e);};
 }
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')p9ClearIdle();});
 window.addEventListener('pagehide',()=>{studioStop('Runtime reset');c8Stop('Runtime reset',true);rcStop('Runtime reset');acdStop('Runtime reset');p9Reset();});
}

const rcWorkerSource="// Dedicated isolated worker for recovery contracts. No campaign or cloud state is passed here.\n// The main game checks typed scalar outputs against independently held expected values.\nself.onmessage=async({data})=>{\n const results=[],logs=[];let py;\n try{\n  const {lang,code,table,columns,datasets}=data;\n  if(typeof code!=='string'||code.length>24000||!['python','sql','campaign-python'].includes(lang)||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid run request.');\n  if(lang==='python'||lang==='campaign-python'){\n   importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');\n   py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});\n   py.setStdout({batched:s=>{if(logs.length<40)logs.push(String(s).slice(0,500))}});\n   py.setStderr({batched:s=>{if(logs.length<40)logs.push(String(s).slice(0,500))}});\n   for(let i=0;i<datasets.length;i++){\n    // Expert campaign Python uses the existing print-based file exercises.\n    if(lang==='campaign-python'){\n     const stdout=[];py.FS.writeFile('access_logs.csv',datasets[i].csv);py.FS.writeFile('message.txt',datasets[i].message);\n     py.setStdout({batched:s=>{if(stdout.length<80)stdout.push(String(s).slice(0,1000));}});\n     const globals=py.toPy({});\n     try{const value=await py.runPythonAsync(code,{globals});if(value?.destroy)value.destroy();const last=stdout.join('\\n').trim().split('\\n').pop();if(!last)throw Error('Print the requested scalar result.');results.push(last.trim());}\n     finally{globals.destroy();py.FS.unlink('access_logs.csv');py.FS.unlink('message.txt');}\n     continue;\n    }\n    // Fresh global namespace for each dataset; no expected value is sent to this worker.\n    const path='/recovery_'+i+'.csv';py.FS.writeFile(path,datasets[i].csv);\n    const globals=py.toPy({});\n    try{\n     await py.runPythonAsync(code,{globals});\n     const encoded=await py.runPythonAsync('import json as _rc_json\\n_rc_json.dumps(solve('+JSON.stringify(path)+'))',{globals});\n     if(typeof encoded!=='string'||encoded.length>5000)throw Error('solve(path) must return a short string or number.');\n     const value=JSON.parse(encoded);if(typeof value!=='string'&&typeof value!=='number')throw Error('solve(path) must return a string or number, not print the answer.');\n     results.push(value);\n    }finally{globals.destroy();py.FS.unlink(path);}\n   }\n  }else{\n   // Recovery SQL is one read-only result query, not arbitrary database mutation.\n   const stripped=code.replace(/--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|'(?:''|[^'])*'|\"(?:\"\"|[^\"])*\"/g,x=>x[0]===\"'\"||x[0]==='\"'?' LITERAL ':' ').trim();\n   if(!/^(SELECT|WITH)\\b/i.test(stripped)||stripped.replace(/;\\s*$/,'').includes(';'))throw Error('Use exactly one SELECT or WITH query.');\n   importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');\n   const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});\n   for(const dataset of datasets){\n    const db=new SQL.Database();\n    try{\n     db.run('CREATE TABLE '+table+' ('+columns.map(([name,type])=>name+' '+type).join(',')+')');\n     for(const row of dataset.rows)db.run('INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')',row);\n     db.run('PRAGMA query_only=ON');\n     const output=db.exec(code);\n     if(output.length!==1||output[0].values.length!==1||output[0].values[0].length!==1)throw Error('Query must return exactly one row and one column.');\n     const value=output[0].values[0][0];if(typeof value!=='string'&&typeof value!=='number')throw Error('Return a non-null scalar.');\n     results.push(value);\n    }finally{db.close();}\n   }\n  }\n  self.postMessage({ok:true,results,logs});\n }catch(e){self.postMessage({ok:false,error:String(e).slice(0,2000),logs});}\n};\n";
// Temporary workspace: never replaces analysis.py/query.sql and never writes code into cloud checkpoints.
let rcId='',rcDrafts=Object.create(null),rcHints=Object.create(null),rcWorker=null,rcTimer=null,rcSerial=0,rcProof=null,rcBusy=false;
function rcStatus(message,kind=''){ $('rcStatus').textContent=message;$('rcStatus').dataset.state=kind; }
function rcCurrent(){return rcId&&rcCases[rcId]&&!D.contractEligibility(save.finance,rcId);}
function rcProofCurrent(proof=rcProof){
 return !!proof&&proof===rcProof&&proof.id===rcId&&proof.owner===save&&proof.finance===save.finance&&proof.code===$('rcCode').value&&rcCurrent();
}
function rcButtons(){
 $('rcRun').disabled=rcBusy||!rcCurrent();$('rcStop').disabled=!rcBusy;$('rcSettle').disabled=rcBusy||!rcProofCurrent();
 $('rcCode').readOnly=rcBusy;c7RelayRender();
}
function rcHighlight(){if(rcId)studioHighlight($('rcCode'),$('rcHighlight'),rcCases[rcId].lang);}
function rcStop(message='Runtime reset',clear=true){
 ++rcSerial;clearTimeout(rcTimer);if(rcWorker)rcWorker.terminate();rcWorker=null;rcBusy=false;
 if(clear)rcProof=null;
 rcStatus(message);rcButtons();
}
function rcClose(navigate=false){
 if(rcId)rcDrafts[rcId]=$('rcCode').value;
 rcStop('Ready');rcId='';$('rcWorkspace').hidden=true;$('rcPractice').hidden=false;c7RelayRender();
 if(navigate)setView('campaign');
}
function rcResetAll(){rcClose();rcDrafts=Object.create(null);rcHints=Object.create(null);$('rcCode').value='';$('rcOutput').textContent='';}
function rcRefresh(){
 if(!rcId)return;
 if(!rcCurrent()){rcStop('Contract is no longer available. Return to Finance.');$('rcForecast').textContent='Unavailable.';return;}
 const q=D.previewContract(save.finance,rcId),c=D.CONTRACTS[rcId];
 $('rcForecast').textContent=q.ok?'Net '+fMoney(FC(c.gross-c.cost))+' · '+c.days+' virtual day'+(c.days===1?'':'s')+' · projected cash '+fMoney(q.cash)+' · overdue '+fMoney(q.arrears)+(q.bankrupt?' · Bankruptcy forecast!':''):'Unavailable.';
 if(rcProof&&!rcProofCurrent()){rcProof=null;rcStatus('Financial checkpoint changed. Run the code again.','fail')}
 rcButtons();
}
function rcOpen(id){
 if(!Object.hasOwn(rcCases,id)||D.contractEligibility(save.finance,id))return false;
 if(rcId===id){rcRefresh();setView('studio');return true}
 if(rcId)rcClose();studioStop('Campaign runtime paused for recovery');
 rcId=id;rcProof=null;const c=rcCases[id];
 $('rcPractice').hidden=true;$('rcWorkspace').hidden=false;
 $('rcLabel').textContent=id+' · '+c.lang.toUpperCase()+' · '+c.level+' · '+c7DatasetCount()+' datasets';$('rcTitle').textContent=D.CONTRACTS[id].name;
 $('rcBrief').textContent=c.brief;$('rcTask').textContent=c.task;$('rcSkills').textContent=c.skills;
 $('rcData').textContent=rcPublicDataset(id);$('rcFile').textContent=c.lang==='python'?id.toLowerCase()+'_analysis.py':id.toLowerCase()+'_query.sql';
 $('rcInstruction').textContent=c.lang==='python'?'Implement solve(path). Read the file at path and return a string or integer. The runner calls the function for each dataset.':'Execute one SELECT or WITH query returning exactly one row and one column.';
 $('rcCode').value=rcDrafts[id]??c.starter;
 $('rcHintText').textContent=rcHints[id]?c.hints[Math.min(rcHints[id]-1,c.hints.length-1)]:'Hints are free and reveal the method, not the result.';
 $('rcOutput').textContent='';rcStatus('Ready. Run on all required datasets to validate.');rcHighlight();rcRefresh();setView('studio');return true;
}
function rcEdited(){if(!rcId)return;rcDrafts[rcId]=$('rcCode').value;rcProof=null;rcStatus('Draft changed. Run again to validate.');rcHighlight();rcButtons();}
function rcRun(){
 if(rcBusy||!rcCurrent())return false;
 const id=rcId,code=$('rcCode').value,owner=save,finance=save.finance,serial=++rcSerial,mode=c7Mode();
 if(!code.trim()||code.length>24000){rcStatus('Enter up to 24,000 characters of code.','fail');return false}
 rcProof=null;rcBusy=true;rcButtons();rcStatus('Loading runtime / validating '+c7DatasetCount(mode)+' isolated datasets…','busy');$('rcOutput').textContent='';
 try{
  rcWorker=p9Acquire(rcCases[id].lang,'recovery');
  rcWorker.onmessage=({data})=>{
   if(serial!==rcSerial)return;
   clearTimeout(rcTimer);rcWorker.release();rcWorker=null;rcBusy=false;
   if(save!==owner||save.finance!==finance||rcId!==id||$('rcCode').value!==code||!rcCurrent()){
    rcStatus('Checkpoint or draft changed. Run again.','fail');rcButtons();return;
   }
   if(!data?.ok){rcStatus('Execution error. No time or money spent.','fail');$('rcOutput').textContent=String(data?.error||'Runtime returned no result.').slice(0,2000);rcButtons();return;}
   const ds=c7RecoveryDatasets(id,mode),results=data.results;
   const passed=rcValidate(id,results,mode);
   // Show the first result and each validation outcome, never the second dataset or expected output.
   $('rcOutput').textContent=(Array.isArray(results)?'Dataset 1 result: '+String(results[0]).slice(0,300)+'\n':'')+ds.map((d,i)=>'Dataset '+(i+1)+': '+(Array.isArray(results)&&typeof results[i]===typeof d.expected&&results[i]===d.expected?'PASS':'FAIL')).join('\n');
   if(passed){rcProof={id,owner,finance,code};rcStatus('All '+c7DatasetCount(mode)+' datasets passed. Review the settlement forecast.','pass')}
   else rcStatus('Validation failed. Check the objective and hints; no time or money spent.','fail');
   rcButtons();
  };
  rcWorker.onerror=e=>{if(serial===rcSerial){rcStop('Runtime unavailable. Check your internet connection and retry.');rcStatus('Runtime unavailable. Check your internet connection and retry.','fail');$('rcOutput').textContent=String(e.message||'Unable to load runtime.').slice(0,2000)}};
  rcTimer=setTimeout(()=>{if(serial===rcSerial){rcStop('Execution timed out after 60 seconds.');rcStatus('Execution timed out after 60 seconds.','fail')}},60000);
  rcWorker.postMessage({...rcInput(id,mode),code});
  return true;
 }catch(e){rcStop('Runtime unavailable');rcStatus('Runtime unavailable.','fail');$('rcOutput').textContent=String(e);return false}
}
function rcSettle(){
 if(!rcProofCurrent()||rcBusy){rcStatus('A current pass on all required datasets is needed.','fail');rcButtons();return false}
 const q=D.previewContract(save.finance,rcId);if(!q.ok){rcRefresh();return false}
 if(!confirm('Settle '+rcId+'? '+D.CONTRACTS[rcId].days+' virtual days. Forecast cash '+fMoney(q.cash)+'; overdue '+fMoney(q.arrears)+(q.bankrupt?' — bankruptcy forecast!':'')+'.'))return false;
 const result=fRecovery(rcId,rcProof,true);
 if(!result.ok){rcStatus(result.error,'fail');rcRefresh();return false}
 fRecoveryMessage=result.completed?'Verified coding contract settled.':'Interrupted before settlement. No reward earned.';
 rcClose();fRenderRecovery();setView('campaign');return result.completed;
}
function rcInit(){
 $('rcExit').onclick=()=>rcClose(true);$('rcRun').onclick=rcRun;$('rcSettle').onclick=rcSettle;$('rcStop').onclick=()=>rcStop('Execution stopped. No time or money spent.');
 $('rcCode').oninput=rcEdited;$('rcCode').onscroll=()=>{$('rcHighlight').scrollTop=$('rcCode').scrollTop;$('rcHighlight').scrollLeft=$('rcCode').scrollLeft};
 $('rcCode').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();rcRun()}else if((e.ctrlKey&&e.key===']')||(uiPrefs.codeTab&&e.key==='Tab'&&!e.shiftKey)){e.preventDefault();uiInsert($('rcCode'),'    ');rcEdited()}};
 $('rcIndent').onclick=()=>{if(!rcBusy){uiInsert($('rcCode'),'    ');rcEdited()}};
 $('rcHint').onclick=()=>{if(rcId){const c=rcCases[rcId],n=rcHints[rcId]||0;rcHints[rcId]=n+1;$('rcHintText').textContent='Hint '+Math.min(n+1,c.hints.length)+' / '+c.hints.length+' · '+c.hints[Math.min(n,c.hints.length-1)];}};
 $('rcReset').onclick=()=>{if(rcId&&!rcBusy&&confirm('Restore this temporary recovery draft?')){$('rcCode').value=rcCases[rcId].starter;rcEdited()}};
}

// Fictional chapter dispatches. Do not expose recovered evidence tokens in locked briefings.
const c4Chapters=[
 {sender:'RELAY',title:'Workstation // orientation',story:'RELAY forwards the last intact backup of GHOST’s workspace. Learn to read local evidence before trusting a message or connecting to a simulated service.',goal:'Locate the first trace and establish a reliable working routine.'},
 {sender:'RELAY / RANGE DESK',title:'Underground // incident triage',story:'A former client will only speak through a training incident channel. Build a defensible record from logs, SQL queries and scripted summaries.',goal:'Connect the evidence while maintaining the operating budget.'},
 {sender:'ARCHIVIST',title:'Digital Shadows // evidence correlation',story:'An archivist has fragmented records. Each fragment must be checked against the others before the lead can be trusted.',goal:'Reconstruct a timeline and identify the financial trail.'},
 {sender:'ARCHIVIST / RELAY',title:'Project Obsidian // verification',story:'The recovered trail points toward a research operation. A single unverified assertion could invalidate the investigation.',goal:'Use repeatable code and file evidence to validate the lead.'},
 {sender:'CROSS',title:'Last Transmission // handoff',story:'Adrian Cross needs a consistent evidence package and enough funding to act. Verify the last fragments, settle obligations and prepare the handoff.',goal:'Complete the dossier and satisfy the detective funding gate.'}
];
// Original mission-specific teaching guide. Solutions are opt-in and never bypass validation.
const coachSpecs={
 13:{lesson:'sql09',goal:'Calculate the total amount of flagged payments. Return exactly one numeric cell.',
 method:'Read the payments table, select flagged rows, then aggregate their amounts into one result. Do not include region or separate rows.',
 format:'One SQL row and one column: a number, not a formatted currency string.',
 hints:['Read the case file in Terminal, then open SQL Studio. Use View dataset to see payments(region, amount, flagged).','Use View dataset to inspect the payments rows. A mission submission must return one scalar, rather than SELECT * data.','Filter the input: WHERE flagged = \'yes\'. The flag column contains text.','SUM(amount) adds the numbers in the remaining rows. Place SUM(amount) after SELECT.','Use SELECT SUM(amount) FROM payments WHERE flagged = \'yes\';. This is the final query pattern; Run & validate tests it on additional datasets.'],
 solution:"SELECT SUM(amount)\nFROM payments\nWHERE flagged = 'yes';",
 mistakes:'If the first result passes but a later one fails, remove fixed totals or region assumptions. Use the flagged column and SUM on the live rows.'},
 14:{lesson:'py21',goal:'Find the username with the most FAILED events in access_logs.csv. Print the username, not the number of attempts.',
 method:'Read the CSV → keep only failed rows → count each username → find the key with the largest count → print that key. Every validation dataset contains different usernames and counts.',
 format:'Print one username on the final non-empty line, with no label, quotes, dictionary or count. Earlier diagnostic prints are allowed.',
 hints:['Read the case file in Terminal. In Code Studio, choose Python and use View dataset to see the CSV.','Import csv; open("access_logs.csv") and iterate csv.DictReader(file). This provides row["username"] and row["status"].','Keep only failed events: if row["status"] == "failed":. Successful logins must not affect your count.','Create attempts = {} before the loop. Inside the filtered block, set name = row["username"] and attempts[name] = attempts.get(name, 0) + 1.','After the loop, find the username with the highest count: top_account = max(attempts, key=attempts.get). max(attempts) alone sorts names alphabetically.','Print top_account, not attempts[top_account]. The answer may change between datasets: never hardcode a username. Select Reveal worked solution if you still need help.'],
 solution:'import csv\n\nattempts = {}\nwith open("access_logs.csv") as file:\n    for row in csv.DictReader(file):\n        if row["status"] == "failed":\n            name = row["username"]\n            attempts[name] = attempts.get(name, 0) + 1\n\ntop_account = max(attempts, key=attempts.get)\nprint(top_account)',
 mistakes:'Getting the correct account on the visible CSV is not enough. Count failures independently for every dataset. A fixed username, counting successful rows, sorting usernames alphabetically, printing too early, or printing the attempt count can all fail validation.'},
 17:{lesson:'sql04',goal:'Part 2: Using the payments table, return the region name of the SINGLE largest payment with flagged = yes. Do not calculate a total per region.',
 method:'Open View dataset. Think in individual payment rows: first filter out every no flag, then sort amount descending, take the first row, and display only region. For example, two payments of 60 in one region do not outrank one payment of 100 in another region.',
 format:'One SQL row and one column containing the region text.',
 hints:["Start in Terminal: cat /home/rookie/case17.txt. Open Code Studio → SQL. Click View dataset. The payments table has region (text), amount (number) and flagged (text).", "Inspect the rows with SELECT * FROM payments; this is useful practice, but it will not yet validate Part 2.", "Keep only flagged transactions with WHERE flagged = 'yes'. A payment marked no must not count, regardless of its amount.", "Compare individual payments, not totals. GROUP BY or SUM(amount) answers a different question.", "ORDER BY amount DESC sorts the largest amount first. LIMIT 1 keeps only that first row.", "Return just the region column. A row containing both region and amount, multiple rows, or the amount alone is not the requested result.", "Combine SELECT region, FROM payments, the WHERE filter, ORDER BY amount DESC and LIMIT 1 in that order. Click Run & validate mission. All datasets must pass, then return to Terminal and submit the visible region."],
 solution:"SELECT region\nFROM payments\nWHERE flagged = 'yes'\nORDER BY amount DESC\nLIMIT 1;",
 mistakes:'Filter WHERE flagged = \'yes\' before ranking amount DESC. Do not group or sum by region. Return only one region using LIMIT 1; never hard-code the visible region.'},
 18:{lesson:'py19',goal:'Read the encoded text from message.txt, decode Base64, and print the decoded message.',
 method:'Import base64, read the training file as text, strip whitespace, decode the Base64 bytes, then convert bytes to UTF-8 text.',
 format:'Print decoded text on the final non-empty line, not the encoded value or the Python bytes representation.',
 hints:['Read the case file, open Python Studio, and view the supplied message.txt.','Use import base64 and with open("message.txt") as file: to read the current dataset.','Read the contents using file.read().strip().','base64.b64decode(encoded) returns bytes. Convert them to text with .decode("utf-8").','Print the decoded string. Read the file on every run rather than embedding the visible message.'],
 solution:'import base64\n\nwith open("message.txt") as file:\n    encoded = file.read().strip()\n\nprint(base64.b64decode(encoded).decode("utf-8"))',
 mistakes:'Printing bytes adds a b prefix and quotes; printing the supplied encoded value is not decoding. Avoid copying the visible message into your source.'},
 19:{lesson:'py15',goal:'Count all CSV rows whose status is failed. Print the total, not the usernames or unique account count.',
 method:'Read access_logs.csv with DictReader, initialize a counter outside the loop, increment once for each failed row, and print after the loop.',
 format:'Print just the integer count on the final non-empty line.',
 hints:['Read the case file, choose Python Studio, and inspect access_logs.csv.','Use import csv, count = 0, and csv.DictReader(file).','Test if row["status"] == "failed":. Every matching row counts, including repeated usernames.','Inside that condition, add 1 to count. Keep print(count) outside the loop.','Run & validate. A hardcoded count can match the visible dataset but fails when the underlying rows change.'],
 solution:'import csv\n\ncount = 0\nwith open("access_logs.csv") as file:\n    for row in csv.DictReader(file):\n        if row["status"] == "failed":\n            count += 1\n\nprint(count)',
 mistakes:'Do not count all rows, count only distinct usernames, or print intermediate totals as your final result.'}
};

const c4Intel=[
 ['Local navigation','The workstation backup is mounted in a safe training shell. Identify your current directory and read the first instruction before attempting another job.',['Orient yourself: pwd prints the working directory.','Use ls to inspect the visible contents.','Use cat with the welcome file name.']],
 ['Log analysis','A client noticed anomalous failed access events. Correlate repeated entries in the fictional access log instead of guessing the account.',['Run cat /var/log/access.log to read the log.','Run grep failed /var/log/access.log to isolate failed rows. This completes step two if the rows show repeated failures.','Compare the login= fields. Type submit followed by the repeated username, not the entire row.']],
 ['Service awareness','The range provides exactly one mock service node. Inspect its banner to learn how simulated connections work.',['Use the scan command on training-node.','Connect only after scanning the provided mock node.','Read the banner at /etc/banner.txt.']],
 ['Configuration audit','A demo configuration contains a training marker. Distinguish a label from a real credential and record only the fictional marker.',['Analyze app.conf in the simulated shell.','Inspect its key label; grep can filter that text file.','Submit the label you found, not a credential.']],
 ['Incident response','A training alert requires a careful evidence-first response. Review the report before isolating the named simulated endpoint.',['Read incident.txt.','Identify the named node, then use isolate with that node.','Submit the incident identifier from the report.']],
 ['SQL filtering','The lab users table needs an analyst to separate failed sign-ins from locked accounts.',['Use sql SELECT * FROM users to see columns.','Filter status = failed.','Filter account_state = locked to identify the locked user.']],
 ['Python scripts','A supplied lab script summarizes the account events. Compare its aggregate output with the detail report.',['Inspect the briefing for the supplied script names.','Use python summarize_logs.py in the simulated terminal.','Use python top_account.py to check the most frequent account.']],
 ['Transaction filters','A fictional transaction register mixes ordinary and flagged entries. Isolate flagged high-value events.',['Use sql SELECT * FROM transactions.','Use a WHERE condition for flagged rows.','Combine the flagged condition with amount > 1000 using AND.']],
 ['Risk scoring','The range risk model converts event counts to a simple score. Verify its explanation rather than assuming it is a real-world risk measure.',['Run python risk_score.py.','Read the score drivers.','Run python explain_risk.py for the explanation.']],
 ['Evidence correlation','Combine the locked-account query with the supplied correlation report before closing the capstone.',['Query users with account_state = locked.','Run python correlate_case.py.','Read its case identifier and submit it only after both evidence steps.']],
 ['File evidence','The archive has a fragment that may connect the prior incident to the missing operator. Inspect it and preserve the recovered label.'],
 ['Witness timeline','A witness left a shift clue in a fictional case file. Record the observed identifier without guessing.'],
 ['SQL aggregation','The payments table contains flagged and unflagged records. Calculate the flagged total in Code Studio; do not type a guessed number.',['Read the case file in Terminal.','Open SQL Studio. Use WHERE flagged = \'yes\' on payments.','Return one scalar using SUM(amount), then submit the verified value in Terminal.']],
 ['Python grouping','The lab access log has recurring failures. Write a repeatable program that groups failed events by username.',['Read the case file, then open Python Studio.','Use csv.DictReader on access_logs.csv, and count only failed rows.','Find the username with greatest count and print it. Submit the verified result in Terminal.']],
 ['Archive search','A hidden archive links earlier fragments. Search the provided case text for its marker.'],
 ['Transmission trace','A fictional transmission record contains a recovered identifier. Match it to the case evidence before submitting.'],
 ['SQL ordering','An analyst must identify the region attached to the largest flagged payment, not simply the highest amount overall.',['Read the case file. Open SQL Studio and examine payments.','Filter flagged rows, then order amount descending.','Select only region and use LIMIT 1. Submit the verified result in Terminal.']],
 ['Python decoding','The evidence file stores encoded text. Decode the provided fictional content using a standard library, then print it.',['Read the case file and use Python Studio.','Read message.txt; the data is Base64, not a password.','Use base64.b64decode(...).decode() and print the decoded text. Submit the verified result.']],
 ['Python counting','Count the failed rows from the provided CSV. A generalized solution must also work on the alternate dataset.',['Read the case file and open Python Studio.','Iterate through access_logs.csv with csv.DictReader.','Count rows where status equals failed, print the number, and submit the verified result.']],
 ['Case handoff','Confirm the last evidence marker in the simulated case archive. Then check finance and the detective requirements.']
].map(([skill,brief,hints],i)=>({skill,brief,hints:hints||['Read the fictional case file in Terminal using cat /home/rookie/case'+(i+1)+'.txt.','Search the file for its evidence marker using grep with the observed text.','Use submit with the marker from the file.']}));
function c4Dossier(m){const d=c4Intel[m.level-1],ch=c4Chapters[Math.ceil(m.level/4)-1];return '<div class="rc-dossier"><strong>'+escapeText(ch.sender)+'</strong><p>'+escapeText(d.brief)+'</p><p class="dim">Skill focus: '+escapeText(d.skill)+' · '+(['Guided','Foundational','Analyst','Advanced','Expert'][Math.ceil(m.level/4)-1])+'</p></div>';}
function c4Hints(m){return isEvidenceMission(m)?evidenceHints(m):coachSpecs[m.level]?.hints||c4Intel[m.level-1].hints;}
// 0.8A: every hint belongs to a specific incomplete objective. Session-only
// cursor avoids interpreting legacy mission-wide hint counts as step progress.
const uxHintCursors=new WeakMap();
const uxBasicHints={
 1:[['Find out which directory your shell is currently in.','Use pwd (print working directory).'],['Inspect the visible files in the current directory.','Use ls to list workspace files.'],['Read the contents of the welcome note, not just its name.','Use cat welcome.txt.']],
 2:[['Inspect the supplied log before filtering it.','Run cat /var/log/access.log.'],['Look for failed login rows, then compare usernames.','grep prints matching lines; supply the literal word failed and the log path.','Run grep failed /var/log/access.log.'],['Identify the username repeated in the failed rows.','Type submit followed by only that username, without the login= label or full row.']],
 3:[['Discover the services on the provided fictional training host.','Use scan training-node.'],['Connect to the mock node you just inspected.','Use connect training-node.'],['Read the connected mock node’s banner.','Use cat /etc/banner.txt.']],
 4:[['Inspect the supplied demo configuration with your analysis tool.','Use analyze app.conf.'],['Find the key label in the configuration, not a secret value.','Use grep with key_label and app.conf.'],['Submit the label you observed, without its key name or equals sign.','Type submit followed by the recovered label.']],
 5:[['Read the incident report to identify the affected fictional host.','Use cat incident.txt.'],['Isolate only the mock node named in the report.','Type isolate followed by the node identifier you read.'],['Close the case using the incident identifier in the report.','Type submit followed by the incident identifier.']],
 6:[['Inspect the users table and its column names.','Run sql SELECT * FROM users.'],['Filter the table to rows whose status is failed.',"Use sql SELECT * FROM users WHERE status = 'failed'."],['Identify the account whose account_state is locked, not merely a failed login.',"Use sql SELECT * FROM users WHERE account_state = 'locked'."]],
 7:[['Use the supplied summary script to count failed events.','Run python summarize_logs.py; you can inspect its source in Code Studio.'],['Use the detailed report to identify the account with the highest count.','Run python top_account.py.']],
 8:[['Inspect the transactions table before filtering.','Run sql SELECT * FROM transactions.'],['Find individual payments meeting both conditions: flagged and amount above 1000.',"Combine WHERE flagged = 'yes' AND amount > 1000 in a query against transactions."]],
 9:[['Use the supplied training risk model to calculate the score.','Run python risk_score.py.'],['Inspect the breakdown explaining how the risk score was calculated.','Run python explain_risk.py.']],
 10:[['Query the users table for the locked account.',"Use sql SELECT * FROM users WHERE account_state = 'locked'."],['Run the supplied correlation script to connect the fictional evidence.','Use python correlate_case.py.'],['Use the case identifier in the report, not the account name.','Type submit followed by the recovered case identifier.']]
};
function uxHintPlan(m,step){
 if(uxBasicHints[m.level])return uxBasicHints[m.level][step]||[];
 if(isEvidenceMission(m)){const h=evidenceHints(m);return step===0?[h[0]]:step===1?h.slice(1,5):[h[5]];}
 if(m.lang&&coachSpecs[m.level]){
  if(step===0)return ['Part 1: read the current case file in Terminal.','Use cat '+m.path+'.'];
  if(step===1)return ['Part 2: '+coachSpecs[m.level].goal,...coachSpecs[m.level].hints.slice(1)];
  return ['Part 3: submit the visible result after the code passes every required validation dataset.','Return to Terminal and type submit followed by the verified result only.'];
 }
 return [uiObjectiveLabel(m,m.steps[step])];
}
function uxHintCurrent(m,flags){const step=m.steps.findIndex(x=>!x.test(flags)),cursor=uxHintCursors.get(flags);return cursor?.step===step?cursor:null;}
function uxHintReveal(m,flags,step){
 const plan=uxHintPlan(m,step),prior=uxHintCurrent(m,flags),count=Math.min(plan.length,(prior?.count||0)+1);
 const hint={step,count,total:plan.length,text:plan[count-1]};uxHintCursors.set(flags,hint);return hint;
}
function c4Story(n){return n>=1&&n<=5?'\n\n'+c4Chapters[n-1].story+' '+c4Chapters[n-1].goal:n===0?'\n\nYour equipment, cash and solvency determine whether you can keep the investigation alive. All targets and records are fictional.':n===6?'\n\nReview the financial report and the trail you verified. Every mission contributed to the final dossier.':'';}
function c4MapRender(){
 const id=netSelected||Math.ceil(save.level/4),st=netChapterState(id),ch=c4Chapters[id-1];
 $('rcMapGoal').textContent=st.state==='locked'?'Sector locked. Finish the preceding chapter to receive its dispatch.':ch.goal;
 const visible=missions.filter(m=>Math.ceil(m.level/4)===id);
 const content=visible.map(m=>{
  const done=save.completed.includes(m.level),locked=m.level>save.level||!fActive(),flag=done?'secured':locked?'locked':'active';
  const display=done?'Complete':locked?'Locked':m.level===save.level?'Current':'Available';
  return '<button type="button" data-map-quest="'+m.level+'" data-state="'+flag+'" '+(locked?'disabled':'')+'><span>'+String(m.level).padStart(2,'0')+' · '+escapeText(m.name)+'</span><small>'+display+'</small></button>';
 }).join('');
 if(uiSetMarkup('rcMapOps',content))$('rcMapOps').querySelectorAll('[data-map-quest]').forEach(b=>b.onclick=()=>c4MapOpen(Number(b.dataset.mapQuest)));
}
function c4MapOpen(level){if(!Number.isInteger(level)||level<1||level>save.level||!fActive()||Math.ceil(level/4)!==netSelected)return false;uiChapter=String(netSelected);return uiSelectMission(level);}

// Alternate test for the original SQL objectives; schema matches the existing practice database.
const c4CoreSql={
 13:{expected:[4200,1775]},
 17:{expected:['north','east']}
};
function c4CoreSqlInput(mission,code,mode=c7Mode()){
 if(!Object.hasOwn(c4CoreSql,mission))return null;
 return {lang:'sql',code,table:'payments',columns:[['region','TEXT'],['amount','INTEGER'],['flagged','TEXT']],datasets:[
  {rows:[['north',2400,'yes'],['south',1800,'yes'],['west',95,'no']]},
  {rows:mission===17?[['west',9000,'no'],['east',700,'yes'],['south',600,'yes'],['south',475,'yes']]:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]},...(mode==='expert'?[{rows:c7ExpertSQLRows}]:[])
 ]};
}
// Only the payments table is needed for either objective. Practice SQL outside those missions still uses both original tables.
function c4CoreReport(mission,data,mode=c7Mode()){
 const expected=mode==='expert'?[...c4CoreSql[mission].expected,c7ExpertSQLExpected[mission]]:c4CoreSql[mission].expected,results=data?.results;
 const verified=!!data?.ok&&Array.isArray(results)&&results.length===expected.length&&expected.every((x,i)=>typeof results[i]===typeof x&&results[i]===x);
 return {ok:!!data?.ok,verified,structured:[],out:data?.ok?'Dataset 1 result: '+String(results?.[0]).slice(0,200)+'\n'+expected.map((x,i)=>'Dataset '+(i+1)+': '+(results?.[i]===x?'PASS':'FAIL')).join('\n'):String(data?.error||'Execution error')};
}
function c4StudioDataset(){
 if(studioLang==='sql')return 'payments(region TEXT, amount INTEGER, flagged TEXT)\nregion,amount,flagged\nnorth,2400,yes\nsouth,1800,yes\nwest,95,no\n\n'+(Object.hasOwn(c4CoreSql,active().level)?'Mission validation uses payments only; additional datasets check generalization.':'access_logs(username TEXT,status TEXT)\n'+studioCSV);
 if(active().level===18)return 'message.txt\nR0hPU1Q=\n\nUse the base64 standard library to decode the fictional message.';
 return 'access_logs.csv\n'+studioCSV;
}
function c4StudioStarter(){
 const m=active(),starters={
  13:'-- Return one scalar from payments.\nSELECT * FROM payments;\n',
  14:'import csv\n\ncounts = {}\nwith open("access_logs.csv") as f:\n    for row in csv.DictReader(f):\n        # Count failed logins by username.\n        pass\n# Print the most frequent account.\n',
  17:'-- Filter and sort payments. Return only the region.\nSELECT * FROM payments;\n',
  18:'import base64\n\nwith open("message.txt") as f:\n    encoded = f.read().strip()\n# Decode and print the text.\n',
  19:'import csv\n\ncount = 0\nwith open("access_logs.csv") as f:\n    for row in csv.DictReader(f):\n        # Count only failed rows.\n        pass\nprint(count)\n'
 };
 if(!m.lang||!Object.hasOwn(starters,m.level))return false;
 if(!confirm('Replace the current '+m.lang+' practice file with a mission starter? Your previous text will be replaced.'))return false;
 if(studioLang!==m.lang)studioSwitch(m.lang);
 $('stCode').value=starters[m.level];studioSave();studioHint=0;return true;
}

let fRecoverySelected='',fRecoveryMessage='',fBankMessage='',fFinanceMessage='';
function fRecovery(id,proof,confirmed=false){
 if(!Object.hasOwn(rcCases,id)||D.contractEligibility(save.finance,id))return {ok:false,error:'Contract unavailable or previously completed.'};
 if(!proof||!rcProofCurrent(proof)||proof.id!==id)return {ok:false,error:'Run a current coding validation on all required datasets first. No money or time was used.'};
 if(!confirmed)return {ok:false,error:'Confirm the settlement first.'};
 const before=fStage().status,st=fClone(save.finance),result=D.contract(st,id);if(!result.ok)return result;
 fApply(st);if(result.completed){save.history.push({level:'recovery:'+id,amount:D.CONTRACTS[id].gross});toast('RECOVERY CONTRACT',D.CONTRACTS[id].name+' · net '+fMoney(result.net),'mission')}
 fAnnounceChange(before);render();return result;
}
function fNextBill(){const r=fStage(),day=(Math.floor(r.economy.day/7)+1)*7;return {day,amount:D.weeklyBill(r,day),factor:fMarket(r.seed,day/7,r.market)}}
function fForecast(){const st={run:fClone(save.finance.run)};if(fActive())D.advance(st,7);return {cash:st.run.economy.cash,arrears:B.arrears(st.run.economy),day:st.run.economy.day,status:st.run.status}}
function fMetric(label,value,cls=''){return '<div class="ui-metric '+cls+'"><small>'+label+'</small><b>'+value+'</b></div>'}
function fSchedule(rows){return '<div class="fin-table-wrap"><table class="fin-table"><thead><tr><th>Day</th><th>Principal</th><th>Interest</th><th>Total</th><th>Balance</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+x.day+'</td><td>'+fMoney(x.principal)+'</td><td>'+fMoney(x.interest)+'</td><td>'+fMoney(x.payment)+'</td><td>'+fMoney(x.balance)+'</td></tr>').join('')+'</tbody></table></div>'}
function fRenderBank(){
 const r=fStage(),e=r.economy,t=B.tier(e.score),locked=!fActive(),l=e.loan,limit=B.maxLoan(e);
 $('finBankStats').innerHTML=fMetric('Credit score',e.score+' / 850')+fMetric('Credit tier',t.name)+fMetric('Credit limit',fMoney(FC(limit)))+fMetric('Outstanding debt',fMoney(B.debt(e)),B.debt(e)?'fin-warn':'');
 const error=locked?'Campaign locked.':B.eligibility(e);
 $('finLoanEligibility').textContent=error||'Eligible for a new loan. One active loan at a time.';
 $('finAmount').disabled=!!error;$('finTerm').disabled=!!error;
 if(!$('finAmount').value)$('finAmount').value='500';if(!$('finTerm').value)$('finTerm').value='4';
 $('finAmount').max=String(limit);
 const quote=error?{ok:false,error}:B.quote(e,Number($('finAmount').value),Number($('finTerm').value));
 $('finLoanQuote').innerHTML=quote.ok?'<p>Locked weekly rate <strong>'+(quote.bps/100).toFixed(2)+'%</strong> · total scheduled interest '+fMoney(quote.totalInterest)+' · total repaid '+fMoney(quote.principal+quote.totalInterest)+'</p>'+fSchedule(quote.schedule):'<p class="dim">'+escapeText(quote.error)+'</p>';
 $('finBorrow').disabled=!quote.ok;
 $('finLoanActive').innerHTML=l?'<div class="ui-grid">'+fMetric('Principal',fMoney(l.principal))+fMetric('Accrued / billed interest',fMoney(B.debt(e)-l.principal))+fMetric('Due principal + billed interest',fMoney(l.principalDue+l.interestDue))+fMetric('Next installment','Day '+l.nextDue)+'</div><p>Locked weekly rate '+(l.bps/100).toFixed(2)+'% · '+l.installments+' of '+l.term+' scheduled installments posted.</p>':'<p class="dim">No active loan.</p>';
 $('finRepayAmount').disabled=!l||locked||!!B.arrears(e);$('finRepay').disabled=$('finRepayAmount').disabled;$('finPayoff').disabled=!l||locked||!!B.arrears(e)||e.cash<B.debt(e);
 if(l){$('finRepayAmount').max=String(FD(l.principal));const n=FC(Number($('finRepayAmount').value)),interest=Math.round(l.interestNumerator/70000);$('finRepayQuote').textContent=Number.isSafeInteger(n)&&n>0&&n<=l.principal?'Early payment: '+fMoney(n+interest)+' including '+fMoney(interest)+' accrued interest. Remaining principal '+fMoney(l.principal-n)+'.':'Enter principal to repay; full payoff today '+fMoney(B.debt(e))+'.'}else $('finRepayQuote').textContent='No loan to repay.';
 const restructuring=D.quoteRestructure(save.finance);
 $('finRestructure').disabled=!restructuring.ok;
 if(restructuring.ok){
  const q=restructuring,rows=[];let outstanding=q.principal;
  for(let i=1;i<=6;i++){const p=i===6?outstanding:q.basePrincipal,int=Math.round(outstanding*q.bps/10000)+(i===1?q.accruedInterest:0);outstanding-=p;rows.push({day:e.day+7*i,principal:p,interest:int,payment:p+int,balance:outstanding})}
  $('finRestructureQuote').innerHTML='<p>One-time six-week schedule. No new money, waiver or fee. Retained operating arrears '+fMoney(q.operatingArrears)+' and billed interest '+fMoney(q.interestDue)+' remain due. Credit score −15.</p>'+fSchedule(rows)+'<p>Projected future installments: '+fMoney(fSum(rows.map(x=>x.payment)))+' (excluding retained arrears).</p>';
 }else $('finRestructureQuote').textContent=restructuring.error;
 $('finScoreHistory').innerHTML=e.scoreLog.length?e.scoreLog.slice().reverse().map(x=>'<div class="fin-ledger-row"><span>Day '+x.day+' · '+escapeText(x.reason)+'</span><strong>'+x.from+' → '+x.to+'</strong></div>').join(''):'<p class="dim">No credit events yet.</p>';
 $('finBankMessage').textContent=fBankMessage;
}
function fRenderRecovery(){
 const available=D.available(save.finance),st=save.finance;
 const ids=Object.keys(D.CONTRACTS);
 if(!available.includes(fRecoverySelected))fRecoverySelected=available[0]||'';
 $('finRecoveryList').innerHTML=ids.map(id=>{const c=D.CONTRACTS[id],done=st.run.used.includes(id),why=D.contractEligibility(st,id),kind=c.kind==='emergency'?'Emergency':'Final';return '<div class="fin-recovery-card"><div><strong>'+id+' · '+escapeText(c.name)+'</strong><p>'+kind+' · '+c.days+' virtual day'+(c.days===1?'':'s')+' · net '+fMoney(FC(c.gross-c.cost))+'</p><small>'+escapeText(done?'Completed':why||'Available')+'</small></div><button type="button" data-fin-recovery="'+id+'" '+(why?'disabled':'')+' aria-pressed="'+(fRecoverySelected===id)+'">'+(done?'Completed':'Inspect')+'</button></div>'}).join('');
 $('finRecoveryList').querySelectorAll('[data-fin-recovery]').forEach(x=>x.onclick=()=>{fRecoverySelected=x.dataset.finRecovery;fRecoveryMessage='';fRenderRecovery()});
 const id=fRecoverySelected,c=D.CONTRACTS[id],challenge=rcCases[id];$('finRecoveryTask').hidden=!c;
 if(c){const preview=D.previewContract(st,id);$('finRecoveryTitle').textContent=id+' · '+c.name;$('finRecoveryData').textContent=rcPublicDataset(id);$('finRecoveryPrompt').textContent=challenge.lang.toUpperCase()+' · '+challenge.level+' · '+challenge.task;$('finRecoveryForecast').textContent=preview.ok?'Gross '+fMoney(FC(c.gross))+' · fee '+fMoney(FC(c.cost))+' · '+c.days+' days. Projected closing cash '+fMoney(preview.cash)+'; overdue '+fMoney(preview.arrears)+'. '+(preview.bankrupt?'Warning: forecast bankruptcy.':''):'Unavailable.'}
 $('finProofMessage').textContent=fRecoveryMessage;
}
function fRenderFinance(){
 const r=fStage(),e=r.economy,bill=fNextBill(),fee=fQuoteSummary(),forecast=fForecast(),locked=!fActive(),debt=B.debt(e),arrears=B.arrears(e);
 $('finStatus').dataset.state=r.status;$('finStatus').textContent=r.status.toUpperCase()+' · '+fMoney(arrears)+' overdue · '+r.streak+'/3 unpaid weekly closes';
 $('finMode').value=r.mode;$('finMode').disabled=locked||save.finance.migrated||e.day>0||e.completed>0||e.ledger.length!==1;
 $('finSummary').innerHTML=fMetric('Available cash',fMoney(e.cash),'money')+fMetric('Total debt',fMoney(debt),debt?'fin-warn':'')+fMetric('Overdue obligations',fMoney(arrears),arrears?'fin-warn':'')+fMetric('Net detective funding',fMoney(e.cash-debt-e.operatingArrears));
 $('finMarket').textContent=(bill.factor===.9?'Quiet':bill.factor===1.15?'Shortage':'Normal')+' · '+(bill.factor*100).toFixed(0)+'% variable component';
 $('finNextBill').textContent='Day '+bill.day+' · '+fMoney(bill.amount)+' including owned equipment upkeep';
 $('finForecast').textContent='Day '+forecast.day+' · '+fMoney(forecast.cash)+' cash · '+fMoney(forecast.arrears)+' overdue · '+forecast.status+' (no new rewards; preview only)';
 $('finMissionQuote').innerHTML=fee?'<p>Quest '+save.level+' · gross '+fMoney(FC(E.REWARDS[save.level-1]))+' · locked fee '+fMoney(fee.fee)+' · rentals '+fMoney(fee.rental)+' · net '+fMoney(fee.net)+'</p>'+(fee.r.length?'<p>Missing capabilities: '+fee.r.map(x=>escapeText(x.name)+' '+fMoney(x.cost)).join(', ')+'. '+(fee.p.rentalAccepted?'Rental authorized.':'Accept before settlement, or buy the tools.')+'</p>':'<p>Required equipment ready.</p>'):'<p>All campaign quests settled.</p>';
 $('finRentAccept').disabled=locked||!fee?.r.length||fee.p.rentalAccepted;$('finRentAccept').textContent=fee?.p.rentalAccepted?'Rental authorized':'Authorize rental';
 $('finSettle').disabled=locked||!fee||!taskDone(missions[save.level-1]);
 $('finWait').disabled=locked;
 const canHire=fActive()&&B.canHire(e),gates=e.completed+' / 20 quests · '+fMoney(e.cash)+' / $40,000 cash · '+fMoney(debt)+' debt · '+fMoney(arrears)+' overdue';
 $('finDetectiveGate').textContent=e.won?'Detective hired. Investigation complete.':gates;
 $('finHireProgress').value=e.won?40000:Math.max(0,Math.min(40000,FD(e.cash-debt-e.operatingArrears)));
 $('hire05').disabled=!canHire;$('hire05').textContent=e.won?'Detective hired':'Hire Adrian Cross — $40,000';
 const incomes=e.ledger.filter(x=>['quest-reward','bonus','side-contract','recovery-reward'].includes(x.type)),fees=e.ledger.filter(x=>['mission-fee','rental','recovery-fee','upgrade','operating-payment','interest-payment'].includes(x.type));
 $('finPerformance').innerHTML=fMetric('Earned income since start / migration',fMoney(fSum(incomes.map(x=>x.delta))))+fMetric('Cash expenses',fMoney(-fSum(fees.map(x=>x.delta))))+fMetric('Interest paid',fMoney(-fSum(e.ledger.filter(x=>x.type==='interest-payment').map(x=>x.delta))))+fMetric('Chapter retries',save.finance.restarts);
 $('finLedger').innerHTML=e.ledger.slice().reverse().map(x=>'<div class="fin-ledger-row"><span>Day '+x.day+' · '+escapeText(x.type.replaceAll('-',' '))+(x.ref?' · '+escapeText(String(x.ref)):'')+'</span><strong class="'+(x.delta<0?'fin-negative':'fin-positive')+'">'+(x.delta<0?'−':'+')+fMoney(Math.abs(x.delta))+'</strong><small>Balance '+fMoney(x.cash)+'</small></div>').join('');
 $('finLegacy').innerHTML=save.finance.migrated?'<h3>Pre-migration history (read-only)</h3><pre>'+save.ledger.map(x=>'Day '+x.day+' | '+escapeText(x.label)+' | '+(x.amount>=0?'+':'')+'$'+x.amount).join('\n')+'</pre>':'';
 $('finEvidence').innerHTML=save.completed.map(n=>'<p>Case '+n+': '+escapeText(missions[n-1].name)+' — '+escapeText(missions[n-1].clue||'Contract evidence secured.')+'</p>').join('')||'<p class="dim">Complete missions to recover evidence.</p>';
 $('finStories').innerHTML=save.seen.map(n=>'<button type="button" data-fin-story="'+n+'">'+escapeText(stories[n][0])+'</button>').join(' ');$('finStories').querySelectorAll('[data-fin-story]').forEach(b=>b.onclick=()=>showStory(+b.dataset.finStory));
 const retry=r.status==='bankrupt'||(e.completed===20&&!e.won&&!B.canHire(e));
 $('finRetryArea').hidden=!retry;
 const prev=$('finCheckpoint').value;
 $('finCheckpoint').innerHTML=save.finance.checkpoints.filter(cp=>save.finSnapshots.some(x=>x.chapter===cp.chapter)).map(cp=>'<option value="'+cp.chapter+'">Chapter '+cp.chapter+' · Day '+cp.run.economy.day+' · '+cp.run.economy.completed+' completed</option>').join('');
 $('finCheckpoint').value=save.finance.checkpoints.some(x=>String(x.chapter)===prev)?prev:String(save.finance.checkpoints.at(-1).chapter);
 $('finRetry').disabled=!retry||!save.finSnapshots.length;
 $('finMessage').textContent=fFinanceMessage;
 fRenderRecovery();fRenderBank();rcRefresh();
}
function uxRewardText(m){
 const q=fQuoteSummary(m.level);
 return save.completed.includes(m.level)?'Core reward received':q?fMoney(q.net)+' net reward':fMoney(FC(m.pay))+' gross reward';
}
function uxRewardBreakdown(m){
 const q=fQuoteSummary(m.level);
 return save.completed.includes(m.level)?'Completed mission · no repeated core reward.':q?'Gross '+fMoney(FC(m.pay))+' · fee '+fMoney(q.fee)+' · rental '+fMoney(q.rental)+' · net '+fMoney(q.net)+' (before weekly bills / debt).':'Gross reward shown; fees and rental are calculated when this quest becomes active.';
}
function fMissionContext(){
 const m=active(),bill=fNextBill();
 $('uiContextNextBill').textContent='Day '+bill.day+' · '+fMoney(bill.amount);
 $('uiContextReward').textContent=uxRewardText(m);
 $('uiHomeExpense').textContent=fMoney(bill.amount);$('uiHomeExpenseDate').textContent='Day '+bill.day;
 $('finContext').textContent=uxRewardBreakdown(m);
 $('finHudStatus').textContent=fStage().status==='current'?'':fStage().status.toUpperCase()+' · '+fMoney(B.arrears(fCash()))+' overdue';
 $('finHudStatus').hidden=fStage().status==='current';
}
function fInitUI(){
 $('finMode').onchange=()=>{const mode=$('finMode').value;if(!fMode(mode))$('finMode').value=fStage().mode;};
 $('finRentAccept').onclick=()=>{if(fAcceptRental())render()};
 $('finSettle').onclick=()=>{revisit=0;fFinish()};
 $('finWait').onclick=()=>{const q=fForecast();if(confirm('Advance 7 virtual days without earning income? Forecast: day '+q.day+', cash '+fMoney(q.cash)+', overdue '+fMoney(q.arrears)+', '+q.status+'.'))fWait(7,true)};
 $('hire05').onclick=()=>{if(B.canHire(fCash())&&confirm('Pay $40,000 in fictional funds to hire Adrian Cross?'))fHire()};
 $('finRetry').onclick=()=>{const c=Number($('finCheckpoint').value);if(confirm('Restore chapter '+c+'? Every later mission, reward, debt, purchase, recovery contract, and code edit will rewind. Your account is retained.'))fRestart(c,true)};
 $('rcOpenWorkspace').onclick=()=>rcOpen(fRecoverySelected);
 $('finAmount').oninput=fRenderBank;$('finTerm').onchange=fRenderBank;$('finRepayAmount').oninput=fRenderBank;
 $('finBorrow').onclick=()=>{const n=Number($('finAmount').value),t=Number($('finTerm').value),q=B.quote(fCash(),n,t);if(!q.ok||!confirm('Borrow '+fMoney(q.principal)+' for '+t+' weeks at '+(q.bps/100).toFixed(2)+'% per week? Scheduled interest '+fMoney(q.totalInterest)+'.'))return;const x=fBorrow(n,t);fBankMessage=x.ok?'Loan disbursed.':x.error;fRenderBank()};
 $('finRepay').onclick=()=>{const n=FC(Number($('finRepayAmount').value));if(!confirm('Apply early principal repayment of '+fMoney(n)+' plus accrued interest?'))return;const q=fRepay(n);fBankMessage=q.ok?'Payment accepted.':q.error;fRenderBank()};
 $('finPayoff').onclick=()=>{if(!fCash().loan||!confirm('Pay off loan for '+fMoney(B.debt(fCash()))+'?'))return;const q=fRepay(fCash().loan.principal);fBankMessage=q.ok?'Loan paid in full.':q.error;fRenderBank()};
 $('finRestructure').onclick=()=>{if(!confirm('Use your one-time restructuring? No debt is forgiven. Credit score decreases by 15.'))return;const q=fRestructure();fBankMessage=q.ok?'Remaining principal rescheduled.':q.error;fRenderBank()};
}

const initial=()=>({cash:1000,day:0,seen:[],won:false,ledger:[],rep:0,level:1,completed:[],bonuses:[],contractsPaid:[],upgrades:[],states:{},history:[],commands:[],currentView:'desktop'});
// Account bridge: the three original storage keys remain the guest slot.
const LEGACY_KEYS={campaign:'nullaccess_v05_save',studio:'nullaccess_v05_studio',prefs:'nullaccess_os06_prefs'};
const GUEST_KEYS={campaign:'nullaccess_07_save',studio:'nullaccess_07_studio',prefs:'nullaccess_07_prefs'};
let fCopyLegacy=false,fGuestStorageBlocked=false;
let accountSlot=null, operatorAlias='rookie_01', accountHydrating=false, parkedGuest=null, parkedGuestKeys=null;
let restoringAccount=false;try{restoringAccount=localStorage.getItem('nullaccess_07_account_session')==='1'}catch(e){}accountHydrating=restoringAccount;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const safeRead=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const cleanNumber=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max?n:fallback;
const stateFlags=new Set('pwd ls readWelcome readSecret readLog foundSuspicious answerLog readArchive scanned connected readBanner readBackup analyzedConfig foundKey submittedKey readDebug readIncident isolated resolved readAudit readAppConfig foundService sqlUsers sqlFailed sqlLocked sqlAnalysts pySummary pyTop pyTimeline sqlTransactions sqlFlaggedHigh sqlNorth pyRisk pyExplain pyExport capSql capPython capClosed pyExecutive caseRead caseProof caseClosed caseBonus'.split(' '));
function cleanCampaign(raw,live=false){
 const base=initial();if(!record(raw))return fAttach(base,null);
 base.cash=cleanNumber(raw.cash,-1e9,1e9,base.cash);base.rep=cleanNumber(raw.rep,0,1e9,0);base.day=cleanNumber(raw.day,0,10000,0);
 const unique=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
 const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=missions.length;
 base.completed=unique(raw.completed,validLevel);base.bonuses=unique(raw.bonuses,validLevel);
 base.contractsPaid=unique(raw.contractsPaid,x=>contracts.some(c=>c.id===x));base.upgrades=unique(raw.upgrades,x=>upgrades.some(u=>u.id===x));
 base.level=Math.min(missions.length,1+base.completed.filter(n=>n<=base.completed.length).length);
 base.seen=unique(raw.seen,n=>Number.isInteger(n)&&n>=0&&n<=6);
 base.commands=Array.isArray(raw.commands)?raw.commands.filter(x=>typeof x==='string').slice(-100):[];
 base.history=Array.isArray(raw.history)?raw.history.filter(x=>record(x)&&typeof x.amount==='number'&&Number.isFinite(x.amount)&&Math.abs(x.amount)<=1e9).map(x=>({amount:x.amount,...(typeof x.command==='string'?{command:x.command}:{}),...(validLevel(x.level)||typeof x.level==='string'?{level:x.level}:{})})):[];
 if(record(raw.states))for(const [k,v] of Object.entries(raw.states))if(validLevel(Number(k))&&String(Number(k))===k&&record(v)){const clean={hintIndex:Math.floor(cleanNumber(v.hintIndex,0,1e6,0))};for(const flag of stateFlags)if(typeof v[flag]==='boolean')clean[flag]=v[flag];base.states[k]=clean;}
 base.ledger=Array.isArray(raw.ledger)?raw.ledger.filter(x=>record(x)&&typeof x.label==='string'&&typeof x.amount==='number'&&Number.isFinite(x.amount)&&Math.abs(x.amount)<=1e9).map(x=>({day:cleanNumber(x.day,0,10000,0),label:x.label,amount:x.amount})):[];
 if(!base.ledger.some(x=>x.amount>0))base.ledger.unshift(...base.history.filter(x=>x.amount>0).map(x=>({day:0,label:'Prior campaign income',amount:x.amount})));
 base.won=raw.won===true&&base.completed.length===missions.length;
 if(typeof raw.currentView==='string'&&document.getElementById(raw.currentView)?.classList.contains('screenview'))base.currentView=raw.currentView;
 const result=fAttach(base,raw,live);result.history=p8IncomeHistory(result.history);return result;
}
// Stage 2 storage projection. Keep the schema-1 shape, all income history,
 // all financial journals/checkpoints, draft source and the recent command ring.
 // Only the duplicate zero-value command rows and explicit inactive flags are
 // redundant; a missing flag is already interpreted as incomplete by the game.
 function p8IncomeHistory(rows){return Array.isArray(rows)?rows.filter(x=>!(x&&x.amount===0&&typeof x.command==='string'&&!Object.hasOwn(x,'level'))):rows;}
 function p8CompactGame(game){
  const out={...game};
  if(Array.isArray(game.history))out.history=p8IncomeHistory(game.history);
  if(record(game.states)){
   out.states=Object.fromEntries(Object.entries(game.states).map(([id,flags])=>[id,record(flags)?Object.fromEntries(Object.entries(flags).filter(([k,v])=>!(stateFlags.has(k)&&v===false))):flags]));
  }
  return out;
 }
 let p8FinanceMemo=null;
 const p8SnapshotMemo=new WeakMap();
 function p8FinanceJSON(st,live){
  if(!live)return JSON.stringify(st);
  // Production fApply replaces the model only after full validation.
  const r=st.run,keys=[st,r,st.checkpoints,r.mode,r.market,r.seed,r.economy.day,r.economy.cash];
  if(p8FinanceMemo&&keys.every((v,i)=>v===p8FinanceMemo.keys[i]))return p8FinanceMemo.json;
  const json=JSON.stringify(st);p8FinanceMemo={keys,json};return json;
 }
 function p8SnapshotJSON(snap,live){
  if(live&&p8SnapshotMemo.has(snap))return p8SnapshotMemo.get(snap);
  const json=JSON.stringify({...snap,game:p8CompactGame(snap.game)});
  if(live)p8SnapshotMemo.set(snap,json);return json;
 }
 function p8CampaignJSON(c,live=false){
  const {finance,finSnapshots,finQuote,...game}=c;
  const base=JSON.stringify(p8CompactGame(game));
  return base.slice(0,-1)+',"finance":'+p8FinanceJSON(finance,live)+',"finSnapshots":['+finSnapshots.map(x=>p8SnapshotJSON(x,live)).join(',')+'],"finQuote":'+JSON.stringify(finQuote??null)+'}';
 }
 function p8BundleJSON(data,live=false){
  return '{"schema":1,"campaign":'+p8CampaignJSON(data.campaign,live)+',"studio":'+JSON.stringify(data.studio)+',"prefs":'+JSON.stringify(data.prefs)+'}';
 }
 function loadSave(){
 let stored=null;try{stored=localStorage.getItem(GUEST_KEYS.campaign)}catch(e){}
 if(stored!==null){try{const raw=JSON.parse(stored);if(!record(raw))throw Error('Invalid save shape');return cleanCampaign(raw)}catch(e){fGuestStorageBlocked=true;console.error('Existing 0.7 save retained:',e);return cleanCampaign(null)}}
 const legacy=safeRead(LEGACY_KEYS.campaign);
 if(legacy&&confirm('Copy your earlier NULL//ACCESS guest campaign into Build 0.7? The original save stays unchanged. New costs apply only from this point.')){try{fCopyLegacy=true;return cleanCampaign(legacy)}catch(e){fCopyLegacy=false;console.error(e)}}
 return cleanCampaign(null)
}
const escapeText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let save=loadSave();
const $=id=>document.getElementById(id);let revisit=0;const active=()=>missions[(revisit||save.level)-1];const state=()=>save.states[active().level]||(save.states[active().level]={pwd:false,ls:false,readWelcome:false,readSecret:false,readLog:false,foundSuspicious:false,answerLog:false,readArchive:false,scanned:false,connected:false,readBanner:false,readBackup:false,analyzedConfig:false,foundKey:false,submittedKey:false,readDebug:false,readIncident:false,isolated:false,resolved:false,readAudit:false,readAppConfig:false,foundService:false,sqlUsers:false,sqlFailed:false,sqlLocked:false,sqlAnalysts:false,pySummary:false,pyTop:false,pyTimeline:false,sqlTransactions:false,sqlFlaggedHigh:false,sqlNorth:false,pyRisk:false,pyExplain:false,pyExport:false,capSql:false,capPython:false,capClosed:false,pyExecutive:false,hintIndex:0});
const files={'/home/rookie/welcome.txt':'WELCOME, OPERATOR.\nYour first job is simple: learn the terminal.\nRemember: inspect first, act second.','/home/rookie/.note':'BONUS CLUE: the first token is TRAINING-ONLY.','/var/log/access.log':'08:01 login=analyst result=success\n08:02 login=ghost_admin result=failed\n08:03 login=ghost_admin result=failed\n08:04 login=service_bot result=success','/var/archives/old-note.txt':'ARCHIVE MARKER: BLUE-CIRCUIT. This is a fictional training artifact.','/etc/banner.txt':'TRAINING NODE // SIMULATED\nSystem owner: cyber-range\nNode ID: TRN-01','/opt/backup/forgotten.cfg':'backup_mode=training\nmarker=BACKUP-EMBER','/home/rookie/app.conf':'service=demo-api\nkey_label=ORBIT-7\nsecret_value=[REDACTED TRAINING VALUE]\nmode=simulation','/tmp/debug.txt':'DEBUG MARKER: TRACE-LANTERN\nNo real secrets are present in this sandbox.','/home/rookie/incident.txt':'INCIDENT IR-204\nAffected mock host: node-04\nRecommended action: isolate the host, then document the response.','/reports/audit-template.txt':'AUDIT TEMPLATE\n1. Incident: IR-204\n2. Action: isolate node-04\n3. Status: training simulation closed.','/data/users.csv':'id,username,role,status\n1,analyst,analyst,active\n2,ghost_admin,admin,locked\n3,service_bot,service,active\n4,analyst2,analyst,active','/data/transactions.csv':'id,amount,region,flagged\nT-100,240,north,no\nT-101,2400,north,yes\nT-102,1800,south,yes\nT-103,95,west,no','/data/events.csv':'08:01 analyst success\n08:02 ghost_admin failed\n08:03 ghost_admin failed\n08:04 ghost_admin failed\n08:05 service_bot success'};
extra.forEach(([name,pay,answer,clue,lang],i)=>{let n=i+11;files['/home/rookie/case'+n+'.txt']=name+'\n'+clue+'\n'+(lang?'Use Developer Studio for the analytical result.':'Evidence marker: '+answer);files['/home/rookie/bonus'+n+'.txt']='Supplementary evidence for '+name;});
save.completed ||= []; save.bonuses ||= []; save.upgrades ||= []; save.states ||= {}; save.history ||= []; save.contractsPaid ||= []; save.commands ||= [];
let cwd='/home/rookie',connectedHost='';
const normalizePath=path=>{const parts=[];for(const bit of path.split('/')){if(!bit||bit==='.')continue;if(bit==='..')parts.pop();else parts.push(bit)}return '/'+parts.join('/')};
const resolvePath=path=>normalizePath(path.startsWith('/')?path:cwd+'/'+path);
// A small quoted-token parser for simulated file commands, not a real shell.
// No shell execution, regex evaluation, network access, or file-system access.
function simTokens(text){
 const tokens=[];let token='',quote='',started=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quote){if(ch===quote){quote='';}else if(ch==='\\'&&quote==='"'&&(text[i+1]==='"'||text[i+1]==='\\')){token+=text[++i];}else token+=ch;continue;}
  if(ch==="'"||ch==='"'){quote=ch;started=true;continue;}
  if(/\s/.test(ch)){if(started){tokens.push(token);token='';started=false;}continue;}
  if(ch==='\\'&&i+1<text.length)token+=text[++i];else token+=ch;started=true;
 }
 if(quote)throw Error('Unclosed quote. Use matching single or double quotes.');
 if(started)tokens.push(token);
 return tokens;
}
function simGrepArgs(args){
 const rest=[];let numbered=false,whole=false,options=true;
 for(const item of args){
  if(options&&item==='--'){options=false;continue;}
  if(options&&item.startsWith('-')&&item!=='-'){
   if(item==='--line-number')numbered=true;
   else if(item==='--word-regexp')whole=true;
   else if(item==='--ignore-case'||item==='--fixed-strings'){}
   else if(/^-[inFw]+$/.test(item)){if(item.includes('n'))numbered=true;if(item.includes('w'))whole=true;}
   else throw Error('Unsupported grep option '+item+'. Supported: -i, -n, -F, -w (literal text, case-insensitive).');
   continue;
  }
  options=false;rest.push(item);
 }
 return {rest,numbered,whole};
}
function simGrepPathReady(preceding){
 try{const t=simTokens(preceding);return t[0]?.toLowerCase()==='grep'&&simGrepArgs(t.slice(1)).rest.length===1;}catch{return false;}
}
function simLiteralMatches(line,word,whole){
 const text=line.toLowerCase(),needle=word.toLowerCase();
 if(!whole)return text.includes(needle);
 for(let at=text.indexOf(needle);at!==-1;at=text.indexOf(needle,at+1)){
  if(!/\w/.test(text[at-1]||'')&&!/\w/.test(text[at+needle.length]||''))return true;
 }
 return false;
}
function isEvidenceMission(m){return m.level>=11&&!m.lang;}
function evidenceHints(m){
 return [
  'Part 1: read the current case file with cat '+m.path+'.',
  'Part 2: use grep SEARCH_TEXT FILE to display a matching line from the case file. Reading with cat or searching the wrong file does not validate this step.',
  'Find the line labelled Evidence marker. You can search for the observed identifier, or for the label itself. Put search phrases containing spaces in quotes.',
  'Try grep "Evidence marker" '+m.path+' — this displays the evidence line without assuming its value.',
  'If the result does not validate, read the case file first, use its full path, and check that grep returned the Evidence marker line (not merely the title or clue). -i and -n are supported.',
  'Part 3: use submit followed by only the identifier written after Evidence marker: in the returned line. Do not include the label or a line number.'
 ];
}
function evidenceHintIndex(m,step,prior){
 if(!isEvidenceMission(m))return prior;
 return step===0?0:step===1?Math.min(4,Math.max(1,prior)):5;
}
function evidenceGrepFeedback(m,s,path,matches){
 if(!isEvidenceMission(m)||s.caseProof)return;
 if(path!==m.path){line('Part 2 still incomplete: search the current case file, '+m.path+'.','warn');return;}
 if(!s.caseRead){line('Part 1 still incomplete: read the file first with cat '+m.path+', then repeat the grep search.','warn');return;}
 const marker='Evidence marker: '+m.answer;
 if(matches.some(row=>row.trim()===marker)){
  s.caseProof=true;
  line('Part 2 verified: the evidence line was found. Submit only the identifier after Evidence marker: to complete Part 3.','info');
 }else line('Part 2 still incomplete: your search did not return the Evidence marker line. Try grep "Evidence marker" '+m.path+'.','warn');
}
function evidenceSubmitFeedback(m,s,arg){
 if(!s.caseRead)return 'Part 1 is still incomplete. Read '+m.path+' with cat first.';
 if(!s.caseProof)return m.lang?'Part 2 is still incomplete. Open Code Studio and Run & validate your '+m.lang.toUpperCase()+' solution.':'Part 2 is still incomplete. Use grep "Evidence marker" '+m.path+' and confirm the evidence line.';
 if(!arg.trim())return 'Part 3: type submit followed by the recovered identifier.';
 return 'Part 3: the submitted value does not match the verified evidence. Enter only the identifier or result, without a label or line number.';
}

// Stage 1: synchronous command batching. Only presentation is coalesced;
 // existing direct financial/account checkpoint writes still run synchronously.
 let p7CommandDepth=0,p7RenderPending=false;
 const p7ViewKeys=new Map();
 function p7Refresh(name,keys,update){
  const prior=p7ViewKeys.get(name);
  if(prior&&prior.length===keys.length&&keys.every((v,i)=>Object.is(v,prior[i])))return false;
  update();p7ViewKeys.set(name,keys);return true;
 }
 function p7FinanceKeys(){
  const r=fStage(),e=r.economy,quote=fQuoteSummary();
  return [save,save.finance,r.mode,r.market,r.seed,e.day,e.cash,e.completed,r.status,
   save.level,taskDone(missions[save.level-1]),quote?.p.quest,quote?.fee,quote?.rental,quote?.p.rentalAccepted,
   save.finSnapshots.length,save.completed.join(','),save.seen.join(','),fFinanceMessage];
 }
 function p7RefreshFinance(){
  // The financial engine is not memoized: only its projected presentation is.
  // Bank and recovery input/selection handlers still directly refresh their own views.
  if(!p7Refresh('finance',p7FinanceKeys(),fRenderFinance))rcRefresh();
 }
 let p8SavePending=false,p8GuestPayload=null;
 function persist(){
  if(accountHydrating)return;
  if(p7CommandDepth){p8SavePending=true;return;}
  p8SavePending=false;
  try{
   if(accountSlot){window.NullAccountCheckpoint?.();return;}
   if(fGuestStorageBlocked){$('saveState').textContent='damaged checkpoint retained · session only';return;}
   const payload=p8CampaignJSON(save,true);
   if(payload!==p8GuestPayload||localStorage.getItem(GUEST_KEYS.campaign)!==payload){
    localStorage.setItem(GUEST_KEYS.campaign,payload);p8GuestPayload=payload;
   }
   $('saveState').textContent='saved locally';
  }catch(e){p8GuestPayload=null;$('saveState').textContent='session only'}
 }
// Keep the most recent output visible; a separate bounded, memory-only archive
 // permits exporting earlier lines without retaining thousands of live DOM nodes.
 const p7ScrollbackLimit=400,p7ArchiveLimit=4000;
 let p7Lines=[],p7Log=[],p7Omitted=0;
 let qeFollowOutput=true;
 function p7FlushTerminal(){
  if(!p7Lines.length)return;
  const t=$('terminal'),batch=p7Lines;p7Lines=[];
  t.append(...batch);
  while(t.children.length>p7ScrollbackLimit)t.removeChild(t.firstElementChild);
  if(qeFollowOutput)t.scrollTop=t.scrollHeight;
 }
 function p7ClearTerminal(resetArchive=false){
  p7Lines=[];$('terminal').replaceChildren();
  if(resetArchive){p7Log=[];p7Omitted=0;}
 }
 function line(txt,cls=''){
  const el=document.createElement('div');el.className='line '+cls;el.textContent=txt;
  p7Log.push(String(txt??''));
  if(p7Log.length>p7ArchiveLimit){p7Log.shift();p7Omitted++;}
  p7Lines.push(el);
  if(!p7CommandDepth)p7FlushTerminal();
 }
 function p7TerminalExport(){
  const header='NULL//ACCESS — current-session terminal log'+(p7Omitted?' ('+p7Omitted+' older entries omitted)':'');
  const blob=new Blob([header+'\n\n'+p7Log.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='NULL_ACCESS_terminal_log.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('p7ExportTerminal').onclick=p7TerminalExport;
function printWelcome(){line('NULL//ACCESS terminal v0.8E DEV','info');line('Simulated shell ready. No real network access is available.','dim');line('Type help to view commands, or begin with pwd.','dim');line('');announceMission();}
function announceMission(){const m=active();toast('NEW OPERATION // LEVEL '+String(m.level).padStart(2,'0'),m.title+' — '+m.desc,'mission');if(!save.bonuses.includes(m.level))toast('BONUS OBJECTIVE AVAILABLE',m.bonusTitle+' · Earn an extra $'+m.bonus,'bonus');line('NEW OPERATION // LEVEL '+String(m.level).padStart(2,'0')+': '+m.title,'info');line(m.desc,'dim');if(m.brief)line('BRIEFING // '+m.brief,'dim');line('HINT AVAILABLE: type hint for a graduated clue; repeat it for a more direct hint.','warn');m.steps.forEach((x,i)=>line('['+(x.test(save.states[m.level]||{})?'✓':' ')+'] '+(i+1)+'. '+uiObjectiveLabel(m,x)));line('BONUS: '+m.bonusTitle+' (+$'+m.bonus+')','warn');line('');}
function toast(title,message,type='mission'){uiToast(title,message,type)}
function currentSteps(){return active().steps}
function taskDone(m){return m.steps.every(x=>x.test(save.states[m.level]||{}))}
function setView(view){if(!document.getElementById(view)?.classList.contains('screenview'))return;document.querySelectorAll('.screenview').forEach(x=>x.classList.toggle('active',x.id===view));document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));save.currentView=view;persist();}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
const dictionaryItems=[
{cmd:'help',category:'Basics',syntax:'help',desc:'List the commands available in this simulation.',example:'help'},
{cmd:'pwd',category:'Files & folders',syntax:'pwd',desc:'Print the current working directory.',example:'pwd'},
{cmd:'ls',category:'Files & folders',syntax:'ls',desc:'List files in the current simulated folder.',example:'ls'},
{cmd:'cd',category:'Files & folders',syntax:'cd DIRECTORY',desc:'Move into a simulated directory. Use an absolute path or a relative path.',example:'cd /var/log'},
{cmd:'cat',category:'Files & folders',syntax:'cat FILE',desc:'Read a text file.',example:'cat welcome.txt'},
{cmd:'grep',category:'Search',syntax:'grep [-i -n -F -w] WORD FILE',desc:'Find literal text in a file (case-insensitive). Quote phrases containing spaces. -n shows line numbers, -w matches whole words, -F uses literal text.',example:'grep failed /var/log/access.log'},
{cmd:'find',category:'Search',syntax:'find WORD',desc:'Search all simulated training files for a word or filename.',example:'find demo-api'},
{cmd:'scan',category:'Network simulation',syntax:'scan HOST',desc:'Inspect services on a fictional host. No packets leave the game.',example:'scan training-node'},
{cmd:'connect',category:'Network simulation',syntax:'connect HOST',desc:'Open a simulated session after scanning the training host.',example:'connect training-node'},
{cmd:'analyze',category:'Forensics',syntax:'analyze FILE',desc:'Use the installed Forensics Suite to inspect a supported training file.',example:'analyze app.conf'},
{cmd:'submit',category:'Mission actions',syntax:'submit CODE',desc:'Submit a proof token requested by the current mission.',example:'submit CODE'},
{cmd:'isolate',category:'Mission actions',syntax:'isolate HOST',desc:'Isolate a fictional incident host after reading the incident brief.',example:'isolate node-04'},
{cmd:'hint',category:'Mission actions',syntax:'hint',desc:'Reveal a hint for the next incomplete objective.',example:'hint'},
{cmd:'status',category:'Operator',syntax:'status',desc:'Show level, wallet, reputation and completed operations.',example:'status'},
{cmd:'history',category:'Operator',syntax:'history',desc:'Review commands entered in this session.',example:'history'},
{cmd:'whoami',category:'Operator',syntax:'whoami',desc:'Show the current simulated operator identity.',example:'whoami'},
{cmd:'man',category:'Reference',syntax:'man COMMAND',desc:'Show a short manual entry for a supported command.',example:'man grep'},
{cmd:'sql',category:'Databases / SQL',syntax:'sql SELECT columns FROM table WHERE column = value',desc:'Run a safe, read-only query against fictional users and transactions tables. Supports SELECT, WHERE, AND, *, and a small allowlist of fields.',example:'sql SELECT username, status FROM users WHERE status = failed'},
{cmd:'python',category:'Python / Analytics',syntax:'python SCRIPT.py',desc:'Run a mission Python file. View and edit the complete source in Code Studio → Mission Python files. Edited files run live; unchanged files have an offline training fallback.',example:'python summarize_logs.py'},
{cmd:'SELECT',category:'Databases / SQL',syntax:'SELECT username, status FROM users WHERE status = failed',desc:'SQL selects columns from a table; WHERE filters rows. Prefix SQL statements with sql in the game terminal.',example:'sql SELECT * FROM users'},
{cmd:'WHERE',category:'Databases / SQL',syntax:'WHERE status = failed AND role = admin',desc:'Filter query results. The sandbox supports equality filters and AND combinations for teaching.',example:'sql SELECT username FROM users WHERE role = analyst'},
{cmd:'GROUP BY',category:'Databases / SQL',syntax:'SELECT region, COUNT(*) FROM transactions GROUP BY region',desc:'Conceptual reference for grouping rows. GROUP BY is explained here; the current simulator supports only simple SELECT/WHERE queries.',example:'sql SELECT id, amount, region FROM transactions WHERE flagged = yes'},
{cmd:'Python variables',category:'Python / Coding',syntax:'failed_count = 3',desc:'Variables give names to values. Python uses indentation to group code blocks.',example:'python summarize_logs.py'},
{cmd:'Python loops',category:'Python / Coding',syntax:'for event in events: print(event)',desc:'A for-loop processes each item in a sequence. In Code Studio, open the mission Python files and inspect or modify the loops.',example:'python timeline.py'},
{cmd:'Python functions',category:'Python / Coding',syntax:'def score_event(failed, privileged): return failed * 2 + privileged * 3',desc:'Functions package reusable logic. The risk lab uses this simple formula as a teaching example.',example:'python risk_score.py'}
];
function renderDictionary(filter=''){const host=$('dictionaryEntries');if(!host)return;const q=filter.trim().toLowerCase();const rows=dictionaryItems.filter(x=>(x.cmd+' '+x.category+' '+x.syntax+' '+x.desc+' '+x.example).toLowerCase().includes(q));host.innerHTML=rows.map(x=>`<div class="upgrade"><div class="tag">${x.category}</div><h4 style="margin-top:8px">${x.cmd}</h4><code>${x.syntax}</code><p>${x.desc}</p><button type="button" data-example="${x.cmd}">Try example</button></div>`).join('')||'<p class="dim">No matching commands. Try a simpler search.</p>';host.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{const item=dictionaryItems.find(x=>x.cmd===b.dataset.example);setView('game');$('command').value=item.example;$('command').focus();line('DICTIONARY // Loaded example: '+item.example,'dim')}));}
$('dictSearch')?.addEventListener('input',e=>renderDictionary(e.target.value));renderDictionary();document.querySelectorAll('[data-load-command]').forEach(b=>b.addEventListener('click',()=>{setView('game');$('command').value=b.dataset.loadCommand;$('command').focus()}));
function render(){
 if(p7CommandDepth){p7RenderPending=true;return;}
 renderCampaign();
 // data-goto buttons are static in this build. Wire once rather than during
 // each terminal command; dynamic mission/finance controls have their own handlers.
 p7Refresh('goto',[],()=>document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=()=>setView(b.dataset.goto)}));
 const m=active(),s=state();$('cash').textContent='$'+save.cash.toLocaleString();$('rep').textContent=save.rep;$('rank').textContent=save.rep>=1200?'RANGE SPECIALIST':save.rep>=500?'OPERATOR':save.rep>=150?'FIELD TECH':'SCRIPT KIDDIE';$('activeTitle').textContent=m.title;$('activeDesc').textContent=m.desc;$('levelValue').textContent=String(m.level).padStart(2,'0');$('levelName').textContent=m.name;$('hardware').textContent='Tier '+(1+save.upgrades.filter(x=>['ram','cpu'].includes(x)).length);$('software').textContent=save.upgrades.includes('net')?'Advanced network toolkit':save.upgrades.includes('suite')?'Forensics suite installed':'Basic toolkit';let done=m.steps.filter(x=>x.test(s)).length;$('progressText').textContent=done+' / '+m.steps.length+' main objectives';$('progressBar').style.width=(done/m.steps.length*100)+'%';


if(uiSetMarkup('upgradeGrid',upgrades.map(u=>{let bought=save.upgrades.includes(u.id);return `<div class="upgrade"><h4>${u.name}</h4><p>${u.desc}</p><div class="price">$${u.price} · ${u.kind.toUpperCase()}</div><p class="dim">Upkeep: $${E.UPGRADE[u.id].week}/week · Rental: $${E.RENTAL[u.id].price} per relevant quest</p><div class="actions"><button data-buy="${u.id}" ${bought||save.cash<u.price||B.arrears(fCash())||!fActive()?'disabled':''}>${bought?'INSTALLED':'Purchase'}</button></div></div>`}).join('')))$('upgradeGrid').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy));
if(uiSetMarkup('contractGrid',contracts.map(c=>{const paid=save.contractsPaid.includes(c.id),available=save.level>=c.requires;const done=[1,2,3,4,5].some(n=>c.test(save.states[n]||{}));return `<div class="upgrade"><h4>${c.name}</h4><p>${c.desc}</p><div class="dim">${c.objective}</div><div class="price">Reward: $${c.pay}</div><div class="actions"><button data-contract-hint="${c.id}" ${paid||!available?'disabled':''}>${paid?'CLAIMED':!available?'LOCKED':'Show Contract Hint'}</button><button data-claim="${c.id}" ${paid||!available||!done?'disabled':''}>${paid?'PAID':done?'Claim Reward':'Complete Objective'}</button></div></div>`}).join(''))){$('contractGrid').querySelectorAll('[data-contract-hint]').forEach(b=>b.onclick=()=>{const c=contracts.find(x=>x.id===b.dataset.contractHint);setView('game');line('CONTRACT INTEL // '+c.name+': '+c.clue,'warn')});$('contractGrid').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>claimContract(b.dataset.claim));;}
p7Refresh('feed',[],()=>{const feedItems=[['RANGE BULLETIN','New database case published: query the users table to identify the locked training account.','SQL LAB'],['MARKET WATCH','Forensics Suite demand rising. Optional contracts can fund new tools.','ECONOMY'],['THREAT INTEL','Suspicious account activity appears in synthetic access logs. No live threat data is used.','CASE FILE'],['PYTHON LAB','Automation challenge available: summarize failed events and find the top account.','TRAINING'],['SYSTEM STATUS','Sandbox integrity: nominal. All hosts and datasets are fictional.','SYSTEM']];$('feedGrid').innerHTML=feedItems.map((x,i)=>`<article class="feed-card"><div class="tag">${x[2]} · ${String(i+1).padStart(2,'0')}</div><h4 style="margin-top:9px">${x[0]}</h4><p>${x[1]}</p></article>`).join('');});
uiSetMarkup('profileData',`<p><span class="label">Operator</span><br><b>${escapeText(operatorAlias)}</b></p><p><span class="label">Rank</span><br><b>${$('rank').textContent}</b></p><p><span class="label">Lifetime earnings</span><br><b>$${save.history.reduce((a,x)=>a+x.amount,0).toLocaleString()}</b></p><p><span class="label">Completed operations</span><br><b>${save.completed.length} / ${missions.length}</b></p><p><span class="label">Bonus objectives</span><br><b>${save.bonuses.length}</b></p><p><span class="label">Installed upgrades</span><br><b>${save.upgrades.length}</b></p>`);
uiRenderAll();persist();}
function finishCheck(){fFinish()}
function claimContract(id){return fClaim(id)}
function buy(id){return fBuy(id)}
function hint(){
 const m=active(),s=state(),n=m.steps.findIndex(x=>!x.test(s));
 if(n<0){
  const hintText=save.bonuses.includes(m.level)?'All objectives and the bonus are complete. Return to the active mission.':m.bonusHint;
  uiBonusHint={level:m.level,text:hintText};line('BONUS HINT // '+hintText,'warn');$('quickHint').textContent=hintText;return;
 }
 uiBonusHint=null;
 const h=uxHintReveal(m,s,n);s.hintIndex=Math.min(1e6,(s.hintIndex||0)+1);
 line('STEP '+(n+1)+' · HINT '+h.count+'/'+h.total+' // '+h.text,'warn');
 // Existing callers update the task board; the terminal command batches its render.
 $('quickHint').textContent=h.text;persist();
}
function run(raw){
  const before=obCurrent();p7CommandDepth++;
  try{return p7RunCommand(raw);}
  finally{
   if(--p7CommandDepth===0){
    try{p7FlushTerminal();
     if(p7RenderPending){p7RenderPending=false;render();}obAfterCommand(before,raw);
    }finally{if(p8SavePending)persist();}
   }
  }
 }
 function p7RunCommand(raw){const cmd=raw.trim();if(!cmd)return;if(!fActive()){line('Campaign is locked. Review Finance for checkpoint recovery or final results.','warn');setView('campaign');return;}const m=active(),st=state();if(m.level>=11&&/^submit(?:\s|$)/i.test(cmd)){let value='';try{const args=simTokens(cmd).slice(1);if(args.length===1)value=args[0];}catch{}if(st.caseRead&&st.caseProof&&value.toLowerCase()===m.answer.toLowerCase()){st.caseClosed=true;line('Evidence accepted. Part 3 verified.','info');finishCheck();return;}}line('rookie@node:~$ '+cmd,'prompt');/* command history is recorded once, in save.commands */const s=state(),parts=cmd.split(/\s+/),c=parts[0].toLowerCase(),arg=parts.slice(1).join(' ');save.commands.push(cmd);if(save.commands.length>100)save.commands.shift();const finish=(text,cls='')=>{line(text,cls);finishCheck()};
switch(c){case'help':line('COMMANDS: help, man COMMAND, whoami, history, pwd, ls, cd DIR, cat FILE, grep WORD FILE, find WORD, scan HOST, connect HOST, analyze FILE, submit CODE, isolate HOST, sql SELECT ... FROM users|transactions, python SCRIPT.py, hint, tasks, contracts, status, clear','info');line('All paths, hosts and results are simulated. Use Intel Hub for details.','dim');break;
case'pwd':s.pwd=true;finish(cwd,'info');break;
case'whoami':line(operatorAlias+'  //  local sandbox operator','info');break;
case'history':line(save.commands.map((x,i)=>String(i+1).padStart(3,' ')+'  '+x).join('\n')||'No command history yet.','info');break;
case'man':{const docs={ls:'ls [DIR] — list known files in the simulated current directory',pwd:'pwd — print the simulated working directory',cd:'cd DIR — change to a known simulated directory',cat:'cat FILE — read a simulated text file',grep:'grep [-i -n -F -w] WORD FILE — find literal matching lines (case-insensitive). Quote phrases, e.g. grep "Evidence marker" case16.txt. -n shows line numbers; -w matches whole words.',find:'find WORD — search training files for a word',scan:'scan training-node — inspect the mock host service list',connect:'connect training-node — connect after a successful scan',analyze:'analyze app.conf — inspect the demo config (owned or authorized rental)',submit:'submit CODE — submit a mission proof token',isolate:'isolate node-04 — isolate the mock incident host',python:'python SCRIPT.py — run an editable training file; python --live SCRIPT.py forces live execution. See Code Studio.'};line(docs[(parts[1]||'').toLowerCase()]||'No manual entry. Try: man ls, man grep, man scan, or help.','info');break}
case'ls':{const args=parts.slice(1),all=args.some(x=>x.startsWith('-')&&x.includes('a')),target=resolvePath(args.find(x=>!x.startsWith('-'))||'.'),prefix=target==='/'?'/':target+'/';const names=[...new Set(Object.keys(files).filter(f=>f.startsWith(prefix)).map(f=>f.slice(prefix.length).split('/')[0]))].filter(n=>all||!n.startsWith('.'));if(target==='/home/rookie')s.ls=true;finish(names.join('\n')||'No files listed.','info');break;}
case'cd':{const p=resolvePath(arg);const dirs=[...new Set(Object.keys(files).flatMap(f=>f.split('/').slice(1,-1).map((_,i)=>'/'+f.split('/').slice(1,i+2).join('/')))), '/'];if(dirs.includes(p)){cwd=p;line(cwd,'info')}else line('Directory not found in this simulation.','error');break}
case'cat':{let args;try{args=simTokens(cmd).slice(1);}catch(e){line(e.message,'warn');break;}if(args.length!==1||!args[0]){line('Usage: cat FILE. Quote a path if it contains spaces.','warn');break;}const path=resolvePath(args[0]);let content=files[path];if(!Object.hasOwn(files,path)){line('File not found: '+path,'error');break}if(m.level>=11){if(path===m.path){s.caseRead=true;if(isEvidenceMission(m)&&!s.caseProof)line('Part 1 verified. Next, use grep to display the Evidence marker line.','info');}if(path==='/home/rookie/bonus'+m.level+'.txt')s.caseBonus=true;}if(path.endsWith('welcome.txt'))s.readWelcome=true;if(path.endsWith('app.conf'))s.readAppConfig=true;if(path.endsWith('.note'))s.readSecret=true;if(path.endsWith('access.log'))s.readLog=true;if(path.endsWith('old-note.txt'))s.readArchive=true;if(path.endsWith('banner.txt'))s.readBanner=true;if(path.endsWith('forgotten.cfg'))s.readBackup=true;if(path.endsWith('debug.txt'))s.readDebug=true;if(path.endsWith('incident.txt'))s.readIncident=true;if(path.endsWith('audit-template.txt'))s.readAudit=true;finish(content,'info');break}
case'find':{const q=arg.toLowerCase();if(!q){line('Usage: find WORD','warn');break}const matches=Object.entries(files).filter(([path,content])=>path.toLowerCase().includes(q)||content.toLowerCase().includes(q)).map(([path,content])=>path+': '+(content.split('\n').find(x=>x.toLowerCase().includes(q))||'[path match]'));line(matches.join('\n')||'No matches found in the training files.','info');if(q==='demo-api')s.foundKey=true;finishCheck();break}
case'grep':{let parsed;try{parsed=simGrepArgs(simTokens(cmd).slice(1));}catch(e){line(e.message,'warn');break;}
const {rest,numbered,whole}=parsed;if(rest.length!==2||!rest[0]||!rest[1]){line('Usage: grep [-i -n -F -w] WORD FILE. Quote phrases containing spaces, e.g. grep "Evidence marker" case16.txt.','warn');break;}
const [word,path]=rest,full=resolvePath(path);if(!Object.hasOwn(files,full)){line('File not found: '+full,'error');if(isEvidenceMission(m)&&!s.caseProof)line('Current case file: '+m.path,'warn');break;}
const content=files[full],rows=content.split('\n').map((text,i)=>({text,n:i+1})).filter(row=>simLiteralMatches(row.text,word,whole)),matches=rows.map(row=>row.text);
line(rows.map(row=>numbered?row.n+':'+row.text:row.text).join('\n')||'No matches found.','info');
evidenceGrepFeedback(m,s,full,matches);
if(full==='/var/log/access.log'){if(s.readLog&&c7RepeatedFailures(matches)){s.foundSuspicious=true;if(m.level===2)line('Objective verified: repeated failed login entries isolated. Compare the account names and submit the repeated username.','info');}else if(m.level===2){line(s.readLog?'This filter must isolate two or more failed entries for the same account. Try grep failed /var/log/access.log.':'Read /var/log/access.log with cat before filtering.','warn');}}
if(full.endsWith('app.conf')&&word.toLowerCase()==='orbit-7')s.foundKey=true;if(full.endsWith('app.conf')&&word.toLowerCase()==='demo-api')s.foundService=true;finishCheck();break}
case'scan':if(arg!=='training-node'){line('Unknown host. Try training-node.','warn');break}if(1+save.upgrades.filter(x=>['ram','cpu'].includes(x)).length<1){line('Insufficient hardware tier.','error');break}s.scanned=true;finish('training-node [SIMULATED]\nPORT 22/tcp  mock-ssh  OPEN\nPORT 80/tcp  demo-http OPEN\nNo packets left the game sandbox.','info');break;
case'connect':if(arg!=='training-node'||!s.scanned){line('Host not available. Scan training-node first.','error');break}connectedHost=arg;s.connected=true;finish('Connected to training-node [SIMULATED SESSION].\nRemote shell is a fictional game environment.','info');break;
case'analyze':if(!save.upgrades.includes('suite')&&m.level===4&&!save.completed.includes(4)&&!fAcceptRental()){line('Authorize a Forensics Suite rental in Finance or purchase it first.','warn');break}if(arg==='app.conf'){s.analyzedConfig=true;finish('Analysis: service=demo-api\nkey_label=ORBIT-7\nsecret_value=[REDACTED TRAINING VALUE]\nRecommended next step: search for ORBIT-7.','info')}else line('No analysis profile for that file.','warn');break;
case'submit':if(m.level>=11){line(evidenceSubmitFeedback(m,s,arg),'warn');break;}if(arg.toLowerCase()==='ghost_admin'&&s.readLog&&s.foundSuspicious){s.answerLog=true;finish('Account identified correctly.','info')}else if(arg==='ORBIT-7'&&s.analyzedConfig&&s.foundKey){s.submittedKey=true;finish('Training key label accepted. No real credential was used.','info')}else if(arg==='IR-204'&&s.readIncident&&s.isolated){s.resolved=true;finish('Incident response accepted. Mock incident closed.','info')}else if(arg==='CASE-10'&&s.capSql&&s.capPython){s.capClosed=true;finish('CASE-10 accepted. Capstone training case closed.','info')}else line('Submission rejected. Check the objective clues and prerequisite steps.','error');break;
case'isolate':if(arg==='node-04'&&s.readIncident){s.isolated=true;finish('node-04 isolated in simulation. No real system was changed.','info')}else line('Cannot isolate host. Read incident.txt and use: isolate node-04','error');break;
case'sql':{const query=arg.trim().replace(/;$/,'');const q=query.toLowerCase().replace(/\s+/g,' ');if(!/^select\s+/.test(q)){line('SQL ERROR: this training console accepts read-only SELECT queries only.','error');break}let table='';if(/\bfrom users\b/.test(q))table='users';else if(/\bfrom transactions\b/.test(q))table='transactions';else{line('SQL ERROR: unknown table. Available tables: users, transactions.','error');break}const rows=table==='users'?[{id:'1',username:'analyst',role:'analyst',status:'active',account_state:'active'},{id:'2',username:'ghost_admin',role:'admin',status:'failed',account_state:'locked'},{id:'3',username:'service_bot',role:'service',status:'active',account_state:'active'},{id:'4',username:'analyst2',role:'analyst',status:'active',account_state:'active'}]:[{id:'T-100',amount:'240',region:'north',flagged:'no'},{id:'T-101',amount:'2400',region:'north',flagged:'yes'},{id:'T-102',amount:'1800',region:'south',flagged:'yes'},{id:'T-103',amount:'95',region:'west',flagged:'no'}];let filtered=rows;const where=q.split(/\swhere\s/)[1];if(where){const clauses=where.split(/\s+and\s+/);filtered=filtered.filter(row=>clauses.every(cl=>{const m=cl.match(/([a-z_]+)\s*(=|>)\s*['"]?([a-z0-9_-]+)['"]?/);if(!m)return false;const value=String(row[m[1]]||'');return m[2]==='>'?Number(value)>Number(m[3]):value.toLowerCase()===m[3].toLowerCase()}))}const select=q.match(/^select\s+(.+?)\s+from\s+/);let cols=select?select[1].split(',').map(x=>x.trim()):['*'];if(cols.length===1&&cols[0]==='*')cols=Object.keys(rows[0]);else if(cols.some(c=>!Object.keys(rows[0]).includes(c))){line('SQL ERROR: unknown column. Try SELECT * to inspect available fields.','error');break}line(cols.join(' | '),'info');filtered.forEach(r=>line(cols.map(c=>r[c]).join(' | ')));line(`(${filtered.length} rows returned from simulated ${table})`,'dim');if(table==='users'){s.sqlUsers=true;if(where&&/status\s*=\s*['"]?failed/.test(where))s.sqlFailed=true;if(where&&/account_state\s*=\s*['"]?locked/.test(where)&&filtered.some(r=>r.username==='ghost_admin')){s.sqlLocked=true;s.capSql=true;}if(where&&/role\s*=\s*['"]?analyst/.test(where)&&filtered.length)s.sqlAnalysts=true;if(!where&&q.includes('select'))s.sqlUsers=true}if(table==='transactions'){s.sqlTransactions=true;if(where&&/flagged\s*=\s*['"]?yes/.test(where)&&/amount\s*>\s*1000/.test(where)&&filtered.length)s.sqlFlaggedHigh=true;if(where&&/flagged\s*=\s*['"]?yes/.test(where)&&/region\s*=\s*['"]?north/.test(where)&&filtered.length)s.sqlNorth=true}finishCheck();break}
case'python':c8TerminalPython(arg);break;
case'tasks':setView('tasks');line('Task Board opened. Choose any unlocked objective to review it.','info');break;case'contracts':setView('contracts');line('Contract Exchange opened.','info');break;case'hint':hint();break;case'status':line(`LEVEL ${save.level} · $${save.cash} · ${save.rep} REP · ${save.completed.length}/${missions.length} operations complete`,'info');break;case'clear':p7ClearTerminal();break;default:line(`Command not found: ${c}. Type help for available commands.`,'error')}
render()}
let historyCursor=save.commands.length;
$('command').addEventListener('keydown',c8Key);
function executeCommand(){const input=$('command');const value=input.value;if(!value.trim()){input.focus();return}try{run(value)}catch(err){line('INTERNAL GAME ERROR: '+(err&&err.message?err.message:'command failed'),'error');line('Your save was kept where possible. Try another command or reload the game.','dim');console.error(err)}input.value='';c8CloseComplete();historyCursor=save.commands.length;if(save.currentView==='game'&&!$('story05').open)input.focus()}
$('commandForm').addEventListener('submit',e=>{e.preventDefault();executeCommand()});

$('hintBtn').onclick=()=>{setView('game');hint();uiRenderMission()};$('reset').onclick=()=>{if(confirm('Reset all progress, cash and upgrades?')){studioStop('Runtime reset');save=cleanCampaign(null);fGuestStorageBlocked=false;revisit=0;historyCursor=0;uiResetPresentation();obPrepareIntro();storyQueue=[1];showStory(0);cwd='/home/rookie';connectedHost='';p7ClearTerminal(true);printWelcome();render();setView('game')}};

const c8Library={"scripts":{"summarize_logs.py":{"quest":7,"flag":"pySummary","description":"Count total, failed and successful logins.","code":"# Read all fictional events and count the outcomes.\nimport csv\n\nwith open(\"events.csv\", newline=\"\") as file:\n    events = list(csv.DictReader(file))\n\nfailed = sum(row[\"status\"] == \"failed\" for row in events)\nsuccess = sum(row[\"status\"] == \"success\" for row in events)\nprint(\"LOG SUMMARY\")\nprint(f\"Total events: {len(events)}\")\nprint(f\"Failed events: {failed}\")\nprint(f\"Success events: {success}\")\n","expected":["LOG SUMMARY\nTotal events: 5\nFailed events: 3\nSuccess events: 2","LOG SUMMARY\nTotal events: 6\nFailed events: 5\nSuccess events: 1","LOG SUMMARY\nTotal events: 4\nFailed events: 2\nSuccess events: 2"]},"top_account.py":{"quest":7,"flag":"pyTop","description":"Group failures by username and identify the leading account.","code":"# Counter counts how often each failed username appears.\nimport csv\nfrom collections import Counter\n\nwith open(\"events.csv\", newline=\"\") as file:\n    counts = Counter(row[\"username\"] for row in csv.DictReader(file)\n                     if row[\"status\"] == \"failed\")\nprint(\"TOP FAILED ACCOUNT\")\nif counts:\n    username, total = counts.most_common(1)[0]\n    print(f\"{username} — {total} failed events\")\n    print(\"Recommendation: investigate account state\")\nelse:\n    print(\"No failed events\")\n","expected":["TOP FAILED ACCOUNT\nghost_admin — 3 failed events\nRecommendation: investigate account state","TOP FAILED ACCOUNT\nrelay_02 — 4 failed events\nRecommendation: investigate account state","TOP FAILED ACCOUNT\noperator — 2 failed events\nRecommendation: investigate account state"]},"timeline.py":{"quest":7,"flag":"pyTimeline","description":"Sort login records by timestamp.","code":"# Sorting fixed-width HH:MM strings orders them chronologically.\nimport csv\n\nwith open(\"events.csv\", newline=\"\") as file:\n    events = sorted(csv.DictReader(file), key=lambda row: row[\"time\"])\n\nprint(\"TIMELINE\")\nprint(\" → \".join(f'{r[\"time\"]} {r[\"username\"]} {r[\"status\"]}'\n                 for r in events))\n","expected":["TIMELINE\n08:01 analyst success → 08:02 ghost_admin failed → 08:03 ghost_admin failed → 08:04 ghost_admin failed → 08:05 service_bot success","TIMELINE\n07:11 trainee success → 07:12 relay_02 failed → 07:13 relay_02 failed → 07:14 trainee failed → 07:15 relay_02 failed → 07:16 relay_02 failed","TIMELINE\n10:01 reader success → 10:03 operator failed → 10:04 reader success → 10:05 operator failed"]},"risk_score.py":{"quest":9,"flag":"pyRisk","description":"Calculate a teaching risk score from failed events and admin roles.","code":"# Toy model: 2 points for every failure, plus 3 if an admin failed.\nimport csv\n\nwith open(\"events.csv\", newline=\"\") as file:\n    failures = [r for r in csv.DictReader(file) if r[\"status\"] == \"failed\"]\nwith open(\"users.csv\", newline=\"\") as file:\n    admins = {r[\"username\"] for r in csv.DictReader(file) if r[\"role\"] == \"admin\"}\n\nprivileged = any(r[\"username\"] in admins for r in failures)\nfailure_score = len(failures) * 2\nadmin_score = 3 * int(privileged)\nscore = failure_score + admin_score\n\nprint(f\"TRAINING RISK SCORE: {score}\")\nprint(f\"{len(failures)} failed attempts × 2 = {failure_score}\")\nprint(f\"Privileged account flag = {admin_score}\")\nprint(f\"Total = {score} (teaching example only)\")\n","expected":["TRAINING RISK SCORE: 9\n3 failed attempts × 2 = 6\nPrivileged account flag = 3\nTotal = 9 (teaching example only)","TRAINING RISK SCORE: 13\n5 failed attempts × 2 = 10\nPrivileged account flag = 3\nTotal = 13 (teaching example only)","TRAINING RISK SCORE: 4\n2 failed attempts × 2 = 4\nPrivileged account flag = 0\nTotal = 4 (teaching example only)"]},"explain_risk.py":{"quest":9,"flag":"pyExplain","description":"Explain each component of a simple risk score.","code":"# The score uses the same inputs as risk_score.py.\nimport csv\n\nwith open(\"events.csv\", newline=\"\") as file:\n    failures = [r for r in csv.DictReader(file) if r[\"status\"] == \"failed\"]\nwith open(\"users.csv\", newline=\"\") as file:\n    admins = {r[\"username\"] for r in csv.DictReader(file) if r[\"role\"] == \"admin\"}\nfailure_points = 2 * len(failures)\nprivilege_points = 3 * int(any(r[\"username\"] in admins for r in failures))\n\nprint(\"RISK EXPLANATION\")\nprint(f\"Failed attempts: +{failure_points}\")\nprint(f\"Privileged account: +{privilege_points}\")\nprint(f\"Total: {failure_points + privilege_points}\")\nprint(\"This toy score is not a production detection model.\")\n","expected":["RISK EXPLANATION\nFailed attempts: +6\nPrivileged account: +3\nTotal: 9\nThis toy score is not a production detection model.","RISK EXPLANATION\nFailed attempts: +10\nPrivileged account: +3\nTotal: 13\nThis toy score is not a production detection model.","RISK EXPLANATION\nFailed attempts: +4\nPrivileged account: +0\nTotal: 4\nThis toy score is not a production detection model."]},"export_risk.py":{"quest":9,"flag":"pyExport","description":"Produce a CSV-style risk report using calculated values.","code":"# Export a CSV preview to the console instead of writing a real report.\nimport csv\nimport sys\n\nwith open(\"events.csv\", newline=\"\") as file:\n    failures = [r for r in csv.DictReader(file) if r[\"status\"] == \"failed\"]\nwith open(\"users.csv\", newline=\"\") as file:\n    admins = {r[\"username\"] for r in csv.DictReader(file) if r[\"role\"] == \"admin\"}\nprivileged = int(any(r[\"username\"] in admins for r in failures))\n\nprint(\"SIMULATED CSV PREVIEW\")\nwriter = csv.writer(sys.stdout, lineterminator=\"\\n\")\nwriter.writerow([\"metric\", \"value\"])\nwriter.writerows([\n    [\"failed_attempts\", len(failures)],\n    [\"privileged_flag\", privileged],\n    [\"risk_score\", len(failures) * 2 + privileged * 3],\n])\n","expected":["SIMULATED CSV PREVIEW\nmetric,value\nfailed_attempts,3\nprivileged_flag,1\nrisk_score,9","SIMULATED CSV PREVIEW\nmetric,value\nfailed_attempts,5\nprivileged_flag,1\nrisk_score,13","SIMULATED CSV PREVIEW\nmetric,value\nfailed_attempts,2\nprivileged_flag,0\nrisk_score,4"]},"correlate_case.py":{"quest":10,"flag":"capPython","description":"Compare the locked-account records with repeated login failures.","code":"# Correlate two fictional datasets on the shared username field.\nimport csv\nfrom collections import Counter\n\nwith open(\"users.csv\", newline=\"\") as file:\n    locked = [r[\"username\"] for r in csv.DictReader(file) if r[\"status\"] == \"locked\"]\nwith open(\"events.csv\", newline=\"\") as file:\n    failures = Counter(r[\"username\"] for r in csv.DictReader(file)\n                       if r[\"status\"] == \"failed\")\n\nprint(\"CASE CORRELATION\")\naccount = locked[0] if locked else None\nif account:\n    print(f\"SQL evidence: {account} account_state=locked\")\n    print(f\"Python evidence: {failures[account]} failed events\")\n    print(\"Correlation: \" + (\"consistent with training incident\"\n                             if failures[account] >= 2 else \"insufficient evidence\"))\nelse:\n    print(\"No locked account in this dataset\")\n","expected":["CASE CORRELATION\nSQL evidence: ghost_admin account_state=locked\nPython evidence: 3 failed events\nCorrelation: consistent with training incident","CASE CORRELATION\nSQL evidence: relay_02 account_state=locked\nPython evidence: 4 failed events\nCorrelation: consistent with training incident","CASE CORRELATION\nSQL evidence: operator account_state=locked\nPython evidence: 2 failed events\nCorrelation: consistent with training incident"]},"executive_summary.py":{"quest":10,"flag":"pyExecutive","description":"Render a short case summary based on a fictional case record.","code":"# A JSON case record contains the verified status and evidence types.\nimport json\n\nwith open(\"case.json\") as file:\n    case = json.load(file)\nprint(\"EXECUTIVE SUMMARY\")\nprint(f'Case {case[\"id\"]} {case[\"status\"]}')\nprint(\"Evidence: \" + \" + \".join(case[\"evidence\"]))\nprint(\"Disposition: \" + case[\"disposition\"])\n","expected":["EXECUTIVE SUMMARY\nCase CASE-10 closed\nEvidence: locked account + repeated failed events\nDisposition: training case resolved","EXECUTIVE SUMMARY\nCase CASE-42 reviewed\nEvidence: locked account + login anomaly\nDisposition: awaiting review","EXECUTIVE SUMMARY\nCase CASE-88 open\nEvidence: audit record\nDisposition: follow-up required"]}},"fixtures":[{"events.csv":"time,username,status\n08:01,analyst,success\n08:02,ghost_admin,failed\n08:03,ghost_admin,failed\n08:04,ghost_admin,failed\n08:05,service_bot,success\n","users.csv":"id,username,role,status\n1,analyst,analyst,active\n2,ghost_admin,admin,locked\n3,service_bot,service,active\n4,analyst2,analyst,active\n","case.json":"{\"id\": \"CASE-10\", \"status\": \"closed\", \"evidence\": [\"locked account\", \"repeated failed events\"], \"disposition\": \"training case resolved\"}"},{"events.csv":"time,username,status\n07:13,relay_02,failed\n07:11,trainee,success\n07:14,trainee,failed\n07:12,relay_02,failed\n07:15,relay_02,failed\n07:16,relay_02,failed\n","users.csv":"id,username,role,status\n1,relay_02,analyst,locked\n2,trainee,admin,active\n","case.json":"{\"id\": \"CASE-42\", \"status\": \"reviewed\", \"evidence\": [\"locked account\", \"login anomaly\"], \"disposition\": \"awaiting review\"}"},{"events.csv":"time,username,status\n10:01,reader,success\n10:05,operator,failed\n10:03,operator,failed\n10:04,reader,success\n","users.csv":"id,username,role,status\n1,operator,analyst,locked\n2,reader,service,active\n","case.json":"{\"id\": \"CASE-88\", \"status\": \"open\", \"evidence\": [\"audit record\"], \"disposition\": \"follow-up required\"}"}]};
const c8WorkerSource="// A dedicated sandbox worker. Only the fictional input files and user code are sent.\nlet py;\nself.onmessage=async({data})=>{\n let phase='load';\n try{\n  if(!py){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});}\n  phase='run';self.postMessage({phase});const reports=[];\n  for(const fixture of data.datasets){\n   for(const [name,body] of Object.entries(fixture)){if(!['events.csv','users.csv','case.json'].includes(name))throw Error('Unexpected training file');py.FS.writeFile(name,body);}\n   let output=[],errors=[];\n   py.setStdout({batched:s=>{if(output.length<200)output.push(s.slice(0,1500))}});\n   py.setStderr({batched:s=>{if(errors.length<50)errors.push(s.slice(0,1500))}});\n   const globals=py.toPy({});\n   try{const result=await py.runPythonAsync(data.code,{globals});if(result?.destroy)result.destroy();}\n   finally{globals.destroy();}\n   reports.push(output.join('\\n').trim().slice(0,18000));\n   if(errors.length)throw Error(errors.join('\\n').slice(0,4000));\n  }\n  self.postMessage({ok:true,reports});\n }catch(e){self.postMessage({ok:false,phase,error:String(e).slice(0,4000)});}\n};\n";
const c8Names=Object.keys(c8Library.scripts);
const c8MaxTotal=12000,c8MaxFile=4000;
let c8Stored=true,c8Chosen='',c8Worker=null,c8Timer=null,c8Serial=0,c8Pending=null;
function c8CleanEdits(raw){
 const clean={};let size=0;
 for(const name of c8Names){const code=raw?.[name];if(typeof code==='string'&&code!==c8Library.scripts[name].code&&code.length<=c8MaxFile&&size+code.length<=c8MaxTotal){clean[name]=code;size+=code.length;}}
 return clean;
}
function c8Source(name){return studioFiles.scripts?.[name]??c8Library.scripts[name]?.code??'';}
function c8Edited(name){return c8Source(name)!==c8Library.scripts[name].code;}
function c8Write(name,code){
 if(!Object.hasOwn(c8Library.scripts,name))return false;
 const next={...(studioFiles.scripts||{})};if(code===c8Library.scripts[name].code)delete next[name];else next[name]=code;
 if(code.length>c8MaxFile||Object.values(next).reduce((a,s)=>a+s.length,0)>c8MaxTotal){$('c8RunStatus').textContent='Draft exceeds the 12,000-character library limit. Shorten this file before saving or running.';return false;}
 if(c8Pending?.name===name&&c8Pending.code!==code)c8Stop('Python stopped because the source changed.');
 if(Object.keys(next).length)studioFiles.scripts=next;else delete studioFiles.scripts;
 c8Stored=studioSave();if(!c8Stored)$('c8RunStatus').textContent='Draft kept for this session; storage unavailable.';return true;
}
function c8Describe(){if(!c8Chosen)return;const m=c8Library.scripts[c8Chosen];$('c8ScriptDesc').textContent='Quest '+m.quest+' · '+m.description;$('c8ScriptPath').textContent='/code/python/'+c8Chosen+(c8Edited(c8Chosen)?'  ·  edited':'  ·  original');}
function c8Highlight(){studioHighlight($('c8Code'),$('c8Highlight'),'python');}
function c8StoreDraft(){if(!c8Chosen)return true;c8Highlight();const saved=c8Write(c8Chosen,$('c8Code').value);c8Describe();return saved;}
function c8Select(name){
 if(!Object.hasOwn(c8Library.scripts,name))return false;
 c8Chosen=name;$('c8ScriptSelect').value=name;$('c8Code').value=c8Source(name);$('c8DataOut').hidden=true;$('c8Output').textContent='';$('c8RunStatus').textContent=c8Pending?.name===name?'Python is running…':'Ready';c8Describe();c8Highlight();return true;
}
function c8Open(name){
 if(rcId)rcClose();
 if(studioLang!=='python')studioSwitch('python');
 $('c8LibraryPanel').hidden=false;$('c8PracticePanel').hidden=true;
 const current=c8Names.find(n=>c8Library.scripts[n].quest===active().level);
 c8Select(name||c8Chosen||current||c8Names[0]);setView('studio');$('c8ScriptSelect').focus();
}
function c8Back(){if(c8Chosen&&!$('c8LibraryPanel').hidden)c8StoreDraft();$('c8LibraryPanel').hidden=true;$('c8PracticePanel').hidden=false;}
function c8ResetUI(){c8Stop('Runtime reset');c8CloseComplete();c8Chosen='';$('c8LibraryPanel').hidden=true;$('c8PracticePanel').hidden=false;$('c8Output').textContent='';$('c8Code').value='';$('c8DataOut').hidden=true;}
function c8Precheck(name){
 if(name==='correlate_case.py'&&!state().capSql)return 'Query the users table for the locked account first.';
 if(name==='executive_summary.py'&&!state().capClosed)return 'Close CASE-10 before exporting the summary.';
 return '';
}
function c8ValidReport(name,reports,count){
 const expected=c8Library.scripts[name].expected;return Array.isArray(reports)&&reports.length===count&&reports.every((v,i)=>typeof v==='string'&&v.replace(/\r\n/g,'\n').trim()===expected[i]);
}
function c8Notify(job,msg,cls='info',report=''){
 if(job.origin==='terminal'){if(report)line(report,cls);line(msg,cls);}
 if(c8Chosen===job.name){$('c8RunStatus').textContent=msg;if(report)$('c8Output').textContent=report;}
}
function c8Finish(job,reports,simulated=false){
 const valid=c8ValidReport(job.name,reports,job.count);
 const script=c8Library.scripts[job.name],report=String(reports?.[0]??'No output.').slice(0,18000);
 const eligible=job.owner===save&&active().level===job.quest&&job.quest===script.quest&&fActive()&&c8Source(job.name)===job.code&&!c8Precheck(job.name);
 const label=simulated?'Original script · offline teaching simulation':valid?'Python output verified · '+job.count+' datasets':'Python output differs from the reference report';
 c8Notify(job,label+(valid&&eligible?' · mission objective accepted':valid?' · practice only':' · no mission credit'),valid?'info':'warn',report);
 if(valid&&eligible){state()[script.flag]=true;finishCheck();}else render();
}
function c8Stop(message='Python stopped',silent=false){
 const job=c8Pending;++c8Serial;clearTimeout(c8Timer);c8Timer=null;
 if(c8Worker)c8Worker.terminate();c8Worker=null;c8Pending=null;$('c8Run').disabled=false;$('c8Stop').disabled=true;
 if(job&&!silent)c8Notify(job,message,'warn');
}
function c8RunScript(name,origin='terminal',forceLive=false){
 const script=c8Library.scripts[name];if(!script)return false;
 if(c8Pending){c8Notify({name,origin},'Python already running. Wait or stop it in Code Studio.','warn');return false}
 const code=c8Source(name),original=!c8Edited(name),count=c7DatasetCount(),job={name,origin,code,count,quest:active().level,owner:save,original,forceLive,phase:'load'};
 if(origin==='terminal'&&job.quest===script.quest&&c8Precheck(name)){c8Notify(job,'PREREQUISITE: '+c8Precheck(name),'warn');return false;}
 const fallback=()=>c8Finish(job,script.expected.slice(0,count),true);
 if(navigator.onLine===false){if(original&&!forceLive){fallback();return true;}c8Notify(job,'Live Python needs internet to load its runtime. Edits are preserved.','warn');return false;}
 const serial=++c8Serial;
 const reset=()=>{clearTimeout(c8Timer);c8Timer=null;if(c8Worker)c8Worker.terminate();c8Worker=null;c8Pending=null;$('c8Run').disabled=false;$('c8Stop').disabled=true;};
 const current=()=>c8Pending===job&&serial===c8Serial&&job.owner===save&&active().level===job.quest&&c8Source(name)===code;
 const error=(reason,phase)=>{const ok=current();reset();if(!ok)return;if(phase==='load'&&original&&!forceLive){fallback();return;}c8Notify(job,'Python error: '+reason,'error');};
 try{
  c8Worker=p9Acquire('python','library');
  c8Pending=job;$('c8Run').disabled=true;$('c8Stop').disabled=false;
  c8Notify(job,'Loading live Python · '+name+'…','dim');
  c8Worker.onmessage=e=>{
   if(c8Pending!==job||serial!==c8Serial)return;
   if(!current()){reset();return;}
   const d=e.data||{};if(d.phase==='run'&&!Object.hasOwn(d,'ok')){job.phase='run';return}
   if(!d.ok){error(d.error||'Execution failed',d.phase||job.phase);return}
   reset();c8Finish(job,d.reports,false);
  };
  c8Worker.onerror=e=>{if(c8Pending===job&&serial===c8Serial)error(e.message||'Runtime unavailable',job.phase)};
  c8Timer=setTimeout(()=>{if(c8Pending===job&&serial===c8Serial)error('Runtime timed out',job.phase)},60000);
  c8Worker.postMessage({code,datasets:c8Library.fixtures.slice(0,count)});
 }catch(e){const same=job.owner===save&&job.quest===active().level;reset();if(same&&original&&!forceLive)fallback();else c8Notify(job,'Python runtime unavailable: '+String(e),'error');}
 return true;
}
function c8TerminalPython(arg){
 const tokens=arg.trim().split(/\s+/),force=tokens[0]==='--live';if(force)tokens.shift();
 const raw=tokens[0]||'',name=raw.split('/').at(-1);
 if(tokens.length!==1||!Object.hasOwn(c8Library.scripts,name)||(raw.includes('/')&&resolvePath(raw)!=='/code/python/'+name)){line('Python file not found. Open Code Studio → Mission Python files, or use python SCRIPT.py.','warn');return;}
 c8RunScript(name,'terminal',force);
}
function c8InitLibrary(){
 const select=$('c8ScriptSelect');select.replaceChildren();
 for(const name of c8Names){const m=c8Library.scripts[name],opt=document.createElement('option');opt.value=name;opt.textContent=name+'  ·  Q'+m.quest;select.append(opt);
   Object.defineProperty(files,'/code/python/'+name,{enumerable:true,get:()=>c8Source(name)});
 }
 for(const [name,data] of Object.entries(c8Library.fixtures[0]))Object.defineProperty(files,'/code/python/'+name,{enumerable:true,get:()=>data});
 $('c8LibraryOpen').onclick=()=>c8Open();$('c8LibraryBack').onclick=c8Back;
 select.onchange=e=>{if(c8Chosen&&!c8StoreDraft()){select.value=c8Chosen;return}c8Select(e.target.value);};
 $('c8Code').oninput=()=>{c8StoreDraft();};
 $('c8Code').addEventListener('scroll',()=>{const el=$('c8Code'),pre=$('c8Highlight');pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;});
 $('c8Code').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();$('c8Run').click()}else if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();$('c8Save').click()}else if(e.ctrlKey&&e.key===']'){e.preventDefault();uiInsert(e.target,'    ');c8StoreDraft();}};
 $('c8Save').onclick=()=>{if(c8StoreDraft())$('c8RunStatus').textContent=c8Stored?'File saved':'Draft kept for this session';};
 $('c8Run').onclick=()=>{if(c8StoreDraft())c8RunScript(c8Chosen,'studio',true);};
 $('c8Terminal').onclick=()=>{if(!c8StoreDraft())return;setView('game');$('command').value='python '+c8Chosen;$('command').focus();c8CloseComplete()};
 $('c8Data').onclick=()=>{const el=$('c8DataOut');el.hidden=!el.hidden;el.textContent=Object.entries(c8Library.fixtures[0]).map(([name,data])=>name+'\n'+data).join('\n\n')};
 $('c8Reset').onclick=()=>{if(c8Chosen&&confirm('Restore the original '+c8Chosen+'?')){$('c8Code').value=c8Library.scripts[c8Chosen].code;c8StoreDraft();$('c8RunStatus').textContent='Original file restored';}};
 $('c8Stop').onclick=()=>c8Stop();
}

// Terminal completion is an input aid, never a mission proof or a command execution.
let c8Matches=[],c8Selected=0,c8Dismissed=false,c8MatchValue='';
function c8PathChoices(prefix,kind,all=false){
 const slash=prefix.lastIndexOf('/'),base=slash>=0?prefix.slice(0,slash+1):'',part=prefix.slice(slash+1);
 const abs=resolvePath(base||'.'),start=abs==='/'?'/':abs+'/';
 const items=new Set();
 for(const file of Object.keys(files)){
  if(!file.startsWith(start))continue;
  const tail=file.slice(start.length),segments=tail.split('/'),name=segments[0];
  if(!name||(!all&&!part.startsWith('.')&&name.startsWith('.'))||!name.startsWith(part))continue;
  if(/^case\d+\.txt$|^bonus\d+\.txt$/.test(name)&&Number(name.match(/\d+/)[0])>save.level)continue;
  const dir=segments.length>1;if(kind==='dir'&&!dir)continue;
  items.add(base+name+(dir?'/':''));
 }
 if(kind==='dir'&&prefix==='.')items.add('../');
 return [...items].sort();
}
function c8CompleteOptions(value,cursor=value.length){
 const before=value.slice(0,cursor),after=value.slice(cursor);
 // Replace the token at the caret, not the entire command; preserve later arguments.
 const token=before.match(/[^\s]*$/)[0],start=cursor-token.length,end=cursor+(after.match(/^[^\s]*/)?.[0].length||0);
 const preceding=before.slice(0,start).trim(),words=preceding?preceding.split(/\s+/):[],cmd=(words[0]||'').toLowerCase(),arg=words.length;
 let options=[],type='Command',space=true;
 if(!arg){options=uiCommands;type='Command'}
 else if(cmd==='python'&&(arg===1||arg===2&&words[1]==='--live')){
  options=Object.keys(c8Library.scripts);if(!token||token.startsWith('-'))options=['--live',...options];
  if(token.includes('/'))options=c8PathChoices(token,'file').filter(p=>p.endsWith('/')||p.endsWith('.py'));
  type='Python file';
 }else if(cmd==='cd'&&arg===1){options=c8PathChoices(token,'dir');type='Directory'}
 else if((cmd==='cat'||cmd==='analyze')&&arg===1||cmd==='grep'&&simGrepPathReady(preceding)||cmd==='ls'){
  options=c8PathChoices(token,'any',cmd==='ls'&&words.some(x=>x.includes('-a')));if(cmd==='ls'&&arg===1&&(!token||token.startsWith('-')))options=['-a',...options];type='Path';
 }else if(cmd==='man'&&arg===1){options=uiCommands;type='Manual'}
 else if((cmd==='scan'||cmd==='connect')&&arg===1){options=['training-node'];type='Training host'}
 else if(cmd==='sql'){
  const upper=words.slice(1).map(x=>x.toUpperCase()),last=upper.at(-1);
  if(arg===1)options=['SELECT'];else if(last==='FROM')options=['users','transactions'];
  else if(last==='SELECT')options=['*','id','username','role','status','account_state','amount','region','flagged'];
  else if(last==='WHERE'||last==='AND')options=upper.includes('TRANSACTIONS')?['id','amount','region','flagged']:['id','username','role','status','account_state'];
  else if(!upper.includes('FROM'))options=['FROM'];else if(!upper.includes('WHERE'))options=['WHERE'];type='SQL syntax';
 }
 // Never autocomplete evidence tokens, submit values, grep search terms or private usernames.
 const lower=token.toLowerCase();
 return [...new Set(options)].filter(p=>p.toLowerCase().startsWith(lower)&&p.toLowerCase()!==lower).slice(0,10).map(label=>({label,start,end,type,space:space&&!label.endsWith('/')}));
}
function c8CloseComplete(){c8Matches=[];c8Selected=0;$('c8Suggestions').hidden=true;$('command').setAttribute('aria-expanded','false');$('command').removeAttribute?.('aria-activedescendant');}
function c8ShowComplete(force=false){
 const el=$('command');if(!force&&(c8Dismissed||!el.value.trim())){c8CloseComplete();return}
 c8Dismissed=false;c8MatchValue=el.value;c8Matches=c8CompleteOptions(el.value,el.selectionStart??el.value.length);c8Selected=0;c8RenderComplete();
}
function c8RenderComplete(){
 const host=$('c8Suggestions');host.replaceChildren();host.hidden=!c8Matches.length;
 $('command').setAttribute('aria-expanded',String(!!c8Matches.length));if(!c8Matches.length){$('command').removeAttribute?.('aria-activedescendant');return}
 c8Matches.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.id='c8Opt'+i;b.className='c8-option'+(i===c8Selected?' selected':'');b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===c8Selected));b.textContent=m.label;const tag=document.createElement('small');tag.textContent=m.type;b.append(tag);b.onpointerdown=e=>e.preventDefault();b.onclick=()=>c8Accept(i);host.append(b);});
 $('command').setAttribute('aria-activedescendant','c8Opt'+c8Selected);
}
function c8Accept(index=c8Selected){
 const el=$('command');if(c8MatchValue!==el.value){c8ShowComplete(true);return false;}const m=c8Matches[index];if(!m)return false;const following=el.value.slice(m.end);
 const extra=m.space&&!/^\s/.test(following)?' ':'';
 el.value=el.value.slice(0,m.start)+m.label+extra+following;const pos=m.start+m.label.length+extra.length;
 el.focus();el.setSelectionRange?.(pos,pos);c8Dismissed=false;c8ShowComplete();return true;
}
function c8Key(e){
 if(e.key==='Escape'&&c8Matches.length){e.preventDefault();c8Dismissed=true;c8CloseComplete();return}
 if(e.key==='Tab'&&!e.shiftKey&&c8Matches.length){e.preventDefault();c8Accept();return}
 if(e.ctrlKey&&e.code==='Space'){e.preventDefault();c8CompleteButton();return}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(c8Matches.length){c8Selected=(c8Selected+(e.key==='ArrowUp'?-1:1)+c8Matches.length)%c8Matches.length;c8RenderComplete()}else{uiHistory(e.key==='ArrowUp'?-1:1);c8CloseComplete()}}
}
function c8CompleteButton(){c8ShowComplete(true);if(c8Matches.length===1)c8Accept();$('command').focus();}
function c8AutocompleteInit(){const el=$('command');el.setAttribute('role','combobox');el.setAttribute('aria-autocomplete','list');el.setAttribute('aria-controls','c8Suggestions');el.setAttribute('aria-expanded','false');el.addEventListener('input',()=>{c8Dismissed=false;c8ShowComplete()});el.addEventListener('click',()=>{c8Dismissed=false;c8ShowComplete()});}

const studioCSV='username,status\nadmin,failed\nguest,success\nadmin,failed\noperator_07,failed\nadmin,failed\nguest,failed\n';
const studioDefaults={python:'import csv\n\nattempts = {}\nwith open("access_logs.csv") as file:\n    for row in csv.DictReader(file):\n        if row["status"] == "failed":\n            name = row["username"]\n            attempts[name] = attempts.get(name, 0) + 1\nprint(attempts)\n',sql:"SELECT username, COUNT(*) AS attempts\nFROM access_logs\nWHERE status = 'failed'\nGROUP BY username\nORDER BY attempts DESC;"};
let studioFiles={...studioDefaults}, studioLang='python', studioWorker=null, studioTimer=null, studioBusy=false, studioHint=0;
try{const f=safeRead(GUEST_KEYS.studio)||(fCopyLegacy?safeRead(LEGACY_KEYS.studio):null);for(const k of Object.keys(studioDefaults))if(typeof f?.[k]==='string')studioFiles[k]=f[k];const edits=c8CleanEdits(f?.scripts);if(Object.keys(edits).length)studioFiles.scripts=edits}catch(e){}
function studioSave(){studioHighlight();studioFiles[studioLang]=$('stCode').value;try{if(accountSlot)return accountHydrating||window.NullAccountCheckpoint?.()===true;localStorage.setItem(GUEST_KEYS.studio,JSON.stringify(studioFiles));return true}catch(e){return false}}
function studioSwitch(lang){if(studioBusy)studioStop('Execution stopped; language changed.');c8Back();studioSave();studioLang=lang;$('stCode').value=studioFiles[lang];$('stFile').textContent=lang==='python'?'analysis.py':'query.sql';studioHint=0;studioHighlight();uiStudioState();}

const pyKeys=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
const sqlKeys=new Set('SELECT FROM WHERE GROUP BY ORDER ASC DESC HAVING AS JOIN LEFT RIGHT INNER OUTER CROSS ON DISTINCT LIMIT OFFSET UNION ALL INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER AND OR NOT NULL IS IN BETWEEN LIKE CASE WHEN THEN ELSE END WITH EXISTS PRIMARY KEY DEFAULT RETURNING'.split(' '));
const pyFuncs=new Set('print open range len sum min max sorted int float str list dict set tuple enumerate zip abs round bool input isinstance map filter'.split(' '));
const sqlFuncs=new Set('COUNT SUM AVG MIN MAX ROUND COALESCE LOWER UPPER LENGTH SUBSTR TOTAL ABS'.split(' '));
function studioHighlight(el=$('stCode'),pre=$('stHighlight'),lang=studioLang){
 if(pre._p7Source===el.value&&pre._p7Lang===lang){pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;return;}
 const py=lang==='python';const rx=py? /#[^\n]*|"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[+*=<>!%/\-]+/g : /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'?|"(?:""|[^"])*"?|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[+*=<>!%/\-]+/g;
const value=el.value, frag=document.createDocumentFragment();let pos=0;for(const m of value.matchAll(rx)){frag.append(document.createTextNode(value.slice(pos,m.index)));const t=m[0], k=py?t:t.toUpperCase();let cls='';if(py?t.startsWith('#'):t.startsWith('--')||t.startsWith('/*'))cls='comment';else if(/^['"]/.test(t))cls='string';else if(/^\d/.test(t))cls='number';else if((py?pyKeys:sqlKeys).has(k))cls='key';else if((py?pyFuncs:sqlFuncs).has(k)||(/^\w/.test(t)&&/^\s*\(/.test(value.slice(m.index+t.length))))cls='func';else if(/^[+*=<>!%/\-]/.test(t))cls='op';if(cls){const span=document.createElement('span');span.className='tok-'+cls;span.textContent=t;frag.append(span)}else frag.append(document.createTextNode(t));pos=m.index+t.length;}frag.append(document.createTextNode(value.slice(pos)+'\n'));pre.replaceChildren(frag);pre._p7Source=value;pre._p7Lang=lang;pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;}
function studioScroll(){const el=$('stCode'),pre=$('stHighlight');pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;}
$('stCode').addEventListener('scroll',studioScroll);if(typeof ResizeObserver!=='undefined')new ResizeObserver(studioScroll).observe($('stCode'));

$('stCode').value=studioFiles.python;studioHighlight();
$('stCode').oninput=studioSave;
$('stCode').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();$('stRun').click()}else if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();$('stSave').click()}else if((e.ctrlKey&&e.key===']')||(uiPrefs.codeTab&&e.key==='Tab'&&!e.shiftKey)){e.preventDefault();uiInsert(e.target,'    ')}};
$('stPy').onclick=()=>studioSwitch('python');$('stSql').onclick=()=>studioSwitch('sql');$('stData').onclick=()=>{$('stOut').textContent=c4StudioDataset()};$('stStarter').onclick=c4StudioStarter;$('stSave').onclick=()=>{$('stStatus').textContent=studioSave()?'File saved':'Session only: storage unavailable'};
$('stReset').onclick=()=>{if(confirm('Restore original code for this file?')){$('stCode').value=studioDefaults[studioLang];studioSave()}};
$('stHint').onclick=()=>{if(coachHint(true))return;const m=active(),h=m.lang===studioLang?c4Hints(m):studioLang==='python'?['Read the CSV using csv.DictReader.','Filter using ==, not =.','Count with dictionary.get(name, 0).','Use max(attempts, key=attempts.get) to find the top account.']:['Use SELECT to choose columns.','WHERE filters individual records.','GROUP BY username and COUNT(*) count each group.','ORDER BY attempts DESC puts the largest count first.'];$('stOut').textContent=h[Math.min(studioHint++,h.length-1)]};
function studioStop(message,finished=false){++studioRunSerial;clearTimeout(studioTimer);if(studioWorker){if(finished)studioWorker.release();else studioWorker.terminate();}studioWorker=null;studioBusy=false;$('stRun').disabled=false;$('stCode').readOnly=false;$('stStatus').textContent=message;}
$('stStop').onclick=()=>studioStop('Runtime reset; original dataset will reload.');
const workerSource=`let py, db; self.onmessage=async e=>{const {lang,code,csv,mission}=e.data;let out=[],structured=[],verified=false;try{if(lang==='python'){if(!py){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});py.FS.writeFile('access_logs.csv',csv);}py.FS.writeFile('message.txt','R0hPU1Q=');py.setStdout({batched:s=>{if(out.length<1000)out.push(s.slice(0,2000))}});py.setStderr({batched:s=>{if(out.length<1000)out.push(s.slice(0,2000))}});let result=await py.runPythonAsync(code);if(result!==undefined&&result!==null){out.push(String(result).slice(0,2000));if(result.destroy)result.destroy()}if([14,18,19].includes(mission)){const expected={14:'admin',18:'GHOST',19:'5'}[mission];const first=out.join('\\n').trim().split('\\n').pop();const original=out.slice();const alternate='username,status\\nrelay,failed\\nrelay,failed\\nother,success\\n';py.FS.writeFile('access_logs.csv',alternate);py.FS.writeFile('message.txt','Q1JPU1M=');out=[];try{const g=py.toPy({});try{await py.runPythonAsync(code,{globals:g});}finally{g.destroy();}verified=first===expected&&out.join('\\n').trim().split('\\n').pop()==={14:'relay',18:'CROSS',19:'2'}[mission];}finally{out=original;py.FS.writeFile('access_logs.csv',csv);py.FS.writeFile('message.txt','R0hPU1Q=');}}}else{if(!db){importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});db=new SQL.Database();db.run('CREATE TABLE payments(region TEXT, amount INTEGER, flagged TEXT); INSERT INTO payments VALUES (\"north\",2400,\"yes\"),(\"south\",1800,\"yes\"),(\"west\",95,\"no\"); CREATE TABLE access_logs(username TEXT,status TEXT)');for(const row of csv.trim().split('\\n').slice(1))db.run('INSERT INTO access_logs VALUES (?,?)',row.split(','));}for(const r of db.exec(code)){structured.push(r.values);out.push(r.columns.join(' | '));for(const row of r.values.slice(0,200))out.push(row.join(' | '));if(r.values.length>200)out.push('… output truncated');}}self.postMessage({ok:true,structured,verified,out:out.join('\\n')||'Completed successfully.'})}catch(err){self.postMessage({ok:false,out:out.join('\\n')+'\\n'+String(err)})}}`;
let studioMission=0,studioRunLang='',studioRunSerial=0;
$('stRun').onclick=()=>{
 if(studioBusy)return;
 const mission=active().level,lang=studioLang,owner=save,mode=c7Mode();
 studioMission=mission;studioRunLang=lang;studioSave();
 const coreSql=lang==='sql'&&active().lang==='sql'?c4CoreSqlInput(mission,studioFiles[lang],mode):null;
 const missionPy=lang==='python'&&active().lang==='python'?coachPythonInput(mission,studioFiles[lang],mode):null;
 const validation=coreSql||missionPy,count=validation?.datasets.length;
 const serial=++studioRunSerial;
 try{
  const worker=p9Acquire(lang,validation?'campaign':'practice');
  studioWorker=worker;
  const current=()=>serial===studioRunSerial&&worker===studioWorker&&owner===save;
  worker.onmessage=e=>{
   if(!current())return;
   if(active().level!==mission||studioLang!==lang){studioStop('Operation or language changed. Run again for the current mission.');return;}
   const data=validation?coachReport(mission,lang,e.data,count):e.data;
   const accepted=!!validation&&data.verified&&fActive()&&active().lang===lang;
   studioStop(validation?(accepted?'Mission result accepted — all datasets passed':'Validation failed — review dataset checks below or in the coding guide.'):(data.ok?'Execution complete (practice)':'Execution error'),true);
   $('stOut').textContent=String(data.out??'').slice(0,30000);
   if(accepted){state().caseProof=true;finishCheck();}
   if(validation)coachShowReport(mission,data);
  };
  worker.onerror=e=>{if(!current())return;studioStop('Runtime failed');const err=e.message||'Unable to load runtime. Try an HTTPS browser with internet access.';$('stOut').textContent=String(err);if(validation)coachShowReport(mission,coachReport(mission,lang,{ok:false,error:String(err)},count));};
  studioBusy=true;$('stRun').disabled=true;$('stCode').readOnly=true;
  $('stStatus').textContent=validation?'Loading runtime / validating '+count+' datasets…':'Loading runtime / executing…';$('stOut').textContent='';
  if(validation)$('stCoachReport').hidden=true;
  studioTimer=setTimeout(()=>{if(!current())return;studioStop('Execution timed out after 60 seconds; runtime reset.');if(validation)coachShowReport(mission,coachReport(mission,lang,{ok:false,error:'Execution timed out. Check for an infinite loop or a slow runtime download.'},count));},60000);
  worker.postMessage(validation||{lang,code:studioFiles[lang],csv:studioCSV,mission});
 }catch(e){studioStop('Runtime unavailable');$('stOut').textContent=String(e);if(validation)coachShowReport(mission,coachReport(mission,lang,{ok:false,error:String(e)},count));}
};

const acdCurriculum={"lessons":[{"id":"py01","lang":"python","index":1,"tier":"Foundations","title":"Print and comments","overview":"Python executes statements from top to bottom. print() sends a value to standard output; a comment is a note for the reader and is ignored by the interpreter.","points":["Strings are surrounded by matching quotes.","Use print() to inspect intermediate values.","A # begins a comment outside a string."],"syntax":"print(value)\n# explanation","example":"print(\"SYSTEM ONLINE\")\nprint(2 + 3)","task":"Print the text TRAINING READY on one line, then the number 12 on the next.","starter":"# Write two print statements","hints":["Put text in quotes.","Use a second print() for the number."],"solution":"print(\"TRAINING READY\")\nprint(12)","mistake":"Printing 12 inside quotes looks similar in output, but it is a string rather than an integer.","quests":"","exampleOutput":"SYSTEM ONLINE\n5","expected":"TRAINING READY\n12"},{"id":"py02","lang":"python","index":2,"tier":"Foundations","title":"Variables and names","overview":"Variables give values descriptive names. Assignment stores a value under a name; referencing that name retrieves its current value.","points":["Use = to assign and == to compare.","Names can contain letters, digits and underscores but cannot start with a digit.","Reassigning a name replaces its previous value."],"syntax":"alias = 'nova'\ncount = 3\nprint(alias, count)","example":"credits = 100\ncredits = credits + 25\nprint(credits)","task":"Start with 60 credits, add 35, then print the new balance.","starter":"credits = 60\n# Add credits and print the result","hints":["Use credits = credits + 35.","Print the variable, not its name in quotes."],"solution":"credits = 60\ncredits = credits + 35\nprint(credits)","mistake":"Python names are case-sensitive; credits and Credits refer to different variables.","quests":"","exampleOutput":"125","expected":"95"},{"id":"py03","lang":"python","index":3,"tier":"Foundations","title":"Types and conversion","overview":"Python values have types. Numbers support arithmetic; strings contain text; booleans represent true or false. Data loaded from text files often needs conversion.","points":["int() converts numeric text to an integer.","float() handles decimals; str() makes text.","type(value).__name__ reveals the type."],"syntax":"int('42')\nfloat('3.5')\nstr(42)","example":"raw = \"17\"\nprint(type(raw).__name__)\nprint(int(raw) + 5)","task":"Convert the text values \"80\" and \"25\" to integers, add them, and print the total.","starter":"a = \"80\"\nb = \"25\"\n# Convert and add","hints":["Use int(a) and int(b).","Add the converted values before printing."],"solution":"a = \"80\"\nb = \"25\"\nprint(int(a) + int(b))","mistake":"\"80\" + \"25\" produces \"8025\", not 105.","quests":"7, 9, 14, 19","exampleOutput":"str\n22","expected":"105"},{"id":"py04","lang":"python","index":4,"tier":"Foundations","title":"Arithmetic and comparisons","overview":"Arithmetic calculates quantities. Comparisons return a boolean, which can guide a decision in later lessons.","points":["+, -, *, / calculate basic operations; // performs floor division and % gives the remainder.","Parentheses make evaluation order explicit.","==, !=, <, <=, >, >= compare values."],"syntax":"total = amount * rate\nprint(total >= threshold)","example":"used = 17\ncapacity = 5\nprint(used // capacity)\nprint(used % capacity)\nprint(used > 10)","task":"Divide 26 records into batches of 6. Print the number of full batches, then the number left over.","starter":"records = 26\nbatch = 6\n# Print full batches and remainder","hints":["Use // for whole batches.","Use % for remaining records."],"solution":"records = 26\nbatch = 6\nprint(records // batch)\nprint(records % batch)","mistake":"/ produces a floating-point result, not the number of complete batches.","quests":"","exampleOutput":"3\n2\nTrue","expected":"4\n2"},{"id":"py05","lang":"python","index":5,"tier":"Foundations","title":"Strings and formatting","overview":"Strings store text. Use string methods to clean input and f-strings to create readable reports with embedded values.","points":["strip() removes surrounding whitespace.","lower() and upper() normalize case; split() creates a list.","f'{name}: {value}' substitutes variables into text."],"syntax":"name.strip().lower()\nf'{name}: {count}'","example":"raw = \"  NOVA  \"\nname = raw.strip().lower()\nprint(f\"Operator: {name}\")","task":"Clean the value \"  RAVEN  \" to lowercase and print exactly \"Operator: raven\".","starter":"raw = \"  RAVEN  \"\n# Clean and format","hints":["Chain strip() and lower().","Use an f-string with Operator: followed by the cleaned value."],"solution":"raw = \"  RAVEN  \"\nname = raw.strip().lower()\nprint(f\"Operator: {name}\")","mistake":"String methods return new strings; raw.strip() alone does not change raw.","quests":"2, 4, 7","exampleOutput":"Operator: nova","expected":"Operator: raven"},{"id":"py06","lang":"python","index":6,"tier":"Foundations","title":"Conditions and boolean logic","overview":"An if statement executes an indented block only when a condition is true. elif tests alternatives; else handles the remaining case.","points":["Indentation defines blocks; use consistent four-space indents.","and requires both conditions, or requires at least one; not reverses a boolean.","The first matching branch in an if/elif chain wins."],"syntax":"if condition:\n    action()\nelif other:\n    other_action()\nelse:\n    fallback()","example":"status = \"failed\"\nseverity = 4\nif status == \"failed\" and severity >= 3:\n    print(\"review\")\nelse:\n    print(\"normal\")","task":"For status=\"failed\" and severity=2, print \"high\" if failed and severity is at least 4, \"low\" if failed, otherwise \"normal\".","starter":"status = \"failed\"\nseverity = 2\n# Build an if/elif/else chain","hints":["Test the most specific condition first.","Use elif status == \"failed\" for the second case."],"solution":"status = \"failed\"\nseverity = 2\nif status == \"failed\" and severity >= 4:\n    print(\"high\")\nelif status == \"failed\":\n    print(\"low\")\nelse:\n    print(\"normal\")","mistake":"Testing only status == \"failed\" first would prevent the high branch.","quests":"7, 9, 14, 19","exampleOutput":"review","expected":"low"},{"id":"py07","lang":"python","index":7,"tier":"Foundations","title":"Lists, indexing and slicing","overview":"Lists hold an ordered collection of values and can be changed. Indexing selects one item; slicing selects a range of items.","points":["Indexes start at zero; -1 selects the last item.","items[start:stop] excludes stop.","append() adds an item; len() counts items."],"syntax":"items = [10, 20, 30]\nitems[0]\nitems[1:]","example":"readings = [12, 19, 15]\nreadings.append(8)\nprint(readings[0])\nprint(readings[-2:])","task":"Given [4, 8, 15, 16, 23], print the first item, then the final two items as a list.","starter":"values = [4, 8, 15, 16, 23]\n# Select and print","hints":["The first item is at index 0.","Use [-2:] to slice from the second-last item."],"solution":"values = [4, 8, 15, 16, 23]\nprint(values[0])\nprint(values[-2:])","mistake":"values[5] raises IndexError because the last valid positive index is 4.","quests":"","exampleOutput":"12\n[15, 8]","expected":"4\n[16, 23]"},{"id":"py08","lang":"python","index":8,"tier":"Foundations","title":"Loops: for, while and range","overview":"Loops repeat work. for visits each item in an iterable; while continues while a condition is true. Many log-analysis scripts are loops with a counter.","points":["range(n) produces integers from 0 to n-1.","A counter must be initialized before the loop.","break exits a loop; continue skips the current iteration. A while loop needs a condition that eventually becomes false."],"syntax":"total = 0\nfor item in items:\n    total += item","example":"for i in range(1, 4):\n    print(i)\nremaining = 2\nwhile remaining > 0:\n    remaining -= 1\nprint(remaining)","task":"Use a for loop to sum the numbers [5, 12, 8, 20] and print the total once.","starter":"values = [5, 12, 8, 20]\ntotal = 0\n# Loop and print","hints":["Update total inside the for block.","Indent the addition, but put print() after the loop."],"solution":"values = [5, 12, 8, 20]\ntotal = 0\nfor value in values:\n    total += value\nprint(total)","mistake":"Printing inside the loop prints intermediate totals instead of one result.","quests":"7, 9, 14, 19","exampleOutput":"1\n2\n3\n0","expected":"45"},{"id":"py09","lang":"python","index":9,"tier":"Working with data","title":"Dictionaries and counters","overview":"Dictionaries map unique keys to values. They are useful for grouping events by operator, device or status.","points":["Use mapping[key] to read a known key.","get(key, default) handles missing keys safely.","items() iterates key/value pairs; a counter can use counts[key] = counts.get(key, 0) + 1."],"syntax":"counts = {}\ncounts[name] = counts.get(name, 0) + 1","example":"names = [\"nova\", \"echo\", \"nova\"]\ncounts = {}\nfor name in names:\n    counts[name] = counts.get(name, 0) + 1\nprint(counts[\"nova\"])","task":"Count occurrences of each name in [\"raven\", \"echo\", \"raven\", \"nova\", \"raven\"]. Print the count for raven.","starter":"names = [\"raven\", \"echo\", \"raven\", \"nova\", \"raven\"]\ncounts = {}\n# Count and print","hints":["Loop over names and use get() with a zero default.","After the loop, read counts[\"raven\"]."],"solution":"names = [\"raven\", \"echo\", \"raven\", \"nova\", \"raven\"]\ncounts = {}\nfor name in names:\n    counts[name] = counts.get(name, 0) + 1\nprint(counts[\"raven\"])","mistake":"counts[name] += 1 raises KeyError when the name has never been seen before.","quests":"7, 14, 19","exampleOutput":"2","expected":"3"},{"id":"py10","lang":"python","index":10,"tier":"Working with data","title":"Tuples, sets and deduplication","overview":"Tuples are ordered, immutable collections. Sets hold unique values and are especially useful when counting distinct records.","points":["Use a tuple for a fixed ordered pair.","set(values) removes duplicates; add() inserts a unique member.","Sets are unordered: use sorted() before printing when order matters."],"syntax":"pair = ('relay-a', 3)\nunique = set(values)","example":"events = [11, 11, 12, 14, 12]\nprint(len(set(events)))\nprint(sorted(set(events)))","task":"Count distinct IDs in [3, 2, 3, 5, 2, 7] and print the count.","starter":"ids = [3, 2, 3, 5, 2, 7]\n# Count unique IDs","hints":["Convert the list with set().","len() counts set members."],"solution":"ids = [3, 2, 3, 5, 2, 7]\nprint(len(set(ids)))","mistake":"len(ids) counts duplicates. Converting to a set does not change the original list.","quests":"19","exampleOutput":"3\n[11, 12, 14]","expected":"4"},{"id":"py11","lang":"python","index":11,"tier":"Working with data","title":"Functions and return values","overview":"Functions package reusable logic. Parameters are inputs, return sends a result to the caller, and local variables belong to that call.","points":["Define with def name(parameters): and indent the body.","return ends the function and provides a value; print only displays it.","Test with more than one input instead of embedding a specific answer."],"syntax":"def calculate(x):\n    return x * 2\nprint(calculate(5))","example":"def risk(severity, multiplier):\n    return severity * multiplier\nprint(risk(3, 10))\nprint(risk(5, 10))","task":"Define net(income, cost) returning income minus cost. Print net(100, 65) and net(55, 60), in that order.","starter":"def net(income, cost):\n    # Return the difference\n    pass\n\n# Call twice and print","hints":["Use return income - cost.","Print the results of the two function calls."],"solution":"def net(income, cost):\n    return income - cost\nprint(net(100, 65))\nprint(net(55, 60))","mistake":"A function that only prints its calculation returns None to the caller.","quests":"9, 10, 14, 19","exampleOutput":"30\n50","expected":"35\n-5"},{"id":"py12","lang":"python","index":12,"tier":"Working with data","title":"List comprehensions","overview":"Comprehensions build collections concisely from an iterable. A filter can keep only matching elements, then an expression transforms those elements.","points":["The expression before for produces each new item.","if after the iterable is a filter.","For complex conditions or multiple actions, a normal loop is usually more readable."],"syntax":"[expression for item in iterable if condition]","example":"values = [3, 9, 2, 12]\nhigh = [v for v in values if v >= 9]\nprint(high)","task":"From [2, 5, 8, 11], create a list of doubled values for items at least 5. Print the list.","starter":"values = [2, 5, 8, 11]\n# Filter and transform","hints":["The expression should be v * 2.","Add if v >= 5 after the for clause."],"solution":"values = [2, 5, 8, 11]\nprint([v * 2 for v in values if v >= 5])","mistake":"A comprehension creates a new list; it does not change the source collection.","quests":"9, 19","exampleOutput":"[9, 12]","expected":"[10, 16, 22]"},{"id":"py13","lang":"python","index":13,"tier":"Working with data","title":"Sorting, ranking and aggregation","overview":"Aggregate functions reduce a collection to a summary; sorting ranks items. A key function says what to compare without changing the underlying record.","points":["sum(), min(), max() and len() summarize values.","sorted(items, key=..., reverse=True) creates a descending list.","max(mapping, key=mapping.get) returns the key with the largest value; address ties deliberately."],"syntax":"best = max(counts, key=counts.get)\nranked = sorted(items, key=key_fn, reverse=True)","example":"severity = [3, 1, 5, 2]\nprint(sum(severity))\nprint(sorted(severity, reverse=True)[0])","task":"For counts={\"nova\": 2, \"raven\": 5, \"echo\": 3}, print the name with the highest count and then the sum of counts.","starter":"counts = {\"nova\": 2, \"raven\": 5, \"echo\": 3}\n# Rank and total","hints":["max(counts, key=counts.get) compares dictionary values.","sum(counts.values()) sums all counts."],"solution":"counts = {\"nova\": 2, \"raven\": 5, \"echo\": 3}\nprint(max(counts, key=counts.get))\nprint(sum(counts.values()))","mistake":"max(counts) alone compares the key strings alphabetically, not the counts.","quests":"7, 9, 14","exampleOutput":"11\n5","expected":"raven\n10"},{"id":"py14","lang":"python","index":14,"tier":"Working with data","title":"Reading and writing text files","overview":"Files contain persistent text or bytes. The with statement closes a file even if something goes wrong. Academy files live only in the practice worker.","points":["Use open(path, encoding='utf-8') to read text.","with open(path, 'w', encoding='utf-8') creates or replaces a training file.","read() reads all text; readline() reads one line; strip() removes surrounding whitespace."],"syntax":"with open('file.txt', encoding='utf-8') as f:\n    text = f.read().strip()","example":"with open(\"academy_message.txt\", encoding=\"utf-8\") as f:\n    message = f.read().strip()\nprint(len(message))","task":"Write the text \"study complete\" to a new notes.txt, then read the file and print its contents.","starter":"# Write notes.txt, then open it for reading","hints":["Use mode \"w\" and f.write(\"study complete\").","Open again with default read mode and print f.read()."],"solution":"with open(\"notes.txt\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"study complete\")\nwith open(\"notes.txt\", encoding=\"utf-8\") as f:\n    print(f.read())","mistake":"Opening in w mode replaces old content. These temporary files disappear after the run.","quests":"7, 18, 19","exampleOutput":"8","expected":"study complete"},{"id":"py15","lang":"python","index":15,"tier":"Working with data","title":"CSV and DictReader","overview":"CSV stores rows separated by line breaks and columns separated by commas. csv.DictReader treats the first row as column names and returns each following row as a dictionary.","points":["Import csv from the standard library.","Use with open(..., newline='', encoding='utf-8') to read a CSV.","CSV fields start as strings; convert numeric columns before arithmetic."],"syntax":"import csv\nwith open('academy_events.csv', newline='', encoding='utf-8') as f:\n    for row in csv.DictReader(f):\n        print(row['alias'])","example":"import csv\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    rows = list(csv.DictReader(f))\nprint(len(rows))\nprint(rows[0][\"alias\"])","task":"Read academy_events.csv. Sum the integer cost column for all rows and print the total.","starter":"import csv\ntotal = 0\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    # Loop over rows\n    pass\nprint(total)","hints":["Iterate csv.DictReader(f).","Add int(row[\"cost\"]) to total for every row."],"solution":"import csv\ntotal = 0\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    for row in csv.DictReader(f):\n        total += int(row[\"cost\"])\nprint(total)","mistake":"Calling int() on the entire row dictionary is wrong; convert the individual field.","quests":"7, 9, 10, 14, 19","exampleOutput":"6\nnova","expected":"820"},{"id":"py16","lang":"python","index":16,"tier":"Working with data","title":"Exceptions and input validation","overview":"Exceptions signal errors. try/except lets a program recover from specific expected problems instead of stopping abruptly. Validate incoming data before using it.","points":["Catch ValueError when a conversion may fail.","Handle only the errors you expect; avoid a bare except that hides mistakes.","else runs if no exception occurred; finally always runs."],"syntax":"try:\n    value = int(raw)\nexcept ValueError:\n    value = 0","example":"for raw in [\"12\", \"unknown\", \"7\"]:\n    try:\n        print(int(raw))\n    except ValueError:\n        print(\"invalid\")","task":"Sum valid integers from [\"8\", \"bad\", \"15\", \"?\", \"2\"]. Skip invalid values and print one total.","starter":"values = [\"8\", \"bad\", \"15\", \"?\", \"2\"]\ntotal = 0\n# Safely convert each value\nprint(total)","hints":["Wrap int(raw) in try/except ValueError inside a loop.","Use pass or continue in the exception branch."],"solution":"values = [\"8\", \"bad\", \"15\", \"?\", \"2\"]\ntotal = 0\nfor raw in values:\n    try:\n        total += int(raw)\n    except ValueError:\n        continue\nprint(total)","mistake":"If try surrounds the entire loop, the first bad value can prevent later valid rows from being processed.","quests":"","exampleOutput":"12\ninvalid\n7","expected":"25"},{"id":"py17","lang":"python","index":17,"tier":"Applied analysis","title":"JSON and structured data","overview":"JSON represents objects, arrays, strings, numbers, booleans and null. Python's json module converts JSON objects to dictionaries and arrays to lists.","points":["json.load(file) reads JSON from an open file; json.loads(text) parses a string.","Use dictionary keys and list indexes to navigate nested data.","json.dumps(value) serializes a Python value into JSON text."],"syntax":"import json\nwith open('academy_device.json') as f:\n    data = json.load(f)","example":"import json\nwith open(\"academy_device.json\", encoding=\"utf-8\") as f:\n    data = json.load(f)\nprint(data[\"device\"])\nprint(data[\"online\"])","task":"Read academy_device.json and print the largest number in readings.","starter":"import json\nwith open(\"academy_device.json\", encoding=\"utf-8\") as f:\n    data = json.load(f)\n# Find highest reading","hints":["data[\"readings\"] is a list.","Use max() on that list."],"solution":"import json\nwith open(\"academy_device.json\", encoding=\"utf-8\") as f:\n    data = json.load(f)\nprint(max(data[\"readings\"]))","mistake":"JSON true is Python True after parsing. Do not compare it to the string \"true\".","quests":"","exampleOutput":"relay-a\nTrue","expected":"19"},{"id":"py18","lang":"python","index":18,"tier":"Applied analysis","title":"Regular expressions","overview":"Regular expressions match text patterns. Use them to extract a structured value from fictional log lines when splitting is not enough.","points":["Import re. Raw strings r'...' make backslashes easier to read.","re.search() returns a match or None. A capturing group is read with group(1).","[0-9]+ matches one or more digits; use precise patterns to avoid capturing unrelated text."],"syntax":"match = re.search(r'id=([0-9]+)', text)\nif match:\n    print(match.group(1))","example":"import re\nline = \"device=relay-a code=204 status=ok\"\nm = re.search(r\"code=([0-9]+)\", line)\nif m:\n    print(m.group(1))","task":"Extract the numeric ticket ID from \"time=09:30 ticket=781 status=review\" and print it.","starter":"import re\nline = \"time=09:30 ticket=781 status=review\"\n# Find the ticket field","hints":["Search for the literal ticket= followed by digits.","Capture the digits in parentheses and print group(1)."],"solution":"import re\nline = \"time=09:30 ticket=781 status=review\"\nm = re.search(r\"ticket=([0-9]+)\", line)\nif m:\n    print(m.group(1))","mistake":"Searching for any digits without the ticket= prefix may return the time instead.","quests":"2, 4","exampleOutput":"204","expected":"781"},{"id":"py19","lang":"python","index":19,"tier":"Applied analysis","title":"Base64 encoding and decoding","overview":"Base64 is a reversible representation of bytes using printable characters. It is an encoding, not encryption; anyone who has the text can decode it.","points":["base64.b64encode() accepts bytes.","base64.b64decode() returns bytes; decode('utf-8') converts them to text.","Read and strip the file before decoding; invalid input can raise an error."],"syntax":"import base64\ntext = base64.b64decode(encoded).decode('utf-8')","example":"import base64\nencoded = base64.b64encode(b\"TRAINING\")\nprint(encoded.decode(\"ascii\"))\nprint(base64.b64decode(encoded).decode(\"utf-8\"))","task":"Read academy_message.txt and print its decoded text.","starter":"import base64\nwith open(\"academy_message.txt\", encoding=\"utf-8\") as f:\n    encoded = f.read().strip()\n# Decode and print","hints":["Apply base64.b64decode(encoded).","Decode the resulting bytes using .decode(\"utf-8\")."],"solution":"import base64\nwith open(\"academy_message.txt\", encoding=\"utf-8\") as f:\n    encoded = f.read().strip()\nprint(base64.b64decode(encoded).decode(\"utf-8\"))","mistake":"Printing bytes directly includes the b prefix; decode to a string for a clean report.","quests":"18","exampleOutput":"VFJBSU5JTkc=\nTRAINING","expected":"RELAY"},{"id":"py20","lang":"python","index":20,"tier":"Applied analysis","title":"Hash digests and integrity","overview":"A hash maps bytes to a fixed-length digest. Comparing a recomputed SHA-256 digest to a trusted reference can reveal whether training data changed. Hashes are not reversible encryption.","points":["Import hashlib and use hashlib.sha256(data).hexdigest().","Encode a string to bytes before hashing.","A digest mismatch signals different bytes, including whitespace changes; authenticity still requires a trusted reference."],"syntax":"import hashlib\ndigest = hashlib.sha256(text.encode('utf-8')).hexdigest()","example":"import hashlib\na = hashlib.sha256(b\"relay\").hexdigest()\nb = hashlib.sha256(b\"relay!\").hexdigest()\nprint(len(a))\nprint(a == b)","task":"Compute and print the SHA-256 hexadecimal digest of the exact text academy (lowercase, no newline).","starter":"import hashlib\ntext = \"academy\"\n# Hash and print","hints":["Use text.encode(\"utf-8\").","Call sha256(...).hexdigest(), then print."],"solution":"import hashlib\ntext = \"academy\"\nprint(hashlib.sha256(text.encode(\"utf-8\")).hexdigest())","mistake":"Do not confuse hexdigest() with digest(), which returns raw bytes.","quests":"4","exampleOutput":"64\nFalse","expected":"e6f933f76267778a781c8ceed4c85da4ef68694fd2217755e5f1a7a02884b98f"},{"id":"py21","lang":"python","index":21,"tier":"Applied analysis","title":"Multi-step log analysis","overview":"An investigation often combines reading, filtering, grouping and ranking. Build these in steps and keep the input file separate from the report.","points":["Read data with DictReader.","Filter rows before counting, so successful events do not inflate a failure count.","Check an empty collection before asking for its maximum; use deterministic ordering for ties."],"syntax":"counts = {}\nfor row in rows:\n    if row['status'] == 'failed':\n        name = row['alias']\n        counts[name] = counts.get(name, 0) + 1","example":"import csv\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    rows = list(csv.DictReader(f))\nprint(sum(1 for row in rows if row[\"status\"] == \"ok\"))","task":"Count failed events for each alias in academy_events.csv. Print the alias with the most failed events, then that alias’s count.","starter":"import csv\ncounts = {}\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    # Filter and count\n    pass\n# Find the top alias and print its count","hints":["Only add rows with status == \"failed\".","Use max(counts, key=counts.get) and look up the winning count."],"solution":"import csv\ncounts = {}\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    for row in csv.DictReader(f):\n        if row[\"status\"] == \"failed\":\n            name = row[\"alias\"]\n            counts[name] = counts.get(name, 0) + 1\nif counts:\n    top = max(counts, key=counts.get)\n    print(top)\n    print(counts[top])","mistake":"Counting every row measures activity, not failed activity.","quests":"7, 14, 19","exampleOutput":"2","expected":"nova\n2"},{"id":"py22","lang":"python","index":22,"tier":"Applied analysis","title":"Joining data with dictionaries","overview":"Two datasets often describe the same object using a shared key. A dictionary acts as a lookup index and avoids scanning the second list for every record.","points":["Choose the key that means the same thing in both sources.","Use get(key, default) for an unknown key.","Use the same type of key on both sides; string '1' and integer 1 are different."],"syntax":"lookup = {row['id']: row['name'] for row in directory}\nname = lookup.get(event['id'], 'unknown')","example":"devices = {1: \"relay-a\", 2: \"relay-b\"}\nevent_ids = [2, 3, 1]\nfor device_id in event_ids:\n    print(devices.get(device_id, \"unknown\"))","task":"For directory={10:\"north\", 20:\"south\"} and events=[20,10,99], print each event zone in order, using \"unknown\" if absent.","starter":"directory = {10: \"north\", 20: \"south\"}\nevents = [20, 10, 99]\n# Match each event","hints":["Loop over events, treating each ID as the lookup key.","Use directory.get(id, \"unknown\")."],"solution":"directory = {10: \"north\", 20: \"south\"}\nevents = [20, 10, 99]\nfor event_id in events:\n    print(directory.get(event_id, \"unknown\"))","mistake":"Nested for loops can work but become inefficient with large datasets; a lookup generally reduces repeated work.","quests":"10","exampleOutput":"relay-b\nunknown\nrelay-a","expected":"south\nnorth\nunknown"},{"id":"py23","lang":"python","index":23,"tier":"Applied analysis","title":"Testing functions and edge cases","overview":"Reliable programs work for more than one input. A test compares the actual result with an independently known expected result; assert raises AssertionError when a condition fails.","points":["Test ordinary, empty and boundary cases.","Keep the function separate from the print/reporting code.","A passing assertion is silent; a failed one signals a bug."],"syntax":"assert function(input_value) == expected","example":"def total(values):\n    return sum(values)\nassert total([2, 3]) == 5\nassert total([]) == 0\nprint(\"tests passed\")","task":"Define count_high(values) returning the number of values at least 3. Assert results for [3,1,5] (2), [] (0) and [2,3] (1). Print \"tests passed\".","starter":"def count_high(values):\n    # Return the count\n    pass\n\n# Add assertions and print","hints":["Use sum(1 for v in values if v >= 3).","Add three assert statements before the final print."],"solution":"def count_high(values):\n    return sum(1 for v in values if v >= 3)\nassert count_high([3, 1, 5]) == 2\nassert count_high([]) == 0\nassert count_high([2, 3]) == 1\nprint(\"tests passed\")","mistake":"Using > 3 excludes the boundary value 3. Test specification boundaries.","quests":"9, 14, 19","exampleOutput":"tests passed","expected":"tests passed"},{"id":"py24","lang":"python","index":24,"tier":"Applied analysis","title":"Capstone: a reusable incident report","overview":"Combine CSV parsing, numeric conversions, a pure function and a precise report. Separate reading the data from computing a result so you can test the computation on fresh data.","points":["Let the function receive rows; do not bake in the original file results.","Filter by the event status and severity; aggregate numeric cost.","Test the function with an empty collection and a small independent record before reading the file."],"syntax":"def summarize(rows):\n    selected = [r for r in rows if condition]\n    return len(selected), sum(int(r['cost']) for r in selected)","example":"import csv\ndef summarize(rows):\n    return len(rows), sum(int(r[\"cost\"]) for r in rows)\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    count, total = summarize(list(csv.DictReader(f)))\nprint(f\"events={count}, cost={total}\")","task":"Write summarize(rows) returning (count, total_cost) for failed events with severity >= 4. Test the empty list gives (0,0). Read academy_events.csv and print exactly \"events=<count>, cost=<total>\" with the actual values.","starter":"import csv\n\ndef summarize(rows):\n    # Filter and compute the tuple\n    pass\n\n# Test, read the file, and print the formatted result","hints":["Keep only rows with status==\"failed\" and int(severity)>=4.","Return len(selected) and the sum of integer costs, then unpack the tuple."],"solution":"import csv\ndef summarize(rows):\n    selected = [r for r in rows if r[\"status\"] == \"failed\" and int(r[\"severity\"]) >= 4]\n    return len(selected), sum(int(r[\"cost\"]) for r in selected)\nassert summarize([]) == (0, 0)\nassert summarize([{\"status\":\"failed\", \"severity\":\"4\", \"cost\":\"10\"}]) == (1, 10)\nwith open(\"academy_events.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    count, total = summarize(list(csv.DictReader(f)))\nprint(f\"events={count}, cost={total}\")","mistake":"If numeric fields are compared as text, values like \"10\" and \"4\" sort differently from numbers.","quests":"7, 9, 10, 14, 19","exampleOutput":"events=6, cost=820","expected":"events=2, cost=520"},{"id":"sql01","lang":"sql","index":1,"tier":"Foundations","title":"Tables, rows and SELECT","overview":"SQL queries relational databases. A table has named columns and rows. SELECT describes the result you want without specifying a loop over records.","points":["FROM identifies the source table.","SELECT * shows all columns; naming columns makes a report more precise.","Results have no guaranteed order unless ORDER BY is specified."],"syntax":"SELECT column1, column2 FROM table_name;","example":"SELECT id, alias FROM operators ORDER BY id;","task":"Return the name and zone of every device, sorted by id.","starter":"SELECT * FROM devices;","hints":["Use SELECT name, zone.","Add ORDER BY id for deterministic ordering."],"solution":"SELECT name, zone FROM devices ORDER BY id;","mistake":"SELECT alias FROM devices fails because alias belongs to operators, not devices.","quests":"6, 8","exampleOutput":[{"columns":["id","alias"],"values":[[1,"nova"],[2,"raven"],[3,"echo"],[4,"iris"]]}],"expected":{"columns":["name","zone"],"values":[["relay-a","north"],["relay-b","south"],["archive","north"],["lab","west"]]}},{"id":"sql02","lang":"sql","index":2,"tier":"Foundations","title":"WHERE and comparisons","overview":"WHERE filters the input rows before they are returned. A row qualifies only when its condition evaluates to true.","points":["Use = for equality in SQL, <> for inequality.","Use single quotes for text and unquoted numbers for numeric values.","Select only the columns the task requests."],"syntax":"SELECT columns FROM table_name WHERE column = value;","example":"SELECT id, severity FROM events WHERE severity >= 4 ORDER BY id;","task":"Return the id and cost of failed events, ordered by id.","starter":"SELECT id, cost FROM events\n-- Add a filter and ordering","hints":["The status values are text.","Use WHERE status = 'failed' followed by ORDER BY id."],"solution":"SELECT id, cost FROM events WHERE status = 'failed' ORDER BY id;","mistake":"WHERE belongs before ORDER BY. Text literals use single quotes.","quests":"6, 8, 13, 17","exampleOutput":[{"columns":["id","severity"],"values":[[3,5],[5,4],[8,5]]}],"expected":{"columns":["id","cost"],"values":[[1,120],[3,300],[5,220],[6,60],[8,400],[10,150]]}},{"id":"sql03","lang":"sql","index":3,"tier":"Foundations","title":"AND, OR, NOT and parentheses","overview":"Boolean operators combine filters. AND requires both predicates, OR requires at least one, and NOT negates a predicate. Parentheses make mixed conditions explicit.","points":["AND is evaluated before OR unless parentheses change grouping.","Combine conditions on separate columns.","NOT status = 'ok' excludes ok but does not automatically include SQL NULL."],"syntax":"WHERE condition1 AND (condition2 OR condition3)","example":"SELECT id FROM events\nWHERE status = 'failed' AND severity >= 3\nORDER BY id;","task":"Return event IDs where status is failed and cost is over 200, ordered by id.","starter":"SELECT id FROM events\n-- Combine two filters","hints":["Both conditions must hold, so use AND.","Use cost > 200 instead of cost >= 200."],"solution":"SELECT id FROM events WHERE status = 'failed' AND cost > 200 ORDER BY id;","mistake":"Using OR would also include expensive successes or cheap failures.","quests":"8, 13, 17","exampleOutput":[{"columns":["id"],"values":[[1],[3],[5],[8],[10]]}],"expected":{"columns":["id"],"values":[[3],[5],[8]]}},{"id":"sql04","lang":"sql","index":4,"tier":"Foundations","title":"Sorting and limiting results","overview":"ORDER BY sorts results. LIMIT restricts how many rows are returned. Together they let you retrieve the highest or lowest values reliably.","points":["ASC means ascending; DESC means descending.","Add an additional tie-breaker column when values may tie.","LIMIT is applied after ORDER BY in a SELECT."],"syntax":"ORDER BY amount DESC, id ASC LIMIT 3;","example":"SELECT id, cost FROM events ORDER BY cost DESC, id LIMIT 3;","task":"Return the id and severity of the two most severe events, with smaller id first when severity ties.","starter":"SELECT id, severity FROM events\n-- Sort, then limit","hints":["Sort severity DESC first, then id ASC.","LIMIT 2 returns at most two rows."],"solution":"SELECT id, severity FROM events ORDER BY severity DESC, id ASC LIMIT 2;","mistake":"LIMIT without ORDER BY does not guarantee the highest values.","quests":"13, 17","exampleOutput":[{"columns":["id","cost"],"values":[[8,400],[3,300],[5,220]]}],"expected":{"columns":["id","severity"],"values":[[3,5],[8,5]]}},{"id":"sql05","lang":"sql","index":5,"tier":"Foundations","title":"DISTINCT and aliases","overview":"DISTINCT eliminates duplicate result rows. AS gives a result column a readable label without changing the underlying table schema.","points":["DISTINCT applies to the whole selected row, not just the first column.","AS names a result expression.","Use DISTINCT only when duplicates genuinely do not matter."],"syntax":"SELECT DISTINCT column AS label FROM table_name;","example":"SELECT DISTINCT team AS team_name FROM operators ORDER BY team;","task":"Return the distinct device zones in alphabetical order, with column alias area.","starter":"SELECT zone FROM devices;","hints":["Add DISTINCT immediately after SELECT.","Use zone AS area and ORDER BY zone."],"solution":"SELECT DISTINCT zone AS area FROM devices ORDER BY zone;","mistake":"SELECT DISTINCT zone, name returns different rows for each zone/name combination.","quests":"","exampleOutput":[{"columns":["team_name"],"values":[["blue"],["red"]]}],"expected":{"columns":["area"],"values":[["north"],["south"],["west"]]},"checkColumns":true},{"id":"sql06","lang":"sql","index":6,"tier":"Foundations","title":"IN, BETWEEN and LIKE","overview":"IN matches one of several values; BETWEEN checks an inclusive range; LIKE searches text using wildcard characters.","points":["IN ('north','south') is shorthand for multiple OR comparisons.","BETWEEN includes both endpoints.","% matches zero or more characters and _ matches one character in LIKE."],"syntax":"WHERE value IN (a, b)\nWHERE amount BETWEEN low AND high\nWHERE name LIKE 'prefix%'","example":"SELECT name FROM devices WHERE name LIKE 'relay-%' ORDER BY name;","task":"Return the id and cost of events costing between 80 and 220 inclusive, ordered by id.","starter":"SELECT id, cost FROM events\n-- Filter the inclusive range","hints":["Use cost BETWEEN 80 AND 220.","Add ORDER BY id."],"solution":"SELECT id, cost FROM events WHERE cost BETWEEN 80 AND 220 ORDER BY id;","mistake":"BETWEEN 80 AND 220 includes the boundary values 80 and 220.","quests":"","exampleOutput":[{"columns":["name"],"values":[["relay-a"],["relay-b"]]}],"expected":{"columns":["id","cost"],"values":[[1,120],[4,80],[5,220],[9,90],[10,150]]}},{"id":"sql07","lang":"sql","index":7,"tier":"Foundations","title":"NULL, IS NULL and COALESCE","overview":"NULL represents an absent or unknown value. Unlike ordinary equality, comparisons with NULL yield unknown. COALESCE returns the first non-null argument.","points":["Use IS NULL and IS NOT NULL instead of = NULL.","NULL is different from an empty string or the number zero.","COALESCE(note, 'unrecorded') changes the displayed value, not the stored value."],"syntax":"WHERE note IS NULL\nSELECT COALESCE(note, 'unrecorded')","example":"SELECT id, COALESCE(note,'unrecorded') AS note_text\nFROM events WHERE id <= 3 ORDER BY id;","task":"Return only event IDs whose note is NULL, in id order.","starter":"SELECT id FROM events\n-- Find missing notes","hints":["Use WHERE note IS NULL.","Order the result by id."],"solution":"SELECT id FROM events WHERE note IS NULL ORDER BY id;","mistake":"WHERE note = NULL never matches an unknown value using normal SQL equality.","quests":"","exampleOutput":[{"columns":["id","note_text"],"values":[[1,"retry"],[2,"unrecorded"],[3,"review"]]}],"expected":{"columns":["id"],"values":[[2],[5],[9]]}},{"id":"sql08","lang":"sql","index":8,"tier":"Foundations","title":"Computed columns and CASE","overview":"SELECT can calculate derived values per row without modifying the stored data. CASE WHEN creates conditional labels or numbers within a query.","points":["Use arithmetic expressions and name them with AS.","CASE returns the result of the first true WHEN; ELSE handles the remainder.","All branches should return compatible types for a clear report."],"syntax":"CASE WHEN condition THEN value ELSE other END AS label","example":"SELECT id, cost * 2 AS doubled,\n CASE WHEN severity >= 4 THEN 'high' ELSE 'normal' END AS risk\nFROM events WHERE id <= 3 ORDER BY id;","task":"Return id and a label 'urgent' if severity is 5, otherwise 'review', for events 1–5 ordered by id.","starter":"SELECT id,\n -- Add a CASE expression\n severity\nFROM events WHERE id <= 5 ORDER BY id;","hints":["Use CASE WHEN severity = 5 THEN 'urgent'.","Add ELSE 'review' END AS priority."],"solution":"SELECT id, CASE WHEN severity = 5 THEN 'urgent' ELSE 'review' END AS priority\nFROM events WHERE id <= 5 ORDER BY id;","mistake":"CASE changes result values, not the underlying database records.","quests":"8, 13","exampleOutput":[{"columns":["id","doubled","risk"],"values":[[1,240,"normal"],[2,80,"normal"],[3,600,"high"]]}],"expected":{"columns":["id","priority"],"values":[[1,"review"],[2,"review"],[3,"urgent"],[4,"review"],[5,"review"]]}},{"id":"sql09","lang":"sql","index":9,"tier":"Working with data","title":"COUNT, SUM, MIN, MAX and AVG","overview":"Aggregate functions summarize multiple rows into a single value. They often appear with WHERE to summarize a subset of the table.","points":["COUNT(*) counts rows; COUNT(column) ignores NULL in that column.","SUM adds numeric values and AVG computes a mean.","MIN and MAX choose smallest and largest non-null values; SUM on no rows may return NULL."],"syntax":"SELECT COUNT(*), SUM(amount), AVG(amount) FROM table_name;","example":"SELECT COUNT(*) AS rows, SUM(cost) AS total FROM events WHERE status = 'ok';","task":"Return one row with the count of failed events and their total cost, in that column order.","starter":"SELECT COUNT(*) FROM events\n-- Add total and failed filter","hints":["Use COUNT(*) and SUM(cost) separated by a comma.","Filter status = 'failed' before aggregating."],"solution":"SELECT COUNT(*) AS failures, SUM(cost) AS total FROM events WHERE status = 'failed';","mistake":"COUNT(cost) counts non-null values, not their sum.","quests":"6, 8, 13","exampleOutput":[{"columns":["rows","total"],"values":[[4,240]]}],"expected":{"columns":["failures","total"],"values":[[6,1250]]}},{"id":"sql10","lang":"sql","index":10,"tier":"Working with data","title":"GROUP BY and grouped summaries","overview":"GROUP BY partitions rows sharing a value, allowing an aggregate to be calculated separately for every group.","points":["Every selected non-aggregated expression should appear in GROUP BY.","Groups can be sorted by their resulting aggregates.","GROUP BY does not impose display order; use ORDER BY."],"syntax":"SELECT category, COUNT(*) AS n FROM table_name GROUP BY category;","example":"SELECT status, COUNT(*) AS n FROM events GROUP BY status ORDER BY status;","task":"Return device_id and total cost for each device represented in events, ordered by device_id.","starter":"SELECT device_id, cost FROM events\n-- Aggregate and group","hints":["Select SUM(cost) rather than raw cost.","GROUP BY device_id, then ORDER BY device_id."],"solution":"SELECT device_id, SUM(cost) AS total FROM events GROUP BY device_id ORDER BY device_id;","mistake":"Selecting raw cost along with GROUP BY can produce an arbitrary row value in SQLite.","quests":"6, 8, 13","exampleOutput":[{"columns":["status","n"],"values":[["failed",6],["ok",4]]}],"expected":{"columns":["device_id","total"],"values":[[1,630],[2,350],[3,510]]}},{"id":"sql11","lang":"sql","index":11,"tier":"Working with data","title":"HAVING versus WHERE","overview":"WHERE filters individual input rows; HAVING filters groups after aggregation. They answer different questions and can be combined.","points":["WHERE status='failed' chooses rows for counting.","HAVING COUNT(*) >= 2 keeps groups meeting a count threshold.","GROUP BY comes before HAVING."],"syntax":"SELECT key, COUNT(*) FROM table_name\nWHERE predicate GROUP BY key HAVING COUNT(*) > 1;","example":"SELECT device_id, COUNT(*) AS n FROM events\nGROUP BY device_id HAVING COUNT(*) >= 3 ORDER BY device_id;","task":"Return device_id and failure count for devices with at least two failed events, ordered by device_id.","starter":"SELECT device_id, COUNT(*) AS n FROM events\n-- WHERE before GROUP BY, HAVING after","hints":["First filter failed rows using WHERE.","Then GROUP BY device_id and HAVING COUNT(*) >= 2."],"solution":"SELECT device_id, COUNT(*) AS n FROM events WHERE status = 'failed'\nGROUP BY device_id HAVING COUNT(*) >= 2 ORDER BY device_id;","mistake":"Aggregate COUNT(*) usually cannot be used in WHERE because groups are not yet formed.","quests":"6, 8, 13","exampleOutput":[{"columns":["device_id","n"],"values":[[1,4],[2,3],[3,3]]}],"expected":{"columns":["device_id","n"],"values":[[1,4]]}},{"id":"sql12","lang":"sql","index":12,"tier":"Working with data","title":"INNER JOIN and table aliases","overview":"A relational database stores related entities in separate tables. INNER JOIN combines rows when the ON condition matches a common key.","points":["Use table aliases such as e and o to qualify shared column names.","ON e.operator_id = o.id matches the foreign key to the primary key.","INNER JOIN excludes unmatched rows, including NULL foreign keys."],"syntax":"SELECT a.column, b.column FROM a JOIN b ON a.key=b.key;","example":"SELECT e.id, o.alias, e.status FROM events AS e\nJOIN operators AS o ON e.operator_id = o.id\nWHERE e.id <= 4 ORDER BY e.id;","task":"Return the id and device name for every failed event, ordered by event id.","starter":"SELECT e.id, d.name\nFROM events AS e\n-- JOIN devices and filter","hints":["Join devices AS d ON e.device_id = d.id.","Filter e.status = 'failed'; ORDER BY e.id."],"solution":"SELECT e.id, d.name FROM events AS e JOIN devices AS d ON e.device_id = d.id\nWHERE e.status = 'failed' ORDER BY e.id;","mistake":"A missing or incorrect ON condition may multiply rows or create wrong matches.","quests":"10, 13, 17","exampleOutput":[{"columns":["id","alias","status"],"values":[[1,"nova","failed"],[2,"raven","ok"],[3,"nova","failed"],[4,"echo","ok"]]}],"expected":{"columns":["id","name"],"values":[[1,"relay-a"],[3,"relay-a"],[5,"relay-b"],[6,"relay-a"],[8,"archive"],[10,"relay-a"]]}},{"id":"sql13","lang":"sql","index":13,"tier":"Working with data","title":"LEFT JOIN and missing matches","overview":"LEFT JOIN preserves all rows from the left table. If no row matches on the right, the right-side columns appear as NULL. This is useful for finding entities without activity.","points":["Keep the table you want to preserve on the left.","COUNT(right.id) counts actual matches; COUNT(*) would count the unmatched placeholder row.","Putting a right-side filter in WHERE can remove the unmatched rows; use ON for the matching condition when appropriate."],"syntax":"SELECT a.id, b.id FROM a LEFT JOIN b ON a.id = b.a_id;","example":"SELECT o.alias, COUNT(e.id) AS n FROM operators AS o\nLEFT JOIN events AS e ON o.id = e.operator_id\nGROUP BY o.id, o.alias ORDER BY o.id;","task":"Return device name and event count for every device, including devices with zero events, sorted by device id.","starter":"SELECT d.name, COUNT(*) FROM devices AS d\n-- Keep all devices and count actual events","hints":["Use LEFT JOIN events AS e ON d.id = e.device_id.","COUNT(e.id), GROUP BY d.id, d.name, ORDER BY d.id."],"solution":"SELECT d.name, COUNT(e.id) AS n FROM devices AS d\nLEFT JOIN events AS e ON d.id = e.device_id\nGROUP BY d.id, d.name ORDER BY d.id;","mistake":"Using INNER JOIN would omit devices with no event records.","quests":"10","exampleOutput":[{"columns":["alias","n"],"values":[["nova",3],["raven",3],["echo",3],["iris",0]]}],"expected":{"columns":["name","n"],"values":[["relay-a",4],["relay-b",3],["archive",3],["lab",0]]}},{"id":"sql14","lang":"sql","index":14,"tier":"Working with data","title":"Subqueries and EXISTS","overview":"A subquery is a query nested in another query. It can return a scalar, a set of keys, or a boolean existence result.","points":["Compare to a scalar subquery only when it returns one value.","IN can test membership in a single-column subquery result.","EXISTS checks whether at least one matching row exists, and NOT EXISTS checks absence."],"syntax":"SELECT id FROM a WHERE EXISTS (SELECT 1 FROM b WHERE b.a_id=a.id);","example":"SELECT id, cost FROM events\nWHERE cost > (SELECT AVG(cost) FROM events) ORDER BY id;","task":"Return aliases of operators who have at least one failed event, sorted alphabetically.","starter":"SELECT alias FROM operators AS o\n-- Check for matching failed event","hints":["Use EXISTS with events AS e correlated to o.id.","Inside it filter e.operator_id = o.id AND e.status = 'failed'."],"solution":"SELECT alias FROM operators AS o\nWHERE EXISTS (SELECT 1 FROM events AS e WHERE e.operator_id = o.id AND e.status = 'failed')\nORDER BY alias;","mistake":"A join without DISTINCT might return an operator multiple times; EXISTS does not.","quests":"10, 17","exampleOutput":[{"columns":["id","cost"],"values":[[3,300],[5,220],[8,400],[10,150]]}],"expected":{"columns":["alias"],"values":[["echo"],["nova"],["raven"]]}},{"id":"sql15","lang":"sql","index":15,"tier":"Working with data","title":"Common table expressions (CTEs)","overview":"A common table expression gives an intermediate query a name for the duration of one statement. CTEs make multi-step reporting easier to read and debug.","points":["WITH name AS (query) defines a CTE.","The following SELECT can reference that name like a table.","CTEs can be combined; they are not permanent database tables."],"syntax":"WITH totals AS (SELECT key, SUM(value) AS total FROM table_name GROUP BY key)\nSELECT * FROM totals;","example":"WITH totals AS (SELECT device_id, SUM(cost) AS total FROM events GROUP BY device_id)\nSELECT device_id, total FROM totals WHERE total >= 300 ORDER BY total DESC, device_id;","task":"Use a CTE to count failed events by device_id, then select device_id and count for groups with two or more failures, ordered by device_id.","starter":"WITH failures AS (\n    SELECT device_id, COUNT(*) AS n FROM events\n    -- Filter and group\n)\nSELECT * FROM failures;","hints":["Inside the CTE, filter status and GROUP BY device_id.","Outside, WHERE n >= 2 and ORDER BY device_id."],"solution":"WITH failures AS (SELECT device_id, COUNT(*) AS n FROM events\nWHERE status = 'failed' GROUP BY device_id)\nSELECT device_id, n FROM failures WHERE n >= 2 ORDER BY device_id;","mistake":"End the CTE and final SELECT with one semicolon; the CTE is not a separate statement.","quests":"10, 13","exampleOutput":[{"columns":["device_id","total"],"values":[[1,630],[3,510],[2,350]]}],"expected":{"columns":["device_id","n"],"values":[[1,4]]}},{"id":"sql16","lang":"sql","index":16,"tier":"Working with data","title":"Date and text functions","overview":"SQLite provides functions for manipulating text and date values. ISO-formatted dates (YYYY-MM-DD) sort chronologically when all values use that format.","points":["substr(text,start,length) uses one-based indexes in SQLite.","date(value,'+1 day') calculates a nearby date.","lower(), upper() and length() standardize or inspect text."],"syntax":"SELECT date(event_day, '+1 day'), upper(status) FROM events;","example":"SELECT id, date(event_day, '+1 day') AS next_day, upper(status) AS label\nFROM events WHERE id <= 3 ORDER BY id;","task":"Return id and the month prefix (YYYY-MM) of event_day for events 1–3, ordered by id.","starter":"SELECT id, event_day FROM events WHERE id <= 3 ORDER BY id;","hints":["Use substr(event_day, 1, 7).","Name it month; keep WHERE and ORDER BY."],"solution":"SELECT id, substr(event_day, 1, 7) AS month FROM events WHERE id <= 3 ORDER BY id;","mistake":"SQLite substr begins at 1, not Python's zero-based indexing.","quests":"","exampleOutput":[{"columns":["id","next_day","label"],"values":[[1,"2026-01-04","FAILED"],[2,"2026-01-04","OK"],[3,"2026-01-05","FAILED"]]}],"expected":{"columns":["id","month"],"values":[[1,"2026-01"],[2,"2026-01"],[3,"2026-01"]]}},{"id":"sql17","lang":"sql","index":17,"tier":"Applied analysis","title":"Window functions and rankings","overview":"Window functions compute values across related rows while preserving individual rows. Unlike GROUP BY, they do not collapse each group into one result.","points":["OVER(PARTITION BY ...) defines independent groups.","ORDER BY within OVER defines ranking order; outer ORDER BY controls display.","ROW_NUMBER gives unique sequence numbers; RANK can share a rank and leave gaps for ties."],"syntax":"ROW_NUMBER() OVER(PARTITION BY key ORDER BY value DESC, id) AS rn","example":"SELECT id, device_id, cost, ROW_NUMBER() OVER(PARTITION BY device_id ORDER BY cost DESC, id) AS rn\nFROM events ORDER BY device_id, rn;","task":"Rank every event globally by descending severity, smaller id first for ties. Return id, severity, and row number, ordered by row number.","starter":"SELECT id, severity,\n -- Add ROW_NUMBER() OVER (...)\n 1 AS rn\nFROM events ORDER BY rn;","hints":["Do not PARTITION BY for one global ranking.","Use ROW_NUMBER() OVER(ORDER BY severity DESC, id)."],"solution":"SELECT id, severity, ROW_NUMBER() OVER(ORDER BY severity DESC, id) AS rn\nFROM events ORDER BY rn;","mistake":"Window ORDER BY does not necessarily determine final row display order.","quests":"17","exampleOutput":[{"columns":["id","device_id","cost","rn"],"values":[[3,1,300,1],[10,1,150,2],[1,1,120,3],[6,1,60,4],[5,2,220,1],[9,2,90,2],[2,2,40,3],[8,3,400,1],[4,3,80,2],[7,3,30,3]]}],"expected":{"columns":["id","severity","rn"],"values":[[3,5,1],[8,5,2],[5,4,3],[1,3,4],[10,3,5],[4,2,6],[6,2,7],[9,2,8],[2,1,9],[7,1,10]]}},{"id":"sql18","lang":"sql","index":18,"tier":"Applied analysis","title":"UNION and UNION ALL","overview":"UNION combines compatible result sets vertically. UNION removes duplicates; UNION ALL retains every row. JOIN combines columns horizontally instead.","points":["Both SELECTs must have the same number of columns in corresponding order.","UNION ALL is appropriate when repeated rows represent real events.","Put a final ORDER BY after the combined query to sort the whole result."],"syntax":"SELECT name FROM a UNION SELECT name FROM b ORDER BY name;","example":"SELECT alias AS label FROM operators\nUNION SELECT name AS label FROM devices ORDER BY label;","task":"Return the distinct zone labels from devices plus the label 'central', sorted alphabetically.","starter":"SELECT zone AS label FROM devices\n-- Combine with a literal SELECT","hints":["Use UNION, not UNION ALL, to deduplicate zones.","Second SELECT can be SELECT 'central'; finish with ORDER BY label."],"solution":"SELECT zone AS label FROM devices UNION SELECT 'central' ORDER BY label;","mistake":"UNION on queries with different column counts produces an error.","quests":"","exampleOutput":[{"columns":["label"],"values":[["archive"],["echo"],["iris"],["lab"],["nova"],["raven"],["relay-a"],["relay-b"]]}],"expected":{"columns":["label"],"values":[["central"],["north"],["south"],["west"]]}},{"id":"sql19","lang":"sql","index":19,"tier":"Applied analysis","title":"CREATE TABLE and constraints","overview":"CREATE TABLE defines a new table and its columns. Constraints protect data quality: primary keys identify rows, NOT NULL requires a value, and CHECK restricts allowed values.","points":["Choose INTEGER, TEXT, or REAL according to the data.","PRIMARY KEY enforces unique identity; foreign keys refer to other tables.","SQLite uses type affinity, so constraints matter; this sandbox resets on every run."],"syntax":"CREATE TABLE table_name (id INTEGER PRIMARY KEY, name TEXT NOT NULL);","example":"CREATE TABLE study_notes (id INTEGER PRIMARY KEY, topic TEXT NOT NULL);\nINSERT INTO study_notes VALUES (1,'joins');\nSELECT id, topic FROM study_notes;","task":"Create a table badges with id INTEGER PRIMARY KEY and label TEXT NOT NULL. Insert (1,'learner') and select id and label.","starter":"-- Create badges, insert a row, and select it","hints":["Use CREATE TABLE badges (...).","INSERT INTO badges VALUES (1, 'learner'); then SELECT id, label FROM badges."],"solution":"CREATE TABLE badges (id INTEGER PRIMARY KEY, label TEXT NOT NULL);\nINSERT INTO badges VALUES (1,'learner');\nSELECT id, label FROM badges;","mistake":"Only the final result set is compared in practice. All database changes are discarded when the run ends.","quests":"","exampleOutput":[{"columns":["id","topic"],"values":[[1,"joins"]]}],"expected":{"columns":["id","label"],"values":[[1,"learner"]]}},{"id":"sql20","lang":"sql","index":20,"tier":"Applied analysis","title":"INSERT, UPDATE and DELETE","overview":"Data modification statements change stored records. Use INSERT to add, UPDATE to edit, and DELETE to remove. Academy modifications happen only in a fresh disposable training database.","points":["Name target columns when inserting, especially when not supplying every column.","Use a precise WHERE with UPDATE and DELETE.","Always preview the affected rows with a SELECT before applying changes to a real database."],"syntax":"INSERT INTO table_name (id, name) VALUES (1,'sample');\nUPDATE table_name SET name='new' WHERE id=1;\nDELETE FROM table_name WHERE id=1;","example":"CREATE TABLE notes(id INTEGER PRIMARY KEY, label TEXT);\nINSERT INTO notes VALUES (1,'draft'), (2,'old');\nUPDATE notes SET label='reviewed' WHERE id=1;\nDELETE FROM notes WHERE id=2;\nSELECT id, label FROM notes;","task":"Using the training devices table, insert id 5, name 'test-node', zone 'west'; update only its zone to 'north'; return id, name, zone for id 5.","starter":"-- INSERT one device, UPDATE only id=5, SELECT it","hints":["INSERT INTO devices (id,name,zone) VALUES (5,'test-node','west').","UPDATE devices SET zone='north' WHERE id=5, then query that ID."],"solution":"INSERT INTO devices (id,name,zone) VALUES (5,'test-node','west');\nUPDATE devices SET zone='north' WHERE id=5;\nSELECT id,name,zone FROM devices WHERE id=5;","mistake":"UPDATE or DELETE without WHERE can affect every row. Never practice on a live system.","quests":"","exampleOutput":[{"columns":["id","label"],"values":[[1,"reviewed"]]}],"expected":{"columns":["id","name","zone"],"values":[[5,"test-node","north"]]}},{"id":"sql21","lang":"sql","index":21,"tier":"Applied analysis","title":"Transactions and rollback","overview":"A transaction groups related changes into a single unit. COMMIT makes them permanent within a database; ROLLBACK discards changes since BEGIN. SQLite also supports savepoints.","points":["BEGIN starts an explicit transaction.","COMMIT accepts the changes; ROLLBACK undoes them.","Transactions support consistency: do not leave a partially applied set of changes."],"syntax":"BEGIN;\nUPDATE table_name SET value=... WHERE id=...;\nROLLBACK;","example":"BEGIN;\nUPDATE events SET cost=999 WHERE id=1;\nROLLBACK;\nSELECT id,cost FROM events WHERE id=1;","task":"Start a transaction, change the cost of event 2 to 500, rollback, and select id and cost for event 2 to observe the original cost.","starter":"-- BEGIN, UPDATE, ROLLBACK, SELECT","hints":["Use BEGIN; before UPDATE.","Use ROLLBACK; before the final SELECT."],"solution":"BEGIN;\nUPDATE events SET cost=500 WHERE id=2;\nROLLBACK;\nSELECT id,cost FROM events WHERE id=2;","mistake":"COMMIT would make the change visible in this run; ROLLBACK must occur before your final SELECT.","quests":"","exampleOutput":[{"columns":["id","cost"],"values":[[1,120]]}],"expected":{"columns":["id","cost"],"values":[[2,40]]}},{"id":"sql22","lang":"sql","index":22,"tier":"Applied analysis","title":"Indexes and query plans","overview":"An index provides a searchable structure that can reduce table scans for filters and joins. Indexes cost space and write maintenance. SQLite EXPLAIN QUERY PLAN describes the planner's chosen access strategy.","points":["CREATE INDEX idx ON table_name(column) creates a non-unique index.","Index columns often appear in selective WHERE or JOIN conditions.","Use EXPLAIN QUERY PLAN SELECT ... to inspect the strategy; exact plan text can differ by engine/version."],"syntax":"CREATE INDEX idx_status ON events(status);\nEXPLAIN QUERY PLAN SELECT id FROM events WHERE status='failed';","example":"CREATE INDEX idx_event_status ON events(status);\nEXPLAIN QUERY PLAN SELECT id FROM events WHERE status='failed';","task":"Create an index on events(device_id), then return IDs for events on device 2 in ascending order. The checker compares the final SELECT; inspect query plans separately.","starter":"-- CREATE INDEX, then SELECT","hints":["CREATE INDEX idx_device ON events(device_id).","SELECT id FROM events WHERE device_id = 2 ORDER BY id."],"solution":"CREATE INDEX idx_device ON events(device_id);\nSELECT id FROM events WHERE device_id = 2 ORDER BY id;","mistake":"An index does not guarantee faster queries on tiny datasets; the planner may still choose a scan.","quests":"","exampleOutput":[{"columns":["id","parent","notused","detail"],"values":[[2,0,54,"SEARCH events USING COVERING INDEX idx_event_status (status=?)"]]}],"expected":{"columns":["id"],"values":[[2],[5],[9]]}},{"id":"sql23","lang":"sql","index":23,"tier":"Applied analysis","title":"Conditional aggregation and NULL handling","overview":"Conditional aggregation summarizes several categories in a single pass. CASE inside SUM or COUNT transforms each row into a contribution before aggregation.","points":["SUM(CASE WHEN ... THEN 1 ELSE 0 END) counts matching rows.","SUM(CASE WHEN ... THEN cost ELSE 0 END) totals only matching costs.","Prefer COALESCE(SUM(...),0) when an empty result should be zero."],"syntax":"SELECT SUM(CASE WHEN condition THEN value ELSE 0 END) FROM table_name;","example":"SELECT device_id,\nSUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failures,\nSUM(CASE WHEN status='ok' THEN 1 ELSE 0 END) AS successes\nFROM events GROUP BY device_id ORDER BY device_id;","task":"Return a single row with the sum of failed-event cost and the sum of ok-event cost, in that order, using one aggregate query.","starter":"SELECT\n -- two conditional SUM columns\n SUM(cost)\nFROM events;","hints":["Use two SUM(CASE WHEN status=... THEN cost ELSE 0 END) expressions.","The first condition is failed, the second ok."],"solution":"SELECT SUM(CASE WHEN status='failed' THEN cost ELSE 0 END) AS failed_cost,\nSUM(CASE WHEN status='ok' THEN cost ELSE 0 END) AS ok_cost FROM events;","mistake":"WHERE status='failed' would remove ok rows before the second sum can include them.","quests":"8, 13","exampleOutput":[{"columns":["device_id","failures","successes"],"values":[[1,4,0],[2,1,2],[3,1,2]]}],"expected":{"columns":["failed_cost","ok_cost"],"values":[[1250,240]]}},{"id":"sql24","lang":"sql","index":24,"tier":"Applied analysis","title":"Capstone: device investigation report","overview":"Combine a LEFT JOIN, filtering in ON, grouping, aggregates and deterministic sorting to build a report that includes inactive devices. This mirrors a common analyst workflow in the campaign.","points":["Preserve every device using LEFT JOIN.","Join only failed events with severity >= 3; COUNT(e.id) measures actual matches.","Use COALESCE(SUM(e.cost),0), group by device, then sort by cost descending and name ascending."],"syntax":"SELECT d.name, COUNT(e.id), COALESCE(SUM(e.cost),0)\nFROM devices AS d LEFT JOIN events AS e ON ...\nGROUP BY d.id,d.name ORDER BY ...;","example":"SELECT d.name, COUNT(e.id) AS events FROM devices AS d\nLEFT JOIN events AS e ON d.id=e.device_id\nGROUP BY d.id,d.name ORDER BY d.name;","task":"Return device name, count of failed events with severity >= 3, and their total cost. Include devices with no matching events (zero count and cost). Sort by total cost descending, then name ascending.","starter":"SELECT d.name, COUNT(e.id) AS failures, COALESCE(SUM(e.cost),0) AS total\nFROM devices AS d\n-- JOIN, filter, group and order","hints":["LEFT JOIN events AS e ON d.id=e.device_id AND e.status='failed' AND e.severity>=3.","GROUP BY d.id,d.name ORDER BY total DESC,d.name."],"solution":"SELECT d.name, COUNT(e.id) AS failures, COALESCE(SUM(e.cost),0) AS total\nFROM devices AS d LEFT JOIN events AS e\nON d.id=e.device_id AND e.status='failed' AND e.severity>=3\nGROUP BY d.id,d.name ORDER BY total DESC,d.name;","mistake":"A WHERE filter on the right table excludes unmatched devices. Placing the criterion in ON preserves them.","quests":"10, 13, 17","exampleOutput":[{"columns":["name","events"],"values":[["archive",3],["lab",0],["relay-a",4],["relay-b",3]]}],"expected":{"columns":["name","failures","total"],"values":[["relay-a",3,570],["archive",1,400],["relay-b",1,220],["lab",0,0]]}}],"files":{"academy_events.csv":"alias,status,severity,cost\nnova,failed,3,120\nraven,ok,1,40\nnova,failed,5,300\necho,ok,2,80\nraven,failed,4,220\necho,failed,2,60\n","academy_device.json":"{\"device\":\"relay-a\",\"online\":true,\"readings\":[12,19,15],\"owner\":\"nova\"}","academy_message.txt":"UkVMQVk="},"schema":"\nPRAGMA foreign_keys=ON;\nCREATE TABLE operators (id INTEGER PRIMARY KEY, alias TEXT NOT NULL, team TEXT NOT NULL);\nCREATE TABLE devices (id INTEGER PRIMARY KEY, name TEXT NOT NULL, zone TEXT NOT NULL);\nCREATE TABLE events (\n id INTEGER PRIMARY KEY, operator_id INTEGER REFERENCES operators(id),\n device_id INTEGER REFERENCES devices(id), status TEXT NOT NULL,\n severity INTEGER NOT NULL, cost INTEGER NOT NULL, event_day TEXT NOT NULL, note TEXT\n);\nINSERT INTO operators VALUES (1,'nova','blue'),(2,'raven','red'),(3,'echo','blue'),(4,'iris','red');\nINSERT INTO devices VALUES (1,'relay-a','north'),(2,'relay-b','south'),(3,'archive','north'),(4,'lab','west');\nINSERT INTO events VALUES\n (1,1,1,'failed',3,120,'2026-01-03','retry'),\n (2,2,2,'ok',1,40,'2026-01-03',NULL),\n (3,1,1,'failed',5,300,'2026-01-04','review'),\n (4,3,3,'ok',2,80,'2026-01-04','verified'),\n (5,2,2,'failed',4,220,'2026-01-05',NULL),\n (6,3,1,'failed',2,60,'2026-01-05','retry'),\n (7,1,3,'ok',1,30,'2026-01-06','verified'),\n (8,2,3,'failed',5,400,'2026-01-07','review'),\n (9,3,2,'ok',2,90,'2026-01-07',NULL),\n (10,NULL,1,'failed',3,150,'2026-01-08','unassigned');\n"};
const acdWorkerSource="// Disposable practice worker. Receives only a synthetic training dataset and learner source.\n// The game and mission runtime, cloud checkpoint, and financial ledger are not passed in.\nself.onmessage=async ({data})=>{\n const logs=[];let size=0,overflow=false;\n function collect(line){const s=String(line);size+=s.length+1;if(size>16000 || logs.length>=250){overflow=true;return;}logs.push(s);}\n try{\n  const {lang,code,files,schema}=data;\n  if(!['python','sql'].includes(lang)||typeof code!=='string'||!code.trim()||code.length>16000)throw Error('Write between 1 and 16,000 characters.');\n  if(lang==='python'){\n   importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');\n   const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});\n   for(const [name,body] of Object.entries(files))py.FS.writeFile(name,body);\n   py.setStdout({batched:collect});py.setStderr({batched:collect});\n   const globals=py.toPy({});\n   try{const result=await py.runPythonAsync(code,{globals});if(result?.destroy)result.destroy();}\n   finally{globals.destroy();}\n   if(overflow)throw Error('Output exceeded the practice limit (250 lines or 16,000 characters).');\n   self.postMessage({ok:true,output:logs.join('\\n')});\n  }else{\n   importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');\n   const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});\n   const db=new SQL.Database();\n   try{\n    db.run(schema);\n    const results=db.exec(code);\n    // Prevent oversized responses; a long or looping query can be terminated from the UI.\n    if(results.length>20||results.some(x=>x.values.length>250||x.columns.length>40)||JSON.stringify(results).length>32000)throw Error('Result exceeded the practice limit (250 rows, 40 columns per result, or 32 KB).');\n    self.postMessage({ok:true,results});\n   }finally{db.close();}\n  }\n }catch(e){self.postMessage({ok:false,error:String(e).slice(0,2400),output:logs.join('\\n')});}\n};\n";
// Academy state is separate from campaign cloud payload, drafts and finance.
const acdById=new Map(acdCurriculum.lessons.map(l=>[l.id,l]));
const acdTracks={python:acdCurriculum.lessons.filter(l=>l.lang==='python'),sql:acdCurriculum.lessons.filter(l=>l.lang==='sql')};
let acdOwner=null,acdProgress=new Set(),acdId='',acdLang='python',acdMode='example',acdHintIndex=0,acdDrafts=new Map(),acdWorker=null,acdTimeout=0,acdSerial=0,acdBusy=false,acdStorageWarn=false,acdRecommended=null;
const acdKey=()=> 'nullaccess_academy_v1:'+(accountSlot===null?'guest':'uid:'+accountSlot);
function acdReadProgress(key){try{const ids=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(ids)?ids.filter(id=>acdById.has(id)):[]);}catch{return new Set();}}
function acdStatus(message,kind=''){const el=$('acdStatus');el.textContent=message;el.dataset.state=kind;}
function acdStop(message='Ready',kind='',finished=false){
 ++acdSerial;clearTimeout(acdTimeout);if(acdWorker){if(finished)acdWorker.release();else acdWorker.terminate();}acdWorker=null;acdBusy=false;
 $('acdRun').disabled=false;$('acdStop').disabled=true;$('acdCode').readOnly=false;acdStatus(message,kind);
}
function acdSyncOwner(){
 const key=acdKey();if(acdOwner===key)return false;
 acdStop();acdOwner=key;acdProgress=acdReadProgress(key);acdId='';acdLang='python';acdMode='example';acdDrafts.clear();acdStorageWarn=false;
 $('acdSearch').value='';$('acdTier').value='Foundations';$('acdOutput').textContent='';$('acdCode').value='';return true;
}
function acdStats(){
 const done=lang=>acdTracks[lang].filter(l=>acdProgress.has(l.id)).length;
 $('acdProgressText').textContent=acdProgress.size+' / '+acdById.size+' lessons checked';$('acdProgress').max=acdById.size;$('acdProgress').value=acdProgress.size;
 $('acdPyCount').textContent=done('python')+'/'+acdTracks.python.length;$('acdSqlCount').textContent=done('sql')+'/'+acdTracks.sql.length;
 $('acdProgressNote').textContent=acdStorageWarn?'Storage unavailable: checked exercises are retained for this session only.':'Progress is saved on this device, separately for each operator.';
 $('acdChecked').textContent=acdProgress.has(acdId)?'✓ Exercise output checked':'Exercise not checked yet';
}
function acdMark(id){if(acdKey()!==acdOwner||!acdById.has(id))return;for(const old of acdReadProgress(acdOwner))acdProgress.add(old);acdProgress.add(id);
 try{localStorage.setItem(acdOwner,JSON.stringify([...acdProgress].sort()));acdStorageWarn=false;}catch{acdStorageWarn=true;}
 acdStats();acdList();
}
function acdList(){
 const q=$('acdSearch').value.trim().toLowerCase(),tier=$('acdTier').value||'Foundations';
 const list=acdTracks[acdLang].filter(l=>(q||tier==='all'||l.tier===tier)&&(!q||[l.title,l.overview,l.syntax,l.points.join(' '),l.task].join(' ').toLowerCase().includes(q)));
 const host=$('acdLessons');host.replaceChildren();
 for(const l of list){const b=document.createElement('button');b.type='button';b.setAttribute('aria-current',String(l.id===acdId));b.dataset.lesson=l.id;
  const index=document.createElement('span');index.textContent=String(l.index).padStart(2,'0');
  const title=document.createElement('strong');title.textContent=l.title;
  const done=document.createElement('span');done.textContent=acdProgress.has(l.id)?'✓':'';if(acdProgress.has(l.id))b.setAttribute('aria-label',l.title+', exercise checked');
  b.append(index,title,done);b.onclick=()=>acdSelect(l.id);host.append(b);
 }
 $('acdListStatus').textContent=list.length?(list.length+' lesson'+(list.length===1?'':'s')+(q?' found':' in this level')):'No matches. Try another keyword.';
 $('acdPython').setAttribute('aria-pressed',String(acdLang==='python'));$('acdSql').setAttribute('aria-pressed',String(acdLang==='sql'));
}
function acdPaint(id,source,lang){studioHighlight({value:source,scrollTop:0,scrollLeft:0},$(id),lang);}
function acdHighlight(){studioHighlight($('acdCode'),$('acdHighlight'),acdLang);}
function acdFormatResult(results){return results.length?results.map(r=>r.columns.join(' | ')+'\n'+(r.values.length?r.values.map(row=>row.map(v=>v===null?'NULL':String(v)).join(' | ')).join('\n'):'(no rows)')).join('\n\n'):'Statement completed. No result rows.';}
function acdRemember(){if(acdId)acdDrafts.set(acdId+':'+acdMode,$('acdCode').value);}
function acdSetMode(mode,force=false,solution=false){
 const l=acdById.get(acdId);if(!l)return;
 acdStop('Ready');acdRemember();acdMode=mode;
 const key=l.id+':'+mode;const original=mode==='example'?l.example:l.starter;
 $('acdCode').value=solution?l.solution:force?original:(acdDrafts.get(key)??original);
 acdDrafts.set(key,$('acdCode').value);
 $('acdMode').textContent=mode==='example'?'Example mode · edit and experiment':'Exercise mode · run to compare your output';
 $('acdRun').textContent=mode==='example'?'Run example':'Run & check exercise';$('acdOutput').textContent='';acdHighlight();
}
function acdRecommend(){
 const number=active().level;
 const candidates=acdCurriculum.lessons.filter(l=>l.quests.split(',').map(x=>x.trim()).includes(String(number)));
 acdRecommended=candidates.find(l=>!acdProgress.has(l.id))||candidates[0]||null;$('acdRecommend').hidden=!acdRecommended;
 if(acdRecommended)$('acdRecommendText').textContent='Quest '+number+' · Suggested study: '+acdRecommended.title;
}
function acdSelect(id){
 const lesson=acdById.get(id);if(!lesson)return;
 acdSyncOwner();acdRemember();acdStop('Ready');acdId=id;acdLang=lesson.lang;acdMode='example';acdHintIndex=0;
 $('acdTier').value=lesson.tier;
 $('acdLessonMeta').textContent=(lesson.lang==='python'?'Python':'SQL')+' · '+lesson.tier+' · '+lesson.index+' of '+acdTracks[lesson.lang].length;
 $('acdLessonTitle').textContent=lesson.title;$('acdOverview').textContent=lesson.overview;$('acdMistake').textContent=lesson.mistake;
 $('acdMissionLink').textContent=lesson.quests?'Skills used in quest(s): '+lesson.quests:'Build foundational skills for later investigations.';
 const points=$('acdPoints');points.replaceChildren();for(const point of lesson.points){const li=document.createElement('li');li.textContent=point;points.append(li);}
 acdPaint('acdSyntax',lesson.syntax,lesson.lang);acdPaint('acdExampleCode',lesson.example,lesson.lang);acdPaint('acdSolutionCode',lesson.solution,lesson.lang);
 $('acdExampleOutput').textContent=lesson.lang==='python'?lesson.exampleOutput:acdFormatResult(lesson.exampleOutput);
 $('acdTask').textContent=lesson.task;$('acdHintText').hidden=true;$('acdHintText').textContent='';$('acdSolutionBox').hidden=true;$('acdReveal').textContent='Show solution';$('acdReveal').setAttribute('aria-expanded','false');
 $('acdDataTitle').textContent=lesson.lang==='python'?'Training files · CSV, JSON and text':'Training database · schema and sample rows';
 $('acdData').textContent=lesson.lang==='python'?Object.entries(acdCurriculum.files).map(([name,body])=>name+'\n'+body).join('\n\n'):acdCurriculum.schema.trim();
 $('acdCodeLabel').textContent=lesson.lang==='python'?'Python source · lesson.py':'SQLite query · lesson.sql';
 // Set the new lesson's draft before switching mode, so the previous lesson never overwrites it.
 $('acdCode').value=acdDrafts.get(id+':example')??lesson.example;acdSetMode('example');
 const n=lesson.index;$('acdPrev').disabled=n===1;$('acdNext').disabled=n===acdTracks[lesson.lang].length;
 acdStats();acdList();acdRecommend();
}
function acdOpen(){
 const fresh=acdSyncOwner();
 if(fresh||!acdId){acdSelect(acdTracks[acdLang].find(l=>!acdProgress.has(l.id))?.id||acdTracks[acdLang][0].id);}
 else{for(const id of acdReadProgress(acdOwner))acdProgress.add(id);acdStats();acdList();acdRecommend();}
}
function acdChangeTrack(lang){
 acdSyncOwner();$('acdSearch').value='';
 const lesson=acdTracks[lang].find(l=>!acdProgress.has(l.id))||acdTracks[lang][0];acdSelect(lesson.id);
}
function acdMove(offset){
 const l=acdById.get(acdId);if(!l)return;const next=acdTracks[l.lang][l.index-1+offset];if(next){$('acdSearch').value='';acdSelect(next.id);$('acdLessonTitle').scrollIntoView?.({block:'nearest'});}
}
function acdNormalize(s){return String(s??'').replace(/\r\n/g,'\n').replace(/\n+$/,'');}
function acdMatches(lesson,data){
 if(!data?.ok)return false;
 if(lesson.lang==='python')return acdNormalize(data.output)===acdNormalize(lesson.expected);
 if(!Array.isArray(data.results)||!data.results.length)return false;
 const result=data.results[data.results.length-1];
 // Equivalent column names are accepted unless the lesson explicitly teaches aliases.
 if(lesson.checkColumns&&JSON.stringify(result.columns)!==JSON.stringify(lesson.expected.columns))return false;
 return JSON.stringify(result.values)===JSON.stringify(lesson.expected.values)&&result.columns.length===lesson.expected.columns.length;
}
function acdRun(){
 if(acdBusy||acdSyncOwner())return;
 const l=acdById.get(acdId);if(!l)return;const code=$('acdCode').value;
 if(!code.trim()){acdStatus('Write a little code first.','warn');return;}
 if(navigator.onLine===false){acdStatus('Offline: read the reference output and hints. Live code requires an internet connection to load its runtime.','warn');return;}
 acdRemember();acdBusy=true;$('acdRun').disabled=true;$('acdStop').disabled=false;$('acdCode').readOnly=true;$('acdOutput').textContent='';
 acdStatus('Starting '+(l.lang==='python'?'Python':'SQLite')+' runtime… The first run may take a moment.');
 const job=++acdSerial,owner=acdOwner,mode=acdMode;
 const current=()=>job===acdSerial&&owner===acdKey()&&l.id===acdId;
 try{
  acdWorker=p9Acquire(l.lang,'academy');
  acdWorker.onmessage=e=>{
   if(!current())return;
   const d=e.data;const out=l.lang==='python'?String(d?.output??''):Array.isArray(d?.results)?acdFormatResult(d.results):'';
   $('acdOutput').textContent=out||'(no output)';
   if(!d?.ok){acdStop('Runtime error · '+String(d?.error||'Unknown error')+' — review the lesson or try a hint.','error',true);return;}
   if(mode==='exercise'){
    const pass=acdMatches(l,d);if(pass){acdMark(l.id);acdStop('Passed — your result matches this practice exercise.','pass',true);}
    else acdStop('Not yet: your output differs from the expected result. Check the task, data types and result order, then try a hint.','warn',true);
   }else acdStop('Example finished. Change the code and try again.','pass',true);
  };
  acdWorker.onerror=()=>{if(current())acdStop('Live runtime unavailable. Check your connection and try again; reference output remains available.','error');};
  acdTimeout=setTimeout(()=>{if(current())acdStop('Execution timed out. Check for infinite loops or retry when the runtime can connect.','warn');},45000);
  acdWorker.postMessage({lang:l.lang,code,files:acdCurriculum.files,schema:acdCurriculum.schema});
 }catch(e){acdStop('Unable to start the practice runtime: '+String(e).slice(0,160),'error');}
}
$('acdPython').onclick=()=>acdChangeTrack('python');$('acdSql').onclick=()=>acdChangeTrack('sql');
$('acdSearch').oninput=acdList;$('acdTier').onchange=()=>{$('acdSearch').value='';acdList();};
$('acdRecommendOpen').onclick=()=>{if(acdRecommended){$('acdSearch').value='';acdSelect(acdRecommended.id);}};
$('acdLoadExample').onclick=()=>{acdSetMode('example');$('acdPlayground').scrollIntoView?.({block:'nearest'});};
$('acdLoadExercise').onclick=()=>{acdSetMode('exercise');$('acdPlayground').scrollIntoView?.({block:'nearest'});};
$('acdReset').onclick=()=>{if(confirm('Reset this practice draft to its original?'))acdSetMode(acdMode,true);};
$('acdHint').onclick=()=>{const l=acdById.get(acdId);if(!l)return;acdHintIndex=Math.min(acdHintIndex+1,l.hints.length);$('acdHintText').hidden=false;$('acdHintText').textContent='Hint '+acdHintIndex+'/'+l.hints.length+' · '+l.hints[acdHintIndex-1];};
$('acdReveal').onclick=()=>{const box=$('acdSolutionBox');box.hidden=!box.hidden;$('acdReveal').textContent=box.hidden?'Show solution':'Hide solution';$('acdReveal').setAttribute('aria-expanded',String(!box.hidden));};
$('acdLoadSolution').onclick=()=>{acdSetMode('exercise',true,true);$('acdPlayground').scrollIntoView?.({block:'nearest'});};
$('acdCode').oninput=()=>{acdHighlight();acdRemember();};
$('acdCode').onscroll=()=>{const pre=$('acdHighlight'),el=$('acdCode');pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;};
$('acdRun').onclick=acdRun;$('acdStop').onclick=()=>acdStop('Practice stopped. No game progress or budget changed.');
$('acdIndent').onclick=()=>{if(!acdBusy){uiInsert($('acdCode'),'    ');acdHighlight();acdRemember();}};
$('acdCode').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();acdRun();}else if(!acdBusy&&((e.ctrlKey&&e.key===']')||(uiPrefs.codeTab&&e.key==='Tab'&&!e.shiftKey))){e.preventDefault();$('acdIndent').click();}};
$('acdPrev').onclick=()=>acdMove(-1);$('acdNext').onclick=()=>acdMove(1);


const coachPythonWorkerSource="// Run only on fictional campaign fixtures; fresh globals and files for every case.\n// This worker reports the learner's stdout/errors; the main game checks the expected results.\nself.onmessage=async({data})=>{\n const results=[],cases=[];\n try{\n  const {lang,code,datasets}=data;\n  if(lang!=='campaign-python'||typeof code!=='string'||code.length>24000||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid mission run request.');\n  importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');\n  const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});\n  for(let i=0;i<datasets.length;i++){\n   const stdout=[],stderr=[];let size=0,overflow=false,problem='';\n   const capture=(target,s)=>{s=String(s);size+=s.length+1;if(size>16000||target.length>=250){overflow=true;return;}target.push(s);};\n   py.setStdout({batched:s=>capture(stdout,s)});py.setStderr({batched:s=>capture(stderr,s)});\n   let globals=null;\n   try{\n    // Replace training data and use a new namespace for every execution.\n    py.FS.writeFile('access_logs.csv',datasets[i].csv);py.FS.writeFile('message.txt',datasets[i].message);\n    globals=py.toPy({});\n    const value=await py.runPythonAsync(code,{globals});if(value?.destroy)value.destroy();\n   }catch(err){problem=String(err).slice(-1800);}\n   finally{\n    globals?.destroy();\n    for(const file of ['access_logs.csv','message.txt'])try{py.FS.unlink(file)}catch{}\n   }\n   const output=stdout.join('\\n'),last=output.split(/\\r?\\n/).map(s=>s.trim()).filter(Boolean).at(-1)??null;\n   if(overflow)problem='Output limit exceeded. Print a short final result.';\n   else if(!problem&&!last)problem='No printed result. Use print(...) to output the requested value.';\n   results.push(problem?null:last);\n   cases.push({output:output.slice(0,16000),error:problem,stderr:stderr.join('\\n').slice(-1000)});\n  }\n  self.postMessage({ok:cases.every(c=>!c.error),results,cases});\n }catch(err){self.postMessage({ok:false,error:String(err).slice(-1800),results,cases});}\n};\n";
const coachSqlWorkerSource="// Campaign SQL only. Independent, disposable read-only in-memory databases.\nself.onmessage=async({data})=>{\n const results=[],cases=[];\n try{\n  const {lang,code,table,columns,datasets}=data;\n  if(lang!=='sql'||typeof code!=='string'||code.length>24000||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid run request.');\n  const stripped=code.replace(/--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|'(?:''|[^'])*'|\"(?:\"\"|[^\"])*\"/g,x=>x[0]===\"'\"||x[0]==='\"'?' LITERAL ':' ').trim();\n  if(!/^(SELECT|WITH)\\b/i.test(stripped)||stripped.replace(/;\\s*$/,'').includes(';'))throw Error('Use one SELECT or WITH query. Remove additional statements.');\n  importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');\n  const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});\n  for(const dataset of datasets){\n   let db;\n   try{\n    db=new SQL.Database();\n    db.run('CREATE TABLE '+table+' ('+columns.map(([name,type])=>name+' '+type).join(',')+')');\n    for(const row of dataset.rows)db.run('INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')',row);\n    db.run('PRAGMA query_only=ON');\n    const output=db.exec(code);\n    const rows=output[0]?.values?.length||0,cols=output[0]?.columns?.length||output[0]?.values?.[0]?.length||0;\n    if(output.length!==1||rows!==1||cols!==1)throw Error('Expected exactly 1 row and 1 column; query returned '+rows+' row(s) and '+cols+' column(s).');\n    const value=output[0].values[0][0];\n    if(typeof value!=='string'&&typeof value!=='number')throw Error('Expected a non-null number or text value; query returned NULL or unsupported data.');\n    results.push(value);cases.push({output:String(value).slice(0,1000)});\n   }catch(e){results.push(null);cases.push({error:String(e).slice(0,1200)});}\n   finally{db?.close();}\n  }\n  self.postMessage({ok:cases.every(c=>!c.error),results,cases});\n }catch(e){self.postMessage({ok:false,results,cases,error:String(e).slice(0,1800)});}\n};\n";
let coachKey='',coachViewKey='',coachHintIndex=0;
function coachReset(){
 coachKey='';coachViewKey='';coachHintIndex=0;
 $('stCoachHint').hidden=true;$('stCoachAnswer').hidden=true;$('stCoachReport').hidden=true;
 $('stCoachReveal').textContent='Reveal worked solution';$('stCoachReveal').setAttribute('aria-expanded','false');
}
function coachRender(){
 const m=active(),c=coachSpecs[m.level],on=!!c&&fActive();
 if($('stCoach').hidden===on)$('stCoach').hidden=!on;if(!on){if(coachKey)coachReset();if($('stRun').textContent!=='Run code')$('stRun').textContent='Run code';return;}
 const flags=save.states[m.level]||{},key=String(m.level);
 if(coachKey!==key){
  coachReset();coachKey=key;$('stCoachTitle').textContent='Quest '+m.level+' · Coding guide';
  $('stCoachGoal').textContent=c.goal;$('stCoachMethod').textContent=c.method;$('stCoachFormat').textContent='Required output: '+c.format;
  studioHighlight({value:c.solution,scrollTop:0,scrollLeft:0},$('stCoachSource'),m.lang);
 }
 const viewKey=[key,studioLang,c7DatasetCount(),!!flags.caseRead,!!flags.caseProof].join(':');if(coachViewKey===viewKey)return;coachViewKey=viewKey;
 $('stCoachTests').textContent=c7DatasetCount()+' validation datasets';
 $('stCoachStep').textContent=flags.caseProof?'Code is verified. '+(flags.caseRead?'Return to Terminal and submit the recovered evidence.':'Read the case file in Terminal before submitting.'):!flags.caseRead?'First read '+m.path+' in Terminal. Then return here to validate your code.':'Run your code here. Passing the visible dataset alone is not sufficient. Additional fictional datasets check whether your method generalizes.';
 $('stCoachSwitch').hidden=studioLang===m.lang;$('stCoachSwitch').textContent='Switch to '+m.lang.toUpperCase();
 $('stRun').textContent=studioLang===m.lang?'Run & validate mission':'Run code (practice)';
}
function coachHint(jump=false){
 const m=active(),c=coachSpecs[m.level];if(!c)return false;
 if(coachKey!==String(m.level))coachRender();
 coachHintIndex=Math.min(coachHintIndex+1,c.hints.length);
 $('stCoachHint').hidden=false;$('stCoachHint').textContent='Hint '+coachHintIndex+'/'+c.hints.length+' · '+c.hints[coachHintIndex-1];
 if(jump===true)$('stCoachHint').scrollIntoView?.({block:'nearest'});
 return true;
}
function coachPythonInput(mission,code,mode=c7Mode()){
 const base=c7ExpertPyInput(mission,code);if(!base)return null;
 const datasets=base.datasets.slice(0,c7DatasetCount(mode));
 // Q14 alternate cases deliberately include more successful logins than failures.
 // The requested result is unchanged, but counting all rows must not pass.
 if(mission===14){datasets[1]={...datasets[1],csv:datasets[1].csv+'other,success\nother,success\nother,success\n'};if(datasets[2])datasets[2]={...datasets[2],csv:datasets[2].csv+'operator,success\noperator,success\noperator,success\n'};}
 return {...base,datasets};
}
function coachReport(mission,lang,data,count){
 const expected=lang==='python'?c7ExpertPyExpected[mission].slice(0,count):[...c4CoreSql[mission].expected,...(count===3?[c7ExpertSQLExpected[mission]]:[])];
 const got=Array.isArray(data?.results)?data.results:[],cases=Array.isArray(data?.cases)?data.cases:[];
 const checks=expected.map((value,i)=>({pass:got[i]===value&&!cases[i]?.error,actual:got[i],error:cases[i]?.error||''}));
 const verified=!!data?.ok&&got.length===count&&checks.every(x=>x.pass);
 const primary=cases[0]?.output??(got[0]==null?'':String(got[0]));
 const reason=String(data?.error||'').slice(0,1800);
 const out=(primary||'(No visible result)')+'\n\nVALIDATION\n'+checks.map((x,i)=>'Dataset '+(i+1)+(i===0?' (visible)':' (additional)')+': '+(x.pass?'PASS':x.error?'ERROR: '+x.error:got.length<=i?'NOT COMPLETED':'FAIL')).join('\n')+(reason?'\n'+reason:'');
 return {ok:!!data?.ok,verified,checks,out,reason,primary};
}
function coachShowReport(mission,report){
 const c=coachSpecs[mission];if(!c||active().level!==mission)return;
 const box=$('stCoachReport');box.hidden=false;box.dataset.state=report.verified?'pass':'fail';
 const passCount=report.checks.filter(x=>x.pass).length;
 $('stCoachResult').textContent=report.verified?'Validation passed · '+passCount+'/'+report.checks.length+' datasets':'Validation incomplete · '+passCount+'/'+report.checks.length+' datasets passed';
 const list=$('stCoachChecks');list.replaceChildren();
 for(const [i,check] of report.checks.entries()){
  const li=document.createElement('li');li.dataset.state=check.pass?'pass':'fail';
  li.textContent='Dataset '+(i+1)+(i===0?' · visible':' · additional')+' — '+(check.pass?'PASS':check.error?'ERROR: '+check.error:check.actual==null?'No result received.':'FAIL · your final result: '+String(check.actual).slice(0,180));list.append(li);
 }
 const flags=save.states[mission]||{};
 let advice=report.verified?(flags.caseRead?'All required datasets passed. Return to Terminal and submit your visible result to finish the objective.':'Your code passed. Read the case file in Terminal, then submit the visible result.'):
 report.reason?'Runtime / query error: '+report.reason+' Review the required output format and use a hint.':
 active().lang==='sql'&&report.checks.some(x=>x.error)?(report.checks[0].pass?'Your visible result is correct, but an additional dataset returned an invalid result. ':'At least one SQL dataset could not return the required result. ')+c.format+' Check each dataset error above. Use one SELECT or WITH query on payments. '+c.mistakes:
 report.checks.some(x=>x.error)?(report.checks[0].pass?'Your visible result is correct, but an additional dataset could not execute. ':'At least one dataset could not execute. ')+'Fix the indicated error or missing print. Check that all variables are initialized and files are read inside your program.':
 report.checks[0].pass?'Your visible result is correct, but the same code did not work on at least one additional dataset. '+c.mistakes:
 'The visible result does not match the required output. '+c.format+' '+c.mistakes;
 $('stCoachAdvice').textContent=advice;$('stCoachReturn').hidden=!report.verified;
 // Keep the actionable explanation by the output as well (especially on mobile).
 $('stOut').textContent+='\n\nNEXT STEP: '+advice;
}
$('stCoachHintBtn').onclick=coachHint;
$('stCoachSwitch').onclick=()=>{if(active().lang)studioSwitch(active().lang)};
$('stCoachStudy').onclick=()=>{const c=coachSpecs[active().level];if(c){setView('academy');acdSelect(c.lesson)}};
$('stCoachReveal').onclick=()=>{const box=$('stCoachAnswer');box.hidden=!box.hidden;$('stCoachReveal').textContent=box.hidden?'Reveal worked solution':'Hide worked solution';$('stCoachReveal').setAttribute('aria-expanded',String(!box.hidden));};
$('stCoachLoad').onclick=()=>{const m=active(),c=coachSpecs[m.level];if(!c||studioBusy||!confirm('Replace the current practice draft with the worked solution? It still needs to pass the mission validator.'))return;if(studioLang!==m.lang)studioSwitch(m.lang);$('stCode').value=c.solution;studioSave();$('stStatus').textContent='Worked solution loaded. Run & validate to test it.'};
$('stCoachReturn').onclick=()=>setView('game');

const stories=[['Operation Missing Ghost','GHOST has been kidnapped. His last message warns of Project Obsidian. Take over his contracts, keep the operation solvent and earn $40,000 to hire detective Adrian Cross.'],['I — The Disappearance','An empty workstation and an encrypted message are all that remain. Learn the terminal and take your first jobs.'],['II — The Underground','Former clients return. Their records suggest GHOST was being watched.'],['III — Digital Shadows','The evidence points toward a hidden research organization. Follow the digital trail.'],['IV — Project Obsidian','Payments and encoded records reveal the organization behind the disappearance.'],['V — The Last Transmission','Reconstruct the evidence and fund the detective. GHOST is counting on you.'],['Investigation complete','Adrian Cross follows your evidence and locates GHOST alive. The authorities secure his release. Your work is done.']];
// Decorative animation: frame-paced, capped device resolution, no work while covered/hidden.
let matrixFrame=0,matrixTimer=null,p10MatrixEpoch=0,p10MatrixActive=false;
const p10MotionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const p10SmallQuery=matchMedia('(max-width:850px), (pointer:coarse)');
function p10Reduced(){return uiPrefs.motion==='reduce'||p10MotionQuery.matches;}
function p10MatrixAllowed(){
 return !$('story05').hidden&&document.visibilityState!=='hidden'&&!p10Reduced()&&$('c8FilmVideo').hidden;
}
function stopMatrix(){
 ++p10MatrixEpoch;p10MatrixActive=false;
 if(matrixFrame)cancelAnimationFrame(matrixFrame);matrixFrame=0;
 if(matrixTimer!==null)clearTimeout(matrixTimer);matrixTimer=null;
}
function startMatrix(){
 if(!p10MatrixAllowed()){stopMatrix();return;}
 if(p10MatrixActive)return;
 const canvas=$('matrixBack'),ctx=canvas.getContext('2d');if(!ctx)return;
 p10MatrixActive=true;const epoch=++p10MatrixEpoch,small=p10SmallQuery.matches;
 const interval=small?100:50,spacing=small?24:18,trail=small?4:7;
 const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソ';
 let w=0,h=0,streams=[],last=0;
 const valid=()=>epoch===p10MatrixEpoch&&p10MatrixAllowed();
 const schedule=()=>{
  if(!valid()){if(epoch===p10MatrixEpoch)stopMatrix();return;}
  matrixTimer=setTimeout(()=>{matrixTimer=null;if(valid())matrixFrame=requestAnimationFrame(draw);else if(epoch===p10MatrixEpoch)stopMatrix();},interval);
 };
 function draw(t){
  matrixFrame=0;if(!valid()){if(epoch===p10MatrixEpoch)stopMatrix();return;}
  const nw=canvas.clientWidth,nh=canvas.clientHeight;
  if(nw!==w||nh!==h){
   w=nw;h=nh;const d=Math.min(devicePixelRatio||1,small?1:1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
   streams=Array.from({length:Math.ceil(w/spacing)},()=>({y:Math.random()*h,speed:2+Math.random()*8}));
   ctx.fillStyle='#010603';ctx.fillRect(0,0,w,h);
  }
  if(w&&h){
   const step=last?Math.min(2.5,(t-last)/33):1;last=t;
   ctx.fillStyle='rgba(1,6,3,.18)';ctx.fillRect(0,0,w,h);ctx.font='15px monospace';
   for(let j=0;j<trail;j++){
    ctx.fillStyle=j===0?'#c5ffcf':`rgba(0,${190-j*9},65,${Math.max(.08,.75-j*.09)})`;
    for(let i=0;i<streams.length;i++)ctx.fillText(chars[Math.floor(Math.random()*chars.length)],i*spacing,streams[i].y-j*18);
   }
   for(const v of streams){v.y+=v.speed*step;if(v.y>h+140)v.y=-Math.random()*180;}
  }
  schedule();
 }
 matrixFrame=requestAnimationFrame(draw);
}
function p10Visibility(){
 const hidden=document.visibilityState==='hidden';
 document.body.dataset.p10Hidden=String(hidden);
 if(hidden){
  stopMatrix();p10SuspendFilm();
  if(c7IntroIndex>=0&&c7StoryPlaying)c7StoryHalt();
  c7CancelVoice('chapter');c7CancelVoice('relay');
 }else startMatrix();
}
function p10MotionChanged(){c8FilmMotion();stopMatrix();startMatrix();}
function p10Setup(){
 document.addEventListener('visibilitychange',p10Visibility);
 window.addEventListener('pagehide',()=>{stopMatrix();p10SuspendFilm();});
 p10MotionQuery.addEventListener?.('change',p10MotionChanged);
 p10SmallQuery.addEventListener?.('change',()=>{stopMatrix();startMatrix();});
 p10Visibility();
}

let storyQueue=[];function showStory(n){if(!save.seen.includes(n))save.seen.push(n);if(n===0){c7StoryBegin();persist();return;}c7StoryLeave();c7CancelVoice('relay');const [title,body]=stories[n];$('storyTitle').textContent=title;$('storyText').textContent=body+c4Story(n);uiStoryOpen();c8ChapterShow(n);c8FilmSelect();if(n===1&&obLaunchPending)$('storyNext').textContent='Open terminal';startMatrix();persist();}
$('storyNext').onclick=()=>{if(c7StoryNext())return;if(storyQueue.length)showStory(storyQueue.shift());else {uiStoryClose();}};
// Virtual time advances exclusively through the financial engine.
function renderCampaign(){const m=active();$('codingTask').textContent=m.lang?('MISSION '+m.level+': '+({13:'Use payments table to SUM flagged amounts. Return one value.',14:'Read access_logs.csv and print the username with most failed attempts.',17:'Use payments table to return the region of the largest flagged payment.',18:'Read message.txt and decode its base64 contents; print the decoded text.',19:'Count failed rows in access_logs.csv and print the count.'}[m.level])+' Use '+m.lang+'.'):'Free practice — no campaign coding objective here.';fCapture();p7RefreshFinance();}


// Challenge uses the approved economy mode; guidance is an independent device accessibility preference.
// Existing campaign modes and save schema remain authoritative and unchanged.
const c7Difficulty={
 assisted:{name:'Assisted',desc:'Guided commands, lower expenses, two coding datasets.',weekly:650},
 standard:{name:'Standard',desc:'Balanced budget, objective guidance and two coding datasets.',weekly:850},
 expert:{name:'Expert',desc:'Higher expenses, less automatic help and three coding datasets.',weekly:1050}
};
function c7Mode(){return fStage().mode;}
function c7CanChangeMode(){const e=fCash();return fActive()&&!save.finance.migrated&&!e.day&&!e.completed&&e.ledger.length===1;}
function c7ModeText(){const d=c7Difficulty[c7Mode()];return d.desc+' Normal-market weekly base: $'+d.weekly+'.'+(c7CanChangeMode()?'':' Campaign difficulty is locked after financial activity; guidance can still change.');}
function c7ModeSync(){
 for(const id of ['c7IntroMode','c7SettingsMode']){const el=$(id);if(el){el.value=c7Mode();el.disabled=!c7CanChangeMode();}}
 $('c7IntroModeDetail').textContent=c7ModeText();$('c7SettingsModeDetail').textContent=c7ModeText();
}
function c7SetMode(mode){if(!Object.hasOwn(c7Difficulty,mode)||!c7CanChangeMode()){c7ModeSync();return false;}const ok=mode===c7Mode()||fMode(mode);c7ModeSync();c7RelayRender();obRender();return ok;}
// Expert coding verification: a third independent synthetic dataset, not a higher financial reward.
const c7Third={
 E1:{csv:'time,relay,status,marker\n10:00,relay-8,VERIFIED,MINT\n10:01,relay-9,VERIFIED,COPPER\n10:02,relay-10,CORRUPT,SILVER\n',expected:'SILVER'},
 E2:{rows:[[11,'open',23],[12,'closed',800],[13,'open',111],[14,'closed',72]],expected:134},
 E3:{csv:'sample,value\n1,0\n2,0\n3,25\n4,0\n5,-1\n6,0\n7,0\n',expected:5},
 P1:{csv:'archive,expected_checksum,actual_checksum\narchive-m,12,12\narchive-y,81,18\narchive-x,19,19\n',expected:'archive-y'},
 P2:{rows:[[5,'east','yes',31],[6,'west','no',550],[7,'east','yes',79],[8,'south','yes',150]],expected:260},
 P3:{csv:'record,status\n1,fail\n1,fail\n2,ok\n3,fail\n4,fail\n5,skipped\n4,fail\n',expected:3}
};
function c7RecoveryDatasets(id,mode=c7Mode()){const c=rcCases[id];return mode==='expert'?[...c.datasets,c7Third[id]]:c.datasets;}
function c7DatasetCount(mode=c7Mode()){return mode==='expert'?3:2;}
const c7ExpertSQLRows=[['north',200,'yes'],['west',750,'yes'],['east',6000,'no'],['north',50,'yes']];
const c7ExpertSQLExpected={13:1000,17:'west'};
const c7ExpertPyExpected={14:['admin','relay','auditor'],18:['GHOST','CROSS','RELAY'],19:['5','2','3']};
function c7ExpertPyInput(mission,code){
 if(!Object.hasOwn(c7ExpertPyExpected,mission))return null;
 return {lang:'campaign-python',code,datasets:[
  {csv:studioCSV,message:'R0hPU1Q='},
  {csv:'username,status\nrelay,failed\nrelay,failed\nother,success\n',message:'Q1JPU1M='},
  {csv:'username,status\noperator,success\nauditor,failed\nobserver,failed\nauditor,failed\n',message:'UkVMQVk='}
 ]};
}
function c7ExpertPyReport(mission,data){
 const expected=c7ExpertPyExpected[mission],results=data?.results;
 const verified=!!data?.ok&&Array.isArray(results)&&results.length===expected.length&&expected.every((x,i)=>results[i]===x);
 return {ok:!!data?.ok,verified,structured:[],out:data?.ok?'Dataset 1 result: '+String(results?.[0]).slice(0,200)+'\n'+expected.map((x,i)=>'Dataset '+(i+1)+': '+(results?.[i]===x?'PASS':'FAIL')).join('\n'):String(data?.error||'Execution error')};
}
// Q2 accepts a meaningful filter of the log, not a guessed username. No answer is supplied to the player.
function c7RepeatedFailures(matches){
 const counts=Object.create(null);if(!Array.isArray(matches)||matches.length<2)return false;
 for(const row of matches){const m=row.match(/\blogin=([^\s]+)\s+result=failed\b/i);if(!m)return false;const name=m[1].toLowerCase();counts[name]=(counts[name]||0)+1;}
 return Object.values(counts).some(n=>n>=2);
}

// Device-only presentation state. No campaign or cloud schema changes.
const C7_PREF='nullaccess_07_relay_device';
let c7Prefs={guidance:'auto',autoVoice:false,collapsed:null};
try{const raw=JSON.parse(localStorage.getItem(C7_PREF)||'null');if(raw){if(['auto','guided','brief'].includes(raw.guidance))c7Prefs.guidance=raw.guidance;if(typeof raw.autoVoice==='boolean')c7Prefs.autoVoice=raw.autoVoice;if(typeof raw.collapsed==='boolean')c7Prefs.collapsed=raw.collapsed;}}catch{}
let c7RelayKey='',c7RelayMessage='',c7RelayHintKey='',c7VoiceArmed=false,c7AudioOwner='',c7VoiceSerial=0;
function c7SavePrefs(){try{localStorage.setItem(C7_PREF,JSON.stringify(c7Prefs));}catch{}}
function c7IsGuided(){return c7Prefs.guidance==='guided'||(c7Prefs.guidance==='auto'&&c7Mode()==='assisted');}
function c7VoiceAvailable(){return !!window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function';}
function c7CancelVoice(owner=null){if(owner&&c7AudioOwner!==owner)return;++c7VoiceSerial;if(c7AudioOwner&&c7VoiceAvailable())try{window.speechSynthesis.cancel()}catch{}c7AudioOwner='';imSyncAudio();}
function c7Speak(text,owner,onDone=()=>{}){
 if(!c7VoiceAvailable())return false;
 c7CancelVoice();const serial=++c7VoiceSerial;try{
  const synth=window.speechSynthesis,u=new window.SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.96;u.pitch=1;
  const voices=synth.getVoices?.()||[],voice=voices.find(v=>/^en/i.test(v.lang)&&/samantha|jenny|aria|zira|karen/i.test(v.name))||voices.find(v=>/^en-US/i.test(v.lang));
  if(voice)u.voice=voice;c7AudioOwner=owner;imSyncAudio();
  const finish=ok=>{if(serial!==c7VoiceSerial)return;c7AudioOwner='';imSyncAudio();onDone(ok);};
  u.onend=()=>finish(true);u.onerror=()=>finish(false);synth.speak(u);return true;
 }catch{c7AudioOwner='';imSyncAudio();return false}
}
const c7Commands={
 1:['pwd','ls','cat welcome.txt'],2:['cat /var/log/access.log','grep failed /var/log/access.log','submit '],
 3:['scan training-node','connect training-node','cat /etc/banner.txt'],4:['analyze app.conf','grep ','submit '],
 5:['cat incident.txt','isolate ','submit '],6:['sql SELECT * FROM users',"sql SELECT * FROM users WHERE status = 'failed'","sql SELECT * FROM users WHERE account_state = 'locked'"],
 7:['python summarize_logs.py','python top_account.py'],8:['sql SELECT * FROM transactions',"sql SELECT * FROM transactions WHERE flagged = 'yes' AND amount > 1000"],
 9:['python risk_score.py','python explain_risk.py'],10:["sql SELECT * FROM users WHERE account_state = 'locked'",'python correlate_case.py','submit ']
};
function c7MissionAction(m,index){
 if(index<0)return null;if(m.level>=11){if(index===0)return {kind:'command',value:'cat '+m.path};if(index===1)return m.lang?{kind:'studio',value:'Open Code Studio'}:{kind:'command',value:'grep "Evidence marker" '+m.path};if(index===2)return {kind:'command',value:'submit '};}
 const value=c7Commands[m.level]?.[index];return value?{kind:'command',value}:null;
}
function c7RelayState(){
 if(save.won)return {key:'won',title:'Investigation complete',progress:'Campaign complete',next:'GHOST has been located. Review your investigation report.',action:null};
 if(!fActive())return {key:'bankrupt',title:'Financial distress',progress:'Campaign paused',next:'Open Finance to restore an available chapter checkpoint.',action:{kind:'finance',value:'Open Finance'}};
 if(rcId&&save.currentView==='studio'&&Object.hasOwn(rcCases,rcId)){
  const c=rcCases[rcId],pass=rcProofCurrent(),next=pass?'Coding validation passed. Review the forecast and settle when ready.':rcBusy?'Your code is being tested on isolated datasets.':c.task;
  return {key:'recovery-'+rcId+'-'+(pass?'pass':rcBusy?'busy':'ready'),title:D.CONTRACTS[rcId].name,progress:'Recovery · '+(pass?'Verified':rcBusy?'Validating':'Write '+c.lang.toUpperCase()),next,action:null,recovery:true};
 }
 if(save.completed.length===missions.length)return {key:'final',title:'Hire the detective',progress:'20 / 20 quests complete',next:'Open Finance and check the $40,000 cash target, outstanding debt and overdue bills.',action:{kind:'finance',value:'Open Finance'}};
 const m=active(),flags=save.states[m.level]||{},index=m.steps.findIndex(s=>!s.test(flags)),done=m.steps.filter(s=>s.test(flags)).length;
 const status=done+' / '+m.steps.length+' objectives';
 if(index<0){const bonus=save.completed.includes(m.level);return {key:'q'+m.level+'-done-'+bonus,title:'Quest '+m.level+' · '+m.name,progress:status,next:bonus?'Mission complete. You can revisit its bonus or return to the current mission.':'Objectives validated. Review the rental or settlement quote in Finance.',action:bonus?null:{kind:'finance',value:'Open Finance'}}}
 const label=uiObjectiveLabel(m,m.steps[index]);let next=label+'.';
 if(m.lang&&index===1&&coachSpecs[m.level])next=coachSpecs[m.level].goal+' Open Code Studio, use the coding guide, then Run & validate. Your code must pass '+c7DatasetCount()+' datasets.';
 if(isEvidenceMission(m)&&index===1)next='Use grep to display the Evidence marker line in '+m.path+'. Search for the identifier you observed, or the quoted phrase "Evidence marker". The matching evidence line must appear in the terminal before you can submit.';
 if(isEvidenceMission(m)&&index===2)next='Type submit followed by only the identifier after Evidence marker: in the line you found.';
 if(m.level===2&&index===0)next='Read /var/log/access.log using cat. You need to inspect the log before filtering it.';
 if(m.level===2&&index===1)next='Find repeated failed login entries. Run grep failed /var/log/access.log. Look for an account appearing more than once.';
 if(m.level===2&&index===2)next='Submit the account name you found in the repeated failures. Type submit followed by that username, not the entire log line.';
 const action=c7MissionAction(m,index);
 if(c7IsGuided()&&action&&m.level!==2){
  if(action.kind==='studio')next+=' Open Code Studio and use the mission starter and dataset.';
  else if(action.value==='grep ')next+=' Use grep with the evidence text you observed and the file path.';
  else if(action.value==='submit ')next+=' Type submit followed by the evidence identifier you found.';
  else if(action.value==='isolate ')next+=' Type isolate followed by the simulated node named in the report.';
  else next+=' Try: '+action.value;
 }
 return {key:'q'+m.level+'-'+index+'-'+c7IsGuided(),title:'Quest '+m.level+' · '+m.name,progress:status+' · Step '+(index+1),mini:m.level===2&&index===1?'Filter repeated failed logins':label,next,action};
}
function c7RelayCollapsed(){return c7Prefs.collapsed===null?true:c7Prefs.collapsed;}
function c7RelayRender(forceVoice=false){
 const v=c7RelayState(),changed=v.key!==c7RelayKey;
 const box=$('c7Relay');box.dataset.collapsed=String(c7RelayCollapsed());
 $('c7RelayToggle').textContent=c7RelayCollapsed()?'+':'−';$('c7RelayToggle').setAttribute('aria-expanded',String(!c7RelayCollapsed()));$('c7RelayToggle').setAttribute('aria-label',c7RelayCollapsed()?'Expand mission assistant':'Collapse mission assistant');
 $('c7ModeBadge').textContent=c7Difficulty[c7Mode()].name;
 $('c7RelayTitle').textContent=v.title;$('c7RelayProgress').textContent=v.progress;$('c7RelayMini').textContent=v.mini||v.next;
 if(changed||$('c7RelayNext').textContent!==v.next)$('c7RelayNext').textContent=v.next;
 if(changed){$('c7RelayHint').hidden=true;$('c7RelayHint').textContent='';c7RelayHintKey='';}
 const auto=c7Prefs.autoVoice&&c7VoiceAvailable();$('c7AutoVoice').textContent=auto?'Voice on':'Voice off';$('c7AutoVoice').setAttribute('aria-pressed',String(auto));
 $('c7SettingsVoice').checked=c7Prefs.autoVoice;$('c7Guidance').value=c7Prefs.guidance;
 $('c7RelayHintButton').disabled=!fActive()||save.completed.length===missions.length&&!v.recovery;
 $('c7RelayAction').hidden=!v.action||(v.action.kind==='command'&&!c7IsGuided());
 if(v.action)$('c7RelayAction').textContent=v.action.kind==='command'?'Insert command':v.action.value;
 c7RelayMessage=v.title+'. '+v.progress+'. '+v.next;c7RelayKey=v.key;c7ModeSync();
 // Do not speak over cinematics; narration is opt-in and armed only by a user gesture this session.
 if((changed||forceVoice)&&auto&&c7VoiceArmed&&!$('story05').open&&!$('accountDialog').open){
  c7Speak(c7RelayMessage,'relay',ok=>{if(!ok)$('c7RelayStatus').textContent='Device voice unavailable; read the objective above.'});
 }
}
function c7ReadMission(){
 c7VoiceArmed=true;if(!c7VoiceAvailable()){c7Prefs.collapsed=false;c7RelayRender();$('c7RelayStatus').textContent='Speech is unavailable in this browser. Read the mission text above.';return;}c7RelayRender();if(!c7Speak(c7RelayMessage,'relay',ok=>{$('c7RelayStatus').textContent=ok?'':'Voice unavailable; mission text is above.'}))$('c7RelayStatus').textContent='Speech is unavailable in this browser. Read the mission text above.';else $('c7RelayStatus').textContent='';
}
function c7VoiceToggle(value){
 c7Prefs.autoVoice=!!value&&c7VoiceAvailable();c7VoiceArmed=c7Prefs.autoVoice;c7SavePrefs();if(!value)c7CancelVoice('relay');c7RelayRender(c7Prefs.autoVoice);
 $('c7RelayStatus').textContent=value&&!c7VoiceAvailable()?'Voice unavailable; captions remain visible.':'';
}
function c7RelayReset(){c7CancelVoice('relay');c7RelayKey='';c7RelayHintKey='';$('c7RelayHint').hidden=true;$('c7RelayStatus').textContent='';}
function c7RelayInit(){
 $('c7RelayToggle').onclick=()=>{c7Prefs.collapsed=!c7RelayCollapsed();c7SavePrefs();c7RelayRender();};
 $('c7Read').onclick=c7ReadMission;$('c7QuickSpeak').onclick=c7ReadMission;$('c7AutoVoice').onclick=()=>c7VoiceToggle(!c7Prefs.autoVoice);
 $('c7SettingsVoice').onchange=e=>c7VoiceToggle(e.target.checked);
 $('c7Guidance').onchange=e=>{if(['auto','guided','brief'].includes(e.target.value)){c7Prefs.guidance=e.target.value;c7SavePrefs();c7RelayRender();}};
 $('c7IntroMode').onchange=e=>c7SetMode(e.target.value);$('c7SettingsMode').onchange=e=>c7SetMode(e.target.value);
 $('c7RelayHintButton').onclick=()=>{
  const v=c7RelayState();if(!fActive())return;
  let text;if(v.recovery){$('rcHint').onclick();text=$('rcHintText').textContent;}else{hint();uiRenderMission();text=uiHintText(active());}
  c7RelayHintKey=v.key;$('c7RelayHint').textContent=text;$('c7RelayHint').hidden=false;
  if(c7Prefs.autoVoice&&c7VoiceArmed)c7Speak(text,'relay');
 };
 $('c7RelayAction').onclick=()=>{
  const a=c7RelayState().action;if(!a)return;
  if(a.kind==='finance'){setView('campaign');return}
  if(a.kind==='studio'){setView(uiNextApp(active()));return}
  if(a.kind==='command'&&c7IsGuided()){setView('game');$('command').value=a.value;$('command').focus();}
 };
 $('c7ReplayIntro').onclick=()=>{storyQueue=[];showStory(0);};
}

// Opening story: four original illustrated scenes, captions and user-initiated speech.
// All chapter cinematics continue to use their existing Matrix presentation.
const c7Scenes=[
 {title:'Incoming transmission',caption:'I’m RELAY. GHOST, a talented hacker and our closest ally, has vanished. His final message warned us about Project Obsidian.',alt:'RELAY, a cyber operations handler, contacts the player.'},
 {title:'The empty workstation',caption:'GHOST was kidnapped. His workstation is still online, but his evidence is fragmented. We need to find out who took him.',alt:'An abandoned workstation in a rainy night city.'},
 {title:'Take over the contracts',caption:'You must finish his contracts, analyze fictional evidence and earn enough money to survive. Keep your equipment, weekly expenses and debts under control.',alt:'A new operator examines encrypted fictional files at the workstation.'},
 {title:'Find GHOST',caption:'Detective Adrian Cross can follow the trail, but he needs forty thousand dollars and a completed dossier. Finish the campaign, clear your debt, and bring GHOST home.',alt:'A private detective waits in a dim office with evidence files.'}
];
let c7IntroIndex=-1,c7StoryPlaying=false,c7SceneTimer=null,c7SceneSerial=0;
function c7StoryHalt(){c7StoryPlaying=false;++c7SceneSerial;clearTimeout(c7SceneTimer);c7SceneTimer=null;c7CancelVoice('story');$('c7StoryPlay').textContent=c7VoiceAvailable()?'Play narrated story':'Play visual story';}
function c7StoryLeave(){c8ChapterClose();c7StoryHalt();c7IntroIndex=-1;$('story05').dataset.c7Intro='false';$('c7StoryControls').hidden=true;$('c7IntroModeArea').hidden=true;$('storyNext').textContent='Continue';$('obStoryChoice').hidden=true;}
function c7StoryDraw(index){
 c7IntroIndex=index;const scene=c7Scenes[index];$('story05').dataset.c7Intro='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+index+'" role="img" aria-label="'+escapeText(scene.alt)+'"></div>';
 $('storyTitle').textContent=scene.title;$('storyText').textContent=scene.caption;$('c7SceneCount').textContent='Scene '+(index+1)+' / '+c7Scenes.length;
 $('c7StoryControls').hidden=false;$('c7IntroModeArea').hidden=!(index===0&&c7CanChangeMode());$('c7StoryPrev').disabled=index===0;
 $('c7StoryPlay').textContent=c7StoryPlaying?'Pause story':c7VoiceAvailable()?'Play narrated story':'Play visual story';
 $('storyNext').textContent=index===c7Scenes.length-1?'Begin mission':'Next scene';$('storySkip').hidden=false;
 c7ModeSync();obIntroChoice(index);
}
function c7StoryBegin(){
 c7StoryLeave();c7CancelVoice('relay');c7StoryDraw(0);uiStoryOpen();$('storySkip').hidden=false;startMatrix();
}
function c7StoryNarrate(autoplay){
 if(c7IntroIndex<0)return;
 const i=c7IntroIndex,serial=++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');c7SceneTimer=null;
 const valid=()=>serial===c7SceneSerial&&c7IntroIndex===i&&$('story05').open;
 const next=()=>{if(!valid()||!c7StoryPlaying)return;c7SceneTimer=null;$('storyNext').onclick();};
 const fallback=()=>{if(!valid())return;$('c7SceneCount').textContent='Scene '+(i+1)+' / '+c7Scenes.length+' · captions';if(autoplay)c7SceneTimer=setTimeout(next,6500);};
 if(!c7Speak(c7Scenes[i].caption,'story',ok=>{if(!valid())return;clearTimeout(c7SceneTimer);c7SceneTimer=null;if(ok&&autoplay&&c7StoryPlaying)c7SceneTimer=setTimeout(next,350);else if(!ok)fallback();})){fallback();return}
 // A stalled browser speech event cannot stall the entire automated story.
 if(autoplay)c7SceneTimer=setTimeout(next,Math.max(10000,c7Scenes[i].caption.length*115));
}
function c7StoryNext(){
 if(c7IntroIndex<0)return false;const playing=c7StoryPlaying;++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');
 if(c7IntroIndex+1<c7Scenes.length){c7StoryDraw(c7IntroIndex+1);if(playing)c7StoryNarrate(true);return true;}
 c7StoryLeave();return false;
}
function c7StoryInit(){
 $('c7StoryPlay').onclick=()=>{if(c7IntroIndex<0)return;if(c7StoryPlaying){c7StoryHalt();return;}c7StoryPlaying=true;$('c7StoryPlay').textContent='Pause story';c7StoryNarrate(true);};
 $('c7StoryRead').onclick=()=>{if(c7IntroIndex>=0){c7StoryHalt();c7StoryNarrate(false);}};
 $('c7StoryPrev').onclick=()=>{if(c7IntroIndex>0){const playing=c7StoryPlaying;++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');c7StoryDraw(c7IntroIndex-1);if(playing)c7StoryNarrate(true);}};
}

// Six original motion-graphic MP4s, embedded for a standalone download. No external video player.
const c8Films={"1":"assets/chapter-1.30d0c886f159.mp4","2":"assets/chapter-2.dbb1ec3123e2.mp4","3":"assets/chapter-3.b4dc01bcaf3c.mp4","4":"assets/chapter-4.c54e7fe56c83.mp4","5":"assets/chapter-5.3d454176a1a4.mp4","6":"assets/chapter-6.6643faf380d6.mp4"};
const p10ExternalFilms=true;
const c8Posters=[0,1,2,2,3,3,1];
// Chapter media lifecycle: only the selected film is fetched/decoded, and any abandoned
// fetch or Blob URL is released. The standalone edition continues using embedded films.
let c8Chapter=0,c8FilmStarted=false,c8FilmSerial=0,p10FilmAbort=null,p10FilmURL='';
function p10ReleaseFilm(){
 const v=$('c8FilmVideo');p10FilmAbort?.abort();p10FilmAbort=null;v.onerror=null;v.pause?.();v.removeAttribute?.('src');v.load?.();
 if(p10FilmURL){URL.revokeObjectURL(p10FilmURL);p10FilmURL='';}
 c8FilmStarted=false;v.hidden=true;$('storyArt').hidden=false;
}
function c8ChapterClose(){
 c8CancelChapterVoice();++c8FilmSerial;c8Chapter=0;p10ReleaseFilm();
 $('c8ChapterControls').hidden=true;$('story05').dataset.c8Chapter='false';
}
function c8CancelChapterVoice(){c7CancelVoice('chapter');}
function c8FilmPlay(){
 if(!c8Chapter||!c8Films[c8Chapter])return false;
 const id=c8Chapter,v=$('c8FilmVideo'),serial=++c8FilmSerial;
 const current=()=>c8Chapter===id&&c8FilmSerial===serial&&!$('story05').hidden;
 const failed=()=>{
  if(!current())return;p10ReleaseFilm();
  $('c8ChapterStatus').textContent='Video unavailable. Read the illustrated briefing, or try Play film again when connected.';
  startMatrix();
 };
 const begin=src=>{
  if(!current())return;
  if(src){v.src=src;c8FilmStarted=true;}v.hidden=false;$('storyArt').hidden=true;v.muted=true;stopMatrix();
  try{v.currentTime=0}catch{}
  $('c8ChapterStatus').textContent='Chapter film · use player controls to pause or replay.';v.onerror=failed;
  try{if(typeof v.play==='function'){const p=v.play();p?.catch(()=>{if(current())$('c8ChapterStatus').textContent='Press Play on the video to begin.';});}else failed();}
  catch{failed();}
 };
 if(document.visibilityState==='hidden'){return false;}
 if(c8FilmStarted){begin();return true;}
 if(!p10ExternalFilms){begin('data:video/mp4;base64,'+c8Films[id]);return true;}
 // A full, small MP4 fetch enables on-demand caching without Range response ambiguity.
 p10FilmAbort?.abort();const controller=new AbortController();p10FilmAbort=controller;
 $('c8ChapterStatus').textContent='Loading chapter film…';
 void (async()=>{
  try{
   const response=await fetch(c8Films[id],{signal:controller.signal,credentials:'same-origin'});
   if(!response.ok)throw Error('Film unavailable');
   const blob=await response.blob();if(!current()||controller.signal.aborted)return;
   if(!blob.size)throw Error('Empty film');
   p10FilmURL=URL.createObjectURL(blob.type==='video/mp4'?blob:new Blob([blob],{type:'video/mp4'}));
   p10FilmAbort=null;begin(p10FilmURL);
  }catch(e){if(current()&&!controller.signal.aborted)failed();}
 })();
 return true;
}
function c8ChapterShow(n){
 c8ChapterClose();c8Chapter=n;$('story05').dataset.c8Chapter='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+c8Posters[n]+'" role="img" aria-label="Chapter '+n+' cinematic artwork"></div>';
 $('c8ChapterControls').hidden=false;$('c8ChapterStatus').textContent='Play the 8-second briefing film or read the caption.';
 $('c8ChapterRead').disabled=!c7VoiceAvailable();
 if(!p10Reduced())c8FilmPlay();
}
function c8FilmMotion(){
 if(c8Chapter&&p10Reduced()){
  ++c8FilmSerial;p10ReleaseFilm();$('c8ChapterStatus').textContent='Reduced motion · still illustration and caption. You can play the film manually.';
 }
}
function p10SuspendFilm(){
 if(!c8Chapter)return;
 // Invalidate an in-flight load when the player backgrounds the page.
 if(p10FilmAbort){++c8FilmSerial;p10ReleaseFilm();$('c8ChapterStatus').textContent='Film loading paused. Play film to retry.';}
 else if(c8FilmStarted){$('c8FilmVideo').pause?.();$('c8ChapterStatus').textContent='Film paused · use the player controls to resume.';}
}

function c8FilmInit(){
 $('c8ChapterPlay').onclick=c8FilmPlay;
 $('c8ChapterRead').onclick=()=>{if(c8Chapter)c7Speak($('storyText').textContent,'chapter',()=>{$('c8ChapterStatus').textContent='Briefing narration complete.';});};
 $('c8ReplayChapter').onclick=()=>{
  const n=Number($('c8ChapterSelect').value);
  if(n>=1&&n<=6&&save.seen.includes(n)){storyQueue=[];showStory(n);}
 };
}
function c8FilmSelect(){
 const el=$('c8ChapterSelect'),prior=el.value;
 const unlockedKey=save.seen.filter(n=>n>=1&&n<=6).sort((a,b)=>a-b).join(',');
 if(el._p7Unlocked===unlockedKey)return;
 el.replaceChildren();
 for(let n=1;n<=6;n++)if(save.seen.includes(n)){const option=document.createElement('option');option.value=String(n);option.textContent=stories[n][0];el.append(option);}
 const unlocked=save.seen.filter(n=>n>=1&&n<=6);if(unlocked.includes(Number(prior)))el.value=prior;else if(unlocked.length)el.value=String(unlocked[0]);
 $('c8ReplayChapter').disabled=!unlocked.length;el._p7Unlocked=unlockedKey;
}

// Build 0.8B: optional, state-derived coaching. No campaign flags, rewards,
// validators, runtime, account data, or cloud format are modified.
const OB_PREF='nullaccess_08b_training';
let obPreference=null,obLaunchPending=false,obMilestone=false;
try{const p=localStorage.getItem(OB_PREF);if(p==='guided'||p==='independent')obPreference=p;}catch{}
const obMode=()=>obPreference||(c7Mode()==='expert'||c7Prefs.guidance==='brief'?'independent':'guided');
const obLessons={
 1:[
  {title:'Find your location',why:'pwd prints the working directory — the folder the shell currently uses.',command:'pwd',tip:'Run it and inspect the directory path.'},
  {title:'List the files',why:'ls lists visible files and folders in your current directory.',command:'ls',tip:'Look for the welcome note in the output.'},
  {title:'Read GHOST’s note',why:'cat displays the contents of a text file. Give it a filename or a full path.',command:'cat welcome.txt',tip:'Read the message to complete your first contract.'}
 ],
 2:[
  {title:'Open the access log',why:'A log records events. Inspect the rows before interpreting or filtering them.',command:'cat /var/log/access.log',tip:'Notice the username and status in each row.'},
  {title:'Filter failed logins',why:'grep finds lines matching a word. Its first argument is the search term; its second is the file.',command:'grep failed /var/log/access.log',tip:'Compare the usernames in the returned lines. Find the account that appears repeatedly.'},
  {title:'Report your finding',why:'submit is a game-specific command that verifies the evidence you identified, not a Linux system command.',command:'submit ',display:'submit USERNAME',tip:'Replace USERNAME with the repeated account from the log. Do not submit an entire line.'}
 ]
};
function obCurrent(){
 if(!fActive()||revisit||save.completed.includes(save.level)||!obLessons[save.level])return null;
 const m=missions[save.level-1],flags=save.states[m.level]||{},i=m.steps.findIndex(s=>!s.test(flags));
 return i<0?null:{quest:m.level,i,lesson:obLessons[m.level][i],done:m.steps.filter(s=>s.test(flags)).length,total:m.steps.length};
}
function obSetMode(mode){
 if(mode!=='guided'&&mode!=='independent')return;
 obPreference=mode;try{localStorage.setItem(OB_PREF,mode)}catch{}
 obMilestone=false;obRender();
}
function obRender(){
 const mode=obMode(),item=obCurrent(),show=mode==='guided'&&!!item;
 if(save.level!==3||revisit||!fActive())obMilestone=false;
 $('obSettingsMode').value=mode;$('obStoryMode').value=mode;
 $('obGuideToggle').textContent=mode==='guided'?'Switch to independent play':'Enable guided training';
 $('obGuideMode').textContent=mode==='guided'?'Guided training enabled':'Independent play selected';
 $('obPanel').hidden=!show&&!obMilestone;
 $('obLesson').hidden=!show;$('obGraduated').hidden=!obMilestone;
 if(!show)return;
 const {quest,i,lesson,done,total}=item;
 const key=quest+':'+i;
 if($('obLesson').dataset.step!==key){
  $('obLesson').dataset.step=key;
  $('obStep').textContent='RELAY TRAINING · Quest '+quest+' · Step '+(i+1)+'/'+total;
  $('obProgress').value=(quest-1)*3+done;
  $('obProgress').setAttribute('aria-valuetext',((quest-1)*3+done)+' of 6 training objectives complete');
  $('obTitle').textContent=lesson.title;$('obWhy').textContent=lesson.why;
  $('obExample').textContent=lesson.display||lesson.command;
  $('obTip').textContent=lesson.tip;
  $('obFeedback').textContent=done?'Objective verified. Continue with the next step.':'Type the command yourself or insert it, then press Run.';
 }
}
// Mark the first-run handoff only on a real new campaign (never on a replay,
// account restoration with progress, or a chapter/film opened from Settings).
function obPrepareIntro(){
 obLaunchPending=save.level===1&&save.completed.length===0&&save.commands.length===0&&
 !save.seen.includes(1)&&fActive();
 obMilestone=false;$('obLesson').dataset.step='';
}
function obIntroChoice(index){
 $('obStoryChoice').hidden=!(obLaunchPending&&index===c7Scenes.length-1);
 $('obStoryMode').value=obMode();
}
function obFinishIntro(restore){
 const launch=obLaunchPending&&restore&&save.level===1&&fActive();
 obLaunchPending=false;$('obStoryChoice').hidden=true;
 if(launch)uiOpenCurrent();
}
function obAfterCommand(before,raw){
 const current=obCurrent();
 if(!before||obMode()!=='guided'||!raw.trim())return;
 if(before.quest===2&&save.completed.includes(2)&&save.level===3){
  obMilestone=true;obRender();return;
 }
 if(!current||current.quest!==before.quest||current.i!==before.i){obRender();if(current&&current.quest!==before.quest)$('obFeedback').textContent='First contract settled. Your next operation applies the same skills to evidence. Review the new objective.';return;}
 if(/^(?:hint|help|man|history|tasks|status|clear)(?:\s|$)/i.test(raw.trim()))return;
 $('obFeedback').textContent='This objective is still open. Review the output, then try the command again. Exploration is safe and hints are free.';
}
function obInit(){
 $('obStoryMode').onchange=e=>obSetMode(e.target.value);
 $('obSettingsMode').onchange=e=>obSetMode(e.target.value);
 $('obGuideToggle').onclick=()=>obSetMode(obMode()==='guided'?'independent':'guided');
 $('obHide').onclick=()=>obSetMode('independent');
 $('obInsert').onclick=()=>{
  const item=obCurrent();if(!item||obMode()!=='guided')return;
  const input=$('command'),command=item.lesson.command;
  if(input.value.trim()&&input.value!==command){$('obFeedback').textContent='Your draft is still in the command field. Clear it if you want to insert the example.';input.focus();return;}
  input.value=command;c8CloseComplete();$('obFeedback').textContent=command==='submit '?'Enter the account name after submit, then press Run.':'Command prepared. Review it, then press Run.';input.focus();
 };
 $('obReference').onclick=()=>setView('dictionary');
 $('obDismiss').onclick=()=>{obMilestone=false;obRender();};
 $('obAcademy').onclick=()=>{obMilestone=false;obRender();setView('academy');};
 obRender();
}
// Mission engagement layer: all unlocks and counts are derived from the existing save.
// No campaign flags, rewards, time, or account fields are written by caseboard deductions.
const egIntel=[
 ['Orientation','Terminal navigation','Establish a reliable workspace before trusting recovered material.','Workspace and welcome note verified.'],
 ['Log review','Log filtering','Distinguish repeated failed logins from ordinary activity; identify a lead, not a culprit.','A repeated failed-login account was identified in the training log.'],
 ['Range inspection','Simulated host analysis','Confirm which isolated training node holds the next fragment.','Training node identity and service banner verified.'],
 ['Configuration audit','File analysis','Separate a test credential label from unrelated configuration noise.','The mock configuration label was verified; no live credential was recovered.'],
 ['Incident response','Evidence validation','Resolve the simulated incident without treating an unverified alert as a conclusion.','Incident file and simulated response evidence verified.'],
 ['Database review','SQL filtering','Locate the account that requires review in the fictional database.','The locked training account was identified using a database query.'],
 ['Log automation','Python aggregation','Use a repeatable summary to make a large set of events easier to investigate.','Failed login events summarized by script.'],
 ['Financial analysis','SQL selection','Isolate flagged payments from the ordinary ledger.','Flagged transactions identified from the training dataset.'],
 ['Risk assessment','Python scoring','Turn event attributes into a consistent risk indicator, not a verdict.','The simulated risk score was calculated and checked.'],
 ['Correlation','SQL and Python','Cross-check independent records before trusting a combined lead.','The analyst capstone consolidated database and script evidence.'],
 ['Archive search','Terminal searching','Recover the project identifier from the archive fragments.','The archive identified Project Obsidian.'],
 ['Witness review','Terminal searching','Find the relevant witness shift without guessing its meaning.','The witness shift marker NIGHTSHIFT was verified.'],
 ['Ledger audit','SQL aggregation','Calculate the flagged payment total from the rows, not from a single record.','The flagged payment total was verified: $4,200.'],
 ['Access audit','Python counting','Identify the most frequently failing account, using the full dataset.','The most failed account in this case was admin.'],
 ['Facility lead','Terminal evidence','Verify the facility label from the case file.','The facility marker EMBER was recovered.'],
 ['Relay trace','Terminal evidence','Identify the relevant relay marker in the fictional record.','The case record identified RELAY-4.'],
 ['Payment trace','SQL ordering','Find the largest individual flagged payment and its region; avoid grouping the wrong values.','The largest flagged individual payment was associated with north.'],
 ['Decoded message','Python decoding','Recover the message from the supplied data, preserving the original text.','The decoded message yielded the GHOST marker.'],
 ['Final audit','Python filtering','Count the failed records to create a reproducible final check.','Five failed records were confirmed in the case dataset.'],
 ['Handoff','Evidence verification','Verify the detective contact marker and assemble the handoff.','The CROSS contact marker was verified. Funding and debt conditions still govern hiring.']
];
const egDeductions=[
 {question:'What can you responsibly conclude from repeated failed-login events and an identified training node?',options:['The account is a lead that needs corroboration.','The account owner is proven guilty.','The node is necessarily the kidnapper’s location.'],correct:0,reason:'Repeated failures and a node identity support further review. Neither establishes a person’s guilt or location.'},
 {question:'Which approach produces the strongest incident record?',options:['Treating any high-value transaction as proof.','Cross-checking the incident, account records, scripted summaries and flagged rows.','Ignoring the SQL results if the log looks suspicious.'],correct:1,reason:'Multiple repeatable sources support a stronger lead than an isolated alert or value.'},
 {question:'How should the project and witness markers be treated?',options:['As proof that every recorded transaction is criminal.','As verified coordinates for a rescue.','As connected leads to verify against further case evidence.'],correct:2,reason:'Project and witness markers help narrow the investigation, but do not establish an exact location or guilt.'},
 {question:'Why verify the payment total and the most failed account using separate methods?',options:['They measure different aspects of the evidence and should be independently reproducible.','They must always identify the same person.','The facility marker makes the calculations unnecessary.'],correct:0,reason:'A financial aggregate and login frequency measure different things. Consistent, repeatable checks protect the case.'},
 {question:'What must happen before Adrian Cross can take the case?',options:['Submit a decoded marker and disregard the remaining trust and finance conditions.','Finish the evidence package and meet the detective funding and debt requirements.','Treat the largest payment as a confirmed physical location.'],correct:1,reason:'The completed dossier supports the handoff, but hiring still requires the campaign’s existing funding and debt checks.'}
];
const egSkills=[
 ['Shell investigator',[1,2,11]],['SQL analyst',[6,8,13,17]],['Python analyst',[7,9,14,18,19]],['Case synthesizer',[10,20]]
];
let egPanel='brief',egChapter=1,egBonusFilter='open',egAnswers=new Map();
const egCompleted=n=>save.completed.includes(n);
const egOpenBonuses=()=>missions.filter(m=>m.level<=save.level&&m.bonus>0&&!save.bonuses.includes(m.level));
const egChapterComplete=n=>[1,2,3,4].every(i=>egCompleted((n-1)*4+i));
const egMoney=n=>'$'+n.toLocaleString('en-US');
function egShowBrief(refresh=true){
 egPanel='brief';$('egMissionBrief').hidden=false;$('egBoard').hidden=true;
 $('egBriefButton').setAttribute('aria-pressed','true');$('egBoardButton').setAttribute('aria-pressed','false');
 if(refresh)egRender();
}
function egShowBoard(){
 egPanel='board';$('egMissionBrief').hidden=true;$('egBoard').hidden=false;
 $('egBriefButton').setAttribute('aria-pressed','false');$('egBoardButton').setAttribute('aria-pressed','true');
 egRender();$('egBoardHeading').focus?.();
}
function egOpenBoard(){
 egChapter=Math.min(5,Math.max(1,Math.ceil(save.level/4)));setView('tasks');egShowBoard();
}
function egSelectChapter(n){
 if(!Number.isInteger(n)||n<1||n>5)return false;
 egChapter=n;egRender();$('egEvidenceHeading').focus?.();return true;
}
function egDeduce(n,i){
 if(!Number.isInteger(n)||n<1||n>5||!egChapterComplete(n)||!Number.isInteger(i)||i<0||i>2)return false;
 egAnswers.set(n,i);egRender();$('egDeductionResult').focus?.();return i===egDeductions[n-1].correct;
}
function egOpenBonus(n,clue=false){
 if(!fActive()||!Number.isInteger(n)||!egOpenBonuses().some(m=>m.level===n))return false;
 const m=missions[n-1];egShowBrief(false);
 if(!uiSelectMission(n))return false;
 if(save.currentView!=='game')setView('game');
 line('BONUS CONTRACT // '+m.bonusTitle+' · '+egMoney(m.bonus),'info');
 if(clue)line('BONUS HINT // '+m.bonusHint,'warn');
 return true;
}
function egRender(){
 const m=active(),intel=egIntel[m.level-1],done=missions.filter(x=>egCompleted(x.level)),open=egOpenBonuses(),earned=missions.filter(x=>save.bonuses.includes(x.level));
 const latest=done.at(-1);
 $('egPurposeType').textContent=intel[0]+' · '+intel[1];
 $('egPurposeText').textContent=intel[2];
 $('egHomeCount').textContent=done.length+' / '+missions.length+' verified';
 $('egHomeBonus').textContent=open.length?open.length+' open · '+egMoney(open.reduce((a,x)=>a+x.bonus,0)):'No open bonus objectives';
 $('egHomeFinding').textContent=latest?egIntel[latest.level-1][3]:'Your first verified evidence will appear here after completing Quest 1.';
 if(egPanel!=='board')return;
 $('egBoardCount').textContent=done.length+' / '+missions.length;
 $('egBoardProgress').value=done.length;
 $('egBonusTotal').textContent=earned.length+' claimed · '+egMoney(earned.reduce((a,x)=>a+x.bonus,0))+' earned';
 $('egBonusAvailable').textContent=open.length+' available · '+egMoney(open.reduce((a,x)=>a+x.bonus,0))+' potential';
 $('egBonusFilter').value=egBonusFilter;
 if(uiSetMarkup('egChapters',c4Chapters.map((c,i)=>{
   const n=i+1,verified=done.filter(x=>Math.ceil(x.level/4)===n).length;
   return '<button type="button" class="eg-chapter" data-eg-chapter="'+n+'" aria-pressed="'+(egChapter===n)+'"><span>Chapter '+n+'</span><strong>'+escapeText(save.level>=(n-1)*4+1?c.title.split(' // ')[0]:'Locked')+'</strong><small>'+verified+'/4 verified</small></button>';
 }).join('')))$('egChapters').querySelectorAll('[data-eg-chapter]').forEach(b=>b.onclick=()=>egSelectChapter(Number(b.dataset.egChapter)));
 const chapter=c4Chapters[egChapter-1],unlocked=save.level>=(egChapter-1)*4+1;
 $('egEvidenceHeading').textContent='Chapter '+egChapter+' · '+(unlocked?chapter.title.split(' // ')[0]:'Locked');
 $('egEvidenceSummary').textContent=unlocked?chapter.goal:'Complete the previous chapter to access these records.';
 uiSetMarkup('egEvidenceCards',missions.slice((egChapter-1)*4,egChapter*4).map(x=>{
   const verified=egCompleted(x.level),available=x.level<=save.level,meta=egIntel[x.level-1];
   return '<article data-eg-finding="'+x.level+'" class="eg-record '+(verified?'eg-verified':'')+'"><span class="eg-status">'+(verified?'VERIFIED':available?'IN PROGRESS':'LOCKED')+'</span><h4>Quest '+x.level+' · '+escapeText(available||verified?x.name:'Undisclosed operation')+'</h4><p>'+escapeText(verified?meta[3]:available?'Complete the mission to reveal its finding.':'Evidence unavailable.')+'</p></article>';
 }).join(''));
 imMarkEvidence();
 const q=egDeductions[egChapter-1],selected=egAnswers.get(egChapter),ready=egChapterComplete(egChapter);
 $('egDeductionQuestion').textContent=ready?q.question:'Verify all four chapter quests to unlock an optional case deduction.';
 $('egDeductionResult').textContent=!ready||selected===undefined?'':selected===q.correct?'Correct. '+q.reason:'Not quite. Revisit the verified records and choose the conclusion they actually support.';
 $('egDeductionResult').classList.toggle('eg-correct',ready&&selected===q.correct);
 if(uiSetMarkup('egDeductionOptions',ready?q.options.map((opt,i)=>'<button type="button" data-eg-answer="'+i+'" aria-pressed="'+(selected===i)+'">'+escapeText(opt)+'</button>').join(''):''))$('egDeductionOptions').querySelectorAll('[data-eg-answer]').forEach(b=>b.onclick=()=>egDeduce(egChapter,Number(b.dataset.egAnswer)));
 const rows=(egBonusFilter==='earned'?earned:egBonusFilter==='all'?missions.filter(x=>x.level<=save.level&&x.bonus>0):open);
 $('egBonusLock').hidden=fActive();
 if(uiSetMarkup('egBonusRows',rows.length?rows.map(x=>{
   const paid=save.bonuses.includes(x.level);
   return '<article class="eg-bonus"><div><small>QUEST '+x.level+' · '+(paid?'CLAIMED':'AVAILABLE')+'</small><h4>'+escapeText(x.bonusTitle)+'</h4><span class="eg-reward">'+egMoney(x.bonus)+'</span></div>'+(paid?'':'<div class="eg-actions"><button type="button" data-eg-bonus="'+x.level+'" '+(!fActive()?'disabled':'')+'>Open bonus</button><button type="button" data-eg-clue="'+x.level+'" '+(!fActive()?'disabled':'')+'>Get clue</button></div>')+'</article>';
 }).join(''):'<p class="dim">'+(egBonusFilter==='earned'?'No claimed bonuses yet.':'No available objectives in this view.')+'</p>')){
  $('egBonusRows').querySelectorAll('[data-eg-bonus]').forEach(b=>b.onclick=()=>egOpenBonus(Number(b.dataset.egBonus)));
  $('egBonusRows').querySelectorAll('[data-eg-clue]').forEach(b=>b.onclick=()=>egOpenBonus(Number(b.dataset.egClue),true));
 }
 uiSetMarkup('egMilestones',egSkills.map(([name,quests])=>{
   const n=quests.filter(egCompleted).length;
   return '<article class="eg-record"><h4>'+name+'</h4><progress aria-label="'+name+'" max="'+quests.length+'" value="'+n+'"></progress><p>'+n+' / '+quests.length+' verified'+(n===quests.length?' · Milestone earned':'')+'</p></article>';
 }).join(''));
}
function egRefresh(){p7Refresh('engagement',[save,save.level,save.completed.join(','),save.bonuses.join(','),active().level,fActive()],egRender)}
function egReset(){egChapter=1;egBonusFilter='open';egAnswers.clear();egShowBrief(false);}
function egInit(){
 egShowBrief(false);
 $('egBriefButton').onclick=()=>egShowBrief();$('egBoardButton').onclick=egShowBoard;
 $('egHomeBoard').onclick=egOpenBoard;$('egFinanceBoard').onclick=egOpenBoard;
 $('egBonusFilter').onchange=e=>{if(['open','earned','all'].includes(e.target.value)){egBonusFilter=e.target.value;egRender();}};
}
// 0.8D — cosmetic feedback and offline-capable original audio. No campaign writes.
const imAudioAssets={"ambient":"assets/ambient.83af0bdc5e59.mp3","confirm":"assets/confirm.125e1fc3e3bd.mp3","message":"assets/message.dc269372efce.mp3","unlock":"assets/unlock.9ebb1a710916.mp3"};
const IM_PREF='nullaccess_08d_audio';
const imDefaults={music:false,effects:false,musicLevel:35,effectLevel:50};
let imPrefs={...imDefaults};
try{const p=JSON.parse(localStorage.getItem(IM_PREF)||'null');if(p){for(const k of ['music','effects'])if(typeof p[k]==='boolean')imPrefs[k]=p[k];for(const k of ['musicLevel','effectLevel'])if(Number.isFinite(p[k]))imPrefs[k]=Math.max(0,Math.min(100,Math.round(p[k])));}}catch{}
let imCtx=null,imMusicGain=null,imFxGain=null,imMusicNode=null,imArmed=false,imArmSerial=0,imMusicPending=false,imAudioError='',imPendingCue=null;
const imAudioBuffers=new Map(),imAudioRequests=new Map(),imAudioFailed=new Set(),imFxNodes=new Set();
const imContextClass=()=>window.AudioContext||window.webkitAudioContext;
const imHidden=()=>document.visibilityState==='hidden';
const imStoryOpen=()=>$('story05').open;
const imNarrating=()=>!!c7AudioOwner;
function imPrefsApply(write=false){
 $('imMusic').checked=imPrefs.music;$('imEffects').checked=imPrefs.effects;
 $('imMusicLevel').value=String(imPrefs.musicLevel);$('imEffectLevel').value=String(imPrefs.effectLevel);
 $('imMusicValue').textContent=imPrefs.musicLevel+'%';$('imEffectValue').textContent=imPrefs.effectLevel+'%';
 if(write)try{localStorage.setItem(IM_PREF,JSON.stringify(imPrefs));}catch{}
 imAudioStatus();
}
function imAudioStatus(){
 const desired=imPrefs.music||imPrefs.effects,on=desired&&imArmed&&imCtx?.state==='running';
 $('imAudioToggle').textContent=on?'Audio on':desired?'Enable audio':'Audio off';
 $('imAudioToggle').setAttribute('aria-pressed',String(on));
 $('imAudioToggle').setAttribute('aria-label',on?'Mute game audio':desired?'Enable game audio':'Enable music and effects');
 $('imAudioToggle').disabled=!imContextClass();$('imAudioPreview').disabled=!imContextClass()||!imPrefs.effects;
 $('imAudioState').textContent=!imContextClass()?'Game audio is unavailable in this browser. Visual feedback remains available.':imAudioError||(!desired?'Game audio is off.':!on?'Press Enable audio to start sound on this device.':imHidden()||imStoryOpen()?'Audio paused during cinematics or background activity.':imNarrating()?'Music quiet during narration.':'Audio ready.');
}
function imSetGain(node,value){
 if(!node||!imCtx)return;
 try{node.gain.setTargetAtTime(value,imCtx.currentTime,.035);}catch{node.gain.value=value;}
}
function imStopMusic(){const source=imMusicNode;imMusicNode=null;if(source){try{source.stop();}catch{}try{source.disconnect();}catch{}}}
function imStopEffects(){for(const s of imFxNodes){try{s.stop();}catch{}try{s.disconnect();}catch{}}imFxNodes.clear();}
function imStopAudio(){imStopMusic();imStopEffects();imPendingCue=null;}
// Fetch full local assets (not Range requests), so an installed PWA can use verified cached bytes.
function imGetAudio(key){
 if(imAudioBuffers.has(key))return Promise.resolve(imAudioBuffers.get(key));
 if(imAudioRequests.has(key))return imAudioRequests.get(key);
 if(imAudioFailed.has(key)||!imCtx||!Object.hasOwn(imAudioAssets,key))return Promise.resolve(null);
 const ctx=imCtx;
 const request=(async()=>{try{
  const response=await fetch(imAudioAssets[key]);if(!response.ok)throw Error('Audio unavailable');
  const decoded=await ctx.decodeAudioData(await response.arrayBuffer());if(!decoded||!decoded.duration)throw Error('Invalid audio');
  imAudioBuffers.set(key,decoded);return decoded;
 }catch{imAudioFailed.add(key);imAudioError='Some audio could not be loaded. Gameplay remains available; enable audio again to retry.';imAudioStatus();return null;}
 finally{imAudioRequests.delete(key);}})();
 imAudioRequests.set(key,request);return request;
}
const imCanMusic=()=>imArmed&&imPrefs.music&&imCtx?.state==='running'&&!imHidden()&&!imStoryOpen();
const imCanFx=()=>imArmed&&imPrefs.effects&&imCtx?.state==='running'&&!imHidden()&&!imStoryOpen()&&!imNarrating();
function imStartMusic(){
 if(imMusicNode||imMusicPending||!imCanMusic())return;
 imMusicPending=true;
 void imGetAudio('ambient').then(buffer=>{
  if(!buffer||!imCanMusic()||imMusicNode)return;
  try{const source=imCtx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(imMusicGain);source.start();imMusicNode=source;}
  catch{imAudioError='Music could not start. Audio can be enabled again.';imAudioStatus();}
 }).finally(()=>{imMusicPending=false;});
}
function imPlayCue(key){
 if(!['confirm','message','unlock'].includes(key)||!imCanFx())return false;
 const buffer=imAudioBuffers.get(key);if(!buffer)return false;
 // At most one cue at once. Rapid state changes never create an audio pile-up.
 imStopEffects();try{const s=imCtx.createBufferSource();s.buffer=buffer;s.connect(imFxGain);imFxNodes.add(s);
 s.onended=()=>{imFxNodes.delete(s);try{s.disconnect();}catch{}};s.start();return true;}
 catch{return false;}
}
function imSyncAudio(){
 if(imCtx){
  imSetGain(imMusicGain,imNarrating()?0:imPrefs.musicLevel/100);
  imSetGain(imFxGain,imPrefs.effectLevel/100);
  if(imCanMusic())imStartMusic();else imStopMusic();
  if(!imCanFx())imStopEffects();
  if(imHidden()||!imPrefs.effects)imPendingCue=null;
  if(imPendingCue&&imCanFx()){const cue=imPendingCue;imPendingCue=null;imPlayCue(cue);}
 }
 imAudioStatus();
}
async function imArm(){
 if(!imContextClass()||!(imPrefs.music||imPrefs.effects))return false;
 const serial=++imArmSerial;
 try{
  if(!imCtx){const C=imContextClass();imCtx=new C();imMusicGain=imCtx.createGain();imFxGain=imCtx.createGain();imMusicGain.connect(imCtx.destination);imFxGain.connect(imCtx.destination);imCtx.onstatechange=()=>imSyncAudio();}
  // Resume is issued inside the explicit user gesture; no automatic playback on fresh boot.
  const resume=imCtx.state==='running'?Promise.resolve():imCtx.resume();await resume;
  if(serial!==imArmSerial||!(imPrefs.music||imPrefs.effects))return false;
  imArmed=imCtx.state==='running';imAudioFailed.clear();imAudioError=imArmed?'':'Audio requires a browser gesture. Press Enable audio.';
  if(imPrefs.effects)for(const key of ['confirm','message','unlock'])void imGetAudio(key);
  imSyncAudio();return imArmed;
 }catch{if(serial===imArmSerial){imArmed=false;imAudioError='Audio could not start. Continue with visual feedback.';imAudioStatus();}return false;}
}
function imMute(){
 ++imArmSerial;imArmed=false;imPrefs.music=false;imPrefs.effects=false;imAudioError='';imStopAudio();imPrefsApply(true);
}
function imAudioToggle(){
 if(imArmed&&(imPrefs.music||imPrefs.effects)&&imCtx?.state==='running'){imMute();return;}
 if(!imPrefs.music&&!imPrefs.effects){imPrefs.music=true;imPrefs.effects=true;}imPrefsApply(true);void imArm();
}
function imChangePref(key,value){
 if(!Object.hasOwn(imDefaults,key))return;
 if(key==='music'||key==='effects'){
  imPrefs[key]=!!value;imPrefsApply(true);if(value)void imArm();else imSyncAudio();
 }else{const n=Number(value);if(!Number.isFinite(n))return;imPrefs[key]=Math.round(Math.min(100,Math.max(0,n)));imPrefsApply(true);imSyncAudio();}
}
async function imPreview(){
 if(!imPrefs.effects)return;
 if(await imArm()){const buffer=await imGetAudio('message');if(buffer)imPlayCue('message');}
}
// Story dispatches are deterministic and earned. No simulated contacts make demands, spend money or bypass validation.
const imDispatches=[
 ['RELAY','The line is open','You have a foothold in GHOST’s workspace. Keep the original files intact; we need a reliable trail.'],
 ['RELAY','A pattern, not a suspect','Good catch. Repeated failures deserve a closer look, but they do not prove who took GHOST.'],
 ['RELAY','The range answers','The node checks out. We have a stable source for the next piece of evidence.'],
 ['RELAY','First channel secured','The label is verified. I’m forwarding the incident channel; check the new briefing when you’re ready.'],
 ['RANGE DESK','Incident contained','Your record is clean. Keep the simulated incident separate from the actual GHOST investigation.'],
 ['RANGE DESK','Record cross-check','The database gives us a lead. Cross-check the account with the event records rather than relying on one row.'],
 ['RELAY','A repeatable trail','That script gives us a consistent method. Save your work; repeatable evidence matters more than a lucky result.'],
 ['ARCHIVIST','Fragment received','The ledger review is useful. I’m releasing the next archive in the case sequence.'],
 ['ARCHIVIST','Risk is a signal','The score is evidence for prioritisation, not a judgement. Hold on to the underlying event records.'],
 ['ARCHIVIST','Correlation accepted','Independent records now support a combined lead. Your dossier is taking shape.'],
 ['ARCHIVIST','Archive index matched','The project identifier matches the archive. It narrows the search; it is not a confirmed location.'],
 ['ARCHIVIST','Witness fragment secured','The shift marker has survived the archive. We need independent verification before relying on a further lead.'],
 ['RELAY','Ledger review accepted','The flagged total is repeatable. Keep that audit trail alongside the other records.'],
 ['RELAY','Account frequency verified','You found the recurring account from the data. Frequency on its own does not establish responsibility.'],
 ['ARCHIVIST','Facility marker recovered','The marker is a promising lead. We still need the remaining evidence before a handoff.'],
 ['RELAY','Relay fragment confirmed','The next channel is available. We are getting closer, but stay with the evidence.'],
 ['ARCHIVIST','Individual payment located','You isolated the correct flagged record. Its region is a lead, not a physical address.'],
 ['RELAY','Recovered transmission','The decoded message is now part of the dossier. Retain the original data for verification.'],
 ['RELAY','Final audit passed','The count reconciles. One more verified record remains before the final handoff.'],
 ['CROSS','Dossier received','The contact marker is verified. I can act only when the existing detective funding and debt conditions are met.']
];
let imOwner=null,imCompleted=new Set(),imBonuses=new Set(),imEvent=null,imNewQuest=0;
const imLastQuest=()=>missions.filter(m=>save.completed.includes(m.level)).at(-1)?.level||0;
function imLatestMessage(){
 const n=imLastQuest(),d=imDispatches[n-1];return n?{n,sender:d[0],subject:d[1],body:d[2]}:{n:0,sender:'RELAY',subject:'Waiting for your first finding',body:'Complete the first operation to receive an encrypted field update.'};
}
function imRenderArchive(){
 if(save.currentView!=='mailbox')return;
 const completed=missions.filter(m=>save.completed.includes(m.level)).reverse();
 uiSetMarkup('imInbox',completed.length?completed.map(m=>{const d=imDispatches[m.level-1];return '<article class="im-transmission"><div class="im-transmission-meta"><strong>'+escapeText(d[0])+'</strong><span>After Quest '+m.level+'</span></div><h4>'+escapeText(d[1])+'</h4><p>'+escapeText(d[2])+'</p></article>';}).join(''):'<p class="dim">No field transmissions yet. Complete a mission to receive your first update.</p>');
}
function imRenderLatest(){
 const d=imLatestMessage();
 $('imHomeSender').textContent=d.sender+' · '+(d.n?'Quest '+d.n:'Standby');
 $('imHomeSubject').textContent=d.subject;$('imHomeBody').textContent=d.body;
 $('imRelayMessage').textContent=d.n?d.sender+' // '+d.subject:'No field transmissions yet.';
 $('imChatStatus').textContent=d.n?'Latest verified dispatch: '+d.subject:'Awaiting a verified lead.';
 imRenderArchive();
}
function imDismiss(){imEvent=null;$('imDebrief').hidden=true;}
function imRenderDebrief(){
 const e=imEvent,box=$('imDebrief');box.hidden=!e;if(!e)return;
 const m=missions[e.quest-1],d=imDispatches[e.quest-1];
 $('imDebriefKicker').textContent=e.kind==='mission'?'OPERATION SECURED · '+save.completed.length+'/20':'BONUS SECURED';
 $('imDebriefTitle').textContent=e.kind==='mission'?m.name:m.bonusTitle;
 $('imDebriefBody').textContent=e.kind==='mission'?d[0]+' // '+d[2]+(e.bonus?' Bonus verified: +'+egMoney(m.bonus)+'.':''):'Reward received: '+egMoney(m.bonus)+'. You can now return to the current contract.';
 $('imDebriefNext').textContent=e.kind==='mission'?e.quest===20?'Review detective funding in Finance.':e.quest%4===0?'Chapter secured. Review the next briefing and your caseboard.':'Next operation is ready.':'Revisit other open bonuses in the caseboard.';
 box.classList.remove('im-reveal');box.classList.add('im-reveal');
}
function imMarkEvidence(){
 $('egEvidenceCards').querySelectorAll('[data-eg-finding]').forEach(el=>{el.classList.toggle('im-new-finding',Number(el.dataset.egFinding)===imNewQuest);});
}
function imRefresh(){
 const prior=imOwner===save,completed=new Set(save.completed),bonuses=new Set(save.bonuses);
 if(!prior||[...imCompleted].some(n=>!completed.has(n))||[...imBonuses].some(n=>!bonuses.has(n))){
  imOwner=save;imCompleted=completed;imBonuses=bonuses;imNewQuest=0;imDismiss();imRenderLatest();return;
 }
 const newQuests=[...completed].filter(n=>!imCompleted.has(n)),newBonuses=[...bonuses].filter(n=>!imBonuses.has(n));
 imCompleted=completed;imBonuses=bonuses;
 if(newQuests.length||newBonuses.length){
  const n=newQuests.at(-1)||newBonuses.at(-1);
  imEvent={quest:n,kind:newQuests.length?'mission':'bonus',bonus:newBonuses.includes(n)};
  if(newQuests.length)imNewQuest=n;
  imRenderLatest();imRenderDebrief();
  const cue=newQuests.length?(n%4===0?'unlock':'message'):'confirm';
  if(imArmed&&imPrefs.effects&&imStoryOpen()&&!imHidden())imPendingCue=cue;else imPlayCue(cue);
 }
 imMarkEvidence();
}
function imReset(){
 imOwner=null;imCompleted.clear();imBonuses.clear();imNewQuest=0;imDismiss();imPendingCue=null;imStopEffects();
}
function imOpenCaseboard(){imDismiss();egOpenBoard();imMarkEvidence();}
function imOpenInbox(){setView('mailbox');imRenderArchive();$('imInboxHeading').focus?.();}
function imAskLead(){const d=imLatestMessage();osChat('YOU','What is our latest verified lead?');osChat(d.sender,d.body);}
function imAskNext(){osChat('YOU','What is the next investigative step?');const m=missions[save.level-1];osChat('RELAY',!fActive()?'Review the campaign status in Finance.':save.completed.length===missions.length?'Review the detective fund and outstanding obligations.':egIntel[m.level-1][2]+' Open the operation brief when you are ready.');}
function imInit(){
 imPrefsApply();
 $('imAudioToggle').onclick=imAudioToggle;$('imAudioPreview').onclick=imPreview;
 for(const [id,key] of [['imMusic','music'],['imEffects','effects']])$(id).onchange=e=>imChangePref(key,e.target.checked);
 for(const [id,key] of [['imMusicLevel','musicLevel'],['imEffectLevel','effectLevel']])$(id).oninput=e=>imChangePref(key,e.target.value);
 $('imDebriefClose').onclick=imDismiss;$('imDebriefBoard').onclick=imOpenCaseboard;
 $('imDebriefContinue').onclick=()=>{imDismiss();uiOpenCurrent();};
 $('imHomeInbox').onclick=imOpenInbox;$('imRelayInbox').onclick=imOpenInbox;
 $('imAskLead').onclick=imAskLead;$('imAskNext').onclick=imAskNext;
 document.addEventListener('visibilitychange',imSyncAudio);
 window.addEventListener('pagehide',imStopAudio);
}
// NULL//OS Stage 4A. Presentation-only state; the campaign/save schema is untouched.
const UI_PREF_KEY='nullaccess_07_ui_device';
const uiDefaults={scale:'100',motion:'system',ticker:'live',codeTab:false,contrast:'standard',focus:false,wrap:true};
let uiPrefs={...uiDefaults};
try{const p=JSON.parse(localStorage.getItem(UI_PREF_KEY)||'null');if(p&&typeof p==='object'){if(['100','115','130','150'].includes(p.scale))uiPrefs.scale=p.scale;if(['system','reduce'].includes(p.motion))uiPrefs.motion=p.motion;if(['live','paused'].includes(p.ticker))uiPrefs.ticker=p.ticker;if(typeof p.codeTab==='boolean')uiPrefs.codeTab=p.codeTab;if(['standard','high'].includes(p.contrast))uiPrefs.contrast=p.contrast;if(typeof p.focus==='boolean')uiPrefs.focus=p.focus;if(typeof p.wrap==='boolean')uiPrefs.wrap=p.wrap;}}catch{}
const uiGroups=[
 ['Operations',[['desktop','Mission Control'],['game','Terminal'],['tasks','Missions'],['contracts','Contracts']]],
 ['Investigation',[['campaign','Investigation & Finance'],['bank','NULL//BANK'],['mailbox','Mission Mailbox'],['securechat','Secure Chat']]],
 ['Development',[['studio','Code Studio'],['filemanager','File Explorer']]],
 ['Knowledge',[['academy','Programming Academy'],['dictionary','Command Dictionary'],['intel','Intel Hub']]],
 ['Equipment & system',[['upgrades','Marketplace'],['feed','Signals'],['profile','Operator Profile'],['ossettings','Settings']]]
];
let uiChapter='active',uiDocked='desktop',uiNotices=[],uiUnread=0,uiBonusHint=null,uiStoryReturn=null,uiDialogReturn=null;
const uiMoney=n=>'$'+n.toLocaleString('en-US');
const uiDayDuration=n=>n<=2?4:n<=16?3:5;
const uiNextBillDay=()=> (Math.floor(save.day/7)+1)*7;
function uiObjectiveLabel(m,step){
 // Presentation redaction only: the original predicate and answers are not modified.
 const redacted={'2:grep':'Filter repeated failures with grep failed /var/log/access.log','2:answer':'Submit the username repeated in the failed entries (submit ACCOUNT)','4:submit':'Submit the recovered key label','5:resolve':'Submit the incident identifier','10:capclose':'Submit the recovered case identifier'};
 if(m.lang&&step===m.steps[1]&&coachSpecs[m.level])return 'Run & validate '+m.lang.toUpperCase()+' code in Code Studio (all required datasets)';
 if(isEvidenceMission(m)&&step===m.steps[1])return 'Use grep to display the Evidence marker line in case'+m.level+'.txt';
 if(isEvidenceMission(m)&&step===m.steps[2])return 'Submit only the identifier from the verified evidence line (submit CODE)';
 return redacted[m.level+':'+step.id]||step.label;
}
function uiSetMarkup(id,html){
 const el=$(id);if(!el)return false;
 if(el._uiMarkup===html)return false;
 el.innerHTML=html;el._uiMarkup=html;return true;
}
function uiObjectives(m){
 const flags=save.states[m.level]||{},next=m.steps.findIndex(step=>!step.test(flags));
 return m.steps.map((step,i)=>{const done=step.test(flags);return '<li class="'+(done?'is-done':i===next?'is-next':'')+'"><span class="check" aria-hidden="true">'+(done?'✓':'○')+'</span><span><span class="ui-sr">'+(done?'Completed. ':i===next?'Next objective. ':'Incomplete. ')+'</span>'+escapeText(uiObjectiveLabel(m,step))+'</span></li>';}).join('');
}
function uiBonus(m){
 const earned=save.bonuses.includes(m.level);
 return '<div class="ui-bonus'+(earned?' is-earned':'')+'"><strong>'+ (earned?'Bonus completed':'Optional bonus')+' · '+uiMoney(m.bonus)+'</strong><br>'+escapeText(m.bonusTitle)+'</div>';
}
function uiHintText(m){
 const flags=save.states[m.level]||{},step=m.steps.findIndex(x=>!x.test(flags));
 if(step<0&&uiBonusHint?.level===m.level)return uiBonusHint.text;
 const h=uxHintCurrent(m,flags);
 return h?.text||'Request a hint for the current objective. Hints do not cost money or time.';
}
function uiNextApp(m){
 if(rcId)rcClose();
 const flags=save.states[m.level]||{};
 if(m.lang&&m.steps.findIndex(x=>!x.test(flags))===1){c8Back();if(studioLang!==m.lang)studioSwitch(m.lang);return 'studio';}return 'game';
}
function uiOpenCurrent(){
 if(!fActive()){setView('campaign');return;}revisit=0;uiChapter='active';uiBonusHint=null;egShowBrief(false);render();
 if(save.completed.length===missions.length)setView('campaign');
 else setView(uiNextApp(active()));
}
function uiSelectMission(n){
 if(!fActive()){setView('campaign');return false;}if(!Number.isInteger(n)||n<1||n>save.level||n>missions.length)return false;
 revisit=n===save.level?0:n;uiBonusHint=null;egShowBrief(false);render();setView(uiNextApp(active()));line('Selected operation: '+missions[n-1].title,'info');return true;
}
function uiQuestStatus(m){return save.completed.includes(m.level)?'Complete':m.level>save.level?'Locked':'Available';}
function uiRenderMission(){
 const m=active(),done=m.steps.filter(x=>x.test(save.states[m.level]||{})).length,completed=save.completed.includes(m.level),bonus=save.bonuses.includes(m.level);
 const status=completed?'Complete':revisit?'Revisit':'Active';
 $('quickHint').textContent=uiHintText(m);
 $('uiContextChapter').textContent='Chapter '+Math.ceil(m.level/4)+' · '+status;
 $('uiContextProgress').setAttribute('aria-valuenow',String(done));$('uiContextProgress').setAttribute('aria-valuemax',String(m.steps.length));
 uiSetMarkup('uiContextObjectives',uiObjectives(m));
 uiSetMarkup('uiContextBonus',uiBonus(m));
 $('uiContextReward').textContent=uxRewardText(m);
 $('finContext').textContent=uxRewardBreakdown(m);
 $('uiContextNextBill').textContent='Day '+fNextBill().day+' · '+fMoney(fNextBill().amount);
 $('uiTerminalMission').textContent='Quest '+m.level+' · '+m.name+' · '+done+'/'+m.steps.length+' objectives';
 const title=completed&&bonus?'Review completed operation':completed?'Revisit unfinished bonus':'Continue operation';
 const detail='<article class="ui-mission"><div class="ui-mission-heading"><span class="ui-kicker">Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' of 20</span><span class="tag '+(completed?'ui-ok':'ui-live')+'">'+status+'</span></div><h3>'+escapeText(m.title)+'</h3><p class="brief">'+escapeText(m.brief||m.desc)+'</p>'+c4Dossier(m)+'<div class="ui-grid"><div class="ui-metric money"><small>Contract settlement</small><b>'+uxRewardText(m)+'</b></div><div class="ui-metric"><small>Virtual duration</small><b>'+uiDayDuration(m.level)+' days</b></div><div class="ui-metric"><small>Objectives</small><b>'+done+'/'+m.steps.length+'</b></div></div>'+(fQuoteSummary(m.level)?'<p class="fin-status" >Settlement: '+fMoney(fQuoteSummary(m.level).net)+' net after '+fMoney(fQuoteSummary(m.level).fee+fQuoteSummary(m.level).rental)+' fees/rental. <button data-ui-mission="finance">Review quote</button></p>':'')+'<ol class="ui-objectives">'+uiObjectives(m)+'</ol>'+uiBonus(m)+'<div class="ui-row"><button type="button" class="ui-action" data-ui-mission="continue">'+title+'</button><button type="button" data-ui-mission="hint">Reveal hint</button>'+(revisit?'<button type="button" data-ui-mission="current">Return to current mission</button>':'')+'</div><div class="ui-hint">'+escapeText(uiHintText(m))+'</div></article>';
 if(uiSetMarkup('taskBoard',detail))$('taskBoard').querySelectorAll('[data-ui-mission]').forEach(x=>{x.onclick=()=>{if(x.dataset.uiMission==='finance'){setView('campaign');return;}if(x.dataset.uiMission==='current'){uiOpenCurrent();return;}if(x.dataset.uiMission==='hint'){hint();uiRenderMission();$('taskBoard').querySelector('[data-ui-mission=hint]')?.focus();return;}setView(uiNextApp(active()));}});
 const chapter=uiChapter==='active'?Math.ceil(m.level/4):Number(uiChapter);
 const visible=missions.filter(x=>Math.ceil(x.level/4)===chapter);
 const list=visible.map(x=>{const stat=uiQuestStatus(x),locked=stat==='Locked',chosen=x.level===m.level,b=save.bonuses.includes(x.level);return '<button type="button" class="ui-quest '+(chosen?'selected':'')+'" data-level="'+x.level+'" '+(locked?'disabled':'')+' '+(chosen?'aria-current="true"':'')+'><span class="ui-quest-top"><span>'+String(x.level).padStart(2,'0')+' · '+escapeText(x.name)+'</span><span class="tag '+(stat==='Complete'?'ui-ok':stat==='Available'?'ui-live':'')+'">'+stat+'</span></span><small>'+(save.completed.includes(x.level)?'Reward received':x.level===save.level?uxRewardText(x):uiMoney(x.pay)+' gross')+' · '+x.steps.length+' objectives'+(stat==='Complete'?(b?' · Bonus complete':' · Bonus available'):'')+'</small></button>';}).join('');
 if(uiSetMarkup('levelList',list))$('levelList').querySelectorAll('[data-level]').forEach(el=>{el.onclick=()=>uiSelectMission(Number(el.dataset.level));});
 $('uiChapterLabel').textContent='Chapter '+chapter+' · '+visible.filter(x=>save.completed.includes(x.level)).length+' / '+visible.length+' complete';
 $('uiChapterSelect').value=uiChapter;
}
// Five fictional campaign nodes; a local schematic, not a live network or geographic intelligence feed.
// No new storage keys, listeners outside the UI, external requests or gameplay rules.
const netNodes=[
 {id:1,name:'Workstation',x:.17,y:.33},
 {id:2,name:'Underground',x:.31,y:.69},
 {id:3,name:'Digital Shadows',x:.49,y:.29},
 {id:4,name:'Project Obsidian',x:.65,y:.48},
 {id:5,name:'Last Transmission',x:.83,y:.35}
];
// Simplified original silhouettes in a normalized 1000 x 470 world; no source map assets.
const netLand=[
 [[48,108],[79,80],[132,74],[174,43],[225,36],[267,53],[279,77],[257,92],[263,105],[289,117],[273,143],[242,148],[224,173],[206,186],[183,181],[169,201],[176,226],[157,244],[133,217],[113,213],[100,190],[74,169],[63,141]],
 [[180,214],[204,232],[230,235],[244,252],[252,275],[234,282],[217,261],[202,258]],
 [[256,273],[287,264],[323,279],[352,302],[337,329],[318,347],[310,375],[285,425],[272,437],[262,411],[260,377],[247,350],[244,315]],
 [[285,43],[321,22],[363,29],[376,51],[365,77],[341,104],[319,107],[307,80]],
 [[439,113],[461,93],[492,88],[493,64],[521,55],[536,77],[554,76],[565,93],[552,113],[575,133],[551,152],[529,148],[517,168],[496,165],[480,149],[456,152],[443,138]],
 [[469,179],[512,166],[552,178],[585,197],[602,226],[581,256],[567,287],[543,326],[519,338],[504,310],[494,286],[477,251],[453,231],[448,204]],
 [[570,126],[603,97],[645,84],[681,66],[725,59],[762,65],[808,54],[854,76],[898,78],[937,99],[961,125],[942,147],[918,147],[894,173],[869,180],[846,205],[827,196],[808,211],[789,190],[775,203],[752,229],[737,263],[720,249],[702,214],[675,202],[654,181],[634,192],[616,221],[597,199],[574,172],[555,149]],
 [[690,213],[719,235],[735,267],[722,293],[703,267],[689,244]],
 [[758,237],[777,249],[787,284],[803,304],[786,313],[770,290],[754,269]],
 [[816,301],[844,296],[868,312],[854,325],[826,321]],
 [[831,343],[864,330],[902,335],[933,354],[939,383],[914,399],[883,393],[861,405],[832,386],[813,366]],
 [[953,389],[965,400],[957,421],[942,423]],
 [[574,310],[586,295],[588,322],[576,338]],
 [[888,192],[896,175],[905,192],[897,211]],
 [[418,103],[431,91],[443,103],[436,118]],
 [[449,137],[458,126],[463,140],[452,154]]
];
let netSelected=0,netLastChapter=0,netCache='';
function netChapterState(id){
 const start=(id-1)*4+1,end=id*4;
 const done=missions.filter(m=>m.level>=start&&m.level<=end&&save.completed.includes(m.level)).length;
 const chapter=Math.ceil(save.level/4);
 const state=done===4?'secured':id===chapter?'active':save.level>=start?'available':'locked';
 return {id,done,state,chapter};
}
function netPointInPoly(x,y,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [xi,yi]=poly[i],[xj,yj]=poly[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
 }
 return inside;
}
function netDraw(){
 const canvas=$('netCanvas');if(!canvas||typeof canvas.getContext!=='function')return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const key=netNodes.map(n=>netChapterState(n.id).state).join('|');
 if(key===netCache)return;
 netCache=key;
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 // Fine chart grid and solid dot matrix. Geometry is static; no continuously running canvas loop.
 ctx.strokeStyle='#22444b';ctx.globalAlpha=.54;ctx.lineWidth=.6;ctx.beginPath();
 for(let x=0;x<=w;x+=46){ctx.moveTo(x,0);ctx.lineTo(x,h)}
 for(let y=0;y<=h;y+=39){ctx.moveTo(0,y);ctx.lineTo(w,y)}
 ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#3d8586';
 for(let y=7;y<463;y+=10)for(let x=7;x<993;x+=10){
  if(netLand.some(p=>netPointInPoly(x,y,p))){ctx.globalAlpha=.5+((x*13+y*7)%29)/90;ctx.fillRect(x*w/1000,y*h/470,3,3)}
 }
 ctx.globalAlpha=1;
 // Campaign path: solved links cyan, the next link green, remaining links dashed.
 for(let i=0;i<netNodes.length-1;i++){
  const from=netNodes[i],to=netNodes[i+1],state=netChapterState(from.id).state;
  const x1=from.x*w,y1=from.y*h,x2=to.x*w,y2=to.y*h,mid=(x1+x2)/2,high=Math.max(15,Math.min(y1,y2)-45);
  ctx.strokeStyle=state==='secured'?'#38bdf8':state==='active'?'#4ef2be':'#4c6874';
  ctx.globalAlpha=state==='secured'?.9:state==='active'?.85:.58;ctx.lineWidth=state==='locked'?1.1:1.5;
  ctx.setLineDash(state==='secured'?[]:state==='active'?[6,5]:[2,7]);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mid,high,x2,y2);ctx.stroke();
 }
 ctx.setLineDash([]);ctx.globalAlpha=1;
}
function netRender(){
 const current=Math.ceil(save.level/4);
 if(!netSelected||netLastChapter!==current){netSelected=current;netLastChapter=current;}
 let count=0;
 for(const n of netNodes){
  const data=netChapterState(n.id),button=$('netNode'+n.id);
  if(data.state==='secured')count++;
  button.dataset.state=data.state;
  button.setAttribute('aria-pressed',String(n.id===netSelected));
  button.setAttribute('aria-label','Chapter '+n.id+': '+n.name+', '+data.state+', '+data.done+' of 4 missions complete');
 }
 const n=netNodes[netSelected-1],s=netChapterState(netSelected);
 $('netSecured').textContent=count+' / 5 secured';
 $('netNodeName').textContent=String(n.id).padStart(2,'0')+' · '+n.name;
 $('netNodeState').textContent=s.state[0].toUpperCase()+s.state.slice(1);
 $('netNodeState').dataset.state=s.state;
 $('netNodeDescription').textContent=s.done+' / 4 missions complete · '+(s.state==='locked'?'Complete the preceding chapter to unlock.':s.state==='secured'?'Chapter complete. Review past missions.':'Review objectives and continue the investigation.');
 $('netOpenChapter').disabled=s.state==='locked';
 $('netOpenChapter').textContent=s.state==='locked'?'Chapter locked':'Open chapter';
 netDraw();c4MapRender();
}
function netSelect(id){
 if(!Number.isInteger(id)||id<1||id>netNodes.length)return false;
 netSelected=id;netLastChapter=Math.ceil(save.level/4);netRender();return true;
}
function netOpenChapter(){
 if(!netSelected||netChapterState(netSelected).state==='locked')return false;
 uiChapter=String(netSelected);uiRenderMission();setView('tasks');return true;
}
function netReset(){netSelected=0;netLastChapter=0;netCache='';}
function netInit(){
 for(const n of netNodes)$('netNode'+n.id).onclick=()=>netSelect(n.id);
 $('netOpenChapter').onclick=netOpenChapter;
 netRender();
}

function uiRenderHome(){
 const m=missions[save.level-1],finished=save.completed.length===missions.length;
 $('uiHomeKicker').textContent=finished?'Campaign operations complete':'Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' / 20';
 $('uiHomeTitle').textContent=save.won?'GHOST investigation complete':finished?'Finish the GHOST investigation':m.title;
 $('uiHomeDesc').textContent=finished?'Review the evidence, remaining bonuses and detective hiring requirements.':m.desc;
 $('uiResumeMission').textContent=fStage().status==='bankrupt'?'Review bankruptcy':finished?'Open investigation':'Continue mission';
 $('uiHomeReward').textContent=finished?'$40,000 target':uxRewardText(m);
 $('uxHomeQuote').textContent=finished?'':uxRewardBreakdown(m);
 $('uiHomeCash').textContent=uiMoney(save.cash);
 $('uiHomeQuest').textContent=save.completed.length+' / 20';
 $('uiHomeExpense').textContent=fMoney(fNextBill().amount);
 $('uiHomeExpenseDate').textContent='Day '+uiNextBillDay();
 $('uiHomeDay').textContent='Day '+save.day;
 $('uiFirstGuide').hidden=save.level>2;
 $('uiHeaderDay').textContent='Day '+save.day;
 $('uiHeaderQuest').textContent=save.completed.length+'/20';
 $('osSummary').textContent='Week '+(Math.floor(save.day/7)+1)+' · Operator '+operatorAlias;
 $('uiProfileRank').textContent=$('rank').textContent;
 netRender();
}
function uiRenderAll(){
 const m=active(),r=fStage(),quote=fQuoteSummary(m.level);
 p7Refresh('mission',[save,save.finance,r.mode,r.market,revisit,uiChapter,uiBonusHint,
  m.level,save.level,save.completed.join(','),save.bonuses.join(','),JSON.stringify(save.states[m.level]||{}),
  quote?.fee,quote?.rental,quote?.p.rentalAccepted],uiRenderMission);
 p7Refresh('home',[save,save.finance,r.mode,r.market,save.cash,save.day,save.level,
  save.completed.join(','),save.won,save.rep,operatorAlias,fQuoteSummary()?.net],uiRenderHome);
 uiStudioState();fMissionContext();c7RelayRender();c8FilmSelect();obRender();egRefresh();p7Refresh('immersion',[save,save.completed.join(','),save.bonuses.join(',')],imRefresh);
 }
function uiRenderDock(){
 const dock=$('osDock');dock.replaceChildren();
 for(const id of osOpen){
  const button=osButton(osApps[id],()=>setView(id));button.classList.add('openapp');
  button.setAttribute('aria-label',osApps[id]+(save.currentView===id?' — active application':' — open application'));
  if(save.currentView===id){button.classList.add('focusapp');button.setAttribute('aria-current','page');}
  dock.append(button);
 }
}
function uiMarkNav(view){
 document.body.dataset.qeWork=(view==='game'||view==='studio')?'true':'false';
 const core=['desktop','game','tasks','studio','campaign'];
 document.querySelectorAll('[data-ui-primary]').forEach(el=>{
  const id=el.dataset.uiPrimary,selected=id===view||(id==='desktop'&&view==='tasks'&&el.dataset.uiMobile==='1');
  el.classList.toggle('active',selected);if(selected)el.setAttribute('aria-current','page');else el.removeAttribute?.('aria-current');
 });
 document.querySelectorAll('[data-ui-apps]').forEach(el=>{const selected=!core.includes(view);el.classList.toggle('active',selected);if(selected)el.setAttribute('aria-current','page');else el.removeAttribute?.('aria-current');});
}
function uiFocusView(view){
 if($('story05').open||!$('story05').hidden||$('accountDialog').open||$('uiAppsDialog').open||$('uiNoticeDialog').open)return;
 const t=$(view);if(!t)return;
 const title=t.querySelector('.osbar strong');
 if(title)title.focus({preventScroll:true});else t.focus?.({preventScroll:true});
 // Avoid automatically raising the mobile keyboard on app changes.
 if(view==='game'&&!osMobile.matches)$('command').focus({preventScroll:true});
}
function uiClampWindow(el){
 if(!el.classList.contains('osfloat')||el.classList.contains('osmax')||el.classList.contains('osleft')||el.classList.contains('osright'))return;
 const r=el.getBoundingClientRect?.();if(!r)return;
 if(r.width>innerWidth-20)el.style.width=Math.max(280,innerWidth-20)+'px';
 if(r.height>innerHeight-30)el.style.height=Math.max(150,innerHeight-30)+'px';
 el.style.left=Math.max(0,Math.min(innerWidth-Math.min(r.width,innerWidth),r.left))+'px';
 el.style.top=Math.max(0,Math.min(innerHeight-64,r.top))+'px';
}
function uiNavigate(view,options={}){
 if(!Object.prototype.hasOwnProperty.call(osApps,view))return;
 const previous=save.currentView;if(view!=='game')c8CloseComplete();if(previous==='academy'&&view!=='academy'&&acdBusy)acdStop('Practice stopped when you left the academy.');
 if(osMobile.matches){document.querySelectorAll('.osfloat').forEach(el=>uiResetWindow(el));}
 const el=$(view);if(!el)return;
 if(!el.classList.contains('osfloat'))uiDocked=view;else if(uiDocked===view)uiDocked=view==='desktop'?'game':'desktop';
 osOpen.add(view);coreView(view);
 document.querySelectorAll('.screenview').forEach(x=>x.classList.toggle('ui-underlay',!osMobile.matches&&el.classList.contains('osfloat')&&x.id===uiDocked&&x.id!==view&&!x.classList.contains('osfloat')));
 if(el.classList.contains('osfloat')){el.style.zIndex=++osZ;uiClampWindow(el);}
 uiRenderDock();uiMarkNav(view);osRefresh(view);if(view==='academy')acdOpen();c7RelayRender();obRender();imRenderArchive();
 document.querySelectorAll('.screenview').forEach(x=>{const title=x.querySelector('.osbar strong');if(title)title.setAttribute('data-window-active',x.id===view?'true':'false');});
 if(options.focus!==false)uiFocusView(view);
 if(previous!==view&&options.focus!==false&&typeof window.scrollTo==='function'&&!$('story05').open&&!osMobile.matches)window.scrollTo({top:0,behavior:'instant'});
 if(previous!==view&&osMobile.matches&&typeof window.scrollTo==='function')window.scrollTo({top:0,behavior:'instant'});
}
function uiResetWindow(el){
 for(const cl of ['osfloat','osmax','osleft','osright','ui-underlay'])el.classList.remove(cl);
 for(const key of ['left','top','width','height','zIndex'])el.style[key]='';
 const f=el.querySelector('[data-win=float]');if(f){f.textContent='Float';f.setAttribute('aria-label','Float '+osApps[el.id]);f.setAttribute('aria-pressed','false');}const m=el.querySelector('[data-win=max]');if(m){m.textContent='Maximize';m.setAttribute('aria-label','Maximize '+osApps[el.id]);m.setAttribute('aria-pressed','false');}
}
function uiWindowMode(id,mode){
 const el=$(id);if(osMobile.matches||!el)return false;
 if(mode==='dock'||(mode==='float'&&el.classList.contains('osfloat'))){uiResetWindow(el);setView(id);return true;}
 if(mode==='max'&&el.classList.contains('osmax')){uiResetWindow(el);setView(id);return true;}
 for(const name of ['osmax','osleft','osright'])el.classList.remove(name);
 el.classList.add('osfloat');
 if(mode==='max')el.classList.add('osmax');if(mode==='left')el.classList.add('osleft');if(mode==='right')el.classList.add('osright');
 const f=el.querySelector('[data-win=float]');if(f){f.textContent='Dock';f.setAttribute('aria-label','Dock '+osApps[id]);f.setAttribute('aria-pressed','true');}
 const max=el.querySelector('[data-win=max]');if(max){max.textContent=mode==='max'?'Restore':'Maximize';max.setAttribute('aria-label',max.textContent+' '+osApps[id]);max.setAttribute('aria-pressed',String(mode==='max'));}
 setView(id);return true;
}
function uiCloseWindow(id,close=true){
 const el=$(id);uiResetWindow(el);
 if(close)osOpen.delete(id);
 if(uiDocked===id)uiDocked='desktop';
 if(save.currentView===id)setView(id==='desktop'?'game':'desktop');else uiRenderDock();
}
function uiInitWindows(){
 for(const [id,label] of Object.entries(osApps)){
  if(['filemanager','securechat','academy','upgrades','contracts','feed','bank'].includes(id))$('osDesktopGrid').append(osButton(label,()=>setView(id)));
  const el=$(id),bar=document.createElement('header');bar.className='osbar';
  const title=document.createElement('strong');title.textContent=label;title.setAttribute('role','heading');title.setAttribute('aria-level','2');title.setAttribute('tabindex','-1');
  const controls=document.createElement('div');controls.className='window-actions';
  const control=(name,caption,fn)=>{const button=osButton(caption,fn);button.dataset.win=name;button.setAttribute('aria-label',caption+' '+label);return button;};
  const float=control('float','Float',()=>uiWindowMode(id,'float'));float.setAttribute('aria-pressed','false');
  const max=control('max','Maximize',()=>uiWindowMode(id,'max'));max.setAttribute('aria-pressed','false');
  controls.append(float,max,control('left','Snap left',()=>uiWindowMode(id,'left')),control('right','Snap right',()=>uiWindowMode(id,'right')),control('min','Minimize',()=>uiCloseWindow(id,false)),control('close','Close',()=>uiCloseWindow(id,true)));
  bar.append(title,controls);el.prepend(bar);let drag=null;
  title.addEventListener('pointerdown',e=>{if(!el.classList.contains('osfloat')||osMobile.matches||el.classList.contains('osmax')||el.classList.contains('osleft')||el.classList.contains('osright'))return;const r=el.getBoundingClientRect();drag=[e.clientX-r.left,e.clientY-r.top];title.setPointerCapture(e.pointerId);el.style.zIndex=++osZ;});
  title.addEventListener('pointermove',e=>{if(!drag)return;const r=el.getBoundingClientRect();el.style.left=Math.max(0,Math.min(innerWidth-Math.min(r.width,innerWidth),e.clientX-drag[0]))+'px';el.style.top=Math.max(0,Math.min(innerHeight-64,e.clientY-drag[1]))+'px';});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])title.addEventListener(ev,()=>{drag=null;uiClampWindow(el);});
  el.addEventListener('focusin',()=>{if(el.classList.contains('osfloat')&&save.currentView!==id)setView(id,{focus:false});});
  el.addEventListener('pointerdown',()=>{if(el.classList.contains('osfloat')&&save.currentView!==id)setView(id,{focus:false});});
 }
}
function uiRenderApps(query=''){
 const q=query.trim().toLowerCase(),host=$('uiAppGroups');host.replaceChildren();
 for(const [title,entries] of uiGroups){
  const filtered=entries.filter(([id,label])=>(id+' '+label+' '+title).toLowerCase().includes(q));
  if(!filtered.length)continue;
  const section=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div');heading.textContent=title;grid.className='ui-app-group';
  for(const [id,label] of filtered){const button=osButton(label,()=>{uiCloseDialog('uiAppsDialog',false);setView(id);});grid.append(button);}
  section.append(heading,grid);host.append(section);
 }
 if(!host.children.length){const p=document.createElement('p');p.textContent='No matching applications.';host.append(p);}
}
function uiOpenDialog(id){
 const dialog=$(id);if(dialog.open)return;
 uiDialogReturn=document.activeElement||null;
 dialog.showModal();
 if(id==='uiAppsDialog'){$('uiAppSearch').value='';uiRenderApps();$('uiAppSearch').focus();}
 else $('uiNoticeClose').focus();
}
function uiCloseDialog(id,restore=true){
 const dialog=$(id);if(dialog.open)dialog.close();
 if(restore&&uiDialogReturn?.isConnected!==false)uiDialogReturn?.focus?.({preventScroll:true});
 uiDialogReturn=null;
}
function uiRenderNotices(){
 $('uiNoticeCount').textContent=String(uiUnread);
 $('uiNoticeBell').setAttribute('aria-label','Activity and notifications, '+uiUnread+' unread');
 uiSetMarkup('uiNoticeList',uiNotices.length?[...uiNotices].reverse().map(n=>'<li><strong>'+escapeText(n.title)+'</strong><p>'+escapeText(n.message)+'</p><small>Virtual day '+n.day+'</small></li>').join(''):'<li>No recent notifications.</li>');
}
function uiToast(title,message,type='mission'){
 const stack=$('toastStack');if(!stack)return;
 uiNotices.push({title,message,type,day:save.day});if(uiNotices.length>30)uiNotices.shift();
 uiUnread=Math.min(99,uiUnread+1);uiRenderNotices();
 // Keep an actual settlement visible while the next operation and bonus
 // arrive in the same synchronous command. The bell retains every message.
 if(type==='settlement')for(const previous of [...stack.children])if(previous.dataset.noticeType==='settlement')previous.remove();
 const el=document.createElement('div');el.className='toast '+(type==='bonus'?'bonus':type==='settlement'?'notice-settlement':'');el.dataset.noticeType=type;
 const strong=document.createElement('strong');strong.textContent=title;const body=document.createElement('div');body.textContent=message;el.append(strong,body);stack.append(el);
 while(stack.children.length>2){const first=[...stack.children].find(x=>x.dataset.noticeType!=='settlement')||stack.firstElementChild;if(!first)break;const length=stack.children.length;first.remove();if(stack.children.length===length)break;}
 setTimeout(()=>el.remove(),6100);
}
function uiResetPresentation(){
 if(acdBusy)acdStop('Runtime reset');p9Reset();
 coachReset();
 p7ViewKeys.clear();egReset();imReset();$('c8ChapterSelect')._p7Unlocked=undefined;
 c8ResetUI();c7RelayReset();fRecoverySelected='';fRecoveryMessage='';fBankMessage='';fFinanceMessage='';rcResetAll();$('finRepayAmount').value='';netReset();
 uiChapter='active';uiDocked='desktop';uiBonusHint=null;uiNotices=[];uiUnread=0;uiRenderNotices();
}
function uiApplyPrefs(write=false){
 const ds=document.body.dataset;ds.uiScale=uiPrefs.scale;ds.uiMotion=uiPrefs.motion;ds.uiTicker=uiPrefs.ticker;ds.qeContrast=uiPrefs.contrast;ds.qeFocus=String(uiPrefs.focus);ds.qeWrap=String(uiPrefs.wrap);
 $('qeContrast').value=uiPrefs.contrast;$('qeFocusPref').checked=uiPrefs.focus;$('qeWrap').checked=uiPrefs.wrap;
 for(const id of ['qeTermFocus','qeCodeFocus'])$(id).setAttribute('aria-pressed',String(uiPrefs.focus));
 $('uiScale').value=uiPrefs.scale;$('uiMotion').value=uiPrefs.motion;$('uiTicker').value=uiPrefs.ticker;$('uiCodeTab').checked=uiPrefs.codeTab;
 const paused=uiPrefs.ticker==='paused';$('uiTickerToggle').textContent=paused?'Resume feed':'Pause feed';$('uiTickerToggle').setAttribute('aria-pressed',String(paused));
 $('storyMotion').textContent=uiPrefs.motion==='reduce'?'Use system motion setting':'Reduce motion';
 if(write){try{localStorage.setItem(UI_PREF_KEY,JSON.stringify(uiPrefs));$('uiPrefsStatus').textContent='Display preferences saved on this device.'}catch{$('uiPrefsStatus').textContent='Display preferences applied for this session.'}}
}
function uiSetMotion(value){
 uiPrefs.motion=value;uiApplyPrefs(true);c8FilmMotion();
 stopMatrix();startMatrix();
}
function uiStudioState(){
 coachRender();
 $('stStarter').hidden=!active().lang;
 $('stPy').setAttribute('aria-pressed',String(studioLang==='python'));$('stSql').setAttribute('aria-pressed',String(studioLang==='sql'));
}
function uiInsert(el,text){
 const start=typeof el.selectionStart==='number'?el.selectionStart:el.value.length,end=typeof el.selectionEnd==='number'?el.selectionEnd:start;
 if(typeof el.setRangeText==='function')el.setRangeText(text,start,end,'end');else el.value=el.value.slice(0,start)+text+el.value.slice(end);
 el.focus();if(el.id==='stCode')studioSave();if(el.id==='command'){c8Dismissed=false;c8ShowComplete();}
}
const uiCommands=['help','pwd','ls','cd','cat','grep','find','scan','connect','analyze','submit','isolate','hint','tasks','contracts','status','whoami','history','sql','python','man','clear'];
function uiCompleteCommand(){c8CompleteButton();}
function uiHistory(direction){
 historyCursor=Math.max(0,Math.min(save.commands.length,historyCursor+direction));const input=$('command');input.value=save.commands[historyCursor]||'';c8CloseComplete();input.focus();
}
function uiStoryOpen(){
 const dialog=$('story05');if(!dialog.open){uiStoryReturn=document.activeElement||null;dialog.hidden=false;dialog.showModal();document.body.dataset.p10Story='true';imSyncAudio();}
 $('storyNext').focus();
 $('storySkip').hidden=!storyQueue.length;
}
function uiStoryClose(restore=true){
 c7StoryLeave();const dialog=$('story05');if(dialog.open)dialog.close();dialog.hidden=true;document.body.dataset.p10Story='false';stopMatrix();
 if(restore){if(uiStoryReturn?.isConnected!==false&&uiStoryReturn?.getClientRects?.().length)uiStoryReturn?.focus?.();else uiFocusView(save.currentView);}
 uiStoryReturn=null;if(restore)c7RelayRender(true);obFinishIntro(restore);imSyncAudio();
}
function uiInit(){
 c8InitLibrary();c8AutocompleteInit();c8FilmInit();c7RelayInit();c7StoryInit();fInitUI();obInit();egInit();imInit();
 rcInit();
 netInit();
 uiApplyPrefs();uiMarkNav(save.currentView);
 $('uiResumeMission').onclick=uiOpenCurrent;$('uxResume').onclick=uiOpenCurrent;
 $('uiAppSearch').oninput=e=>uiRenderApps(e.target.value);
 $('uiAppsClose').onclick=()=>uiCloseDialog('uiAppsDialog');
 $('uiNoticeClose').onclick=()=>uiCloseDialog('uiNoticeDialog');
 $('uiNoticeBell').onclick=()=>{uiUnread=0;uiRenderNotices();uiOpenDialog('uiNoticeDialog');};
 $('uiNoticeClear').onclick=()=>{uiNotices=[];uiUnread=0;uiRenderNotices();};
 for(const id of ['uiAppsDialog','uiNoticeDialog'])$(id).addEventListener('cancel',e=>{e.preventDefault();uiCloseDialog(id);});
 document.querySelectorAll('[data-ui-apps]').forEach(b=>b.onclick=()=>uiOpenDialog('uiAppsDialog'));
 $('uiChapterSelect').onchange=e=>{uiChapter=e.target.value;uiRenderMission();};
 $('uiCurrentMission').onclick=uiOpenCurrent;
 $('uiContextGo').onclick=()=>setView('tasks');
 $('uiTerminalTasks').onclick=()=>setView('tasks');
 $('uiTerminalHint').onclick=()=>{hint();uiRenderMission();};
 $('uiTermComplete').onclick=uiCompleteCommand;$('uiTermPrev').onclick=()=>uiHistory(-1);$('uiTermNext').onclick=()=>uiHistory(1);
 document.querySelectorAll('[data-ui-insert]').forEach(b=>b.onclick=()=>uiInsert($('command'),b.dataset.uiInsert));
 document.querySelectorAll('[data-ui-code]').forEach(b=>b.onclick=()=>uiInsert($('stCode'),b.dataset.uiCode==='indent'?'    ':b.dataset.uiCode));
 $('qeContrast').onchange=e=>{uiPrefs.contrast=e.target.value==='high'?'high':'standard';uiApplyPrefs(true);};
 $('qeFocusPref').onchange=e=>{uiPrefs.focus=!!e.target.checked;uiApplyPrefs(true);};
 $('qeWrap').onchange=e=>{uiPrefs.wrap=!!e.target.checked;uiApplyPrefs(true);};
 for(const id of ['qeTermFocus','qeCodeFocus'])$(id).onclick=()=>{uiPrefs.focus=!uiPrefs.focus;uiApplyPrefs(true);};
 $('qeFollow').onclick=()=>{qeFollowOutput=!qeFollowOutput;$('qeFollow').setAttribute('aria-pressed',String(qeFollowOutput));if(qeFollowOutput)$('terminal').scrollTop=$('terminal').scrollHeight;};
 $('qeLatest').onclick=()=>{$('terminal').scrollTop=$('terminal').scrollHeight;};
 $('qeClearDraft').onclick=()=>{$('command').value='';c8CloseComplete();historyCursor=save.commands.length;$('command').focus();};
 $('uiScale').onchange=e=>{uiPrefs.scale=e.target.value;uiApplyPrefs(true);};
 $('uiMotion').onchange=e=>uiSetMotion(e.target.value);
 $('uiTicker').onchange=e=>{uiPrefs.ticker=e.target.value;uiApplyPrefs(true);};
 $('uiCodeTab').onchange=e=>{uiPrefs.codeTab=e.target.checked;uiApplyPrefs(true);};
 $('uiTickerToggle').onclick=()=>{uiPrefs.ticker=uiPrefs.ticker==='paused'?'live':'paused';uiApplyPrefs(true);};
 $('storyMotion').onclick=()=>uiSetMotion(uiPrefs.motion==='reduce'?'system':'reduce');
 $('storySkip').onclick=()=>{for(const n of storyQueue)if(!save.seen.includes(n))save.seen.push(n);storyQueue=[];persist();uiStoryClose();};
 $('story05').addEventListener('cancel',e=>{e.preventDefault();$('storyNext').onclick();});
 $('uiResetDisplay').onclick=()=>{uiPrefs={...uiDefaults};uiApplyPrefs(true);};
 // Keyboard users always have a route out of the editor. Escape toggles off Tab indentation for this device.
 $('stCode').addEventListener('keydown',e=>{if(e.key==='Escape'&&uiPrefs.codeTab){uiPrefs.codeTab=false;uiApplyPrefs(true);$('stStatus').textContent='Tab now moves focus. Use the Indent button or Ctrl+].';}});
 window.addEventListener('resize',()=>{if(!osMobile.matches)document.querySelectorAll('.osfloat').forEach(uiClampWindow);});
 uiRenderNotices();
}

const osApps={desktop:'Mission Control',game:'Terminal',tasks:'Missions',contracts:'Contracts',upgrades:'Marketplace',studio:'Code Studio',campaign:'Investigation & Finance',bank:'NULL//BANK',academy:'Academy',dictionary:'Reference',intel:'Intel',feed:'Signals',profile:'Profile',filemanager:'Files',mailbox:'Mailbox',securechat:'Secure Chat',ossettings:'Settings'};
const osOpen=new Set(['desktop','game']);let osZ=110,osFolder='/home/rookie',osSelected='';const osMobile=matchMedia('(max-width:850px), (pointer:coarse) and (max-width:1100px)');let osPrefs={theme:'matrix',wall:'default'};osPrefs=cleanPrefs(safeRead(GUEST_KEYS.prefs)||(fCopyLegacy?safeRead(LEGACY_KEYS.prefs):null));
function osApply(){document.body.dataset.osTheme=osPrefs.theme;document.body.dataset.osWall=osPrefs.wall;$('osTheme').value=osPrefs.theme;$('osWall').value=osPrefs.wall;try{if(accountHydrating)return;if(accountSlot){window.NullAccountCheckpoint?.();return;}localStorage.setItem(GUEST_KEYS.prefs,JSON.stringify(osPrefs))}catch(e){}}
function osButton(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
function osDockRender(){uiRenderDock()}
const coreView=setView;setView=uiNavigate;
function osRefresh(view){if(view==='desktop'){uiRenderHome();fMissionContext();}if(view==='campaign')p7RefreshFinance();if(view==='bank')fRenderBank();if(view==='mailbox'){const host=$('osMail');host.replaceChildren();for(const m of missions.filter(x=>x.level<=save.level)){const card=document.createElement('article');card.className='upgrade';const h=document.createElement('h3');h.textContent='Case '+m.level+' — '+(m.title||m.name)+(save.completed.includes(m.level)?' [Completed]':' [Active]');const p=document.createElement('p');p.textContent=m.desc;card.append(h,p,osButton('Open task board',()=>setView('tasks')));host.append(card)}}if(view==='filemanager')osFilesRender()}
function osFilesRender(){const host=$('osFiles');host.replaceChildren();$('osPath').textContent=osFolder;const prefix=osFolder==='/'?'/':osFolder+'/';const q=$('osSearch').value.toLowerCase();const entries=new Map();for(const path of Object.keys(files)){if(!path.startsWith(prefix))continue;const rest=path.slice(prefix.length),name=rest.split('/')[0];if(!name||(! $('osHidden').checked&&name.startsWith('.'))||!name.toLowerCase().includes(q))continue;entries.set(name,rest.includes('/'))}for(const [name,dir] of [...entries].sort((a,b)=>Number(b[1])-Number(a[1])||a[0].localeCompare(b[0]))){host.append(osButton((dir?'[DIR] ':'[FILE] ')+name,()=>{const path=prefix+name;if(dir){osFolder=path;osFilesRender()}else{osSelected=path;$('osFileName').textContent=path;$('osPreview').textContent=files[path];$('osRead').disabled=false}}))}if(!entries.size)host.textContent='No matching entries.'}
$('osUp').onclick=()=>{osFolder=normalizePath(osFolder+'/..');osFilesRender()};$('osSearch').oninput=osFilesRender;$('osHidden').onchange=osFilesRender;$('osRead').onclick=()=>{if(osSelected){if(osSelected.startsWith('/code/python/')&&Object.hasOwn(c8Library.scripts,osSelected.split('/').at(-1))){c8Open(osSelected.split('/').at(-1));return}setView('game');$('command').value='cat '+osSelected;executeCommand()}};
uiInitWindows();

function osChat(who,msg){const p=document.createElement('p');p.textContent=who+' // '+msg;$('osChatLog').append(p)}osChat('RELAY','Secure training channel online. What do you need?');for(const [q,reply] of [['Current operation',()=>active().desc],['How do I proceed?',()=> 'Review your task board and use the terminal hint command.'],['Financial status',()=> 'Available funds: $'+save.cash.toLocaleString()+'. Next weekly bill: '+fMoney(fNextBill().amount)+'.'],['Programming help',()=> 'Open the Academy or Developer Studio for practice.']])$('osChatChoices').append(osButton(q,()=>{osChat('YOU',q);osChat('RELAY',reply())}));$('osTheme').onchange=()=>{osPrefs.theme=$('osTheme').value;osApply()};$('osWall').onchange=()=>{osPrefs.wall=$('osWall').value;osApply()};$('osResetLayout').onclick=()=>{document.querySelectorAll('.screenview').forEach(uiResetWindow);setView('desktop')};osMobile.addEventListener('change',()=>{if(osMobile.matches)document.querySelectorAll('.screenview').forEach(uiResetWindow);setView(save.currentView)});osApply();uiInit();
// Only data, never credentials or tokens, crosses this bridge.
function cleanPrefs(raw){return {theme:['matrix','amber','ice'].includes(raw?.theme)?raw.theme:'matrix',wall:['default','grid','plain'].includes(raw?.wall)?raw.wall:'default'}}
function cleanStudio(raw){const result={python:typeof raw?.python==='string'?raw.python:studioDefaults.python,sql:typeof raw?.sql==='string'?raw.sql:studioDefaults.sql};const scripts=c8CleanEdits(raw?.scripts);if(Object.keys(scripts).length)result.scripts=scripts;return result;}
function p8CleanBundle(raw,live=false){if(!record(raw)||raw.schema!==1||!record(raw.campaign)||!record(raw.studio)||!record(raw.prefs))throw Error('Unsupported or damaged checkpoint. No save has been replaced.');return {schema:1,campaign:cleanCampaign(raw.campaign,live),studio:cleanStudio(raw.studio),prefs:cleanPrefs(raw.prefs)};}
 function cleanBundle(raw){return p8CleanBundle(raw,false);}
 function p8PackBundle(raw){return p8BundleJSON(cleanBundle(raw),false);}
 function p8CurrentPayload(){return p8BundleJSON(p8CleanBundle(snapshot(),true),true);}
const snapshot=()=>({schema:1,campaign:save,studio:{...studioFiles,[studioLang]:$('stCode').value},prefs:osPrefs});
const guestStored=()=>({campaign:safeRead(GUEST_KEYS.campaign),studio:safeRead(GUEST_KEYS.studio),prefs:safeRead(GUEST_KEYS.prefs)});
const guestSnapshot=()=>{if(!accountSlot)return snapshot();const latest=guestStored(), prior=parkedGuestKeys||{}, parked=parkedGuest||freshSnapshot();return {schema:1,campaign:record(latest.campaign)&&JSON.stringify(latest.campaign)!==JSON.stringify(prior.campaign)?cleanCampaign(latest.campaign):parked.campaign,studio:record(latest.studio)&&JSON.stringify(latest.studio)!==JSON.stringify(prior.studio)?cleanStudio(latest.studio):parked.studio,prefs:record(latest.prefs)&&JSON.stringify(latest.prefs)!==JSON.stringify(prior.prefs)?cleanPrefs(latest.prefs):parked.prefs}};
const freshSnapshot=()=>({schema:1,campaign:cleanCampaign(null),studio:{...studioDefaults},prefs:cleanPrefs(null)});
function switchSlot(uid,raw,alias){
 const next=cleanBundle(raw);if(uid&&!accountSlot){parkedGuest=cleanBundle(snapshot());parkedGuestKeys=guestStored();}accountHydrating=true;
 try{
  studioStop('Runtime reset for operator change');uiStoryClose(false);storyQueue=[];uiResetPresentation();
  accountSlot=uid;acdSyncOwner();operatorAlias=alias||'rookie_01';$('operatorAlias').textContent=operatorAlias;
  save=next.campaign;studioFiles=next.studio;osPrefs=next.prefs;revisit=0;cwd='/home/rookie';connectedHost='';historyCursor=save.commands.length;
  studioLang='python';studioHint=0;$('stCode').value=studioFiles.python;$('stFile').textContent='analysis.py';$('stOut').textContent='';studioHighlight();osApply();
  p7ClearTerminal(true);$('command').value='';$('toastStack').replaceChildren();
  $('osChatLog').replaceChildren();osChat('RELAY','Secure training channel online. What do you need?');
  osFolder='/home/rookie';osSelected='';$('osSearch').value='';$('osPreview').textContent='';$('osFileName').textContent='Select a file';$('osRead').disabled=true;
  document.querySelectorAll('.screenview').forEach(uiResetWindow);
  osOpen.clear();osOpen.add('desktop');osOpen.add('game');printWelcome();render();setView(osApps[save.currentView]?save.currentView:'desktop');
  obPrepareIntro();if(!save.seen.includes(0)){storyQueue=[1];showStory(0)}else if(!save.seen.includes(Math.ceil(save.level/4)))showStory(Math.ceil(save.level/4));
 }finally{accountHydrating=false;}
 $('saveState').textContent=accountSlot?'account checkpoint':'saved locally';if(!accountSlot){parkedGuest=null;parkedGuestKeys=null;persist();studioSave();osApply();}
}
function resumeGuestStory(){if(accountSlot)return;obPrepareIntro();if(!save.seen.includes(0)){storyQueue=[1];showStory(0)}else if(!save.seen.includes(Math.ceil(save.level/4)))showStory(Math.ceil(save.level/4));persist()}
window.NullGameAccount=Object.freeze({resumeGuestStory,snapshot,guestSnapshot,freshSnapshot,cleanBundle,packBundle:p8PackBundle,currentPayload:p8CurrentPayload,switchSlot,slot:()=>accountSlot,saveStatus:text=>{$('saveState').textContent=text}});

p9Setup();p10Setup();printWelcome();render();if(fCopyLegacy&&!accountHydrating)studioSave();if(!restoringAccount)resumeGuestStory();setView(osApps[save.currentView]?save.currentView:'desktop');accountHydrating=false;$('bootWarning').hidden=true;
})();
