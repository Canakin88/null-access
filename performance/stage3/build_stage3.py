from pathlib import Path
import json
p=Path(__file__).resolve().parent
root=p.parents[1]
s=(root/'NULL_ACCESS_Build_0_7K.html').read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a))
 s=s.replace(a,b)
rep('Build 0.7K Development — SQL Guidance','Build 0.7L Development — Runtime Optimization')
rep('terminal v0.7K DEV','terminal v0.7L DEV')
# Keep old runner strings intact; new worker host wraps original protocols.
rep('const rcWorkerSource=', 'const p9WorkerHost='+json.dumps((p/'runtime-worker.js').read_text())+';\n'+(p/'runtime-broker.js').read_text()+'\nconst rcWorkerSource=')
rep("const url=URL.createObjectURL(new Blob([rcWorkerSource],{type:'text/javascript'}));\n  try{rcWorker=new Worker(url)}finally{URL.revokeObjectURL(url)}","rcWorker=p9Acquire(rcCases[id].lang,'recovery');")
rep('clearTimeout(rcTimer);rcWorker.terminate();rcWorker=null;rcBusy=false;','clearTimeout(rcTimer);rcWorker.release();rcWorker=null;rcBusy=false;')
rep("const url=URL.createObjectURL(new Blob([c8WorkerSource],{type:'text/javascript'}));try{c8Worker=new Worker(url)}finally{URL.revokeObjectURL(url)}","c8Worker=p9Acquire('python','library');")
# Library remains single-use for all learner code and preserves fallback behavior.
rep("const url=URL.createObjectURL(new Blob([coreSql?coachSqlWorkerSource:missionPy?coachPythonWorkerSource:workerSource],{type:'text/javascript'}));\n  let worker;try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}","const worker=p9Acquire(lang,validation?'campaign':'practice');")
rep("function studioStop(message){++studioRunSerial;clearTimeout(studioTimer);if(studioWorker)studioWorker.terminate();","function studioStop(message,finished=false){++studioRunSerial;clearTimeout(studioTimer);if(studioWorker){if(finished)studioWorker.release();else studioWorker.terminate();}")
rep("(data.ok?'Execution complete (practice)':'Execution error'));","(data.ok?'Execution complete (practice)':'Execution error'),true);")
rep("const url=URL.createObjectURL(new Blob([acdWorkerSource],{type:'text/javascript'}));try{acdWorker=new Worker(url);}finally{URL.revokeObjectURL(url);}","acdWorker=p9Acquire(l.lang,'academy');")
rep("function acdStop(message='Ready',kind=''){\n ++acdSerial;clearTimeout(acdTimeout);if(acdWorker)acdWorker.terminate();","function acdStop(message='Ready',kind='',finished=false){\n ++acdSerial;clearTimeout(acdTimeout);if(acdWorker){if(finished)acdWorker.release();else acdWorker.terminate();}")
rep("Unknown error')+' — review the lesson or try a hint.','error');return;}","Unknown error')+' — review the lesson or try a hint.','error',true);return;}")
rep("acdStop('Passed — your result matches this practice exercise.','pass');","acdStop('Passed — your result matches this practice exercise.','pass',true);")
rep("then try a hint.','warn');\n   }else acdStop('Example finished. Change the code and try again.','pass');","then try a hint.','warn',true);\n   }else acdStop('Example finished. Change the code and try again.','pass',true);")
rep("function uiResetPresentation(){\n coachReset();","function uiResetPresentation(){\n if(acdBusy)acdStop('Runtime reset');p9Reset();\n coachReset();")
# Compact optional control near all four run controls, no auto CPU/network work.
for name in ['st','c8','rc','acd']:
 needle='<button id="'+name+'Run"'
 assert s.count(needle)==1
 start=s.index(needle)
 end=s.index('</button>',start)+len('</button>')
 s=s[:end]+'<button id="'+name+'Prepare" type="button" title="Optionally load the selected engine before running code">Prepare runtime</button>'+s[end:]
rep("printWelcome();render();if(fCopyLegacy", "p9Setup();printWelcome();render();if(fCopyLegacy")
(root/'NULL_ACCESS_Build_0_7L.html').write_text(s)
print('Build 0.7L generated')
