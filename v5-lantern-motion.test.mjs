import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';

// Resolve the two root imports exactly as the V5 package does.
const hook=registerHooks({resolve(spec,context,next){
 if(spec==='/lantern/foes.mjs'||spec==='/shrine/motion.mjs')return next(new URL('./dist'+spec,import.meta.url).href,context);
 return next(spec,context);
}});
const {makeFoes,poseFoe}=await import('./dist/v4/diorama/lantern/foes.mjs');
hook.deregister();
const art=()=>({actors:new Group(),paint:new MeshBasicMaterial()});
const actor=async (type,board={})=>(await makeFoes(art(),{dungeon:{foes:[{key:'thorn',body:type}]},...board},{units:[{id:'thorn',side:'enemy'}]})).thorn;
const pos=o=>o.getWorldPosition(new Vector3());
const limbs=a=>a.base.children.filter(o=>['Shoulder','Haunch','Cannon','Leg','Wax cannon'].includes(o.name));
const paws=a=>a.base.children.filter(o=>['Frost paw','Cloven shoe','Wax paw'].includes(o.name));
const frame=a=>{a.root.updateMatrixWorld(true);const f=[];a.root.traverse(o=>f.push(...o.matrixWorld.elements));return f};
const layout={candleHound:{},wolf:{id:'rimeway',dungeon:null},bull:{id:'quarry',dungeon:null}};

const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
for(const [type,board] of Object.entries(layout)){
 test(type+' plants the diagonal pair on the road and returns to the same stance',async()=>{
  const a=await actor(type,board),feet=paws(a);
  assert.equal(feet.length,4);
  const pose=(t,state={})=>poseFoe(a,t,state);
  const step={footing:{facing:0,points:[[0,0,0],[0,0,1],[0,0,2],[0,0,3]]}};
  const standing=frame(pose(1.23)),rest=feet.map(pos);
  const walk=(d,move=1)=>{
   a.root.position.z=step.travel=d;pose(1.23,{step,move});
   return feet.map(pos);
  };
  assert.deepEqual(walk(0,0),rest);
  const earlier=walk(.315),later=walk(.372);
  const planted=later.filter((p,i)=>p.distanceTo(earlier[i])<1e-6);
  assert.equal(planted.length,2);
  assert.ok(planted[0].x*planted[1].x<0);
  assert.ok(Math.abs(planted[0].z-planted[1].z)>.45);
  for(const p of planted)close(p.y,0);
  assert.equal(later.filter(p=>p.y>.061).length,2);
  walk(3,0).forEach((p,i)=>close(p.distanceTo(rest[i].clone().setZ(rest[i].z+3)),0));
  a.root.position.z=0;
  for(let i=0;i<=50;i++){
   const t=i/50;
   for(const state of [{attack:t},{hit:1-t,fall:t},{guard:t}]){
    assert.ok(frame(pose(t,state)).every(Number.isFinite));
    for(const leg of limbs(a))close(leg.scale.y,1);
    for(const foot of feet)assert.ok(pos(foot).y>-.001);
   }
  }
  assert.deepEqual(frame(pose(1.23)),standing);
  assert.deepEqual(frame(pose(0,{reduce:true})),frame(pose(12,{reduce:true,step,move:1})));
 });

 test(type+' keeps the authored strike, with bent legs and a separate recovery',async()=>{
  const a=await actor(type,board),reference=await actor(type,board);
  reference.stride=null;
  const at=(t,subject=a)=>poseFoe(subject,.8,{attack:t}).contact();
  const before=at(.16),aim=at(.46);
  assert.ok(Math.max(...paws(a).map(o=>pos(o).y))>.17);
  const after=at(.763);
  close(Math.max(...paws(a).map(o=>pos(o).y)),.07);
  assert.deepEqual(at(.46,reference),aim);
  assert.notDeepEqual(at(.16,reference),before);
  assert.notDeepEqual(at(.763,reference),after);
  assert.deepEqual(at(.46),aim);
 });
}

test('A votive hound clears the low stair and all the brass travels on the joints',async()=>{
 const a=await actor('candleHound',{point:i=>[0,.76*i,i],stairs:[[0,1]]});
 poseFoe(a,0);
 const feet=paws(a).map(pos);
 assert.equal(feet.filter(p=>p.y>.14).length,1);
 assert.equal(feet.filter(p=>Math.abs(p.y)<1e-6).length,3);
 assert.equal(a.base.getObjectByName('Head finery'),undefined);
 assert.equal(a.base.getObjectByName('Leg finery'),undefined);
 assert.equal(a.base.children.filter(o=>o.name==='Wax cannon').length,4);
 a.root.position.set(0,.76,1);
 poseFoe(a,0);
 for(const foot of paws(a))close(pos(foot).y,.76);
});

