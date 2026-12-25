import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document??=undefined;
import * as T from './dist/shrine/vendor/three.module.min.js';
import {bodies,body} from './dist/dungeon/bodies/index.mjs';
import {lords} from './dist/dungeon/lords/index.mjs';
import {creatures,courtiers} from './dist/dungeon/bestiary.mjs';
import {poseFoe} from './dist/lantern/foes.mjs';

const stage=()=>({actors:new T.Group(),paint:new T.MeshBasicMaterial()});
function weigh(root){
 let triangles=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const name of ['position','normal','pigment'])
   assert.ok(o.geometry.getAttribute(name).array.every(Number.isFinite),o.name+' '+name);
  triangles+=o.geometry.getAttribute('position').count/3;
 });
 return triangles;
}
const steady=root=>{root.updateMatrixWorld(true);root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name))};

test('Every creature is sculpted, detailed and holds each pose',()=>{
 for(const id of [...creatures,...courtiers].map(c=>c.body)){
  assert.equal(typeof bodies[id],'function',id);
  const actor=body(stage(),id),n=weigh(actor.root);
  assert.ok(n>5000&&n<24000,id+' '+n);
  for(const s of [{},{attack:.3,move:.5},{attack:.5,hit:1},{fall:1},{guard:1}]){
   poseFoe(actor,2,s);steady(actor.root);
   assert.ok(actor.contact().every(Number.isFinite),id);
  }
 }
});
test('Every boss form is sculpted, detailed and holds each pose',()=>{
 const base={t:.4,enter:1,actor:null,wind:0,push:0,to:[1,-.8,6],hit:0,hurt:{left:0,right:0},broken:{left:0,right:0},open:0,rage:0,shock:0,lit:0,fall:0};
 assert.deepEqual(Object.keys(lords),['othrak','cindermane','shroud','throne','king']);
 for(const [id,make] of Object.entries(lords)){
  const lord=make(stage(),{left:[-3,-.76,1],right:[3,-.76,1]}),n=weigh(lord.root);
  assert.ok(n>30000&&n<150000,id+' '+n);
  for(const p of [{},{enter:0},{enter:.3},{actor:'boss',wind:1},{actor:'left',push:1},{actor:'right',wind:1},{actor:'boss',push:1},{broken:{left:1,right:.5}},{fall:.5},{fall:1},{open:1,rage:1,lit:1}]){
   lord.pose(2,{...base,...p});steady(lord.root);
  }
 }
});
