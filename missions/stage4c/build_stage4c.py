"""Build the separate Stage 4C development HTML from the verified 0.7B build."""
from pathlib import Path
import hashlib,json,sys
here=Path(__file__).resolve().parent
root=here.parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7B.html'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7C.html'
raw=src.read_bytes()
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()=='3fcf17fdf896e55dfb2a6e9fbd204326f7d17cf5'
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
# Separate workspace and styling; normal editor IDs untouched.
s=s.replace('Build 0.7B Development','Build 0.7C Development').replace('terminal v0.7B DEV','terminal v0.7C DEV')
rep('</style></head>','</style><style id="stage4c-style">\n'+(here/'stage4c.css').read_text()+'\n</style></head>')
rep('<section id="studio" class="screenview"><h2>Developer Studio // Python & SQL</h2><div class="pad studio">','<section id="studio" class="screenview"><h2>Developer Studio // Python & SQL</h2><div class="pad studio" id="rcPractice">')
rep('<button id="stData">View dataset</button><button id="stReset">','<button id="stData">View dataset</button><button id="stStarter" type="button" hidden>Load mission starter</button><button id="stReset">')
start=s.index('<section id="studio"')
end=s.index('</section>',start)
s=s[:end]+(here/'recovery-workspace.html').read_text()+s[end:]
old='<p class="dim">One-off educational jobs, available when overdue or short of the detective target. Solve the proof first, then confirm virtual time. SQL/Python result puzzles can be solved from the fictional data; no real target is involved.</p>'
rep(old,'<p class="dim">One-off coding contracts for overdue obligations or final funding shortfall. Open a temporary workspace; pass two fictional datasets and confirm settlement. No real targets.</p>')
rep('<label for="finProof">Submit result</label><input id="finProof" autocomplete="off" placeholder="Result or marker"><div class="ui-row"><button id="finProofHint" type="button">Hint</button><button id="finProofSubmit" type="button" class="ui-action">Validate &amp; settle</button></div><p id="finProofMessage" role="status"></p></section></section>','<button id="rcOpenWorkspace" type="button" class="ui-action">Open coding workspace</button></section><p id="finProofMessage" role="status"></p></section>')
# Insert map mission buttons directly below existing node details.
rep('<button type="button" id="netOpenChapter">Open chapter</button>\n </div>','<button type="button" id="netOpenChapter">Open chapter</button>\n </div><p id="rcMapGoal" class="dim"></p><div id="rcMapOps" class="rc-map-ops" aria-label="Selected sector operations"></div>')
# No additional saved fields. All recovery workspace state is session-only.
cases=(here/'recovery-cases.js').read_text()
worker='const rcWorkerSource='+json.dumps((here/'recovery-worker.js').read_text(),ensure_ascii=False)+';\n'
workspace=(here/'recovery-workspace.js').read_text()
intel=(here/'mission-intel.js').read_text()
studio=(here/'core-studio.js').read_text()
between('// Presentation and isolated result challenges.',"let fRecoverySelected=",cases+'\n'+worker+workspace+'\n'+intel+'\n'+studio+'\n')
rep("if(!Object.hasOwn(fChallenges,id)||D.contractEligibility(save.finance,id))","if(!Object.hasOwn(rcCases,id)||D.contractEligibility(save.finance,id))")
rep("if(String(proof).trim().toLowerCase()!==String(fChallenges[id].proof()).toLowerCase())return {ok:false,error:'Proof rejected. Recheck the dataset; no money or time was used.'};","if(!rcProofCurrent(proof)||proof.id!==id)return {ok:false,error:'Run a current two-dataset coding validation first. No money or time was used.'};")
# Proof must be explicit, not implicit fallback through a missing argument.
rep("if(!rcProofCurrent(proof)||proof.id!==id)","if(!proof||!rcProofCurrent(proof)||proof.id!==id)")
rep("fRecoveryMessage='';$('finProof').value='';fRenderRecovery()","fRecoveryMessage='';fRenderRecovery()")
rep("const id=fRecoverySelected,c=D.CONTRACTS[id],challenge=fChallenges[id];","const id=fRecoverySelected,c=D.CONTRACTS[id],challenge=rcCases[id];")
rep("$('finRecoveryData').textContent=challenge.data;$('finRecoveryPrompt').textContent=challenge.task;","$('finRecoveryData').textContent=rcPublicDataset(id);$('finRecoveryPrompt').textContent=challenge.lang.toUpperCase()+' · '+challenge.level+' · '+challenge.task;")
between(" $('finProofHint').onclick=", " $('finAmount').oninput", " $('rcOpenWorkspace').onclick=()=>rcOpen(fRecoverySelected);\n")
rep("fRenderRecovery();fRenderBank();","fRenderRecovery();fRenderBank();rcRefresh();")
# Init and reset recovery state alongside campaign UI.
rep("fInitUI();\n netInit();","fInitUI();\n rcInit();\n netInit();")
rep("fFinanceMessage='';$('finProof').value='';$('finRepayAmount').value='';netReset();","fFinanceMessage='';rcResetAll();$('finRepayAmount').value='';netReset();")
# Allow the same syntax highlighting for the temporary code editor.
rep("function studioHighlight(){const el=$('stCode'), pre=$('stHighlight');const py=studioLang==='python';","function studioHighlight(el=$('stCode'),pre=$('stHighlight'),lang=studioLang){const py=lang==='python';")
rep("pre.replaceChildren(frag);studioScroll();}","pre.replaceChildren(frag);pre.scrollTop=el.scrollTop;pre.scrollLeft=el.scrollLeft;}")
# Better chapter narrative and mission-specific staged hints.
rep("$('storyText').textContent=body;","$('storyText').textContent=body+c4Story(n);")
rep("const idx=save.states[m.level]?.hintIndex||0;\n return idx>0?m.hint[Math.min(idx-1,m.hint.length-1)]","const idx=save.states[m.level]?.hintIndex||0,h=c4Hints(m);\n return idx>0?h[Math.min(idx-1,h.length-1)]")
old=next(x for x in s.splitlines() if x.startswith('function hint(){'))
rep(old,old.replace('const idx=(s.hintIndex||0);','const hints=c4Hints(m),idx=(s.hintIndex||0);').replace('m.hint','hints'))
rep("escapeText(m.brief||m.desc)+'</p><div class=\"ui-grid\">","escapeText(m.brief||m.desc)+'</p>'+c4Dossier(m)+'<div class=\"ui-grid\">")
# Direct sector mission selection. Locked sectors never reveal private markers or change progression.
rep(" netDraw();\n}"," netDraw();c4MapRender();\n}")
rep("function uiNextApp(m){\n const flags","function uiNextApp(m){\n if(rcId)rcClose();\n const flags")
# Main studio data preview, opt-in starter, mission-specific hints, dual SQL dataset check.
rep("$('stData').onclick=()=>{$('stOut').textContent=studioCSV};","$('stData').onclick=()=>{$('stOut').textContent=c4StudioDataset()};$('stStarter').onclick=c4StudioStarter;")
old=next(x for x in s.splitlines() if x.startswith("$('stHint').onclick="))
rep(old,old.replace("const h=studioLang", "const m=active(),h=m.lang===studioLang?c4Hints(m):studioLang"))
rep("function uiStudioState(){\n $('stPy')","function uiStudioState(){\n $('stStarter').hidden=!active().lang;\n $('stPy')")
old=next(x for x in s.splitlines() if x.startswith("let studioMission=0,studioRunLang="))
new=old.replace("studioSave();try", "studioSave();const coreSql=studioRunLang==='sql'&&active().lang==='sql'?c4CoreSqlInput(studioMission,studioFiles[studioRunLang]):null;try")
new=new.replace("new Blob([workerSource]", "new Blob([coreSql?rcWorkerSource:workerSource]")
new=new.replace("studioWorker.onmessage=e=>{clearTimeout", "studioWorker.onmessage=e=>{const data=coreSql?c4CoreReport(studioMission,e.data):e.data;clearTimeout")
new=new.replace("e.data.ok","data.ok").replace("e.data.out","data.out").replace("e.data.verified","data.verified").replace("e.data.structured","data.structured")
new=new.replace("studioRunLang==='python'?data.verified:", "(studioRunLang==='python'||coreSql)?data.verified:")
new=new.replace("studioWorker.postMessage({lang:studioLang,code:studioFiles[studioLang],csv:studioCSV,mission:studioMission})","studioWorker.postMessage(coreSql||{lang:studioLang,code:studioFiles[studioLang],csv:studioCSV,mission:studioMission})")
new=new.replace("$('stStatus').textContent=data.ok?'Execution complete':'Execution error';","$('stStatus').textContent=data.ok?(coreSql&&!data.verified?'Validation failed — check both datasets.':'Execution complete'):'Execution error';")
rep(old,new)
# Return to original studio when an explicit campaign mission was selected.
# Ensure terminal story and code build tags match.
dst.write_text(s)
print(f'Generated {dst.name} ({dst.stat().st_size:,} bytes)')
