"""Generate atmosphere/network-map iteration from the verified Stage 4A build.
Run from any directory: python ui/build_stage4a2.py [base] [output]
"""
from pathlib import Path
import hashlib, re, sys
root=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7A.html'
dest=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7A2.html'
raw=src.read_bytes()
expected='cdf687131697c28aa53bc1c5db85dadec6283436'
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()==expected,'Stage 4A baseline differs; review before applying.'
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
replace('<title>NULL//ACCESS — Build 0.7A Development</title>','<title>NULL//ACCESS — Build 0.7A.2 Development</title>')
replace('BUILD 0.7A DEV','BUILD 0.7A.2 DEV')
replace("terminal v0.7A DEV","terminal v0.7A.2 DEV")
replace('</style></head>','</style><style id="stage4a-network-style">\n'+(root/'ui/network-map.css').read_text()+'</style></head>')
replace('<div class="ui-grid"><div class="ui-metric money"><small>Available cash</small>',(root/'ui/network-map.html').read_text()+'<div class="ui-grid"><div class="ui-metric money"><small>Available cash</small>')
replace('function uiRenderHome(){',(root/'ui/network-map.js').read_text()+'\nfunction uiRenderHome(){')
replace("$('uiProfileRank').textContent=$('rank').textContent;","$('uiProfileRank').textContent=$('rank').textContent;\n netRender();")
replace("function uiResetPresentation(){\n","function uiResetPresentation(){\n netReset();\n")
replace("function uiInit(){\n uiApplyPrefs();","function uiInit(){\n netInit();\n uiApplyPrefs();")
scripts=lambda h:re.findall(r'<script>(.*?)</script>',h,re.S)
assert scripts(s)[1]==scripts(raw.decode())[1],'Account module changed'
dest.write_text(s)
print(f'Generated {dest.name} ({dest.stat().st_size:,} bytes)')
