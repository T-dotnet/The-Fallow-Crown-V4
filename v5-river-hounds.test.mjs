import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,MeshBasicMaterial,DoubleSide,Vector3,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {vestFoes} from './dist/v4/scene/foes.mjs';
import {riverHound} from './dist/v4/diorama/acts/river-hounds.mjs';
import {fitBeast} from './dist/v4/diorama/realm/beast-motion.mjs';

function company(id,name){
 const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})};
 const units=Object.fromEntries(['mire','extra','thorn'].map(key=>[key,enemy(art,key)]));
 dressPatrol(art,units,{id});
 vestFoes(art,units,{units:[{id:'thorn',side:'enemy',name}]});
 return units.thorn;
}
function cost(a){
 let faces=0,meshes=0;
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  const {position}=o.geometry.attributes;
  for(const attr of Object.values(o.geometry.attributes)){
   assert.equal(attr.count,position.count);
   assert.ok(attr.array.every(Number.isFinite));
  }
  faces+=position.count/3;meshes++;
 });
 return {faces,meshes};
}
for(const [id,name] of [['ford','Briar Hound'],['ferry','Ferry Hound']]){
 test(name+' keeps its company markings while changing the skull, body and claws',()=>{
  const a=company(id,name),old=cost(a),head=direct(a.neck);
  const crest=a.neck.getObjectByName(id+' skull'),mantle=a.body.getObjectByName(id+' harness');
  const jaws=direct(a.jaw),pivot=a.eyes.position.y;
  riverHound(a,id);
  const fitted=head.geometry,eye=a.eyes.position.y;
  riverHound(a,id);
  assert.equal(head.geometry,fitted);
  assert.equal(eye,a.eyes.position.y);
  assert.ok(eye>pivot);
  assert.equal(head.name,'hound head');
  assert.equal(jaws.name,'hound jaw');
  assert.equal(crest.parent,a.neck);
  assert.equal(mantle.parent,a.body);
  for(const leg of a.legs)assert.equal(direct(leg.foot).name,'hound paw');
  const current=cost(a);
  assert.equal(current.meshes,old.meshes);
  assert.ok(current.faces<old.faces);
  fitBeast(a,name);
  for(const progress of [0,.22,.46,.72,1]){
   a.tick(1.218,false,{action:'attack',progress,kind:'charge'});
   a.root.updateMatrixWorld(true);
   for(const side of [-1,1]){
    const centre=a.eyes.localToWorld(new Vector3(side*.125,.01,.166));
    const ray=new Vector3(.72*side,.17,1).transformDirection(a.neck.matrixWorld);
    const [hit]=new Raycaster(centre.addScaledVector(ray,.54),ray.negate()).intersectObject(a.root);
    assert.equal(hit?.object.name,'hound eyes',name+' eye at '+progress+' on side '+side);
   }
  }
 });
}
test('The winter and river boars keep their breed and original dress',()=>{
 for(const [id,name] of [['archive','Ivory Boar'],['orchard','Fen Boar']]){
  const a=company(id,name),before=direct(a.neck).geometry;
  riverHound(a,id);
  assert.equal(direct(a.neck).geometry,before);
 }
});
