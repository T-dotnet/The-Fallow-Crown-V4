import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {GLOW} from './dist/shrine/forge.mjs';
import {makeNest} from './dist/lantern/nests.mjs';

const paint=new MeshBasicMaterial({side:DoubleSide});

function survey(root){
 // Box3.setFromObject also includes invisible parts. Count only the meshes
 // the game will actually submit in the current pose.
 const box=new Box3(),p=new Vector3();
 let triangles=0,calls=0;
 root.updateWorldMatrix(true,true);
 root.traverseVisible(m=>{
  if(!m.isMesh)return;
  const pos=m.geometry.attributes.position;
  triangles+=pos.count/3;
  calls++;
  for(let i=0;i<pos.count;i++)box.expandByPoint(p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld));
 });
 return {triangles,calls,box};
}

function visibleFire(egg,heat){
 // Sight along the northeast seam. As it warms the egg should expose
 // more of the bright core, even with the gold ornaments in front.
 egg.pose(1,{heat});
 egg.root.updateMatrixWorld(true);
 const core=egg.root.getObjectByName('Living fire');
 const ray=new Raycaster(new Vector3(),new Vector3(-1,0,-1).normalize());
 let exposed=0;
 for(let i=-11;i<=11;i++){
  ray.ray.origin.set(1+i*.01,.94,1-i*.01);
  if(ray.intersectObject(core.parent)[0]?.object===core)exposed++;
 }
 return exposed;
}

for(const [index,id] of ['sun','crescent','star'].entries()){
 test(id+' nest fits its tile and opens real seams before hatch',()=>{
  const solids=new Group(),egg=makeNest({solids,paint},index),{root,chick,pose}=egg;
  assert.equal(root.parent,solids);
  assert.equal(chick.parent,root);
  assert.equal(chick.name,id+' fledgling');
  assert.ok(!chick.visible);
  root.traverse(m=>{
   if(!m.isMesh)return;
   assert.equal(m.material,paint);
   const {position,normal,pigment}=m.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite));
   assert.ok(pigment.array.every(Number.isFinite));
   for(let i=0;i<normal.count;i+=3){
    const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
    assert.ok(length>.96&&length<1.04,m.name+' has a bad normal');
   }
  });
  const {box,calls,triangles}=survey(root);
  assert.ok(calls<=6&&triangles<=6200);
  assert.ok(box.min.y>=0&&box.min.y<.02&&box.max.y>1.27&&box.max.y<1.36);
  for(const key of ['x','z'])assert.ok(box.min[key]>=-.56&&box.max[key]<=.56);
  const core=root.getObjectByName('Living fire');
  assert.ok(core.geometry.attributes.surface.array.every(mode=>mode===GLOW));
  const cold=visibleFire(egg,0),hot=visibleFire(egg,1);
  assert.ok(cold>0&&hot>cold*2);
  pose(1,{broken:1});
  assert.ok(!chick.visible&&!core.visible);
  assert.ok(survey(root).box.max.y<1);
  pose(0);
  assert.ok(!chick.visible&&core.visible);
  assert.deepEqual(survey(root).box,box);
 });

 test(id+' fledgling animates independently, lands and can replay the hatch',()=>{
  const solids=new Group(),{root,chick,pose}=makeNest({solids,paint},index);
  const eyes=chick.getObjectByName('Bright eyes');
  const wing=chick.getObjectByName('Left remiges'),foot=chick.getObjectByName('Left talons');
  pose(0,{hatch:1});
  assert.ok(chick.visible);
  const {calls,triangles,box}=survey(root);
  assert.ok(calls<=12&&triangles<10400);
  assert.ok(box.max.y>1.06&&box.max.y<1.25);
  const wingAngle=wing.rotation.z,ankle=foot.rotation.x;
  pose(.14,{hatch:1,flight:1});
  assert.ok(Math.abs(foot.rotation.x-ankle)>.6);
  const flap=wing.rotation.z;
  pose(.32,{hatch:1,flight:1});
  assert.ok(Math.abs(wing.rotation.z-flap)>.18);
  // The map renderer owns these two transforms, including when the chick
  // has a separate world-space parent and another tile's ground height.
  root.position.set(-5,1.622,-1);root.rotation.y=.137;
  solids.attach(chick);
  chick.position.set(0,.862,1);chick.rotation.y=-.4;
  const flightTime=(Math.PI*4-1.783)/2.61-index*.71;
  pose(flightTime,{flight:1});
  assert.ok(eyes.scale.y<.1);
  pose(flightTime+.37,{flight:1});
  assert.ok(eyes.scale.y>.95);
  assert.ok(survey(chick).box.min.y>.92);
  pose(2,{flight:1,fall:1});
  assert.ok(eyes.scale.y<.1);
  assert.ok(Math.abs(survey(chick).box.min.y-.862)<.01);
  assert.deepEqual(root.position.toArray(),[-5,1.622,-1]);
  assert.deepEqual(chick.position.toArray(),[0,.862,1]);
  assert.equal(chick.rotation.y,-.4);
  pose(0,{broken:1});
  assert.ok(!chick.visible);
  pose(0,{hatch:1});
  assert.equal(wing.rotation.z,wingAngle);
  assert.equal(foot.rotation.x,ankle);
 });
}
