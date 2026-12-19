import test from 'node:test';
import assert from 'node:assert/strict';
import {rules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);
function encounter(id,edition,at){
 const game=rules(board(id),edition),state=game.start();
 const hero=unit(state,'mara');
 hero.at=at;
 function use(tile=at,order='beacon'){
  const original=structuredClone(state);
  const forecast=game.preview(state,order,tile);
  assert.ok(forecast.ok,forecast.reason);
  assert.deepEqual(state,original);
  const next=game.apply(state,order,tile);
  assert.deepEqual(forecast,next);
  return next;
 }
 return {use,state,hero,game};
}

for(const edition of ['1','2']){
 const title='Varda V'+edition+' · ';
 test(title+'only direct Frost stops a leaking vat from across the channel',()=>{
  const {use,state,game}=encounter('dye',edition,'C6');
  assert.ok(!game.targets(state,'beacon').includes('C3'));
  const side=use('C4','frost');
  assert.ok(side.events[0].tiles.includes('C3'));
  assert.deepEqual(side.state.bells,[]);
  const hit=use('C3','frost');
  assert.deepEqual(hit.state.bells,['C3']);
  assert.deepEqual(hit.events.find(e=>e.order==='seal').signal.bells,['C3']);
  assert.match(hit.summary,/Seal C3/);
  assert.ok(!game.objectiveTiles(hit.state).includes('C3'));
 });
 test(title+'both sluices give Focus, douse flames and skip insulated or broken tiles',()=>{
  for(const valve of ['B5','L5']){
   const {use,state,hero}=encounter('cistern',edition,valve);
   hero.focus=1;
   state.fire.F5=2;state.broken=['E5'];state.ice.D5=2;
   const q=use(),spill=q.events.find(e=>e.order==='spill');
   assert.equal(spill.from,valve);
   assert.equal(spill.to,valve==='B5'?'L5':'B5');
   assert.ok(!spill.tiles.some(p=>['D5','E5'].includes(p)));
   assert.deepEqual(spill.mist,['F5']);
   assert.ok(!q.state.fire.F5);
   assert.equal(q.state.steam.F5,2);
   assert.equal(unit(q.state,'mara').focus,2);
   assert.equal(unit(q.state,'mire').hp,unit(state,'mire').hp-6);
   assert.match(q.summary,/−6/);
   state.ice.G5=2;
   assert.equal(unit(use().state,'mire').hp,unit(state,'mire').hp);
  }
 });
 test(title+'sunlight shatters ice, and steam can redirect the nearest mirror',()=>{
  const {use,state}=encounter('glass',edition,'C4');
  const plain=use(),archer=unit(state,'extra');
  assert.equal(unit(plain.state,'extra').hp,archer.hp-8);
  state.ice.E2=2;
  const ice=use();
  assert.equal(unit(ice.state,'extra').hp,archer.hp-12);
  assert.ok(!ice.state.ice.E2);
  assert.equal(ice.state.steam.E2,2);
  assert.deepEqual(ice.events.find(e=>e.order==='prism').tiles,['C4','D3','E2']);
  state.steam.D3=2;
  const veiled=use();
  assert.equal(veiled.events.find(e=>e.order==='prism').to,'H4');
  assert.equal(unit(veiled.state,'extra').hp,archer.hp);
  assert.equal(unit(veiled.state,'mire').hp,unit(state,'mire').hp-8);
 });
 test(title+'each hospital ward has a different benefit for survivors',()=>{
  for(const ward of ['B5','G2','M3']){
   const {state,use}=encounter('hospice',edition,ward);
   const heroes=state.units.filter(u=>u.side==='hero');
   for(const h of heroes){h.hp-=10;h.focus=0;h.ward=false}
   const q=use();
   assert.deepEqual(q.state.bells,[ward]);
   assert.equal(q.state.result,null);
   for(const h of heroes){
    const ally=unit(q.state,h.id);
    assert.equal(ally.hp,h.hp+(ward==='B5'?6:0));
    assert.equal(ally.focus,ward==='G2'?2:0);
    assert.equal(ally.ward,ward==='M3');
   }
  }
 });
}
