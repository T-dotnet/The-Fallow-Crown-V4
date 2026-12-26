import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';
import {sequence} from './dist/prologue/chronicle.mjs';
import * as memories from './dist/v5/film/memories.mjs';
import {river} from './dist/v5/film/river.mjs';
import {Group} from './dist/shrine/vendor/three.module.min.js';

const detail=sequence.filter(shot=>!shot.theatre);
test('The V5 performance covers all seven formerly illustrated passages',()=>{
 assert.deepEqual(Object.keys(memories).sort(),detail.map(s=>s.id).sort());
});
for(const {id,start,end} of detail){
 test('The '+id+' set keeps finite, repeatable poses while seeking and playing with reduced motion',()=>{
  const set=memories[id](),{scene,camera}=set;
  let count=0,triangles=0;
  scene.traverse(o=>{
   if(!o.geometry)return;
   const g=o.geometry;
   for(const [key,a] of Object.entries(g.attributes))assert.ok(a.array.every(Number.isFinite),o.name+' '+key);
   if(o.isMesh){count++;triangles+=(g.index?.count||g.attributes.position.count)/3}
  });
  assert.ok(count>=4&&triangles>=12000&&triangles<200000,count+' meshes, '+triangles+' triangles');
  const pose=(time,aspect,reduce=false)=>{
   assert.equal(set.tick(time,aspect,reduce),true);
   scene.updateMatrixWorld(true);
   const values=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
   scene.traverse(o=>values.push(+o.visible,...o.matrixWorld.elements));
   assert.ok(values.every(Number.isFinite));
   return values;
  };
  for(const aspect of [.46,.73,1.58,2.1]){
   const time=start+(end-start)*.37;
   const first=pose(time,aspect);
   assert.notDeepEqual(first,pose(end-.11,aspect));
   pose(start,aspect);assert.deepEqual(first,pose(time,aspect));
   assert.deepEqual(pose(start,aspect,true),pose(end-.1,aspect,true));
  }
  set.dispose();assert.equal(scene.children.length,0);
 });
}
test('Mara holds the writing shaft from the first stroke to the last',()=>{
 const set=memories.exile(),{scene}=set;
 const {start,end}=detail.find(s=>s.id==='exile');
 const pen=scene.getObjectByName('Palace quill'),arm=scene.getObjectByName('Right elbow');
 for(let t=start;t<end;t+=.127){
  set.tick(t,.462);scene.updateMatrixWorld(true);
  const grip=arm.localToWorld(new Vector3(0,-.312,0));
  assert.ok(grip.distanceTo(pen.localToWorld(new Vector3(0,.422,0)))<.009,'Contact at '+t);
 }
 set.dispose();
});
test('The tide and floating props share four samples across the waterline',()=>{
 const scene=new Group(),prop=new Group(),water=river(scene,{storm:true});
 for(const t of [0,.133,1.123,6.337,11.07]){
  water.step(t);water.float(prop,0,0,t,0,1,2);
  const samples=[[-.5,0],[.5,0],[0,-1],[0,1]].map(([x,z])=>water.height(x,z,t));
  assert.ok(Math.abs(prop.position.y-samples.reduce((a,b)=>a+b)*.25)<1e-12);
  assert.ok(Math.abs(prop.rotation.z-Math.atan2(samples[1]-samples[0],1))<.0001);
  assert.ok(Math.abs(prop.rotation.x-Math.atan2(samples[2]-samples[3],2))<.0001);
 }
 water.water.geometry.dispose();water.water.material.dispose();
});
