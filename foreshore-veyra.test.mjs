import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {veyra} from './dist/shrine/foreshore-veyra.mjs';

const actors=new T.Group();
const {root,tick}=veyra({actors,paint:new T.MeshBasicMaterial()});
const get=name=>root.getObjectByName(name);
const world=(name,x=0,y=0,z=0)=>get(name).localToWorld(new T.Vector3(x,y,z));
const feet=['Near fore hoof','Far fore hoof','Near hind hoof','Far hind hoof'];
const sole=name=>world(name,0,-.175,.06).y;
const key=()=>world('The Last Key',0,.908,0);
function pose(t,action='',progress=0,result='',reduce=false){
 tick(t,reduce,{action,progress,result});
 root.updateMatrixWorld(true);
}
function snapshot(){
 const rows=[];
 root.traverse(o=>{
  rows.push(...o.matrixWorld.elements);
  if(!o.isMesh)return;
  const p=o.geometry.getAttribute('position');
  if(p.usage===T.DynamicDrawUsage){
   for(let i=0;i<p.count;i+=83)rows.push(p.getX(i),p.getY(i),p.getZ(i));
  }
 });
 return rows;
}

test('the captain uses the scene paint attributes and leaves placement to the bridge',()=>{
 assert.deepEqual(actors.children,[root]);
 const bounds=new T.Box3().setFromObject(root,true);
 assert.ok(Math.abs(bounds.min.y)<1e-6&&bounds.max.y>2.65&&bounds.max.y<3.12);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {position,normal,pigment,surface,uv}=o.geometry.attributes;
  for(const a of [position,normal,pigment,surface,uv]){
   assert.equal(a.count,position.count,o.name);
   assert.ok(a.array.every(Number.isFinite),o.name);
  }
 });
 root.position.set(.5,2.63,-2.5);
 root.rotation.y=-.84;
 pose(2.4,'boss',.51);
 assert.deepEqual(root.position.toArray(),[.5,2.63,-2.5]);
 assert.equal(root.rotation.y,-.84);
 root.position.set(0,0,0);root.rotation.y=0;
});

test('the charger paws the stone without sliding its three supporting hooves',()=>{
 let lift=0,rest=Infinity;
 for(let i=0;i<=40;i++){
  pose(i*.15);
  for(const hooves of feet.slice(1))assert.ok(Math.abs(sole(hooves))<1e-6);
  lift=Math.max(lift,sole(feet[0]));rest=Math.min(rest,sole(feet[0]));
 }
 assert.ok(lift>.36&&Math.abs(rest)<1e-6);
});

test('the charge levels the key, cycles both hind legs and returns to the idle pose',()=>{
 pose(1.31);const idle=snapshot(),ready=key();
 const steps=feet.map(()=>0);
 const shins=['Near fore knee','Near hind hock','Far fore knee','Far hind hock'];
 const segments=shins.map(get).concat(get('Captain').children.filter(o=>
  o.name==='Lamellar spaulder'||o.name==='Enamelled bracer'));
 const lengths=segments.map(o=>o.scale.y);
 for(let i=0;i<=40;i++){
  pose(1.31,'boss',i/40);
  for(const [j,name] of feet.entries()){
   assert.ok(sole(name)>-1e-6);
   steps[j]=Math.max(steps[j],sole(name));
  }
  for(const [j,part] of segments.entries()){
   assert.ok(Math.abs(part.scale.y-lengths[j])<1e-6,part.name+' changed length');
  }
  if(i===20){
   assert.ok(key().z>ready.z+1.45);
   assert.ok(key().y<ready.y-.85);
  }
 }
 assert.ok(steps.every(x=>x>.18));
 assert.deepEqual(snapshot(),idle);
});

test('reduced motion is deterministic and defeat still lowers both heads',()=>{
 pose(.1,'',0,'',true);
 const idle=snapshot(),poll=world('Poll'),gaze=world('Veyra’s gaze');
 pose(6.6,'boss',.54,'',true);
 assert.deepEqual(snapshot(),idle);
 pose(6.6,'win',.37,'win',true);
 assert.ok(world('Poll').y<poll.y-.18);
 assert.ok(world('Veyra’s gaze').y<gaze.y-.079);
 const resting=snapshot();
 pose(2.2,'boss',.25);
 pose(8.7,'',0,'win',true);
 assert.deepEqual(snapshot(),resting);
 assert.ok(resting.every(Number.isFinite));
 for(const name of ['Carmine mantle','Carmine crest']){
  const {attributes,boundingSphere}=get(name).geometry;
  const point=new T.Vector3();
  for(let i=0;i<attributes.position.count;i+=9){
   point.fromBufferAttribute(attributes.position,i);
   assert.ok(boundingSphere.containsPoint(point),name+' exceeded the culling bounds');
  }
 }
});

test('wind and the two reins deform in place and the cape stays fastened',()=>{
 const fabric=['Mane','Carmine mantle','Carmine crest','Split pennant','Tail'].map(get);
 const reins=get('Saddle frame').children.filter(o=>o.name==='Gilded rein');
 assert.equal(reins.length,2);
 const moving=fabric.concat(reins);
 pose(.28);
 const start=moving.map(mesh=>mesh.geometry.attributes.position.array.slice());
 pose(1.76);
 for(const [index,mesh] of moving.entries()){
  const a=mesh.geometry.attributes.position.array;
  assert.ok(a.every(Number.isFinite),mesh.name);
  assert.ok(a.some((v,i)=>Math.abs(v-start[index][i])>.002),mesh.name+' was rigid');
 }
 const cape=get('Carmine mantle'),rest=start[moving.indexOf(cape)];
 const cloth=cape.geometry.attributes.position;
 let anchors=0;
 for(let i=0;i<cloth.count;i++){
  if(rest[i*3+2]<-.09)continue;
  anchors++;
  assert.equal(cloth.getX(i),rest[i*3]);assert.equal(cloth.getY(i),rest[i*3+1]);
 }
 assert.ok(anchors>0);
 pose(.28);
 moving.forEach((mesh,i)=>assert.deepEqual(mesh.geometry.attributes.position.array,start[i]));
});
