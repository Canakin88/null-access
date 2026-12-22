"""Generate Build 0.7A.3 (embedded browser-tab icon) from verified 0.7A.2."""
from pathlib import Path
import base64, hashlib, re, struct, sys
root=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7A2.html'
dest=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7A3.html'
raw=src.read_bytes()
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()=='43b17b2299df89871ba883302fefdac65d96b986','Unexpected base version; review before applying.'
s=raw.decode()
icons=(root/'ui/favicon.html').read_text()
sizes=[]
for declared,encoded in re.findall(r'sizes="(\d+)x\d+" href="data:image/png;base64,([^"]+)"',icons):
 png=base64.b64decode(encoded,validate=True)
 assert png[:8]==b'\x89PNG\r\n\x1a\n'
 width,height=struct.unpack('>II',png[16:24])
 assert width==height==int(declared)
 sizes.append(width)
assert sizes==[16,32,64]
old_title='<title>NULL//ACCESS — Build 0.7A.2 Development</title>'
assert s.count(old_title)==1
s=s.replace(old_title,'<title>NULL//ACCESS — Build 0.7A.3 Development</title>\n'+icons,1)
s=s.replace('BUILD 0.7A.2 DEV','BUILD 0.7A.3 DEV',1).replace('terminal v0.7A.2 DEV','terminal v0.7A.3 DEV',1)
scripts=lambda h:re.findall(r'<script>(.*?)</script>',h,re.S)
a,b=scripts(raw.decode()),scripts(s)
assert len(a)==len(b)==2 and a[1]==b[1]
assert a[0].replace('terminal v0.7A.2 DEV','terminal v0.7A.3 DEV',1)==b[0]
dest.write_text(s)
print(f'Generated {dest.name} with embedded {sizes} px favicons; both scripts unchanged except version label.')
