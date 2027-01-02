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
