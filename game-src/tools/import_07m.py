"""One-time reproducible source extraction from the Stage 4 standalone build.
Do not rerun over subsequent source edits; use build_game.py for normal development."""
from pathlib import Path
import re,json,base64,shutil
from PIL import Image
from io import BytesIO
src=Path(__file__).resolve().parents[1];root=src.parent
s=(root/'NULL_ACCESS_Build_0_7M.html').read_text().replace('Build 0.7M Development — Asset and Mobile Optimization','Build 0.7N Development — Optimized Web and Standalone').replace('terminal v0.7M DEV','terminal v0.7N DEV')
tags=[]
for idx,match in enumerate(list(re.finditer(r'(<style[^>]*>)(.*?)</style>',s,re.S))):
 tags.append(match.group(1));(src/'styles'/f'{idx:02d}.css').write_text(match.group(2))
(src/'styles'/'tags.json').write_text(json.dumps(tags,indent=2)+'\n')
idx=0
def style(m):
 global idx
 token=f'<!-- @STYLE:{idx:02d}@ -->';idx+=1;return token
s=re.sub(r'<style[^>]*>.*?</style>',style,s,flags=re.S)
scripts=list(re.finditer(r'<script>(.*?)</script>',s,re.S));assert len(scripts)==2
core=scripts[0].group(1);account=scripts[1].group(1)
(src/'modules'/'99-account.js').write_text(account)
s=s[:scripts[1].start()]+'<!-- @ACCOUNT@ -->'+s[scripts[1].end():]
s=s[:scripts[0].start()]+'<!-- @CORE@ -->'+s[scripts[0].end():]
(src/'shell.html').write_text(s)
# Use the canonical finance source files, not duplicate serialized source.
start=core.index('const FinanceModels=(()=>{');end=core.index('// Stage 4B adapter.',start)
model=core[start:end]
for name in ['economy','bank','distress']:
 end_marker=f"\n}})(req,module);mods['./{name}-model.cjs']=module.exports;}}"
 e=model.index(end_marker);prefix="{const module={exports:{}};(function(require,module){\n";a=model.rindex(prefix,0,e)+len(prefix)
 assert model[a:e]==(root/'economy'/f'{name}-model.cjs').read_text(),name
core=core[:start]+'/* @FINANCE_MODELS@ */\n'+core[end:]
# Keep large structured educational data editable and syntax-checked separately.
for variable,filename in [('acdCurriculum','academy.json'),('c8Library','python-library.json')]:
 match=re.search(r'const '+variable+r'=(\{[^\n]+\});',core);assert match
 data=json.loads(match[1]);(src/'data'/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 core=core[:match.start()]+f'const {variable}=/* @DATA:{filename}@ */;'+core[match.end():]
for name in ['p9WorkerHost','rcWorkerSource','c8WorkerSource','acdWorkerSource','coachPythonWorkerSource','coachSqlWorkerSource']:
 match=re.search(r'const '+name+r'=(".*?");\n',core);assert match
 (src/'workers'/f'{name}.js').write_text(json.loads(match[1]))
 core=core[:match.start()]+f'const {name}=/* @WORKER:{name}.js@ */;\n'+core[match.end():]
match=re.search(r'const c8Films=(\{[^\n]+\});',core);assert match
films=json.loads(match[1])
# Reuse the six original MP4s from the existing canonical project assets.
for id,b64 in films.items():
 assert base64.b64decode(b64)==(root/'missions/stage4e/films'/f'chapter-{id}.mp4').read_bytes()
core=core[:match.start()]+'const c8Films=/* @FILMS@ */;'+core[match.end():]
core=core.replace('const p10ExternalFilms=false;','const p10ExternalFilms=/* @EXTERNAL_FILMS@ */;')
# Ordered concatenation preserves existing IIFE scope and initialization order.
markers=[
 ('01-campaign.js',None),
 ('02-finance.js','/* @FINANCE_MODELS@ */'),
 ('03-recovery.js','const rcCases='),
 ('04-runtime-broker.js','const p9WorkerHost='),
 ('05-recovery-ui.js','const rcWorkerSource='),
 ('06-mission-guides.js','const coachSpecs='),
 ('07-persistence.js','const initial=()=>({cash:1000'),
 ('08-terminal.js',"const files={'/home/rookie/welcome.txt'"),
 ('09-python-library.js','const c8Library='),
 ('10-code-studio.js',"const studioCSV="),
 ('11-academy.js','const acdCurriculum='),
 ('12-mission-coach.js','const coachPythonWorkerSource='),
 ('13-story-and-motion.js','const stories='),
 ('14-null-os.js','// NULL//OS Stage 4A. Presentation-only state'),
 ('15-session-and-boot.js','const osApps=')
]
loc=[0]+[core.index(marker) for _,marker in markers[1:]]+[len(core)]
assert loc==sorted(loc) and len(set(loc))==len(loc)
for i,(name,_) in enumerate(markers):(src/'modules'/name).write_text(core[loc[i]:loc[i+1]])
# Existing icon, scaled for installable PWA; no new visual assets.
icon=re.search(r'sizes="64x64" href="data:image/png;base64,([^"]+)"',s)
im=Image.open(BytesIO(base64.b64decode(icon[1]))).convert('RGBA')
for n in [192,512]:
 im.resize((n,n),Image.Resampling.LANCZOS).quantize(colors=128,method=Image.Quantize.FASTOCTREE).save(src/'media'/f'icon-{n}.png',optimize=True)
print('Extracted',len(markers),'ordered core modules,',idx,'CSS layers, 6 worker files and 2 data sets.')
