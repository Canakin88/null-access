// Run only on fictional campaign fixtures; fresh globals and files for every case.
// This worker reports the learner's stdout/errors; the main game checks the expected results.
self.onmessage=async({data})=>{
 const results=[],cases=[];
 try{
  const {lang,code,datasets}=data;
  if(lang!=='campaign-python'||typeof code!=='string'||code.length>24000||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid mission run request.');
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
  const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
  for(let i=0;i<datasets.length;i++){
   const stdout=[],stderr=[];let size=0,overflow=false,problem='';
   const capture=(target,s)=>{s=String(s);size+=s.length+1;if(size>16000||target.length>=250){overflow=true;return;}target.push(s);};
   py.setStdout({batched:s=>capture(stdout,s)});py.setStderr({batched:s=>capture(stderr,s)});
   let globals=null;
   try{
    // Replace training data and use a new namespace for every execution.
    py.FS.writeFile('access_logs.csv',datasets[i].csv);py.FS.writeFile('message.txt',datasets[i].message);
    globals=py.toPy({});
    const value=await py.runPythonAsync(code,{globals});if(value?.destroy)value.destroy();
   }catch(err){problem=String(err).slice(-1800);}
   finally{
    globals?.destroy();
    for(const file of ['access_logs.csv','message.txt'])try{py.FS.unlink(file)}catch{}
   }
   const output=stdout.join('\n'),last=output.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).at(-1)??null;
   if(overflow)problem='Output limit exceeded. Print a short final result.';
   else if(!problem&&!last)problem='No printed result. Use print(...) to output the requested value.';
   results.push(problem?null:last);
   cases.push({output:output.slice(0,16000),error:problem,stderr:stderr.join('\n').slice(-1000)});
  }
  self.postMessage({ok:cases.every(c=>!c.error),results,cases});
 }catch(err){self.postMessage({ok:false,error:String(err).slice(-1800),results,cases});}
};
