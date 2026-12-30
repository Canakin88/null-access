"""Build 0.7F Stage 1 from untouched 0.7E; no save or engine schema changes."""
from pathlib import Path
root = Path(__file__).resolve().parents[2]
src = root / 'NULL_ACCESS_Build_0_7E.html'
out = root / 'NULL_ACCESS_Build_0_7F.html'
s = src.read_text()
def sub(old,new,count=1):
    global s
    assert s.count(old)==count,(old[:120],s.count(old),count)
    s=s.replace(old,new)
sub('Build 0.7E Development','Build 0.7F Development — Performance Stage 1')
sub('terminal v0.7E DEV','terminal v0.7F DEV')
sub("const fMoney=c=>'$'+FD(c).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});",
    "const p7Currency=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});\nconst fMoney=c=>'$'+p7Currency.format(FD(c));")
# A small explicit view dependency cache. Financial transitions replace the model
# after validation (fApply); the one in-place mode change is separately keyed.
# Keep the old direct renderers callable, and keep proof-revalidation independent.
sub("function persist(){if(accountHydrating)",
'''// Stage 1: synchronous command batching. Only presentation is coalesced;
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
 function persist(){if(accountHydrating)''')
sub("function line(txt,cls=''){const el=document.createElement('div');el.className='line '+cls;el.textContent=txt;$('terminal').appendChild(el);$('terminal').scrollTop=$('terminal').scrollHeight}",
'''// Keep the most recent output visible; a separate bounded, memory-only archive
 // permits exporting earlier lines without retaining thousands of live DOM nodes.
 const p7ScrollbackLimit=400,p7ArchiveLimit=4000;
 let p7Lines=[],p7Log=[],p7Omitted=0;
 function p7FlushTerminal(){
  if(!p7Lines.length)return;
  const t=$('terminal'),batch=p7Lines;p7Lines=[];
  t.append(...batch);
  while(t.children.length>p7ScrollbackLimit)t.removeChild(t.firstElementChild);
  t.scrollTop=t.scrollHeight;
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
  const blob=new Blob([header+'\\n\\n'+p7Log.join('\\n')+'\\n'],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='NULL_ACCESS_terminal_log.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('p7ExportTerminal').onclick=p7TerminalExport;''')
sub('<button type="button" id="uiTerminalTasks">Mission</button>','<button type="button" id="uiTerminalTasks">Mission</button><button type="button" id="p7ExportTerminal" title="Download the most recent 4,000 session output entries">Export log</button>')
sub("case'clear':$('terminal').innerHTML='';break;","case'clear':p7ClearTerminal();break;")
sub("$('terminal').replaceChildren();printWelcome();","p7ClearTerminal(true);printWelcome();")
sub("$('terminal').innerHTML='';printWelcome();","p7ClearTerminal(true);printWelcome();")
sub("$('terminal').replaceChildren();$('command').value='';","p7ClearTerminal(true);$('command').value='';")
# Scope render coalescing to one *synchronous* terminal command. Never batch over
# an asynchronous worker result or account transition. The final flush is sync.
sub("function run(raw){const cmd=raw.trim();",
'''function run(raw){
  p7CommandDepth++;
  try{return p7RunCommand(raw);}
  finally{
   if(--p7CommandDepth===0){
    p7FlushTerminal();
    if(p7RenderPending){p7RenderPending=false;render();}
   }
  }
 }
 function p7RunCommand(raw){const cmd=raw.trim();''')
sub("function render(){renderCampaign();document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=()=>setView(b.dataset.goto)});",
'''function render(){
 if(p7CommandDepth){p7RenderPending=true;return;}
 renderCampaign();
 // data-goto buttons are static in this build. Wire once rather than during
 // each terminal command; dynamic mission/finance controls have their own handlers.
 p7Refresh('goto',[],()=>document.querySelectorAll('[data-goto]').forEach(b=>{b.onclick=()=>setView(b.dataset.goto)}));
 ''')
