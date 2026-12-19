import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProfile} from './dist/shrine/jobs.mjs';
import {start,issue} from './dist/shrine/rules.mjs';
import {field} from './dist/shrine/board.mjs';
import {samplePose,timeFor,tactical,resetView,axes} from './dist/shrine/director.mjs';
import {group,sub,dot} from './dist/shrine/forge.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {makeOath} from './dist/shrine/oath.mjs';
import {Vector3,Ray,Box3} from './dist/shrine/vendor/three.module.min.js';

function setup(){
 const art={actors:group(),hidden:group(),u:{
  energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0}
 }};
 const s=start({...createProfile(),party:['guard','healer']});
 const {events:[e],state}=issue(s,'art-guard',s.at);
 assert.ok(state.ward);
 const guard=recruit('guard',art),oath=makeOath(art);
 const poses=samplePose(s,e,0),length=timeFor(e);
 assert.equal(length,5.1);
 const root=art.hidden.getObjectByName('The Ferryman’s Oath');
 function sample(t,w=960,h=540){
  const wide=tactical(resetView(w,h),w,h,{left:0,right:0,bottom:0,top:0},s.at);
  Object.assign(poses,samplePose(s,e,t));
  guard.root.position.set(...poses.guard.pos);guard.root.rotation.y=poses.guard.yaw;
  const camera=oath.camera(s,e,t,w/h,poses,wide);
  animate(guard,t*length,e,t,poses.guard);
  oath.update(s,e,t,length*t,false,poses,camera);
  art.hidden.updateMatrixWorld(true);
  return {camera,wide};
 }
 return {s,e,poses,root,guard,oath,sample};
}

test('Only Tovin’s command starts the crossing, and skip or reduced motion clears it',()=>{
 const {s,e,poses,root,oath,sample}=setup();
 const {wide}=sample(0);
 assert.equal(root.children.length,0,'The guardian should be lazy');
 for(const other of [{...e,actor:'mara'},{...e,kind:'move'},null]){
  assert.equal(oath.camera(s,other,.4,1.5,poses,wide),wide);
  oath.update(s,other,.4,2,false,poses,wide);
  assert.ok(!root.visible);
 }
 sample(.42);
 assert.ok(root.visible&&root.getObjectByName('Keeper of the Crossing'));
 const spirit=root.getObjectByName('The Lark').parent;
 const inShot=spirit.position.clone();
 oath.update(s,e,.42,2,false,poses,wide);
 assert.ok(root.visible&&spirit.position.distanceTo(inShot)>7,'Tactical view kept the foreground projection');
 oath.update(s,e,.42,2,true,poses,wide);
 assert.ok(!root.visible);
 sample(.79);
 oath.update(s,null,0,0,false,poses,wide);
 assert.ok(!root.visible);
 sample(1);
 assert.ok(!root.visible);
});

test('The planted oar, ferry, wake and ward are seekable on portrait and landscape screens',()=>{
 const {poses,guard,root,sample}=setup();
 function frame(t,w,h){
  const {camera,wide}=sample(t,w,h);
  if(t===0||t===1)assert.deepEqual(camera,wide);
  const snapshot=[...camera.look,camera.span,camera.yaw,camera.pitch];
  if(t===.405||t===.494){
   const head=root.getObjectByName('Keeper of the Crossing').getWorldPosition(new Vector3());
   const offset=sub(head.toArray(),camera.look),{right,up}=axes(camera.yaw,camera.pitch);
   assert.ok(Math.abs(dot(offset,right))<camera.span*.22,'Face is off centre');
   assert.ok(Math.abs(dot(offset,up))<camera.span*h/w*.32,'Face is cropped');
  }
  if(t>=.165&&t<=.73){
   const tip=guard.sword.localToWorld(new Vector3(0,-.401,0));
   const height=tip.y-poses.guard.pos[1];
   assert.ok(height>-.01&&height<.03,'Oar left the ground at '+t);
   if(t===.17){
    const ray=new Ray(tip,new Vector3(...axes(camera.yaw,camera.pitch).toward));
    for(const {x,y,z,id} of field){
     const tile=new Box3(new Vector3(x-.5,-1,z-.5),new Vector3(x+.5,y,z+.5));
     assert.ok(!ray.intersectsBox(tile),'The lip of '+id+' hid the oar strike');
    }
   }
  }
  root.traverseVisible(obj=>{
   snapshot.push(...obj.matrixWorld.elements);
   const geometry=obj.geometry,position=geometry?.attributes.position;
   if(!position?.isInterleavedBufferAttribute)return;
   const count=geometry.drawRange.count;
   assert.ok(count<=position.count,'The stroke buffer overflowed');
   const ink=position.data.array.subarray(0,count*position.data.stride);
   assert.ok(ink.every(Number.isFinite));
   snapshot.push(count,...ink.slice(-45));
  });
  assert.ok(snapshot.every(Number.isFinite));
  return snapshot;
 }
 for(const [w,h] of [[390,844],[920,416]]){
  const beats=[0,.12,.17,.22,.314,.405,.494,.584,.665,.72,.799,.822,.91,1];
  const first=beats.map(t=>frame(t,w,h));
  for(let i=beats.length-1;i>=0;i--)assert.deepEqual(frame(beats[i],w,h),first[i]);
 }
});

test('Rotating the tactical view opposite the oar or ward never reverses the camera mid-shot',()=>{
 const {s,e,poses,oath}=setup();
 const wide=tactical(resetView(960,540),960,540,{left:0,right:0,bottom:0,top:0},s.at);
 const yaw=t=>oath.camera(s,e,t,960/540,poses,wide).yaw;
 for(const [a,b,peak,offset] of [[0,.104,.101,-.065],[.866,1,.86,.025]]){
  wide.yaw=yaw(peak)+Math.PI+offset;
  let previous=yaw(a);
  for(let t=a+.002;t<b;t+=.002){
   const next=yaw(t),diff=next-previous;
   assert.ok(Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))<.12,'Camera jumped at '+t);
   previous=next;
  }
 }
});
