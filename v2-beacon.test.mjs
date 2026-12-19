import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {build,hearth,seal} from './dist/v2/glassfen/beacon.mjs';
import {start,apply} from './dist/v2/glassfen/rules.mjs';
import {point} from './dist/v2/glassfen/board.mjs';

function shrine(){
 const u={flame:{value:new T.Vector3()},beacon:{value:1}};
 const art={u,solids:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial()};
 const set=build(art);
 const light=(id,at)=>{
  const state=start();
  state.units[0].at=at;
  return {state,action:apply(state,id,at)};
 };
 return {...set,u,art,bowl:light('beacon','K6'),rune:light('channel','F3')};
}
test('An unlit lamp has real coals and both ornaments fit beneath the grid in one opaque mesh',async()=>{
 const {lamp,water,flame,u,art,ready,dispose}=shrine();
 await ready;
 assert.equal(art.solids.children.length,1);
 assert.equal(art.hidden.children.length,2);
 assert.equal(u.beacon.value,0);
 assert.equal(flame.visible||water.visible,false);
 assert.deepEqual(u.flame.value.toArray(),hearth);
 assert.deepEqual(hearth,[5.36,1.67,2.35]);
 assert.ok(Math.hypot(...seal.map((n,i)=>n-[0,2.035,-1][i]))<1e-6);
 let coals=0,inlay=0;
 const {position:p,surface:s}=lamp.geometry.attributes;
 assert.ok(p.count<20000);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(x>4){
   if(s.getX(i)===0&&Math.hypot(x-hearth[0],z-hearth[2])<.21&&y>1.5)coals++;
  }else{
   assert.ok(Math.hypot(x,z+1)<.45);
   assert.ok(y<point('F3')[1]+.033);
   inlay++;
  }
 }
 assert.ok(coals>80&&inlay>300);
 dispose();
 assert.equal(art.hidden.children.length+art.solids.children.length,0);
});

test('The ignition waits for the actual impact. A seek or restart cannot leave a phantom glow',()=>{
 const {bowl,tick,u,water,flame}=shrine();
 const event=bowl.action.events[0];
 const set=(p,t=1,reduce=false)=>tick(t,{},reduce,bowl.state,{event,progress:p});
 const geometry=()=>flame.geometry.attributes.position.array.slice();
 set(.45999);
 assert.equal(flame.visible,false);
 assert.equal(u.beacon.value,0);
 set(.46);
 assert.ok(flame.visible&&u.beacon.value>0);
 set(.68);
 const live=geometry();
 assert.ok(live.every(Number.isFinite));
 assert.equal(flame.scale.y,1);
 assert.equal(water.visible,false);
 tick(2,{},false,bowl.action.state);
 assert.ok(flame.visible);
 assert.notDeepEqual(geometry(),live);
 set(.68);
 assert.deepEqual(geometry(),live);
 set(.68,1,true);
 const still=geometry();
 set(.68,9,true);
 assert.deepEqual(geometry(),still);
 assert.equal(u.beacon.value,1);
 set(.28);
 assert.equal(flame.visible,false);
 assert.equal(u.beacon.value,0);
});

test('The channeled high road holds its turquoise inlay without lighting the distant brazier',()=>{
 const {rune,tick,u,water,flame}=shrine();
 const event=rune.action.events[0];
 for(const progress of [.21,.612,.17,.46]){
  tick(1,{},false,rune.state,{event,progress});
  assert.equal(water.visible,progress>=.46);
  assert.equal(flame.visible,false);
  assert.equal(u.beacon.value,0);
 }
 tick(1,{},true,rune.action.state);
 assert.equal(water.visible,true);
 tick(1,{},true,start());
 assert.equal(water.visible,false);
});
