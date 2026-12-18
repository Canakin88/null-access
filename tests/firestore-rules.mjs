/* Live rules evaluator test for the LOCAL Firebase emulator only.
   Requires firebase + @firebase/rules-unit-testing and a running Firestore emulator.
   Never target the production project. */
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Start the local Firestore emulator. Refusing a production connection.');
const env=await initializeTestEnvironment({projectId:'demo-null-access',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
const alpha=env.authenticatedContext('alpha',{email_verified:true}).firestore();
const beta=env.authenticatedContext('beta',{email_verified:true}).firestore();
const unverified=env.authenticatedContext('unverified',{email_verified:false}).firestore();
const guest=env.unauthenticatedContext().firestore();
const profile=(alias,avatar='ghost')=>({alias,avatar,visibility:'private',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
const payload=(revision)=>({schema:1,revision,payload:JSON.stringify({schema:1,campaign:{cash:1000},studio:{python:'',sql:''},prefs:{}}),updatedAt:serverTimestamp()});
const create=(db,uid,alias)=>{const batch=writeBatch(db);batch.set(doc(db,'aliases',alias),{uid});batch.set(doc(db,'players',uid),profile(alias));return batch.commit()};
try{
 await env.clearFirestore();
 await assertFails(setDoc(doc(alpha,'players','alpha'),profile('alpha')));
 await assertFails(setDoc(doc(alpha,'aliases','alpha'),{uid:'alpha'}));
 await assertFails(create(unverified,'unverified','unverified'));
 await assertFails(create(alpha,'alpha','UPPER'));
 await assertSucceeds(create(alpha,'alpha','alpha'));
 await assertFails(create(beta,'beta','alpha'));
 await assertSucceeds(create(beta,'beta','beta'));
 await assertSucceeds(getDoc(doc(alpha,'players','alpha')));
 await assertFails(getDoc(doc(beta,'players','alpha')));
 await assertFails(getDocs(collection(alpha,'players')));
 await assertFails(getDoc(doc(alpha,'aliases','alpha')));
 await assertFails(updateDoc(doc(alpha,'players','alpha'),{alias:'hijacked',updatedAt:serverTimestamp()}));
 await assertFails(updateDoc(doc(alpha,'players','alpha'),{visibility:'public',updatedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(doc(alpha,'players','alpha'),{avatar:'nova',updatedAt:serverTimestamp()}));
 const s=(db,uid,id='campaign')=>doc(db,'players',uid,'saves',id);
 await assertFails(setDoc(s(alpha,'alpha'),payload(2)));
 await assertSucceeds(setDoc(s(alpha,'alpha'),payload(1)));
 await assertSucceeds(getDoc(s(alpha,'alpha')));
 await assertFails(getDoc(s(beta,'alpha')));
 await assertFails(getDoc(s(guest,'alpha')));
 await assertFails(getDoc(s(unverified,'alpha')));
 await assertFails(setDoc(s(beta,'alpha'),payload(2)));
 await assertFails(setDoc(s(alpha,'alpha'),payload(3)));
 await assertSucceeds(setDoc(s(alpha,'alpha'),payload(2)));
 await assertFails(setDoc(s(alpha,'alpha'),{...payload(3),payload:'X'.repeat(200001)}));
 await assertFails(setDoc(s(alpha,'alpha','other'),payload(1)));
 await assertFails(deleteDoc(s(alpha,'alpha')));
 await assertFails(setDoc(doc(alpha,'leaderboards','score'),{score:123}));
 console.log('Firestore emulator: all 27 authorization/schema checks passed.');
} finally { await env.cleanup(); }
