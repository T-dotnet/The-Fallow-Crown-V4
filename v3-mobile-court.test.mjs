import test from 'node:test';
import assert from 'node:assert/strict';
import {handheldCourtHigh,paintSource} from './dist/shrine/lacquer.mjs';
import {rasterSize,surfaceDetail} from './dist/shrine/resolution.mjs';
import {engravingPlate,mobileSize,compactSize} from './dist/shrine/handcut.mjs';
import {courtFinish} from './dist/varda/land-finish.mjs';

test('Only V3 handheld High uses the 512px court plate below desktop detail',()=>{
 for(const [w,h,ratio] of [[390,844,3],[844,390,3],[375,667,2],[1024,1366,2]]){
  for(const mode of ['high','auto','balanced','low']){
   const setting=rasterSize(w,h,{ratio,mode,coarse:true});
   const tier=surfaceDetail(setting,true);
   const side=engravingPlate(setting,true,8192,tier);
   assert.ok(tier<=.57,'mobile detail budget');
   assert.equal(handheldCourtHigh(true,true,setting,side),mode==='high');
   assert.equal(handheldCourtHigh(false,true,setting,side),false);
   assert.equal(handheldCourtHigh(true,false,setting,side),false);
   assert.equal(handheldCourtHigh(true,true,setting,compactSize),false);
   // A previous High texture can remain resident while Auto backs off.
   assert.equal(handheldCourtHigh(true,true,setting,mobileSize),mode==='high');
  }
 }
});

test('Small projected panels lose both the engraving sample and its bevel',()=>{
 const shader=paintSource(courtFinish);
 assert.match(shader,/uniform bool handheldCourt;/);
 assert.match(courtFinish,/handheldCourt&&engraving>\.5/);
 assert.match(courtFinish,/stepUV=fwidth\(face\),stepWorld=stepUV\*extent/);
 assert.match(courtFinish,/max\(stepUV\.x,stepUV\.y\)/);
 assert.match(courtFinish,/max\(stepWorld\.x,stepWorld\.y\)/);
 assert.equal(courtFinish.match(/textureGrad\(cuts,/g).length,1);
 const gate=courtFinish.indexOf('if(mobileCut>0.');
 assert.ok(gate>courtFinish.indexOf('dx=dFdx(bed)')&&gate<courtFinish.indexOf('textureGrad(cuts,'));
 for(const name of ['detail','hd'])assert.ok(courtFinish.includes('float '+name+'=max(mobileCut,'));
 const curve=name=>{
  const [a,b]=courtFinish.match(new RegExp('smoothstep\\(([.0-9]+),([.0-9]+),'+name+'\\)')).slice(1).map(Number);
  return x=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return 1-t*t*(3-2*t)};
 };
 const across=curve('span'),distance=curve('footprint');
 // Compare different fractions of a tile as the view pulls back. A
 // narrow trim strip drops out while the wide tread still has detail.
 const amount=(width,pixelsPerTile)=>across(1/(width*pixelsPerTile))*distance(1/pixelsPerTile);
 assert.equal(amount(1,80),1);
 assert.equal(amount(.06,80),0);
 assert.equal(amount(1,20),0);
 assert.ok(amount(.3,40)>0&&amount(.3,40)<amount(1,40)&&amount(1,40)<1);
});
