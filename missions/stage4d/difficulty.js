// Challenge uses the approved economy mode; guidance is an independent device accessibility preference.
// Existing campaign modes and save schema remain authoritative and unchanged.
const c7Difficulty={
 assisted:{name:'Assisted',desc:'Guided commands, lower expenses, two coding datasets.',weekly:650},
 standard:{name:'Standard',desc:'Balanced budget, objective guidance and two coding datasets.',weekly:850},
 expert:{name:'Expert',desc:'Higher expenses, less automatic help and three coding datasets.',weekly:1050}
};
function c7Mode(){return fStage().mode;}
function c7CanChangeMode(){const e=fCash();return fActive()&&!save.finance.migrated&&!e.day&&!e.completed&&e.ledger.length===1;}
function c7ModeText(){const d=c7Difficulty[c7Mode()];return d.desc+' Normal-market weekly base: $'+d.weekly+'.'+(c7CanChangeMode()?'':' Campaign difficulty is locked after financial activity; guidance can still change.');}
function c7ModeSync(){
 for(const id of ['c7IntroMode','c7SettingsMode']){const el=$(id);if(el){el.value=c7Mode();el.disabled=!c7CanChangeMode();}}
 $('c7IntroModeDetail').textContent=c7ModeText();$('c7SettingsModeDetail').textContent=c7ModeText();
}
function c7SetMode(mode){if(!Object.hasOwn(c7Difficulty,mode)||!c7CanChangeMode()){c7ModeSync();return false;}const ok=mode===c7Mode()||fMode(mode);c7ModeSync();c7RelayRender();return ok;}
// Expert coding verification: a third independent synthetic dataset, not a higher financial reward.
const c7Third={
 E1:{csv:'time,relay,status,marker\n10:00,relay-8,VERIFIED,MINT\n10:01,relay-9,VERIFIED,COPPER\n10:02,relay-10,CORRUPT,SILVER\n',expected:'SILVER'},
 E2:{rows:[[11,'open',23],[12,'closed',800],[13,'open',111],[14,'closed',72]],expected:134},
 E3:{csv:'sample,value\n1,0\n2,0\n3,25\n4,0\n5,-1\n6,0\n7,0\n',expected:5},
 P1:{csv:'archive,expected_checksum,actual_checksum\narchive-m,12,12\narchive-y,81,18\narchive-x,19,19\n',expected:'archive-y'},
 P2:{rows:[[5,'east','yes',31],[6,'west','no',550],[7,'east','yes',79],[8,'south','yes',150]],expected:260},
 P3:{csv:'record,status\n1,fail\n1,fail\n2,ok\n3,fail\n4,fail\n5,skipped\n4,fail\n',expected:3}
};
function c7RecoveryDatasets(id,mode=c7Mode()){const c=rcCases[id];return mode==='expert'?[...c.datasets,c7Third[id]]:c.datasets;}
function c7DatasetCount(mode=c7Mode()){return mode==='expert'?3:2;}
const c7ExpertSQLRows=[['north',200,'yes'],['west',750,'yes'],['east',6000,'no'],['north',50,'yes']];
const c7ExpertSQLExpected={13:1000,17:'west'};
const c7ExpertPyExpected={14:['admin','relay','auditor'],18:['GHOST','CROSS','RELAY'],19:['5','2','3']};
function c7ExpertPyInput(mission,code){
 if(!Object.hasOwn(c7ExpertPyExpected,mission))return null;
 return {lang:'campaign-python',code,datasets:[
  {csv:studioCSV,message:'R0hPU1Q='},
  {csv:'username,status\nrelay,failed\nrelay,failed\nother,success\n',message:'Q1JPU1M='},
  {csv:'username,status\noperator,success\nauditor,failed\nobserver,failed\nauditor,failed\n',message:'UkVMQVk='}
 ]};
}
function c7ExpertPyReport(mission,data){
 const expected=c7ExpertPyExpected[mission],results=data?.results;
 const verified=!!data?.ok&&Array.isArray(results)&&results.length===expected.length&&expected.every((x,i)=>results[i]===x);
 return {ok:!!data?.ok,verified,structured:[],out:data?.ok?'Dataset 1 result: '+String(results?.[0]).slice(0,200)+'\n'+expected.map((x,i)=>'Dataset '+(i+1)+': '+(results?.[i]===x?'PASS':'FAIL')).join('\n'):String(data?.error||'Execution error')};
}
// Q2 accepts a meaningful filter of the log, not a guessed username. No answer is supplied to the player.
function c7RepeatedFailures(matches){
 const counts=Object.create(null);if(!Array.isArray(matches)||matches.length<2)return false;
 for(const row of matches){const m=row.match(/\blogin=([^\s]+)\s+result=failed\b/i);if(!m)return false;const name=m[1].toLowerCase();counts[name]=(counts[name]||0)+1;}
 return Object.values(counts).some(n=>n>=2);
}
