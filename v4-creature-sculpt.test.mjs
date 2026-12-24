import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {makeFoes} from './dist/lantern/foes.mjs';

const patrols={quarry:['thorn','extra'],rimeway:['thorn','extra'],stormlift:['thorn','mire']};

async function build(phone){
 const before=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 if(phone)Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone'},configurable:true});
 const out={};
 try{
  for(const [id,keys] of Object.entries(patrols)){
   const art={actors:new Group(),paint:new ShaderMaterial({uniforms:{clockTime:{value:0}}})};
   const units=await makeFoes(art,{id},{units:keys.map(key=>({id:key,side:'enemy'}))});
   for(const a of Object.values(units)){
    let tris=0;
    a.root.traverse(o=>{
     if(!o.isMesh)return;
     const {position,normal}=o.geometry.attributes;
     tris+=position.count/3;
     for(const v of Object.values(o.geometry.attributes))assert.ok(v.array.every(Number.isFinite),a.type+' '+o.name);
     for(let i=0;i<normal.count;i++)
      assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.01,a.type+' '+o.name+' normal '+i);
    });
    out[a.type]=tris;
   }
  }
 }finally{
  if(before)Object.defineProperty(globalThis,'navigator',before);else delete globalThis.navigator;
 }
 return out;
}

test('Phones build every sculpted creature from a coarser grain, with unit normals',async()=>{
 const desk=await build(false),phone=await build(true);
 assert.deepEqual(Object.keys(desk).sort(),['bull','coil','crane','eel','sentinel','wolf']);
 for(const [type,tris] of Object.entries(phone))
  assert.ok(tris<34000&&tris<desk[type]*.65,type+' builds '+tris+' of '+desk[type]+' triangles on a phone');
});
