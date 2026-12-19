import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {CLOTH,ENEMY,ENAMEL,GLOW,METAL,STEEL,LEATHER,WOOD} from './dist/shrine/forge.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {perform} from './dist/v2/performance.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {actors} from './dist/varda/scene-cast.mjs';
import {board,rules} from './dist/v2/edition.mjs';

const stage=()=>({actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})});
const casts={
 torch:[['strike','lantern'],['ember','lantern'],['dressing','rally']],
 marshal:[['strike','strike'],['bash','bash'],['hook','spear']]
};
function sample(a,e,t,time=2.173,reduce=false){
 animate(a,time,e,t,{perform,reduce});
 a.civicTick?.({id:a.recruit,hp:21},e&&{...e,actor:a.recruit,kind:e.order},t,time,reduce);
 a.root.updateMatrixWorld(true);
 const pose=[];
 a.root.traverse(o=>pose.push(...o.matrixWorld.elements));
 assert.ok(pose.every(Number.isFinite));
 return pose;
}

// Count only surfaces nearest the camera, so a new finish hidden inside
// the shoulder or behind the painted face cannot satisfy the close-up.
function visible(a){
 const rays=new Raycaster(),eye=new Vector3(.333,.114,1).normalize();
 const across=new Vector3(eye.z,0,-eye.x).normalize(),up=new Vector3().crossVectors(eye,across);
 const counts=new Map();
 for(let j=0;j<37;j++)for(let i=0;i<30;i++){
  const origin=new Vector3(0,.8,0).addScaledVector(eye,2)
   .addScaledVector(across,(i-14.5)*.04).addScaledVector(up,(j-18)*.044);
  rays.set(origin,eye.clone().negate());
  const hit=rays.intersectObject(a.root,true)[0];
  if(hit){
   const tag=hit.object.geometry.attributes.surface.getX(hit.face.a);
   counts.set(tag,(counts.get(tag)||0)+1);
  }
 }
 return counts;
}
for(const [id,actions] of Object.entries(casts)){
 test(id+' · visible portrait, occupational materials and no extra draws',()=>{
  const a=recruit(id,stage());sample(a,null,1);
  let draws=0,triangles=0;
  a.root.traverse(o=>{
   if(!o.isMesh)return;
   draws++;triangles+=o.geometry.attributes.position.count/3;
   for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  });
  assert.ok(draws<=(id==='torch'?17:18)&&triangles<32000);
  for(const {foot} of a.legs)assert.ok(!foot.children[0].geometry.attributes.surface.array.includes(WOOD));
  const palette=visible(a);
  for(const tag of [CLOTH,LEATHER,METAL,ENEMY,id==='torch'?GLOW:STEEL,ENAMEL])
   assert.ok((palette.get(tag)||0)>1,'occluded material '+tag+' · '+JSON.stringify([...palette]));
 });
 test(id+' · signature gestures, weapon contact, replay, falls and still poses',()=>{
  const a=recruit(id,stage()),bearing=a.vardaBearing;
  const box=new Box3(),tip=()=>new Vector3(0,a.sword.userData.tipY,0).applyMatrix4(a.sword.matrixWorld);
  assert.equal(typeof bearing,'function');
  const motions=[];
  for(const [order,kind] of [...actions,['guard','guard'],['parry','parry'],['dodge','dodge'],['defeat','defeat']]){
   const e={kind,actor:a.id,order,hits:[],guard:'parry'};
   motions.push(sample(a,e,.42));
   sample(a,e,.46);
   const contact=tip();
   a.vardaBearing=null;sample(a,e,.46);a.vardaBearing=bearing;
   assert.ok(contact.distanceTo(tip())<1e-6,order+' moved the contact');
   const before=sample(a,e,.184);
   for(const t of [.39,.58,.71,.89,1]){
    sample(a,e,t);
    for(const mesh of [a.neck,a.sword,a.guard].filter(Boolean))
     assert.ok(box.setFromObject(mesh,true).min.y>-.01,order+' below ground');
   }
   assert.deepEqual(sample(a,e,.184),before);
  }
  assert.equal(new Set(motions.map(p=>p.join(','))).size,motions.length);
  sample(a,{actor:a.id,kind:'lantern',order:'ember'},.39);
  const still=sample(a,null,1,3,true),fixed=a.sword.geometry.attributes.position.array.slice();
  assert.deepEqual(sample(a,null,1,23,true),still);
  assert.deepEqual(a.sword.geometry.attributes.position.array,fixed);
 });
}

test('Lida receives her flare cue when the live Ember event has no order',()=>{
 const art={...stage(),u:{sea:{value:0}}},torch=recruit('torch',art);
 const state=rules.start(),[u,target]=state.units;
 state.units=[{...u,id:'torch'}];
 const e=Object.freeze({actor:'torch',kind:'ember',from:u.at,to:target.at,hits:[],tiles:[target.at]});
 let cue;
 torch.vardaBearing=(_p,local)=>{cue=local;};
 actors(board,{torch},state,e,.39,2,false,art);
 assert.equal(cue.kind,'lantern');
 assert.equal(cue.order,'ember');
 assert.equal(cue.actor,torch.id);
});

test('The civic accents stay on the new recruits. The wick returns to its rest shape',()=>{
 const a=recruit('torch',stage()),u={id:'torch',hp:8},p=a.sword.geometry.attributes.position.array;
 const cold=p.slice(),e={actor:'torch',kind:'ember',hits:[]};
 a.civicTick(u,e,.39,1.2,false);
 const hot=p.slice();assert.notDeepEqual(hot,cold);
 a.civicTick(u,e,.51,5.2,false);a.civicTick(u,e,.39,1.2,false);
 assert.deepEqual(p,hot);
 a.civicTick(u,e,1,4,true);assert.deepEqual(p,cold);
 for(const id of ['guard','healer'])assert.equal(recruit(id,stage()).vardaBearing,undefined);
});
