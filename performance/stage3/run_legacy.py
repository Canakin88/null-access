"""Run unmodified legacy assertions using a transport-only reply envelope adapter.
Original test files are not edited. Temporary copies are removed in finally."""
from pathlib import Path
import subprocess,sys
p=Path(__file__).resolve().parent
root=p.parents[1]
suites=[
 ('missions/stage4e/experience-tests.cjs','experience'),
 ('missions/stage4e/campaign-regression.cjs','campaign'),
 ('missions/stage4e/prior-experience-regression.cjs','prior'),
 ('economy/live/account-regression.cjs','account'),
 ('economy/bank-tests.cjs','bank'),('economy/distress-tests.cjs','distress'),
 ('missions/stage4c/runtime-tests.cjs','runtime'),('missions/stage4d/challenge-tests.cjs','challenge'),
 ('academy/academy-tests.cjs','academy'),('missions/coach/coach-tests.cjs','coach'),
 ('missions/evidence/evidence-tests.cjs','evidence'),('missions/sql-guide/sql-guide-tests.cjs','sql-guide')
]
# These fixtures send old raw outputs to Worker.onmessage. Envelope only; no changed expected values.
adapter="set onmessage(fn){this._p9message=fn}get onmessage(){const job=this.data?.p9Job;return ({data})=>this._p9message?.({data:data?.p9Job?data:{p9Job:job,p9Final:!(data?.phase==='run'&&!Object.hasOwn(data,'ok')),p9Ready:true,payload:data}})}"
for filename,log in suites:
 original=root/filename
 source=original.read_text()
 for v in ['0_7H','0_7I','0_7J','0_7K']:
  source=source.replace('NULL_ACCESS_Build_'+v+'.html','NULL_ACCESS_Build_0_7L.html')
 # Embed an adapter only into legacy fixture worker classes, not native runtime tests.
 for x in ['postMessage(data){this.data=data}','postMessage(d){this.data=d}']:
  source=source.replace(x,x+adapter)
 temp=original.with_name('p9-compat-'+original.name)
 temp.write_text(source)
 try:
  with (p/(log+'.log')).open('w') as out:
   result=subprocess.run(['node',str(temp),str(root/'NULL_ACCESS_Build_0_7L.html')],cwd=root,stdout=out,stderr=subprocess.STDOUT)
  lines=(p/(log+'.log')).read_text().splitlines()
  print(log,lines[-1][:200] if lines else '(empty)',flush=True)
  if result.returncode:
   print('\n'.join(lines[-15:]),flush=True);sys.exit(result.returncode)
 finally:temp.unlink(missing_ok=True)
# Existing stage 2 benefits are tested against the latest build.
prof=root/'performance/stage2/profile_stage2.cjs';tests=root/'performance/stage2/stage2-tests.cjs'
a=prof.with_name('p9-profile-temp.cjs');b=tests.with_name('p9-stage2-temp.cjs')
a.write_text(prof.read_text().replace("variant==='baseline'?'F':'G'","variant==='baseline'?'F':'L'"))
b.write_text(tests.read_text().replace("require('./profile_stage2.cjs')","require('./p9-profile-temp.cjs')"))
try:
 with (p/'stage2.log').open('w') as out:result=subprocess.run(['node',str(b)],cwd=root,stdout=out,stderr=subprocess.STDOUT)
 lines=(p/'stage2.log').read_text().splitlines();print('stage2',lines[-1],flush=True)
 if result.returncode:print('\n'.join(lines[-15:]));sys.exit(result.returncode)
finally:a.unlink(missing_ok=True);b.unlink(missing_ok=True)
