import test from 'node:test';
import assert from 'node:assert/strict';
import {lockZoom,packLabels,planePoint,previewStep,holdMillis,holdMotion,frameBudget} from './dist/shrine/touch.mjs';
import {axes,resetView,tactical} from './dist/shrine/director.mjs';
import {bellView} from './dist/shrine/bell-director.mjs';
import {point} from './dist/shrine/board.mjs';
import {add,sub,dot} from './dist/shrine/forge.mjs';

const screens=[
 [390,844,{top:102,bottom:189,left:8,right:8}],
 [844,390,{top:48,bottom:117,left:80,right:54}],
 [320,568,{top:112,bottom:189,left:5,right:5}],
 [932,430,{top:48,bottom:118,left:109,right:86}]
];
for(const [w,h,bars] of screens){
 for(const [name,calculate,tile] of [['Glassfen',tactical,'B6'],['Bell',bellView,'F8']]){
  test(name+' · changing zoom keeps the world under the pinch at '+w+'×'+h,()=>{
   for(const direction of [-.61,.12,1.42,3.141]){
    const cam={...resetView(w,h),yaw:direction};
    const before=calculate(cam,w,h,bars,tile);
    const from={x:w*.49,y:h*.521},to={x:w*.509,y:h*.499};
    cam.zoom=1.55;
    const after=calculate(cam,w,h,bars,tile);
    cam.pan=lockZoom(cam.pan,before,after,from,to,w,h);
    const held=calculate(cam,w,h,bars,tile);
    const a=planePoint(before,w,h,from),b=planePoint(held,w,h,to);
    const {right,up}=axes(before.yaw,before.pitch);
    for(const axis of [right,up])assert.ok(Math.abs(dot(sub(a,b),axis))<.00001);
   }
  });
 }
}
test('A two-finger pan keeps the reference point locked even with translation and an existing pan',()=>{
 const a={yaw:.117,pitch:.6,look:[.612,1,-1.34],span:11};
 const start={x:89,y:190},end={x:143,y:225},pan=[.34,.1,.4];
 const move=lockZoom(pan,a,a,start,end,390,844);
 const b={...a,look:add(a.look,sub(move,pan))};
 const delta=sub(planePoint(a,390,844,start),planePoint(b,390,844,end));
 assert.ok(Math.hypot(...delta)<1e-10);
});
test('The preview arrows visit each legal tile once, in screen order and in both directions',()=>{
 const choices={C6:[],B6:[],D6:[],E6:[]};
 for(const dir of [-1,1]){
  const project=([x,,z])=>[x*dir,z];
  const next=(current,by)=>previewStep(choices,current,by,point,project);
  assert.equal(next('C6',1),dir===1?'D6':'B6');
  let chosen='D6';
  const loop=new Set();
  for(let i=0;i<4;i++){loop.add(chosen);const id=next(chosen,1);assert.equal(next(id,-1),chosen);chosen=id}
  assert.equal(loop.size,4);assert.equal(chosen,'D6');
  assert.equal(previewStep({C6:[]},'C6',1,point,project),'');
 }
});
test('Health pins stay separate on a narrow phone and out-of-view anchors stay offscreen',()=>{
 const labels=[12,13,16,-32,211,377].map((x,i)=>({x,y:180+i,w:36,h:15}));
 packLabels(labels,390,102);
 const show=labels.filter(l=>l.x>=0);
 assert.equal(show.length,5);
 for(const a of show){
  assert.ok(a.x>=18&&a.x<=372);
  for(const b of show)if(a!==b)assert.ok(Math.abs(a.x-b.x)>=36||Math.abs(a.y-b.y)>=15);
 }
});

test('A queued swipe remains a drag even when the hold callback runs first',()=>{
 const press={a:23,b:45,limit:9,start:120};
 const motion=(x,ms)=>holdMotion(press,{clientX:x,clientY:45,timeStamp:120+ms});
 assert.equal(motion(31,130),'still');
 assert.equal(motion(31,350),'still');
 assert.equal(motion(35,holdMillis-1),'drag');
 assert.equal(motion(35,holdMillis),'aim');
 assert.equal(motion(65,480),'aim');
});
test('Auto graphics reacts to sustained stalls, ignores isolated spikes and respects its floor',()=>{
 const monitor=frameBudget();
 let q=1;
 const visit=(ms,n)=>{for(let i=0;i<n;i++)q=monitor.sample(ms,q)};
 visit(33,41);visit(800,1);assert.equal(q,1);
 visit(120,4);monitor.reset();visit(416,5);assert.equal(q,1);
 visit(370,1);assert.equal(q,.84);
 visit(58,41);assert.equal(q,.84);
 visit(56,1);assert.equal(q,.68);
 visit(1400,300);assert.equal(q,.68);
});
test('Cycling with a stale focus starts at the appropriate edge of the current list',()=>{
 const options={C6:[],B6:[],D6:[]};
 for(const [delta,start] of [[-1,'D6'],[1,'B6']])
  assert.equal(previewStep(options,'A6',delta,point,([x,,z])=>[x,z]),start);
});
