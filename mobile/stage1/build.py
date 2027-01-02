"""Build a stable-path mobile test PWA from the current version, without modifying its game/account bytes."""
from pathlib import Path
import hashlib,json,re,shutil
here=Path(__file__).resolve().parent;root=here.parents[1]
base=root/'web/0.8D';out=root/'web/0.8D-mobile'
assert (base/'index.html').exists(),'Generate 0.8D first'
(out/'assets').mkdir(parents=True,exist_ok=True)
def digest(b):return hashlib.sha256(b).hexdigest()
def replace_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
def write(name,b):
 p=out/name;p.write_bytes(b);return name
def hashed(name,b):
 p=Path(name);return write('assets/'+p.stem+'.'+digest(b)[:12]+p.suffix,b)
files=[f.name for f in sorted((base/'assets').iterdir()) if not f.name.startswith('register-sw.')]
for f in files:write('assets/'+f,(base/'assets'/f).read_bytes())
css=hashed('mobile.css',(here/'mobile.css').read_bytes())
js=hashed('install-mobile.js',(here/'install.js').read_bytes())
html=(base/'index.html').read_text()
html=replace_once(html,'<title>NULL//ACCESS — Build 0.8D Development — Immersion &amp; Game Feel</title>','<title>NULL//ACCESS — 0.8D Mobile Test</title>')
html=replace_once(html,'NULL//OS · BUILD 0.8D DEV','NULL//OS · 0.8D MOBILE TEST')
html=replace_once(html,'<section class="net-panel" aria-labelledby="netTitle">',(here/'install-panel.html').read_text()+'<section class="net-panel" aria-labelledby="netTitle">')
html=replace_once(html,'<div class="settings-section"><h3>Accessibility (this device)</h3>','<div class="settings-section"><h3>Mobile application</h3><button type="button" id="m1Settings">Install / offline settings</button></div><div class="settings-section"><h3>Accessibility (this device)</h3>')
# Settings button shares the same UI with the homepage; its handler is added to the separate install module.
html=replace_once(html,'</head>',f'<link rel="stylesheet" href="{css}">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n</head>')
html,n=re.subn(r'<script defer src="assets/register-sw\.[a-f0-9]+\.js"></script>',f'<script defer src="{js}"></script>',html);assert n==1
html=replace_once(html,'<script defer src="assets/game.',(here/'install-dialog.html').read_text()+'<script defer src="assets/game.')
write('index.html',html.encode())
m=json.loads((base/'manifest.webmanifest').read_text());m.update({'name':'NULL//ACCESS — Mobile Test','short_name':'NULL Test','id':'./','start_url':'./','scope':'./','display':'standalone','orientation':'any'})
write('manifest.webmanifest',(json.dumps(m,indent=2,ensure_ascii=False)+'\n').encode())
shell=['index.html','manifest.webmanifest',*['assets/'+f for f in files if not f.endswith('.mp4')],css,js]
media=['assets/'+f for f in files if f.endswith('.mp4')]
def descriptors(paths):return [{'path':f,'sha256':digest((out/f).read_bytes())} for f in paths]
s=descriptors(shell);v=descriptors(media)
worker=(here/'service-worker.js').read_text()
version='mobile1-08D-'+digest(json.dumps(s+v,separators=(',',':')).encode()+worker.encode())[:16]
for k,val in [('SHELL',s),('MEDIA',v),('VERSION',version)]:worker=replace_once(worker,'/* @'+k+'@ */',json.dumps(val,separators=(',',':')))
write('sw.js',worker.encode())
keep=set(shell+media+['sw.js'])
for f in (out/'assets').iterdir():
 if f.is_file() and f.relative_to(out).as_posix() not in keep:f.unlink()
print('Generated',out.relative_to(root),version,'shell bytes',sum((out/f).stat().st_size for f in shell),'optional film bytes',sum((out/f).stat().st_size for f in media))
