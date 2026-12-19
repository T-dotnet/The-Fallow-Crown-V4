import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {build} from './dist/v2/sanctuary.mjs';
import {skyFrame} from './dist/v2/sanctuary-sky.mjs';
import {point} from './dist/v2/board.mjs';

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
 assert.ok(choir.tongue.rotation.z<-.21);
 ring.event.to='J4';
 pose(false);
 assert.ok(choir.shell.rotation.z<-.2);
 assert.ok(choir.tongue.rotation.z>.21);
 pose(true);
 assert.equal(choir.shell.rotation.z,0);
 assert.equal(choir.tongue.rotation.z,0);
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
for(const pitch of [.39,.62])test('The rowan and ruined arch leave corner cells visible at '+pitch+' radians',()=>{
 const yaw=-.092;
 choir.tick(1,{pitch,yaw},false,{},null);
 art.solids.updateMatrixWorld(true);
 const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 const caster=new T.Raycaster();
 const objects=[];
 art.solids.traverseVisible(mesh=>{if(mesh.geometry)objects.push(mesh)});
 for(const id of ['A4','A5','B3','C10','M8','L9','G3']){
  const p=new T.Vector3(...point(id));
  p.y+=.21;
  caster.set(p,dir);
  assert.equal(caster.intersectObjects(objects,false).length,0,id+' at foot height');
  p.y+=.93;
  caster.set(p,dir);
  assert.equal(caster.intersectObjects(objects,false).length,0,id+' at head height');
 }
});
test('The panorama returns to its starting point after a full turn',()=>{
 for(const a of [432/920,1,16/9,19/9]){
  const frame=yaw=>skyFrame({span:16.55,yaw,pitch:.42,look:[.97,1.8,-1.7]},a);
  const x=frame(.78),y=frame(.78+2*Math.PI);
  assert.ok(x.every(Number.isFinite));
  assert.ok(y.every((n,i)=>Math.abs(n-x[i]+(i===2?2:0))<1e-10));
  assert.ok(x[1]*.5+x[3]>.7);
 }
});

test('The gold sky meets the far bank at every tide, elevation and turn',()=>{
 for(const aspect of [.46,1.28,1.6,2.2])for(const pitch of [.23,.54,.88]){
  for(let i=0;i<8;i++){
   const yaw=i*Math.PI/4,span=16.55,look=[.94,1.65,.36];
   const trace=sea=>{
    const [,scale,,start]=skyFrame({yaw,pitch,span,look},aspect,sea);
    const far=7.64+look[0]*Math.sin(yaw)+look[2]*Math.cos(yaw);
    const y=far*Math.sin(pitch)+(sea-look[1])*Math.cos(pitch);
    return start+scale*y/(span/aspect);
   };
   assert.ok(Math.abs(trace(.032)-trace(.276))<1e-8);
  }
 }
});
