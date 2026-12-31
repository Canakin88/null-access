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
  const url=URL.createObjectURL(new Blob([coreSql?rcWorkerSource:missionPy?coachPythonWorkerSource:workerSource],{type:'text/javascript'}));
  let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
  studioWorker=worker;
  const current=()=>serial===studioRunSerial&&worker===studioWorker&&owner===save;
  worker.onmessage=e=>{
   if(!current())return;
   if(active().level!==mission||studioLang!==lang){studioStop('Operation or language changed. Run again for the current mission.');return;}
   const data=validation?coachReport(mission,lang,e.data,count):e.data;
   const accepted=!!validation&&data.verified&&fActive()&&active().lang===lang;
   studioStop(validation?(accepted?'Mission result accepted — all datasets passed':'Validation failed — review dataset checks below or in the coding guide.'):(data.ok?'Execution complete (practice)':'Execution error'));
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
