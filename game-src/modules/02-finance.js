/* @FINANCE_MODELS@ */
// Stage 4B adapter. The browser bundle includes the approved Stage 1–3 reference models.
// The financially authoritative timeline is save.finance.run.economy (integer cents).
// Legacy cash/day/ownership fields are mirrors for the original game UI.
const F=FinanceModels, B=F.bank, D=F.distress, E=F.economy, FC=B.amount, FD=B.dollars;
const fClone=x=>JSON.parse(JSON.stringify(x));
const fSum=a=>a.reduce((x,y)=>x+y,0);
const p7Currency=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fMoney=c=>'$'+p7Currency.format(FD(c));
const fOwnedNames={suite:'Forensics Suite',ram:'Memory Expansion',cpu:'Multi-core Processor',net:'Network Toolkit'};
const fSeed=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]}catch{return Math.floor(Math.random()*4294967296)}};
function fMarket(seed,week,market){
 if(market==='normal')return 1;if(market==='quiet')return .9;if(market==='shortage')return 1.15;
 let x=(seed^Math.imul(week,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x=(x^(x>>>15))>>>0;const r=x/4294967296;return r<.25?.9:r<.75?1:1.15;
}
function fStage(s=save){return s.finance.run}
function fCash(s=save){return fStage(s).economy}
function fActive(s=save){return !['bankrupt','won'].includes(fStage(s).status)}
function fSync(s=save){const e=fCash(s);s.cash=FD(e.cash);s.day=e.day;s.upgrades=[...e.owned];s.won=e.won}
function fEvent(r,type,detail={}){r.events.push({id:r.events.length+1,day:r.economy.day,type,...detail})}
function fRefresh(st){const r=st.run,old=r.status;if(!B.arrears(r.economy))r.streak=0;r.status=D.status(st);if(old!==r.status)fEvent(r,'status',{from:old,to:r.status,streak:r.streak,arrears:B.arrears(r.economy)})}
function fBaseShape(s){return Object.fromEntries(Object.entries(s).filter(([k])=>!['finance','finSnapshots','finQuote'].includes(k)))}
function fCheckNumber(n,min=0,max=1e12){return Number.isSafeInteger(n)&&n>=min&&n<=max}
function fValidate(st){
 if(!st||st.version!==1||!st.run||!st.run.economy||!Array.isArray(st.checkpoints)||!Array.isArray(st.attempts)||!Array.isArray(st.run.events))throw Error('Damaged economy checkpoint');
 const r=st.run,e=r.economy;
 if(!Object.hasOwn(E.MODES,r.mode)||!fCheckNumber(r.seed,0,4294967295)||!['random','normal','quiet','shortage'].includes(r.market)||!fCheckNumber(r.streak,0,3)||r.status!==D.status(st)||!fCheckNumber(e.day,0,10000)||!fCheckNumber(e.completed,0,20)||e.processedDay!==e.day||!Array.isArray(e.owned)||e.owned.some(x=>!Object.hasOwn(E.UPGRADE,x))||new Set(e.owned).size!==e.owned.length||!Array.isArray(r.used)||new Set(r.used).size!==r.used.length||r.used.some(x=>!Object.hasOwn(D.CONTRACTS,x))||!fCheckNumber(st.restarts,0,10000)||st.restarts!==st.attempts.length||r.streak>0&&!B.arrears(e))throw Error('Invalid economy values');
 if(!Array.isArray(e.ledger)||e.ledger.length>2000||!Array.isArray(e.scoreLog)||!Array.isArray(e.closedLoans)||st.checkpoints.length<1||st.checkpoints.length>5||r.events.length>2000)throw Error('Invalid financial history');
 B.reconcile(e);
 let balance=0;for(const row of e.ledger){balance+=row.delta;if(!fCheckNumber(row.cash)||row.cash!==balance||!fCheckNumber(row.day,0,e.day)||typeof row.type!=='string')throw Error('Invalid cash ledger')}
 if(e.coreEarned!==FC(fSum(E.REWARDS.slice(0,e.completed))))throw Error('Invalid completed reward total');
 const initialCount=st.legacyCompleted||0;
 if(!fCheckNumber(initialCount,0,e.completed))throw Error('Invalid migration count');
 const rewardRows=e.ledger.filter(x=>x.type==='quest-reward');
 if(rewardRows.length!==e.completed-initialCount||rewardRows.some((x,i)=>x.ref!==String(initialCount+i+1)||x.delta!==FC(E.REWARDS[initialCount+i])))throw Error('Duplicate or missing quest settlement');
 for(const id of Object.keys(D.CONTRACTS)){const rows=e.ledger.filter(x=>x.ref===id&&x.type==='recovery-reward'),fees=e.ledger.filter(x=>x.ref===id&&x.type==='recovery-fee');if(rows.length!==+r.used.includes(id)||fees.length!==+r.used.includes(id)||rows.some(x=>x.delta!==FC(D.CONTRACTS[id].gross))||fees.some(x=>x.delta!==-FC(D.CONTRACTS[id].cost)))throw Error('Invalid recovery ledger')}
 let prev=0;for(const cp of st.checkpoints){if(!fCheckNumber(cp.chapter,1,5)||cp.chapter<=prev||cp.run?.seed!==r.seed||cp.run?.mode!==r.mode||cp.run?.market!==r.market||cp.run?.economy?.completed>e.completed||cp.run?.economy?.day>e.day)throw Error('Invalid chapter checkpoint');prev=cp.chapter;B.reconcile(cp.run.economy);if(JSON.stringify(cp.run.economy.ledger)!==JSON.stringify(e.ledger.slice(0,cp.run.economy.ledger.length)))throw Error('Checkpoint timeline mismatch')}
 if(!st.migrated)D.validate(st);
 return true;
}
function fAttach(base,raw,live=false){
 if(raw?.finance){
  const st=live?raw.finance:fClone(raw.finance);if(!live)fValidate(st);
  if(st.run.economy.completed!==base.completed.length||base.completed.some((n,i)=>n!==i+1))throw Error('Campaign and financial progress differ');
  base.finance=st;base.finSnapshots=Array.isArray(raw.finSnapshots)?(live?raw.finSnapshots:fClone(raw.finSnapshots)):[];
  if(base.finSnapshots.length>5||base.finSnapshots.some(x=>!st.checkpoints.some(cp=>cp.chapter===x.chapter)||!x.game||!Array.isArray(x.game.completed)||x.game.completed.length!==st.checkpoints.find(cp=>cp.chapter===x.chapter).run.economy.completed))throw Error('Invalid campaign checkpoints');
  base.finQuote=raw.finQuote&&fCheckNumber(raw.finQuote.quest,1,20)&&fCheckNumber(raw.finQuote.fee,0,300000)&&fCheckNumber(raw.finQuote.week,1,1500)?{quest:raw.finQuote.quest,fee:raw.finQuote.fee,week:raw.finQuote.week,rentalAccepted:raw.finQuote.rentalAccepted===true}:null;
  fSync(base);return base;
 }
 // Copy only the legacy timeline, not its storage key. No fees or interest are backdated.
 const st=D.initial({seed:fSeed(),market:'random'}),r=st.run,e=r.economy;
 const contiguous=base.completed.every((n,i)=>n===i+1);
 if(!contiguous)throw Error('Legacy quest order is invalid');
 if(raw&& (base.day||base.completed.length||base.cash!==1000||base.upgrades.length||base.bonuses.length||base.ledger.length||base.history.length||Object.keys(base.states).length)){
  st.migrated=true;st.legacyCompleted=base.completed.length;
  e.day=e.processedDay=Math.floor(base.day);e.completed=base.completed.length;e.coreEarned=FC(fSum(E.REWARDS.slice(0,e.completed)));
  e.cash=Math.max(0,FC(base.cash));e.operatingArrears=e.operatingCharged=Math.max(0,-FC(base.cash));e.owned=[...base.upgrades];e.won=base.won;e.minCash=e.cash;e.peakArrears=e.operatingArrears;
  e.ledger=[{id:1,day:e.day,type:'legacy-opening',delta:e.cash,cash:e.cash,ref:'Copied prior campaign balance'}];
  r.status=D.status(st);
  st.checkpoints=[{chapter:Math.min(5,Math.floor(e.completed/4)+1),run:fClone(r)}];
 }
 base.finance=st;base.finSnapshots=[];base.finQuote=null;fSync(base);return base;
}
function fQuote(s=save){
 const q=s.level,r=fStage(s),e=r.economy;
 if(e.completed===20)return null;
 if(!s.finQuote||s.finQuote.quest!==q){const week=Math.floor(e.day/7)+1;s.finQuote={quest:q,week,fee:FC(Math.round(E.FEES[Math.floor((q-1)/4)]*E.MODES[r.mode].mission*fMarket(r.seed,week,r.market))),rentalAccepted:false}}
 return s.finQuote;
}
function fRentals(q,s=save){return Object.entries(E.RENTAL).filter(([id,v])=>v.quests.includes(q)&&!fCash(s).owned.includes(id)).map(([id,v])=>({id,name:fOwnedNames[id],cost:FC(v.price)}))}
function fQuoteSummary(q=save.level){if(q!==save.level||save.completed.includes(q))return null;const p=fQuote(),r=fRentals(q);if(!p)return null;return {p,r,fee:p.fee,rental:fSum(r.map(x=>x.cost)),net:FC(E.REWARDS[q-1])-p.fee-fSum(r.map(x=>x.cost))}}
function fAcceptRental(){const q=fQuoteSummary();if(!q||!q.r.length||!fActive())return false;if(!q.p.rentalAccepted&&!confirm('Rent '+q.r.map(x=>x.name).join(', ')+' for '+fMoney(q.rental)+'? Charged only if this mission completes, from its reward.'))return false;q.p.rentalAccepted=true;persist();return true}
function fDebit(e,type,n,ref){if(!fCheckNumber(n)||e.cash<n)throw Error('Invalid settlement');e.cash-=n;e.minCash=Math.min(e.minCash,e.cash);e.ledger.push({id:e.ledger.length+1,day:e.day,type,delta:-n,cash:e.cash,ref})}
function fCredit(st,type,cents,ref){const e=st.run.economy;B.credit(e,type,cents,ref);B.clearDue(e,{cure:true});fRefresh(st)}
function fCapture(){
 const st=save.finance,cp=st.checkpoints.at(-1);
 if(save.finSnapshots.some(x=>x.chapter===cp.chapter)||cp.run.economy.completed!==save.completed.length||cp.run.economy.day!==save.day)return;
 const game=fClone(p8CompactGame(fBaseShape(save)));
 // Store only the data needed to rewind the game timeline. The financial checkpoint is separate.
 save.finSnapshots.push({chapter:cp.chapter,game,studio:typeof studioFiles!=='undefined'?fClone({...studioFiles,[studioLang]:$('stCode').value}):null});
}
function fApply(next){fValidate(next);save.finance=next;fSync(save)}
function fAnnounceChange(before){const after=fStage().status;if(after!==before){toast('FINANCIAL STATUS',after.toUpperCase()+' · overdue '+fMoney(B.arrears(fCash())),after==='current'?'mission':'bonus');line('FINANCE // '+after.toUpperCase()+' · '+fMoney(B.arrears(fCash()))+' overdue',after==='current'?'info':'warn');if(after==='bankrupt')setView('campaign')}}
function fQuestTransition(st,q,quote,bonus){
 return D.advance(st,E.DAYS[q-1],e=>{
  const gross=FC(E.REWARDS[q-1]);B.credit(e,'quest-reward',gross,String(q));e.coreEarned+=gross;e.completed=q;
  fDebit(e,'mission-fee',quote.fee,String(q));
  for(const [id,r] of Object.entries(E.RENTAL))if(r.quests.includes(q)&&!e.owned.includes(id))fDebit(e,'rental',FC(r.price),id);
  if(bonus)B.credit(e,'bonus',FC(E.BONUSES[q-1]),String(q));
 });
}
function fFinish(){
 if(!fActive())return;
 const m=active(),flags=state(),before=fStage().status,earnedBonus=m.bonusTest(flags)&&!save.bonuses.includes(m.level);
 if(taskDone(m)&&!save.completed.includes(m.level)&&m.level===fCash().completed+1){
  const info=fQuoteSummary(m.level);if(!info)return;
  if(info.r.length&&!info.p.rentalAccepted&&!fAcceptRental()){line('Settlement paused. Accept the rental in Finance or purchase the missing tools; your objectives are retained.','warn');render();return}
  const cashBefore=fCash().cash,ledgerBefore=fCash().ledger.length;
  const next=fClone(save.finance),result=fQuestTransition(next,m.level,info.p,earnedBonus);
  // A mission can be interrupted before its reward by a third unpaid closing.
  if(result.bankrupt&&!result.completed&&!confirm('Forecast: bankruptcy occurs before this mission pays. Proceed anyway? Choose Cancel to seek recovery.')){render();return}
  if(result.completed){
   D.checkpoint(next);fApply(next);save.completed.push(m.level);save.rep+=m.pay;save.history.push({level:m.level,amount:m.pay});
   if(earnedBonus){save.bonuses.push(m.level);save.rep+=Math.floor(m.bonus/2);save.history.push({level:m.level,amount:m.bonus})}
   save.level=Math.min(20,m.level+1);save.finQuote=null;
   line('MISSION COMPLETE: '+m.title+' · gross '+fMoney(FC(m.pay))+' · mission fees and rental '+fMoney(info.fee+info.rental)+' · contract net '+fMoney(info.net),'info');
   const rows=fCash().ledger.slice(ledgerBefore),movement=fCash().cash-cashBefore;
   const signed=n=>(n<0?'−':'+')+fMoney(Math.abs(n)),other=rows.filter(x=>!['quest-reward','mission-fee','rental','bonus'].includes(x.type));
   for(const row of other)line('SETTLEMENT · Day '+row.day+' · '+row.type.replaceAll('-',' ')+' '+signed(row.delta),row.delta<0?'warn':'info');
   const summary='Wallet '+fMoney(cashBefore)+' → '+fMoney(fCash().cash)+' ('+signed(movement)+')'+(other.length?' · includes '+other.map(x=>x.type.replaceAll('-',' ')+' '+signed(x.delta)).join(', '):'');
   line(summary,movement<0?'warn':'info');toast('MISSION COMPLETE',m.title+' · '+summary,'settlement');
   if(earnedBonus)toast('BONUS OBJECTIVE COMPLETE',m.bonusTitle+' · +$'+m.bonus,'bonus');
   fCapture();if(m.level<20){if(m.level%4===0)showStory(m.level/4+1);announceMission()}else line('All core operations complete. Review the detective fund and outstanding obligations.','warn');
  }else{fApply(next);line('Mission interrupted before settlement. No reward was earned.','warn')}
 }else if(earnedBonus){
  const next=fClone(save.finance);fCredit(next,'bonus',FC(m.bonus),String(m.level));fApply(next);save.bonuses.push(m.level);save.rep+=Math.floor(m.bonus/2);save.history.push({level:m.level,amount:m.bonus});toast('BONUS OBJECTIVE COMPLETE',m.bonusTitle+' · +$'+m.bonus,'bonus');line('BONUS COMPLETE: '+m.bonusTitle+' +$'+m.bonus,'warn');
 }
 fAnnounceChange(before);render();
}
function fBuy(id){
 if(!fActive()||!Object.hasOwn(E.UPGRADE,id))return false;
 const st=fClone(save.finance);if(!D.buy(st,id)){line('Purchase unavailable: insufficient funds, already owned, or overdue obligations.','warn');return false}
 fApply(st);line('PURCHASE CONFIRMED: '+fOwnedNames[id]+' · '+fMoney(FC(E.UPGRADE[id].price)),'info');render();return true;
}
function fClaim(id){
 const c=contracts.find(x=>x.id===id);if(!fActive()||!c||save.contractsPaid.includes(id)||save.level<c.requires||![1,2,3,4,5].some(n=>c.test(save.states[n]||{})))return false;
 const before=fStage().status,st=fClone(save.finance);fCredit(st,'side-contract',FC(c.pay),id);fApply(st);save.contractsPaid.push(id);save.rep+=Math.floor(c.pay/2);save.history.push({level:'contract:'+id,amount:c.pay});line('CONTRACT PAID: '+c.name+' +$'+c.pay,'info');fAnnounceChange(before);render();return true;
}
function fBorrow(amount,weeks){
 if(!fActive())return {ok:false,error:'Campaign locked'};
 const st=fClone(save.finance),q=D.borrow(st,amount,weeks);if(q.ok){fApply(st);render()}return q;
}
function fRepay(cents){
 if(!fActive())return {ok:false,error:'Campaign locked'};
 const st=fClone(save.finance),q=D.repay(st,cents);if(q.ok){fApply(st);render()}return q;
}
function fRestructure(){
 const before=fStage().status,st=fClone(save.finance),q=D.restructure(st);if(q.ok){fApply(st);fAnnounceChange(before);render()}return q;
}
function fWait(days,confirmed=false){
 if(!confirmed||!fActive()||days!==7)return false;
 const before=fStage().status,st=fClone(save.finance);D.advance(st,days);fApply(st);fAnnounceChange(before);render();return true;
}
function fMode(mode){
 const r=fStage(),e=r.economy;
 if(!Object.hasOwn(E.MODES,mode)||!fActive()||save.finance.migrated||e.day||e.completed||e.ledger.length!==1)return false;
 const next=fClone(save.finance);next.run.mode=mode;next.checkpoints=[{chapter:1,run:fClone(next.run)}];fApply(next);save.finSnapshots=[];save.finQuote=null;render();return true;
}
function fHire(){
 if(!fActive())return false;
 const st=fClone(save.finance);if(!D.hire(st))return false;
 fApply(st);render();showStory(6);return true;
}
function fRestart(chapter,confirmed=false){
 const st=save.finance,r=st.run,e=r.economy;
 if(!confirmed||e.won||!(r.status==='bankrupt'||(e.completed===20&&!B.canHire(e))))return false;
 const cp=st.checkpoints.find(x=>x.chapter===chapter),snap=save.finSnapshots.find(x=>x.chapter===chapter);
 if(!cp||!snap)return false;
 const next=fClone(st),i=next.checkpoints.findIndex(x=>x.chapter===chapter);
 next.attempts.push({number:++next.restarts,reason:r.status==='bankrupt'?'bankruptcy':'funding-shortfall',day:e.day,completed:e.completed,cash:e.cash,arrears:B.arrears(e),restoredChapter:chapter});
 next.run=fClone(cp.run);next.checkpoints=next.checkpoints.slice(0,i+1);fEvent(next.run,'restart',{attempt:next.restarts,chapter});
 fValidate(next);
 const snapshots=fClone(save.finSnapshots.filter(x=>x.chapter<=chapter)),restored=cleanCampaign({...fClone(snap.game),finance:next,finSnapshots:snapshots});
 studioStop('Chapter checkpoint restored');uiStoryClose(false);storyQueue=[];save=restored;revisit=0;cwd='/home/rookie';connectedHost='';historyCursor=save.commands.length;uiResetPresentation();
 if(snap.studio){studioFiles=cleanStudio(snap.studio);$('stCode').value=studioFiles[studioLang];studioSave()}
 p7ClearTerminal(true);printWelcome();render();setView('desktop');persist();toast('CHECKPOINT RESTORED','Chapter '+chapter+' · only the selected timeline was restored.','mission');return true;
}

// Original synthetic teaching fixtures. All amounts are fictional; no live host or real user data.
// Each Python solution defines solve(path) and returns a scalar; SQL returns one scalar cell.
