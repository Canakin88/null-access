const stories=[['Operation Missing Ghost','GHOST has been kidnapped. His last message warns of Project Obsidian. Take over his contracts, keep the operation solvent and earn $40,000 to hire detective Adrian Cross.'],['I — The Disappearance','An empty workstation and an encrypted message are all that remain. Learn the terminal and take your first jobs.'],['II — The Underground','Former clients return. Their records suggest GHOST was being watched.'],['III — Digital Shadows','The evidence points toward a hidden research organization. Follow the digital trail.'],['IV — Project Obsidian','Payments and encoded records reveal the organization behind the disappearance.'],['V — The Last Transmission','Reconstruct the evidence and fund the detective. GHOST is counting on you.'],['Investigation complete','Adrian Cross follows your evidence and locates GHOST alive. The authorities secure his release. Your work is done.']];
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

let storyQueue=[];function showStory(n){if(!save.seen.includes(n))save.seen.push(n);if(n===0){c7StoryBegin();persist();return;}c7StoryLeave();c7CancelVoice('relay');const [title,body]=stories[n];$('storyTitle').textContent=title;$('storyText').textContent=body+c4Story(n);uiStoryOpen();c8ChapterShow(n);c8FilmSelect();if(n===1&&obLaunchPending)$('storyNext').textContent='Open terminal';startMatrix();persist();}
$('storyNext').onclick=()=>{if(c7StoryNext())return;if(storyQueue.length)showStory(storyQueue.shift());else {uiStoryClose();}};
// Virtual time advances exclusively through the financial engine.
function renderCampaign(){const m=active();$('codingTask').textContent=m.lang?('MISSION '+m.level+': '+({13:'Use payments table to SUM flagged amounts. Return one value.',14:'Read access_logs.csv and print the username with most failed attempts.',17:'Use payments table to return the region of the largest flagged payment.',18:'Read message.txt and decode its base64 contents; print the decoded text.',19:'Count failed rows in access_logs.csv and print the count.'}[m.level])+' Use '+m.lang+'.'):'Free practice — no campaign coding objective here.';fCapture();p7RefreshFinance();}


