'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'tests/regression.cjs'),build=path.join(root,'NULL_ACCESS_Build_0_8D.html');
const source=fs.readFileSync(base,'utf8').split('const results=[];')[0]
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("vm.runInContext(scripts[0],ctx","vm.runInContext(scripts[0].replace(/\\}\\)\\(\\);\\s*$/,()=>"+JSON.stringify("window.__im={save:()=>save,fCash,imDispatches,imLatestMessage,imRefresh,imReset,imDismiss,imOwner:()=>imOwner,imEvent:()=>imEvent,imNewQuest:()=>imNewQuest,imPrefs:()=>imPrefs,imPrefsApply,imArm,imAudioToggle,imMute,imSyncAudio,imPlayCue,imPreview,imChangePref,imCtx:()=>imCtx,imMusicNode:()=>imMusicNode,imFxNodes:()=>imFxNodes,imAudioBuffers:()=>imAudioBuffers,imAudioAssets,imOpenInbox,imAskLead,imAskNext,imRenderArchive,uiSelectMission,uiNavigate,showStory,uiStoryClose,c7Speak,c7CancelVoice};})();") +"),ctx");
const mod=new Module(base,module);mod.filename=base;mod.paths=module.paths;mod._compile(source+'\nmodule.exports={env,Storage};',base);const {env,Storage}=mod.exports;
let n=0;const pass=x=>{console.log('PASS',x);n++};
const finishStory=e=>{for(let i=0;e.id('story05').open&&i<10;i++)e.id('storyNext').onclick();assert.equal(e.id('story05').open,false);};
function installAudio(e,{broken=false,resumeReject=false}={}){
 const traces={fetched:[],starts:[],stops:[],created:0,decode:0};
 class Context{
  constructor(){traces.created++;this.state='suspended';this.currentTime=0;this.destination={};}
  resume(){if(resumeReject)return Promise.reject(Error('blocked'));this.state='running';return Promise.resolve();}
  createGain(){return {gain:{value:1,setTargetAtTime(v){this.value=v}},connect(){}}}
  createBufferSource(){const node={loop:false,connect(){},disconnect(){},start(){traces.starts.push(this)},stop(){traces.stops.push(this);this.onended?.()}};return node;}
  async decodeAudioData(){traces.decode++;return {duration:1};}
 }
 e.win.AudioContext=Context;
 e.ctx.fetch=async url=>{traces.fetched.push(url);if(broken)throw Error('offline');return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}};
 e.win.__im.imPrefsApply();return traces;
}
const settleQ1=e=>['pwd','ls','cat welcome.txt'].forEach(c=>e.run(c));
const settleQ2=e=>['cat /var/log/access.log','grep failed /var/log/access.log','submit ghost_admin'].forEach(c=>e.run(c));
const tick=async e=>{await e.tick();await e.tick();};
(async()=>{
 const e=env(),u=e.win.__im;finishStory(e);const traces=installAudio(e);
 assert.equal(u.imDispatches.length,20);assert.equal(u.imLatestMessage().n,0);assert.equal(e.id('imDebrief').hidden,true);assert.equal(e.id('imAudioToggle').textContent,'Audio off');assert.equal(traces.created,0);assert.equal(traces.fetched.length,0);
 pass('New player starts muted, with no audio initialization, story dispatch or audio fetch');
 u.imOpenInbox();assert.match(e.id('imInbox').innerHTML,/No field transmissions/);assert.doesNotMatch(e.id('imInbox').innerHTML,/Dossier received/);
 u.imAskLead();assert.match(e.id('osChatLog').children.at(-1).textContent,/first operation/);
 pass('Mailbox and interactive RELAY reveal no unearned story dispatch');
 const start=e.snapshot().campaign;e.run('not-a-command');assert.equal(e.id('imDebrief').hidden,true);
 settleQ1(e);assert.deepEqual([...u.save().completed],[1]);assert.equal(e.id('imDebrief').hidden,false);assert.match(e.id('imDebriefKicker').textContent,/1\/20/);assert.match(e.id('imDebriefBody').textContent,/RELAY/);assert.equal(u.imNewQuest(),1);
 assert.equal(u.imLatestMessage().n,1);assert.match(e.id('imHomeSubject').textContent,/The line is open/);
 const checkpoint=e.snapshot();u.imAskLead();u.imAskNext();u.imDismiss();assert.deepEqual(e.snapshot(),checkpoint);assert.equal(e.id('imDebrief').hidden,true);u.imRefresh();assert.equal(e.id('imDebrief').hidden,true);
 pass('Real mission settlement creates one non-modal debrief and narrative; dismissal/chat do not change checkpoint');
 u.imOpenInbox();assert.match(e.id('imInbox').innerHTML,/The line is open/);assert.doesNotMatch(e.id('imInbox').innerHTML,/A pattern, not a suspect/);
 pass('Field archive is based on finished quests and never reveals future dispatches');
 u.uiSelectMission(1);const money=u.fCash().cash,day=u.fCash().day;e.run('cat .note');assert.equal(u.fCash().cash-money,19000);assert.equal(u.fCash().day,day);assert.equal(u.imEvent().kind,'bonus');assert.match(e.id('imDebriefBody').textContent,/\$190/);
 u.imDismiss();e.run('cat .note');assert.equal(u.fCash().cash-money,19000);assert.equal(e.id('imDebrief').hidden,true);
 pass('Bonus debrief uses original reward settlement without duplicate payment or repeated feedback');
 const reload=env({storage:e.storage});finishStory(reload);assert.equal(reload.win.__im.imLatestMessage().n,1);assert.equal(reload.id('imDebrief').hidden,true);reload.win.__im.imOpenInbox();assert.match(reload.id('imInbox').innerHTML,/The line is open/);
 pass('Reload reconstructs earned dispatch archive without replaying sound or celebration');
 u.uiSelectMission(2);settleQ2(e);u.uiSelectMission(3);['scan training-node','connect training-node','cat /etc/banner.txt'].forEach(c=>e.run(c));u.uiSelectMission(4);['analyze app.conf','grep ORBIT-7 app.conf','submit ORBIT-7'].forEach(c=>e.run(c));
 assert.equal(e.id('story05').open,true);assert.equal(u.imEvent().quest,4);assert.match(e.id('imDebriefNext').textContent,/Chapter secured/);finishStory(e);assert.equal(e.id('imDebrief').hidden,false);
 pass('Chapter settlement retains cinematic and shows its debrief after the existing story dialog closes');
 u.imReset();assert.equal(e.id('imDebrief').hidden,true);u.imRefresh();assert.equal(u.imLatestMessage().n,4);assert.equal(e.id('imDebrief').hidden,true);
 pass('Account/checkpoint presentation reset cannot falsely celebrate existing missions');
 // An actual fresh operator slot must not expose another operator's messages.
 e.win.NullGameAccount.switchSlot('mock-operator',e.win.NullGameAccount.freshSnapshot(),'fresh');
 assert.equal(u.imLatestMessage().n,0);assert.equal(e.id('imDebrief').hidden,true);finishStory(e);u.imOpenInbox();assert.match(e.id('imInbox').innerHTML,/No field transmissions/);
 pass('Switching operator slots removes previously earned dispatches from view');
 const a=env(),v=a.win.__im;finishStory(a);const t=installAudio(a);const before=a.snapshot();
 v.imAudioToggle();await tick(a);assert.equal(t.created,1);assert.equal(v.imPrefs().music,true);assert.equal(v.imPrefs().effects,true);assert.equal(t.fetched.length,4);assert.equal(v.imAudioBuffers().size,4);assert.ok(v.imMusicNode());assert.equal(v.imMusicNode().loop,true);assert.deepEqual(a.snapshot(),before);
 pass('Explicit enable initializes and caches one soundtrack and three cues; player checkpoint unchanged');
 v.imSyncAudio();v.imSyncAudio();await tick(a);assert.equal(t.created,1);assert.equal(t.fetched.length,4);assert.equal(t.starts.filter(x=>x.loop).length,1);
 v.imPlayCue('confirm');v.imPlayCue('message');assert.equal(v.imFxNodes().size,1);assert.ok(t.stops.some(x=>!x.loop));
 pass('Repeated sync reuses audio context and buffer; rapid effects never stack');
 a.ctx.document.visibilityState='hidden';v.imSyncAudio();assert.equal(v.imMusicNode(),null);assert.equal(v.imFxNodes().size,0);assert.equal(v.imPlayCue('message'),false);
 a.ctx.document.visibilityState='visible';v.imSyncAudio();await tick(a);assert.ok(v.imMusicNode());assert.equal(t.fetched.length,4);
 v.showStory(2);assert.equal(v.imMusicNode(),null);assert.equal(v.imPlayCue('unlock'),false);v.uiStoryClose();await tick(a);assert.ok(v.imMusicNode());
 pass('Background tab and cinematic stop music/effects; return restarts cached music without re-download');
 let spoken=null;a.win.speechSynthesis={speak(x){spoken=x;},cancel(){},getVoices(){return[]}};a.win.SpeechSynthesisUtterance=class{constructor(x){this.text=x}};
 assert.equal(v.c7Speak('Sample narration','relay'),true);assert.equal(v.imPlayCue('message'),false);assert.ok(spoken);spoken.onend();assert.equal(v.imPlayCue('message'),true);
 pass('RELAY narration ducks music and suppresses interface effects until speech ends');
 v.imChangePref('musicLevel',900);assert.equal(v.imPrefs().musicLevel,100);v.imChangePref('effectLevel',-50);assert.equal(v.imPrefs().effectLevel,0);
 const settingsReload=env({storage:a.storage});finishStory(settingsReload);const t2=installAudio(settingsReload);assert.equal(settingsReload.win.__im.imPrefs().music,true);assert.equal(t2.created,0);assert.equal(t2.fetched.length,0);assert.equal(settingsReload.id('imAudioToggle').textContent,'Enable audio');
 pass('Audio preferences persist on device, but reload requires an explicit activation for sound');
 v.imMute();assert.equal(v.imMusicNode(),null);assert.equal(v.imPrefs().music,false);assert.equal(v.imPrefs().effects,false);assert.equal(v.imPlayCue('unlock'),false);assert.deepEqual(a.snapshot().campaign.completed,[]);
 pass('Mute immediately stops soundtrack/effects without touching campaign');
 const failed=env();finishStory(failed);const tv=installAudio(failed,{broken:true});failed.win.__im.imAudioToggle();await tick(failed);assert.match(failed.id('imAudioState').textContent,/could not be loaded/);settleQ1(failed);assert.deepEqual([...failed.win.__im.save().completed],[1]);assert.equal(failed.id('imDebrief').hidden,false);
 pass('Audio fetch/decode failure does not block terminal, settlement or visual feedback');
 const blocked=env();finishStory(blocked);installAudio(blocked,{resumeReject:true});blocked.win.__im.imAudioToggle();await tick(blocked);assert.match(blocked.id('imAudioState').textContent,/Audio could not start/);assert.equal(blocked.win.__im.imMusicNode(),null);
 pass('Autoplay policy failure is caught and visual gameplay remains available');
 const mobile=env({mobile:true});finishStory(mobile);installAudio(mobile);settleQ1(mobile);assert.equal(mobile.id('imDebrief').hidden,false);mobile.id('imDebriefBoard').onclick();assert.equal(mobile.id('egBoard').hidden,false);assert.equal(mobile.id('imDebrief').hidden,true);
 const html=fs.readFileSync(build,'utf8');assert.match(html,/id="imDebrief"[^>]*hidden/);assert.match(html,/id="imAudioToggle"[^>]*aria-pressed="false"/);assert.match(html,/body\[data-ui-motion=reduce\] \.im-reveal\{animation:none\}/);
 pass('Mobile-mode debrief navigation, accessible mute and reduced-motion styles');
 // Verify four original encoded audio files are in the web shell and standalone assets are local data URIs.
 const web=path.join(root,'web/0.8D'),assets=fs.readdirSync(path.join(web,'assets')).filter(f=>f.endsWith('.mp3'));
 assert.equal(assets.length,4);for(const f of assets)assert.deepEqual(fs.readFileSync(path.join(web,'assets',f)),fs.readFileSync(path.join(root,'game-src/media',f.split('.')[0]+'.mp3')));
 assert.ok(Object.values(v.imAudioAssets).every(x=>x.startsWith('data:audio/mpeg;base64,')));assert.equal(assets.every(f=>fs.readFileSync(path.join(web,'sw.js'),'utf8').includes(f)),true);
 pass('Standalone audio is self-contained; all four separately hashed PWA assets are included in offline cache');
 console.log(n+' immersion scenarios passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
