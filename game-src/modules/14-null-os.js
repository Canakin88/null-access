// NULL//OS Stage 4A. Presentation-only state; the campaign/save schema is untouched.
const UI_PREF_KEY='nullaccess_07_ui_device';
const uiDefaults={scale:'100',motion:'system',ticker:'live',codeTab:false,contrast:'standard',focus:false,wrap:true};
let uiPrefs={...uiDefaults};
try{const p=JSON.parse(localStorage.getItem(UI_PREF_KEY)||'null');if(p&&typeof p==='object'){if(['100','115','130','150'].includes(p.scale))uiPrefs.scale=p.scale;if(['system','reduce'].includes(p.motion))uiPrefs.motion=p.motion;if(['live','paused'].includes(p.ticker))uiPrefs.ticker=p.ticker;if(typeof p.codeTab==='boolean')uiPrefs.codeTab=p.codeTab;if(['standard','high'].includes(p.contrast))uiPrefs.contrast=p.contrast;if(typeof p.focus==='boolean')uiPrefs.focus=p.focus;if(typeof p.wrap==='boolean')uiPrefs.wrap=p.wrap;}}catch{}
const uiGroups=[
 ['Operations',[['desktop','Mission Control'],['game','Terminal'],['tasks','Missions'],['contracts','Contracts']]],
 ['Investigation',[['campaign','Investigation & Finance'],['bank','NULL//BANK'],['mailbox','Mission Mailbox'],['securechat','Secure Chat']]],
 ['Development',[['studio','Code Studio'],['filemanager','File Explorer']]],
 ['Knowledge',[['academy','Programming Academy'],['dictionary','Command Dictionary'],['intel','Intel Hub']]],
 ['Equipment & system',[['upgrades','Marketplace'],['feed','Signals'],['profile','Operator Profile'],['ossettings','Settings']]]
];
let uiChapter='active',uiDocked='desktop',uiNotices=[],uiUnread=0,uiBonusHint=null,uiStoryReturn=null,uiDialogReturn=null;
const uiMoney=n=>'$'+n.toLocaleString('en-US');
const uiDayDuration=n=>n<=2?4:n<=16?3:5;
const uiNextBillDay=()=> (Math.floor(save.day/7)+1)*7;
function uiObjectiveLabel(m,step){
 // Presentation redaction only: the original predicate and answers are not modified.
 const redacted={'2:grep':'Filter repeated failures with grep failed /var/log/access.log','2:answer':'Submit the username repeated in the failed entries (submit ACCOUNT)','4:submit':'Submit the recovered key label','5:resolve':'Submit the incident identifier','10:capclose':'Submit the recovered case identifier'};
 if(m.lang&&step===m.steps[1]&&coachSpecs[m.level])return 'Run & validate '+m.lang.toUpperCase()+' code in Code Studio (all required datasets)';
 if(isEvidenceMission(m)&&step===m.steps[1])return 'Use grep to display the Evidence marker line in case'+m.level+'.txt';
 if(isEvidenceMission(m)&&step===m.steps[2])return 'Submit only the identifier from the verified evidence line (submit CODE)';
 return redacted[m.level+':'+step.id]||step.label;
}
function uiSetMarkup(id,html){
 const el=$(id);if(!el)return false;
 if(el._uiMarkup===html)return false;
 el.innerHTML=html;el._uiMarkup=html;return true;
}
function uiObjectives(m){
 const flags=save.states[m.level]||{},next=m.steps.findIndex(step=>!step.test(flags));
 return m.steps.map((step,i)=>{const done=step.test(flags);return '<li class="'+(done?'is-done':i===next?'is-next':'')+'"><span class="check" aria-hidden="true">'+(done?'✓':'○')+'</span><span><span class="ui-sr">'+(done?'Completed. ':i===next?'Next objective. ':'Incomplete. ')+'</span>'+escapeText(uiObjectiveLabel(m,step))+'</span></li>';}).join('');
}
function uiBonus(m){
 const earned=save.bonuses.includes(m.level);
 return '<div class="ui-bonus'+(earned?' is-earned':'')+'"><strong>'+ (earned?'Bonus completed':'Optional bonus')+' · '+uiMoney(m.bonus)+'</strong><br>'+escapeText(m.bonusTitle)+'</div>';
}
function uiHintText(m){
 const flags=save.states[m.level]||{},step=m.steps.findIndex(x=>!x.test(flags));
 if(step<0&&uiBonusHint?.level===m.level)return uiBonusHint.text;
 const h=uxHintCurrent(m,flags);
 return h?.text||'Request a hint for the current objective. Hints do not cost money or time.';
}
function uiNextApp(m){
 if(rcId)rcClose();
 const flags=save.states[m.level]||{};
 if(m.lang&&m.steps.findIndex(x=>!x.test(flags))===1){c8Back();if(studioLang!==m.lang)studioSwitch(m.lang);return 'studio';}return 'game';
}
function uiOpenCurrent(){
 if(!fActive()){setView('campaign');return;}revisit=0;uiChapter='active';uiBonusHint=null;egShowBrief(false);render();
 if(save.completed.length===missions.length)setView('campaign');
 else setView(uiNextApp(active()));
}
function uiSelectMission(n){
 if(!fActive()){setView('campaign');return false;}if(!Number.isInteger(n)||n<1||n>save.level||n>missions.length)return false;
 revisit=n===save.level?0:n;uiBonusHint=null;egShowBrief(false);render();setView(uiNextApp(active()));line('Selected operation: '+missions[n-1].title,'info');return true;
}
function uiQuestStatus(m){return save.completed.includes(m.level)?'Complete':m.level>save.level?'Locked':'Available';}
function uiRenderMission(){
 const m=active(),done=m.steps.filter(x=>x.test(save.states[m.level]||{})).length,completed=save.completed.includes(m.level),bonus=save.bonuses.includes(m.level);
 const status=completed?'Complete':revisit?'Revisit':'Active';
 $('quickHint').textContent=uiHintText(m);
 $('uiContextChapter').textContent='Chapter '+Math.ceil(m.level/4)+' · '+status;
 $('uiContextProgress').setAttribute('aria-valuenow',String(done));$('uiContextProgress').setAttribute('aria-valuemax',String(m.steps.length));
 uiSetMarkup('uiContextObjectives',uiObjectives(m));
 uiSetMarkup('uiContextBonus',uiBonus(m));
 $('uiContextReward').textContent=uxRewardText(m);
 $('finContext').textContent=uxRewardBreakdown(m);
 $('uiContextNextBill').textContent='Day '+fNextBill().day+' · '+fMoney(fNextBill().amount);
 $('uiTerminalMission').textContent='Quest '+m.level+' · '+m.name+' · '+done+'/'+m.steps.length+' objectives';
 const title=completed&&bonus?'Review completed operation':completed?'Revisit unfinished bonus':'Continue operation';
 const detail='<article class="ui-mission"><div class="ui-mission-heading"><span class="ui-kicker">Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' of 20</span><span class="tag '+(completed?'ui-ok':'ui-live')+'">'+status+'</span></div><h3>'+escapeText(m.title)+'</h3><p class="brief">'+escapeText(m.brief||m.desc)+'</p>'+c4Dossier(m)+'<div class="ui-grid"><div class="ui-metric money"><small>Contract settlement</small><b>'+uxRewardText(m)+'</b></div><div class="ui-metric"><small>Virtual duration</small><b>'+uiDayDuration(m.level)+' days</b></div><div class="ui-metric"><small>Objectives</small><b>'+done+'/'+m.steps.length+'</b></div></div>'+(fQuoteSummary(m.level)?'<p class="fin-status" >Settlement: '+fMoney(fQuoteSummary(m.level).net)+' net after '+fMoney(fQuoteSummary(m.level).fee+fQuoteSummary(m.level).rental)+' fees/rental. <button data-ui-mission="finance">Review quote</button></p>':'')+'<ol class="ui-objectives">'+uiObjectives(m)+'</ol>'+uiBonus(m)+'<div class="ui-row"><button type="button" class="ui-action" data-ui-mission="continue">'+title+'</button><button type="button" data-ui-mission="hint">Reveal hint</button>'+(revisit?'<button type="button" data-ui-mission="current">Return to current mission</button>':'')+'</div><div class="ui-hint">'+escapeText(uiHintText(m))+'</div></article>';
 if(uiSetMarkup('taskBoard',detail))$('taskBoard').querySelectorAll('[data-ui-mission]').forEach(x=>{x.onclick=()=>{if(x.dataset.uiMission==='finance'){setView('campaign');return;}if(x.dataset.uiMission==='current'){uiOpenCurrent();return;}if(x.dataset.uiMission==='hint'){hint();uiRenderMission();$('taskBoard').querySelector('[data-ui-mission=hint]')?.focus();return;}setView(uiNextApp(active()));}});
 const chapter=uiChapter==='active'?Math.ceil(m.level/4):Number(uiChapter);
 const visible=missions.filter(x=>Math.ceil(x.level/4)===chapter);
 const list=visible.map(x=>{const stat=uiQuestStatus(x),locked=stat==='Locked',chosen=x.level===m.level,b=save.bonuses.includes(x.level);return '<button type="button" class="ui-quest '+(chosen?'selected':'')+'" data-level="'+x.level+'" '+(locked?'disabled':'')+' '+(chosen?'aria-current="true"':'')+'><span class="ui-quest-top"><span>'+String(x.level).padStart(2,'0')+' · '+escapeText(x.name)+'</span><span class="tag '+(stat==='Complete'?'ui-ok':stat==='Available'?'ui-live':'')+'">'+stat+'</span></span><small>'+(save.completed.includes(x.level)?'Reward received':x.level===save.level?uxRewardText(x):uiMoney(x.pay)+' gross')+' · '+x.steps.length+' objectives'+(stat==='Complete'?(b?' · Bonus complete':' · Bonus available'):'')+'</small></button>';}).join('');
 if(uiSetMarkup('levelList',list))$('levelList').querySelectorAll('[data-level]').forEach(el=>{el.onclick=()=>uiSelectMission(Number(el.dataset.level));});
 $('uiChapterLabel').textContent='Chapter '+chapter+' · '+visible.filter(x=>save.completed.includes(x.level)).length+' / '+visible.length+' complete';
 $('uiChapterSelect').value=uiChapter;
}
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
 netDraw();c4MapRender();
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

