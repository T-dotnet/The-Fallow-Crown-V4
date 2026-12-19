import test from 'node:test';
import assert from 'node:assert/strict';
import {axes,resetView,tactical,place} from './dist/shrine/director.mjs';
import {bellView} from './dist/shrine/bell-director.mjs';
import {point as bellPoint} from './dist/shrine/basilica-board.mjs';
import {start} from './dist/shrine/rules.mjs';
import {dot,shift,sub} from './dist/shrine/forge.mjs';
import {lockZoom} from './dist/shrine/touch.mjs';
import {draggingTogether,frameActor,pinchZoom} from './dist/shrine/zoom.mjs';

const tablet=[832,767,{top:53,bottom:125,left:91,right:58}];
const s=start();
function camera([w,h,bars],at='B6'){
 const feet=place(s,at),cam=resetView(w,h);
 const view=()=>tactical(cam,w,h,bars,at);
 function project(p){
  const v=view(),{right,up}=axes(v.yaw,v.pitch),d=sub(p,v.look);
  return {x:w*.5+dot(right,d)*w/v.span,y:h*.5-dot(up,d)*w/v.span};
 }
 function zoom(point,scale){
  const before=view();
  cam.zoom=scale;
  cam.pan=lockZoom(cam.pan,before,view(),point,point,w,h);
 }
 function fit(){cam.pan=frameActor(cam.pan,view(),w,h,bars,feet)}
 function visible(){
  const head=project(shift(feet,0,1.46)),foot=project(feet);
  assert.ok(head.y>bars.top&&foot.y<h-bars.bottom,JSON.stringify({w,h,head,foot,cam}));
  assert.ok(head.x>bars.left&&head.x<w-bars.right,JSON.stringify({w,h,head,cam}));
 }
 return {cam,project,zoom,fit,visible,feet};
}

test('Glassfen at 832 × 767 · a maximum trackpad zoom keeps the head clear of the header',()=>{
 const {feet,project,zoom,fit,visible}=camera(tablet);
 const head=shift(feet,0,1.33);
 zoom({x:109,y:625},3.55);
 const before=project(head);
 assert.ok(before.y<53,'Reproduce the cropped head before correcting pan');
 fit();visible();
 assert.equal(Math.round(project(head).x),Math.round(before.x),'Keep the unaffected axis locked');
});

test('A stationary pinch and wheel retain the fighter through maximum zoom and rotation',()=>{
 for(const screen of [tablet,[390,844,{top:108,bottom:217,left:0,right:0}],
  [844,390,{top:48,bottom:113,left:80,right:56}],[320,568,{top:112,bottom:189,left:5,right:5}]]){
  const [w,h]=screen;
  for(const at of ['B6','K6'])for(const x of [.25,.5,.75]){
   const {cam,zoom,fit,visible}=camera(screen,at);
   for(const amount of [1.32,1.62,2.08,2.63,3.55]){
    zoom({x:x*w,y:h*.5},amount);fit();visible();
   }
   for(let i=0;i<8;i++){cam.yaw+=Math.PI/4;fit();visible()}
  }
 }
});

test('An ordinary zoom over a nearby square keeps that exact pointer anchor',()=>{
 const {project,zoom,fit,visible}=camera(tablet);
 const tile=place(s,'C6'),p=project(tile);
 zoom(p,1.33);fit();visible();
 const hit=project(tile);
 assert.ok(Math.hypot(hit.x-p.x,hit.y-p.y)<1e-8);
});

test('320 × 568 · the first wheel notch over F7 on the Bell board keeps F7 under the pointer',()=>{
 const w=320,h=568,cam={yaw:-.39,tilt:.61,pan:[0,0,0],zoom:1};
 const bars={top:184,bottom:187,left:0,right:0};
 const view=()=>bellView(cam,w,h,bars,'F8');
 const before=view(),anchor={x:184,y:353};
 cam.zoom=Math.exp(153*.00186);
 cam.pan=lockZoom(cam.pan,before,view(),anchor,anchor,w,h);
 const next=frameActor(cam.pan,view(),w,h,bars,bellPoint('F8'));
 assert.deepEqual(next,cam.pan);
});

test('A deliberate two-finger pan is distinct from a pinch and touch jitter',()=>{
 const finger=(x,y)=>({a:140,b:330,x:140+x,y:330+y,limit:9});
 assert.equal(draggingTogether(finger(-85,0),finger(85,0)),false);
 assert.equal(draggingTogether(finger(90,0),finger(0,0)),false);
 assert.equal(draggingTogether(finger(90,0),finger(5,2)),false);
 assert.equal(draggingTogether(finger(14,32),finger(12,40)),true);
 assert.equal(draggingTogether(finger(-63,22),finger(-25,7)),true);
});

test('Moving both fingers together at a zoom limit keeps the same magnification',()=>{
 for(const zoom of [.75,1,3.55]){
  const start={zoom,d:90};
  for(const d of [135,90,29,90,175,90]){
   const target=pinchZoom(start,{d});
   assert.ok(Number.isFinite(target));
   if(d===90)assert.ok(Math.abs(target-zoom)<1e-8);
  }
 }
 assert.equal(pinchZoom({zoom:1,d:80},{d:140}),1.75);
});
