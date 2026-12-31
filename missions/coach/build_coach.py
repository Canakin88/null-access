"""Generate 0.7I from the immutable 0.7H academy build."""
from pathlib import Path
import json,re
p=Path(__file__).resolve().parent;root=p.parents[1]
s=(root/'NULL_ACCESS_Build_0_7H.html').read_text()
def read(name):return (p/name).read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
rep('Build 0.7H Development — Academy Expansion','Build 0.7I Development — Mission Guidance')
rep('terminal v0.7H DEV','terminal v0.7I DEV')
rep('</style></head><body>','</style><style id="coach-style">\n'+read('coach.css')+'</style></head><body>')
rep('<p id="codingTask"></p>','<p id="codingTask"></p>'+read('coach.html'))
rep('const c4Intel=[',read('coach-specs.js')+'\nconst c4Intel=[')
rep('function c4Hints(m){return c4Intel[m.level-1].hints;}','function c4Hints(m){return coachSpecs[m.level]?.hints||c4Intel[m.level-1].hints;}')
rep("function studioSwitch(lang){c8Back();studioSave();","function studioSwitch(lang){if(studioBusy)studioStop('Execution stopped; language changed.');c8Back();studioSave();")
rep("$('stHint').onclick=()=>{const m=active(),h=", "$('stHint').onclick=()=>{if(coachHint(true))return;const m=active(),h=")
rep("function studioStop(message){clearTimeout(studioTimer);","function studioStop(message){++studioRunSerial;clearTimeout(studioTimer);")
rep("studioBusy=false;$('stRun').disabled=false;$('stStatus').textContent=message;}","studioBusy=false;$('stRun').disabled=false;$('stCode').readOnly=false;$('stStatus').textContent=message;}")
start=s.index("let studioMission=0,studioRunLang='';$('stRun').onclick=")
end=s.index('\n',start)
rep(s[start:end],read('studio-run.js').rstrip())
# Declare helpers after the academy is initialized and before boot rendering.
rep('const stories=[','const coachPythonWorkerSource='+json.dumps(read('mission-python-worker.js'),ensure_ascii=False)+';\n'+read('coach.js')+'\nconst stories=[')
rep("function uiStudioState(){\n $('stStarter')","function uiStudioState(){\n coachRender();\n $('stStarter')")
rep("function uiResetPresentation(){\n p7ViewKeys.clear();","function uiResetPresentation(){\n coachReset();\n p7ViewKeys.clear();")
rep("const label=uiObjectiveLabel(m,m.steps[index]);let next=label+'.';","const label=uiObjectiveLabel(m,m.steps[index]);let next=label+'.';\n if(m.lang&&index===1&&coachSpecs[m.level])next=coachSpecs[m.level].goal+' Open Code Studio, use the coding guide, then Run & validate. Your code must pass '+c7DatasetCount()+' datasets.';")
rep("return redacted[m.level+':'+step.id]||step.label;","if(m.lang&&step===m.steps[1]&&coachSpecs[m.level])return 'Run & validate '+m.lang.toUpperCase()+' code in Code Studio (all required datasets)';\n return redacted[m.level+':'+step.id]||step.label;")
# Keep the existing starter and curriculum content untouched.
target=root/'NULL_ACCESS_Build_0_7I.html';target.write_text(s)
print(target.name,target.stat().st_size)