function uiRenderHome(){
 const m=missions[save.level-1],finished=save.completed.length===missions.length;
 $('uiHomeKicker').textContent=finished?'Campaign operations complete':'Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' / 20';
 $('uiHomeTitle').textContent=save.won?'GHOST investigation complete':finished?'Finish the GHOST investigation':m.title;
 $('uiHomeDesc').textContent=finished?'Review the evidence, remaining bonuses and detective hiring requirements.':m.desc;
 $('uiResumeMission').textContent=fStage().status==='bankrupt'?'Review bankruptcy':finished?'Open investigation':'Continue mission';
 $('uiHomeReward').textContent=finished?'$40,000 target':uxRewardText(m);
 $('uxHomeQuote').textContent=finished?'':uxRewardBreakdown(m);
 $('uiHomeCash').textContent=uiMoney(save.cash);
 $('uiHomeQuest').textContent=save.completed.length+' / 20';
 $('uiHomeExpense').textContent=fMoney(fNextBill().amount);
 $('uiHomeExpenseDate').textContent='Day '+uiNextBillDay();
 $('uiHomeDay').textContent='Day '+save.day;
 $('uiFirstGuide').hidden=save.level>2;
 $('uiHeaderDay').textContent='Day '+save.day;
 $('uiHeaderQuest').textContent=save.completed.length+'/20';
 $('osSummary').textContent='Week '+(Math.floor(save.day/7)+1)+' · Operator '+operatorAlias;
 $('uiProfileRank').textContent=$('rank').textContent;
 netRender();
}
function uiRenderAll(){
 const m=active(),r=fStage(),quote=fQuoteSummary(m.level);
 p7Refresh('mission',[save,save.finance,r.mode,r.market,revisit,uiChapter,uiBonusHint,
  m.level,save.level,save.completed.join(','),save.bonuses.join(','),JSON.stringify(save.states[m.level]||{}),
  quote?.fee,quote?.rental,quote?.p.rentalAccepted],uiRenderMission);
 p7Refresh('home',[save,save.finance,r.mode,r.market,save.cash,save.day,save.level,
  save.completed.join(','),save.won,save.rep,operatorAlias,fQuoteSummary()?.net],uiRenderHome);
 uiStudioState();fMissionContext();c7RelayRender();c8FilmSelect();obRender();egRefresh();p7Refresh('immersion',[save,save.completed.join(','),save.bonuses.join(',')],imRefresh);
 }
