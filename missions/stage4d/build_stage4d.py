"""Produce NULL//ACCESS 0.7D from the exact tested Stage 4C build. No production files are edited."""
from pathlib import Path
import hashlib,base64,json,sys
here=Path(__file__).resolve().parent
root=here.parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7C.html'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7D.html'
raw=src.read_bytes()
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()=='a12730ca215f46f106e8d93850589a05d516015b'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
def line(a,b):
 rows=[x for x in s.splitlines() if x.startswith(a)]
 assert len(rows)==1,(a,len(rows))
 rep(rows[0],b)
def between(a,b,replacement):
 global s
 x=s.index(a);y=s.index(b,x)
 s=s[:x]+replacement+s[y:]
s=s.replace('Build 0.7C Development','Build 0.7D Development').replace('terminal v0.7C DEV','terminal v0.7D DEV')
# Single self-contained image atlas. Keep source Base64 text in the development directory for reproducibility.
atlas=(here/'relay-story-atlas.webp.b64').read_text().strip()
assert len(base64.b64decode(atlas,validate=True))>1000
css=(here/'relay.css').read_text().replace('@ATLAS_DATA@','data:image/webp;base64,'+atlas)
rep('</style></head>','</style><style id="stage4d-relay-style">\n'+css+'\n</style></head>')
rep('<dialog id="story05" class="story05"',(here/'relay.html').read_text()+'\n<dialog id="story05" class="story05"')
rep('<p id="storyText"></p><div class="ui-row story-actions">','<p id="storyText"></p>'+(here/'story-controls.html').read_text()+'<div class="ui-row story-actions">')
rep('<div class="settings-section"><h3>Campaign data</h3>',(here/'relay-settings.html').read_text()+'<div class="settings-section"><h3>Campaign data</h3>')
rep('Choose difficulty before the first financial activity; older saves migrate to Standard.','Campaign difficulty sets expenses and coding validation. Choose before the first financial activity; guidance can still change in Settings.')
# Q2: meaningful filter rather than already knowing the answer.
rep("desc:'Search a simulated log file and identify the suspicious account.',pay:180","desc:'Read the access log, filter failed entries, then submit the account with repeated failures.',brief:'First read /var/log/access.log. Then run grep failed /var/log/access.log to show failed login rows. Compare the usernames and submit only the one that appears repeatedly.',pay:180")
rep("label:'Find the suspicious login',test:s=>s.foundSuspicious","label:'Filter repeated failed logins: grep failed /var/log/access.log',test:s=>s.foundSuspicious")
rep("label:'Submit the account: ghost_admin',test:s=>s.answerLog","label:'Submit the repeated account name: submit ACCOUNT',test:s=>s.answerLog")
rep("if(full.endsWith('access.log')&&word.toLowerCase()==='ghost_admin'&&s.readLog)s.foundSuspicious=true;","if(full==='/var/log/access.log'){if(s.readLog&&c7RepeatedFailures(matches)){s.foundSuspicious=true;if(m.level===2)line('Objective verified: repeated failed login entries isolated. Compare the account names and submit the repeated username.','info');}else if(m.level===2){line(s.readLog?'This filter must isolate two or more failed entries for the same account. Try grep failed /var/log/access.log.':'Read /var/log/access.log with cat before filtering.','warn');}}")
rep("if(arg==='ghost_admin'&&s.readLog&&s.foundSuspicious)","if(arg.toLowerCase()==='ghost_admin'&&s.readLog&&s.foundSuspicious)")
rep("'2:answer':'Submit the suspicious account you identify'","'2:grep':'Filter repeated failures with grep failed /var/log/access.log','2:answer':'Submit the username repeated in the failed entries (submit ACCOUNT)'")
rep("['Read the access log in /var/log.','Use grep failed /var/log/access.log to filter failed events.','Compare account names in repeated failures and submit the suspicious account.']","['Run cat /var/log/access.log to read the log.','Run grep failed /var/log/access.log to isolate failed rows. This completes step two if the rows show repeated failures.','Compare the login= fields. Type submit followed by the repeated username, not the entire row.']")
# Add difficulty + device-level voice and cinematic code before boot.
rep('// NULL//OS Stage 4A. Presentation-only state;', (here/'difficulty.js').read_text()+'\n'+(here/'relay.js').read_text()+'\n'+(here/'cinematic.js').read_text()+'\n// NULL//OS Stage 4A. Presentation-only state;')
# Extend the recovery worker protocol while retaining campaign practice worker source verbatim.
line('const rcWorkerSource=','const rcWorkerSource='+json.dumps((here/'challenge-worker.js').read_text(),ensure_ascii=False)+';')
line('function rcInput(id)',"function rcInput(id,mode=c7Mode()){const c=rcCases[id];return {lang:c.lang,table:c.table||null,columns:c.columns||null,datasets:c7RecoveryDatasets(id,mode).map(d=>c.lang==='python'?{csv:d.csv}:{rows:d.rows})};}")
line('function rcValidate(id', "function rcValidate(id,results,mode=c7Mode()){const c=rcCases[id],ds=c?c7RecoveryDatasets(id,mode):[];return !!c&&Array.isArray(results)&&results.length===ds.length&&ds.every((d,i)=>typeof results[i]===typeof d.expected&&results[i]===d.expected);}")
rep("const id=rcId,code=$('rcCode').value,owner=save,finance=save.finance,serial=++rcSerial;","const id=rcId,code=$('rcCode').value,owner=save,finance=save.finance,serial=++rcSerial,mode=c7Mode();")
rep("rcStatus('Loading runtime / validating two isolated datasets…','busy')","rcStatus('Loading runtime / validating '+c7DatasetCount(mode)+' isolated datasets…','busy')")
rep("const c=rcCases[id],results=data.results;\n   const passed=rcValidate(id,results);","const ds=c7RecoveryDatasets(id,mode),results=data.results;\n   const passed=rcValidate(id,results,mode);")
rep("+c.datasets.map((d,i)=>'Dataset '+(i+1)","+ds.map((d,i)=>'Dataset '+(i+1)")
rep("rcStatus('Both datasets passed. Review the settlement forecast.','pass')","rcStatus('All '+c7DatasetCount(mode)+' datasets passed. Review the settlement forecast.','pass')")
rep("rcWorker.postMessage({...rcInput(id),code})","rcWorker.postMessage({...rcInput(id,mode),code})")
rep("A current two-dataset pass is required.","A current pass on all required datasets is needed.")
rep("Run a current two-dataset coding validation first.","Run a current coding validation on all required datasets first.")
rep("Ready. Run on both datasets to validate.","Ready. Run on all required datasets to validate.")
rep("A second dataset is withheld until validation. Your solution must generalize.","Additional validation datasets are withheld. Your solution must generalize.")
rep("One-off coding contracts for overdue obligations or final funding shortfall. Open a temporary workspace; pass two fictional datasets and confirm settlement. No real targets.","One-off coding contracts for overdue obligations or final funding shortfall. Pass all required fictional datasets and confirm settlement. No real targets.")
rep("$('rcLabel').textContent=id+' · '+c.lang.toUpperCase()+' · '+c.level;", "$('rcLabel').textContent=id+' · '+c.lang.toUpperCase()+' · '+c.level+' · '+c7DatasetCount()+' datasets';")
rep("$('rcCode').readOnly=rcBusy;\n}","$('rcCode').readOnly=rcBusy;c7RelayRender();\n}")
rep("rcStop('Ready');rcId='';$('rcWorkspace').hidden=true;$('rcPractice').hidden=false;","rcStop('Ready');rcId='';$('rcWorkspace').hidden=true;$('rcPractice').hidden=false;c7RelayRender();")
# Main campaign SQL and Expert Python: independent validation on 3 datasets in Expert mode.
rep('function c4CoreSqlInput(mission,code){','function c4CoreSqlInput(mission,code,mode=c7Mode()){')
rep("{rows:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]}\n ]};","{rows:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]},...(mode==='expert'?[{rows:c7ExpertSQLRows}]:[])\n ]};")
rep("function c4CoreReport(mission,data){\n const expected=c4CoreSql[mission].expected,results=data?.results;","function c4CoreReport(mission,data,mode=c7Mode()){\n const expected=mode==='expert'?[...c4CoreSql[mission].expected,c7ExpertSQLExpected[mission]]:c4CoreSql[mission].expected,results=data?.results;")
old=next(x for x in s.splitlines() if x.startswith("let studioMission=0,studioRunLang="))
new=old.replace("c4CoreSqlInput(studioMission,studioFiles[studioRunLang]):null;try","c4CoreSqlInput(studioMission,studioFiles[studioRunLang]):null;const expertPy=studioRunLang==='python'&&active().lang==='python'&&c7Mode()==='expert'?c7ExpertPyInput(studioMission,studioFiles[studioRunLang]):null;try")
new=new.replace("coreSql?rcWorkerSource:workerSource","(coreSql||expertPy)?rcWorkerSource:workerSource")
new=new.replace("const data=coreSql?c4CoreReport(studioMission,e.data):e.data;","const data=coreSql?c4CoreReport(studioMission,e.data,coreSql.datasets.length===3?'expert':'standard'):expertPy?c7ExpertPyReport(studioMission,e.data):e.data;")
new=new.replace("coreSql&&!data.verified?'Validation failed — check both datasets.'","(coreSql||expertPy)&&!data.verified?'Validation failed — check all required datasets.'")
new=new.replace("postMessage(coreSql||{lang:studioLang","postMessage(coreSql||expertPy||{lang:studioLang")
assert new!=old and 'expertPy?c7ExpertPyReport' in new
rep(old,new)
rep('a second dataset checks generalization.','additional datasets check generalization.')
# Story opening uses 4 scenes; existing chapter queue, seen and Matrix cinematics are retained.
old=next(x for x in s.splitlines() if x.startswith('let storyQueue=[];function showStory('))
rep(old,old.replace("const [title,body]=stories[n];","if(n===0){c7StoryBegin();persist();return;}c7StoryLeave();c7CancelVoice('relay');const [title,body]=stories[n];"))
rep("$('storyNext').onclick=()=>{if(storyQueue.length)","$('storyNext').onclick=()=>{if(c7StoryNext())return;if(storyQueue.length)")
rep("function uiStoryClose(restore=true){\n const dialog","function uiStoryClose(restore=true){\n c7StoryLeave();const dialog")
rep("uiStoryReturn=null;\n}\nfunction uiInit()","uiStoryReturn=null;if(restore)c7RelayRender(true);\n}\nfunction uiInit()")
rep("function uiInit(){\n fInitUI();","function uiInit(){\n c7RelayInit();c7StoryInit();fInitUI();")
rep("function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();}","function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();c7RelayRender();}")
rep("uiRenderDock();uiMarkNav(view);osRefresh(view);","uiRenderDock();uiMarkNav(view);osRefresh(view);c7RelayRender();")
rep("function uiResetPresentation(){\n fRecoverySelected","function uiResetPresentation(){\n c7RelayReset();fRecoverySelected")
# Keep the Relay chip/voice current if dimensions change; existing OS navigation handles resize.
dst.write_text(s)
print(f'Generated {dst.name} ({dst.stat().st_size:,} bytes)')
