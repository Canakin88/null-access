// Six original motion-graphic MP4s, embedded for a standalone download. No external video player.
const c8Films=@FILMS_JSON@;
const c8Posters=[0,1,2,2,3,3,1];
let c8Chapter=0,c8FilmStarted=false,c8FilmSerial=0;
function c8ChapterClose(){
 c8CancelChapterVoice();++c8FilmSerial;c8Chapter=0;c8FilmStarted=false;
 const v=$('c8FilmVideo');v.onerror=null;v.pause?.();v.removeAttribute?.('src');v.load?.();v.hidden=true;
 $('c8ChapterControls').hidden=true;$('storyArt').hidden=false;$('story05').dataset.c8Chapter='false';
}
function c8CancelChapterVoice(){c7CancelVoice('chapter');}
function c8FilmPlay(){
 if(!c8Chapter||!c8Films[c8Chapter])return false;
 const id=c8Chapter,v=$('c8FilmVideo'),serial=++c8FilmSerial;
 if(!c8FilmStarted){v.src='data:video/mp4;base64,'+c8Films[id];c8FilmStarted=true;}
 v.hidden=false;$('storyArt').hidden=true;v.muted=true;try{v.currentTime=0}catch{}
 $('c8ChapterStatus').textContent='Chapter film · use player controls to pause or replay.';
 const failed=()=>{if(c8Chapter!==id||c8FilmSerial!==serial)return;v.hidden=true;$('storyArt').hidden=false;$('c8ChapterStatus').textContent='Video playback unavailable. Use the illustrated briefing and caption below.';};
 v.onerror=failed;
 try{if(typeof v.play==='function'){const p=v.play();p?.catch(()=>{if(c8Chapter!==id||c8FilmSerial!==serial)return;$('c8ChapterStatus').textContent='Press Play on the video to begin.';});}else failed();}
 catch{failed();}
 return true;
}
function c8ChapterShow(n){
 c8ChapterClose();c8Chapter=n;$('story05').dataset.c8Chapter='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+c8Posters[n]+'" role="img" aria-label="Chapter '+n+' cinematic artwork"></div>';
 $('c8ChapterControls').hidden=false;$('c8ChapterStatus').textContent='Play the 8-second briefing film or read the caption.';
 $('c8ChapterRead').disabled=!c7VoiceAvailable();
 // Never force animation on someone who opted out; autoplay is silent otherwise.
 if(uiPrefs.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)c8FilmPlay();
}
function c8FilmMotion(){if(c8Chapter&&uiPrefs.motion==='reduce'){$('c8FilmVideo').pause?.();$('c8FilmVideo').hidden=true;$('storyArt').hidden=false;$('c8ChapterStatus').textContent='Reduced motion · still illustration and caption. You can play the film manually.';}}
function c8FilmInit(){
 $('c8ChapterPlay').onclick=c8FilmPlay;
 $('c8ChapterRead').onclick=()=>{if(c8Chapter)c7Speak($('storyText').textContent,'chapter',()=>{$('c8ChapterStatus').textContent='Briefing narration complete.';});};
 $('c8ReplayChapter').onclick=()=>{
  const n=Number($('c8ChapterSelect').value);
  if(n>=1&&n<=6&&save.seen.includes(n)){storyQueue=[];showStory(n);}
 };
}
function c8FilmSelect(){
 const el=$('c8ChapterSelect'),prior=el.value;el.replaceChildren();
 for(let n=1;n<=6;n++)if(save.seen.includes(n)){const option=document.createElement('option');option.value=String(n);option.textContent=stories[n][0];el.append(option);}
 const unlocked=save.seen.filter(n=>n>=1&&n<=6);if(unlocked.includes(Number(prior)))el.value=prior;else if(unlocked.length)el.value=String(unlocked[0]);
 $('c8ReplayChapter').disabled=!unlocked.length;
}
