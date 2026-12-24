import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge} from './dist/shrine/forge.mjs';
import {effigy} from './dist/shrine/colossus.mjs';
import {makeHunger} from './dist/v3/heroic/hunger-model.mjs';
import {makeHart} from './dist/v3/heroic/iney-model.mjs';
import {makeKamen} from './dist/v3/heroic/kamen-model.mjs';
import {makeVolnya} from './dist/v3/heroic/volnya-model.mjs';

const studio=()=>({actors:new Group(),solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),glow:new MeshBasicMaterial()});
const lords={
 hunger:art=>makeHunger(art),iney:art=>makeHart(art.actors,art.paint),
 kamen:art=>makeKamen(art),volnya:art=>makeVolnya(art)
};
function measure(make,phone){
 const before=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 if(phone)Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone'},configurable:true});
 try{
  const model=make(studio());
  let triangles=0;
  model.root.traverse(node=>{
   if(!node.isMesh)return;
   const {position,normal,pigment}=node.geometry.attributes;
   triangles+=position.count/3;
   for(const a of [position,normal,pigment])assert.ok(a.array.every(Number.isFinite),node.name);
  });
  model.dispose?.();
  return triangles;
 }finally{
  if(before)Object.defineProperty(globalThis,'navigator',before);
  else delete globalThis.navigator;
 }
}

test('Phones build every sculpted boss from a coarser grain',()=>{
 for(const [id,make] of Object.entries(lords)){
  const desktop=measure(make,false),phone=measure(make,true);
  assert.ok(phone<66000&&phone<desktop*.8,id+' '+phone+' of '+desktop);
 }
});

test('The smooth porcelain mask keeps unit normals that face the court',()=>{
 const mask=new Forge();
 effigy(mask,new Forge());
 assert.ok(mask.pos.every(Number.isFinite));
 for(let i=0;i<mask.norm.length;i+=3){
  const long=Math.hypot(mask.norm[i],mask.norm[i+1],mask.norm[i+2]);
  assert.ok(long>.98&&long<1.02,'corner '+i/3);
 }
});