// Challenge uses the approved economy mode; guidance is an independent device accessibility preference.
// Existing campaign modes and save schema remain authoritative and unchanged.
const c7Difficulty={
 assisted:{name:'Assisted',desc:'Guided commands, lower expenses, two coding datasets.',weekly:650},
 standard:{name:'Standard',desc:'Balanced budget, objective guidance and two coding datasets.',weekly:850},
 expert:{name:'Expert',desc:'Higher expenses, less automatic help and three coding datasets.',weekly:1050}
};
function c7Mode(){return fStage().mode;}
function c7CanChangeMode(){const e=fCash();return fActive()&&!save.finance.migrated&&!e.day&&!e.completed&&e.ledger.length===1;}
function c7ModeText(){const d=c7Difficulty[c7Mode()];return d.desc+' Normal-market weekly base: $'+d.weekly+'.'+(c7CanChangeMode()?'':' Campaign difficulty is locked after financial activity; guidance can still change.');}
function c7ModeSync(){
 for(const id of ['c7IntroMode','c7SettingsMode']){const el=$(id);if(el){el.value=c7Mode();el.disabled=!c7CanChangeMode();}}
 $('c7IntroModeDetail').textContent=c7ModeText();$('c7SettingsModeDetail').textContent=c7ModeText();
}
function c7SetMode(mode){if(!Object.hasOwn(c7Difficulty,mode)||!c7CanChangeMode()){c7ModeSync();return false;}const ok=mode===c7Mode()||fMode(mode);c7ModeSync();c7RelayRender();obRender();return ok;}
// Expert coding verification: a third independent synthetic dataset, not a higher financial reward.
const c7Third={
 E1:{csv:'time,relay,status,marker\n10:00,relay-8,VERIFIED,MINT\n10:01,relay-9,VERIFIED,COPPER\n10:02,relay-10,CORRUPT,SILVER\n',expected:'SILVER'},
 E2:{rows:[[11,'open',23],[12,'closed',800],[13,'open',111],[14,'closed',72]],expected:134},
 E3:{csv:'sample,value\n1,0\n2,0\n3,25\n4,0\n5,-1\n6,0\n7,0\n',expected:5},
 P1:{csv:'archive,expected_checksum,actual_checksum\narchive-m,12,12\narchive-y,81,18\narchive-x,19,19\n',expected:'archive-y'},
 P2:{rows:[[5,'east','yes',31],[6,'west','no',550],[7,'east','yes',79],[8,'south','yes',150]],expected:260},
 P3:{csv:'record,status\n1,fail\n1,fail\n2,ok\n3,fail\n4,fail\n5,skipped\n4,fail\n',expected:3}
};
function c7RecoveryDatasets(id,mode=c7Mode()){const c=rcCases[id];return mode==='expert'?[...c.datasets,c7Third[id]]:c.datasets;}
function c7DatasetCount(mode=c7Mode()){return mode==='expert'?3:2;}
const c7ExpertSQLRows=[['north',200,'yes'],['west',750,'yes'],['east',6000,'no'],['north',50,'yes']];
const c7ExpertSQLExpected={13:1000,17:'west'};
const c7ExpertPyExpected={14:['admin','relay','auditor'],18:['GHOST','CROSS','RELAY'],19:['5','2','3']};
function c7ExpertPyInput(mission,code){
 if(!Object.hasOwn(c7ExpertPyExpected,mission))return null;
 return {lang:'campaign-python',code,datasets:[
  {csv:studioCSV,message:'R0hPU1Q='},
  {csv:'username,status\nrelay,failed\nrelay,failed\nother,success\n',message:'Q1JPU1M='},
  {csv:'username,status\noperator,success\nauditor,failed\nobserver,failed\nauditor,failed\n',message:'UkVMQVk='}
 ]};
}
function c7ExpertPyReport(mission,data){
 const expected=c7ExpertPyExpected[mission],results=data?.results;
 const verified=!!data?.ok&&Array.isArray(results)&&results.length===expected.length&&expected.every((x,i)=>results[i]===x);
 return {ok:!!data?.ok,verified,structured:[],out:data?.ok?'Dataset 1 result: '+String(results?.[0]).slice(0,200)+'\n'+expected.map((x,i)=>'Dataset '+(i+1)+': '+(results?.[i]===x?'PASS':'FAIL')).join('\n'):String(data?.error||'Execution error')};
}
// Q2 accepts a meaningful filter of the log, not a guessed username. No answer is supplied to the player.
function c7RepeatedFailures(matches){
 const counts=Object.create(null);if(!Array.isArray(matches)||matches.length<2)return false;
 for(const row of matches){const m=row.match(/\blogin=([^\s]+)\s+result=failed\b/i);if(!m)return false;const name=m[1].toLowerCase();counts[name]=(counts[name]||0)+1;}
 return Object.values(counts).some(n=>n>=2);
}

