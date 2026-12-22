"""Generate the Stage 4B standalone development build. Never edits production.
Uses the approved Stage 1–3 CommonJS models without changing their source.
"""
from pathlib import Path
import hashlib, re, sys
root=Path(__file__).resolve().parents[2]; here=Path(__file__).resolve().parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7A3.html'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7B.html'
raw=src.read_bytes()
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()=='9399cfaca67d57442b134c30c0142d7123e18dd8'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
def line(a,b):
 matches=[l for l in s.splitlines() if l.startswith(a)]
 assert len(matches)==1,a
 rep(matches[0],b)
def between(a,b,replacement):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+replacement+s[j:]
# Browser module wrappers with a small assertion interface. The demo/simulation entry points never run.
bundle="""const FinanceModels=(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg||'Financial invariant failed')};
 const assert={ok:check,equal:(a,b,msg)=>check(a===b,msg),deepEqual:(a,b,msg)=>check(JSON.stringify(a)===JSON.stringify(b),msg)};
 const mods={};
 const req=id=>id==='node:assert/strict'?assert:mods[id];
"""
for name in ['economy-model.cjs','bank-model.cjs','distress-model.cjs']:
 bundle+=f"{{const module={{exports:{{}}}};(function(require,module){{\n{(root/'economy'/name).read_text()}\n}})(req,module);mods['./{name}']=module.exports;}}\n"
