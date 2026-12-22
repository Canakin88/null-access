// Dedicated isolated worker for recovery contracts. No campaign or cloud state is passed here.
// The main game checks typed scalar outputs against independently held expected values.
self.onmessage=async({data})=>{
 const results=[],logs=[];let py;
 try{
  const {lang,code,table,columns,datasets}=data;
  if(typeof code!=='string'||code.length>24000||!['python','sql','campaign-python'].includes(lang)||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid run request.');
  if(lang==='python'||lang==='campaign-python'){
   importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
   py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
   py.setStdout({batched:s=>{if(logs.length<40)logs.push(String(s).slice(0,500))}});
   py.setStderr({batched:s=>{if(logs.length<40)logs.push(String(s).slice(0,500))}});
   for(let i=0;i<datasets.length;i++){
    // Expert campaign Python uses the existing print-based file exercises.
    if(lang==='campaign-python'){
     const stdout=[];py.FS.writeFile('access_logs.csv',datasets[i].csv);py.FS.writeFile('message.txt',datasets[i].message);
     py.setStdout({batched:s=>{if(stdout.length<80)stdout.push(String(s).slice(0,1000));}});
     const globals=py.toPy({});
     try{const value=await py.runPythonAsync(code,{globals});if(value?.destroy)value.destroy();const last=stdout.join('\n').trim().split('\n').pop();if(!last)throw Error('Print the requested scalar result.');results.push(last.trim());}
     finally{globals.destroy();py.FS.unlink('access_logs.csv');py.FS.unlink('message.txt');}
     continue;
    }
    // Fresh global namespace for each dataset; no expected value is sent to this worker.
    const path='/recovery_'+i+'.csv';py.FS.writeFile(path,datasets[i].csv);
    const globals=py.toPy({});
    try{
     await py.runPythonAsync(code,{globals});
     const encoded=await py.runPythonAsync('import json as _rc_json\n_rc_json.dumps(solve('+JSON.stringify(path)+'))',{globals});
     if(typeof encoded!=='string'||encoded.length>5000)throw Error('solve(path) must return a short string or number.');
     const value=JSON.parse(encoded);if(typeof value!=='string'&&typeof value!=='number')throw Error('solve(path) must return a string or number, not print the answer.');
     results.push(value);
    }finally{globals.destroy();py.FS.unlink(path);}
   }
  }else{
   // Recovery SQL is one read-only result query, not arbitrary database mutation.
   const stripped=code.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"/g,x=>x[0]==="'"||x[0]==='"'?' LITERAL ':' ').trim();
   if(!/^(SELECT|WITH)\b/i.test(stripped)||stripped.replace(/;\s*$/,'').includes(';'))throw Error('Use exactly one SELECT or WITH query.');
   importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');
   const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});
   for(const dataset of datasets){
    const db=new SQL.Database();
    try{
     db.run('CREATE TABLE '+table+' ('+columns.map(([name,type])=>name+' '+type).join(',')+')');
     for(const row of dataset.rows)db.run('INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')',row);
     db.run('PRAGMA query_only=ON');
     const output=db.exec(code);
     if(output.length!==1||output[0].values.length!==1||output[0].values[0].length!==1)throw Error('Query must return exactly one row and one column.');
     const value=output[0].values[0][0];if(typeof value!=='string'&&typeof value!=='number')throw Error('Return a non-null scalar.');
     results.push(value);
    }finally{db.close();}
   }
  }
  self.postMessage({ok:true,results,logs});
 }catch(e){self.postMessage({ok:false,error:String(e).slice(0,2000),logs});}
};
