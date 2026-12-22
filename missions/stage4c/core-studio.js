// Alternate test for the original SQL objectives; schema matches the existing practice database.
const c4CoreSql={
 13:{expected:[4200,1775]},
 17:{expected:['north','east']}
};
function c4CoreSqlInput(mission,code){
 if(!Object.hasOwn(c4CoreSql,mission))return null;
 return {lang:'sql',code,table:'payments',columns:[['region','TEXT'],['amount','INTEGER'],['flagged','TEXT']],datasets:[
  {rows:[['north',2400,'yes'],['south',1800,'yes'],['west',95,'no']]},
  {rows:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]}
 ]};
}
// Only the payments table is needed for either objective. Practice SQL outside those missions still uses both original tables.
function c4CoreReport(mission,data){
 const expected=c4CoreSql[mission].expected,results=data?.results;
 const verified=!!data?.ok&&Array.isArray(results)&&results.length===expected.length&&expected.every((x,i)=>typeof results[i]===typeof x&&results[i]===x);
 return {ok:!!data?.ok,verified,structured:[],out:data?.ok?'Dataset 1 result: '+String(results?.[0]).slice(0,200)+'\n'+expected.map((x,i)=>'Dataset '+(i+1)+': '+(results?.[i]===x?'PASS':'FAIL')).join('\n'):String(data?.error||'Execution error')};
}
function c4StudioDataset(){
 if(studioLang==='sql')return 'payments(region TEXT, amount INTEGER, flagged TEXT)\nregion,amount,flagged\nnorth,2400,yes\nsouth,1800,yes\nwest,95,no\n\n'+(Object.hasOwn(c4CoreSql,active().level)?'Mission validation uses payments only; a second dataset checks generalization.':'access_logs(username TEXT,status TEXT)\n'+studioCSV);
 if(active().level===18)return 'message.txt\nR0hPU1Q=\n\nUse the base64 standard library to decode the fictional message.';
 return 'access_logs.csv\n'+studioCSV;
}
function c4StudioStarter(){
 const m=active(),starters={
  13:'-- Return one scalar from payments.\nSELECT * FROM payments;\n',
  14:'import csv\n\ncounts = {}\nwith open("access_logs.csv") as f:\n    for row in csv.DictReader(f):\n        # Count failed logins by username.\n        pass\n# Print the most frequent account.\n',
  17:'-- Filter and sort payments. Return only the region.\nSELECT * FROM payments;\n',
  18:'import base64\n\nwith open("message.txt") as f:\n    encoded = f.read().strip()\n# Decode and print the text.\n',
  19:'import csv\n\ncount = 0\nwith open("access_logs.csv") as f:\n    for row in csv.DictReader(f):\n        # Count only failed rows.\n        pass\nprint(count)\n'
 };
 if(!m.lang||!Object.hasOwn(starters,m.level))return false;
 if(!confirm('Replace the current '+m.lang+' practice file with a mission starter? Your previous text will be replaced.'))return false;
 if(studioLang!==m.lang)studioSwitch(m.lang);
 $('stCode').value=starters[m.level];studioSave();studioHint=0;return true;
}
