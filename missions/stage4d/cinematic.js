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
function c7StoryLeave(){c7StoryHalt();c7IntroIndex=-1;$('story05').dataset.c7Intro='false';$('c7StoryControls').hidden=true;$('c7IntroModeArea').hidden=true;$('storyNext').textContent='Continue';}
function c7StoryDraw(index){
 c7IntroIndex=index;const scene=c7Scenes[index];$('story05').dataset.c7Intro='true';
 $('storyArt').innerHTML='<div class="c7-story-frame" data-scene="'+index+'" role="img" aria-label="'+escapeText(scene.alt)+'"></div>';
 $('storyTitle').textContent=scene.title;$('storyText').textContent=scene.caption;$('c7SceneCount').textContent='Scene '+(index+1)+' / '+c7Scenes.length;
 $('c7StoryControls').hidden=false;$('c7IntroModeArea').hidden=!(index===0&&c7CanChangeMode());$('c7StoryPrev').disabled=index===0;
 $('c7StoryPlay').textContent=c7StoryPlaying?'Pause story':c7VoiceAvailable()?'Play narrated story':'Play visual story';
 $('storyNext').textContent=index===c7Scenes.length-1?'Begin mission':'Next scene';$('storySkip').hidden=false;
 c7ModeSync();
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
