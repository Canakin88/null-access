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

