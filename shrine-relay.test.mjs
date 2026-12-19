import test from 'node:test';
import assert from 'node:assert/strict';
import {nextOrder,quickAttack} from './dist/shrine/relay.mjs';
import {start,issue,targets} from './dist/shrine/encounter.mjs';

test('Mara → Ivo → Sela uses only legal orders and does not end the turn',()=>{
 let s=start({party:['archer','mage']});
 function step(key,to){
  const result=issue(s,key,to);
  assert.ok(result,key);
  s=result.state;
  const keys=['move','strike','lightning','parry','move-archer','art-archer','move-mage','art-mage','use-salt'];
  return nextOrder(s,Object.fromEntries(keys.map(k=>[k,Object.keys(targets(s,k)).length>0])),key);
 }
 assert.equal(step('move','E6'),'');
 assert.equal(step('lightning','I6'),'move-archer');
 assert.equal(step('move-archer','C5'),'art-archer');
 assert.equal(quickAttack(s,'move-archer','D3',targets),'art-archer');
 assert.equal(quickAttack(s,'move-archer','I6',targets),'');
 assert.equal(step('art-archer','D3'),'move-mage');
 assert.equal(s.turn,1);
});
test('Skip fallen allies and exhausted orders while retaining movement after a skill',()=>{
 const s={allies:[{id:'mage',hp:0},{id:'guard',hp:16}]};
 const options={'move-mage':true,'move-guard':true,'use-salt':true};
 assert.equal(nextOrder(s,options,'art-guard'),'move-guard');
 assert.equal(nextOrder(s,options,'move'),'move-guard');
 assert.equal(nextOrder(s,{...options,'move-guard':false},'move-guard'),'');
 assert.equal(nextOrder(s,{...options,parry:true},'move'),'');
 assert.equal(nextOrder({...s,result:'win'},options,'move'),'');
});
