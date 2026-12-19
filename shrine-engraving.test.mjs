import test from 'node:test';
import assert from 'node:assert/strict';
import {rasterSize,textureDetail} from './dist/shrine/resolution.mjs';
import {engravingSize,engrave} from './dist/shrine/handcut.mjs';

test('engraving follows the actual desktop raster including Retina density, caps and adaptive scale',()=>{
 const level=(w,h,opts={})=>textureDetail(rasterSize(w,h,opts),opts.coarse);
 assert.equal(level(1280,720),0);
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
