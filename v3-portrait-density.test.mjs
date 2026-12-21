import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderMaterial,Group} from './dist/shrine/vendor/three.module.min.js';
import {portraitInk} from './dist/shrine/portrait-ink.mjs';
import {portraitMaterial} from './dist/varda/cast-portrait.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {visage} from './dist/shrine/foreshore-granary-visage.mjs';

function painter(t,level){
 const {document,Path2D}=globalThis;
 t.after(()=>{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 });
 globalThis.Path2D=class{};
 globalThis.document={createElement(){
  const card={};
  const ctx=new Proxy({
   setTransform(...args){card.transform=args},
   createRadialGradient(){return {addColorStop(){}}}
  },{get:(g,k)=>g[k]??(()=>{})});
  card.getContext=()=>ctx;
  return card;
 }};
 return new ShaderMaterial({uniforms:{detailTier:{value:level}}});
}

test('A handheld portrait stays small, then redraws at desktop density once with unchanged landmarks',t=>{
 const paint=painter(t,0),face=portraitMaterial(paint,'torch');
 const map=face.uniforms.enemyMap,small=map.value;
 let disposed=0;
 small.addEventListener('dispose',()=>disposed++);
 paint.uniforms.detailTier.value=.57;
 face.onBeforeRender();
 assert.equal(map.value,small);
 assert.deepEqual(small.image.transform,[2,0,0,-2,256,512]);
 paint.uniforms.detailTier.value=1;
 face.onBeforeRender();
 assert.equal(disposed,1);
 const full=map.value;
 assert.deepEqual(full.image.transform,[4,0,0,-4,512,1024]);
 assert.equal(full.image.width,1024);
 assert.equal(full.image.height,1024);
 full.addEventListener('dispose',()=>disposed++);
 face.onBeforeRender();
 assert.equal(map.value,full);
 face.dispose();
 assert.equal(disposed,2);
});

test('Pre-sized portraits draw once, preserving the captain’s taller grid and resident overlays',t=>{
 const paint=painter(t,1.1);
 let calls=0;
 const face=portraitInk(paint,'Veyra',()=>calls++,{grid:320,size:768,large:1280});
 face.onBeforeRender();
 assert.equal(calls,1);
 assert.deepEqual(face.uniforms.enemyMap.value.image.transform,[4,0,0,-4,640,1280]);
 assert.equal(portraitMaterial(paint,'marshal').uniforms.enemyMap.value.image.width,1024);
 assert.equal(portraitMaterial(paint,'scribe').uniforms.enemyMap.value.image.width,512);
 globalThis.document.createElement=()=>({getContext:()=>null});
 assert.equal(portraitInk(paint,'No canvas',()=>assert.fail()),paint);
});

test('A Varda visor keeps the sentry socket without drawing or uploading a concealed portrait',t=>{
 const art={paint:painter(t,1.3),actors:new Group()};
 const head=actor=>actor.neck.children.find(o=>o.isMesh);
 const original=head(enemy(art,'extra'));
 assert.equal(original.material.uniforms.enemyMap.value.image.width,1024);
 globalThis.document.createElement=()=>assert.fail('sealed helmet requested a portrait');
 const masked=head(levy(art,{id:'feast'},{id:'extra'}));
 assert.equal(masked.material,art.paint);
 assert.deepEqual(masked.scale,original.scale);
});

test('Dask’s three expressions keep their UV rows and respect the maximum texture height',t=>{
 const paint=painter(t,1.3);
 for(const [limit,scale] of [[2048,2],[4096,3]]){
  const node=new Group();
  const pose=visage({paint,gl:{capabilities:{maxTextureSize:limit}}},node);
  const {geometry,material}=node.children[0],sheet=material.uniforms.enemyMap.value.image;
  assert.deepEqual(sheet.transform,[scale,0,0,-scale,144*scale,960*scale]);
  assert.ok(sheet.height<=limit);
  const row=(order,lost)=>{
   pose(0,order,lost);
   return Math.floor(geometry.attributes.uv.getY(2)*3);
  };
  assert.deepEqual([row(0,0),row(0,1),row(.48,0)],[0,1,2]);
 }
});
