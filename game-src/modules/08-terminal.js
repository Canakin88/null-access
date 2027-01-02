const files={'/home/rookie/welcome.txt':'WELCOME, OPERATOR.\nYour first job is simple: learn the terminal.\nRemember: inspect first, act second.','/home/rookie/.note':'BONUS CLUE: the first token is TRAINING-ONLY.','/var/log/access.log':'08:01 login=analyst result=success\n08:02 login=ghost_admin result=failed\n08:03 login=ghost_admin result=failed\n08:04 login=service_bot result=success','/var/archives/old-note.txt':'ARCHIVE MARKER: BLUE-CIRCUIT. This is a fictional training artifact.','/etc/banner.txt':'TRAINING NODE // SIMULATED\nSystem owner: cyber-range\nNode ID: TRN-01','/opt/backup/forgotten.cfg':'backup_mode=training\nmarker=BACKUP-EMBER','/home/rookie/app.conf':'service=demo-api\nkey_label=ORBIT-7\nsecret_value=[REDACTED TRAINING VALUE]\nmode=simulation','/tmp/debug.txt':'DEBUG MARKER: TRACE-LANTERN\nNo real secrets are present in this sandbox.','/home/rookie/incident.txt':'INCIDENT IR-204\nAffected mock host: node-04\nRecommended action: isolate the host, then document the response.','/reports/audit-template.txt':'AUDIT TEMPLATE\n1. Incident: IR-204\n2. Action: isolate node-04\n3. Status: training simulation closed.','/data/users.csv':'id,username,role,status\n1,analyst,analyst,active\n2,ghost_admin,admin,locked\n3,service_bot,service,active\n4,analyst2,analyst,active','/data/transactions.csv':'id,amount,region,flagged\nT-100,240,north,no\nT-101,2400,north,yes\nT-102,1800,south,yes\nT-103,95,west,no','/data/events.csv':'08:01 analyst success\n08:02 ghost_admin failed\n08:03 ghost_admin failed\n08:04 ghost_admin failed\n08:05 service_bot success'};
extra.forEach(([name,pay,answer,clue,lang],i)=>{let n=i+11;files['/home/rookie/case'+n+'.txt']=name+'\n'+clue+'\n'+(lang?'Use Developer Studio for the analytical result.':'Evidence marker: '+answer);files['/home/rookie/bonus'+n+'.txt']='Supplementary evidence for '+name;});
save.completed ||= []; save.bonuses ||= []; save.upgrades ||= []; save.states ||= {}; save.history ||= []; save.contractsPaid ||= []; save.commands ||= [];
let cwd='/home/rookie',connectedHost='';
const normalizePath=path=>{const parts=[];for(const bit of path.split('/')){if(!bit||bit==='.')continue;if(bit==='..')parts.pop();else parts.push(bit)}return '/'+parts.join('/')};
const resolvePath=path=>normalizePath(path.startsWith('/')?path:cwd+'/'+path);
// A small quoted-token parser for simulated file commands, not a real shell.
// No shell execution, regex evaluation, network access, or file-system access.
function simTokens(text){
 const tokens=[];let token='',quote='',started=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quote){if(ch===quote){quote='';}else if(ch==='\\'&&quote==='"'&&(text[i+1]==='"'||text[i+1]==='\\')){token+=text[++i];}else token+=ch;continue;}
  if(ch==="'"||ch==='"'){quote=ch;started=true;continue;}
  if(/\s/.test(ch)){if(started){tokens.push(token);token='';started=false;}continue;}
  if(ch==='\\'&&i+1<text.length)token+=text[++i];else token+=ch;started=true;
 }
 if(quote)throw Error('Unclosed quote. Use matching single or double quotes.');
 if(started)tokens.push(token);
 return tokens;
}
function simGrepArgs(args){
 const rest=[];let numbered=false,whole=false,options=true;
 for(const item of args){
  if(options&&item==='--'){options=false;continue;}
  if(options&&item.startsWith('-')&&item!=='-'){
   if(item==='--line-number')numbered=true;
   else if(item==='--word-regexp')whole=true;
   else if(item==='--ignore-case'||item==='--fixed-strings'){}
   else if(/^-[inFw]+$/.test(item)){if(item.includes('n'))numbered=true;if(item.includes('w'))whole=true;}
   else throw Error('Unsupported grep option '+item+'. Supported: -i, -n, -F, -w (literal text, case-insensitive).');
   continue;
  }
  options=false;rest.push(item);
 }
 return {rest,numbered,whole};
}
function simGrepPathReady(preceding){
 try{const t=simTokens(preceding);return t[0]?.toLowerCase()==='grep'&&simGrepArgs(t.slice(1)).rest.length===1;}catch{return false;}
}
function simLiteralMatches(line,word,whole){
 const text=line.toLowerCase(),needle=word.toLowerCase();
 if(!whole)return text.includes(needle);
 for(let at=text.indexOf(needle);at!==-1;at=text.indexOf(needle,at+1)){
  if(!/\w/.test(text[at-1]||'')&&!/\w/.test(text[at+needle.length]||''))return true;
 }
 return false;
}
function isEvidenceMission(m){return m.level>=11&&!m.lang;}
function evidenceHints(m){
 return [
  'Part 1: read the current case file with cat '+m.path+'.',
  'Part 2: use grep SEARCH_TEXT FILE to display a matching line from the case file. Reading with cat or searching the wrong file does not validate this step.',
  'Find the line labelled Evidence marker. You can search for the observed identifier, or for the label itself. Put search phrases containing spaces in quotes.',
  'Try grep "Evidence marker" '+m.path+' — this displays the evidence line without assuming its value.',
  'If the result does not validate, read the case file first, use its full path, and check that grep returned the Evidence marker line (not merely the title or clue). -i and -n are supported.',
  'Part 3: use submit followed by only the identifier written after Evidence marker: in the returned line. Do not include the label or a line number.'
 ];
}
function evidenceHintIndex(m,step,prior){
 if(!isEvidenceMission(m))return prior;
 return step===0?0:step===1?Math.min(4,Math.max(1,prior)):5;
}
function evidenceGrepFeedback(m,s,path,matches){
 if(!isEvidenceMission(m)||s.caseProof)return;
 if(path!==m.path){line('Part 2 still incomplete: search the current case file, '+m.path+'.','warn');return;}
 if(!s.caseRead){line('Part 1 still incomplete: read the file first with cat '+m.path+', then repeat the grep search.','warn');return;}
 const marker='Evidence marker: '+m.answer;
 if(matches.some(row=>row.trim()===marker)){
  s.caseProof=true;
  line('Part 2 verified: the evidence line was found. Submit only the identifier after Evidence marker: to complete Part 3.','info');
 }else line('Part 2 still incomplete: your search did not return the Evidence marker line. Try grep "Evidence marker" '+m.path+'.','warn');
}
function evidenceSubmitFeedback(m,s,arg){
 if(!s.caseRead)return 'Part 1 is still incomplete. Read '+m.path+' with cat first.';
 if(!s.caseProof)return m.lang?'Part 2 is still incomplete. Open Code Studio and Run & validate your '+m.lang.toUpperCase()+' solution.':'Part 2 is still incomplete. Use grep "Evidence marker" '+m.path+' and confirm the evidence line.';
 if(!arg.trim())return 'Part 3: type submit followed by the recovered identifier.';
 return 'Part 3: the submitted value does not match the verified evidence. Enter only the identifier or result, without a label or line number.';
}

