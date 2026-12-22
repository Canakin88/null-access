'use strict';
// Reuse the unchanged account/DOM fixture and adapt only expectations for the isolated 0.7 economy.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const base=path.join(__dirname,'../../tests/regression.cjs');
const build=path.resolve(process.argv[2]||path.join(__dirname,'../../NULL_ACCESS_Build_0_7B.html'));
let fixture=fs.readFileSync(base,'utf8')
 .replace("const file=process.argv[2]||","const file="+JSON.stringify(build)+"||")
 .replace("storage.getItem('nullaccess_v05_save')","storage.getItem('nullaccess_07_save')")
 .replace("crypto:{randomUUID:()=>Math.random().toString(36)}","crypto:{randomUUID:()=>Math.random().toString(36),getRandomValues:a=>{a[0]=4;return a}}")
 .replace("remove(){}setAttribute(){}","remove(){}setAttribute(k,v){(this.attrs??={})[k]=v}removeAttribute(k){delete this.attrs?.[k]}")
 .replaceAll("players/alpha/saves/campaign'","players/alpha/saves/campaign07'")
 .replaceAll("nullaccess_061_account_session","nullaccess_07_account_session")
 .replaceAll("cash,1800","cash,1700")
 .replaceAll("id('campaignData')","id('finLegacy')")
 .replace(",'function advanceDay('","")
 .replace("story and expense function unchanged","and story unchanged");
const m=new Module(base,module);m.filename=base;m.paths=module.paths;m._compile(fixture,base);
