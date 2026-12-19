import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rasterSize,villageQuality,surfaceDetail} from './dist/shrine/resolution.mjs';

const draw=(w,h,choice,device)=>rasterSize(w,h,{...device,mode:villageQuality(w,h,choice,device)});
test('Village scenes and fittings use the native display when it fits, including portrait and landscape',()=>{
 for(const [w,h] of [[390,844],[844,390],[430,932],[932,430],[390,281],[342,315]]){
  const phone={coarse:true,ratio:3,memory:4};
  for(const preference of [undefined,'auto']){
   const setting=draw(w,h,preference,phone);
   assert.equal(setting.mode,'high');
   assert.deepEqual([setting.x,setting.y],[3*w,3*h]);
   assert.ok(surfaceDetail(setting,true)>0);
   assert.ok(setting.x*setting.y<=4200000);
  }
 }
 const monitor=draw(2560,1440,undefined,{coarse:false,ratio:2});
 assert.deepEqual([monitor.x,monitor.y,monitor.samples],[5120,2880,0]);
 assert.equal(surfaceDetail(monitor),2);
});
test('Performance, low-memory devices, tablets and the GPU limit keep bounded town buffers',()=>{
 const phone={coarse:true,ratio:3,memory:2};
 const small=draw(390,844,undefined,phone);
 assert.equal(small.mode,'auto');assert.ok(small.px<3);
 const tablet=draw(1024,1366,undefined,{...phone,memory:8,ratio:2});
 assert.equal(tablet.mode,'auto');assert.ok(tablet.x*tablet.y<2605000);
 for(const coarse of [true,false])for(const mode of ['low','balanced','high']){
  const setting=draw(390,844,mode,{...phone,coarse,limit:2048});
  assert.equal(setting.mode,mode);
  assert.ok(setting.y<=2048);
  if(mode==='low')assert.equal(setting.px,1);
 }
});
// Read the real, compressed WebP header. Diary thumbnails are intentionally
// smaller than the full painted island needed behind the village controls.
function dimensions(name){
 const image=readFileSync(new URL('./dist/shrine/art/'+name+'.webp',import.meta.url));
 const chunk=image.toString('ascii',12,16);
 if(chunk==='VP8X')return [1+image.readUIntLE(24,3),1+image.readUIntLE(27,3)];
 assert.equal(chunk,'VP8 ');
 return [image.readUInt16LE(26)&16383,image.readUInt16LE(28)&16383];
}
test('Each act has a dedicated high-resolution village painting available without WebGL',()=>{
 for(const id of ['reedmarket','loafbridge','feast']){
  const [w,h]=dimensions('atlas-'+id);
  assert.ok(w>=1400&&h>=800);
  if(id==='feast')continue;
  const [smallW,smallH]=dimensions('diary/'+id);
  assert.ok(w*h>smallW*smallH*2.5);
 }
});
