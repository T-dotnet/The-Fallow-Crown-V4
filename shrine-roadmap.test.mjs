import {test} from 'node:test';
import assert from 'node:assert/strict';
import {explored} from './dist/shrine/cartography.mjs';
import {freshBook,normalize} from './dist/shrine/vault.mjs';
import {trade} from './dist/shrine/provisions.mjs';
import {reward} from './dist/shrine/jobs.mjs';
import {reversal} from './dist/shrine/reversal.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';

test('gold map clouds follow the route, never an isolated practice victory',()=>{
 const campaign=chapters.map(a=>a.id);
 const map=['glassfen','town',...campaign.slice(1)];
 for(let victory=0;victory<=campaign.length;victory++){
  const reached=map.slice(0,victory+2);
  assert.deepEqual(explored(campaign.slice(0,victory)),reached);
  assert.deepEqual(explored(['bell',...campaign.slice(0,victory)]),reached);
 }
});
for(const [id,rules,to,ally] of [['glassfen',fen,'E6','C6'],['bell',bell,'F7','E8']]){
 for(const [key,dest] of [['move',to],['move-guard',ally]]){
  test(id+' · '+key+' survives a slot load, then expires on another purchase or command',()=>{
   const book=freshBook();
   const profile=trade(book.profile,'hire','guard');
   const heads={guard:.53,mara:2},s=rules.start(profile);
   const answer=rules.issue(s,key,dest);
   book.profile=answer.events.reduce(reward,profile);
   book.battles[id]={s:answer.state,heads:{...heads,mara:1.75},undo:{s,key,to:dest,heads,profile}};
   const loaded=normalize(JSON.parse(JSON.stringify(book)));
   const entry=loaded.battles[id];
   const vm={s:rules.configure(rules.restore(entry),loaded.profile),heads:entry.heads,profile:loaded.profile};
   assert.deepEqual(reversal(entry.undo,vm,rules),{s,heads,profile,key,to:dest});
   assert.equal(reversal(entry.undo,{...vm,profile:trade(loaded.profile,'buy','tonic')},rules),null);
   assert.equal(reversal(entry.undo,{...vm,s:rules.issue(vm.s,'end').state},rules),null);
   assert.equal(reversal({...entry.undo,key:'__proto__'},vm,rules),null);
  });
 }
}
