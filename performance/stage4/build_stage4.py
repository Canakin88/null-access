from pathlib import Path
import re,json,base64,hashlib,gzip
p=Path(__file__).resolve().parent;root=p.parents[1]
s=(root/'NULL_ACCESS_Build_0_7L.html').read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
rep('Build 0.7L Development — Runtime Optimization','Build 0.7M Development — Asset and Mobile Optimization')
rep('terminal v0.7L DEV','terminal v0.7M DEV')
start=s.index('let matrixFrame=0;');end=s.index('let storyQueue=',start)
s=s[:start]+(p/'matrix-lifecycle.js').read_text()+'\n'+s[end:]
start=s.index('let c8Chapter=0,c8FilmStarted=false,c8FilmSerial=0;');end=s.index('function c8FilmInit()',start)
s=s[:start]+(p/'film-lifecycle.js').read_text()+'\n'+s[end:]
rep('const c8Posters=[0,1,2,2,3,3,1];','const p10ExternalFilms=false;\nconst c8Posters=[0,1,2,2,3,3,1];')
rep("if(!$('story05').hidden){cancelAnimationFrame(matrixFrame);if(value!=='reduce')startMatrix();}","stopMatrix();startMatrix();")
rep("dialog.hidden=true;cancelAnimationFrame(matrixFrame);","dialog.hidden=true;document.body.dataset.p10Story='false';stopMatrix();")
rep("dialog.hidden=false;dialog.showModal();","dialog.hidden=false;dialog.showModal();document.body.dataset.p10Story='true';")
rep("p9Setup();printWelcome();","p9Setup();p10Setup();printWelcome();")
# Pause decorative CSS only while hidden/covered; do not touch other interaction animations.
# Existing user and system reduced-motion rules remain authoritative.
css="""
body[data-p10-hidden=true] .ticker-track,body[data-p10-hidden=true] .net-scan,body[data-p10-hidden=true] .net-node::before,body[data-p10-hidden=true] .data-rain *,
body[data-p10-story=true] .ticker-track,body[data-p10-story=true] .net-scan,body[data-p10-story=true] .net-node::before,body[data-p10-story=true] .data-rain *{animation-play-state:paused!important}
"""
# Multiple style blocks: insert after final one, before </head>.
head=s.index('</head>');i=s.rfind('</style>',0,head);assert i>=0
s=s[:i]+css+s[i:]
(root/'NULL_ACCESS_Build_0_7M.html').write_text(s)
# Stage 4 web is generated with true binary files, no Base64 chapter movies in the entry.
webdir=root/'web'/'0.7M';assets=webdir/'assets';assets.mkdir(parents=True,exist_ok=True)
match=re.search(r'const c8Films=(\{[^\n]+\});',s);assert match
films=json.loads(match.group(1));urls={}
for id,encoded in films.items():
 raw=base64.b64decode(encoded,validate=True);assert raw==(root/'missions/stage4e/films'/f'chapter-{id}.mp4').read_bytes()
 name=f'chapter-{id}.{hashlib.sha256(raw).hexdigest()[:12]}.mp4'
 (assets/name).write_bytes(raw);urls[id]='assets/'+name
web=s[:match.start()]+f'const c8Films={json.dumps(urls,separators=(",",":"))};'+s[match.end():]
web=web.replace('const p10ExternalFilms=false;','const p10ExternalFilms=true;')
(webdir/'index.html').write_text(web)
print('Stage 4 standalone:',len(s.encode()),'web:',len(web.encode()),'lazy movie bytes:',sum(len(base64.b64decode(v)) for v in films.values()))
