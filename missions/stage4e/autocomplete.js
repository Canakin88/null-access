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
 else if((cmd==='cat'||cmd==='analyze')&&arg===1||cmd==='grep'&&arg===2||cmd==='ls'){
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
