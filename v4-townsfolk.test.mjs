import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {zero} from './dist/shrine/forge.mjs';
import {villager,HIP,THIGH,SHIN} from './dist/v3/settlements/people.mjs';

const kinds=[['scarf','loaf'],['cap','hammer'],['veil','talk'],['youth','carry'],['fur','wave']];
const build=([hat,task])=>villager({actors:new Group(),paint:new MeshBasicMaterial()},hat,zero,{hat,task})
 .root.children[0].geometry;
const triangles=g=>g.attributes.position.count/3;

test('Townspeople stand on long legs, on the ground, with finite shading',()=>{
 assert.ok(HIP>.5&&THIGH+SHIN>HIP-.058);
 for(const kind of kinds){
  const g=build(kind);
  g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y>-.002&&g.boundingBox.min.y<.01,kind[0]);
  const {normal}=g.attributes;
  for(let i=0;i<normal.count;i++){
   const long=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
   assert.ok(long>.98&&long<1.02,kind[0]+' normal');
  }
 }
});

test('Desktop townspeople are rounder while phones keep the plain triangle count',t=>{
 const before=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 t.after(()=>Object.defineProperty(globalThis,'navigator',before));
 const count=agent=>{
  Object.defineProperty(globalThis,'navigator',{value:{userAgent:agent},configurable:true});
  return kinds.map(kind=>triangles(build(kind)));
 };
 const desktop=count('Desktop'),phone=count('iPhone');
 for(let i=0;i<kinds.length;i++){
  assert.ok(phone[i]<2500,'phone '+phone[i]);
  assert.ok(desktop[i]>phone[i]*1.8&&desktop[i]<6000,'desktop '+desktop[i]);
 }
});