// Stage 1: synchronous command batching. Only presentation is coalesced;
 // existing direct financial/account checkpoint writes still run synchronously.
 let p7CommandDepth=0,p7RenderPending=false;
 const p7ViewKeys=new Map();
 function p7Refresh(name,keys,update){
  const prior=p7ViewKeys.get(name);
  if(prior&&prior.length===keys.length&&keys.every((v,i)=>Object.is(v,prior[i])))return false;
  update();p7ViewKeys.set(name,keys);return true;
 }
 function p7FinanceKeys(){
  const r=fStage(),e=r.economy,quote=fQuoteSummary();
  return [save,save.finance,r.mode,r.market,r.seed,e.day,e.cash,e.completed,r.status,
   save.level,taskDone(missions[save.level-1]),quote?.p.quest,quote?.fee,quote?.rental,quote?.p.rentalAccepted,
   save.finSnapshots.length,save.completed.join(','),save.seen.join(','),fFinanceMessage];
 }
 function p7RefreshFinance(){
  // The financial engine is not memoized: only its projected presentation is.
  // Bank and recovery input/selection handlers still directly refresh their own views.
  if(!p7Refresh('finance',p7FinanceKeys(),fRenderFinance))rcRefresh();
 }
 let p8SavePending=false,p8GuestPayload=null;
 function persist(){
  if(accountHydrating)return;
  if(p7CommandDepth){p8SavePending=true;return;}
  p8SavePending=false;
  try{
   if(accountSlot){window.NullAccountCheckpoint?.();return;}
   if(fGuestStorageBlocked){$('saveState').textContent='damaged checkpoint retained · session only';return;}
   const payload=p8CampaignJSON(save,true);
   if(payload!==p8GuestPayload||localStorage.getItem(GUEST_KEYS.campaign)!==payload){
    localStorage.setItem(GUEST_KEYS.campaign,payload);p8GuestPayload=payload;
   }
   $('saveState').textContent='saved locally';
  }catch(e){p8GuestPayload=null;$('saveState').textContent='session only'}
 }
