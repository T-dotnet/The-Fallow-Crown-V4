import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {build} from './dist/v2/sanctuary.mjs';

const art={solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),
 u:{clockTime:{value:0}},paint:new T.MeshBasicMaterial({side:T.DoubleSide})};
const choir=build(art);
await choir.ready;

test('Sunken Choir geometry, inlay coordinates and glow anchors are finite',()=>{
 let faces=0;
 for(const root of [art.solids,art.hidden])root.traverse(mesh=>{
  if(!mesh.geometry)return;
  const attributes=mesh.geometry.attributes;
  for(const entry of Object.values(attributes)){
   assert.equal(entry.count,attributes.position.count);
   assert.ok(entry.array.every(Number.isFinite));
  }
  faces+=attributes.position.count/3;
 });
 assert.ok(faces>0);
 assert.ok(faces<200000,'Keep the sanctuary within its mobile triangle budget');
});
test('The clapper and barrel lean on a successful ring and settle under reduced motion',()=>{
 const ring={event:{kind:'ring'},progress:.25};
 const pose=reduce=>choir.tick(0,{yaw:0,pitch:.45},reduce,{},ring);
 pose(false);
 assert.ok(choir.shell.rotation.z>.2);
 pose(true);
 assert.equal(choir.shell.rotation.z,0);
});
test('Rotating into the arcade cuts away the high walls and their light',()=>{
 const view=yaw=>choir.tick(1,{yaw,pitch:.45},false,{},null);
 view(0);
 assert.ok(choir.rear.visible&&choir.shrine.visible&&choir.tree.visible);
 assert.ok(art.hidden.children.every(n=>n.visible));
 view(Math.PI);
 assert.ok(!choir.rear.visible&&!choir.shrine.visible&&!choir.tree.visible);
 assert.ok(art.hidden.children.every(n=>!n.visible));
 view(-Math.PI/2);
 assert.ok(!choir.tree.visible&&choir.shrine.visible);
 view(Math.PI/2);
 assert.ok(choir.tree.visible&&!choir.shrine.visible);
});