function uiRenderDock(){
 const dock=$('osDock');dock.replaceChildren();
 for(const id of osOpen){
  const button=osButton(osApps[id],()=>setView(id));button.classList.add('openapp');
  button.setAttribute('aria-label',osApps[id]+(save.currentView===id?' — active application':' — open application'));
  if(save.currentView===id){button.classList.add('focusapp');button.setAttribute('aria-current','page');}
  dock.append(button);
 }
}
function uiMarkNav(view){
 document.body.dataset.qeWork=(view==='game'||view==='studio')?'true':'false';
 const core=['desktop','game','tasks','studio','campaign'];
 document.querySelectorAll('[data-ui-primary]').forEach(el=>{
  const id=el.dataset.uiPrimary,selected=id===view||(id==='desktop'&&view==='tasks'&&el.dataset.uiMobile==='1');
  el.classList.toggle('active',selected);if(selected)el.setAttribute('aria-current','page');else el.removeAttribute?.('aria-current');
 });
 document.querySelectorAll('[data-ui-apps]').forEach(el=>{const selected=!core.includes(view);el.classList.toggle('active',selected);if(selected)el.setAttribute('aria-current','page');else el.removeAttribute?.('aria-current');});
}
function uiFocusView(view){
 if($('story05').open||!$('story05').hidden||$('accountDialog').open||$('uiAppsDialog').open||$('uiNoticeDialog').open)return;
 const t=$(view);if(!t)return;
 const title=t.querySelector('.osbar strong');
 if(title)title.focus({preventScroll:true});else t.focus?.({preventScroll:true});
 // Avoid automatically raising the mobile keyboard on app changes.
 if(view==='game'&&!osMobile.matches)$('command').focus({preventScroll:true});
}
function uiClampWindow(el){
 if(!el.classList.contains('osfloat')||el.classList.contains('osmax')||el.classList.contains('osleft')||el.classList.contains('osright'))return;
 const r=el.getBoundingClientRect?.();if(!r)return;
 if(r.width>innerWidth-20)el.style.width=Math.max(280,innerWidth-20)+'px';
 if(r.height>innerHeight-30)el.style.height=Math.max(150,innerHeight-30)+'px';
 el.style.left=Math.max(0,Math.min(innerWidth-Math.min(r.width,innerWidth),r.left))+'px';
 el.style.top=Math.max(0,Math.min(innerHeight-64,r.top))+'px';
}
function uiNavigate(view,options={}){
 if(!Object.prototype.hasOwnProperty.call(osApps,view))return;
 const previous=save.currentView;if(view!=='game')c8CloseComplete();if(previous==='academy'&&view!=='academy'&&acdBusy)acdStop('Practice stopped when you left the academy.');
 if(osMobile.matches){document.querySelectorAll('.osfloat').forEach(el=>uiResetWindow(el));}
 const el=$(view);if(!el)return;
 if(!el.classList.contains('osfloat'))uiDocked=view;else if(uiDocked===view)uiDocked=view==='desktop'?'game':'desktop';
 osOpen.add(view);coreView(view);
 document.querySelectorAll('.screenview').forEach(x=>x.classList.toggle('ui-underlay',!osMobile.matches&&el.classList.contains('osfloat')&&x.id===uiDocked&&x.id!==view&&!x.classList.contains('osfloat')));
 if(el.classList.contains('osfloat')){el.style.zIndex=++osZ;uiClampWindow(el);}
 uiRenderDock();uiMarkNav(view);osRefresh(view);if(view==='academy')acdOpen();c7RelayRender();obRender();imRenderArchive();
 document.querySelectorAll('.screenview').forEach(x=>{const title=x.querySelector('.osbar strong');if(title)title.setAttribute('data-window-active',x.id===view?'true':'false');});
 if(options.focus!==false)uiFocusView(view);
 if(previous!==view&&options.focus!==false&&typeof window.scrollTo==='function'&&!$('story05').open&&!osMobile.matches)window.scrollTo({top:0,behavior:'instant'});
 if(previous!==view&&osMobile.matches&&typeof window.scrollTo==='function')window.scrollTo({top:0,behavior:'instant'});
}
function uiResetWindow(el){
 for(const cl of ['osfloat','osmax','osleft','osright','ui-underlay'])el.classList.remove(cl);
 for(const key of ['left','top','width','height','zIndex'])el.style[key]='';
 const f=el.querySelector('[data-win=float]');if(f){f.textContent='Float';f.setAttribute('aria-label','Float '+osApps[el.id]);f.setAttribute('aria-pressed','false');}const m=el.querySelector('[data-win=max]');if(m){m.textContent='Maximize';m.setAttribute('aria-label','Maximize '+osApps[el.id]);m.setAttribute('aria-pressed','false');}
}
function uiWindowMode(id,mode){
 const el=$(id);if(osMobile.matches||!el)return false;
 if(mode==='dock'||(mode==='float'&&el.classList.contains('osfloat'))){uiResetWindow(el);setView(id);return true;}
 if(mode==='max'&&el.classList.contains('osmax')){uiResetWindow(el);setView(id);return true;}
 for(const name of ['osmax','osleft','osright'])el.classList.remove(name);
 el.classList.add('osfloat');
 if(mode==='max')el.classList.add('osmax');if(mode==='left')el.classList.add('osleft');if(mode==='right')el.classList.add('osright');
 const f=el.querySelector('[data-win=float]');if(f){f.textContent='Dock';f.setAttribute('aria-label','Dock '+osApps[id]);f.setAttribute('aria-pressed','true');}
 const max=el.querySelector('[data-win=max]');if(max){max.textContent=mode==='max'?'Restore':'Maximize';max.setAttribute('aria-label',max.textContent+' '+osApps[id]);max.setAttribute('aria-pressed',String(mode==='max'));}
 setView(id);return true;
}
function uiCloseWindow(id,close=true){
 const el=$(id);uiResetWindow(el);
 if(close)osOpen.delete(id);
 if(uiDocked===id)uiDocked='desktop';
 if(save.currentView===id)setView(id==='desktop'?'game':'desktop');else uiRenderDock();
}
function uiInitWindows(){
 for(const [id,label] of Object.entries(osApps)){
  if(['filemanager','securechat','academy','upgrades','contracts','feed','bank'].includes(id))$('osDesktopGrid').append(osButton(label,()=>setView(id)));
  const el=$(id),bar=document.createElement('header');bar.className='osbar';
  const title=document.createElement('strong');title.textContent=label;title.setAttribute('role','heading');title.setAttribute('aria-level','2');title.setAttribute('tabindex','-1');
  const controls=document.createElement('div');controls.className='window-actions';
  const control=(name,caption,fn)=>{const button=osButton(caption,fn);button.dataset.win=name;button.setAttribute('aria-label',caption+' '+label);return button;};
  const float=control('float','Float',()=>uiWindowMode(id,'float'));float.setAttribute('aria-pressed','false');
  const max=control('max','Maximize',()=>uiWindowMode(id,'max'));max.setAttribute('aria-pressed','false');
  controls.append(float,max,control('left','Snap left',()=>uiWindowMode(id,'left')),control('right','Snap right',()=>uiWindowMode(id,'right')),control('min','Minimize',()=>uiCloseWindow(id,false)),control('close','Close',()=>uiCloseWindow(id,true)));
  bar.append(title,controls);el.prepend(bar);let drag=null;
  title.addEventListener('pointerdown',e=>{if(!el.classList.contains('osfloat')||osMobile.matches||el.classList.contains('osmax')||el.classList.contains('osleft')||el.classList.contains('osright'))return;const r=el.getBoundingClientRect();drag=[e.clientX-r.left,e.clientY-r.top];title.setPointerCapture(e.pointerId);el.style.zIndex=++osZ;});
  title.addEventListener('pointermove',e=>{if(!drag)return;const r=el.getBoundingClientRect();el.style.left=Math.max(0,Math.min(innerWidth-Math.min(r.width,innerWidth),e.clientX-drag[0]))+'px';el.style.top=Math.max(0,Math.min(innerHeight-64,e.clientY-drag[1]))+'px';});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])title.addEventListener(ev,()=>{drag=null;uiClampWindow(el);});
  el.addEventListener('focusin',()=>{if(el.classList.contains('osfloat')&&save.currentView!==id)setView(id,{focus:false});});
  el.addEventListener('pointerdown',()=>{if(el.classList.contains('osfloat')&&save.currentView!==id)setView(id,{focus:false});});
 }
}
function uiRenderApps(query=''){
 const q=query.trim().toLowerCase(),host=$('uiAppGroups');host.replaceChildren();
 for(const [title,entries] of uiGroups){
  const filtered=entries.filter(([id,label])=>(id+' '+label+' '+title).toLowerCase().includes(q));
  if(!filtered.length)continue;
  const section=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div');heading.textContent=title;grid.className='ui-app-group';
  for(const [id,label] of filtered){const button=osButton(label,()=>{uiCloseDialog('uiAppsDialog',false);setView(id);});grid.append(button);}
  section.append(heading,grid);host.append(section);
 }
 if(!host.children.length){const p=document.createElement('p');p.textContent='No matching applications.';host.append(p);}
}
function uiOpenDialog(id){
 const dialog=$(id);if(dialog.open)return;
 uiDialogReturn=document.activeElement||null;
 dialog.showModal();
 if(id==='uiAppsDialog'){$('uiAppSearch').value='';uiRenderApps();$('uiAppSearch').focus();}
 else $('uiNoticeClose').focus();
}
function uiCloseDialog(id,restore=true){
 const dialog=$(id);if(dialog.open)dialog.close();
 if(restore&&uiDialogReturn?.isConnected!==false)uiDialogReturn?.focus?.({preventScroll:true});
 uiDialogReturn=null;
}
function uiRenderNotices(){
 $('uiNoticeCount').textContent=String(uiUnread);
 $('uiNoticeBell').setAttribute('aria-label','Activity and notifications, '+uiUnread+' unread');
 uiSetMarkup('uiNoticeList',uiNotices.length?[...uiNotices].reverse().map(n=>'<li><strong>'+escapeText(n.title)+'</strong><p>'+escapeText(n.message)+'</p><small>Virtual day '+n.day+'</small></li>').join(''):'<li>No recent notifications.</li>');
}
function uiToast(title,message,type='mission'){
 const stack=$('toastStack');if(!stack)return;
 uiNotices.push({title,message,type,day:save.day});if(uiNotices.length>30)uiNotices.shift();
 uiUnread=Math.min(99,uiUnread+1);uiRenderNotices();
 // Keep an actual settlement visible while the next operation and bonus
 // arrive in the same synchronous command. The bell retains every message.
 if(type==='settlement')for(const previous of [...stack.children])if(previous.dataset.noticeType==='settlement')previous.remove();
 const el=document.createElement('div');el.className='toast '+(type==='bonus'?'bonus':type==='settlement'?'notice-settlement':'');el.dataset.noticeType=type;
 const strong=document.createElement('strong');strong.textContent=title;const body=document.createElement('div');body.textContent=message;el.append(strong,body);stack.append(el);
 while(stack.children.length>2){const first=[...stack.children].find(x=>x.dataset.noticeType!=='settlement')||stack.firstElementChild;if(!first)break;const length=stack.children.length;first.remove();if(stack.children.length===length)break;}
 setTimeout(()=>el.remove(),6100);
}
function uiResetPresentation(){
 if(acdBusy)acdStop('Runtime reset');p9Reset();
 coachReset();
 p7ViewKeys.clear();egReset();imReset();$('c8ChapterSelect')._p7Unlocked=undefined;
 c8ResetUI();c7RelayReset();fRecoverySelected='';fRecoveryMessage='';fBankMessage='';fFinanceMessage='';rcResetAll();$('finRepayAmount').value='';netReset();
 uiChapter='active';uiDocked='desktop';uiBonusHint=null;uiNotices=[];uiUnread=0;uiRenderNotices();
}
function uiApplyPrefs(write=false){
 const ds=document.body.dataset;ds.uiScale=uiPrefs.scale;ds.uiMotion=uiPrefs.motion;ds.uiTicker=uiPrefs.ticker;ds.qeContrast=uiPrefs.contrast;ds.qeFocus=String(uiPrefs.focus);ds.qeWrap=String(uiPrefs.wrap);
 $('qeContrast').value=uiPrefs.contrast;$('qeFocusPref').checked=uiPrefs.focus;$('qeWrap').checked=uiPrefs.wrap;
 for(const id of ['qeTermFocus','qeCodeFocus'])$(id).setAttribute('aria-pressed',String(uiPrefs.focus));
 $('uiScale').value=uiPrefs.scale;$('uiMotion').value=uiPrefs.motion;$('uiTicker').value=uiPrefs.ticker;$('uiCodeTab').checked=uiPrefs.codeTab;
 const paused=uiPrefs.ticker==='paused';$('uiTickerToggle').textContent=paused?'Resume feed':'Pause feed';$('uiTickerToggle').setAttribute('aria-pressed',String(paused));
 $('storyMotion').textContent=uiPrefs.motion==='reduce'?'Use system motion setting':'Reduce motion';
 if(write){try{localStorage.setItem(UI_PREF_KEY,JSON.stringify(uiPrefs));$('uiPrefsStatus').textContent='Display preferences saved on this device.'}catch{$('uiPrefsStatus').textContent='Display preferences applied for this session.'}}
}
function uiSetMotion(value){
 uiPrefs.motion=value;uiApplyPrefs(true);c8FilmMotion();
 stopMatrix();startMatrix();
}
function uiStudioState(){
 coachRender();
 $('stStarter').hidden=!active().lang;
 $('stPy').setAttribute('aria-pressed',String(studioLang==='python'));$('stSql').setAttribute('aria-pressed',String(studioLang==='sql'));
}
function uiInsert(el,text){
 const start=typeof el.selectionStart==='number'?el.selectionStart:el.value.length,end=typeof el.selectionEnd==='number'?el.selectionEnd:start;
 if(typeof el.setRangeText==='function')el.setRangeText(text,start,end,'end');else el.value=el.value.slice(0,start)+text+el.value.slice(end);
 el.focus();if(el.id==='stCode')studioSave();if(el.id==='command'){c8Dismissed=false;c8ShowComplete();}
}
const uiCommands=['help','pwd','ls','cd','cat','grep','find','scan','connect','analyze','submit','isolate','hint','tasks','contracts','status','whoami','history','sql','python','man','clear'];
function uiCompleteCommand(){c8CompleteButton();}
function uiHistory(direction){
 historyCursor=Math.max(0,Math.min(save.commands.length,historyCursor+direction));const input=$('command');input.value=save.commands[historyCursor]||'';c8CloseComplete();input.focus();
}
function uiStoryOpen(){
 const dialog=$('story05');if(!dialog.open){uiStoryReturn=document.activeElement||null;dialog.hidden=false;dialog.showModal();document.body.dataset.p10Story='true';imSyncAudio();}
 $('storyNext').focus();
 $('storySkip').hidden=!storyQueue.length;
}
function uiStoryClose(restore=true){
 c7StoryLeave();const dialog=$('story05');if(dialog.open)dialog.close();dialog.hidden=true;document.body.dataset.p10Story='false';stopMatrix();
 if(restore){if(uiStoryReturn?.isConnected!==false&&uiStoryReturn?.getClientRects?.().length)uiStoryReturn?.focus?.();else uiFocusView(save.currentView);}
 uiStoryReturn=null;if(restore)c7RelayRender(true);obFinishIntro(restore);imSyncAudio();
}
function uiInit(){
 c8InitLibrary();c8AutocompleteInit();c8FilmInit();c7RelayInit();c7StoryInit();fInitUI();obInit();egInit();imInit();
 rcInit();
 netInit();
 uiApplyPrefs();uiMarkNav(save.currentView);
 $('uiResumeMission').onclick=uiOpenCurrent;$('uxResume').onclick=uiOpenCurrent;
 $('uiAppSearch').oninput=e=>uiRenderApps(e.target.value);
 $('uiAppsClose').onclick=()=>uiCloseDialog('uiAppsDialog');
 $('uiNoticeClose').onclick=()=>uiCloseDialog('uiNoticeDialog');
 $('uiNoticeBell').onclick=()=>{uiUnread=0;uiRenderNotices();uiOpenDialog('uiNoticeDialog');};
 $('uiNoticeClear').onclick=()=>{uiNotices=[];uiUnread=0;uiRenderNotices();};
 for(const id of ['uiAppsDialog','uiNoticeDialog'])$(id).addEventListener('cancel',e=>{e.preventDefault();uiCloseDialog(id);});
 document.querySelectorAll('[data-ui-apps]').forEach(b=>b.onclick=()=>uiOpenDialog('uiAppsDialog'));
 $('uiChapterSelect').onchange=e=>{uiChapter=e.target.value;uiRenderMission();};
 $('uiCurrentMission').onclick=uiOpenCurrent;
 $('uiContextGo').onclick=()=>setView('tasks');
 $('uiTerminalTasks').onclick=()=>setView('tasks');
 $('uiTerminalHint').onclick=()=>{hint();uiRenderMission();};
 $('uiTermComplete').onclick=uiCompleteCommand;$('uiTermPrev').onclick=()=>uiHistory(-1);$('uiTermNext').onclick=()=>uiHistory(1);
 document.querySelectorAll('[data-ui-insert]').forEach(b=>b.onclick=()=>uiInsert($('command'),b.dataset.uiInsert));
 document.querySelectorAll('[data-ui-code]').forEach(b=>b.onclick=()=>uiInsert($('stCode'),b.dataset.uiCode==='indent'?'    ':b.dataset.uiCode));
 $('qeContrast').onchange=e=>{uiPrefs.contrast=e.target.value==='high'?'high':'standard';uiApplyPrefs(true);};
 $('qeFocusPref').onchange=e=>{uiPrefs.focus=!!e.target.checked;uiApplyPrefs(true);};
 $('qeWrap').onchange=e=>{uiPrefs.wrap=!!e.target.checked;uiApplyPrefs(true);};
 for(const id of ['qeTermFocus','qeCodeFocus'])$(id).onclick=()=>{uiPrefs.focus=!uiPrefs.focus;uiApplyPrefs(true);};
 $('qeFollow').onclick=()=>{qeFollowOutput=!qeFollowOutput;$('qeFollow').setAttribute('aria-pressed',String(qeFollowOutput));if(qeFollowOutput)$('terminal').scrollTop=$('terminal').scrollHeight;};
 $('qeLatest').onclick=()=>{$('terminal').scrollTop=$('terminal').scrollHeight;};
 $('qeClearDraft').onclick=()=>{$('command').value='';c8CloseComplete();historyCursor=save.commands.length;$('command').focus();};
 $('uiScale').onchange=e=>{uiPrefs.scale=e.target.value;uiApplyPrefs(true);};
 $('uiMotion').onchange=e=>uiSetMotion(e.target.value);
 $('uiTicker').onchange=e=>{uiPrefs.ticker=e.target.value;uiApplyPrefs(true);};
 $('uiCodeTab').onchange=e=>{uiPrefs.codeTab=e.target.checked;uiApplyPrefs(true);};
 $('uiTickerToggle').onclick=()=>{uiPrefs.ticker=uiPrefs.ticker==='paused'?'live':'paused';uiApplyPrefs(true);};
 $('storyMotion').onclick=()=>uiSetMotion(uiPrefs.motion==='reduce'?'system':'reduce');
 $('storySkip').onclick=()=>{for(const n of storyQueue)if(!save.seen.includes(n))save.seen.push(n);storyQueue=[];persist();uiStoryClose();};
 $('story05').addEventListener('cancel',e=>{e.preventDefault();$('storyNext').onclick();});
 $('uiResetDisplay').onclick=()=>{uiPrefs={...uiDefaults};uiApplyPrefs(true);};
 // Keyboard users always have a route out of the editor. Escape toggles off Tab indentation for this device.
 $('stCode').addEventListener('keydown',e=>{if(e.key==='Escape'&&uiPrefs.codeTab){uiPrefs.codeTab=false;uiApplyPrefs(true);$('stStatus').textContent='Tab now moves focus. Use the Indent button or Ctrl+].';}});
 window.addEventListener('resize',()=>{if(!osMobile.matches)document.querySelectorAll('.osfloat').forEach(uiClampWindow);});
 uiRenderNotices();
}

