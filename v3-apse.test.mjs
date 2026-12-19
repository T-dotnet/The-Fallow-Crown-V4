import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {STONE,METAL,ENAMEL,GLOW} from './dist/shrine/forge.mjs';
import {markFacings} from './dist/shrine/icon-work.mjs';
import {fittingRoom} from './dist/shrine/island.mjs';
import {cells,cell} from './dist/v2/glassfen/board.mjs';
import {apseSummit,buildApse} from './dist/v3/glassfen/apse.mjs';

function studio(phone){
 return {solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
  gl:{domElement:{clientWidth:phone?844:1440,clientHeight:phone?390:930}}};
}

function checkMesh(mesh){
 const {position,normal,pigment,surface}=mesh.geometry.attributes;
 assert.ok(pigment.array.every(Number.isFinite));
 assert.ok(surface.array.every(v=>[STONE,METAL,ENAMEL,GLOW].includes(v)));
 const p=new Vector3(),a=new Vector3(),b=new Vector3(),n=new Vector3();
 for(let i=0;i<position.count;i+=3){
  p.fromBufferAttribute(position,i);
  a.fromBufferAttribute(position,i+1).sub(p);
  b.fromBufferAttribute(position,i+2).sub(p);
  const area=a.cross(b);
  assert.ok(area.lengthSq()>1e-20);
  for(let j=i;j<i+3;j++){
   n.fromBufferAttribute(normal,j);
   assert.ok(n.dot(area)>0&&Math.abs(n.length()-1)<1e-5);
  }
 }
 return position.count/3;
}

for(const phone of [true,false]){
 test('Glassfen relief fits the real icon and clears the high stair on '+(phone?'phone':'desktop'),()=>{
  const art=studio(phone),arch=fittingRoom(art),original=arch.geometry;
  const oldUV=original.attributes.uv.array.slice();
  const {root,tick,dispose}=buildApse(art,arch);
  assert.equal(root.parent,arch);
  assert.equal(root.children.length,3);
  const [relief,west,east]=root.children;
  for(const m of root.children)assert.equal(m.material,art.paint);
  assert.equal(west.geometry,east.geometry);
  assert.ok(checkMesh(relief)+2*checkMesh(west)<(phone?11000:18000));
  assert.ok(west.geometry.attributes.surface.array.includes(GLOW));
  markFacings(root,art.paint);
  assert.ok(relief.geometry.attributes.uv.array.some(x=>x>4));
  assert.equal(arch.geometry,original);
  assert.deepEqual(original.attributes.uv.array,oldUV);

  tick(1,{yaw:-.367});
  root.updateWorldMatrix(true,true);
  assert.ok(root.visible);
  const p=new Vector3(),summit=new Vector3(0,-Infinity,0);
  const front=Math.min(...cells.map(c=>root.worldToLocal(new Vector3(...c.p)).z));
  for(const m of root.children){
   const attr=m.geometry.attributes.position;
   for(let i=0;i<attr.count;i++){
    p.fromBufferAttribute(attr,i).applyMatrix4(m.matrix);
    assert.ok(p.z<front,'no projection past a tile centre');
    p.applyMatrix4(root.matrixWorld);
    if(p.y>summit.y)summit.copy(p);
   }
  }
  assert.ok(summit.distanceTo(new Vector3(...apseSummit))<.01);
  // J1 is closest to a projecting rosette. Trace the back of a helmet
  // near the cutaway angle as well as the two normal quarter turns.
  const landing=cell('J1'),ray=new Raycaster();
  for(const yaw of [-1.51,-1.152,-.367,.418,.69]){
   tick(1,{yaw});
   assert.ok(root.visible);
   for(const pitch of [.33,.63,.81])for(const height of [.67,1.09,1.24,1.42]){
    const origin=new Vector3(...landing.p).add(new Vector3(.079,height,-.18));
    const direction=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize();
    ray.set(origin,direction);
    assert.equal(ray.intersectObject(root,true).length,0,'clear sight line to J1');
   }
  }
  for(const yaw of [.77,Math.PI,-1.8]){
   tick(1,{yaw});assert.equal(root.visible,false);
  }
  arch.visible=false;tick(1,{yaw:-.367});
  assert.equal(root.visible,false);
  dispose();
 });
}

test('The two vigil lamps share resources, stop in reduced motion and leave the host intact',()=>{
 const art=studio(false),arch=fittingRoom(art),{root,tick,dispose}=buildApse(art,arch);
 const [relief,west,east]=root.children;
 const pose=()=>[west,east].map(m=>m.quaternion.toArray());
 const still=pose();
 tick(.3);const angled=pose();
 assert.notDeepEqual(angled,still);
 assert.notDeepEqual(angled[0],angled[1]);
 tick(2.3);assert.notDeepEqual(pose(),angled);
 tick(.3);assert.deepEqual(pose(),angled);
 for(const t of [1,7.4]){tick(t,{},true);assert.deepEqual(pose(),still)}
 const disposed=[];
 for(const target of [arch.geometry,relief.geometry,west.geometry,art.paint]){
  target.addEventListener('dispose',()=>disposed.push(target));
 }
 dispose();dispose();tick(2);
 assert.deepEqual(disposed,[relief.geometry,west.geometry]);
 assert.equal(root.parent,null);
 assert.equal(arch.parent,art.solids);
 assert.equal(arch.children.length,0);
 assert.deepEqual(pose(),still);
});

test('An independently mounted apse inherits the same close camera cutaway',()=>{
 const art=studio(true),{root,tick,dispose}=buildApse(art);
 assert.equal(root.parent,art.solids);
 tick(0,{yaw:-.367,pitch:.63,look:[0,2,0],span:14});assert.ok(root.visible);
 tick(0,{yaw:-.367,pitch:.63,look:[2.6,2.23,-9],span:4});assert.equal(root.visible,false);
 dispose();assert.equal(art.solids.children.length,0);
});
