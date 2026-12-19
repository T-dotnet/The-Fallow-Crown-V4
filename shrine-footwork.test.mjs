import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';
import {group} from './dist/shrine/forge.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {dressWarden} from './dist/shrine/warden.mjs';
import {wardrobe} from './dist/shrine/wardrobe.mjs';
import {jobs,createProfile} from './dist/shrine/jobs.mjs';
import {start,issue} from './dist/shrine/rules.mjs';
import {headings,samplePose,axes,place} from './dist/shrine/director.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {footprints,sampleBoot} from './dist/shrine/footwork.mjs';

const pos=node=>node.getWorldPosition(new Vector3());
const tip=a=>a.sword.localToWorld(new Vector3(0,a.fen?1.305:.844,0));
function sample(a,e,t,pose,time=2.14){
 if(pose.pos)a.root.position.set(...pose.pos);
 if(pose.yaw!==undefined)a.root.rotation.y=pose.yaw;
 animate(a,time,e,t,pose);
 a.root.updateMatrixWorld(true);
}
function bootHeight(foot){
 const shoe=foot.children[0],m=shoe.matrixWorld.elements,points=shoe.geometry.attributes.position.array;
 let lo=Infinity;
 for(let i=0;i<points.length;i+=3){
  lo=Math.min(lo,m[1]*points[i]+m[5]*points[i+1]+m[9]*points[i+2]+m[13]);
 }
 return lo;
}

test('In Jobs each stance shows the belt between the hands and keeps the grip inside the palm',()=>{
 const art={actors:group(),solids:group()},units={mara:soldier('mara',art)};
 const dress=wardrobe(art,units),profile=createProfile();
 const right=new Vector3(...axes(-.394,.157).right);
 const tips=new Set();
 for(const {id} of jobs){
  const kit={...profile,job:id};
  dress(kit,true);
  const a=units.mara;
  assert.equal(a.fitting.job,id);
  for(const time of [0,2.14,6,9.8]){
   sample(a,null,1,{yaw:.11},time);
   const [left,rightArm]=a.arms;
   const grip=a.guard.getObjectByName('Shield grip');
   assert.ok(pos(grip).distanceTo(pos(left.hand))<1e-6);
   assert.ok(pos(a.sword).distanceTo(pos(rightArm.hand))<1e-6);
   assert.ok(pos(a.guard).dot(right)<-.26,id+' shield covers the belt');
   assert.ok(pos(rightArm.hand).dot(right)>.22,id+' wrist hidden');
   assert.ok(tip(a).y>.015&&tip(a).dot(right)<1.12,id+' weapon outside portrait');
   const [back,front]=a.legs.map(l=>pos(l.foot).dot(right));
   const hip=pos(a.rig).dot(right);
   assert.ok(front-back>.245&&back<hip&&hip<front);
   assert.ok(a.legs.every(l=>Math.abs(bootHeight(l.foot))<.003));
   const forearm=pos(rightArm.hand).sub(pos(rightArm.elbow)).normalize();
   const palm=rightArm.hand.localToWorld(new Vector3(0,0,1)).sub(pos(rightArm.hand)).normalize();
   assert.ok(forearm.dot(palm)>.32,id+' wrist twisted sideways');
  }
  tips.add(tip(a).toArray().map(n=>n.toFixed(2)).join());
 }
 assert.equal(tips.size,jobs.length);
});

test('Leaving Jobs in reduced motion restores the cached battle pose',()=>{
 const art={actors:group(),solids:group()},units={mara:soldier('mara',art)};
 const profile=createProfile(),dress=wardrobe(art,units),a=units.mara;
 function preview(show){
  dress(profile,show);
  sample(a,null,1,{reduce:true});
  return pos(a.guard);
 }
 const standing=preview(false),portrait=preview(true);
 assert.ok(standing.distanceTo(portrait)>.2);
 assert.ok(standing.distanceTo(preview(false))<1e-6);
 assert.ok(portrait.distanceTo(preview(true))<1e-6);
});