bundle+="return {economy:mods['./economy-model.cjs'],bank:mods['./bank-model.cjs'],distress:mods['./distress-model.cjs']};})();\n"
# Bundle source before any save creation/normalization.
rep('const initial=()=>',bundle+(here/'finance-engine.js').read_text()+'\n'+(here/'finance-ui.js').read_text()+'\nconst initial=()=>')
rep('Build 0.7A.3 Development','Build 0.7B Development')
rep('BUILD 0.7A.3 DEV','BUILD 0.7B DEV')
rep('terminal v0.7A.3 DEV','terminal v0.7B DEV')
rep('</style></head>','</style><style id="stage4b-finance-style">\n'+(here/'finance.css').read_text()+'</style></head>')
between('<section id="campaign" class="screenview">','<section id="academy"',(here/'finance.html').read_text())
rep('<div id="quickHint" class="ui-hint"','<p id="finContext"></p><div id="quickHint" class="ui-hint"')
# HUD warning added near cash info.
rep('<div class="toast-stack" id="toastStack"','<div id="finHudStatus" role="status" hidden></div><div class="toast-stack" id="toastStack"')
# Add bank app to launcher and quick access.
rep("['campaign','Investigation & Finance'],['mailbox'","['campaign','Investigation & Finance'],['bank','NULL//BANK'],['mailbox'")
rep("campaign:'Investigation & Finance',academy:","campaign:'Investigation & Finance',bank:'NULL//BANK',academy:")
rep("['filemanager','securechat','academy','upgrades','contracts','feed'].includes(id)","['filemanager','securechat','academy','upgrades','contracts','feed','bank'].includes(id)")
# Separate all guest/account keys. UI-only preferences remain the same.
rep("const GUEST_KEYS={campaign:'nullaccess_v05_save',studio:'nullaccess_v05_studio',prefs:'nullaccess_os06_prefs'};",
"const LEGACY_KEYS={campaign:'nullaccess_v05_save',studio:'nullaccess_v05_studio',prefs:'nullaccess_os06_prefs'};\nconst GUEST_KEYS={campaign:'nullaccess_07_save',studio:'nullaccess_07_studio',prefs:'nullaccess_07_prefs'};\nlet fCopyLegacy=false,fGuestStorageBlocked=false;")
rep("localStorage.getItem('nullaccess_061_account_session')","localStorage.getItem('nullaccess_07_account_session')")
rep("const base=initial();if(!record(raw))return base;","const base=initial();if(!record(raw))return fAttach(base,null);")
rep("const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=missions.length;","const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=missions.length;")
rep(" return base;\n}\nfunction loadSave(){return cleanCampaign(safeRead(GUEST_KEYS.campaign));}",
""" return fAttach(base,raw);
}
function loadSave(){
 let stored=null;try{stored=localStorage.getItem(GUEST_KEYS.campaign)}catch(e){}
 if(stored!==null){try{const raw=JSON.parse(stored);if(!record(raw))throw Error('Invalid save shape');return cleanCampaign(raw)}catch(e){fGuestStorageBlocked=true;console.error('Existing 0.7 save retained:',e);return cleanCampaign(null)}}
 const legacy=safeRead(LEGACY_KEYS.campaign);
 if(legacy&&confirm('Copy your earlier NULL//ACCESS guest campaign into Build 0.7? The original save stays unchanged. New costs apply only from this point.')){try{fCopyLegacy=true;return cleanCampaign(legacy)}catch(e){fCopyLegacy=false;console.error(e)}}
 return cleanCampaign(null)
}""")
rep("if(accountSlot){window.NullAccountCheckpoint?.();return;}localStorage.setItem(GUEST_KEYS.campaign","if(accountSlot){window.NullAccountCheckpoint?.();return;}if(fGuestStorageBlocked){$('saveState').textContent='damaged checkpoint retained · session only';return;}localStorage.setItem(GUEST_KEYS.campaign")
rep("try{const f=JSON.parse(localStorage.getItem('nullaccess_v05_studio'));", "try{const f=safeRead(GUEST_KEYS.studio)||(fCopyLegacy?safeRead(LEGACY_KEYS.studio):null);")
rep("osPrefs=cleanPrefs(safeRead(GUEST_KEYS.prefs));","osPrefs=cleanPrefs(safeRead(GUEST_KEYS.prefs)||(fCopyLegacy?safeRead(LEGACY_KEYS.prefs):null));")
# Ensure fresh account snapshot includes finance state with a stable seed; reset creates a new run.
rep("campaign:initial(),studio:{...studioDefaults}","campaign:cleanCampaign(null),studio:{...studioDefaults}")
rep("save=initial();revisit=0;historyCursor=0;uiResetPresentation();","save=cleanCampaign(null);fGuestStorageBlocked=false;revisit=0;historyCursor=0;uiResetPresentation();")
# No real-time time or costs. Use authoritative model for all monetary actions.
line("function finishCheck()", "function finishCheck(){fFinish()}")
line("function claimContract(", "function claimContract(id){return fClaim(id)}")
line("function buy(id){const u=", "function buy(id){return fBuy(id)}")
line("function advanceDay(", "// Virtual time advances exclusively through the financial engine.")
# Preserve original coding mission instructions; replace old financial HTML.
old=next(x for x in s.splitlines() if x.startswith('function renderCampaign(){'))
prefix=old.split("const host=$('campaignData');",1)[0]
rep(old,prefix+"fCapture();fRenderFinance();}")
# Block progression commands while bankrupt or won (readable archive via apps remains).
rep("function run(raw){const cmd=raw.trim();if(!cmd)return;","function run(raw){const cmd=raw.trim();if(!cmd)return;if(!fActive()){line('Campaign is locked. Review Finance for checkpoint recovery or final results.','warn');setView('campaign');return;}")
# Preserve coding practice but no money awarded after bankruptcy.
rep("if(e.data.ok&&studioMission===active().level","if(fActive()&&e.data.ok&&studioMission===active().level")
# Physical capability gate: explicitly accept a relevant fictional lab rental.
rep("case'analyze':if(!save.upgrades.includes('suite')){line('Tool unavailable. Purchase Forensics Suite in Black Market.','error');break}","case'analyze':if(!save.upgrades.includes('suite')&&m.level===4&&!save.completed.includes(4)&&!fAcceptRental()){line('Authorize a Forensics Suite rental in Finance or purchase it first.','warn');break}")
rep("analyze app.conf — inspect the demo config (requires Forensics Suite)","analyze app.conf — inspect the demo config (owned or authorized rental)")
# Existing marketplace, add upfront price, weekly upkeep and rentals.
rep("let bought=save.upgrades.includes(u.id);return","let bought=save.upgrades.includes(u.id);return")
rep("${u.price} · ${u.kind.toUpperCase()}</div><div class=\"actions\"><button data-buy=\"${u.id}\" ${bought||save.cash<u.price?'disabled':''}","${u.price} · ${u.kind.toUpperCase()}</div><p class=\"dim\">Upkeep: $${E.UPGRADE[u.id].week}/week · Rental: $${E.RENTAL[u.id].price} per relevant quest</p><div class=\"actions\"><button data-buy=\"${u.id}\" ${bought||save.cash<u.price||B.arrears(fCash())||!fActive()?'disabled':''}")
# Avoid using constant $850 in any visible financial context.
rep("$('uiContextNextBill').textContent='Day '+uiNextBillDay()+' · $850';","$('uiContextNextBill').textContent='Day '+fNextBill().day+' · '+fMoney(fNextBill().amount);")
rep("$('uiHomeExpense').textContent='$850';","$('uiHomeExpense').textContent=fMoney(fNextBill().amount);")
rep("'. Weekly costs: $850.'","'. Next weekly bill: '+fMoney(fNextBill().amount)+'.'")
rep("function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();}","function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();}")
rep("function uiInit(){\n netInit();","function uiInit(){\n fInitUI();\n netInit();")
# Include financial quote in quest board as well as Finance and side context.
rep("+'</b></div></div><ol class=\"ui-objectives\">'+uiObjectives(m)","+'</b></div></div>'+(fQuoteSummary(m.level)?'<p class=\"fin-status\" >Settlement: '+fMoney(fQuoteSummary(m.level).net)+' net after '+fMoney(fQuoteSummary(m.level).fee+fQuoteSummary(m.level).rental)+' fees/rental. <button data-ui-mission=\"finance\">Review quote</button></p>':'')+'<ol class=\"ui-objectives\">'+uiObjectives(m)")
rep("if(x.dataset.uiMission==='current'){","if(x.dataset.uiMission==='finance'){setView('campaign');return;}if(x.dataset.uiMission==='current'){")
# Update terminal and home expense text with actual next-week quote. Re-render on bank opening.
rep("function osRefresh(view){if(view==='desktop')uiRenderHome();","function osRefresh(view){if(view==='desktop'){uiRenderHome();fMissionContext();}if(view==='bank')fRenderBank();")
# Keep bankruptcy/won status visible in Mission Control; no core mission actions can bypass a lock.
rep("function uiOpenCurrent(){\n revisit=0;","function uiOpenCurrent(){\n if(!fActive()){setView('campaign');return;}revisit=0;")
rep("function uiSelectMission(n){\n if(!Number.isInteger(n)","function uiSelectMission(n){\n if(!fActive()){setView('campaign');return false;}if(!Number.isInteger(n)")
rep("$('uiResumeMission').textContent=finished?'Open investigation':'Continue mission';","$('uiResumeMission').textContent=fStage().status==='bankrupt'?'Review bankruptcy':finished?'Open investigation':'Continue mission';")
rep("function uiResetPresentation(){\n netReset();","function uiResetPresentation(){\n fRecoverySelected='';fRecoveryMessage='';fBankMessage='';fFinanceMessage='';$('finProof').value='';$('finRepayAmount').value='';netReset();")
# All account copies use a new cloud document and local checkpoint namespace, never the existing path.
rep("const MARKER='nullaccess_061_account_session', CACHE='nullaccess_061_checkpoint_';","const MARKER='nullaccess_07_account_session', CACHE='nullaccess_07_checkpoint_';")
# Separate tab identity for development save.
s=s.replace('nullaccess_061_tab','nullaccess_07_tab')
rep("save:modules.fs.doc(db,'players',uid,'saves','campaign')","save:modules.fs.doc(db,'players',uid,'saves','campaign07'),legacy:modules.fs.doc(db,'players',uid,'saves','campaign')")
rep("let modules,auth,db,loading,unsubscribe,session=null,profile=null,remoteConflict=null,user=null,mode='Login'","let modules,auth,db,loading,unsubscribe,session=null,profile=null,remoteConflict=null,legacyCopy=null,user=null,mode='Login'")
rep('<button id="acImport">Copy guest progress to account</button>','<button id="acImportLegacy" hidden>Copy old cloud campaign</button><button id="acImport">Copy guest progress to account</button>')
rep('No cloud checkpoint exists yet. Choose the starting point for this account.','Choose the starting point for your separate Build 0.7 account checkpoint. Existing cloud progress will remain untouched.')
rep("  const remote=parseRemote(await modules.fs.getDocFromServer(refs(u.uid).save));","""  let remote=null,cloudBlocked=false;
  try{remote=parseRemote(await modules.fs.getDocFromServer(refs(u.uid).save))}catch(e){if(e.code!=='permission-denied')throw e;cloudBlocked=true}
  if(cloudBlocked&&cache(u.uid)){const cached=cache(u.uid);activate(u,profile,cached.payload,cached.revision,cached.dirty,{pause:true});status('Development cloud slot not authorized yet. Account copy stays on this device.',true);return}
""")
rep("  show('Migration');$('acGuestSummary').textContent=summary(game.guestSnapshot());status('Profile ready. Choose how to start your first cloud checkpoint.');","""  legacyCopy=null;
  try{const old=await modules.fs.getDocFromServer(refs(u.uid).legacy);if(old.exists()){const v=old.data();if(v.schema===1&&typeof v.payload==='string')legacyCopy=JSON.parse(v.payload)}}catch(e){}
  if(!alive(token,u))return;
  show('Migration');$('acImportLegacy').hidden=!legacyCopy;$('acGuestSummary').textContent=summary(game.guestSnapshot());
  status(cloudBlocked?'Build 0.7 cloud rules are not authorized yet. You can start or copy a private local account checkpoint; no old cloud data will be overwritten.':'Profile ready. Choose how to start your separate 0.7 checkpoint.',cloudBlocked);
""")
rep("$('acImport').onclick=()=>void action(()=>migrate(true));","""$('acImportLegacy').onclick=()=>void action(async()=>{
 const u=user;if(!u?.emailVerified||!profile||!legacyCopy||mode!=='Migration'||auth?.currentUser?.uid!==u.uid)return;
 if(!confirm('Copy the legacy cloud campaign into the separate 0.7 account slot? The original stays unchanged.'))return;
 const data=game.cleanBundle(legacyCopy);legacyCopy=null;activate(u,profile,pack(data),0,true);await flush();
});
$('acImport').onclick=()=>void action(()=>migrate(true));""")
# Error messages explicitly state dev rule requirements; no rules are deployed here.
rep("'permission-denied':'Firestore denied access. Check that the supplied rules are published and your email is verified.'","'permission-denied':'Development cloud slot is not authorized. Your local checkpoint is retained; the original cloud campaign is untouched.'")
# Export name distinguishes new save.
rep("a.download='NULL_ACCESS_checkpoint.json'","a.download='NULL_ACCESS_07_checkpoint.json'")
# On guest migration immediately copy studio into the isolated key; keep legacy intact.
rep("printWelcome();render();if(!restoringAccount)resumeGuestStory();","printWelcome();render();if(fCopyLegacy&&!accountHydrating)studioSave();if(!restoringAccount)resumeGuestStory();")
# Verify no modification to campaign data and actual coding worker source.
old=raw.decode()
for begin,end in [('const missions=[','const extra='),('const extra=','const contracts=['),('const contracts=[','const upgrades='),('const upgrades=[','const initial=')]:
 if begin=='const upgrades=[':continue
 assert old[old.index(begin):old.index(end,old.index(begin))]==s[s.index(begin):s.index(end,s.index(begin))]
for marker in ['const workerSource=','const stories=']:
 assert next(x for x in old.splitlines() if x.startswith(marker))==next(x for x in s.splitlines() if x.startswith(marker))
dst.write_text(s);print(f'Generated {dst.name} ({dst.stat().st_size:,} bytes)')
