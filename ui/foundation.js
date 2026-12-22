// NULL//OS Stage 4A. Presentation-only state; the campaign/save schema is untouched.
const UI_PREF_KEY='nullaccess_07_ui_device';
const uiDefaults={scale:'100',motion:'system',ticker:'live',codeTab:false};
let uiPrefs={...uiDefaults};
try{const p=JSON.parse(localStorage.getItem(UI_PREF_KEY)||'null');if(p&&typeof p==='object'){if(['100','115','130','150'].includes(p.scale))uiPrefs.scale=p.scale;if(['system','reduce'].includes(p.motion))uiPrefs.motion=p.motion;if(['live','paused'].includes(p.ticker))uiPrefs.ticker=p.ticker;if(typeof p.codeTab==='boolean')uiPrefs.codeTab=p.codeTab;}}catch{}
const uiGroups=[
 ['Operations',[['desktop','Mission Control'],['game','Terminal'],['tasks','Missions'],['contracts','Contracts']]],
 ['Investigation',[['campaign','Investigation & Finance'],['mailbox','Mission Mailbox'],['securechat','Secure Chat']]],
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
 const redacted={'2:answer':'Submit the suspicious account you identify','4:submit':'Submit the recovered key label','5:resolve':'Submit the incident identifier','10:capclose':'Submit the recovered case identifier'};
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
 if(uiBonusHint?.level===m.level)return uiBonusHint.text;
 const idx=save.states[m.level]?.hintIndex||0;
 return idx>0?m.hint[Math.min(idx-1,m.hint.length-1)]:'Request a hint when you need one. Hints do not cost money or time.';
}
function uiNextApp(m){
 const flags=save.states[m.level]||{};
 if(m.lang&&m.steps.findIndex(x=>!x.test(flags))===1){if(studioLang!==m.lang)studioSwitch(m.lang);return 'studio';}return 'game';
}
function uiOpenCurrent(){
 revisit=0;uiChapter='active';uiBonusHint=null;render();
 if(save.completed.length===missions.length)setView('campaign');
 else setView(uiNextApp(active()));
}
function uiSelectMission(n){
 if(!Number.isInteger(n)||n<1||n>save.level||n>missions.length)return false;
 revisit=n===save.level?0:n;uiBonusHint=null;render();setView(uiNextApp(active()));line('Selected operation: '+missions[n-1].title,'info');return true;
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
 $('uiContextReward').textContent=uiMoney(m.pay);
 $('uiContextNextBill').textContent='Day '+uiNextBillDay()+' · $850';
 $('uiTerminalMission').textContent='Quest '+m.level+' · '+m.name+' · '+done+'/'+m.steps.length+' objectives';
 const title=completed&&bonus?'Review completed operation':completed?'Revisit unfinished bonus':'Continue operation';
 const detail='<article class="ui-mission"><div class="ui-mission-heading"><span class="ui-kicker">Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' of 20</span><span class="tag '+(completed?'ui-ok':'ui-live')+'">'+status+'</span></div><h3>'+escapeText(m.title)+'</h3><p class="brief">'+escapeText(m.brief||m.desc)+'</p><div class="ui-grid"><div class="ui-metric money"><small>Core reward</small><b>'+uiMoney(m.pay)+'</b></div><div class="ui-metric"><small>Virtual duration</small><b>'+uiDayDuration(m.level)+' days</b></div><div class="ui-metric"><small>Objectives</small><b>'+done+'/'+m.steps.length+'</b></div></div><ol class="ui-objectives">'+uiObjectives(m)+'</ol>'+uiBonus(m)+'<div class="ui-row"><button type="button" class="ui-action" data-ui-mission="continue">'+title+'</button><button type="button" data-ui-mission="hint">Reveal hint</button>'+(revisit?'<button type="button" data-ui-mission="current">Return to current mission</button>':'')+'</div><div class="ui-hint">'+escapeText(uiHintText(m))+'</div></article>';
 if(uiSetMarkup('taskBoard',detail))$('taskBoard').querySelectorAll('[data-ui-mission]').forEach(x=>{x.onclick=()=>{if(x.dataset.uiMission==='current'){uiOpenCurrent();return;}if(x.dataset.uiMission==='hint'){hint();uiRenderMission();$('taskBoard').querySelector('[data-ui-mission=hint]')?.focus();return;}setView(uiNextApp(active()));}});
 const chapter=uiChapter==='active'?Math.ceil(m.level/4):Number(uiChapter);
 const visible=missions.filter(x=>Math.ceil(x.level/4)===chapter);
 const list=visible.map(x=>{const stat=uiQuestStatus(x),locked=stat==='Locked',chosen=x.level===m.level,b=save.bonuses.includes(x.level);return '<button type="button" class="ui-quest '+(chosen?'selected':'')+'" data-level="'+x.level+'" '+(locked?'disabled':'')+' '+(chosen?'aria-current="true"':'')+'><span class="ui-quest-top"><span>'+String(x.level).padStart(2,'0')+' · '+escapeText(x.name)+'</span><span class="tag '+(stat==='Complete'?'ui-ok':stat==='Available'?'ui-live':'')+'">'+stat+'</span></span><small>'+uiMoney(x.pay)+' · '+x.steps.length+' objectives'+(stat==='Complete'?(b?' · Bonus complete':' · Bonus available'):'')+'</small></button>';}).join('');
 if(uiSetMarkup('levelList',list))$('levelList').querySelectorAll('[data-level]').forEach(el=>{el.onclick=()=>uiSelectMission(Number(el.dataset.level));});
 $('uiChapterLabel').textContent='Chapter '+chapter+' · '+visible.filter(x=>save.completed.includes(x.level)).length+' / '+visible.length+' complete';
 $('uiChapterSelect').value=uiChapter;
}
function uiRenderHome(){
 const m=missions[save.level-1],finished=save.completed.length===missions.length;
 $('uiHomeKicker').textContent=finished?'Campaign operations complete':'Chapter '+Math.ceil(m.level/4)+' · Quest '+m.level+' / 20';
 $('uiHomeTitle').textContent=save.won?'GHOST investigation complete':finished?'Finish the GHOST investigation':m.title;
 $('uiHomeDesc').textContent=finished?'Review the evidence, remaining bonuses and detective hiring requirements.':m.desc;
 $('uiResumeMission').textContent=finished?'Open investigation':'Continue mission';
 $('uiHomeReward').textContent=finished?'$40,000 target':uiMoney(m.pay)+' reward';
 $('uiHomeCash').textContent=uiMoney(save.cash);
 $('uiHomeQuest').textContent=save.completed.length+' / 20';
 $('uiHomeExpense').textContent='$850';
 $('uiHomeExpenseDate').textContent='Day '+uiNextBillDay();
 $('uiHomeDay').textContent='Day '+save.day;
 $('uiFirstGuide').hidden=save.level>2;
 $('uiHeaderDay').textContent='Day '+save.day;
 $('uiHeaderQuest').textContent=save.completed.length+'/20';
 $('osSummary').textContent='Week '+(Math.floor(save.day/7)+1)+' · Operator '+operatorAlias;
 $('uiProfileRank').textContent=$('rank').textContent;
}
function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();}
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
 const previous=save.currentView;
 if(osMobile.matches){document.querySelectorAll('.osfloat').forEach(el=>uiResetWindow(el));}
 const el=$(view);if(!el)return;
 if(!el.classList.contains('osfloat'))uiDocked=view;else if(uiDocked===view)uiDocked=view==='desktop'?'game':'desktop';
 osOpen.add(view);coreView(view);
 document.querySelectorAll('.screenview').forEach(x=>x.classList.toggle('ui-underlay',!osMobile.matches&&el.classList.contains('osfloat')&&x.id===uiDocked&&x.id!==view&&!x.classList.contains('osfloat')));
 if(el.classList.contains('osfloat')){el.style.zIndex=++osZ;uiClampWindow(el);}
 uiRenderDock();uiMarkNav(view);osRefresh(view);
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
  if(['filemanager','securechat','academy','upgrades','contracts','feed'].includes(id))$('osDesktopGrid').append(osButton(label,()=>setView(id)));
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
 const el=document.createElement('div');el.className='toast '+(type==='bonus'?'bonus':'');
 const strong=document.createElement('strong');strong.textContent=title;const body=document.createElement('div');body.textContent=message;el.append(strong,body);stack.append(el);
 while(stack.children.length>2){const first=stack.firstElementChild;if(!first)break;first.remove();}
 setTimeout(()=>el.remove(),6100);
}
function uiResetPresentation(){
 uiChapter='active';uiDocked='desktop';uiBonusHint=null;uiNotices=[];uiUnread=0;uiRenderNotices();
}
function uiApplyPrefs(write=false){
 const ds=document.body.dataset;ds.uiScale=uiPrefs.scale;ds.uiMotion=uiPrefs.motion;ds.uiTicker=uiPrefs.ticker;
 $('uiScale').value=uiPrefs.scale;$('uiMotion').value=uiPrefs.motion;$('uiTicker').value=uiPrefs.ticker;$('uiCodeTab').checked=uiPrefs.codeTab;
 const paused=uiPrefs.ticker==='paused';$('uiTickerToggle').textContent=paused?'Resume feed':'Pause feed';$('uiTickerToggle').setAttribute('aria-pressed',String(paused));
 $('storyMotion').textContent=uiPrefs.motion==='reduce'?'Use system motion setting':'Reduce motion';
 if(write){try{localStorage.setItem(UI_PREF_KEY,JSON.stringify(uiPrefs));$('uiPrefsStatus').textContent='Display preferences saved on this device.'}catch{$('uiPrefsStatus').textContent='Display preferences applied for this session.'}}
}
function uiSetMotion(value){
 uiPrefs.motion=value;uiApplyPrefs(true);
 if(!$('story05').hidden){cancelAnimationFrame(matrixFrame);if(value!=='reduce')startMatrix();}
}
function uiStudioState(){
 $('stPy').setAttribute('aria-pressed',String(studioLang==='python'));$('stSql').setAttribute('aria-pressed',String(studioLang==='sql'));
}
function uiInsert(el,text){
 const start=typeof el.selectionStart==='number'?el.selectionStart:el.value.length,end=typeof el.selectionEnd==='number'?el.selectionEnd:start;
 if(typeof el.setRangeText==='function')el.setRangeText(text,start,end,'end');else el.value=el.value.slice(0,start)+text+el.value.slice(end);
 el.focus();if(el.id==='stCode')studioSave();
}
const uiCommands=['help','pwd','ls','cd','cat','grep','find','scan','connect','analyze','submit','isolate','hint','tasks','contracts','status','whoami','history','sql','python','man','clear'];
function uiCompleteCommand(){
 const input=$('command'),word=input.value.trim(),matches=uiCommands.filter(x=>x.startsWith(word.toLowerCase()));
 if(matches.length===1){input.value=matches[0]+' ';$('uiCommandHelp').textContent='Completed command. Add any required arguments.';}
 else $('uiCommandHelp').textContent=matches.length?'Matching commands: '+matches.slice(0,10).join(', ')+(matches.length>10?' …':''):'No matching command. Open the Dictionary for syntax.';
 input.focus();
}
function uiHistory(direction){
 historyCursor=Math.max(0,Math.min(save.commands.length,historyCursor+direction));const input=$('command');input.value=save.commands[historyCursor]||'';input.focus();
}
function uiStoryOpen(){
 const dialog=$('story05');if(!dialog.open){uiStoryReturn=document.activeElement||null;dialog.hidden=false;dialog.showModal();}
 $('storyNext').focus();
 $('storySkip').hidden=!storyQueue.length;
}
function uiStoryClose(restore=true){
 const dialog=$('story05');if(dialog.open)dialog.close();dialog.hidden=true;cancelAnimationFrame(matrixFrame);
 if(restore){if(uiStoryReturn?.isConnected!==false&&uiStoryReturn?.getClientRects?.().length)uiStoryReturn?.focus?.();else uiFocusView(save.currentView);}
 uiStoryReturn=null;
}
function uiInit(){
 uiApplyPrefs();uiMarkNav(save.currentView);
 $('uiResumeMission').onclick=uiOpenCurrent;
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
