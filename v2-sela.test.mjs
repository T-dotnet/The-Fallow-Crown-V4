import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {ENAMEL,STEEL} from './dist/shrine/materials.mjs';
import {dressSela} from './dist/v2/sela.mjs';

test('Sela’s crest and tide rose share their original meshes and preserve the gem and portrait',()=>{
 const art={actors:new T.Group(),paint:new T.MeshBasicMaterial()},a=recruit('mage',art);
 const head=a.neck.children.find(q=>q.isMesh),staff=a.sword,tip=staff.userData.tipY;
 function measure(){
  let draws=0,triangles=0;
  a.root.traverse(o=>{if(o.isMesh){draws++;triangles+=o.geometry.attributes.position.count/3}});
  return {draws,triangles};
 }
 const original=measure(),face=head.geometry.attributes.uv.array.slice();
 assert.equal(dressSela(a,art),a);
 const dressed=measure();
 assert.equal(original.draws,dressed.draws);
 assert.ok(dressed.triangles>original.triangles&&dressed.triangles-original.triangles<3100);
 assert.deepEqual(head.geometry.attributes.uv.array.slice(0,face.length),face);
 for(const mesh of [head,staff]){
  const attributes=mesh.geometry.attributes;
  for(const tag of [STEEL,ENAMEL])assert.ok(attributes.surface.array.includes(tag));
  for(const v of Object.values(attributes)){
   assert.equal(v.count,attributes.position.count);
   assert.ok(v.array.every(Number.isFinite));
  }
 }
 dressSela(a,art);
 assert.deepEqual(measure(),dressed);
 assert.equal(staff.userData.tipY,tip);
 for(const kind of ['move','lightning','frost','guard','defeat'])for(const t of [0,.2,.4,.6,.8,1]){
  animate(a,1.8,{kind,actor:'mage',path:['B5','B6']},t,{distance:3,travel:t});
  const gem=staff.localToWorld(new T.Vector3(0,tip,0));
  const wrist=a.arms[1].hand.localToWorld(new T.Vector3());
  assert.ok(Math.abs(gem.distanceTo(wrist)-tip)<1e-6);
 }
});
