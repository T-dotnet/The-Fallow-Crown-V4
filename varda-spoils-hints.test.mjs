import test from 'node:test';
import assert from 'node:assert/strict';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {orders} from './dist/varda/hud-orders.mjs';

// Use real activations. A hero can finish an attack and still be active
// with a spare move in V1, or one spendable point in V2.
function battle(edition,id){
 const b=board(id),r=rules(b,edition);
 let s=r.start();
 function play(sequence){
  for(const token of sequence.split(' ')){
   const [order,tile]=token.split(':');
   const out=r.apply(s,order,tile);
   assert.ok(out.ok,token+' · '+out.reason);
   s=out.state;
  }
 }
 function notice(){
  const before=structuredClone(s);
  const text=orders({state:s,mode:'move'},b,r).notice;
  assert.ok(text.includes(r.hint(s)));
  assert.deepEqual(s,before);
  return text;
 }
 return {play,notice,targets:id=>r.targets(s,id),get state(){return s}};
}

for(const edition of [1,2]){
 const finish=edition===1?' end':'';
 test('V'+edition+' points to a hide under the acting hero, then clears the prompt',()=>{
  const t=battle(edition,'feast');
  t.play('move:J7 storm:K6 move:I7 strike:K6 move:H8 storm:K6'+finish+' move:K6');
  assert.deepEqual(t.targets('skin'),['K6']);
  assert.match(t.notice(),/Arts · Take hide at K6/);
  t.play('skin:K6');
  assert.doesNotMatch(t.notice(),/Take hide/);
  assert.equal(t.state.loot.hide,1);
 });

 test('V'+edition+' suggests theft only with the action or AP to pay for it',()=>{
  const t=battle(edition,'feast');
  t.play('move:G4');
  assert.doesNotMatch(t.notice(),/Steal/);
  t.play('bash:F4 move:F5');
  assert.match(t.notice(),/Arts · Steal at F4/);
  t.play('steal:F4 move:F7 guard'+finish);
  assert.equal(t.state.loot.shield,1);
  assert.match(t.notice(),/Arts · Steal at F4/);
  t.play('strike:F4');
  assert.equal(t.state.active,'mara');
  assert.equal(t.state.units.find(u=>u.id==='mire').disarmed,false);
  assert.deepEqual(t.targets('steal'),[]);
  assert.doesNotMatch(t.notice(),/Steal/);
 });

 test('V'+edition+' keeps an immediate mission interaction ahead of optional loot',()=>{
  const t=battle(edition,'hospice');
  t.play('move:H7 guard guard guard'+finish+' move:G3');
  assert.deepEqual(t.targets('steal'),['H3']);
  assert.deepEqual(t.targets('beacon'),['G2']);
  assert.match(t.notice(),/Raise sheet/);
 });
}

test('V2 offers the ram hide after Sela spends two of her three points on the killing blow',()=>{
 const t=battle(2,'cistern');
 t.play('move:H6 guard move:G6 guard move:H7 guard move:H3 steal:H2 move:F7 pin:G7 '+
  'steal:G7 guard move:G6 steal:G7 move:I8 strike:I7 strike:I7');
 assert.equal(t.state.active,'sela');
 assert.equal(t.state.units.find(u=>u.id==='sela').ap,1);
 assert.deepEqual(t.targets('skin'),['I7']);
 assert.match(t.notice(),/1 AP left · Arts · Take hide at I7/);
 t.play('skin:I7');
 assert.equal(t.state.loot.horn,1);
 assert.equal(t.state.loot.hide,1);
 assert.doesNotMatch(t.notice(),/Take hide/);
});
