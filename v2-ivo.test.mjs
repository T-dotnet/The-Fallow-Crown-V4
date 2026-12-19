import test from 'node:test';
import assert from 'node:assert/strict';
import {recruit} from './dist/shrine/companions.mjs';
import {dressIvo} from './dist/v2/ivo.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {HORN,LEATHER,ENAMEL,METAL} from './dist/shrine/forge.mjs';

const inventory=actor=>{
 const counts=new Map();
 actor.root.traverse(o=>{if(o.isMesh)counts.set(o,o.geometry.attributes.position.count)});
 return counts;
};

test('Ivo’s carved bow, arrow case and shoulder feathers stay in the four original joint batches',()=>{
 const actor=recruit('archer',{});
 const before=inventory(actor),strings=actor.strings.slice();
 const bow=actor.sword.geometry,rest=bow.attributes.position.array.slice(-90);
 assert.equal(dressIvo(actor,{}),actor);
 const after=inventory(actor);
 assert.equal(before.size,after.size);
 const finishes=new Set();
 let triangles=0,changed=0;
 for(const [mesh,start] of before){
  const end=after.get(mesh);
  if(start===end)continue;
  changed++;
  const attrs=mesh.geometry.attributes;
  const hidden=mesh===actor.sword?30:0;
  for(const attr of Object.values(attrs)){
   assert.equal(attr.count,end);
   assert.ok(attr.array.subarray((start-hidden)*attr.itemSize).every(Number.isFinite));
  }
  for(const tag of attrs.surface.array.subarray(start-hidden,end-hidden))finishes.add(tag);
  triangles+=(end-start)/3;
 }
 for(const finish of [HORN,LEATHER,ENAMEL,METAL])assert.ok(finishes.has(finish));
 assert.equal(changed,4);
 assert.ok(triangles>0&&triangles<3000);
 assert.equal(bow.drawRange.count,bow.attributes.position.count-30);
 assert.deepEqual(bow.attributes.position.array.slice(-90),rest);
 dressIvo(actor,{});
 assert.deepEqual(inventory(actor),after);
 for(const progress of [.12,.32,.48,.82]){
  animate(actor,1.2,{kind:'arrow',actor:'archer',hits:[]},progress,{distance:3});
  actor.root.updateMatrixWorld(true);
  strings.forEach((line,i)=>{
   assert.equal(actor.strings[i],line);
   assert.ok(line.scale.y>0&&line.matrixWorld.elements.every(Number.isFinite));
  });
 }
});
