// Fictional chapter dispatches. Do not expose recovered evidence tokens in locked briefings.
const c4Chapters=[
 {sender:'RELAY',title:'Workstation // orientation',story:'RELAY forwards the last intact backup of GHOST’s workspace. Learn to read local evidence before trusting a message or connecting to a simulated service.',goal:'Locate the first trace and establish a reliable working routine.'},
 {sender:'RELAY / RANGE DESK',title:'Underground // incident triage',story:'A former client will only speak through a training incident channel. Build a defensible record from logs, SQL queries and scripted summaries.',goal:'Connect the evidence while maintaining the operating budget.'},
 {sender:'ARCHIVIST',title:'Digital Shadows // evidence correlation',story:'An archivist has fragmented records. Each fragment must be checked against the others before the lead can be trusted.',goal:'Reconstruct a timeline and identify the financial trail.'},
 {sender:'ARCHIVIST / RELAY',title:'Project Obsidian // verification',story:'The recovered trail points toward a research operation. A single unverified assertion could invalidate the investigation.',goal:'Use repeatable code and file evidence to validate the lead.'},
 {sender:'CROSS',title:'Last Transmission // handoff',story:'Adrian Cross needs a consistent evidence package and enough funding to act. Verify the last fragments, settle obligations and prepare the handoff.',goal:'Complete the dossier and satisfy the detective funding gate.'}
];
const c4Intel=[
 ['Local navigation','The workstation backup is mounted in a safe training shell. Identify your current directory and read the first instruction before attempting another job.',['Orient yourself: pwd prints the working directory.','Use ls to inspect the visible contents.','Use cat with the welcome file name.']],
 ['Log analysis','A client noticed anomalous failed access events. Correlate repeated entries in the fictional access log instead of guessing the account.',['Read the access log in /var/log.','Use grep failed /var/log/access.log to filter failed events.','Compare account names in repeated failures and submit the suspicious account.']],
 ['Service awareness','The range provides exactly one mock service node. Inspect its banner to learn how simulated connections work.',['Use the scan command on training-node.','Connect only after scanning the provided mock node.','Read the banner at /etc/banner.txt.']],
 ['Configuration audit','A demo configuration contains a training marker. Distinguish a label from a real credential and record only the fictional marker.',['Analyze app.conf in the simulated shell.','Inspect its key label; grep can filter that text file.','Submit the label you found, not a credential.']],
 ['Incident response','A training alert requires a careful evidence-first response. Review the report before isolating the named simulated endpoint.',['Read incident.txt.','Identify the named node, then use isolate with that node.','Submit the incident identifier from the report.']],
 ['SQL filtering','The lab users table needs an analyst to separate failed sign-ins from locked accounts.',['Use sql SELECT * FROM users to see columns.','Filter status = failed.','Filter account_state = locked to identify the locked user.']],
 ['Python scripts','A supplied lab script summarizes the account events. Compare its aggregate output with the detail report.',['Inspect the briefing for the supplied script names.','Use python summarize_logs.py in the simulated terminal.','Use python top_account.py to check the most frequent account.']],
 ['Transaction filters','A fictional transaction register mixes ordinary and flagged entries. Isolate flagged high-value events.',['Use sql SELECT * FROM transactions.','Use a WHERE condition for flagged rows.','Combine the flagged condition with amount > 1000 using AND.']],
 ['Risk scoring','The range risk model converts event counts to a simple score. Verify its explanation rather than assuming it is a real-world risk measure.',['Run python risk_score.py.','Read the score drivers.','Run python explain_risk.py for the explanation.']],
 ['Evidence correlation','Combine the locked-account query with the supplied correlation report before closing the capstone.',['Query users with account_state = locked.','Run python correlate_case.py.','Read its case identifier and submit it only after both evidence steps.']],
 ['File evidence','The archive has a fragment that may connect the prior incident to the missing operator. Inspect it and preserve the recovered label.'],
 ['Witness timeline','A witness left a shift clue in a fictional case file. Record the observed identifier without guessing.'],
 ['SQL aggregation','The payments table contains flagged and unflagged records. Calculate the flagged total in Code Studio; do not type a guessed number.',['Read the case file in Terminal.','Open SQL Studio. Use WHERE flagged = \'yes\' on payments.','Return one scalar using SUM(amount), then submit the verified value in Terminal.']],
 ['Python grouping','The lab access log has recurring failures. Write a repeatable program that groups failed events by username.',['Read the case file, then open Python Studio.','Use csv.DictReader on access_logs.csv, and count only failed rows.','Find the username with greatest count and print it. Submit the verified result in Terminal.']],
 ['Archive search','A hidden archive links earlier fragments. Search the provided case text for its marker.'],
 ['Transmission trace','A fictional transmission record contains a recovered identifier. Match it to the case evidence before submitting.'],
 ['SQL ordering','An analyst must identify the region attached to the largest flagged payment, not simply the highest amount overall.',['Read the case file. Open SQL Studio and examine payments.','Filter flagged rows, then order amount descending.','Select only region and use LIMIT 1. Submit the verified result in Terminal.']],
 ['Python decoding','The evidence file stores encoded text. Decode the provided fictional content using a standard library, then print it.',['Read the case file and use Python Studio.','Read message.txt; the data is Base64, not a password.','Use base64.b64decode(...).decode() and print the decoded text. Submit the verified result.']],
 ['Python counting','Count the failed rows from the provided CSV. A generalized solution must also work on the alternate dataset.',['Read the case file and open Python Studio.','Iterate through access_logs.csv with csv.DictReader.','Count rows where status equals failed, print the number, and submit the verified result.']],
 ['Case handoff','Confirm the last evidence marker in the simulated case archive. Then check finance and the detective requirements.']
].map(([skill,brief,hints],i)=>({skill,brief,hints:hints||['Read the fictional case file in Terminal using cat /home/rookie/case'+(i+1)+'.txt.','Search the file for its evidence marker using grep with the observed text.','Use submit with the marker from the file.']}));
function c4Dossier(m){const d=c4Intel[m.level-1],ch=c4Chapters[Math.ceil(m.level/4)-1];return '<div class="rc-dossier"><strong>'+escapeText(ch.sender)+'</strong><p>'+escapeText(d.brief)+'</p><p class="dim">Skill focus: '+escapeText(d.skill)+' · '+(['Guided','Foundational','Analyst','Advanced','Expert'][Math.ceil(m.level/4)-1])+'</p></div>';}
function c4Hints(m){return c4Intel[m.level-1].hints;}
function c4Story(n){return n>=1&&n<=5?'\n\n'+c4Chapters[n-1].story+' '+c4Chapters[n-1].goal:n===0?'\n\nYour equipment, cash and solvency determine whether you can keep the investigation alive. All targets and records are fictional.':n===6?'\n\nReview the financial report and the trail you verified. Every mission contributed to the final dossier.':'';}
function c4MapRender(){
 const id=netSelected||Math.ceil(save.level/4),st=netChapterState(id),ch=c4Chapters[id-1];
 $('rcMapGoal').textContent=st.state==='locked'?'Sector locked. Finish the preceding chapter to receive its dispatch.':ch.goal;
 const visible=missions.filter(m=>Math.ceil(m.level/4)===id);
 const content=visible.map(m=>{
  const done=save.completed.includes(m.level),locked=m.level>save.level||!fActive(),flag=done?'secured':locked?'locked':'active';
  const display=done?'Complete':locked?'Locked':m.level===save.level?'Current':'Available';
  return '<button type="button" data-map-quest="'+m.level+'" data-state="'+flag+'" '+(locked?'disabled':'')+'><span>'+String(m.level).padStart(2,'0')+' · '+escapeText(m.name)+'</span><small>'+display+'</small></button>';
 }).join('');
 if(uiSetMarkup('rcMapOps',content))$('rcMapOps').querySelectorAll('[data-map-quest]').forEach(b=>b.onclick=()=>c4MapOpen(Number(b.dataset.mapQuest)));
}
function c4MapOpen(level){if(!Number.isInteger(level)||level<1||level>save.level||!fActive()||Math.ceil(level/4)!==netSelected)return false;uiChapter=String(netSelected);return uiSelectMission(level);}
