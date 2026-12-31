// Campaign SQL only. Independent, disposable read-only in-memory databases.
self.onmessage=async({data})=>{
 const results=[],cases=[];
 try{
  const {lang,code,table,columns,datasets}=data;
  if(lang!=='sql'||typeof code!=='string'||code.length>24000||!Array.isArray(datasets)||![2,3].includes(datasets.length))throw Error('Invalid run request.');
  const stripped=code.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"/g,x=>x[0]==="'"||x[0]==='"'?' LITERAL ':' ').trim();
  if(!/^(SELECT|WITH)\b/i.test(stripped)||stripped.replace(/;\s*$/,'').includes(';'))throw Error('Use one SELECT or WITH query. Remove additional statements.');
  importScripts('https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js');
  const SQL=await initSqlJs({locateFile:f=>'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/'+f});
  for(const dataset of datasets){
   let db;
   try{
    db=new SQL.Database();
    db.run('CREATE TABLE '+table+' ('+columns.map(([name,type])=>name+' '+type).join(',')+')');
    for(const row of dataset.rows)db.run('INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')',row);
    db.run('PRAGMA query_only=ON');
    const output=db.exec(code);
    const rows=output[0]?.values?.length||0,cols=output[0]?.columns?.length||output[0]?.values?.[0]?.length||0;
    if(output.length!==1||rows!==1||cols!==1)throw Error('Expected exactly 1 row and 1 column; query returned '+rows+' row(s) and '+cols+' column(s).');
    const value=output[0].values[0][0];
    if(typeof value!=='string'&&typeof value!=='number')throw Error('Expected a non-null number or text value; query returned NULL or unsupported data.');
    results.push(value);cases.push({output:String(value).slice(0,1000)});
   }catch(e){results.push(null);cases.push({error:String(e).slice(0,1200)});}
   finally{db?.close();}
  }
  self.postMessage({ok:cases.every(c=>!c.error),results,cases});
 }catch(e){self.postMessage({ok:false,results,cases,error:String(e).slice(0,1800)});}
};
