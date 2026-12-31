"""Generate 0.7J from 0.7I; preserve all non-file gameplay and campaign schema."""
from pathlib import Path
p=Path(__file__).resolve().parent;root=p.parents[1]
s=(root/'NULL_ACCESS_Build_0_7I.html').read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
rep('Build 0.7I Development — Mission Guidance','Build 0.7J Development — Evidence Guidance')
rep('terminal v0.7I DEV','terminal v0.7J DEV')
rep('function c4Hints(m){return coachSpecs[m.level]?.hints||c4Intel[m.level-1].hints;}','function c4Hints(m){return isEvidenceMission(m)?evidenceHints(m):coachSpecs[m.level]?.hints||c4Intel[m.level-1].hints;}')
rep('const resolvePath=path=>normalizePath(path.startsWith(\'/\')?path:cwd+\'/\'+path);','const resolvePath=path=>normalizePath(path.startsWith(\'/\')?path:cwd+\'/\'+path);\n'+(p/'evidence.js').read_text())
rep('const hints=c4Hints(m),idx=(s.hintIndex||0);','const hints=c4Hints(m),idx=evidenceHintIndex(m,n,s.hintIndex||0);')
# Mark reads and searches from the executed command, not a fragile pre-dispatch string comparison.
a="if(m.level>=11){if(cmd==='cat '+m.path||cmd==='cat case'+m.level+'.txt')st.caseRead=true;if(cmd==='cat /home/rookie/bonus'+m.level+'.txt'||cmd==='cat bonus'+m.level+'.txt')st.caseBonus=true;if(!m.lang&&st.caseRead&&cmd.toLowerCase().startsWith('grep '+m.answer.toLowerCase()+' ')&&resolvePath(cmd.split(/\\s+/).slice(2).join(' '))===m.path)st.caseProof=true;if(cmd.startsWith('submit ')&&st.caseRead&&st.caseProof&&cmd.slice(7).trim().toLowerCase()===m.answer.toLowerCase()){st.caseClosed=true;line('Evidence accepted.','info');finishCheck();return;}}"
b="if(m.level>=11&&/^submit(?:\\s|$)/i.test(cmd)){let value='';try{const args=simTokens(cmd).slice(1);if(args.length===1)value=args[0];}catch{}if(st.caseRead&&st.caseProof&&value.toLowerCase()===m.answer.toLowerCase()){st.caseClosed=true;line('Evidence accepted. Part 3 verified.','info');finishCheck();return;}}"
rep(a,b)
rep("case'cat':{const path=resolvePath(arg);let content=files[path];","case'cat':{let args;try{args=simTokens(cmd).slice(1);}catch(e){line(e.message,'warn');break;}if(args.length!==1||!args[0]){line('Usage: cat FILE. Quote a path if it contains spaces.','warn');break;}const path=resolvePath(args[0]);let content=files[path];")
rep("if(path.endsWith('welcome.txt'))s.readWelcome=true;","if(m.level>=11){if(path===m.path){s.caseRead=true;if(isEvidenceMission(m)&&!s.caseProof)line('Part 1 verified. Next, use grep to display the Evidence marker line.','info');}if(path==='/home/rookie/bonus'+m.level+'.txt')s.caseBonus=true;}if(path.endsWith('welcome.txt'))s.readWelcome=true;")
# Retain the previous grep lab behavior while using the same parsed literal matching result.
start=s.index("case'grep':{");end=s.index("\ncase'scan':",start)
old=s[start:end]
new="""case'grep':{let parsed;try{parsed=simGrepArgs(simTokens(cmd).slice(1));}catch(e){line(e.message,'warn');break;}
const {rest,numbered,whole}=parsed;if(rest.length!==2||!rest[0]||!rest[1]){line('Usage: grep [-i -n -F -w] WORD FILE. Quote phrases containing spaces, e.g. grep "Evidence marker" case16.txt.','warn');break;}
const [word,path]=rest,full=resolvePath(path);if(!Object.hasOwn(files,full)){line('File not found: '+full,'error');if(isEvidenceMission(m)&&!s.caseProof)line('Current case file: '+m.path,'warn');break;}
const content=files[full],rows=content.split('\\n').map((text,i)=>({text,n:i+1})).filter(row=>simLiteralMatches(row.text,word,whole)),matches=rows.map(row=>row.text);
line(rows.map(row=>numbered?row.n+':'+row.text:row.text).join('\\n')||'No matches found.','info');
evidenceGrepFeedback(m,s,full,matches);
if(full==='/var/log/access.log'){if(s.readLog&&c7RepeatedFailures(matches)){s.foundSuspicious=true;if(m.level===2)line('Objective verified: repeated failed login entries isolated. Compare the account names and submit the repeated username.','info');}else if(m.level===2){line(s.readLog?'This filter must isolate two or more failed entries for the same account. Try grep failed /var/log/access.log.':'Read /var/log/access.log with cat before filtering.','warn');}}
if(full.endsWith('app.conf')&&word.toLowerCase()==='orbit-7')s.foundKey=true;if(full.endsWith('app.conf')&&word.toLowerCase()==='demo-api')s.foundService=true;finishCheck();break}"""
rep(old,new)
rep("case'submit':if(arg.toLowerCase()==='ghost_admin'", "case'submit':if(m.level>=11){line(evidenceSubmitFeedback(m,s,arg),'warn');break;}if(arg.toLowerCase()==='ghost_admin'")
rep("grep:'grep WORD FILE — find matching lines in a simulated file'","grep:'grep [-i -n -F -w] WORD FILE — find literal matching lines (case-insensitive). Quote phrases, e.g. grep \"Evidence marker\" case16.txt. -n shows line numbers; -w matches whole words.'")
rep("{cmd:'grep',category:'Search',syntax:'grep WORD FILE',desc:'Find lines containing a word in a file.',example:'grep failed /var/log/access.log'},","{cmd:'grep',category:'Search',syntax:'grep [-i -n -F -w] WORD FILE',desc:'Find literal text in a file (case-insensitive). Quote phrases containing spaces. -n shows line numbers, -w matches whole words, -F uses literal text.',example:'grep failed /var/log/access.log'},")
rep("cmd==='grep'&&arg===2||cmd==='ls'","cmd==='grep'&&simGrepPathReady(preceding)||cmd==='ls'")
rep("if(m.lang&&step===m.steps[1]&&coachSpecs[m.level])return 'Run & validate '+m.lang.toUpperCase()+' code in Code Studio (all required datasets)';","if(m.lang&&step===m.steps[1]&&coachSpecs[m.level])return 'Run & validate '+m.lang.toUpperCase()+' code in Code Studio (all required datasets)';\n if(isEvidenceMission(m)&&step===m.steps[1])return 'Use grep to display the Evidence marker line in case'+m.level+'.txt';\n if(isEvidenceMission(m)&&step===m.steps[2])return 'Submit only the identifier from the verified evidence line (submit CODE)';")
rep("if(m.lang&&index===1&&coachSpecs[m.level])next=coachSpecs[m.level].goal+' Open Code Studio, use the coding guide, then Run & validate. Your code must pass '+c7DatasetCount()+' datasets.';","if(m.lang&&index===1&&coachSpecs[m.level])next=coachSpecs[m.level].goal+' Open Code Studio, use the coding guide, then Run & validate. Your code must pass '+c7DatasetCount()+' datasets.';\n if(isEvidenceMission(m)&&index===1)next='Use grep to display the Evidence marker line in '+m.path+'. Search for the identifier you observed, or the quoted phrase \"Evidence marker\". The matching evidence line must appear in the terminal before you can submit.';\n if(isEvidenceMission(m)&&index===2)next='Type submit followed by only the identifier after Evidence marker: in the line you found.';")
rep("if(index===1)return m.lang?{kind:'studio',value:'Open Code Studio'}:{kind:'command',value:'grep '};","if(index===1)return m.lang?{kind:'studio',value:'Open Code Studio'}:{kind:'command',value:'grep \"Evidence marker\" '+m.path};")
target=root/'NULL_ACCESS_Build_0_7J.html'
target.write_text(s)
print(target.name,target.stat().st_size)
