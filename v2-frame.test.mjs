import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,cells} from './dist/v2/board.mjs';
import {start,targets,apply} from './dist/v2/rules.mjs';
import {frameCourt,screenPoint,planePoint,readSquare,homeAngle,slide} from './dist/v2/framing.mjs';

const devices=[
 [320,568,108,136],[390,844,110,134],[568,320,48,100],[844,390,51,100],
 [768,1024,65,136],[1380,840,84,157]
];
test('All Sunken Choir cells respect the camera rails after rotation',()=>{
 for(const [w,h,top,bottom] of devices)for(let k=0;k<36;k++){
  const cam={x:0,z:0,yaw:homeAngle+k*Math.PI/18,zoom:1};
  const v=frameCourt(w,h,cam,{top,bottom});
  for(const a of cells){
   const [x,y]=screenPoint(a.p,v,w,h);
   const [,head]=screenPoint([a.x,a.y+(a.id==='G3'?2.08:1.47),a.z],v,w,h);
   assert.ok(x>=5&&x<=w-5&&y<h-bottom&&head>top,[a.id,w,h,k,x,y,head].join(' '));
  }
 }
});
test('Zoom/pan preserves the marble or plank under a touch midpoint',()=>{
 for(const [w,h,top,bottom] of devices)for(const yaw of [-2.4,-1.7,-.092,0,.7,1.3,2,2.78]){
  for(const id of ['E9','F7','J6','D4','G3']){
   const cam={x:0,z:0,yaw,zoom:1.25},a=cell(id);
   const point=screenPoint(a.p,frameCourt(w,h,cam,{top,bottom}),w,h);
   const x=point[0]+7,y=point[1]-3;
   cam.zoom*=1.33;
   const [ax,az]=planePoint(x,y,a.y,frameCourt(w,h,cam,{top,bottom}),w,h);
   slide(cam,a.x-ax,a.z-az);
   const pin=screenPoint(a.p,frameCourt(w,h,cam,{top,bottom}),w,h);
   assert.ok(Math.hypot(pin[0]-x,pin[1]-y)<1e-6,id);
  }
 }
});
test('Lit movement centres win over adjacent shoulders, ice and ramps at both tides',()=>{
 const first=start(),moved=apply(first,'move','F7').state;
 const archer=apply(moved,'guard').state;
 for(const s of [first,archer])for(const [w,h,top,bottom] of devices)for(let k=0;k<12;k++){
  const cam={x:0,z:0,yaw:homeAngle+k*Math.PI/6,zoom:1};
  const v=frameCourt(w,h,cam,{top,bottom});
  const project=p=>screenPoint(p,v,w,h),legal=targets(s,'move');
  assert.ok(legal.length);
  for(const id of legal)for(const sea of [-.12,.242]){
   const a=cell(id),[x,y]=project([a.x,Math.max(a.y,sea)+.047,a.z]);
   assert.equal(readSquare(project,Math.round(x),Math.round(y),sea,s,legal),id,id+' at '+w+'×'+h+' angle '+k);
  }
 }
});
test('a second broken seal keeps the Cantor stunned as the Knight staggers',async()=>{
 const {motion}=await import('./dist/v2/terrain-motion.mjs');
 let s=start();
 s.bells=['D4'];s.units.find(u=>u.id==='mara').at='J5';
 const {ok,events}=apply(s,'ring','J4');
 assert.ok(ok);
 const stagger=events.filter(e=>e.kind==='interrupt');
 assert.deepEqual(stagger.map(e=>e.actor),['east','knight']);
 const afterFirst=motion(s,stagger[0]),afterSecond=motion(afterFirst,stagger[1]);
 const silenced=o=>o.intents.filter(i=>i.interrupted).map(i=>i.actor).sort();
 assert.deepEqual(silenced(s),[]);
 assert.deepEqual(silenced(afterFirst),['east']);
 assert.deepEqual(silenced(afterSecond),['east','knight']);
});
