"""Generate the standalone edition and static PWA from ordered source modules.
Only Python standard library is needed for regular builds."""
from pathlib import Path
import re,json,hashlib,base64,shutil,gzip
src=Path(__file__).resolve().parents[1];root=src.parent
version='0.8D';web=root/'web'/version;assets=web/'assets';assets.mkdir(parents=True,exist_ok=True)
def compact(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def hashname(name,raw):p=Path(name);return f'{p.stem}.{hashlib.sha256(raw).hexdigest()[:12]}{p.suffix}'
def write_hashed(name,raw):
 dest=assets/hashname(name,raw)
 dest.write_bytes(raw);return 'assets/'+dest.name
def exactly(s,a,b):
 assert s.count(a)==1,(a[:80],s.count(a))
 return s.replace(a,b)
def finance():
 # Canonical pure models (used by rigorous Node tests) are untouched.
 # Remove only benchmark/policy experiments unreachable from the live browser.
 e=(root/'economy/economy-model.cjs').read_text()
 a=e.index('const REQUIRED=');b=e.index('module.exports=',a)
 e=e[:a]+e[b:]
 e=exactly(e,'const START=1000, DETECTIVE=40000;\n','')
 e=exactly(e,"const assert=require('node:assert/strict');\n",'')
 e=exactly(e,"const PLANNED={4:['suite'],6:['ram'],13:['cpu'],15:['net']};\n",'')
 e=exactly(e,'module.exports={simulate,monteCarlo,SCENARIOS,REWARDS','module.exports={REWARDS')
 b=(root/'economy/bank-model.cjs').read_text();a=b.index('// Market algorithm identical');z=b.index('module.exports=',a);b=b[:a]+b[z:]
 b=exactly(b,'RENTAL,SCENARIOS,simulate:stage1}', 'RENTAL}')
 b=exactly(b,'validate,simulateBank,monteCarlo,TIERS','validate,TIERS')
 d=(root/'economy/distress-model.cjs').read_text();a=d.index('function payoff(');z=d.index('module.exports=',a);d=d[:a]+d[z:]
 d=exactly(d,'RENTAL,SCENARIOS}', 'RENTAL}')
 d=exactly(d,'restore,simulate,CONTRACTS','restore,CONTRACTS')
 assert all(x not in e+b+d for x in ['function simulate(','function simulateBank(','function monteCarlo(','SCENARIOS','require.main===module'])
 prefix="""const FinanceModels=(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg||'Financial invariant failed')};
 const assert={ok:check,equal:(a,b,msg)=>check(a===b,msg),deepEqual:(a,b,msg)=>check(JSON.stringify(a)===JSON.stringify(b),msg)};
 const mods={};
 const req=id=>id==='node:assert/strict'?assert:mods[id];
"""
 for name,code in [('economy',e),('bank',b),('distress',d)]:
  prefix+="{const module={exports:{}};(function(require,module){\n"+code+f"\n}})(req,module);mods['./{name}-model.cjs']=module.exports;}}\n"
 prefix+="return {economy:mods['./economy-model.cjs'],bank:mods['./bank-model.cjs'],distress:mods['./distress-model.cjs']};})();"
 return prefix
def core(external,urls,audio):
 s=''.join(f.read_text() for f in sorted((src/'modules').glob('[0-1][0-9]*-*.js')))
 s=exactly(s,'/* @FINANCE_MODELS@ */',finance())
 def data(m):return compact(json.loads((src/'data'/m[1]).read_text()))
 def worker(m):return json.dumps((src/'workers'/m[1]).read_text(),ensure_ascii=False)
 s=re.sub(r'/\* @DATA:([^@]+)@ \*/',data,s);s=re.sub(r'/\* @WORKER:([^@]+)@ \*/',worker,s)
 s=exactly(s,'/* @FILMS@ */',compact(urls))
 s=exactly(s,'/* @AUDIO@ */',compact(audio))
 s=exactly(s,'/* @EXTERNAL_FILMS@ */','true' if external else 'false')
 assert not re.search(r'/\* @[A-Z_]+',s)
 return s
films={}; urls={}
for id in range(1,7):
 raw=(root/'missions/stage4e/films'/f'chapter-{id}.mp4').read_bytes()
 films[str(id)]=base64.b64encode(raw).decode();urls[str(id)]=write_hashed(f'chapter-{id}.mp4',raw)
audio_inline={};audio_urls={}
for key in ('ambient','confirm','message','unlock'):
 raw=(src/'media'/f'{key}.mp3').read_bytes()
 audio_inline[key]='data:audio/mpeg;base64,'+base64.b64encode(raw).decode();audio_urls[key]=write_hashed(f'{key}.mp3',raw)
shell=(src/'shell.html').read_text()
tags=json.loads((src/'styles/tags.json').read_text());styles=[(src/'styles'/f'{i:02d}.css').read_text() for i in range(len(tags))]
account=(src/'modules/99-account.js').read_text()
standalone=core(False,films,audio_inline)
s=shell
for i,css in enumerate(styles):s=exactly(s,f'<!-- @STYLE:{i:02d}@ -->',tags[i]+css+'</style>')
s=exactly(s,'<!-- @CORE@ -->','<script>'+standalone+'</script>')
s=exactly(s,'<!-- @ACCOUNT@ -->','<script>'+account+'</script>')
out=root/('NULL_ACCESS_Build_'+version.replace('.','_')+'.html');out.write_text(s)

# Static web edition: immutable hashed CSS/JS/video, scripts deferred in original order.
bundle=core(True,urls,audio_urls)
cssfile=write_hashed('game.css','\n'.join(styles).encode())
corefile=write_hashed('game.js',bundle.encode())
accountfile=write_hashed('account.js',account.encode())
icons={}
for size in (192,512):
 raw=(src/'media'/f'icon-{size}.png').read_bytes();icons[size]=write_hashed(f'icon-{size}.png',raw)
regfile=write_hashed('register-sw.js',(src/'tools/register-sw.js').read_bytes())
manifest={'id':'./','name':'NULL//ACCESS — Hacker Simulator','short_name':'NULL//ACCESS','description':'The GHOST investigation. Learn Python, SQL and terminal skills.','start_url':'./index.html','scope':'./','display':'standalone','orientation':'any','background_color':'#070b10','theme_color':'#070b10','icons':[{'src':icons[n],'sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]}
(web/'manifest.webmanifest').write_text(json.dumps(manifest,indent=2)+'\n')
html=exactly(shell,'<!-- @STYLE:00@ -->',f'<link rel="stylesheet" href="{cssfile}">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#070b10">\n<link rel="apple-touch-icon" href="{icons[192]}">\n<link rel="preload" as="script" href="{corefile}">\n<link rel="preload" as="script" href="{accountfile}">')
for i in range(1,len(styles)):html=exactly(html,f'<!-- @STYLE:{i:02d}@ -->','')
html=exactly(html,'<!-- @CORE@ -->',f'<script defer src="{corefile}"></script>')
html=exactly(html,'<!-- @ACCOUNT@ -->',f'<script defer src="{accountfile}"></script>\n<script defer src="{regfile}"></script>')
(web/'index.html').write_text(html)
files=['index.html','manifest.webmanifest',cssfile,corefile,accountfile,regfile,*icons.values(),*audio_urls.values()]
sha=hashlib.sha256(''.join(hashlib.sha256((web/f).read_bytes()).hexdigest() for f in files+list(urls.values())).encode()).hexdigest()[:12]
sw=(src/'tools/service-worker.js').read_text()
sw=exactly(sw,'/* @SHELL@ */',compact(files));sw=exactly(sw,'/* @MEDIA@ */',compact(list(urls.values())));sw=exactly(sw,'/* @CACHE_VERSION@ */',json.dumps(version+'-'+sha))
(web/'sw.js').write_text(sw)
# Remove obsolete files only within this generator's versioned asset directory, after success.
keep={Path(f).name for f in [*files,*urls.values()] if f.startswith('assets/')}
for f in assets.iterdir():
 if f.is_file() and f.name not in keep:f.unlink()
def size(path):raw=path.read_bytes();return {'bytes':len(raw),'gzipBytes':len(gzip.compress(raw,mtime=0))}
initial=[web/f for f in files]
metrics={'standalone':size(out),'webHTML':size(web/'index.html'),'webInitialShell':{'bytes':sum(size(f)['bytes'] for f in initial),'gzipBytes':sum(size(f)['gzipBytes'] for f in initial)},'audio':{k:size(web/v) for k,v in audio_urls.items()},'lazyVideos':{k:size(web/v) for k,v in urls.items()},'baseline':size(root/'NULL_ACCESS_Build_0_7L.html'),'stage4':size(root/'NULL_ACCESS_Build_0_7M.html') if (root/'NULL_ACCESS_Build_0_7M.html').exists() else None}
(root/'ux/0.8D').mkdir(parents=True,exist_ok=True)
(root/'ux/0.8D/size-results.json').write_text(json.dumps(metrics,indent=2)+'\n')
print('Generated',out.name,web.relative_to(root),'cache version',version+'-'+sha)
print(json.dumps(metrics,indent=2))
