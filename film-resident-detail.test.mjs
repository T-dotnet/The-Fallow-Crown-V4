import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderMaterial,Group} from './dist/shrine/vendor/three.module.min.js';
import {resident} from './dist/varda/film-residents.mjs';

test('Film residents repaint their identifying marks in place at desktop density',t=>{
 const {document,Path2D}=globalThis;
 t.after(()=>{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 });
 globalThis.Path2D=class{constructor(path){this.path=path}};
 globalThis.document={createElement(){
  const card={strokes:[]};
  const ctx=new Proxy({
   setTransform(...args){card.transform=args},
   stroke(path){card.strokes.push(path.path)},
   createRadialGradient(){return {addColorStop(){}}}
  },{get:(g,k)=>g[k]??(()=>{})});
  card.getContext=()=>ctx;
  return card;
 }};
 const marks={
  scribe:'M-59 77L-48 80M-54 83L-48 84',
  baker:'M16 86l8 4',
  council:'M-42 144q40 -8 82 1',
  surveyor:'M-34 62L-39 47M38 47L33 62'
 };
 for(const [id,mark] of Object.entries(marks)){
  const detailTier={value:.57},paint=new ShaderMaterial({uniforms:{detailTier}});
  const actor=resident(id,{paint,actors:new Group()});
  const head=actor.neck.children.find(o=>o.isMesh);
  const {material}=head,map=material.uniforms.enemyMap;
  const handheld=map.value.image;
  material.onBeforeRender();
  assert.equal(map.value.image,handheld);
  assert.deepEqual(handheld.transform,[2,0,0,-2,256,512]);
  assert.ok(handheld.strokes.includes(mark),id);
  detailTier.value=1;
  material.onBeforeRender();
  const desktop=map.value.image;
  assert.equal(desktop.width,1024);
  assert.deepEqual(desktop.transform,[4,0,0,-4,512,1024]);
  assert.deepEqual(desktop.strokes,handheld.strokes,id);
  assert.ok(head.geometry.attributes.position.count/3<11000,id);
  material.dispose();
 }
});
