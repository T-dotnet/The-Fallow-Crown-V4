import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge,zero} from './dist/shrine/forge.mjs';
import {boulder} from './dist/v4/diorama/flora.mjs';
import {curl} from './dist/shrine/companion-faces.mjs';
import {detail} from './dist/v4/diorama/figures.mjs';
import {createCompanion} from './dist/v2/recruits.mjs';
import {spiritModel} from './dist/v3/command/spirit-models.mjs';

const studio=()=>({actors:new Group(),solids:new Group(),hidden:new Group(),
 paint:new ShaderMaterial({uniforms:{clockTime:{value:0}}})});
const triangles=root=>{let n=0;root.traverse(o=>{if(o.isMesh)n+=o.geometry.attributes.position.count/3});return n};
function on(agent,run){
 const before=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:agent},configurable:true});
 try{return run()}
 finally{Object.defineProperty(globalThis,'navigator',before)}
}
const both=run=>[on('Desktop',run),on('iPhone',run)];

test('Phones lay coarser pebbles and hair locks',()=>{
 const stone=()=>{const m=new Forge();boulder(m,zero,.1,7);return m.pos.length/9};
 const lock=()=>{const m=new Forge();curl(m,[[0,0,0],[0,-.1,.02],[.02,-.2,0],[0,-.3,0]],[.02,.015,.01,.002],'884422');return m.pos.length/9};
 for(const [name,make,most] of [['stone',stone,.45],['lock',lock,.65]]){
  const [desk,phone]=both(make);
  assert.ok(phone<desk*most,name+' '+phone+' of '+desk);
 }
});

test('The diorama adds no triangles to the company on a phone',()=>{
 const [desk,phone]=both(()=>{
  const unit=createCompanion('ivo',studio()),built=triangles(unit.root);
  detail({ivo:unit},{units:[{id:'ivo',side:'hero'}]});
  return [built,triangles(unit.root)];
 });
 assert.ok(phone[1]<=phone[0],'phone '+phone);
 assert.ok(desk[1]>desk[0]*2,'desktop '+desk);
});

test('Each weather spirit stays under 22,000 triangles on a phone',()=>{
 for(const element of ['fire','ice','storm']){
  const n=triangles(spiritModel(studio(),element,{light:true}).root);
  assert.ok(n<22000,element+' '+n);
 }
});
