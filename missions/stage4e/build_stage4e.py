"""Build 0.7E from the exact 0.7D development HTML, leaving earlier builds untouched."""
from pathlib import Path
import hashlib,json,sys
here=Path(__file__).resolve().parent;root=here.parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'NULL_ACCESS_Build_0_7D.html'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else root/'NULL_ACCESS_Build_0_7E.html'
raw=src.read_bytes()
assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()=='33905beb1b98d5e959c1b60a5f8c6e3225bfc43f'
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a))
 s=s.replace(a,b,1)
def line(a,b):
 rows=[x for x in s.splitlines() if x.startswith(a)]
 assert len(rows)==1,(a,len(rows))
 rep(rows[0],b)
def read(name):return (here/name).read_text()
s=s.replace('Build 0.7D Development','Build 0.7E Development').replace('terminal v0.7D DEV','terminal v0.7E DEV')
rep('</style></head>','</style><style id="stage4e-experience-style">\n'+read('experience.css')+'\n</style></head>')
rep('id="runButton" type="submit">RUN</button></form>','id="runButton" type="submit">RUN</button></form><div id="c8Suggestions" role="listbox" aria-label="Terminal autocomplete" hidden></div>')
rep('Enter runs a command. Ctrl+Space completes commands; Tab moves focus.','Enter runs the command. Tab accepts a suggestion; ↑/↓ select; Esc dismisses. Ctrl+Space opens completion.')
rep('<div class="studio-controls"><button id="stPy">Python</button>', '<button id="c8LibraryOpen" type="button" class="ui-action">Mission Python files</button><div id="c8PracticePanel"><div class="studio-controls"><button id="stPy">Python</button>')
rep('<button data-goto="game">Return to Terminal</button></div><div id="rcWorkspace"','<button data-goto="game">Return to Terminal</button></div>'+read('script-library.html')+'</div><div id="rcWorkspace"')
rep('<div id="storyArt"></div><h2 id="storyTitle">','<div id="storyArt"></div>'+read('chapter-controls.html')+'<h2 id="storyTitle">')
rep('<p id="storyText"></p><div class="c7-intro-mode"','<p id="storyText"></p>'+read('chapter-buttons.html')+'<div class="c7-intro-mode"')
rep('<button id="c7ReplayIntro" type="button">Replay opening cinematic</button>','<button id="c7ReplayIntro" type="button">Replay opening cinematic</button>'+read('chapter-settings.html'))
# Built-in Python reports and live editable source.
lib=read('script-library.js').replace('@LIBRARY_JSON@',read('script-library.json')).replace('@WORKER_JSON@',json.dumps(read('python-worker.js'),ensure_ascii=False))
rep('const studioCSV=',lib+'\n'+read('autocomplete.js')+'\nconst studioCSV=')
line("case'python':", "case'python':c8TerminalPython(arg);break;")
rep('Run an approved built-in training script. The game simulates the script output; it does not execute arbitrary Python code.','Run a mission Python file. View and edit the complete source in Code Studio → Mission Python files. Edited files run live; unchanged files have an offline training fallback.')
rep('In this game, use the built-in scripts to practice analysis flow.','In Code Studio, open the mission Python files and inspect or modify the loops.')
rep("isolate:'isolate node-04 — isolate the mock incident host'","isolate:'isolate node-04 — isolate the mock incident host',python:'python SCRIPT.py — run an editable training file; python --live SCRIPT.py forces live execution. See Code Studio.'")
rep('Execute the supplied script in the simulator. Read its output carefully, then run the detail report','Read and run the supplied Python source in Code Studio or the terminal. Read its output carefully, then run the detail report')
rep("for(const k of Object.keys(studioDefaults))if(typeof f?.[k]==='string')studioFiles[k]=f[k]","for(const k of Object.keys(studioDefaults))if(typeof f?.[k]==='string')studioFiles[k]=f[k];const edits=c8CleanEdits(f?.scripts);if(Object.keys(edits).length)studioFiles.scripts=edits")
rep('function cleanStudio(raw){return {python:typeof raw?.python===\'string\'?raw.python:studioDefaults.python,sql:typeof raw?.sql===\'string\'?raw.sql:studioDefaults.sql}}',"""function cleanStudio(raw){const result={python:typeof raw?.python==='string'?raw.python:studioDefaults.python,sql:typeof raw?.sql==='string'?raw.sql:studioDefaults.sql};const scripts=c8CleanEdits(raw?.scripts);if(Object.keys(scripts).length)result.scripts=scripts;return result;}""")
rep("let content=files[path];if(!content){line('File not found: '","let content=files[path];if(!Object.hasOwn(files,path)){line('File not found: '")
# Context-aware completion, no proof or run on selection.
line("$('command').addEventListener('keydown',", "$('command').addEventListener('keydown',c8Key);")
rep("input.value='';historyCursor=save.commands.length;","input.value='';c8CloseComplete();historyCursor=save.commands.length;")
a=s.index('function uiCompleteCommand(){');b=s.index('function uiHistory(',a);s=s[:a]+"function uiCompleteCommand(){c8CompleteButton();}\n"+s[b:]
rep("input.value=save.commands[historyCursor]||'';input.focus();","input.value=save.commands[historyCursor]||'';c8CloseComplete();input.focus();")
rep("el.focus();if(el.id==='stCode')studioSave();","el.focus();if(el.id==='stCode')studioSave();if(el.id==='command'){c8Dismissed=false;c8ShowComplete();}")
rep("function uiInit(){\n c7RelayInit();c7StoryInit();fInitUI();","function uiInit(){\n c8InitLibrary();c8AutocompleteInit();c8FilmInit();c7RelayInit();c7StoryInit();fInitUI();")
rep("function uiResetPresentation(){\n c7RelayReset();","function uiResetPresentation(){\n c8ResetUI();c7RelayReset();")
rep("if(m.lang&&m.steps.findIndex(x=>!x.test(flags))===1){if(studioLang!==m.lang)","if(m.lang&&m.steps.findIndex(x=>!x.test(flags))===1){c8Back();if(studioLang!==m.lang)")
# Code Studio and terminal offer distinct practice and mission source editors.
rep("function studioSwitch(lang){studioSave();","function studioSwitch(lang){c8Back();studioSave();")
# Expose existing Python files in file explorer with a direct route to editing.
rep("$('osRead').onclick=()=>{if(osSelected){setView('game');$('command').value='cat '+osSelected;executeCommand()}};","$('osRead').onclick=()=>{if(osSelected){if(osSelected.startsWith('/code/python/')&&Object.hasOwn(c8Library.scripts,osSelected.split('/').at(-1))){c8Open(osSelected.split('/').at(-1));return}setView('game');$('command').value='cat '+osSelected;executeCommand()}};")
# Chapter films; opening scenes unchanged. Chapters play silent with captions and optional speech.
films=read('chapter-films.js').replace('@FILMS_JSON@',read('chapter-films.json'))
rep('// NULL//OS Stage 4A. Presentation-only state;',films+'\n// NULL//OS Stage 4A. Presentation-only state;')
rep('function c7StoryLeave(){c7StoryHalt();','function c7StoryLeave(){c8ChapterClose();c7StoryHalt();')
old=next(x for x in s.splitlines() if x.startswith('let storyQueue=[];function showStory('))
start=old.index("$('storyArt').innerHTML=");end=old.index('uiStoryOpen();',start)
new=old[:start]+old[end:]
new=new.replace('uiStoryOpen();startMatrix();persist();','uiStoryOpen();c8ChapterShow(n);c8FilmSelect();startMatrix();persist();')
rep(old,new)
rep("uiPrefs.motion=value;uiApplyPrefs(true);","uiPrefs.motion=value;uiApplyPrefs(true);c8FilmMotion();")
rep("function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();c7RelayRender();}","function uiRenderAll(){uiRenderMission();uiRenderHome();uiStudioState();fMissionContext();c7RelayRender();c8FilmSelect();}")
# Show completion can be dismissed when leaving terminal; avoid suggestions covering other screens.
rep("const previous=save.currentView;\n if(osMobile.matches)","const previous=save.currentView;if(view!=='game')c8CloseComplete();\n if(osMobile.matches)")
dst.write_text(s);print(f'{dst.name}: {dst.stat().st_size:,} bytes')
