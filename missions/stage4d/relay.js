// Device-only presentation state. No campaign or cloud schema changes.
const C7_PREF='nullaccess_07_relay_device';
let c7Prefs={guidance:'auto',autoVoice:false,collapsed:null};
try{const raw=JSON.parse(localStorage.getItem(C7_PREF)||'null');if(raw){if(['auto','guided','brief'].includes(raw.guidance))c7Prefs.guidance=raw.guidance;if(typeof raw.autoVoice==='boolean')c7Prefs.autoVoice=raw.autoVoice;if(typeof raw.collapsed==='boolean')c7Prefs.collapsed=raw.collapsed;}}catch{}
let c7RelayKey='',c7RelayMessage='',c7RelayHintKey='',c7VoiceArmed=false,c7AudioOwner='',c7VoiceSerial=0;
function c7SavePrefs(){try{localStorage.setItem(C7_PREF,JSON.stringify(c7Prefs));}catch{}}
function c7IsGuided(){return c7Prefs.guidance==='guided'||(c7Prefs.guidance==='auto'&&c7Mode()==='assisted');}
function c7VoiceAvailable(){return !!window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function';}
function c7CancelVoice(owner=null){if(owner&&c7AudioOwner!==owner)return;++c7VoiceSerial;if(c7AudioOwner&&c7VoiceAvailable())try{window.speechSynthesis.cancel()}catch{}c7AudioOwner='';}
function c7Speak(text,owner,onDone=()=>{}){
 if(!c7VoiceAvailable())return false;
 c7CancelVoice();const serial=++c7VoiceSerial;try{
  const synth=window.speechSynthesis,u=new window.SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.96;u.pitch=1;
  const voices=synth.getVoices?.()||[],voice=voices.find(v=>/^en/i.test(v.lang)&&/samantha|jenny|aria|zira|karen/i.test(v.name))||voices.find(v=>/^en-US/i.test(v.lang));
  if(voice)u.voice=voice;c7AudioOwner=owner;
  const finish=ok=>{if(serial!==c7VoiceSerial)return;c7AudioOwner='';onDone(ok);};
  u.onend=()=>finish(true);u.onerror=()=>finish(false);synth.speak(u);return true;
 }catch{c7AudioOwner='';return false}
}
const c7Commands={
 1:['pwd','ls','cat welcome.txt'],2:['cat /var/log/access.log','grep failed /var/log/access.log','submit '],
 3:['scan training-node','connect training-node','cat /etc/banner.txt'],4:['analyze app.conf','grep ','submit '],
 5:['cat incident.txt','isolate ','submit '],6:['sql SELECT * FROM users',"sql SELECT * FROM users WHERE status = 'failed'","sql SELECT * FROM users WHERE account_state = 'locked'"],
 7:['python summarize_logs.py','python top_account.py'],8:['sql SELECT * FROM transactions',"sql SELECT * FROM transactions WHERE flagged = 'yes' AND amount > 1000"],
 9:['python risk_score.py','python explain_risk.py'],10:["sql SELECT * FROM users WHERE account_state = 'locked'",'python correlate_case.py','submit ']
};
function c7MissionAction(m,index){
 if(index<0)return null;if(m.level>=11){if(index===0)return {kind:'command',value:'cat '+m.path};if(index===1)return m.lang?{kind:'studio',value:'Open Code Studio'}:{kind:'command',value:'grep '};if(index===2)return {kind:'command',value:'submit '};}
 const value=c7Commands[m.level]?.[index];return value?{kind:'command',value}:null;
}
function c7RelayState(){
 if(save.won)return {key:'won',title:'Investigation complete',progress:'Campaign complete',next:'GHOST has been located. Review your investigation report.',action:null};
 if(!fActive())return {key:'bankrupt',title:'Financial distress',progress:'Campaign paused',next:'Open Finance to restore an available chapter checkpoint.',action:{kind:'finance',value:'Open Finance'}};
 if(rcId&&save.currentView==='studio'&&Object.hasOwn(rcCases,rcId)){
  const c=rcCases[rcId],pass=rcProofCurrent(),next=pass?'Coding validation passed. Review the forecast and settle when ready.':rcBusy?'Your code is being tested on isolated datasets.':c.task;
  return {key:'recovery-'+rcId+'-'+(pass?'pass':rcBusy?'busy':'ready'),title:D.CONTRACTS[rcId].name,progress:'Recovery · '+(pass?'Verified':rcBusy?'Validating':'Write '+c.lang.toUpperCase()),next,action:null,recovery:true};
 }
 if(save.completed.length===missions.length)return {key:'final',title:'Hire the detective',progress:'20 / 20 quests complete',next:'Open Finance and check the $40,000 cash target, outstanding debt and overdue bills.',action:{kind:'finance',value:'Open Finance'}};
 const m=active(),flags=save.states[m.level]||{},index=m.steps.findIndex(s=>!s.test(flags)),done=m.steps.filter(s=>s.test(flags)).length;
 const status=done+' / '+m.steps.length+' objectives';
 if(index<0){const bonus=save.completed.includes(m.level);return {key:'q'+m.level+'-done-'+bonus,title:'Quest '+m.level+' · '+m.name,progress:status,next:bonus?'Mission complete. You can revisit its bonus or return to the current mission.':'Objectives validated. Review the rental or settlement quote in Finance.',action:bonus?null:{kind:'finance',value:'Open Finance'}}}
 const label=uiObjectiveLabel(m,m.steps[index]);let next=label+'.';
 if(m.level===2&&index===0)next='Read /var/log/access.log using cat. You need to inspect the log before filtering it.';
 if(m.level===2&&index===1)next='Find repeated failed login entries. Run grep failed /var/log/access.log. Look for an account appearing more than once.';
 if(m.level===2&&index===2)next='Submit the account name you found in the repeated failures. Type submit followed by that username, not the entire log line.';
 const action=c7MissionAction(m,index);
 if(c7IsGuided()&&action&&m.level!==2){
  if(action.kind==='studio')next+=' Open Code Studio and use the mission starter and dataset.';
  else if(action.value==='grep ')next+=' Use grep with the evidence text you observed and the file path.';
  else if(action.value==='submit ')next+=' Type submit followed by the evidence identifier you found.';
  else if(action.value==='isolate ')next+=' Type isolate followed by the simulated node named in the report.';
  else next+=' Try: '+action.value;
 }
 return {key:'q'+m.level+'-'+index+'-'+c7IsGuided(),title:'Quest '+m.level+' · '+m.name,progress:status+' · Step '+(index+1),mini:m.level===2&&index===1?'Filter repeated failed logins':label,next,action};
}
function c7RelayCollapsed(){return c7Prefs.collapsed===null?!!osMobile.matches:c7Prefs.collapsed;}
function c7RelayRender(forceVoice=false){
 const v=c7RelayState(),changed=v.key!==c7RelayKey;
 const box=$('c7Relay');box.dataset.collapsed=String(c7RelayCollapsed());
 $('c7RelayToggle').textContent=c7RelayCollapsed()?'+':'−';$('c7RelayToggle').setAttribute('aria-expanded',String(!c7RelayCollapsed()));$('c7RelayToggle').setAttribute('aria-label',c7RelayCollapsed()?'Expand mission assistant':'Collapse mission assistant');
 $('c7ModeBadge').textContent=c7Difficulty[c7Mode()].name;
 $('c7RelayTitle').textContent=v.title;$('c7RelayProgress').textContent=v.progress;$('c7RelayMini').textContent=v.mini||v.next;
 if(changed||$('c7RelayNext').textContent!==v.next)$('c7RelayNext').textContent=v.next;
 if(changed){$('c7RelayHint').hidden=true;$('c7RelayHint').textContent='';c7RelayHintKey='';}
 const auto=c7Prefs.autoVoice&&c7VoiceAvailable();$('c7AutoVoice').textContent=auto?'Voice on':'Voice off';$('c7AutoVoice').setAttribute('aria-pressed',String(auto));
 $('c7SettingsVoice').checked=c7Prefs.autoVoice;$('c7Guidance').value=c7Prefs.guidance;
 $('c7RelayHintButton').disabled=!fActive()||save.completed.length===missions.length&&!v.recovery;
 $('c7RelayAction').hidden=!v.action||(v.action.kind==='command'&&!c7IsGuided());
 if(v.action)$('c7RelayAction').textContent=v.action.kind==='command'?'Insert command':v.action.value;
 c7RelayMessage=v.title+'. '+v.progress+'. '+v.next;c7RelayKey=v.key;c7ModeSync();
 // Do not speak over cinematics; narration is opt-in and armed only by a user gesture this session.
 if((changed||forceVoice)&&auto&&c7VoiceArmed&&!$('story05').open&&!$('accountDialog').open){
  c7Speak(c7RelayMessage,'relay',ok=>{if(!ok)$('c7RelayStatus').textContent='Device voice unavailable; read the objective above.'});
 }
}
function c7ReadMission(){
 c7VoiceArmed=true;if(!c7VoiceAvailable()){c7Prefs.collapsed=false;c7RelayRender();$('c7RelayStatus').textContent='Speech is unavailable in this browser. Read the mission text above.';return;}c7RelayRender();if(!c7Speak(c7RelayMessage,'relay',ok=>{$('c7RelayStatus').textContent=ok?'':'Voice unavailable; mission text is above.'}))$('c7RelayStatus').textContent='Speech is unavailable in this browser. Read the mission text above.';else $('c7RelayStatus').textContent='';
}
function c7VoiceToggle(value){
 c7Prefs.autoVoice=!!value&&c7VoiceAvailable();c7VoiceArmed=c7Prefs.autoVoice;c7SavePrefs();if(!value)c7CancelVoice('relay');c7RelayRender(c7Prefs.autoVoice);
 $('c7RelayStatus').textContent=value&&!c7VoiceAvailable()?'Voice unavailable; captions remain visible.':'';
}
function c7RelayReset(){c7CancelVoice('relay');c7RelayKey='';c7RelayHintKey='';$('c7RelayHint').hidden=true;$('c7RelayStatus').textContent='';}
function c7RelayInit(){
 $('c7RelayToggle').onclick=()=>{c7Prefs.collapsed=!c7RelayCollapsed();c7SavePrefs();c7RelayRender();};
 $('c7Read').onclick=c7ReadMission;$('c7QuickSpeak').onclick=c7ReadMission;$('c7AutoVoice').onclick=()=>c7VoiceToggle(!c7Prefs.autoVoice);
 $('c7SettingsVoice').onchange=e=>c7VoiceToggle(e.target.checked);
 $('c7Guidance').onchange=e=>{if(['auto','guided','brief'].includes(e.target.value)){c7Prefs.guidance=e.target.value;c7SavePrefs();c7RelayRender();}};
 $('c7IntroMode').onchange=e=>c7SetMode(e.target.value);$('c7SettingsMode').onchange=e=>c7SetMode(e.target.value);
 $('c7RelayHintButton').onclick=()=>{
  const v=c7RelayState();if(!fActive())return;
  let text;if(v.recovery){$('rcHint').onclick();text=$('rcHintText').textContent;}else{hint();uiRenderMission();text=uiHintText(active());}
  c7RelayHintKey=v.key;$('c7RelayHint').textContent=text;$('c7RelayHint').hidden=false;
  if(c7Prefs.autoVoice&&c7VoiceArmed)c7Speak(text,'relay');
 };
 $('c7RelayAction').onclick=()=>{
  const a=c7RelayState().action;if(!a)return;
  if(a.kind==='finance'){setView('campaign');return}
  if(a.kind==='studio'){setView(uiNextApp(active()));return}
  if(a.kind==='command'&&c7IsGuided()){setView('game');$('command').value=a.value;$('command').focus();}
 };
 $('c7ReplayIntro').onclick=()=>{storyQueue=[];showStory(0);};
}
