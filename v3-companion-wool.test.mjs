import test from 'node:test';
import assert from 'node:assert/strict';
import {Forge,BROCADE,FUR} from './dist/shrine/forge.mjs';
import {shawl,fleece} from './dist/shrine/companion-tailoring.mjs';
import {finishWool,garmentShadow} from './dist/shrine/companion-weave.mjs';
import {paintSource} from './dist/shrine/lacquer.mjs';

test('The four shawls unfold across the rolls without moving the sewn binding or changing their cut',t=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>previous?Object.defineProperty(globalThis,'document',previous):delete globalThis.document);
 globalThis.document={documentElement:{dataset:{edition:'v3'}}};
 for(const id of ['healer','guard','archer','mage']){
  const old=new Forge(),lined=new Forge();
  shawl(old,id);shawl(lined,id,true);
  assert.deepEqual(lined.pos,old.pos);
  assert.deepEqual(lined.tags,old.tags);
  let bound=0,cloth=0;
  for(let i=0;i<lined.tags.length;i++){
   const u=lined.uv[2*i],v=lined.uv[2*i+1];
   if(old.uv[2*i]>=2){
    assert.equal(u,old.uv[2*i]);
    assert.equal(v,old.uv[2*i+1]);
    bound++;
   }else if(u>0&&u<1){
    assert.equal(lined.tags[i],BROCADE);
    assert.ok(v>=0&&v<=1);
    cloth++;
   }
  }
  // Ivo tucks another 96 embroidered panels into the point of his hood.
  assert.equal(bound,(id==='archer'?160:64)*6);
  assert.equal(cloth,32*(16*6+3*3));
 }
});

test('The winter collars keep the same tips with unit normals along both segments of each lock',()=>{
 for(const id of ['smith','scout']){
  const old=new Forge(),lined=new Forge();
  fleece(old,id);fleece(lined,id,true);
  assert.deepEqual(lined.pos,old.pos);
  assert.deepEqual(lined.tags,old.tags);
  let locks=0;
  for(let i=0;i<lined.tags.length;i++){
   if(lined.tags[i]!==FUR||lined.uv[2*i]<=0)continue;
   assert.ok(Math.abs(Math.hypot(...lined.norm.slice(i*3,i*3+3))-1)<1e-6);
   locks++;
  }
  assert.equal(locks,42*2*5*6);
 }
});

test('Both V3 tailors reuse the compact four-comparison shadow filter and the existing samplers',()=>{
 const source=paintSource(),work={fragmentShader:source};
 finishWool(work);
 const samplers=s=>s.match(/uniform sampler2D[^;]*;/g);
 assert.deepEqual(samplers(work.fragmentShader),samplers(source));
 const filter=garmentShadow('st.x<-.5');
 const kernel=filter.slice(filter.indexOf('float sunValue;'));
 assert.ok(work.fragmentShader.includes(kernel));
 const phone=kernel.slice(kernel.indexOf('if(detailTier<=.58)'),kernel.indexOf('}else{'));
 assert.equal(phone.match(/texture2D\(shadowInk/g)?.length,4);
});
