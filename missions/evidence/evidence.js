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
