// Build 0.8B: optional, state-derived coaching. No campaign flags, rewards,
// validators, runtime, account data, or cloud format are modified.
const OB_PREF='nullaccess_08b_training';
let obPreference=null,obLaunchPending=false,obMilestone=false;
try{const p=localStorage.getItem(OB_PREF);if(p==='guided'||p==='independent')obPreference=p;}catch{}
const obMode=()=>obPreference||(c7Mode()==='expert'||c7Prefs.guidance==='brief'?'independent':'guided');
const obLessons={
 1:[
  {title:'Find your location',why:'pwd prints the working directory — the folder the shell currently uses.',command:'pwd',tip:'Run it and inspect the directory path.'},
  {title:'List the files',why:'ls lists visible files and folders in your current directory.',command:'ls',tip:'Look for the welcome note in the output.'},
  {title:'Read GHOST’s note',why:'cat displays the contents of a text file. Give it a filename or a full path.',command:'cat welcome.txt',tip:'Read the message to complete your first contract.'}
 ],
 2:[
  {title:'Open the access log',why:'A log records events. Inspect the rows before interpreting or filtering them.',command:'cat /var/log/access.log',tip:'Notice the username and status in each row.'},
  {title:'Filter failed logins',why:'grep finds lines matching a word. Its first argument is the search term; its second is the file.',command:'grep failed /var/log/access.log',tip:'Compare the usernames in the returned lines. Find the account that appears repeatedly.'},
  {title:'Report your finding',why:'submit is a game-specific command that verifies the evidence you identified, not a Linux system command.',command:'submit ',display:'submit USERNAME',tip:'Replace USERNAME with the repeated account from the log. Do not submit an entire line.'}
 ]
};
function obCurrent(){
 if(!fActive()||revisit||save.completed.includes(save.level)||!obLessons[save.level])return null;
 const m=missions[save.level-1],flags=save.states[m.level]||{},i=m.steps.findIndex(s=>!s.test(flags));
 return i<0?null:{quest:m.level,i,lesson:obLessons[m.level][i],done:m.steps.filter(s=>s.test(flags)).length,total:m.steps.length};
}
function obSetMode(mode){
 if(mode!=='guided'&&mode!=='independent')return;
 obPreference=mode;try{localStorage.setItem(OB_PREF,mode)}catch{}
 obMilestone=false;obRender();
}
function obRender(){
 const mode=obMode(),item=obCurrent(),show=mode==='guided'&&!!item;
 if(save.level!==3||revisit||!fActive())obMilestone=false;
 $('obSettingsMode').value=mode;$('obStoryMode').value=mode;
 $('obGuideToggle').textContent=mode==='guided'?'Switch to independent play':'Enable guided training';
 $('obGuideMode').textContent=mode==='guided'?'Guided training enabled':'Independent play selected';
 $('obPanel').hidden=!show&&!obMilestone;
 $('obLesson').hidden=!show;$('obGraduated').hidden=!obMilestone;
 if(!show)return;
 const {quest,i,lesson,done,total}=item;
 const key=quest+':'+i;
 if($('obLesson').dataset.step!==key){
  $('obLesson').dataset.step=key;
  $('obStep').textContent='RELAY TRAINING · Quest '+quest+' · Step '+(i+1)+'/'+total;
  $('obProgress').value=(quest-1)*3+done;
  $('obProgress').setAttribute('aria-valuetext',((quest-1)*3+done)+' of 6 training objectives complete');
  $('obTitle').textContent=lesson.title;$('obWhy').textContent=lesson.why;
  $('obExample').textContent=lesson.display||lesson.command;
  $('obTip').textContent=lesson.tip;
  $('obFeedback').textContent=done?'Objective verified. Continue with the next step.':'Type the command yourself or insert it, then press Run.';
 }
}
// Mark the first-run handoff only on a real new campaign (never on a replay,
// account restoration with progress, or a chapter/film opened from Settings).
function obPrepareIntro(){
 obLaunchPending=save.level===1&&save.completed.length===0&&save.commands.length===0&&
 !save.seen.includes(1)&&fActive();
 obMilestone=false;$('obLesson').dataset.step='';
}
function obIntroChoice(index){
 $('obStoryChoice').hidden=!(obLaunchPending&&index===c7Scenes.length-1);
 $('obStoryMode').value=obMode();
}
function obFinishIntro(restore){
 const launch=obLaunchPending&&restore&&save.level===1&&fActive();
 obLaunchPending=false;$('obStoryChoice').hidden=true;
 if(launch)uiOpenCurrent();
}
function obAfterCommand(before,raw){
 const current=obCurrent();
 if(!before||obMode()!=='guided'||!raw.trim())return;
 if(before.quest===2&&save.completed.includes(2)&&save.level===3){
  obMilestone=true;obRender();return;
 }
 if(!current||current.quest!==before.quest||current.i!==before.i){obRender();if(current&&current.quest!==before.quest)$('obFeedback').textContent='First contract settled. Your next operation applies the same skills to evidence. Review the new objective.';return;}
 if(/^(?:hint|help|man|history|tasks|status|clear)(?:\s|$)/i.test(raw.trim()))return;
 $('obFeedback').textContent='This objective is still open. Review the output, then try the command again. Exploration is safe and hints are free.';
}
function obInit(){
 $('obStoryMode').onchange=e=>obSetMode(e.target.value);
 $('obSettingsMode').onchange=e=>obSetMode(e.target.value);
 $('obGuideToggle').onclick=()=>obSetMode(obMode()==='guided'?'independent':'guided');
 $('obHide').onclick=()=>obSetMode('independent');
 $('obInsert').onclick=()=>{
  const item=obCurrent();if(!item||obMode()!=='guided')return;
  const input=$('command'),command=item.lesson.command;
  if(input.value.trim()&&input.value!==command){$('obFeedback').textContent='Your draft is still in the command field. Clear it if you want to insert the example.';input.focus();return;}
  input.value=command;c8CloseComplete();$('obFeedback').textContent=command==='submit '?'Enter the account name after submit, then press Run.':'Command prepared. Review it, then press Run.';input.focus();
 };
 $('obReference').onclick=()=>setView('dictionary');
 $('obDismiss').onclick=()=>{obMilestone=false;obRender();};
 $('obAcademy').onclick=()=>{obMilestone=false;obRender();setView('academy');};
 obRender();
}
