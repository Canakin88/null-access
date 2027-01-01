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

