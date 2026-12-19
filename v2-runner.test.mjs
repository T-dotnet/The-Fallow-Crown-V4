import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {company} from './dist/v2/company.mjs';
import {cadence} from './dist/shrine/cadence.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';

const previous=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {board,rules,iconEdition}=await import('./dist/v2/edition.mjs');
const {walkPose,walkTravel,moveSeconds}=await import('./dist/v2/effects-steps.mjs');
const {pose}=await import('./dist/v2/effects-motion.mjs');
if(previous===undefined)delete globalThis.document;
else globalThis.document=previous;

const art={actors:new T.Group(),paint:new T.MeshBasicMaterial(),
 u:{sea:{value:.032},wake:{value:new T.Vector2()}}};
const crew=company(art);
const start=rules.start({...createProfile(),party:['archer','mage']});
function run(s,to){
 const q=rules.apply(s,'move',to);
 assert.ok(q.ok,q.reason);
 const e=q.events.find(k=>k.kind==='move'),u=s.units.find(v=>v.id===e.actor);
 return {u,s:{...s,units:[u]},e,a:crew[u.id]};
}
const next=s=>rules.apply(s,'end').state;
const reversal=run(start,'A6'),dash=run(start,'G6'),stairs=run(next(next(start)),'C3');
const sample=({u,s,e,a},t)=>walkPose(s,e,t,art.u.sea.value,u.face,false,a);
const world=node=>node.getWorldPosition(new T.Vector3());

test('V2 company · actual V3 orders retain the shared footfall schedule and rest on the correct tile',()=>{
 assert.ok(iconEdition);
 assert.ok(stairs.e.path.some((key,i,path)=>i&&Math.abs(board.point(key)[1]-board.point(path[i-1])[1])>.5));
 for(const c of [reversal,dash,stairs]){
  const {e,u,s}=c;
  const {footing}=sample(c,.4),base=cadence(e.path.map(board.point));
  assert.equal(typeof footing.runner,'function');
  assert.equal(footing.plan.seconds,base.seconds);
  assert.deepEqual(footing.plan.marks.map(m=>m.time),base.marks.map(m=>m.time));
  for(const m of footing.plan.marks)assert.ok(Math.abs(walkTravel(e,m.time/base.seconds)-m.on)<1e-7);
  for(const t of [0,1]){
   const stop=walkPose(s,e,t,.032,u.face,true);
   assert.equal(stop.footing,undefined);
   assert.deepEqual(sample(c,t).p,stop.p);
   assert.ok(Math.cos(sample(c,t).yaw-stop.yaw)>.999999);
  }
 }
});

test('V2 company · planted bearings, braking and head travel survive sharp turns at 30 and 60 Hz',()=>{
 for(const c of [reversal,dash,stairs]){
  const {s,e,a}=c,seconds=moveSeconds(e);
  const before=structuredClone(s);
  for(const hz of [30,60]){
   let last,prev;
   const count=Math.ceil(seconds*hz);
   for(let i=0;i<=count;i++){
    const t=i/count,p=sample(c,t);
    pose(crew,s,e,t,2.15+t*seconds,false,art.u);
    const head=world(a.neck);
    assert.equal(p.travel,walkTravel(e,t));
    if(last){
     const angle=p.yaw-last.yaw;
     assert.ok(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))*hz<16.6);
     assert.ok(p.travel>=last.travel);
     if(i<=1||i===count)assert.ok((p.travel-last.travel)*hz<.38);
     if(prev&&hz===60)assert.ok(head.clone().add(prev.head).addScaledVector(last.head,-2).length()<.055);
    }
    prev=last;last={...p,head};
   }
  }
  assert.deepEqual(s,before);
 }
});

test('V2 company · frame seeking reproduces the bearing, hands, joint poles and cape without accumulated motion',()=>{
 const {s,e,a}=dash;
 function frame(t){
  pose(crew,s,e,t,3.7,false,art.u);
  a.root.updateMatrixWorld(true);
  return [a.rig,a.torso,a.neck,a.guard,a.sword,...a.legs.map(l=>l.foot)]
   .flatMap(p=>p.matrixWorld.toArray()).concat(...a.cape.geometry.attributes.position.array.slice(-72));
 }
 const moving=frame(.39),braking=frame(.893);
 assert.notDeepEqual(moving.slice(-72),braking.slice(-72));
 frame(1);frame(0);
 assert.deepEqual(frame(.39),moving);
 assert.deepEqual(frame(.893),braking);
});

test('V2 company · the first and last frames coincide with the standing rig, including gear and fabric',()=>{
 for(const {s,e,a,u} of [dash,reversal,stairs]){
  function snapshot(){
   a.root.updateMatrixWorld(true);
   const joints=[a.rig,a.torso,a.neck,a.sword,a.guard,...a.arms.map(arm=>arm.hand),...a.legs.map(leg=>leg.foot)];
   return joints.filter(Boolean).flatMap(node=>node.matrixWorld.toArray()).concat(...(a.cape?.geometry.attributes.position.array.slice(-72)||[]));
  }
  for(const t of [0,1]){
   pose(crew,s,e,t,2.15,false,art.u);
   const end=snapshot();
   const rest=t?{...s,units:[{...u,at:e.to,face:board.aim(e.path.at(-2),e.to)}]}:s;
   pose(crew,rest,null,0,2.15,false,art.u);
   assert.ok(snapshot().every((v,i)=>Math.abs(v-end[i])<1e-7),e.actor+' snapped out of stance');
  }
 }
});
