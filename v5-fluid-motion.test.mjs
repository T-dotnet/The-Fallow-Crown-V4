import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Quaternion,Vector2} from './dist/shrine/vendor/three.module.min.js';
import {cadence} from './dist/shrine/frame-cadence.mjs';
import {timing,impact,secondary} from './dist/v4/diorama/motion.mjs';
import {fitStance} from './dist/v4/scene/stance.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {perform} from './dist/v2/performance.mjs';
import {sample,readOptions,stepClock,poseLink,seconds} from './dist/v2/show/rehearsal.mjs';
import {vitality} from './dist/v2/effects-motion.mjs';
import {settle} from './dist/v2/terrain-motion.mjs';
import {createDirector} from './dist/v5/film/acting.mjs';

test('posing stays on the requested frame grid despite refresh jitter and a pause',()=>{
 for(const hz of [30,60,90,120,144])for(const rate of [20,30,60]){
  const due=cadence();
  let frames=0;
  for(let i=0;i<3*hz;i++)if(due(1000*i/hz+.2*(i%2),false,rate))frames++;
  assert.ok(Math.abs(frames-3*Math.min(hz,rate))<=1,hz+' / '+rate+' got '+frames);
  assert.ok(due(12000,false,rate));
  assert.ok(!due(12002,false,rate));
  assert.ok(due(12003,true,rate));
  assert.ok(due(12004,false,rate===60?30:60));
 }
});

test('blows keep their impact frame and carry velocity across the join',()=>{
 assert.equal(timing(impact),impact);
 const h=.00001;
 for(const t of [0,impact,1]){
  if(t>0)assert.ok(Math.abs((timing(t)-timing(t-h))/h-1)<1e-5);
  if(t<1)assert.ok(Math.abs((timing(t+h)-timing(t))/h-1)<1e-5);
 }
});

test('breath eases out and back, and cloth resets after a long pause',()=>{
 const unit={root:new Group(),torso:new Group(),neck:new Group(),cape:new Group()};
 const flow=secondary({mara:unit}),state={units:[{id:'mara',hp:30}]};
 function at(progress,time=2){
  flow.restore();
  flow.tick(time,false,state,progress==null?null:{event:{actor:'mara'},progress});
  return unit.neck.quaternion.clone();
 }
 const idle=at(null);
 assert.ok(idle.angleTo(at(0))<1e-6);
 assert.ok(idle.angleTo(at(1))<1e-6);
 assert.ok(at(.46).angleTo(new Quaternion())<1e-6);
 assert.ok(idle.angleTo(at(.06))>1e-4);
 unit.root.position.x=2;
 at(null,2.1);at(null,600);
 const after=unit.cape.quaternion.clone();
 flow.restore();secondary({mara:unit}).tick(600,false,state,null);
 assert.ok(after.angleTo(unit.cape.quaternion)<1e-6);
});

test('turn readiness passes between heroes without altering game or queue state',()=>{
 const units=['mara','ivo'].map(id=>({id,hp:30,max:30,face:0,side:'hero'}));
 const s={active:'mara',units,bells:[],broken:[]},events=[{kind:'wait',hits:[],tiles:[]}];
 const [last]=settle(s,events,{...s,active:'ivo'});
 assert.equal(s.active,'mara');assert.equal(events[0].nextReady,undefined);
 const ready=t=>units.map(u=>vitality(s,u,last,t).ready);
 assert.deepEqual(ready(0),[1,0]);
 assert.deepEqual(ready(1),[0,1]);
 assert.ok(ready(.82).every(w=>Math.abs(w-.5)<1e-6));
});

test('the watch and scout hooks clear the shoulder on level ground and stairs',()=>{
 for(const id of ['marshal','scout']){
  const a=recruit(id,{actors:new Group()});fitStance(a);
  const event={actor:a.id,kind:'spear',order:'hook'};
  const {elbow,shoulder,hand}=a.arms[1];
  for(const distance of [1,2])for(const height of [-.76,0,.76]){
   const pose=t=>{
    animate(a,1.72*t,event,t,{perform,height,distance});
    return elbow.getWorldQuaternion(new Quaternion());
   };
   let last=pose(.2);
   for(let i=81;i<=165;i++){
    const current=pose(i/400);
    assert.ok(current.angleTo(last)<.32,id+' elbow flipped at '+i);
    const wrist=hand.getWorldPosition(new Vector3());
    assert.ok(wrist.distanceTo(shoulder.getWorldPosition(new Vector3()))>.15,id+' wrist folded into shoulder');
    last=current;
   }
   const first=pose(.31);pose(.8);
   assert.ok(first.angleTo(pose(.31))<1e-6);
  }
 }
});

test('a wardrobe demonstration returns to the same breathing pose without a wrist flip',()=>{
 const a=soldier('mara',{});fitStance(a);
 const u={sea:{value:.032},wake:{value:new Vector2()}};
 for(const job of ['warden','ranger','duelist','storm','founder']){
  a.fitting={job,weapon:'hornblade',shield:'fenhide'};
  function pose(action,t){
   sample(a,'mara',action,t,u,undefined,3.8);
   return [a.sword,a.torso,a.neck,...a.legs.map(l=>l.foot)].map(o=>o.getWorldQuaternion(new Quaternion()));
  }
  const rest=pose('idle',0);
  for(const action of ['strike','art']){
   for(const t of [0,1])pose(action,t).forEach((q,i)=>assert.ok(q.angleTo(rest[i])<1e-6,job+' '+action+' '+t));
   let last=pose(action,.8)[0];
   for(let i=161;i<=200;i++){
    const q=pose(action,i/200)[0];
    assert.ok(q.angleTo(last)<.4,job+' wrist at '+i);
    last=q;
   }
  }
 }
});

test('a listener keeps their gaze at a line change before turning to answer',()=>{
 const root=new Group(),torso=new Group(),neck=new Group();
 root.add(torso);torso.add(neck);neck.position.y=1.1;
 const actor={root,torso,neck,arms:[]};
 const shots=['Mara','Sera'].map((speaker,index)=>({speaker,index,duration:3,line:''}));
 const director=createDirector({cast:[{name:'Sera',actor}],anchors:{Mara:[1,1.2,1]},shots});
 director.apply(shots[0],1,3);
 const old=neck.quaternion.clone();
 director.apply(shots[1],0,3);
 assert.ok(neck.quaternion.angleTo(old)<1e-6);
});

test('repeating a rehearsal carries the breath clock into replay and shared poses',()=>{
 const state=readOptions('?hero=marshal&action=art&art=hook');
 const duration=seconds(state.hero,state.action,state.artID);
 stepClock(state,duration+.28);
 assert.equal(state.t,0);
 assert.equal(state.phase,duration);
 const link=new URL(poseLink('https://example.test/game/show.html',state));
 assert.equal(readOptions(link.search).phase,state.phase);
});
