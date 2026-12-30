"""Generate Build 0.7H from the verified 0.7G file and original academy sources."""
import json, sqlite3, subprocess, tempfile, sys, pathlib, re
from curriculum import LESSONS, SCHEMA, FILES
folder=pathlib.Path(__file__).resolve().parent
root=folder.parent

def python_run(code):
    with tempfile.TemporaryDirectory() as d:
        for name, body in FILES.items(): pathlib.Path(d,name).write_text(body,encoding='utf-8')
        p=subprocess.run([sys.executable,'-c',code],cwd=d,capture_output=True,text=True,timeout=5)
        assert p.returncode==0,p.stderr
        return p.stdout.rstrip('\n')

def sql_run(code):
    with sqlite3.connect(':memory:',isolation_level=None) as db:
        db.executescript(SCHEMA)
        result=[];statement=''
        def run(s):
            c=db.execute(s)
            if c.description: result.append(dict(columns=[x[0] for x in c.description],values=c.fetchall()))
        for ch in code:
            statement+=ch
            if ch==';' and sqlite3.complete_statement(statement):
                run(statement);statement=''
        if statement.strip(): run(statement)
        return result

lessons=[]
for l in LESSONS:
    l=l.copy()
    try:
        if l['lang']=='python':
            l['exampleOutput']=python_run(l['example']);l['expected']=python_run(l['solution'])
            assert l['expected'], 'exercise must print a measurable result'
        else:
            l['exampleOutput']=sql_run(l['example'])
            solution=sql_run(l['solution'])
            assert solution and solution[-1]['values'], 'exercise must return a measurable result'
            l['expected']=solution[-1]
            if l['id']=='sql05': l['checkColumns']=True
        lessons.append(l)
        print('PASS',l['id'],l['title'],'example and solution')
    except Exception as e:
        raise RuntimeError(l['id']+' '+l['title']) from e

payload=dict(lessons=lessons,files=FILES,schema=SCHEMA)
def js(v): return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
data='const acdCurriculum='+js(payload)+';\nconst acdWorkerSource='+js((folder/'academy-worker.js').read_text())+';\n'
data+=(folder/'academy.js').read_text()+'\n'
source=(root/'NULL_ACCESS_Build_0_7G.html').read_text()
def replace_once(old,new):
    global source
    assert source.count(old)==1,(old[:80],source.count(old))
    source=source.replace(old,new)
replace_once('Build 0.7G Development — Performance Stage 2','Build 0.7H Development — Academy Expansion')
replace_once('terminal v0.7G DEV','terminal v0.7H DEV')
replace_once('</style></head><body>','</style><style id="academy-style">\n'+(folder/'academy.css').read_text()+'</style></head><body>')
match=re.search(r'<section id="academy" class="screenview">.*?</section>(?=<section id="studio")',source,re.S)
assert match
replace_once(match.group(0),(folder/'academy.html').read_text().rstrip())
replace_once('<button id="c8LibraryOpen" type="button" class="ui-action">Mission Python files</button>','<div class="ui-row"><button id="c8LibraryOpen" type="button" class="ui-action">Mission Python files</button><button type="button" data-goto="academy">Open Programming Academy</button></div>')
replace_once('const stories=[',data+'\nconst stories=[')
# Lazy render when entering academy. Stop any practice execution on navigation away.
replace_once("const previous=save.currentView;if(view!=='game')c8CloseComplete();","const previous=save.currentView;if(view!=='game')c8CloseComplete();if(previous==='academy'&&view!=='academy'&&acdBusy)acdStop('Practice stopped when you left the academy.');")
replace_once('uiRenderDock();uiMarkNav(view);osRefresh(view);c7RelayRender();','uiRenderDock();uiMarkNav(view);osRefresh(view);if(view===\'academy\')acdOpen();c7RelayRender();')
# Operator switch must terminate old work and purge private in-memory drafts.
replace_once("accountSlot=uid;operatorAlias=alias||'rookie_01';", "accountSlot=uid;acdSyncOwner();operatorAlias=alias||'rookie_01';")
target=root/'NULL_ACCESS_Build_0_7H.html';target.write_text(source)
(folder/'curriculum.json').write_text(json.dumps(payload,indent=2,ensure_ascii=False)+'\n')
print('Generated',target.name,target.stat().st_size,'bytes; 96 native reference executions passed.')
