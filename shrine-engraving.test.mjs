import test from 'node:test';
import assert from 'node:assert/strict';
import {rasterSize,textureDetail,surfaceDetail} from './dist/shrine/resolution.mjs';
import {engravingSize,engrave,compactSize} from './dist/shrine/handcut.mjs';

test('engraving follows the actual desktop raster including Retina density, caps and adaptive scale',()=>{
 const level=(w,h,opts={})=>textureDetail(rasterSize(w,h,opts),opts.coarse);
 assert.equal(level(1280,720),0);
 for(const [w,h] of [[800,600],[1024,576],[1055,979]])assert.equal(level(w,h,{mode:'high'}),.75);
 assert.equal(level(1920,1080),1);
 assert.equal(level(1920,1080,{ratio:2,mode:'high'}),2);
 assert.equal(level(1920,1080,{ratio:2,mode:'low'}),0);
 assert.equal(level(1920,1080,{ratio:2,mode:'balanced'}),0);
 assert.equal(level(2048,1152,{ratio:2,coarse:true,mode:'high'}),0);
 assert.equal(level(1920,1080,{ratio:2,mode:'high',limit:1024}),0);
 assert.ok(level(1920,1080,{ratio:2,scale:.8})<2);
 assert.ok(level(1920,1080,{ratio:2,scale:.8})>1);
});

test('the four engraved surfaces are repeatable, independent and have both highlights and recesses',()=>{
 const n=engravingSize,texture=engrave();
 assert.equal(n,1024);
 assert.equal(texture.length,n*n*4);
 assert.deepEqual(texture,engrave());
 for(let i=0;i<4;i++){
  let dark=0,light=0,independent=0;
  for(let offset=i;offset<texture.length;offset+=4){
   dark+=texture[offset]<113;
   light+=texture[offset]>143;
   independent+=texture[offset]!==texture[offset^1];
  }
  assert.ok(dark>4000&&light>4000&&independent>40000);
 }
});

test('touch relief follows physical pixel density and drops out of the performance presets',()=>{
 const level=(w,h,mode,ratio=3,scale=1)=>surfaceDetail(rasterSize(w,h,{ratio,scale,coarse:true,mode}),true);
 for(const size of [[390,844],[844,390],[1366,1024]]){
  const auto=level(...size,'auto'),high=level(...size,'high');
  assert.ok(auto>.3&&auto<high&&high<=.6);
  assert.ok(level(...size,'auto',3,.68)<auto);
  assert.equal(level(...size,'balanced'),0);
  assert.equal(level(...size,'low'),0);
  assert.ok(level(...size,'high',1)>.3);
 }
 for(const ratio of [1,1.25,1.5,2,3]){
  const monitor=rasterSize(1920,1080,{ratio,mode:'high'});
  assert.equal(surfaceDetail(monitor),textureDetail(monitor));
 }
});

test('compact cuts are drawn directly into a quarter-megabyte phone plate',()=>{
 const compact=engrave(compactSize);
 assert.equal(compact.byteLength,256*1024);
 assert.deepEqual(compact,engrave(compactSize));
 assert.throws(()=>engrave(300),RangeError);
 for(let i=0;i<4;i++){
  let shade=0,light=0;
  for(let j=i;j<compact.length;j+=4){
   shade+=compact[j]<117; light+=compact[j]>139;
  }
  assert.ok(shade>180&&light>180);
 }
});

test('real desktop and touch plates resolve new marks at source density',async()=>{
 const {largeSize,mobileSize,compactSize,engravingPlate}=await import('./dist/shrine/handcut.mjs');
 const size=(w,h,ratio,coarse,mode='high',limit=8192)=>{
  const setting=rasterSize(w,h,{ratio,coarse,mode,limit});
  return engravingPlate(setting,coarse,limit,surfaceDetail(setting,coarse));
 };
 assert.equal(size(1920,1080,2,false),2048);
 assert.equal(size(1280,720,1,false),1024);
 assert.equal(size(1920,1080,1,false),1024);
 assert.equal(size(1440,900,2,false,'auto'),2048);
 assert.equal(size(1440,900,2,false,'low'),0);
 assert.equal(size(390,844,3,true),512);
 assert.equal(size(390,844,3,true,'auto'),256);
 assert.equal(size(390,844,3,true,'low'),0);
 for(const n of [largeSize,mobileSize,compactSize]){
  const texture=engrave(n);
  assert.equal(texture.byteLength,n*n*4);
  const changes=[0,0,0,0];
  for(let i=4;i<texture.length;i++)if(texture[i]!==texture[i-4])changes[i%4]++;
  assert.ok(changes.every(count=>count>n*n*.016),changes.join());
  // Draw both chisel passes at every scale. Without the shorter one,
  // only the long seams remain and phone limestone looks featureless.
  assert.ok(changes[3]>n*n*.07,'Missing limestone strokes on '+n+'px plate');
 }
});
