import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {clothPaint} from './dist/shrine/companion-weave.mjs';

// A recording canvas checks the scale, texture lifetime and resize path.
// Rendering the vector paths themselves requires a browser.
test('A companion keeps one sheet of goldwork, upgraded once on a large drawing buffer',t=>{
 const scales=[];
 function canvas(){
  let first=true;
  const ctx=new Proxy({
   scale(x,y){if(first)scales.push([x,y]);first=false},
   createLinearGradient:()=>({addColorStop(){}})
  },{get:(obj,key)=>obj[key]??(()=>{})});
  return {getContext:()=>ctx};
 }
 for(const [key,value] of Object.entries({document:{createElement:canvas},Path2D:class{},matchMedia:()=>({matches:false})})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]});
  globalThis[key]=value;
 }
 const detailTier={value:0};
 const original=new T.ShaderMaterial({uniforms:{detailTier}});
 const material=clothPaint('guard',original);
 const slot=material.uniforms.vesture;
 assert.equal(material.uniforms.detailTier,detailTier);
 const first=slot.value;
 let disposed=false;
 first.addEventListener('dispose',()=>{disposed=true});
 for(const level of [0,.5,1]){
  detailTier.value=level;material.onBeforeRender();
  assert.equal(slot.value,first);
  assert.deepEqual([first.image.width,first.image.height,first.anisotropy],[512,768,4]);
  assert.ok(!disposed);
 }
 detailTier.value=2;material.onBeforeRender();
 assert.ok(disposed);
 const full=slot.value;
 assert.deepEqual([full.image.width,full.image.height,full.anisotropy],[1024,1536,8]);
 for(const level of [2,1,0,1.7]){
  detailTier.value=level;material.onBeforeRender();
  assert.equal(slot.value,full);
 }
 assert.deepEqual(scales,[[1,1],[2,2]]);
 assert.equal(material.onBeforeRender,original.onBeforeRender);
 const direct=clothPaint('mage',original);
 assert.equal(direct.uniforms.vesture.value.image.width,1024);
 assert.equal(direct.onBeforeRender,original.onBeforeRender);
 detailTier.value=0;
 const small=clothPaint('healer',original);
 const rows=[material,direct,small],drops=[0,0,0];
 rows.forEach((m,i)=>m.uniforms.vesture.value.addEventListener('dispose',()=>drops[i]++));
 detailTier.value=2;
 for(const m of rows){m.dispose();m.dispose();m.onBeforeRender()}
 assert.deepEqual(drops,[1,1,1],'release the current sheet once, including after an upgrade');
 assert.equal(small.uniforms.vesture.value.image.width,512,'no deferred upgrade after eviction');
});
