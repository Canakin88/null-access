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
