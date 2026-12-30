// Disposable practice worker. Receives only a synthetic training dataset and learner source.
// The game and mission runtime, cloud checkpoint, and financial ledger are not passed in.
self.onmessage=async ({data})=>{
 const logs=[];let size=0,overflow=false;
 function collect(line){const s=String(line);size+=s.length+1;if(size>16000 || logs.length>=250){overflow=true;return;}logs.push(s);}
 try{
  const {lang,code,files,schema}=data;
  if(!['python','sql'].includes(lang)||typeof code!=='string'||!code.trim()||code.length>16000)throw Error('Write between 1 and 16,000 characters.');
  if(lang==='python'){
   importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
   const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
   for(const [name,body] of Object.entries(files))py.FS.writeFile(name,body);
   py.setStdout({batched:collect});py.setStderr({batched:collect});
   const globals=py.toPy({});
   try{const result=await py.runPythonAsync(code,{globals});if(result?.destroy)result.destroy();}
   finally{globals.destroy();}
   if(overflow)throw Error('Output exceeded the practice limit (250 lines or 16,000 characters).');
   self.postMessage({ok:true,output:logs.join('\n')});
  }else{
   importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');
   const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});
   const db=new SQL.Database();
   try{
    db.run(schema);
    const results=db.exec(code);
    // Prevent oversized responses; a long or looping query can be terminated from the UI.
    if(results.length>20||results.some(x=>x.values.length>250||x.columns.length>40)||JSON.stringify(results).length>32000)throw Error('Result exceeded the practice limit (250 rows, 40 columns per result, or 32 KB).');
    self.postMessage({ok:true,results});
   }finally{db.close();}
  }
 }catch(e){self.postMessage({ok:false,error:String(e).slice(0,2400),output:logs.join('\n')});}
};
