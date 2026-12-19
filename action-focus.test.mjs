import test from 'node:test';
import assert from 'node:assert/strict';
import {makeActionFocus,actionSubjects} from './dist/shrine/action-focus.mjs';
import {screenPoint} from './dist/v2/framing.mjs';

const home={look:[.5,1,-.4],yaw:-.37,pitch:.59,span:15.5};
const map={A:[-2,.3,1],B:[-1,.4,1],C:[-1,.45,0],D:[0,.9,0],E:[5,1.8,-3],F:[4,.6,1]};
const point=id=>map[id],units=[{id:'mara',at:'A',hp:35},{id:'mire',at:'B',hp:24}];
const bash={kind:'bash',actor:'mara',from:'A',to:'B',hits:[{id:'mire',at:'B'}]};
const journey={kind:'move',actor:'mara',path:['A','B','C','D'],from:'A',to:'D'};
for(const [width,height] of [[390,844],[844,390],[320,568],[568,320]]){
 const phone={width,height,point,units};
 test(width+' · confirmed actions cut to a close, fixed shot, then restore the chosen view',()=>{
  const f=makeActionFocus();
  assert.equal(f.follow(home,{...phone,time:0}),home);
  const shot=f.follow(home,{...phone,event:bash,time:.1});
  assert.ok(home.span/shot.span>(width<height?3:1.4));
  for(const y of [0,.81,1.7])for(const [x,base,z] of [map.A,map.B]){
   const [u,v]=screenPoint([x,base+y,z],shot,width,height);
   assert.ok(u>0&&u<width&&v>0&&v<height-68);
  }
  for(const t of [.07,.25,.46,.83,.987])assert.equal(f.follow(home,{...phone,time:t+1,t,event:bash}),shot);
  assert.equal(f.follow(home,{...phone,time:2}),home);
  assert.equal(f.live,false);
 });
 test(width+' · full route, connected hits and quiet Auto beats hold still',()=>{
  const f=makeActionFocus();
  const frame=(event,time=1)=>f.follow(home,{...phone,event,auto:true,time});
  const walk=frame(journey);
  for(const id of journey.path){
   const [u,v]=screenPoint(point(id),walk,width,height);
   assert.ok(u>=12&&u<=width-12&&v>=32&&v<=height-82);
  }
  assert.equal(frame(),walk);
  const hit=frame(bash);
  assert.equal(frame({kind:'interrupt'}),hit);
  assert.equal(frame({...bash,kind:'strike'}),hit);
  assert.equal(frame({kind:'tide',hits:[]}),hit);
  const fire=frame({kind:'weather',from:'E',to:'E',hits:['torch'],damage:[{id:'torch',at:'F'}]});
  assert.notEqual(fire,hit);
  const [x,y]=screenPoint(point('F'),fire,width,height);
  assert.ok(x>0&&x<width&&y>0&&y<height);
  assert.equal(frame({kind:'win'}),home);
  assert.equal(frame(),home);
 });
}
test('camera gestures override Auto and a fresh viewport discards the held shot',()=>{
 const f=makeActionFocus(),sample=time=>f.follow(home,{point,width:390,height:844,time,event:bash,units,auto:true});
 assert.notEqual(sample(2),home);
 f.interrupt(2.01);
 assert.equal(sample(3),home);
 assert.notEqual(sample(5),home);
 f.reset();
 assert.equal(f.live,false);
});
test('reactions frame the assailant’s moving joint, defender and marked sweep',()=>{
 const cast=actionSubjects({kind:'counter',attack:'slam',origin:'F',to:'F',from:'A',actor:'mara',mark:'D',
  part:'hammer',attacker:'hammer',tiles:['A','D','F'],hits:['mara','hammer']},
  {units,point,anchor:id=>id==='hammer'?[0,5,-1]:null});
 assert.ok(cast.some(a=>a.feet[1]>4));
 assert.ok(cast.some(a=>a.at==='A'));
 assert.ok(cast.some(a=>a.feet[0]>4));
});
