const acdCurriculum=/* @DATA:academy.json@ */;
const acdWorkerSource=/* @WORKER:acdWorkerSource.js@ */;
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


