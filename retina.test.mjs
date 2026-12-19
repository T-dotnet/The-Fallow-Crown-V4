import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rasterSize} from './dist/shrine/resolution.mjs';
import {frameBudget} from './dist/shrine/touch.mjs';
import {carvingStrength} from './dist/shrine/finishes.mjs';

test('V1 fine relief follows the drawing buffer and respects mobile and performance modes',()=>{
 const level=(w,h,mode,ratio=1,coarse=false,scale=1)=>
  carvingStrength(rasterSize(w,h,{mode,ratio,coarse,scale}),coarse);
 assert.ok(level(1280,720,'high')>.3);
 assert.equal(level(1280,720,'high',2),1);
 assert.equal(level(2560,1440,'high'),1);
 for(const mode of ['high','auto']){
  assert.equal(level(1512,982,mode,2),1);
  assert.equal(level(1366,1024,mode,2,true),mode==='high'?.32:0);
 }
 for(const mode of ['low','balanced'])assert.equal(level(2560,1440,mode,2),0);
 const steps=[.68,.8,1].map(scale=>level(2560,1440,'auto',1,false,scale));
 assert.equal(steps[0],0);
 assert.ok(steps[1]>0&&steps[1]<1);
 assert.equal(steps[2],1);
});

test('Retina uses native backing pixels in both game engines',()=>{
 for(const mode of ['auto','high']){
  for(const [w,h] of [[832,767],[1024,586],[1440,900],[1512,982],[1728,1117],[1920,1080]]){
   const {x,y}=rasterSize(w,h,{ratio:2,mode});
   assert.deepEqual([x,y],[w*2,h*2]);
  }
 }
 // The V2 render target is not subjected to a second downscale.
 const main=rasterSize(2560,1440,{ratio:2,mode:'high',scale:.68});
 assert.deepEqual([main.x,main.y,main.samples],[5120,2880,0]);
});
test('Phone and tablet budgets, small GPUs and performance mode',()=>{
 for(const [w,h] of [[390,844],[844,390],[430,932],[812,1024],[1366,1024],[1920,1080]]){
  const high=rasterSize(w,h,{ratio:3,coarse:true,mode:'high'});
  const auto=rasterSize(w,h,{ratio:3,coarse:true,mode:'auto'});
  const low=rasterSize(w,h,{ratio:3,coarse:true,mode:'low'});
  assert.ok(high.x>=auto.x&&auto.x>=low.x);
  assert.ok(high.x*high.y<4205000);
  assert.ok(low.x*low.y<873000);
  assert.ok(Math.abs(high.x/high.y-w/h)<.003);
 }
 const small=rasterSize(3000,1780,{ratio:2,mode:'high',limit:2048});
 assert.deepEqual([small.x,small.y],[2048,1215]);
 const normal=rasterSize(1280,720,{ratio:1,mode:'auto'});
 assert.equal(normal.x,1280);assert.equal(normal.samples,2);
});
test('Adaptive resolution returns to native when sustained frame timings recover',()=>{
 const b=frameBudget();let q=1;
 for(let i=0;i<16;i++)q=b.sample(130,q);
 assert.equal(q,.68);
 for(let i=0;i<64;i++)q=b.sample(32,q);
 assert.equal(q,.68);
 for(let i=0;i<240;i++)q=b.sample(32,q);
 assert.equal(q,1);
 for(let i=0;i<32;i++)q=b.sample(38,q);
 assert.equal(q,1);
});

import {qualityMode} from './dist/shrine/resolution.mjs';
test('High is the desktop default and explicit choices survive',()=>{
 assert.equal(qualityMode(null,false),'high');
 assert.equal(qualityMode(undefined,true),'auto');
 for(const coarse of [true,false])for(const mode of ['auto','low','high'])assert.equal(qualityMode(mode,coarse),mode);
});
