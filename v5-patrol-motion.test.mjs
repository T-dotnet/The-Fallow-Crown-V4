import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {fitBeast} from './dist/v4/diorama/realm/beast-motion.mjs';
import {detail} from './dist/v4/diorama/figures.mjs';
import {smooth} from './dist/shrine/forge.mjs';

const herd=['Thornback','Briar Hound','Granary Ram','Mill Ox'];
const make=(name,id='thorn')=>{
 const actor=enemy({actors:new Group(),paint:new MeshBasicMaterial()},id);
 if(name)fitBeast(actor,name);
 return actor;
};
const at=o=>o.getWorldPosition(new Vector3());
const feet=a=>a.legs.map(l=>at(l.foot));
const frame=a=>[a.rig,a.body,a.neck,a.jaw,a.tail,...a.legs.flatMap(l=>[l.thigh,l.shank,l.foot])]
 .flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
function same(p,q){
 assert.ok(p.distanceTo(q)<1e-6,p.toArray()+' vs '+q.toArray());
}
function order(a,t,extra={},time=2.15){
 a.tick(time,false,{action:'attack',kind:'slam',distance:1,progress:t,...extra});
 return feet(a);
}

test('V5 equips only the battlefield beast, once, and holds a stable reduced-motion stance',()=>{
 const a=make(),regular=a.tick,cast={thorn:a},state={units:[{id:'thorn',side:'enemy',name:'Thornback'}]};
 detail(cast,state);
 const fitted=a.tick;
 assert.notEqual(regular,fitted);
 detail(cast,state);
 assert.equal(a.tick,fitted);
 a.tick(0,true);
 const standing=frame(a);
 a.tick(32,true);
 assert.deepEqual(frame(a),standing);
 assert.ok(Math.abs(feet(a)[0].z-feet(a)[2].z)>.1);
 const b=make();
 assert.notEqual(b.tick,fitted);
 b.tick(0,true);
 assert.ok(Math.abs(feet(b)[0].z-feet(b)[2].z)<1e-6);
});

test('Distinct silhouettes keep both hind feet planted, lift the forefeet, and meet the original blow',()=>{
 const old=make(),stances=new Set();
 for(const name of herd){
  const a=make(name);
  a.tick(2.15);
  const start=feet(a);
  stances.add(start.map(p=>p.toArray().map(v=>v.toFixed(3)).join(',')).join('/'));
  for(const height of [-.76,0,.76]){
   for(let i=0;i<=100;i++){
    const t=i/100,marks=order(a,t,{height},2.15+t);
    for(const j of [1,3])same(marks[j],start[j]);
    if(i===25)for(const j of [0,2])assert.ok(marks[j].y>.18,name);
    if(i===46){
     order(old,t,{height},2.15+t);
     same(new Vector3(...a.contact()),new Vector3(...old.contact()));
     for(const j of [0,2])assert.ok(Math.abs(marks[j].y-.074)<1e-6);
    }
   }
   feet(a).forEach((p,j)=>same(p,start[j]));
  }
 }
 assert.equal(stances.size,herd.length);
});

test('Each diagonal pair supports the body over straight ground without skating',()=>{
 for(const name of herd){
  const a=make(name),points=[[0,0,0],[0,0,1],[0,0,2],[0,0,3]];
  let previous=[],lifted=new Set();
  for(let i=0;i<=300;i++){
   const travel=i/100,t=travel/3;
   a.root.position.z=travel;
   const f=order(a,t,{action:'move',travel,steps:3,footing:{points,facing:0}},t);
   const down=p=>Math.abs(p.y-.074)<1e-6;
   assert.ok(down(f[0])&&down(f[3])||down(f[1])&&down(f[2]),name+' '+i);
   for(const [j,p] of f.entries()){
    if(p.y>.155)lifted.add(j);
    if(previous[j]&&down(previous[j])&&down(p))same(p,previous[j]);
   }
   previous=f;
  }
  assert.equal(lifted.size,4);
 }
});

test('The shoulders and haunches stay inside the coat on both sides of a high step',()=>{
 for(const name of herd){
  const a=make(name);
  for(const dy of [-.76,.76]){
   const points=[[0,0,0],[0,0,1],[0,0,2],[0,dy,3]];
   for(let i=0;i<=240;i++){
    const t=i/240,travel=t*3;
    a.root.position.set(0,dy*(dy>0?smooth(2,2.58,travel):smooth(2.42,3,travel)),travel);
    const marks=order(a,t,{action:'move',travel,footing:{points}},t);
    for(const [k,{thigh,front}] of a.legs.entries()){
     assert.ok(Number.isFinite(marks[k].y));
     assert.ok(Math.abs(thigh.position.y)<.13,name);
     assert.ok(Math.abs(thigh.position.z)<.304&&thigh.position.z*(front?1:-1)>.14,name);
    }
   }
  }
 }
});

test('A turn and a drop are safe to seek after impact, defeat and a jump back to idle',()=>{
 const a=make('Thornback'),points=[[0,0,0],[0,0,1],[1,-.76,1]];
 function turn(){
  a.root.position.set(.05,0,.95);
  a.root.rotation.y=.785;
  order(a,.5,{action:'move',travel:1,steps:2,footing:{points,facing:0,bank:.8}});
  return frame(a);
 }
 const mid=turn();
 assert.ok(mid.every(Number.isFinite));
 order(a,.46);
 order(a,.14,{action:'hurt',damage:6,hitAngle:1.5});
 order(a,1,{action:'death',dead:true});
 a.tick(7,true);
 assert.deepEqual(turn(),mid);
});