sub("fCapture();fRenderFinance();}","fCapture();p7RefreshFinance();}")
# Market / contracts / profile: the existing markup comparison helper avoids
# replacing unchanged DOM. Preserve per-button handlers only on actual changes.
start=s.index(" $('upgradeGrid').innerHTML=") if " $('upgradeGrid').innerHTML=" in s else s.index("$('upgradeGrid').innerHTML=")
# Direct exact rewriter of original assignment+handler, not generated markup.
old=s[s.index("$('upgradeGrid').innerHTML="):s.index("\n",s.index("$('upgradeGrid').innerHTML="))]
expr=old.split(".innerHTML=",1)[1].split(";$('upgradeGrid').querySelectorAll",1)[0]
rest=old.split(";$('upgradeGrid').querySelectorAll",1)[1]
sub(old,"if(uiSetMarkup('upgradeGrid',"+expr+"))$('upgradeGrid').querySelectorAll"+rest)
old=s[s.index("$('contractGrid').innerHTML="):s.index("\n",s.index("$('contractGrid').innerHTML="))]
# Two event bindings guarded by one conditional.
expr,rest=old.split(".innerHTML=",1)[1].split(";$('contractGrid').querySelectorAll",1)
sub(old,"if(uiSetMarkup('contractGrid',"+expr+")){$('contractGrid').querySelectorAll"+rest+";}")
old=s[s.index("const feedItems="):s.index("\n",s.index("const feedItems="))]
sub(old,"p7Refresh('feed',[],()=>{"+old+"});")
old=s[s.index("$('profileData').innerHTML="):s.index("\n",s.index("$('profileData').innerHTML="))]
assert old.endswith(';')
sub(old,"uiSetMarkup('profileData',"+old.split(".innerHTML=",1)[1][:-1]+");")
# Modest presentation-only cache of stable mission and dashboard states. Direct
# hints, map selections, and navigation still use the existing immediate handlers.
sub("function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();c7RelayRender();c8FilmSelect();}",
'''function uiRenderAll(){
 const m=active(),r=fStage(),quote=fQuoteSummary(m.level);
 p7Refresh('mission',[save,save.finance,r.mode,r.market,revisit,uiChapter,uiBonusHint,
  m.level,save.level,save.completed.join(','),save.bonuses.join(','),JSON.stringify(save.states[m.level]||{}),
  quote?.fee,quote?.rental,quote?.p.rentalAccepted],uiRenderMission);
 p7Refresh('home',[save,save.finance,r.mode,r.market,save.cash,save.day,save.level,
  save.completed.join(','),save.won,save.rep,operatorAlias],uiRenderHome);
 uiStudioState();fMissionContext();c7RelayRender();c8FilmSelect();
 }''')
# Replay picker retains selection and only rebuilds when the unlocked set changes.
sub("const el=$('c8ChapterSelect'),prior=el.value;el.replaceChildren();",
'''const el=$('c8ChapterSelect'),prior=el.value;
 const unlockedKey=save.seen.filter(n=>n>=1&&n<=6).sort((a,b)=>a-b).join(',');
 if(el._p7Unlocked===unlockedKey)return;
 el.replaceChildren();''')
sub("$('c8ReplayChapter').disabled=!unlocked.length;","$('c8ReplayChapter').disabled=!unlocked.length;el._p7Unlocked=unlockedKey;")
# Explicit refresh on opening finance; catches story unlocks that happen without a
# full render. Direct bank inputs keep existing behavior (including float windows).
sub("if(view==='bank')fRenderBank();if(view==='mailbox')","if(view==='campaign')p7RefreshFinance();if(view==='bank')fRenderBank();if(view==='mailbox')")
# Retire cached old-account references immediately and do not reuse presentation keys
# across reset, checkpoint rollback or account switch. Static navigation and feed
# nodes are unaffected, but re-rendering them once is harmless.
sub("function uiResetPresentation(){\n c8ResetUI();","function uiResetPresentation(){\n p7ViewKeys.clear();$('c8ChapterSelect')._p7Unlocked=undefined;\n c8ResetUI();")
# Small safe editor optimization: don't tokenize an unchanged source/language,
# but still sync scroll, and never defer or skip draft persistence.
sub("function studioHighlight(el=$('stCode'),pre=$('stHighlight'),lang=studioLang){const py=lang==='python';",
'''function studioHighlight(el=$('stCode'),pre=$('stHighlight'),lang=studioLang){
 if(pre._p7Source===el.value&&pre._p7Lang===lang){pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;return;}
 const py=lang==='python';''')
sub("pre.replaceChildren(frag);pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;}","pre.replaceChildren(frag);pre._p7Source=value;pre._p7Lang=lang;pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;}")
out.write_text(s)
print(out, out.stat().st_size)
