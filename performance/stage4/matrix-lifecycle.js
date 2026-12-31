// Decorative animation: frame-paced, capped device resolution, no work while covered/hidden.
let matrixFrame=0,matrixTimer=null,p10MatrixEpoch=0,p10MatrixActive=false;
const p10MotionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const p10SmallQuery=matchMedia('(max-width:850px), (pointer:coarse)');
function p10Reduced(){return uiPrefs.motion==='reduce'||p10MotionQuery.matches;}
function p10MatrixAllowed(){
 return !$('story05').hidden&&document.visibilityState!=='hidden'&&!p10Reduced()&&$('c8FilmVideo').hidden;
}
function stopMatrix(){
 ++p10MatrixEpoch;p10MatrixActive=false;
 if(matrixFrame)cancelAnimationFrame(matrixFrame);matrixFrame=0;
 if(matrixTimer!==null)clearTimeout(matrixTimer);matrixTimer=null;
}
function startMatrix(){
 if(!p10MatrixAllowed()){stopMatrix();return;}
 if(p10MatrixActive)return;
 const canvas=$('matrixBack'),ctx=canvas.getContext('2d');if(!ctx)return;
 p10MatrixActive=true;const epoch=++p10MatrixEpoch,small=p10SmallQuery.matches;
 const interval=small?100:50,spacing=small?24:18,trail=small?4:7;
 const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソ';
 let w=0,h=0,streams=[],last=0;
 const valid=()=>epoch===p10MatrixEpoch&&p10MatrixAllowed();
 const schedule=()=>{
  if(!valid()){if(epoch===p10MatrixEpoch)stopMatrix();return;}
  matrixTimer=setTimeout(()=>{matrixTimer=null;if(valid())matrixFrame=requestAnimationFrame(draw);else if(epoch===p10MatrixEpoch)stopMatrix();},interval);
 };
 function draw(t){
  matrixFrame=0;if(!valid()){if(epoch===p10MatrixEpoch)stopMatrix();return;}
  const nw=canvas.clientWidth,nh=canvas.clientHeight;
  if(nw!==w||nh!==h){
   w=nw;h=nh;const d=Math.min(devicePixelRatio||1,small?1:1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
   streams=Array.from({length:Math.ceil(w/spacing)},()=>({y:Math.random()*h,speed:2+Math.random()*8}));
   ctx.fillStyle='#010603';ctx.fillRect(0,0,w,h);
  }
  if(w&&h){
   const step=last?Math.min(2.5,(t-last)/33):1;last=t;
   ctx.fillStyle='rgba(1,6,3,.18)';ctx.fillRect(0,0,w,h);ctx.font='15px monospace';
   for(let j=0;j<trail;j++){
    ctx.fillStyle=j===0?'#c5ffcf':`rgba(0,${190-j*9},65,${Math.max(.08,.75-j*.09)})`;
    for(let i=0;i<streams.length;i++)ctx.fillText(chars[Math.floor(Math.random()*chars.length)],i*spacing,streams[i].y-j*18);
   }
   for(const v of streams){v.y+=v.speed*step;if(v.y>h+140)v.y=-Math.random()*180;}
  }
  schedule();
 }
 matrixFrame=requestAnimationFrame(draw);
}
function p10Visibility(){
 const hidden=document.visibilityState==='hidden';
 document.body.dataset.p10Hidden=String(hidden);
 if(hidden){
  stopMatrix();p10SuspendFilm();
  if(c7IntroIndex>=0&&c7StoryPlaying)c7StoryHalt();
  c7CancelVoice('chapter');c7CancelVoice('relay');
 }else startMatrix();
}
function p10MotionChanged(){c8FilmMotion();stopMatrix();startMatrix();}
function p10Setup(){
 document.addEventListener('visibilitychange',p10Visibility);
 window.addEventListener('pagehide',()=>{stopMatrix();p10SuspendFilm();});
 p10MotionQuery.addEventListener?.('change',p10MotionChanged);
 p10SmallQuery.addEventListener?.('change',()=>{stopMatrix();startMatrix();});
 p10Visibility();
}
