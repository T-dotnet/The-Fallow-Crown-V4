// Reproduce each recorded action from a fresh purse, including the actual
// contracts. This also catches renamed abilities and changed camera timings.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.location={search:''};
const {start,issue}=await import('../../../dist/shrine/encounter.mjs');
const {timeFor}=await import('../../../dist/shrine/director.mjs');
const {freshBook}=await import('../../../dist/shrine/vault.mjs');
const {trade}=await import('../../../dist/shrine/provisions.mjs');
const {pathCues}=await import('../../../dist/shrine/audio.mjs');

for(const file of process.argv.slice(2)){
 const {name,party,route,events}=JSON.parse(readFileSync(file,'utf8'));
 const profile=party.reduce((p,id)=>trade(p,'hire',id),freshBook().profile);
 assert.deepEqual(profile.party,party);
 assert.deepEqual(profile.roster,party);
 const recording=[];
 let state=start(profile);
 for(const order of route.split(' ')){
  const [key,dest]=order.split('.');
  const result=issue(state,key,dest);
  assert.ok(result,name+' rejected '+order);
  for(const event of result.events){
   const {actor,to,kind}=event;
   recording.push({actor,to,kind,seconds:timeFor(event)});
   if(kind==='move'){
    const steps=actor==='mage'?['move','move','plank']:['move','move'];
    assert.deepEqual(pathCues(event),steps);
   }
   if(name==='mend'){
    const ivo=event.frame.allies.find(a=>a.id==='archer');
    if(actor==='extra')assert.equal(ivo.hp,13);
    if(kind==='poison')assert.equal(ivo.hp,11);
    if(kind==='rally')assert.equal(ivo.hp,16);
   }
  }
  state=result.state;
 }
 assert.deepEqual(recording,events);
 console.log(name,party.join(' + '),profile.silver+' silver left',recording.length+' events verified');
}
