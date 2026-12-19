import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './dist/glassfen-engine.mjs';
import {location,Mesh} from './dist/glassfen-world.mjs';
import {radiance,particles,drawGrid} from './dist/glassfen-effects.mjs';
import {forecastOrder} from './dist/glassfen-orders.mjs';
const battle=()=>({...G.start('dusk','canopy'),grid:true});
test('terrace grid is bidirectional and selectable, with no gaps in the movement graph',()=>{
 const s=battle();s.at='stairs';const targets=Object.fromEntries(G.moves(s));
 for(const [id,n] of Object.entries(G.gridNodes)){
  assert.ok(location(id).every(Number.isFinite));
  assert.ok(Number.isFinite(G.range('camp',id,s)));
  for(const other of n.to)assert.ok(G.gridNodes[other].to.includes(id));
 }
 const m=new Mesh(),ids=[];
 drawGrid(m,s,targets,'bank2',id=>ids.push(id));
 assert.deepEqual(ids.sort(),Object.keys(targets).sort());
 assert.ok(m.data.every(Number.isFinite));
 assert.deepEqual(G.act(s,'move','bank2').path,['stairs','bank1','bank2']);
});
test('ice insulates, heat reconnects floodwater, steam obscures and expires',()=>{
 const s=battle();s.at='plank1';s.turn=4;s.foes=[];
 G.act(s,'frost','plank2');G.end(s);
 assert.equal(G.wet(s,'plank2'),false);
 G.act(s,'ember','plank1');assert.ok(G.wet(s,'plank1')&&G.hiddenInCover(s));
 G.end(s);G.end(s);assert.ok(!G.hiddenInCover(s));
});
test('fire, quenching and forecast agree on damage',()=>{
 const s=battle();s.at='plank1';s.foes=[];
 assert.match(forecastOrder(s,'ember','plank1').warning,/3 HP/);
 G.act(s,'ember','plank1');G.end(s);assert.equal(s.hp,32);
 G.act(s,'frost','plank1');assert.ok(!s.fire.plank1&&G.hiddenInCover(s));
 G.end(s);assert.equal(s.hp,32);
});
test('impact effects have finite geometry and reduced motion suppresses light pulses',()=>{
 for(const kind of ['lightning','ember','spit','parry','frost','strike']){
  const e={kind,from:'start',at:'plank1'},m=new Mesh();
  particles(m,e,.49,battle(),false);assert.ok(m.data.length&&m.data.every(Number.isFinite));
  assert.deepEqual(radiance(e,.4,true).rgb,[0,0,0]);
  assert.ok(radiance(e,.4,false).rgb.some(x=>x>0));
 }
});
