"""Build 6 small silent H.264 chapter films from our original 0.7D cinematic artwork."""
import pathlib, subprocess, base64, json
here=pathlib.Path(__file__).resolve().parent
atlas=here.parent/'stage4d'/'relay-story-atlas.webp'
if not atlas.exists(): atlas.write_bytes(base64.b64decode(atlas.with_suffix('.webp.b64').read_text()))
out=here/'films';out.mkdir(exist_ok=True)
font='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
font2='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
scenes=[
 (1,0,'01 / THE DISAPPEARANCE','WORKSTATION ONLINE','Recover the first trace'),
 (0,2,'02 / THE UNDERGROUND','INCIDENT CHANNEL OPEN','Correlate the training evidence'),
 (2,1,'03 / DIGITAL SHADOWS','FRAGMENTS DETECTED','Reconstruct the timeline'),
 (2,0,'04 / PROJECT OBSIDIAN','ARCHIVE VERIFIED?','Test the financial trail'),
 (3,2,'05 / THE LAST TRANSMISSION','HANDOFF PENDING','Finish the dossier'),
 (3,1,'06 / INVESTIGATION COMPLETE','GHOST LOCATED','Case closed')
]
pack={}
for n,(a,b,title,status,caption) in enumerate(scenes,1):
 def clip(cell,idx,label):
  x=(cell%2)*680;y=(cell//2)*382
  # 4 seconds per shot; original illustrations, cinematic crop, dynamic slow camera, title bars and fades.
  z="1.04+0.0015*on" if idx==0 else "1.12-0.0014*on"
  txt=title if idx==0 else status
  sub='NULL//ACCESS  //  '+caption if idx==1 else 'SECURE TRANSMISSION'
  return (f"[{idx}:v]crop=680:382:{x}:{y},scale=960:540,zoompan=z='{z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=48:s=480x270:fps=12,"
       f"eq=brightness=-0.025:saturation=0.95,drawbox=x=0:y=0:w=iw:h=22:color=0x001018@0.83:t=fill,"
       f"drawbox=x=0:y=206:w=iw:h=64:color=0x061118@0.92:t=fill,drawbox=x=12:y=216:w=3:h=38:color=0x68e1bc:t=fill,"
       f"drawtext=fontfile={font}:text='NULL//ACCESS    CH.{n:02d}':fontsize=10:fontcolor=0x72dfc1:x=12:y=6,"
       f"drawtext=fontfile={font}:text='{txt}':fontsize=19:fontcolor=white:x=23:y=216,"
       f"drawtext=fontfile={font2}:text='{sub}':fontsize=10:fontcolor=0x9ed1cd:x=23:y=245,"
       "fade=t=in:st=0:d=0.25,fade=t=out:st=3.7:d=0.3,setsar=1,format=yuv420p"
       f"[v{idx}]")
 path=out/f'chapter-{n}.mp4'
 filt=clip(a,0,title)+';'+clip(b,1,status)+';[v0][v1]concat=n=2:v=1:a=0[v]'
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(atlas),'-i',str(atlas),'-filter_complex_threads','1','-filter_complex',filt,'-map','[v]','-c:v','libx264','-profile:v','baseline','-preset','slow','-crf','33','-maxrate','54k','-bufsize','75k','-movflags','+faststart','-an',str(path)],check=True)
 pack[str(n)]=base64.b64encode(path.read_bytes()).decode()
 print(path.name,path.stat().st_size)
(here/'chapter-films.json').write_text(json.dumps(pack,separators=(',',':')))
print('Base64 pack',sum(map(len,pack.values())))