for(const [type,name,length,count,beats] of [
 ['anvilBeetle','Forged claw',.546,6,13],
 ['drownedBell','Bronze talon',.649,6,11],
 ['winterRook','Pier',.31,4,15]
]){
 test(type+' keeps its cast joints rigid and plants alternating sets of feet',async()=>{
  const a=await actor(type),b=await actor(type);
  b.stride=null;
  const feet=a.base.children.filter(o=>o.name===name);
  const joints=a.base.children.filter(o=>o.name==='Leg'||o.name==='Crab leg');
  assert.equal(feet.length,count);
  assert.equal(joints.length,count===6?6:0);
  const marks=()=>feet.map(o=>o.localToWorld(new Vector3(0,-length,0)));
  const step={footing:{facing:0,points:[[0,0,0],[0,0,1],[0,0,2],[0,0,3]]}};
  const sample=()=>frame(poseFoe(a,1.23)),rest=sample();
  const walk=phase=>{
   a.root.position.z=step.travel=phase*3/beats;
   poseFoe(a,.84+phase,{step,move:1});
   return marks();
  };
  for(const beat of [1,2,beats-1]){
   const earlier=walk(beat-.12),later=walk(beat+.12);
   const planted=later.filter((v,i)=>v.distanceTo(earlier[i])<1e-6);
   assert.equal(planted.length,count/2);
   assert.ok(planted.some(v=>v.x<0)&&planted.some(v=>v.x>0));
   for(const p of planted)close(p.y,.003);
   assert.equal(later.filter(p=>p.y>.067).length,count/2);
  }
  a.root.position.z=0;
  assert.deepEqual(poseFoe(a,1,{attack:.46}).contact(),poseFoe(b,1,{attack:.46}).contact());
  for(let i=0;i<=96;i++){
   const t=i/96;
   for(const state of [{attack:t},{hit:1-t,fall:t},{guard:t}]){
    assert.ok(frame(poseFoe(a,t,state)).every(Number.isFinite));
    for(const o of [...joints,...feet])close(o.scale.y,1);
    for(const p of marks())assert.ok(p.y>=-.001);
   }
  }
  assert.deepEqual(sample(),rest);
  assert.deepEqual(frame(poseFoe(a,0,{reduce:true})),frame(poseFoe(a,12,{reduce:true,step,move:1})));
 });
}

test('V5 moving skins follow a planted diagonal pair as the torso leans',async t=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'document');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{dataset:{cinema:'v5'}}}});
 t.after(()=>original?Object.defineProperty(globalThis,'document',original):delete globalThis.document);
 for(const [type,board] of Object.entries(layout)){
  const a=await actor(type,board),feet=paws(a);
  assert.equal(a.planted,true,type);
  assert.equal(feet.length,4);
  assert.equal(a.stride,undefined);
  const step={footing:{facing:0,points:[[0,0,0],[0,0,1],[0,0,2],[0,0,3]]}};
  const walk=(travel,time)=>{
   a.root.position.z=step.travel=travel;
   poseFoe(a,time,{step,move:1});
   return feet.map(pos);
  };
  const start=walk(.315,1.25),end=walk(.372,1.308);
  const resting=end.filter((p,i)=>p.distanceTo(start[i])<1e-6);
  assert.equal(resting.length,2,type);
  assert.ok(resting[0].x*resting[1].x<0);
  assert.ok(Math.abs(resting[0].z-resting[1].z)>.45);
  for(const p of resting)close(p.y,0);
  const air=end.filter(p=>p.y>.035);
  assert.equal(air.length,2,type);
  assert.deepEqual(walk(.315,1.25),start);
  poseFoe(a,2,{reduce:true,step,move:1});
  assert.equal(a.body_.pawRoute,undefined);
 }
 const wax=await actor('candleHound',{point:i=>[0,.76*i,i],stairs:[[0,1]]});
 // The fourth crypt floor starts a hound with its back to the low stair.
 wax.root.rotation.y=Math.PI;
 poseFoe(wax,0,{reduce:true});
 const onSteps=paws(wax).map(pos);
 assert.ok(onSteps.some(p=>p.y>.14));
 for(const p of onSteps){
  if(p.z>.142)assert.ok(p.y>=.151);
  if(p.z<.103)close(p.y,0);
 }
 wax.root.position.set(0,.76,1);
 poseFoe(wax,0);
 for(const p of paws(wax).map(pos))close(p.y,.76);
 const siege=await actor('candleHound',{dungeon:{siege:true,foes:[{key:'thorn',body:'candleHound'}]}});
 assert.ok(siege.kennel&&siege.stride&&!siege.planted);
 assert.equal(siege.base.children.filter(o=>o.name==='Wax cannon').length,4);
});
