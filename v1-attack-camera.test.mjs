import test from 'node:test';
import assert from 'node:assert/strict';
import {issue,start} from './dist/shrine/encounter.mjs';
import {routes} from './tools/qa/v1-camera-routes.mjs';
import {dot,sub} from './dist/shrine/forge.mjs';
import {battleSeconds} from './dist/shrine/timing.mjs';
import {angle,arrival,axes,blendShot,cinematic,direction,frame,headings,resetView,
 samplePose,shotPulse,tactical,tacticalHandoff,timeFor} from './dist/shrine/director.mjs';

function project(view,point){
 const {right,up}=axes(view.yaw,view.pitch),delta=sub(point,view.look);
 return [dot(delta,right)/view.span,dot(delta,up)/view.span];
}

test('A tilted or reversed starting camera keeps the subject on a direct screen path',()=>{
 const e={kind:'strike',defeated:[]};
 const shot=frame([6.9,2.3,-3],2.43,-.17,.23);
 for(const yaw of [0,.86,Math.PI,-2.68]){
  const wide=frame([0,1,.6],24,yaw,1.05);
  const start=project(wide,shot.look);
  for(let n=0;n<=180;n++){
   const t=shotPulse(e,n/180,false),v=blendShot(wide,shot,t,e);
   const pos=project(v,shot.look);
   for(const axis of [0,1])assert.ok(Math.abs(pos[axis]-start[axis]*(1-t))<1e-10);
   if(n===0||n===180)assert.equal(v,wide);
  }
 }
 assert.equal(shotPulse(e,.46,false),1);
 assert.equal(shotPulse({...e,kind:'counter'},.61,false),1);
 assert.equal(shotPulse(e,.05,true),1);
});

test('Melee, ranged attacks and reactions ease through real Glassfen turns at both speeds',()=>{
 const actions=new Set(['strike','arrow','charge','parry','dodge','lightning','beacon']);
 const seen=new Set();
 let s=start(),heads=headings();
 for(const token of routes.glassfen.solo.split(' ')){
  const out=issue(s,...token.split('.'));
  for(const e of out.events){
   if(actions.has(e.kind)){
    seen.add(e.kind);
    for(const fast of [false,true])for(const [w,h,zoom,turn] of [[390,844,1,0],[844,390,1,Math.PI],[1280,800,2.6,.63]]){
     const cam=resetView(w,h);
     cam.zoom=zoom;cam.yaw+=turn;cam.pan=[.15,-.04,.055];
     const bars={top:72,bottom:118};
     const view=at=>tactical(cam,w,h,bars,at);
     const wide=view(s.at),next=view(e.frame.at);
     const seconds=battleSeconds(e,timeFor(e),{fast}),steps=Math.ceil(seconds*60);
     const sample=(t,power=1)=>cinematic(wide,s,e,samplePose(s,e,t,heads),t,w/h,power);
     const contact=sample(.46);
     assert.equal(sample(0),wide);
     let previous=wide,lastRate=0;
     for(let n=1;n<=steps;n++){
      const t=n/steps,v=sample(t),speed=fast?2:1;
      const rate=Math.log(v.span/previous.span);
      assert.ok(Math.abs(rate)<.071*speed,e.kind+' zoom stepped at '+t);
      assert.ok(Math.abs(rate-lastRate)<.011*speed*speed,e.kind+' zoom jerked at '+t);
      assert.ok(Math.abs(angle(previous.yaw,v.yaw,1)-previous.yaw)<.05*speed,e.kind+' orbit stepped at '+t);
      previous=v;lastRate=rate;
     }
     assert.ok(Math.hypot(...sub(previous.look,next.look))<1e-8);
     for(const prop of ['span','pitch','yaw'])assert.equal(previous[prop],next[prop]);
     // There is no dependence on the last sampled frame or a capture clock.
     assert.deepEqual(sample(.46),contact);
     for(const t of [0,.21,.46,.71,1])assert.deepEqual(sample(t,0),arrival(wide,s,e,t));
    }
   }
   heads=direction(e,heads);s=e.frame;
  }
  s=out.state;
 }
 assert.deepEqual(seen,actions);
});

test('The next command starts at the exact outgoing view, including a changed tray and a distant ally',()=>{
 const cam={...resetView(390,844),zoom:3.55,pan:[.15,.02,-.23]};
 const view=(at,bottom=196)=>tactical(cam,390,844,{top:108,bottom},at);
 const outgoing=view('B6'),adjacent=view('B5'),distant=view('I6',220);
 const saved=structuredClone([cam,outgoing,distant]);
 assert.equal(tacticalHandoff(outgoing,view('B6')),null);
 const step=tacticalHandoff(outgoing,adjacent);
 const across=tacticalHandoff(outgoing,distant);
 assert.ok(across.duration>step.duration);
 assert.equal(across.at(0),outgoing);
 assert.equal(across.at(1),distant);
 const gap=v=>Math.hypot(...sub(v.look,outgoing.look));
 assert.ok(gap(across.at(.05))<.005*gap(distant));
 let prior=0;
 for(let n=0;n<=100;n++){
  const now=gap(across.at(n/100));
  assert.ok(now>=prior&&now<=gap(distant));
  prior=now;
 }
 assert.deepEqual([cam,outgoing,distant],saved);
 const tray=tacticalHandoff(outgoing,view('B6',240));
 assert.ok(tray&&tray.duration<across.duration);
});
