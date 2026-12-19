import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {miracles} from './dist/shrine/miracles.mjs';
import {samplePose} from './dist/shrine/director.mjs';
import {start,issue} from './dist/shrine/encounter.mjs';

function scene(){
 const hidden=new T.Group();
 const u={hit:{value:0},spell:{value:new T.Vector3()},energy:{value:new T.Vector3()}};
 const draw=miracles({hidden,u},{mara:{root:{visible:true},sword:new T.Object3D()}});
 const pigment=hidden.children.find(m=>m.material.blending===T.NormalBlending);
 const render=(s,e,t,reduce=false)=>{
  const state=t>=.458?e.frame:s;
  draw(state,e,t,2+t,reduce,samplePose(state,e,t),{yaw:.58,pitch:.49,span:5});
  for(const {geometry,visible} of hidden.children){
   const count=geometry.drawRange.count;
   assert.equal(visible,count>0);
   if(!visible)continue;
   const {array,stride}=geometry.attributes.position.data;
   assert.ok(count*stride<array.length,'stroke budget exceeded');
   assert.ok(array.subarray(0,count*stride).every(Number.isFinite));
  }
  const buffer=pigment.geometry.attributes.position.data;
  return buffer.array.slice(0,pigment.geometry.drawRange.count*buffer.stride);
 };
 return {u,render};
}

test('Ember builds, flies, ignites the affected tiles and clears cleanly after a seek',()=>{
 const {render}=scene(),s=start(),e=issue(s,'ember','E6').events[0];
 const flight=render(s,e,.36);
 assert.ok(flight.length>0);
 const hit=render(s,e,.677);
 assert.ok(hit.length>flight.length);
 assert.ok(render(s,{...e,tiles:['E6']},.677).length<hit.length);
 assert.equal(render(s,e,1).length,0);
 assert.deepEqual(render(s,e,.36),flight);
 assert.equal(render(s,e,.36,true).length,0);
});

test('Both elemental reactions release cool steam and no fire burst',()=>{
 const {render,u}=scene();
 for(const [kind,to,hazard] of [['ember','E5','ice'],['frost','E6','fire']]){
  const s=start();s[hazard][to]=s.turn+2;
  const e=issue(s,kind,to).events[0];
  assert.ok(e.frame.steam[to]);
  assert.ok(render(s,e,.62).length>0);
  assert.ok(u.energy.value.z>u.energy.value.x);
  assert.equal(render(s,e,.66,true).length,0);
 }
});

test('Frost and lightning stay inside the additive draw budget',()=>{
 const {render}=scene(),s=start();
 for(const kind of ['frost','lightning']){
  const e=issue(s,kind,'E5').events[0];
  for(const t of [.25,.39,.465,.51,.69,.82])assert.equal(render(s,e,t).length,0);
 }
});