test('Both boots plant on turns and on the upper and lower halves of a flight of stairs',()=>{
 const a=soldier('mara',{}),s=start();
 // Only rigid anchors matter in this sweep. Cloth is covered by the motion suite.
 a.cape=null;a.tails=[];
 for(const path of [['B6','B5','B4','C4'],['B4','B5','B6'],['B6','A6']]){
  const state={...s,at:path[0]};
  const n=path.length-1,heads={...headings(),mara:1.55};
  const e={kind:'move',actor:'mara',path,from:path[0],to:path[n],hits:[],defeated:[]};
  const planted=new Set();
  for(let i=0;i<=n*40;i++){
   const t=i/(n*40),pose=samplePose(state,e,t,heads).mara;
   sample(a,e,t,pose,t);
   const [left,right]=a.legs;
   const local=leg=>a.root.worldToLocal(pos(leg.foot));
   assert.ok(local(right).x-local(left).x>.09,'The legs crossed on a turn');
   assert.ok(a.rig.position.y>.432,'The pelvis collapsed into the stairs');
   for(const mark of a.walk.marks){
    if(!mark.on||pose.travel<mark.on||pose.travel>mark.off)continue;
    const boot=(mark.sign<0?left:right).foot,v=pos(boot);
    assert.ok(Math.hypot(v.x-mark.x,v.z-mark.z)<.001,'Boot slid off a footprint');
    assert.ok(Math.abs(bootHeight(boot)-mark.y)<.003,'Sole lost contact');
    planted.add(mark.on);
   }
  }
  assert.ok(planted.size>=n*2);
  assert.equal(a.walk.marks.some(mark=>!!mark.pitch),n>1);
  const arrived=a.legs.map(l=>pos(l.foot));
  sample(a,null,1,{pos:place(state,e.to)},1);
  assert.ok(a.legs.every((leg,i)=>arrived[i].distanceTo(pos(leg.foot))<.001));
 }
});

test('A high boot clears the pelvis when descending and turning straight back uphill',()=>{
 // F2 → F3 → E3 in the winter mill. The rope encounter has the same dip.
 const actor={id:'mara',root:{scale:{x:1.04}}};
 const points=[[0,.76,0],[0,0,1],[-1,.76,1]];
 const marks=footprints(actor,{points,facing:0});
 const pose={travel:1,pos:points[1],yaw:-.47*Math.PI/2};
 for(const sign of [-1,1]){
  const {floor,lift}=sampleBoot(marks,sign,pose,1.04);
  assert.ok(floor+lift<.4);
 }
});

test('Footfalls use the active ice sheet and disappear when the order ends',()=>{
 const a=soldier('mara',{}),s={...start(),at:'F6',ice:{F6:2,G6:2,H6:2}};
 const e={actor:'mara',kind:'move',from:'F6',to:'H6',path:['F6','G6','H6'],hits:[]};
 const pose=samplePose(s,e,.37).mara;
 sample(a,e,.37,pose);
 const y=place(s,'G6')[1];
 assert.ok(a.walk.marks.every(mark=>Math.abs(mark.y-y)<1e-6));
 sample(a,e,.37,{...pose,reduce:true});
 assert.equal(a.walk,null);
 sample(a,null,1,{});
 assert.equal(a.walk,null);
});

test('Mara’s shield meets the attacking spear on stairs and on level ground',()=>{
 const mara=soldier('mara',{}),warden=soldier('mire',{});
 dressWarden(warden,{});
 for(const guard of ['counter','parry']){
  const e=issue({...start(),at:'H6',guard},'end').events[0];
  assert.equal(e.kind,guard);
  for(const rise of [-.76,-.38,0,.38,.76]){
   sample(mara,e,.46,{height:rise,distance:1});
   sample(warden,e,.46,{pos:[0,rise,1],yaw:Math.PI,height:-rise,distance:1});
   const contact=mara.guard.localToWorld(new Vector3(0,0,.136));
   assert.ok(contact.distanceTo(tip(warden))<.004,guard+' missed at height '+rise);
  }
 }
});

test('A strike steps forward, clears the enemy shield and plants before the hit',()=>{
 const mara=soldier('mara',{}),warden=soldier('mire',{});
 const e=issue({...start(),at:'H6'},'strike','I6').events[0];
 sample(mara,e,.327,{});
 assert.ok(bootHeight(mara.legs[1].foot)>.045);
 assert.ok(bootHeight(mara.legs[0].foot)<.003);
 sample(mara,e,.46,{});
 assert.ok(mara.legs.every(l=>bootHeight(l.foot)<.003));
 sample(warden,e,.46,{});
 assert.ok(pos(warden.guard).x<-.29);
});
