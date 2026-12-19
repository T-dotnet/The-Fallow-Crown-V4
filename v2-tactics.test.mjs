import test from 'node:test';
import assert from 'node:assert/strict';
import {start,apply,options,targets} from './dist/v2/rules.mjs';
import {afterOrder,describe,forecast,orderState,planMove,terrain} from './dist/v2/tactics.mjs';

test('Shallows report weighted movement and separate damage from current HP',()=>{
 const s=start();
 const plan=planMove(s,'F7');
 assert.deepEqual([plan.steps,plan.budget,plan.ground,plan.loss],[5,5,'Shallows',0]);
 assert.equal(planMove(s,'G7').loss,11);
 assert.match(afterOrder(s,'move','G7').copy,/−11 HP/);
 assert.equal(planMove(s,'Z41'),null);
 assert.match(describe(s,'G3'),/Choir Knight/);
 assert.equal(describe(s,null),'');
 assert.equal(orderState(s.units[0]),'Ready');
 assert.equal(terrain(s,'G10'),'Sun court');
 assert.equal(s.units[0].at,'G10');
});
test('Turn preview reports falls, guard mitigation and unused orders',()=>{
 const s=start();
 assert.deepEqual(forecast(s).reports.map(u=>u.loss),[6,6,0]);
 assert.match(afterOrder(s,'guard').copy,/−3 HP/);
 assert.match(afterOrder(s,'end').title,/3 heroes/);
 s.units[0].hp=4;
 assert.equal(afterOrder(s,'move','G7').lethal,true);
 assert.equal(afterOrder(s,'end').lethal,true);
 assert.equal(afterOrder(s,'guard').lethal,false);
});
test('Every reviewed landing agrees with settling the turn there, including floods and fire',()=>{
 let n=0;
 for(const turn of [0,1,2])for(const id of ['mara','ivo','sela']){
  let s=start();
  s.tide=turn;s.nextTide=(turn+1)%3;s.fire.F8=2;s.ice.J7=2;s.active=id;
  const before=JSON.stringify(s);
  for(const choice of options(s)){
   if(!choice.enabled)continue;
   for(const to of targets(s,choice.id)){
    const card=afterOrder(s,choice.id,to);
    assert.ok(card.title);
    if(choice.id!=='move')continue;
    const plan=planMove(s,to),moved=apply(s,'move',to).state,result=apply(moved,'end').state;
    const who=r=>r.units.find(u=>u.id===id);
    assert.equal(plan.loss,who(s).hp-who(result).hp);
    assert.ok(plan.steps<=plan.budget);
    n++;
   }
  }
  assert.equal(JSON.stringify(s),before);
 }
 assert.ok(n>120);
});