// Device-only presentation state. No campaign or cloud schema changes.
const C7_PREF='nullaccess_07_relay_device';
let c7Prefs={guidance:'auto',autoVoice:false,collapsed:null};
try{const raw=JSON.parse(localStorage.getItem(C7_PREF)||'null');if(raw){if(['auto','guided','brief'].includes(raw.guidance))c7Prefs.guidance=raw.guidance;if(typeof raw.autoVoice==='boolean')c7Prefs.autoVoice=raw.autoVoice;if(typeof raw.collapsed==='boolean')c7Prefs.collapsed=raw.collapsed;}}catch{}
let c7RelayKey='',c7RelayMessage='',c7RelayHintKey='',c7VoiceArmed=false,c7AudioOwner='',c7VoiceSerial=0;
function c7SavePrefs(){try{localStorage.setItem(C7_PREF,JSON.stringify(c7Prefs));}catch{}}
function c7IsGuided(){return c7Prefs.guidance==='guided'||(c7Prefs.guidance==='auto'&&c7Mode()==='assisted');}
function c7VoiceAvailable(){return !!window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function';}
function c7CancelVoice(owner=null){if(owner&&c7AudioOwner!==owner)return;++c7VoiceSerial;if(c7AudioOwner&&c7VoiceAvailable())try{window.speechSynthesis.cancel()}catch{}c7AudioOwner='';imSyncAudio();}
function c7Speak(text,owner,onDone=()=>{}){
 if(!c7VoiceAvailable())return false;
 c7CancelVoice();const serial=++c7VoiceSerial;try{
  const synth=window.speechSynthesis,u=new window.SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.96;u.pitch=1;
  const voices=synth.getVoices?.()||[],voice=voices.find(v=>/^en/i.test(v.lang)&&/samantha|jenny|aria|zira|karen/i.test(v.name))||voices.find(v=>/^en-US/i.test(v.lang));
  if(voice)u.voice=voice;c7AudioOwner=owner;imSyncAudio();
  const finish=ok=>{if(serial!==c7VoiceSerial)return;c7AudioOwner='';imSyncAudio();onDone(ok);};
  u.onend=()=>finish(true);u.onerror=()=>finish(false);synth.speak(u);return true;
 }catch{c7AudioOwner='';imSyncAudio();return false}
}
const c7Commands={
 1:['pwd','ls','cat welcome.txt'],2:['cat /var/log/access.log','grep failed /var/log/access.log','submit '],
 3:['scan training-node','connect training-node','cat /etc/banner.txt'],4:['analyze app.conf','grep ','submit '],
 5:['cat incident.txt','isolate ','submit '],6:['sql SELECT * FROM users',"sql SELECT * FROM users WHERE status = 'failed'","sql SELECT * FROM users WHERE account_state = 'locked'"],
 7:['python summarize_logs.py','python top_account.py'],8:['sql SELECT * FROM transactions',"sql SELECT * FROM transactions WHERE flagged = 'yes' AND amount > 1000"],
 9:['python risk_score.py','python explain_risk.py'],10:["sql SELECT * FROM users WHERE account_state = 'locked'",'python correlate_case.py','submit ']
};
function c7MissionAction(m,index){
 if(index<0)return null;if(m.level>=11){if(index===0)return {kind:'command',value:'cat '+m.path};if(index===1)return m.lang?{kind:'studio',value:'Open Code Studio'}:{kind:'command',value:'grep "Evidence marker" '+m.path};if(index===2)return {kind:'command',value:'submit '};}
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
 if(m.lang&&index===1&&coachSpecs[m.level])next=coachSpecs[m.level].goal+' Open Code Studio, use the coding guide, then Run & validate. Your code must pass '+c7DatasetCount()+' datasets.';
 if(isEvidenceMission(m)&&index===1)next='Use grep to display the Evidence marker line in '+m.path+'. Search for the identifier you observed, or the quoted phrase "Evidence marker". The matching evidence line must appear in the terminal before you can submit.';
 if(isEvidenceMission(m)&&index===2)next='Type submit followed by only the identifier after Evidence marker: in the line you found.';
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
function c7RelayCollapsed(){return c7Prefs.collapsed===null?true:c7Prefs.collapsed;}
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

// Opening story: four original illustrated scenes, captions and user-initiated speech.
// All chapter cinematics continue to use their existing Matrix presentation.
const c7Scenes=[
 {title:'Incoming transmission',caption:'I’m RELAY. GHOST, a talented hacker and our closest ally, has vanished. His final message warned us about Project Obsidian.',alt:'RELAY, a cyber operations handler, contacts the player.'},
 {title:'The empty workstation',caption:'GHOST was kidnapped. His workstation is still online, but his evidence is fragmented. We need to find out who took him.',alt:'An abandoned workstation in a rainy night city.'},
 {title:'Take over the contracts',caption:'You must finish his contracts, analyze fictional evidence and earn enough money to survive. Keep your equipment, weekly expenses and debts under control.',alt:'A new operator examines encrypted fictional files at the workstation.'},
 {title:'Find GHOST',caption:'Detective Adrian Cross can follow the trail, but he needs forty thousand dollars and a completed dossier. Finish the campaign, clear your debt, and bring GHOST home.',alt:'A private detective waits in a dim office with evidence files.'}
];
let c7IntroIndex=-1,c7StoryPlaying=false,c7SceneTimer=null,c7SceneSerial=0;
function c7StoryHalt(){c7StoryPlaying=false;++c7SceneSerial;clearTimeout(c7SceneTimer);c7SceneTimer=null;c7CancelVoice('story');$('c7StoryPlay').textContent=c7VoiceAvailable()?'Play narrated story':'Play visual story';}
function c7StoryLeave(){c8ChapterClose();c7StoryHalt();c7IntroIndex=-1;$('story05').dataset.c7Intro='false';$('c7StoryControls').hidden=true;$('c7IntroModeArea').hidden=true;$('storyNext').textContent='Continue';$('obStoryChoice').hidden=true;}
function c7StoryDraw(index){
 c7IntroIndex=index;const scene=c7Scenes[index];$('story05').dataset.c7Intro='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+index+'" role="img" aria-label="'+escapeText(scene.alt)+'"></div>';
 $('storyTitle').textContent=scene.title;$('storyText').textContent=scene.caption;$('c7SceneCount').textContent='Scene '+(index+1)+' / '+c7Scenes.length;
 $('c7StoryControls').hidden=false;$('c7IntroModeArea').hidden=!(index===0&&c7CanChangeMode());$('c7StoryPrev').disabled=index===0;
 $('c7StoryPlay').textContent=c7StoryPlaying?'Pause story':c7VoiceAvailable()?'Play narrated story':'Play visual story';
 $('storyNext').textContent=index===c7Scenes.length-1?'Begin mission':'Next scene';$('storySkip').hidden=false;
 c7ModeSync();obIntroChoice(index);
}
function c7StoryBegin(){
 c7StoryLeave();c7CancelVoice('relay');c7StoryDraw(0);uiStoryOpen();$('storySkip').hidden=false;startMatrix();
}
function c7StoryNarrate(autoplay){
 if(c7IntroIndex<0)return;
 const i=c7IntroIndex,serial=++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');c7SceneTimer=null;
 const valid=()=>serial===c7SceneSerial&&c7IntroIndex===i&&$('story05').open;
 const next=()=>{if(!valid()||!c7StoryPlaying)return;c7SceneTimer=null;$('storyNext').onclick();};
 const fallback=()=>{if(!valid())return;$('c7SceneCount').textContent='Scene '+(i+1)+' / '+c7Scenes.length+' · captions';if(autoplay)c7SceneTimer=setTimeout(next,6500);};
 if(!c7Speak(c7Scenes[i].caption,'story',ok=>{if(!valid())return;clearTimeout(c7SceneTimer);c7SceneTimer=null;if(ok&&autoplay&&c7StoryPlaying)c7SceneTimer=setTimeout(next,350);else if(!ok)fallback();})){fallback();return}
 // A stalled browser speech event cannot stall the entire automated story.
 if(autoplay)c7SceneTimer=setTimeout(next,Math.max(10000,c7Scenes[i].caption.length*115));
}
function c7StoryNext(){
 if(c7IntroIndex<0)return false;const playing=c7StoryPlaying;++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');
 if(c7IntroIndex+1<c7Scenes.length){c7StoryDraw(c7IntroIndex+1);if(playing)c7StoryNarrate(true);return true;}
 c7StoryLeave();return false;
}
function c7StoryInit(){
 $('c7StoryPlay').onclick=()=>{if(c7IntroIndex<0)return;if(c7StoryPlaying){c7StoryHalt();return;}c7StoryPlaying=true;$('c7StoryPlay').textContent='Pause story';c7StoryNarrate(true);};
 $('c7StoryRead').onclick=()=>{if(c7IntroIndex>=0){c7StoryHalt();c7StoryNarrate(false);}};
 $('c7StoryPrev').onclick=()=>{if(c7IntroIndex>0){const playing=c7StoryPlaying;++c7SceneSerial;clearTimeout(c7SceneTimer);c7CancelVoice('story');c7StoryDraw(c7IntroIndex-1);if(playing)c7StoryNarrate(true);}};
}

// Six original motion-graphic MP4s, embedded for a standalone download. No external video player.
const c8Films=/* @FILMS@ */;
const p10ExternalFilms=/* @EXTERNAL_FILMS@ */;
const c8Posters=[0,1,2,2,3,3,1];
// Chapter media lifecycle: only the selected film is fetched/decoded, and any abandoned
// fetch or Blob URL is released. The standalone edition continues using embedded films.
let c8Chapter=0,c8FilmStarted=false,c8FilmSerial=0,p10FilmAbort=null,p10FilmURL='';
function p10ReleaseFilm(){
 const v=$('c8FilmVideo');p10FilmAbort?.abort();p10FilmAbort=null;v.onerror=null;v.pause?.();v.removeAttribute?.('src');v.load?.();
 if(p10FilmURL){URL.revokeObjectURL(p10FilmURL);p10FilmURL='';}
 c8FilmStarted=false;v.hidden=true;$('storyArt').hidden=false;
}
function c8ChapterClose(){
 c8CancelChapterVoice();++c8FilmSerial;c8Chapter=0;p10ReleaseFilm();
 $('c8ChapterControls').hidden=true;$('story05').dataset.c8Chapter='false';
}
function c8CancelChapterVoice(){c7CancelVoice('chapter');}
function c8FilmPlay(){
 if(!c8Chapter||!c8Films[c8Chapter])return false;
 const id=c8Chapter,v=$('c8FilmVideo'),serial=++c8FilmSerial;
 const current=()=>c8Chapter===id&&c8FilmSerial===serial&&!$('story05').hidden;
 const failed=()=>{
  if(!current())return;p10ReleaseFilm();
  $('c8ChapterStatus').textContent='Video unavailable. Read the illustrated briefing, or try Play film again when connected.';
  startMatrix();
 };
 const begin=src=>{
  if(!current())return;
  if(src){v.src=src;c8FilmStarted=true;}v.hidden=false;$('storyArt').hidden=true;v.muted=true;stopMatrix();
  try{v.currentTime=0}catch{}
  $('c8ChapterStatus').textContent='Chapter film · use player controls to pause or replay.';v.onerror=failed;
  try{if(typeof v.play==='function'){const p=v.play();p?.catch(()=>{if(current())$('c8ChapterStatus').textContent='Press Play on the video to begin.';});}else failed();}
  catch{failed();}
 };
 if(document.visibilityState==='hidden'){return false;}
 if(c8FilmStarted){begin();return true;}
 if(!p10ExternalFilms){begin('data:video/mp4;base64,'+c8Films[id]);return true;}
 // A full, small MP4 fetch enables on-demand caching without Range response ambiguity.
 p10FilmAbort?.abort();const controller=new AbortController();p10FilmAbort=controller;
 $('c8ChapterStatus').textContent='Loading chapter film…';
 void (async()=>{
  try{
   const response=await fetch(c8Films[id],{signal:controller.signal,credentials:'same-origin'});
   if(!response.ok)throw Error('Film unavailable');
   const blob=await response.blob();if(!current()||controller.signal.aborted)return;
   if(!blob.size)throw Error('Empty film');
   p10FilmURL=URL.createObjectURL(blob.type==='video/mp4'?blob:new Blob([blob],{type:'video/mp4'}));
   p10FilmAbort=null;begin(p10FilmURL);
  }catch(e){if(current()&&!controller.signal.aborted)failed();}
 })();
 return true;
}
function c8ChapterShow(n){
 c8ChapterClose();c8Chapter=n;$('story05').dataset.c8Chapter='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+c8Posters[n]+'" role="img" aria-label="Chapter '+n+' cinematic artwork"></div>';
 $('c8ChapterControls').hidden=false;$('c8ChapterStatus').textContent='Play the 8-second briefing film or read the caption.';
 $('c8ChapterRead').disabled=!c7VoiceAvailable();
 if(!p10Reduced())c8FilmPlay();
}
function c8FilmMotion(){
 if(c8Chapter&&p10Reduced()){
  ++c8FilmSerial;p10ReleaseFilm();$('c8ChapterStatus').textContent='Reduced motion · still illustration and caption. You can play the film manually.';
 }
}
function p10SuspendFilm(){
 if(!c8Chapter)return;
 // Invalidate an in-flight load when the player backgrounds the page.
 if(p10FilmAbort){++c8FilmSerial;p10ReleaseFilm();$('c8ChapterStatus').textContent='Film loading paused. Play film to retry.';}
 else if(c8FilmStarted){$('c8FilmVideo').pause?.();$('c8ChapterStatus').textContent='Film paused · use the player controls to resume.';}
}

function c8FilmInit(){
 $('c8ChapterPlay').onclick=c8FilmPlay;
 $('c8ChapterRead').onclick=()=>{if(c8Chapter)c7Speak($('storyText').textContent,'chapter',()=>{$('c8ChapterStatus').textContent='Briefing narration complete.';});};
 $('c8ReplayChapter').onclick=()=>{
  const n=Number($('c8ChapterSelect').value);
  if(n>=1&&n<=6&&save.seen.includes(n)){storyQueue=[];showStory(n);}
 };
}
function c8FilmSelect(){
 const el=$('c8ChapterSelect'),prior=el.value;
 const unlockedKey=save.seen.filter(n=>n>=1&&n<=6).sort((a,b)=>a-b).join(',');
 if(el._p7Unlocked===unlockedKey)return;
 el.replaceChildren();
 for(let n=1;n<=6;n++)if(save.seen.includes(n)){const option=document.createElement('option');option.value=String(n);option.textContent=stories[n][0];el.append(option);}
 const unlocked=save.seen.filter(n=>n>=1&&n<=6);if(unlocked.includes(Number(prior)))el.value=prior;else if(unlocked.length)el.value=String(unlocked[0]);
 $('c8ReplayChapter').disabled=!unlocked.length;el._p7Unlocked=unlockedKey;
}

