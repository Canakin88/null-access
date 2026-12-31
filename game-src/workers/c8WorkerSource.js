// A dedicated sandbox worker. Only the fictional input files and user code are sent.
let py;
self.onmessage=async({data})=>{
 let phase='load';
 try{
  if(!py){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});}
  phase='run';self.postMessage({phase});const reports=[];
  for(const fixture of data.datasets){
   for(const [name,body] of Object.entries(fixture)){if(!['events.csv','users.csv','case.json'].includes(name))throw Error('Unexpected training file');py.FS.writeFile(name,body);}
   let output=[],errors=[];
   py.setStdout({batched:s=>{if(output.length<200)output.push(s.slice(0,1500))}});
   py.setStderr({batched:s=>{if(errors.length<50)errors.push(s.slice(0,1500))}});
   const globals=py.toPy({});
   try{const result=await py.runPythonAsync(data.code,{globals});if(result?.destroy)result.destroy();}
   finally{globals.destroy();}
   reports.push(output.join('\n').trim().slice(0,18000));
   if(errors.length)throw Error(errors.join('\n').slice(0,4000));
  }
  self.postMessage({ok:true,reports});
 }catch(e){self.postMessage({ok:false,phase,error:String(e).slice(0,4000)});}
};
