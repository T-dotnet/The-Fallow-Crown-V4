import test from 'node:test';
import assert from 'node:assert/strict';
import {apseSummit} from './dist/v3/glassfen/apse.mjs';

globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {frameCourt,screenPoint,homeAngle,frameSquare,zoomCourt,turnCourt}=await import('./dist/v2/framing.mjs');
const {cells,cell}=await import('./dist/v2/edition.mjs');
delete globalThis.document;

// Measured watch and command bar insets in CSS pixels, including the
// 812×375 landscape safe area. The final number is the previous tile scale.
const screens=[
 [667,375,44,99,69,55,34],
 [812,375,48,114,105,92,31.5],
 [844,390,48,99,72,55,35.6],
 [1024,768,61,145,77,58,73.3],
 [1280,720,69,164,81,66,62.8],
 [1440,930,76,176,99,72,87.2],
 [1920,1080,88,200,112,82,101.8]
];

test('V3 frames the star in the open sky and keeps the original court usable in every direction',()=>{
 for(const [w,h,top,bottom,left,right,scale] of screens){
  const bounds={top,bottom,left,right,vista:apseSummit};
  const cam={x:0,z:0,zoom:1,yaw:homeAngle};
  const start=frameCourt(w,h,cam,bounds);
  const [u,v]=screenPoint(apseSummit,start,w,h);
  assert.ok(v>=(h<=510?5.99:14.99)&&u>w*.36&&u<w*.64);
  assert.ok(w/start.span>.9*scale,'retain tile scale at '+w);
  for(let i=0;i<32;i++){
   cam.yaw=homeAngle+i*Math.PI/16;
   const view=frameCourt(w,h,cam,bounds);
   for(const c of cells){
    const [x,y]=screenPoint(c.p,view,w,h);
    assert.ok(x>left&&x<w-right&&y>top&&y<h-bottom,[w,h,i,c.id,x,y].join(' '));
   }
  }
 }
});

test('The V3 watch respects the focused tile, pinch midpoint and rotation lock',()=>{
 for(const [w,h,top,bottom,left,right] of screens){
  const bounds={top,bottom,left,right,vista:apseSummit},size=[w,h];
  for(const id of ['B6','J1','K6','F6']){
   const cam={x:0,z:0,zoom:1,yaw:homeAngle},q=cell(id);
   frameSquare(cam,size,bounds,id,.137,1.52,true);
   turnCourt(cam,size,bounds,Math.PI/4,{id,sea:.137,height:1.52});
   const pos=[q.x,Math.max(.137,q.y)+.047,q.z];
   const project=()=>screenPoint(pos,frameCourt(w,h,cam,bounds),w,h);
   const [x,y]=project();
   assert.ok(x>left&&x<w-right&&y>top&&y<h-bottom);
   zoomCourt(cam,size,bounds,1.1,pos[1],{x,y});
   const [a,b]=project();
   assert.ok(Math.hypot(a-x,b-y)<1e-6);
  }
 }
});

test('Portrait keeps the original Glassfen pitch, field width and crest clearance',()=>{
 const w=390,h=844;
 const view=frameCourt(w,h,{x:0,z:0,yaw:homeAngle,zoom:1},{top:153,right:7,bottom:205,left:7});
 assert.equal(view.pitch,.633);
 assert.equal(view.span,11.8);
 assert.ok(screenPoint(apseSummit,view,w,h)[1]>200);
});