// Keep the most recent output visible; a separate bounded, memory-only archive
 // permits exporting earlier lines without retaining thousands of live DOM nodes.
 const p7ScrollbackLimit=400,p7ArchiveLimit=4000;
 let p7Lines=[],p7Log=[],p7Omitted=0;
 let qeFollowOutput=true;
 function p7FlushTerminal(){
  if(!p7Lines.length)return;
  const t=$('terminal'),batch=p7Lines;p7Lines=[];
  t.append(...batch);
  while(t.children.length>p7ScrollbackLimit)t.removeChild(t.firstElementChild);
  if(qeFollowOutput)t.scrollTop=t.scrollHeight;
 }
 function p7ClearTerminal(resetArchive=false){
  p7Lines=[];$('terminal').replaceChildren();
  if(resetArchive){p7Log=[];p7Omitted=0;}
 }
 function line(txt,cls=''){
  const el=document.createElement('div');el.className='line '+cls;el.textContent=txt;
  p7Log.push(String(txt??''));
  if(p7Log.length>p7ArchiveLimit){p7Log.shift();p7Omitted++;}
  p7Lines.push(el);
  if(!p7CommandDepth)p7FlushTerminal();
 }
 function p7TerminalExport(){
  const header='NULL//ACCESS — current-session terminal log'+(p7Omitted?' ('+p7Omitted+' older entries omitted)':'');
  const blob=new Blob([header+'\n\n'+p7Log.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='NULL_ACCESS_terminal_log.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('p7ExportTerminal').onclick=p7TerminalExport;
function printWelcome(){line('NULL//ACCESS terminal v0.8E DEV','info');line('Simulated shell ready. No real network access is available.','dim');line('Type help to view commands, or begin with pwd.','dim');line('');announceMission();}
function announceMission(){const m=active();toast('NEW OPERATION // LEVEL '+String(m.level).padStart(2,'0'),m.title+' — '+m.desc,'mission');if(!save.bonuses.includes(m.level))toast('BONUS OBJECTIVE AVAILABLE',m.bonusTitle+' · Earn an extra $'+m.bonus,'bonus');line('NEW OPERATION // LEVEL '+String(m.level).padStart(2,'0')+': '+m.title,'info');line(m.desc,'dim');if(m.brief)line('BRIEFING // '+m.brief,'dim');line('HINT AVAILABLE: type hint for a graduated clue; repeat it for a more direct hint.','warn');m.steps.forEach((x,i)=>line('['+(x.test(save.states[m.level]||{})?'✓':' ')+'] '+(i+1)+'. '+uiObjectiveLabel(m,x)));line('BONUS: '+m.bonusTitle+' (+$'+m.bonus+')','warn');line('');}
function toast(title,message,type='mission'){uiToast(title,message,type)}
function currentSteps(){return active().steps}
function taskDone(m){return m.steps.every(x=>x.test(save.states[m.level]||{}))}
function setView(view){if(!document.getElementById(view)?.classList.contains('screenview'))return;document.querySelectorAll('.screenview').forEach(x=>x.classList.toggle('active',x.id===view));document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));save.currentView=view;persist();}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
const dictionaryItems=[
{cmd:'help',category:'Basics',syntax:'help',desc:'List the commands available in this simulation.',example:'help'},
{cmd:'pwd',category:'Files & folders',syntax:'pwd',desc:'Print the current working directory.',example:'pwd'},
{cmd:'ls',category:'Files & folders',syntax:'ls',desc:'List files in the current simulated folder.',example:'ls'},
{cmd:'cd',category:'Files & folders',syntax:'cd DIRECTORY',desc:'Move into a simulated directory. Use an absolute path or a relative path.',example:'cd /var/log'},
{cmd:'cat',category:'Files & folders',syntax:'cat FILE',desc:'Read a text file.',example:'cat welcome.txt'},
{cmd:'grep',category:'Search',syntax:'grep [-i -n -F -w] WORD FILE',desc:'Find literal text in a file (case-insensitive). Quote phrases containing spaces. -n shows line numbers, -w matches whole words, -F uses literal text.',example:'grep failed /var/log/access.log'},
{cmd:'find',category:'Search',syntax:'find WORD',desc:'Search all simulated training files for a word or filename.',example:'find demo-api'},
{cmd:'scan',category:'Network simulation',syntax:'scan HOST',desc:'Inspect services on a fictional host. No packets leave the game.',example:'scan training-node'},
{cmd:'connect',category:'Network simulation',syntax:'connect HOST',desc:'Open a simulated session after scanning the training host.',example:'connect training-node'},
{cmd:'analyze',category:'Forensics',syntax:'analyze FILE',desc:'Use the installed Forensics Suite to inspect a supported training file.',example:'analyze app.conf'},
{cmd:'submit',category:'Mission actions',syntax:'submit CODE',desc:'Submit a proof token requested by the current mission.',example:'submit CODE'},
{cmd:'isolate',category:'Mission actions',syntax:'isolate HOST',desc:'Isolate a fictional incident host after reading the incident brief.',example:'isolate node-04'},
{cmd:'hint',category:'Mission actions',syntax:'hint',desc:'Reveal a hint for the next incomplete objective.',example:'hint'},
{cmd:'status',category:'Operator',syntax:'status',desc:'Show level, wallet, reputation and completed operations.',example:'status'},
{cmd:'history',category:'Operator',syntax:'history',desc:'Review commands entered in this session.',example:'history'},
{cmd:'whoami',category:'Operator',syntax:'whoami',desc:'Show the current simulated operator identity.',example:'whoami'},
{cmd:'man',category:'Reference',syntax:'man COMMAND',desc:'Show a short manual entry for a supported command.',example:'man grep'},
{cmd:'sql',category:'Databases / SQL',syntax:'sql SELECT columns FROM table WHERE column = value',desc:'Run a safe, read-only query against fictional users and transactions tables. Supports SELECT, WHERE, AND, *, and a small allowlist of fields.',example:'sql SELECT username, status FROM users WHERE status = failed'},
{cmd:'python',category:'Python / Analytics',syntax:'python SCRIPT.py',desc:'Run a mission Python file. View and edit the complete source in Code Studio → Mission Python files. Edited files run live; unchanged files have an offline training fallback.',example:'python summarize_logs.py'},
{cmd:'SELECT',category:'Databases / SQL',syntax:'SELECT username, status FROM users WHERE status = failed',desc:'SQL selects columns from a table; WHERE filters rows. Prefix SQL statements with sql in the game terminal.',example:'sql SELECT * FROM users'},
{cmd:'WHERE',category:'Databases / SQL',syntax:'WHERE status = failed AND role = admin',desc:'Filter query results. The sandbox supports equality filters and AND combinations for teaching.',example:'sql SELECT username FROM users WHERE role = analyst'},
{cmd:'GROUP BY',category:'Databases / SQL',syntax:'SELECT region, COUNT(*) FROM transactions GROUP BY region',desc:'Conceptual reference for grouping rows. GROUP BY is explained here; the current simulator supports only simple SELECT/WHERE queries.',example:'sql SELECT id, amount, region FROM transactions WHERE flagged = yes'},
{cmd:'Python variables',category:'Python / Coding',syntax:'failed_count = 3',desc:'Variables give names to values. Python uses indentation to group code blocks.',example:'python summarize_logs.py'},
{cmd:'Python loops',category:'Python / Coding',syntax:'for event in events: print(event)',desc:'A for-loop processes each item in a sequence. In Code Studio, open the mission Python files and inspect or modify the loops.',example:'python timeline.py'},
{cmd:'Python functions',category:'Python / Coding',syntax:'def score_event(failed, privileged): return failed * 2 + privileged * 3',desc:'Functions package reusable logic. The risk lab uses this simple formula as a teaching example.',example:'python risk_score.py'}
];
function renderDictionary(filter=''){const host=$('dictionaryEntries');if(!host)return;const q=filter.trim().toLowerCase();const rows=dictionaryItems.filter(x=>(x.cmd+' '+x.category+' '+x.syntax+' '+x.desc+' '+x.example).toLowerCase().includes(q));host.innerHTML=rows.map(x=>`<div class="upgrade"><div class="tag">${x.category}</div><h4 style="margin-top:8px">${x.cmd}</h4><code>${x.syntax}</code><p>${x.desc}</p><button type="button" data-example="${x.cmd}">Try example</button></div>`).join('')||'<p class="dim">No matching commands. Try a simpler search.</p>';host.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{const item=dictionaryItems.find(x=>x.cmd===b.dataset.example);setView('game');$('command').value=item.example;$('command').focus();line('DICTIONARY // Loaded example: '+item.example,'dim')}));}
$('dictSearch')?.addEventListener('input',e=>renderDictionary(e.target.value));renderDictionary();document.querySelectorAll('[data-load-command]').forEach(b=>b.addEventListener('click',()=>{setView('game');$('command').value=b.dataset.loadCommand;$('command').focus()}));
function render(){
 if(p7CommandDepth){p7RenderPending=true;return;}
 renderCampaign();
 // data-goto buttons are static in this build. Wire once rather than during
 // each terminal command; dynamic mission/finance controls have their own handlers.
 p7Refresh('goto',[],()=>document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=()=>setView(b.dataset.goto)}));
 const m=active(),s=state();$('cash').textContent='$'+save.cash.toLocaleString();$('rep').textContent=save.rep;$('rank').textContent=save.rep>=1200?'RANGE SPECIALIST':save.rep>=500?'OPERATOR':save.rep>=150?'FIELD TECH':'SCRIPT KIDDIE';$('activeTitle').textContent=m.title;$('activeDesc').textContent=m.desc;$('levelValue').textContent=String(m.level).padStart(2,'0');$('levelName').textContent=m.name;$('hardware').textContent='Tier '+(1+save.upgrades.filter(x=>['ram','cpu'].includes(x)).length);$('software').textContent=save.upgrades.includes('net')?'Advanced network toolkit':save.upgrades.includes('suite')?'Forensics suite installed':'Basic toolkit';let done=m.steps.filter(x=>x.test(s)).length;$('progressText').textContent=done+' / '+m.steps.length+' main objectives';$('progressBar').style.width=(done/m.steps.length*100)+'%';


