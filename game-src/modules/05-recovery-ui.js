const rcWorkerSource=/* @WORKER:rcWorkerSource.js@ */;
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
