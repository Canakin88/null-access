// Five fictional campaign nodes; a local schematic, not a live network or geographic intelligence feed.
// No new storage keys, listeners outside the UI, external requests or gameplay rules.
const netNodes=[
 {id:1,name:'Workstation',x:.17,y:.33},
 {id:2,name:'Underground',x:.31,y:.69},
 {id:3,name:'Digital Shadows',x:.49,y:.29},
 {id:4,name:'Project Obsidian',x:.65,y:.48},
 {id:5,name:'Last Transmission',x:.83,y:.35}
];
// Simplified original silhouettes in a normalized 1000 x 470 world; no source map assets.
const netLand=[
 [[48,108],[79,80],[132,74],[174,43],[225,36],[267,53],[279,77],[257,92],[263,105],[289,117],[273,143],[242,148],[224,173],[206,186],[183,181],[169,201],[176,226],[157,244],[133,217],[113,213],[100,190],[74,169],[63,141]],
 [[180,214],[204,232],[230,235],[244,252],[252,275],[234,282],[217,261],[202,258]],
 [[256,273],[287,264],[323,279],[352,302],[337,329],[318,347],[310,375],[285,425],[272,437],[262,411],[260,377],[247,350],[244,315]],
 [[285,43],[321,22],[363,29],[376,51],[365,77],[341,104],[319,107],[307,80]],
 [[439,113],[461,93],[492,88],[493,64],[521,55],[536,77],[554,76],[565,93],[552,113],[575,133],[551,152],[529,148],[517,168],[496,165],[480,149],[456,152],[443,138]],
 [[469,179],[512,166],[552,178],[585,197],[602,226],[581,256],[567,287],[543,326],[519,338],[504,310],[494,286],[477,251],[453,231],[448,204]],
 [[570,126],[603,97],[645,84],[681,66],[725,59],[762,65],[808,54],[854,76],[898,78],[937,99],[961,125],[942,147],[918,147],[894,173],[869,180],[846,205],[827,196],[808,211],[789,190],[775,203],[752,229],[737,263],[720,249],[702,214],[675,202],[654,181],[634,192],[616,221],[597,199],[574,172],[555,149]],
 [[690,213],[719,235],[735,267],[722,293],[703,267],[689,244]],
 [[758,237],[777,249],[787,284],[803,304],[786,313],[770,290],[754,269]],
 [[816,301],[844,296],[868,312],[854,325],[826,321]],
 [[831,343],[864,330],[902,335],[933,354],[939,383],[914,399],[883,393],[861,405],[832,386],[813,366]],
 [[953,389],[965,400],[957,421],[942,423]],
 [[574,310],[586,295],[588,322],[576,338]],
 [[888,192],[896,175],[905,192],[897,211]],
 [[418,103],[431,91],[443,103],[436,118]],
 [[449,137],[458,126],[463,140],[452,154]]
];
let netSelected=0,netLastChapter=0,netCache='';
function netChapterState(id){
 const start=(id-1)*4+1,end=id*4;
 const done=missions.filter(m=>m.level>=start&&m.level<=end&&save.completed.includes(m.level)).length;
 const chapter=Math.ceil(save.level/4);
 const state=done===4?'secured':id===chapter?'active':save.level>=start?'available':'locked';
 return {id,done,state,chapter};
}
function netPointInPoly(x,y,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [xi,yi]=poly[i],[xj,yj]=poly[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
 }
 return inside;
}
function netDraw(){
 const canvas=$('netCanvas');if(!canvas||typeof canvas.getContext!=='function')return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const key=netNodes.map(n=>netChapterState(n.id).state).join('|');
 if(key===netCache)return;
 netCache=key;
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 // Fine chart grid and solid dot matrix. Geometry is static; no continuously running canvas loop.
 ctx.strokeStyle='#22444b';ctx.globalAlpha=.54;ctx.lineWidth=.6;ctx.beginPath();
 for(let x=0;x<=w;x+=46){ctx.moveTo(x,0);ctx.lineTo(x,h)}
 for(let y=0;y<=h;y+=39){ctx.moveTo(0,y);ctx.lineTo(w,y)}
 ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='#3d8586';
 for(let y=7;y<463;y+=10)for(let x=7;x<993;x+=10){
  if(netLand.some(p=>netPointInPoly(x,y,p))){ctx.globalAlpha=.5+((x*13+y*7)%29)/90;ctx.fillRect(x*w/1000,y*h/470,3,3)}
 }
 ctx.globalAlpha=1;
 // Campaign path: solved links cyan, the next link green, remaining links dashed.
 for(let i=0;i<netNodes.length-1;i++){
  const from=netNodes[i],to=netNodes[i+1],state=netChapterState(from.id).state;
  const x1=from.x*w,y1=from.y*h,x2=to.x*w,y2=to.y*h,mid=(x1+x2)/2,high=Math.max(15,Math.min(y1,y2)-45);
  ctx.strokeStyle=state==='secured'?'#38bdf8':state==='active'?'#4ef2be':'#4c6874';
  ctx.globalAlpha=state==='secured'?.9:state==='active'?.85:.58;ctx.lineWidth=state==='locked'?1.1:1.5;
  ctx.setLineDash(state==='secured'?[]:state==='active'?[6,5]:[2,7]);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mid,high,x2,y2);ctx.stroke();
 }
 ctx.setLineDash([]);ctx.globalAlpha=1;
}
function netRender(){
 const current=Math.ceil(save.level/4);
 if(!netSelected||netLastChapter!==current){netSelected=current;netLastChapter=current;}
 let count=0;
 for(const n of netNodes){
  const data=netChapterState(n.id),button=$('netNode'+n.id);
  if(data.state==='secured')count++;
  button.dataset.state=data.state;
  button.setAttribute('aria-pressed',String(n.id===netSelected));
  button.setAttribute('aria-label','Chapter '+n.id+': '+n.name+', '+data.state+', '+data.done+' of 4 missions complete');
 }
 const n=netNodes[netSelected-1],s=netChapterState(netSelected);
 $('netSecured').textContent=count+' / 5 secured';
 $('netNodeName').textContent=String(n.id).padStart(2,'0')+' · '+n.name;
 $('netNodeState').textContent=s.state[0].toUpperCase()+s.state.slice(1);
 $('netNodeState').dataset.state=s.state;
 $('netNodeDescription').textContent=s.done+' / 4 missions complete · '+(s.state==='locked'?'Complete the preceding chapter to unlock.':s.state==='secured'?'Chapter complete. Review past missions.':'Review objectives and continue the investigation.');
 $('netOpenChapter').disabled=s.state==='locked';
 $('netOpenChapter').textContent=s.state==='locked'?'Chapter locked':'Open chapter';
 netDraw();
}
function netSelect(id){
 if(!Number.isInteger(id)||id<1||id>netNodes.length)return false;
 netSelected=id;netLastChapter=Math.ceil(save.level/4);netRender();return true;
}
function netOpenChapter(){
 if(!netSelected||netChapterState(netSelected).state==='locked')return false;
 uiChapter=String(netSelected);uiRenderMission();setView('tasks');return true;
}
function netReset(){netSelected=0;netLastChapter=0;netCache='';}
function netInit(){
 for(const n of netNodes)$('netNode'+n.id).onclick=()=>netSelect(n.id);
 $('netOpenChapter').onclick=netOpenChapter;
 netRender();
}
