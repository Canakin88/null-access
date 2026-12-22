// Presentation and isolated result challenges. Recovery rewards are never granted without a valid proof.
const fChallenges={
 E1:{data:'08:01 | relay-1 | VERIFIED | RED\n08:02 | relay-2 | CORRUPT | BLUE\n08:03 | relay-3 | VERIFIED | AMBER',task:'Identify the marker on the corrupted log entry.',hint:'Filter rows containing CORRUPT; read the marker column.',proof:()=>['RED','BLUE','AMBER'][1]},
 E2:{data:'id,status,amount\n1,open,140\n2,closed,900\n3,open,260\n4,closed,120',task:'Find the SUM of amounts for open incidents (SQL result).',hint:'SELECT SUM(amount) FROM incidents WHERE status = \'open\';',proof:()=>[140,260].reduce((a,b)=>a+b,0)},
 E3:{data:'samples = [2, 0, 5, 0, 3, 0]',task:'Return the number of zero samples (Python result).',hint:'Use a loop or samples.count(0).',proof:()=>[2,0,5,0,3,0].filter(x=>x===0).length},
 P1:{data:'archive-a | OK | 31\narchive-b | BAD | 74\narchive-c | OK | 83',task:'Find the identifier of the invalid archive.',hint:'Inspect the row whose status is BAD.',proof:()=>'archive-b'},
 P2:{data:'id,region,flagged,amount\n1,north,yes,1250\n2,south,no,300\n3,north,yes,875\n4,west,yes,450',task:'Find the sum of all flagged amounts (SQL result).',hint:'Filter WHERE flagged = \'yes\', then SUM(amount).',proof:()=>[1250,875,450].reduce((a,b)=>a+b,0)},
 P3:{data:'records = ["ok", "fail", "ok", "fail", "fail", "ok", "fail"]',task:'Calculate the count of failed records (Python result).',hint:'Count only entries that equal "fail".',proof:()=>['ok','fail','ok','fail','fail','ok','fail'].filter(x=>x==='fail').length}
};
let fRecoverySelected='',fRecoveryMessage='',fBankMessage='',fFinanceMessage='';
function fRecovery(id,proof,confirmed=false){
 if(!Object.hasOwn(fChallenges,id)||D.contractEligibility(save.finance,id))return {ok:false,error:'Contract unavailable or previously completed.'};
 if(String(proof).trim().toLowerCase()!==String(fChallenges[id].proof()).toLowerCase())return {ok:false,error:'Proof rejected. Recheck the dataset; no money or time was used.'};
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
 $('finRecoveryList').querySelectorAll('[data-fin-recovery]').forEach(x=>x.onclick=()=>{fRecoverySelected=x.dataset.finRecovery;fRecoveryMessage='';$('finProof').value='';fRenderRecovery()});
 const id=fRecoverySelected,c=D.CONTRACTS[id],challenge=fChallenges[id];$('finRecoveryTask').hidden=!c;
 if(c){const preview=D.previewContract(st,id);$('finRecoveryTitle').textContent=id+' · '+c.name;$('finRecoveryData').textContent=challenge.data;$('finRecoveryPrompt').textContent=challenge.task;$('finRecoveryForecast').textContent=preview.ok?'Gross '+fMoney(FC(c.gross))+' · fee '+fMoney(FC(c.cost))+' · '+c.days+' days. Projected closing cash '+fMoney(preview.cash)+'; overdue '+fMoney(preview.arrears)+'. '+(preview.bankrupt?'Warning: forecast bankruptcy.':''):'Unavailable.'}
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
 fRenderRecovery();fRenderBank();
}
function fMissionContext(){
 const m=active(),q=fQuoteSummary(m.level),bill=fNextBill();
 $('uiContextNextBill').textContent='Day '+bill.day+' · '+fMoney(bill.amount);
 $('uiContextReward').textContent=q?fMoney(q.net)+' net':fMoney(FC(m.pay))+' gross';
 $('uiHomeExpense').textContent=fMoney(bill.amount);$('uiHomeExpenseDate').textContent='Day '+bill.day;
 $('finContext').textContent=q?'Gross '+fMoney(FC(m.pay))+' · fee '+fMoney(q.fee)+' · rental '+fMoney(q.rental)+' · net '+fMoney(q.net):'Completed mission · no repeated core reward.';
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
 $('finProofHint').onclick=()=>{if(fChallenges[fRecoverySelected]){$('finProofMessage').textContent=fChallenges[fRecoverySelected].hint}};
 $('finProofSubmit').onclick=()=>{
  const id=fRecoverySelected,proof=$('finProof').value;
  if(!id)return;const q=D.previewContract(save.finance,id);
  if(String(proof).trim().toLowerCase()!==String(fChallenges[id].proof()).toLowerCase()){fRecoveryMessage='Proof rejected; no virtual time or money spent.';$('finProofMessage').textContent=fRecoveryMessage;return}
  if(!q.ok){fRecoveryMessage=q.error;$('finProofMessage').textContent=fRecoveryMessage;return}
  if(!confirm('Submit verified proof? '+D.CONTRACTS[id].days+' virtual days. Forecast cash '+fMoney(q.cash)+'; overdue '+fMoney(q.arrears)+(q.bankrupt?'. Warning: bankruptcy forecast.':'')+'.'))return;
  const result=fRecovery(id,proof,true);fRecoveryMessage=result.ok?(result.completed?'Contract settled.':'Interrupted before settlement.'):result.error;$('finProof').value='';fRenderRecovery();
 };
 $('finAmount').oninput=fRenderBank;$('finTerm').onchange=fRenderBank;$('finRepayAmount').oninput=fRenderBank;
 $('finBorrow').onclick=()=>{const n=Number($('finAmount').value),t=Number($('finTerm').value),q=B.quote(fCash(),n,t);if(!q.ok||!confirm('Borrow '+fMoney(q.principal)+' for '+t+' weeks at '+(q.bps/100).toFixed(2)+'% per week? Scheduled interest '+fMoney(q.totalInterest)+'.'))return;const x=fBorrow(n,t);fBankMessage=x.ok?'Loan disbursed.':x.error;fRenderBank()};
 $('finRepay').onclick=()=>{const n=FC(Number($('finRepayAmount').value));if(!confirm('Apply early principal repayment of '+fMoney(n)+' plus accrued interest?'))return;const q=fRepay(n);fBankMessage=q.ok?'Payment accepted.':q.error;fRenderBank()};
 $('finPayoff').onclick=()=>{if(!fCash().loan||!confirm('Pay off loan for '+fMoney(B.debt(fCash()))+'?'))return;const q=fRepay(fCash().loan.principal);fBankMessage=q.ok?'Loan paid in full.':q.error;fRenderBank()};
 $('finRestructure').onclick=()=>{if(!confirm('Use your one-time restructuring? No debt is forgiven. Credit score decreases by 15.'))return;const q=fRestructure();fBankMessage=q.ok?'Remaining principal rescheduled.':q.error;fRenderBank()};
}
