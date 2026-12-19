import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,Quaternion,Triangle,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {animate} from './dist/shrine/motion.mjs';
import {company} from './dist/v2/company.mjs';
import {perform} from './dist/v2/performance.mjs';
import {regalia} from './dist/v3/glassfen/regalia.mjs';

const art={actors:new Group()};
const {mara,ivo,sela}=regalia(art,company(art));
const {scout}=company(art,{units:[{id:'scout',side:'hero'}]});
function frame(a,kind,t,layer=true,options={}){
 const e=typeof kind==='string'?{actor:a.id,kind}:kind;
 animate(a,2.17,e,t,{perform:layer?perform:undefined,...options});
 a.root.updateMatrixWorld(true);
 const parts=[a.rig,a.torso,a.neck,...a.arms.flatMap(b=>[b.shoulder,b.elbow,b.hand]),
  ...a.legs.map(l=>l.foot),a.sword,a.guard,...a.strings||[]].filter(Boolean);
 return parts.flatMap(o=>o.matrixWorld.toArray());
}
const delta=(a,b)=>a.reduce((worst,v,i)=>Math.max(worst,Math.abs(v-b[i])),0);
function same(a,kind,t,options){
 assert.deepEqual(frame(a,kind,t,true,options),frame(a,kind,t,false,options));
}
const position=o=>o.getWorldPosition(new Vector3());
const angle=o=>o.getWorldQuaternion(new Quaternion());
const hurt={actor:'mire',kind:'spear',hits:['mara']};
const cases=[[mara,'strike'],[mara,'bash'],[mara,'parry'],[mara,'counter'],[mara,'dodge'],
 [mara,'lunge'],[mara,'ember'],[mara,'tempest'],[mara,'vesna'],[sela,'frost'],
 [sela,'lightning'],[scout,'spear'],[ivo,'arrow'],[mara,hurt]];

test('V2 leaves attack and spell contact intact on slopes and preserves the two-part lunge',()=>{
 for(const [a,kind] of cases)for(const height of [-.52,0,.52]){
  if(kind==='arrow')continue;
  same(a,kind,.46,{height});
  if(kind==='counter')same(a,kind,.61,{height});
 }
 same(mara,'lunge',.341);
 for(const edge of [0,1])for(const [a,kind] of cases)same(a,kind,edge);
});

test('V2 archery retains the live nock, bow string and exact release through the new follow-through',()=>{
 for(const t of [.29,.344999,.345,.371]){
  same(ivo,'arrow',t,{distance:4,height:.41});
  assert.equal(ivo.nocked.visible,t<.345);
  if(t<.345){
   const nock=position(ivo.nocked);
   assert.ok(nock.distanceTo(position(ivo.arms[0].hand))<1e-5);
   for(const string of ivo.strings)assert.ok(nock.distanceTo(position(string))<1e-5);
  }
 }
 assert.ok(delta(frame(ivo,'arrow',.49),frame(ivo,'arrow',.49,false))>.025);
});

test('V2 wind-up, recoil and recovery can be sought independently of playback',()=>{
 for(const [a,kind] of cases){
  const t=kind===hurt?.54:.14;
  const base=frame(a,kind,t,false),pose=frame(a,kind,t);
  if(kind==='lunge')assert.deepEqual(base,pose,'the board owns the airborne part of Lunge');
  else assert.ok(delta(base,pose)>.024,a.id+' '+kind+' wind-up');
  assert.ok(delta(frame(a,kind,.717),frame(a,kind,.717,false))>.018,a.id+' '+kind+' return');
  frame(a,'guard',.42);
  assert.deepEqual(frame(a,kind,t),pose);
 }
 same(mara,hurt,.45999);
 frame(mara,hurt,.46);
 const before=position(mara.neck);
 frame(mara,hurt,.56);
 assert.ok(before.z-position(mara.neck).z>.18);
 const scarf=()=>mara.tails[0].geometry.attributes.position.array.slice();
 frame(mara,'strike',.676);
 const silk=scarf();
 frame(mara,'strike',.676,false);
 assert.ok(delta(silk,scarf())>.025);
 frame(mara,'strike',.676);
 assert.deepEqual(scarf(),silk);
});

test('The V2 performance joins the contact solve without a wrist or neck discontinuity',()=>{
 for(const [a,kind] of cases){
  const joint=kind==='parry'||kind==='bash'?a.guard:kind===hurt?a.neck:a.sword;
  for(const t of (kind==='arrow'?[.345,.392]:[.46,.478,.621,.843])){
   frame(a,kind,t-.0001);
   const before=position(joint),q=angle(joint);
   frame(a,kind,t);
   const at=position(joint);
   frame(a,kind,t+.0001);
   const after=position(joint);
   assert.ok(before.distanceTo(after)<.004&&q.angleTo(angle(joint))<.009,a.id+' '+kind);
   assert.ok(before.lerp(after,.5).distanceTo(at)<.00002);
  }
 }
});

test('The sword hand passes outside the V3 shoulder clasp on the downhill attack',()=>{
 const arm=mara.arms[1],glove=arm.hand.children.find(o=>o.isMesh);
 const wing=arm.shoulder.children.at(-1),p=wing.geometry.attributes.position;
 const mat=new Matrix4(),tri=new Triangle(),point=new Vector3(),origin=new Vector3();
 for(const t of [.25,.27,.28,.29,.3,.32]){
  frame(mara,'strike',t,true,{height:-.7});
  mat.copy(glove.matrixWorld).invert().multiply(wing.matrixWorld);
  for(let i=0;i<p.count;i+=3){
   tri.a.fromBufferAttribute(p,i).applyMatrix4(mat);
   tri.b.fromBufferAttribute(p,i+1).applyMatrix4(mat);
   tri.c.fromBufferAttribute(p,i+2).applyMatrix4(mat);
   assert.ok(tri.closestPointToPoint(origin,point).length()>.067);
  }
 }
});

test('Locomotion, held poses and reduced motion do not acquire a second animation',()=>{
 for(const kind of ['move','jump','enemy-move','wait'])same(mara,kind,.32);
 for(const [a,kind] of cases){
  let calls=0;
  animate(a,2,{actor:a.id,kind:typeof kind==='string'?kind:'strike'},.31,
   {perform(){calls++},reduce:true});
  assert.equal(calls,0);
  frame(a,'guard',.6);
 }
});