if(uiSetMarkup('upgradeGrid',upgrades.map(u=>{let bought=save.upgrades.includes(u.id);return `<div class="upgrade"><h4>${u.name}</h4><p>${u.desc}</p><div class="price">$${u.price} · ${u.kind.toUpperCase()}</div><p class="dim">Upkeep: $${E.UPGRADE[u.id].week}/week · Rental: $${E.RENTAL[u.id].price} per relevant quest</p><div class="actions"><button data-buy="${u.id}" ${bought||save.cash<u.price||B.arrears(fCash())||!fActive()?'disabled':''}>${bought?'INSTALLED':'Purchase'}</button></div></div>`}).join('')))$('upgradeGrid').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy));
if(uiSetMarkup('contractGrid',contracts.map(c=>{const paid=save.contractsPaid.includes(c.id),available=save.level>=c.requires;const done=[1,2,3,4,5].some(n=>c.test(save.states[n]||{}));return `<div class="upgrade"><h4>${c.name}</h4><p>${c.desc}</p><div class="dim">${c.objective}</div><div class="price">Reward: $${c.pay}</div><div class="actions"><button data-contract-hint="${c.id}" ${paid||!available?'disabled':''}>${paid?'CLAIMED':!available?'LOCKED':'Show Contract Hint'}</button><button data-claim="${c.id}" ${paid||!available||!done?'disabled':''}>${paid?'PAID':done?'Claim Reward':'Complete Objective'}</button></div></div>`}).join(''))){$('contractGrid').querySelectorAll('[data-contract-hint]').forEach(b=>b.onclick=()=>{const c=contracts.find(x=>x.id===b.dataset.contractHint);setView('game');line('CONTRACT INTEL // '+c.name+': '+c.clue,'warn')});$('contractGrid').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>claimContract(b.dataset.claim));;}
p7Refresh('feed',[],()=>{const feedItems=[['RANGE BULLETIN','New database case published: query the users table to identify the locked training account.','SQL LAB'],['MARKET WATCH','Forensics Suite demand rising. Optional contracts can fund new tools.','ECONOMY'],['THREAT INTEL','Suspicious account activity appears in synthetic access logs. No live threat data is used.','CASE FILE'],['PYTHON LAB','Automation challenge available: summarize failed events and find the top account.','TRAINING'],['SYSTEM STATUS','Sandbox integrity: nominal. All hosts and datasets are fictional.','SYSTEM']];$('feedGrid').innerHTML=feedItems.map((x,i)=>`<article class="feed-card"><div class="tag">${x[2]} · ${String(i+1).padStart(2,'0')}</div><h4 style="margin-top:9px">${x[0]}</h4><p>${x[1]}</p></article>`).join('');});
uiSetMarkup('profileData',`<p><span class="label">Operator</span><br><b>${escapeText(operatorAlias)}</b></p><p><span class="label">Rank</span><br><b>${$('rank').textContent}</b></p><p><span class="label">Lifetime earnings</span><br><b>$${save.history.reduce((a,x)=>a+x.amount,0).toLocaleString()}</b></p><p><span class="label">Completed operations</span><br><b>${save.completed.length} / ${missions.length}</b></p><p><span class="label">Bonus objectives</span><br><b>${save.bonuses.length}</b></p><p><span class="label">Installed upgrades</span><br><b>${save.upgrades.length}</b></p>`);
uiRenderAll();persist();}
function finishCheck(){fFinish()}
function claimContract(id){return fClaim(id)}
function buy(id){return fBuy(id)}
function hint(){
 const m=active(),s=state(),n=m.steps.findIndex(x=>!x.test(s));
 if(n<0){
  const hintText=save.bonuses.includes(m.level)?'All objectives and the bonus are complete. Return to the active mission.':m.bonusHint;
  uiBonusHint={level:m.level,text:hintText};line('BONUS HINT // '+hintText,'warn');$('quickHint').textContent=hintText;return;
 }
 uiBonusHint=null;
 const h=uxHintReveal(m,s,n);s.hintIndex=Math.min(1e6,(s.hintIndex||0)+1);
 line('STEP '+(n+1)+' · HINT '+h.count+'/'+h.total+' // '+h.text,'warn');
 // Existing callers update the task board; the terminal command batches its render.
 $('quickHint').textContent=h.text;persist();
}
function run(raw){
  const before=obCurrent();p7CommandDepth++;
  try{return p7RunCommand(raw);}
  finally{
   if(--p7CommandDepth===0){
    try{p7FlushTerminal();
     if(p7RenderPending){p7RenderPending=false;render();}obAfterCommand(before,raw);
    }finally{if(p8SavePending)persist();}
   }
  }
 }
 function p7RunCommand(raw){const cmd=raw.trim();if(!cmd)return;if(!fActive()){line('Campaign is locked. Review Finance for checkpoint recovery or final results.','warn');setView('campaign');return;}const m=active(),st=state();if(m.level>=11&&/^submit(?:\s|$)/i.test(cmd)){let value='';try{const args=simTokens(cmd).slice(1);if(args.length===1)value=args[0];}catch{}if(st.caseRead&&st.caseProof&&value.toLowerCase()===m.answer.toLowerCase()){st.caseClosed=true;line('Evidence accepted. Part 3 verified.','info');finishCheck();return;}}line('rookie@node:~$ '+cmd,'prompt');/* command history is recorded once, in save.commands */const s=state(),parts=cmd.split(/\s+/),c=parts[0].toLowerCase(),arg=parts.slice(1).join(' ');save.commands.push(cmd);if(save.commands.length>100)save.commands.shift();const finish=(text,cls='')=>{line(text,cls);finishCheck()};
switch(c){case'help':line('COMMANDS: help, man COMMAND, whoami, history, pwd, ls, cd DIR, cat FILE, grep WORD FILE, find WORD, scan HOST, connect HOST, analyze FILE, submit CODE, isolate HOST, sql SELECT ... FROM users|transactions, python SCRIPT.py, hint, tasks, contracts, status, clear','info');line('All paths, hosts and results are simulated. Use Intel Hub for details.','dim');break;
case'pwd':s.pwd=true;finish(cwd,'info');break;
case'whoami':line(operatorAlias+'  //  local sandbox operator','info');break;
case'history':line(save.commands.map((x,i)=>String(i+1).padStart(3,' ')+'  '+x).join('\n')||'No command history yet.','info');break;
case'man':{const docs={ls:'ls [DIR] — list known files in the simulated current directory',pwd:'pwd — print the simulated working directory',cd:'cd DIR — change to a known simulated directory',cat:'cat FILE — read a simulated text file',grep:'grep [-i -n -F -w] WORD FILE — find literal matching lines (case-insensitive). Quote phrases, e.g. grep "Evidence marker" case16.txt. -n shows line numbers; -w matches whole words.',find:'find WORD — search training files for a word',scan:'scan training-node — inspect the mock host service list',connect:'connect training-node — connect after a successful scan',analyze:'analyze app.conf — inspect the demo config (owned or authorized rental)',submit:'submit CODE — submit a mission proof token',isolate:'isolate node-04 — isolate the mock incident host',python:'python SCRIPT.py — run an editable training file; python --live SCRIPT.py forces live execution. See Code Studio.'};line(docs[(parts[1]||'').toLowerCase()]||'No manual entry. Try: man ls, man grep, man scan, or help.','info');break}
case'ls':{const args=parts.slice(1),all=args.some(x=>x.startsWith('-')&&x.includes('a')),target=resolvePath(args.find(x=>!x.startsWith('-'))||'.'),prefix=target==='/'?'/':target+'/';const names=[...new Set(Object.keys(files).filter(f=>f.startsWith(prefix)).map(f=>f.slice(prefix.length).split('/')[0]))].filter(n=>all||!n.startsWith('.'));if(target==='/home/rookie')s.ls=true;finish(names.join('\n')||'No files listed.','info');break;}
case'cd':{const p=resolvePath(arg);const dirs=[...new Set(Object.keys(files).flatMap(f=>f.split('/').slice(1,-1).map((_,i)=>'/'+f.split('/').slice(1,i+2).join('/')))), '/'];if(dirs.includes(p)){cwd=p;line(cwd,'info')}else line('Directory not found in this simulation.','error');break}
case'cat':{let args;try{args=simTokens(cmd).slice(1);}catch(e){line(e.message,'warn');break;}if(args.length!==1||!args[0]){line('Usage: cat FILE. Quote a path if it contains spaces.','warn');break;}const path=resolvePath(args[0]);let content=files[path];if(!Object.hasOwn(files,path)){line('File not found: '+path,'error');break}if(m.level>=11){if(path===m.path){s.caseRead=true;if(isEvidenceMission(m)&&!s.caseProof)line('Part 1 verified. Next, use grep to display the Evidence marker line.','info');}if(path==='/home/rookie/bonus'+m.level+'.txt')s.caseBonus=true;}if(path.endsWith('welcome.txt'))s.readWelcome=true;if(path.endsWith('app.conf'))s.readAppConfig=true;if(path.endsWith('.note'))s.readSecret=true;if(path.endsWith('access.log'))s.readLog=true;if(path.endsWith('old-note.txt'))s.readArchive=true;if(path.endsWith('banner.txt'))s.readBanner=true;if(path.endsWith('forgotten.cfg'))s.readBackup=true;if(path.endsWith('debug.txt'))s.readDebug=true;if(path.endsWith('incident.txt'))s.readIncident=true;if(path.endsWith('audit-template.txt'))s.readAudit=true;finish(content,'info');break}
case'find':{const q=arg.toLowerCase();if(!q){line('Usage: find WORD','warn');break}const matches=Object.entries(files).filter(([path,content])=>path.toLowerCase().includes(q)||content.toLowerCase().includes(q)).map(([path,content])=>path+': '+(content.split('\n').find(x=>x.toLowerCase().includes(q))||'[path match]'));line(matches.join('\n')||'No matches found in the training files.','info');if(q==='demo-api')s.foundKey=true;finishCheck();break}
case'grep':{let parsed;try{parsed=simGrepArgs(simTokens(cmd).slice(1));}catch(e){line(e.message,'warn');break;}
const {rest,numbered,whole}=parsed;if(rest.length!==2||!rest[0]||!rest[1]){line('Usage: grep [-i -n -F -w] WORD FILE. Quote phrases containing spaces, e.g. grep "Evidence marker" case16.txt.','warn');break;}
const [word,path]=rest,full=resolvePath(path);if(!Object.hasOwn(files,full)){line('File not found: '+full,'error');if(isEvidenceMission(m)&&!s.caseProof)line('Current case file: '+m.path,'warn');break;}
const content=files[full],rows=content.split('\n').map((text,i)=>({text,n:i+1})).filter(row=>simLiteralMatches(row.text,word,whole)),matches=rows.map(row=>row.text);
line(rows.map(row=>numbered?row.n+':'+row.text:row.text).join('\n')||'No matches found.','info');
evidenceGrepFeedback(m,s,full,matches);
if(full==='/var/log/access.log'){if(s.readLog&&c7RepeatedFailures(matches)){s.foundSuspicious=true;if(m.level===2)line('Objective verified: repeated failed login entries isolated. Compare the account names and submit the repeated username.','info');}else if(m.level===2){line(s.readLog?'This filter must isolate two or more failed entries for the same account. Try grep failed /var/log/access.log.':'Read /var/log/access.log with cat before filtering.','warn');}}
if(full.endsWith('app.conf')&&word.toLowerCase()==='orbit-7')s.foundKey=true;if(full.endsWith('app.conf')&&word.toLowerCase()==='demo-api')s.foundService=true;finishCheck();break}
case'scan':if(arg!=='training-node'){line('Unknown host. Try training-node.','warn');break}if(1+save.upgrades.filter(x=>['ram','cpu'].includes(x)).length<1){line('Insufficient hardware tier.','error');break}s.scanned=true;finish('training-node [SIMULATED]\nPORT 22/tcp  mock-ssh  OPEN\nPORT 80/tcp  demo-http OPEN\nNo packets left the game sandbox.','info');break;
case'connect':if(arg!=='training-node'||!s.scanned){line('Host not available. Scan training-node first.','error');break}connectedHost=arg;s.connected=true;finish('Connected to training-node [SIMULATED SESSION].\nRemote shell is a fictional game environment.','info');break;
case'analyze':if(!save.upgrades.includes('suite')&&m.level===4&&!save.completed.includes(4)&&!fAcceptRental()){line('Authorize a Forensics Suite rental in Finance or purchase it first.','warn');break}if(arg==='app.conf'){s.analyzedConfig=true;finish('Analysis: service=demo-api\nkey_label=ORBIT-7\nsecret_value=[REDACTED TRAINING VALUE]\nRecommended next step: search for ORBIT-7.','info')}else line('No analysis profile for that file.','warn');break;
case'submit':if(m.level>=11){line(evidenceSubmitFeedback(m,s,arg),'warn');break;}if(arg.toLowerCase()==='ghost_admin'&&s.readLog&&s.foundSuspicious){s.answerLog=true;finish('Account identified correctly.','info')}else if(arg==='ORBIT-7'&&s.analyzedConfig&&s.foundKey){s.submittedKey=true;finish('Training key label accepted. No real credential was used.','info')}else if(arg==='IR-204'&&s.readIncident&&s.isolated){s.resolved=true;finish('Incident response accepted. Mock incident closed.','info')}else if(arg==='CASE-10'&&s.capSql&&s.capPython){s.capClosed=true;finish('CASE-10 accepted. Capstone training case closed.','info')}else line('Submission rejected. Check the objective clues and prerequisite steps.','error');break;
case'isolate':if(arg==='node-04'&&s.readIncident){s.isolated=true;finish('node-04 isolated in simulation. No real system was changed.','info')}else line('Cannot isolate host. Read incident.txt and use: isolate node-04','error');break;
case'sql':{const query=arg.trim().replace(/;$/,'');const q=query.toLowerCase().replace(/\s+/g,' ');if(!/^select\s+/.test(q)){line('SQL ERROR: this training console accepts read-only SELECT queries only.','error');break}let table='';if(/\bfrom users\b/.test(q))table='users';else if(/\bfrom transactions\b/.test(q))table='transactions';else{line('SQL ERROR: unknown table. Available tables: users, transactions.','error');break}const rows=table==='users'?[{id:'1',username:'analyst',role:'analyst',status:'active',account_state:'active'},{id:'2',username:'ghost_admin',role:'admin',status:'failed',account_state:'locked'},{id:'3',username:'service_bot',role:'service',status:'active',account_state:'active'},{id:'4',username:'analyst2',role:'analyst',status:'active',account_state:'active'}]:[{id:'T-100',amount:'240',region:'north',flagged:'no'},{id:'T-101',amount:'2400',region:'north',flagged:'yes'},{id:'T-102',amount:'1800',region:'south',flagged:'yes'},{id:'T-103',amount:'95',region:'west',flagged:'no'}];let filtered=rows;const where=q.split(/\swhere\s/)[1];if(where){const clauses=where.split(/\s+and\s+/);filtered=filtered.filter(row=>clauses.every(cl=>{const m=cl.match(/([a-z_]+)\s*(=|>)\s*['"]?([a-z0-9_-]+)['"]?/);if(!m)return false;const value=String(row[m[1]]||'');return m[2]==='>'?Number(value)>Number(m[3]):value.toLowerCase()===m[3].toLowerCase()}))}const select=q.match(/^select\s+(.+?)\s+from\s+/);let cols=select?select[1].split(',').map(x=>x.trim()):['*'];if(cols.length===1&&cols[0]==='*')cols=Object.keys(rows[0]);else if(cols.some(c=>!Object.keys(rows[0]).includes(c))){line('SQL ERROR: unknown column. Try SELECT * to inspect available fields.','error');break}line(cols.join(' | '),'info');filtered.forEach(r=>line(cols.map(c=>r[c]).join(' | ')));line(`(${filtered.length} rows returned from simulated ${table})`,'dim');if(table==='users'){s.sqlUsers=true;if(where&&/status\s*=\s*['"]?failed/.test(where))s.sqlFailed=true;if(where&&/account_state\s*=\s*['"]?locked/.test(where)&&filtered.some(r=>r.username==='ghost_admin')){s.sqlLocked=true;s.capSql=true;}if(where&&/role\s*=\s*['"]?analyst/.test(where)&&filtered.length)s.sqlAnalysts=true;if(!where&&q.includes('select'))s.sqlUsers=true}if(table==='transactions'){s.sqlTransactions=true;if(where&&/flagged\s*=\s*['"]?yes/.test(where)&&/amount\s*>\s*1000/.test(where)&&filtered.length)s.sqlFlaggedHigh=true;if(where&&/flagged\s*=\s*['"]?yes/.test(where)&&/region\s*=\s*['"]?north/.test(where)&&filtered.length)s.sqlNorth=true}finishCheck();break}
case'python':c8TerminalPython(arg);break;
case'tasks':setView('tasks');line('Task Board opened. Choose any unlocked objective to review it.','info');break;case'contracts':setView('contracts');line('Contract Exchange opened.','info');break;case'hint':hint();break;case'status':line(`LEVEL ${save.level} · $${save.cash} · ${save.rep} REP · ${save.completed.length}/${missions.length} operations complete`,'info');break;case'clear':p7ClearTerminal();break;default:line(`Command not found: ${c}. Type help for available commands.`,'error')}
render()}
let historyCursor=save.commands.length;
$('command').addEventListener('keydown',c8Key);
function executeCommand(){const input=$('command');const value=input.value;if(!value.trim()){input.focus();return}try{run(value)}catch(err){line('INTERNAL GAME ERROR: '+(err&&err.message?err.message:'command failed'),'error');line('Your save was kept where possible. Try another command or reload the game.','dim');console.error(err)}input.value='';c8CloseComplete();historyCursor=save.commands.length;if(save.currentView==='game'&&!$('story05').open)input.focus()}
$('commandForm').addEventListener('submit',e=>{e.preventDefault();executeCommand()});

$('hintBtn').onclick=()=>{setView('game');hint();uiRenderMission()};$('reset').onclick=()=>{if(confirm('Reset all progress, cash and upgrades?')){studioStop('Runtime reset');save=cleanCampaign(null);fGuestStorageBlocked=false;revisit=0;historyCursor=0;uiResetPresentation();obPrepareIntro();storyQueue=[1];showStory(0);cwd='/home/rookie';connectedHost='';p7ClearTerminal(true);printWelcome();render();setView('game')}};

