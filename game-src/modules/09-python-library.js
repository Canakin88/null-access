const c8Library=/* @DATA:python-library.json@ */;
const c8WorkerSource=/* @WORKER:c8WorkerSource.js@ */;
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

