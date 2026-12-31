const coachPythonWorkerSource=/* @WORKER:coachPythonWorkerSource.js@ */;
const coachSqlWorkerSource=/* @WORKER:coachSqlWorkerSource.js@ */;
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

