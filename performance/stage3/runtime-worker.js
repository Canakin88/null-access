// Shared worker host. The route factories are generated from the existing task runners.
// SQL shares only its runtime module; each route owns and disposes its own databases.
// Python is prepared once, used for one job, and retired by the main-thread broker.
let sqlPromise=null,pythonPromise=null,engineReady=false,usedPython=false;
const imported=new Set(),nativeImport=importScripts.bind(globalThis),send=self.postMessage.bind(self);
function importOnce(...urls){for(const url of urls){if(!imported.has(url)){nativeImport(url);imported.add(url);}}}
async function getSQL(options){
 if(!sqlPromise)sqlPromise=Promise.resolve().then(()=>initSqlJs(options)).then(x=>{engineReady=true;return x;}).catch(e=>{sqlPromise=null;throw e;});
 return sqlPromise;
}
async function getPython(options){
 if(!pythonPromise)pythonPromise=Promise.resolve().then(()=>loadPyodide(options)).then(x=>{engineReady=true;return x;}).catch(e=>{pythonPromise=null;throw e;});
 return pythonPromise;
}
function prepare(){
 if(RUNTIME_LANGUAGE==='sql'){
  importOnce('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');
  return getSQL({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});
 }
 importOnce('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
 return getPython({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
}
let queue=Promise.resolve();
async function dispatch(data){
 const job=data?.p9Job;if(!Number.isSafeInteger(job))return;
 const post=(payload,final=true)=>send({p9Job:job,p9Final:final,p9Ready:engineReady,payload});
 if(data.p9Route==='prepare'){
  try{if(usedPython)throw Error('Python session already used.');await prepare();post({ok:true});}
  catch(e){post({ok:false,error:String(e).slice(0,1800)});}
  return;
 }
 try{
  if(RUNTIME_LANGUAGE==='sql'&&data.lang!=='sql')throw Error('Incorrect SQL run request.');
  if(RUNTIME_LANGUAGE==='python'&&data.p9Route!=='library'&&!['python','campaign-python'].includes(data.lang))throw Error('Incorrect Python run request.');
  const factory=ROUTE_FACTORIES[data.p9Route];if(typeof factory!=='function'||!Object.hasOwn(ROUTE_FACTORIES,data.p9Route))throw Error('Unknown code workspace.');
  if(RUNTIME_LANGUAGE==='python'){if(usedPython)throw Error('Python session already used.');usedPython=true;}
  let final;
  const io={onmessage:null,postMessage(value){if(value?.phase==='run'&&!Object.hasOwn(value,'ok'))post(value,false);else final=value;}};
  const run=factory(io,importOnce,getPython,getSQL);
  const {p9Job,p9Route,...request}=data;
  await run({data:request});
  // The original runner has now completed its finally blocks before the next job can start.
  post(final??{ok:false,error:'Runtime returned no result.'});
 }catch(e){post({ok:false,error:String(e).slice(0,1800),out:String(e).slice(0,1800)});}
}
self.onmessage=({data})=>{queue=queue.then(()=>dispatch(data),()=>dispatch(data));return queue;};
