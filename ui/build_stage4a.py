"""Generate the Stage 4A standalone HTML from the unchanged Build 0.6.1 source."""
from pathlib import Path
import re, sys, hashlib
root=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_6_1.html'
if not base.exists(): base=root/'dev/NULL_ACCESS_Build_0_6_1.html'
out=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7A.html'
s=base.read_text()
original=s
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
def between(a,b,replacement):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+replacement+s[j:]
def line(start,new):
 global s
 matches=[l for l in s.splitlines() if l.startswith(start)]
 assert len(matches)==1,start
 replace(matches[0],new)
def nav(id,icon,label,mobile=False):
 return f'<button type="button" data-view="{id}" data-ui-primary="{id}"'+(' data-ui-mobile="1"' if mobile else '')+f'><span class="navico" aria-hidden="true">{icon}</span><span>{label}</span></button>'
def apps(mobile=False):
 return '<button type="button" data-ui-apps><span class="navico" aria-hidden="true">▦</span><span>'+('Apps' if mobile else 'All applications')+'</span></button>'
replace('<title>NULL//ACCESS — Hacker Simulator</title>','<title>NULL//ACCESS — Build 0.7A Development</title>')
replace('initial-scale=1','initial-scale=1,viewport-fit=cover')
replace('</style></head>','</style><style id="stage4a-style">\n'+(root/'ui/foundation.css').read_text()+'\n</style></head>')
between('<header class="top">','<main class="panel">','''<a class="skip-link" href="#uiWorkspace">Skip to workspace</a>
<header class="top"><div class="brand-block"><div class="brand">NULL<span>//</span>ACCESS</div><div class="brand-sub">NULL//OS · BUILD 0.7A DEV</div></div>
<div class="header-finance" aria-label="Campaign status"><div class="hud-stat wallet"><small>WALLET</small><b id="cash">$1,000</b></div><div class="hud-stat"><small>CALENDAR</small><b id="uiHeaderDay">Day 0</b></div><div class="hud-stat"><small>QUESTS</small><b id="uiHeaderQuest">0/20</b></div><div class="ui-save">Save: <b id="saveState" role="status">enabled</b></div></div>
<div class="header-actions"><button id="uiNoticeBell" type="button">Activity <span id="uiNoticeCount">0</span></button><button id="accountOpen" type="button">ACCOUNT · GUEST</button></div></header>
<div class="ticker" aria-label="Simulated news ticker"><div class="ticker-label">SIGNALS</div><div class="ticker-window"><div class="ticker-track" id="tickerTrack">Training range online · Contract board refreshed · SQL and Python exercises available · All activity remains in this fictional simulation · </div></div><button id="uiTickerToggle" type="button" aria-pressed="false">Pause feed</button></div>
<div class="toast-stack" id="toastStack" role="status" aria-live="polite"></div>
<div class="layout"><aside class="panel leftcol"><nav aria-label="Primary navigation" class="pad nav">'''+''.join(nav(*x) for x in [('desktop','⌂','Mission Control'),('game','>_','Terminal'),('tasks','▤','Missions'),('studio','{ }','Code Studio'),('campaign','$','Finance')])+apps()+'''</nav><div class="sidebar-bottom"><button type="button" data-goto="ossettings">Settings</button><div class="ui-profile"><strong id="operatorAlias">rookie_01</strong><small id="uiProfileRank">SCRIPT KIDDIE</small><span class="ui-sr" id="rank">SCRIPT KIDDIE</span><small>Reputation <b id="rep">0</b></small></div></div></aside>
''')
replace('<main class="panel">','<main class="panel" id="uiWorkspace" tabindex="-1" aria-label="Application workspace">')
between('<section id="desktop"','<section id="filemanager"','''<section id="desktop" class="screenview"><div class="ui-home"><div class="ui-row ui-spread"><p id="osSummary" class="dim"></p><button type="button" data-goto="tasks">Campaign missions</button></div><div class="ui-homehero"><span id="uiHomeKicker" class="ui-kicker"></span><h1 id="uiHomeTitle">Mission Control</h1><p id="uiHomeDesc"></p><div class="ui-row"><button type="button" id="uiResumeMission" class="ui-action">Continue mission</button><span id="uiHomeReward" class="tag ui-ok"></span></div></div>
<div class="ui-grid"><div class="ui-metric money"><small>Available cash</small><b id="uiHomeCash">$1,000</b></div><div class="ui-metric"><small>Campaign quests</small><b id="uiHomeQuest">0 / 20</b></div><div class="ui-metric"><small>Next periodic cost</small><b id="uiHomeExpense">$850</b><small id="uiHomeExpenseDate"></small></div><div class="ui-metric"><small>Virtual calendar</small><b id="uiHomeDay">Day 0</b></div></div>
<details id="uiFirstGuide" class="ui-guide"><summary>New operator? Start here</summary><p>Open your mission briefing, follow the objectives in the simulated terminal, and request a hint if you get stuck. Read the Command Dictionary for syntax or practice Python and SQL in Code Studio.</p><div class="ui-row"><button data-goto="dictionary">Command dictionary</button><button data-goto="academy">Programming academy</button></div></details>
<section><h3>Quick access</h3><div id="osDesktopGrid"></div></section><section><h3>GHOST investigation</h3><div class="ui-row"><button data-goto="campaign">Evidence &amp; detective fund</button><button data-goto="mailbox">Mission mailbox</button></div></section></div></section>''')
between('<section id="ossettings"','<section id="game"','''<section id="ossettings" class="screenview"><div class="pad"><h2>Desktop &amp; accessibility</h2><div class="setting"><label for="osTheme">Theme</label><select id="osTheme"><option value="matrix">Matrix hybrid</option><option value="amber">Amber cyberpunk</option><option value="ice">Ice blue</option></select></div><div class="setting"><label for="osWall">Wallpaper</label><select id="osWall"><option value="default">Atmospheric</option><option value="grid">Grid</option><option value="plain">Solid</option></select></div><button id="osResetLayout">Reset window layout</button>
<div class="settings-section"><h3>Accessibility (this device)</h3><div class="setting"><label for="uiScale">Text size</label><select id="uiScale"><option value="100">100%</option><option value="115">115%</option><option value="130">130%</option><option value="150">150%</option></select></div><div class="setting"><label for="uiMotion">Animation</label><select id="uiMotion"><option value="system">Use system setting</option><option value="reduce">Reduced motion</option></select></div><div class="setting"><label for="uiTicker">Signal feed</label><select id="uiTicker"><option value="live">Animated</option><option value="paused">Paused</option></select></div><div class="setting"><label><input id="uiCodeTab" type="checkbox"> Use Tab to indent code (Escape restores keyboard navigation)</label><small>By default Tab moves focus. Use Ctrl+] or the Indent button for indentation.</small></div><button id="uiResetDisplay">Reset display preferences</button><p id="uiPrefsStatus" role="status"></p></div><div class="settings-section"><h3>Campaign data</h3><p>Resetting clears the current campaign progress. This is separate from display preferences.</p><button id="reset">Reset campaign progress</button></div></div></section>''')
between('<section id="game"','<section id="tasks"','''<section id="game" class="screenview active"><div class="termhead"><div class="lights" aria-hidden="true"><i></i><i></i><i></i></div><span id="uiTerminalMission">Active operation</span><span class="pill">SANDBOXED</span></div><div id="terminal" class="screen" role="log" aria-label="Terminal output" aria-live="polite" aria-relevant="additions" tabindex="0"></div><form id="commandForm" class="inputrow"><span class="promptlabel" aria-hidden="true">rookie@node:~$</span><input id="command" autocapitalize="off" autocorrect="off" enterkeyhint="go" inputmode="text" autocomplete="off" spellcheck="false" placeholder="Type a command… (try: help)" aria-label="Terminal command"><button id="runButton" type="submit">RUN</button></form>
<div class="ui-terminal-tools" aria-label="Terminal shortcuts"><button type="button" id="uiTermPrev" aria-label="Previous command">↑ History</button><button type="button" id="uiTermNext" aria-label="Next command">↓</button><button type="button" id="uiTermComplete">Complete</button><button type="button" class="touch-key" data-ui-insert="/">/</button><button type="button" class="touch-key" data-ui-insert="_">_</button><button type="button" class="touch-key" data-ui-insert="-">-</button><button type="button" id="uiTerminalHint">Hint</button><button type="button" id="uiTerminalTasks">Mission</button><button type="button" data-goto="dictionary">Dictionary</button></div><div id="uiCommandHelp" class="ui-terminal-help" role="status">Enter runs a command. Ctrl+Space completes commands; Tab moves focus.</div></section>
''')
between('<section id="tasks"','<section id="contracts"','''<section id="tasks" class="screenview"><div class="pad" id="taskBoard"></div><div class="ui-taskhead"><div class="ui-row ui-spread"><h3>Campaign chapters</h3><button type="button" id="uiCurrentMission">Current mission</button></div><label for="uiChapterSelect">Select chapter</label><select id="uiChapterSelect"><option value="active">Active chapter</option>'''+''.join(f'<option value="{i}">Chapter {i} · Quests {i*4-3}–{i*4}</option>' for i in range(1,6))+'''</select><p class="dim" id="uiChapterLabel"></p></div><div id="levelList" aria-label="Chapter missions"></div></section>
''')
replace('</textarea></div><div class="studio-controls">','</textarea></div><div class="code-keys" aria-label="Code editing shortcuts"><button type="button" data-ui-code="indent">Indent</button><button type="button" data-ui-code=":">:</button><button type="button" data-ui-code="(">(</button><button type="button" data-ui-code=")">)</button><button type="button" data-ui-code="_">_</button><button type="button" data-ui-code="=">=</button><button type="button" data-ui-code="&quot;">&quot;</button></div><div class="studio-controls">')
replace('The simulator shows their output; arbitrary Python code is not executed.','The terminal simulates these named scripts. To write and execute real Python or SQL against fictional datasets, use Code Studio (the initial runtime download requires internet).')
between('<aside class="panel rightcol">','<style>\n#accountOpen','''<aside class="panel rightcol" aria-label="Current mission context"><h2>Mission context</h2><div class="sideitem"><div id="uiContextChapter" class="ui-kicker"></div><div id="activeTitle" class="value">Boot sequence</div><p id="activeDesc" class="dim"></p><div id="uiContextProgress" class="progress" role="progressbar" aria-label="Mission objective progress" aria-valuemin="0"><div id="progressBar"></div></div><div id="progressText" class="dim"></div><ol id="uiContextObjectives" class="ui-objectives"></ol><div id="uiContextBonus"></div><div class="ui-row"><small>Core reward</small><strong id="uiContextReward"></strong></div><div class="ui-row"><small>Next expense</small><strong id="uiContextNextBill"></strong></div><div id="quickHint" class="ui-hint" role="status"></div><div class="actions"><button type="button" id="hintBtn">Get hint</button><button type="button" id="uiContextGo">Mission details</button></div></div><div class="sideitem"><small>Workstation</small><div class="value" id="hardware">Tier 1</div><div id="software" class="dim">Basic toolkit</div><span class="ui-sr" id="levelValue">01</span><span class="ui-sr" id="levelName">First Contact</span></div></aside></div>
<nav id="osDock" aria-label="Open applications"></nav>
<div class="foot"><span>NULL//ACCESS · FICTIONAL TRAINING ENVIRONMENT</span><span>Development build · No real network access</span></div></div>
<nav id="uiMobileNav" aria-label="Mobile navigation">'''+''.join(nav(*x,mobile=True) for x in [('desktop','⌂','Home'),('game','>_','Terminal'),('studio','{ }','Code'),('campaign','$','Finance')])+apps(True)+'''</nav>
<dialog id="uiAppsDialog" class="ui-dialog" aria-labelledby="uiAppsTitle"><div class="ui-row ui-spread"><h2 id="uiAppsTitle">Applications</h2><button id="uiAppsClose" type="button">Close</button></div><label class="ui-sr" for="uiAppSearch">Search applications</label><input id="uiAppSearch" type="search" placeholder="Search applications"><div id="uiAppGroups"></div></dialog>
<dialog id="uiNoticeDialog" class="ui-dialog" aria-labelledby="uiNoticeTitle"><div class="ui-row ui-spread"><h2 id="uiNoticeTitle">Activity &amp; notifications</h2><button id="uiNoticeClose" type="button">Close</button></div><ol id="uiNoticeList"></ol><button id="uiNoticeClear" type="button">Clear activity</button></dialog>
<dialog id="story05" class="story05" hidden aria-labelledby="storyTitle" aria-describedby="storyText"><canvas id="matrixBack" class="matrix-back" aria-hidden="true"></canvas><article><div id="storyArt"></div><h2 id="storyTitle"></h2><p id="storyText"></p><div class="ui-row story-actions"><button type="button" id="storyMotion">Reduce motion</button><button type="button" id="storySkip">Skip introduction</button><button type="button" id="storyNext" class="ui-action">Continue</button></div></article></dialog>''')
replace("terminal v0.6.1","terminal v0.7A DEV")
replace("+x.label));line('BONUS:", "+uiObjectiveLabel(m,x)));line('BONUS:")
replace("toast('BONUS OBJECTIVE AVAILABLE',m.bonusTitle","if(!save.bonuses.includes(m.level))toast('BONUS OBJECTIVE AVAILABLE',m.bonusTitle")
line('function toast(', "function toast(title,message,type='mission'){uiToast(title,message,type)}")
line("$('levelList').innerHTML=", '')
line("$('taskBoard').innerHTML=", '')
replace("let hintIndex=done===0?0:Math.min(done-1,m.hint.length-1);$('quickHint').textContent=m.hint[hintIndex];persist();}","uiRenderAll();persist();}")
replace("const hintText=m.bonusHint;line", "const hintText=m.bonusHint;uiBonusHint={level:m.level,text:hintText};line")
replace("example:'grep ghost_admin /var/log/access.log'","example:'grep failed /var/log/access.log'")
replace("example:'submit ghost_admin'","example:'submit CODE'")
replace('Ghost-admin activity appears in synthetic access logs.','Suspicious account activity appears in synthetic access logs.')
line("$('command').addEventListener('keydown'", "$('command').addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();uiHistory(-1)}else if(e.key==='ArrowDown'){e.preventDefault();uiHistory(1)}else if(e.ctrlKey&&e.code==='Space'){e.preventDefault();uiCompleteCommand()}});")
replace("historyCursor=save.commands.length;input.focus()}","historyCursor=save.commands.length;if(save.currentView==='game'&&!$('story05').open)input.focus()}")
replace("setView('game');hint()};$('reset')","setView('game');hint();uiRenderMission()};$('reset')")
replace("save=initial();revisit=0;historyCursor=0;storyQueue", "save=initial();revisit=0;historyCursor=0;uiResetPresentation();storyQueue")
replace("studioHint=0;studioHighlight();}","studioHint=0;studioHighlight();uiStudioState();}")
line("$('stCode').onkeydown=", "$('stCode').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();$('stRun').click()}else if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();$('stSave').click()}else if((e.ctrlKey&&e.key===']')||(uiPrefs.codeTab&&e.key==='Tab'&&!e.shiftKey)){e.preventDefault();uiInsert(e.target,'    ')}};")
replace("const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function draw", "const reduced=uiPrefs.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced)return;function draw")
replace("$('story05').hidden=false;startMatrix();persist();", "uiStoryOpen();startMatrix();persist();")
replace("else {$('story05').hidden=true;cancelAnimationFrame(matrixFrame);}","else {uiStoryClose();}")
replace("const osApps=", (root/'ui/foundation.js').read_text()+"\nconst osApps=")
replace("desktop:'Desktop',game:'Terminal',tasks:'Tasks'", "desktop:'Mission Control',game:'Terminal',tasks:'Missions'")
replace("campaign:'Evidence & Finance'", "campaign:'Investigation & Finance'")
replace('let osZ=30,','let osZ=110,')
replace("matchMedia('(max-width:850px)')","matchMedia('(max-width:850px), (pointer:coarse) and (max-width:1100px)')")
line("function osDockRender(", "function osDockRender(){uiRenderDock()}")
line("const coreView=setView;", "const coreView=setView;setView=uiNavigate;")
replace("if(view==='desktop')$('osSummary').textContent='Day '+save.day+' · $'+save.cash.toLocaleString()+' · '+save.completed.length+'/20 quests';","if(view==='desktop')uiRenderHome();")
# target only legacy loop (new loop starts with a leading space).
line("for(const [id,label] of Object.entries(osApps))", "uiInitWindows();")
line("for(const id of ['desktop','filemanager'", "")
legacy_reset="document.querySelectorAll('.osfloat').forEach(el=>{el.classList.remove('osfloat');el.style.left='';el.style.top='';el.style.width='';el.style.height=''});"
replace(legacy_reset+"setView('desktop')", "document.querySelectorAll('.screenview').forEach(uiResetWindow);setView('desktop')")
replace("if(osMobile.matches)document.querySelectorAll('.osfloat').forEach(el=>el.classList.remove('osfloat'));setView(save.currentView)});osApply();","if(osMobile.matches)document.querySelectorAll('.screenview').forEach(uiResetWindow);setView(save.currentView)});osApply();uiInit();")
replace("cancelAnimationFrame(matrixFrame);$('story05').hidden=true;storyQueue=[];","uiStoryClose(false);storyQueue=[];uiResetPresentation();")
replace(legacy_reset,"document.querySelectorAll('.screenview').forEach(uiResetWindow);")
# Ensure account script and the original game content remain byte-identical.
scripts=lambda h:re.findall(r'<script>(.*?)</script>',h,re.S)
assert scripts(original)[1]==scripts(s)[1], 'Account module changed'
for marker in ('const missions=[','const extra=','const workerSource=','const stories=','function advanceDay('):
 assert next(l for l in s.splitlines() if l.startswith(marker))==next(l for l in original.splitlines() if l.startswith(marker)),marker
out.write_text(s)
print(f'Generated {out.name} ({out.stat().st_size:,} bytes)')
