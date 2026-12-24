import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Box3,Vector3,ShaderMaterial,DoubleSide,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {GLOW,ENAMEL,METAL} from './dist/shrine/forge.mjs';
import {board} from './dist/lantern/maps.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';

const patrols={
 quarry:['bull','mason','sentinel'],
 rimeway:['wolf','duelist','crane'],
 stormlift:['eel','coil','kite']
};
const actors=['thorn','mire','extra'];
const patrol=actors.map(id=>({id,side:'enemy'}));
const stage=()=>({actors:new Group(),paint:new ShaderMaterial({uniforms:{clockTime:{value:0}}})});
function sample(a,time,params){
 poseFoe(a,time,params);
 a.root.updateMatrixWorld(true);
 const points=[];
 a.root.traverse(o=>{
  for(const n of o.matrixWorld.elements){
   assert.ok(Number.isFinite(n),a.type+' invalid transform');
   points.push(Math.round(n*1e6));
  }
  points.push(o.visible);
 });
 assert.ok(a.contact().every(Number.isFinite),a.type+' missing contact');
 return points;
}
function inspect(a,art){
 let tris=0,draws=0,glass=0;
 const finishes=new Set();
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  draws++;
  if(o.material!==art.paint){
   glass++;
   assert.equal(o.material.transparent,true);
   assert.equal(o.material.depthWrite,false);
   assert.equal(o.material.uniforms,art.paint.uniforms);
  }
  const {position,normal,surface}=o.geometry.attributes;
  tris+=position.count/3;
  for(const v of Object.values(o.geometry.attributes)){
   assert.equal(v.count,position.count);
   assert.ok(v.array.every(Number.isFinite),a.type+' invalid attribute');
  }
  for(let i=0;i<normal.count;i+=3){
   assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99,a.type+' flat triangle');
   finishes.add(surface.getX(i));
  }
 });
 assert.equal(glass,a.type==='wolf'?1:0);
 assert.ok([ENAMEL,METAL,GLOW].every(x=>finishes.has(x)));
 assert.ok(draws<=18&&tris<76000,a.type+' exceeds the handheld budget');
 return {draws,tris};
}

for(const [name,types] of Object.entries(patrols)){
 test(name+' · three unique moving silhouettes, attack contacts, replay and resting poses',async()=>{
  const art=stage(),map=board(name);
  const units=[...patrol,{id:'mara',side:'hero'},{id:'worker',side:'neutral'}];
  const all=await makeFoes(art,map,{units});
  assert.deepEqual(Object.keys(all),actors);
  assert.equal(art.actors.children.length,3);
  let triangles=0,draws=0;
  for(const [i,id] of actors.entries()){
   const a=all[id];
   assert.equal(a.type,types[i]);
   const budget=inspect(a,art);
   triangles+=budget.tris;draws+=budget.draws;
   const idle=sample(a,1.2);
   const box=new Box3().setFromObject(a.root,true);
   assert.ok(box.max.y>.91&&box.max.y<1.91&&box.min.y>-.005,a.type+' standing height');
   assert.ok(box.max.x-box.min.x<1.39,a.type+' lane width');
   assert.notDeepEqual(sample(a,1.2,{phase:.62}),idle);
   for(const state of [{move:.71},{hit:1},{guard:1},{attack:.25},{attack:.52}])
    assert.notDeepEqual(sample(a,1.2,state),idle);
   assert.deepEqual(sample(a,1.2,{attack:1}),idle);
   const impact=sample(a,1.7,{attack:.52}),contact=a.contact();
   for(const fall of [.22,.62,.82,.93,1]){
    sample(a,1.81,{fall});
    const resting=new Box3().setFromObject(a.root,true);
    assert.ok(resting.min.y>-.01,a.type+' passed through the floor');
    if(fall===1)assert.ok(resting.max.y<box.max.y-.13,a.type+' failed to settle');
   }
   assert.deepEqual(sample(a,7.1,{fall:1}),sample(a,1.2,{fall:1}),a.type+' still moving after collapse');
   assert.deepEqual(sample(a,1.7,{attack:.52}),impact);
   assert.deepEqual(a.contact(),contact);
   assert.deepEqual(sample(a,5.7,{move:1,reduce:true}),sample(a,1.2,{reduce:true}));
   a.root.position.set(...map.point(map.spawn[id]));
   a.root.rotation.y=.76;
   a.root.updateMatrix();
   const expected=new Vector3(...contact).applyMatrix4(a.root.matrix);
   sample(a,1.7,{attack:.52});
   assert.ok(new Vector3(...a.contact()).distanceTo(expected)<1e-8,a.type+' world contact');
  }
  assert.ok(triangles<145000&&draws<=46,name+' patrol exceeded budget');
  assert.equal(art.paint.transparent,false);
 });
}

test('Lantern foe construction follows the actual roster and leaves the firebird to its own rig',async()=>{
 const art=stage();
 const group=await makeFoes(art,board('quarry'),{units:patrol.slice(1,2)});
 assert.deepEqual(Object.keys(group),['mire']);
 const boss=await makeFoes(art,{id:'firebird',boss:true},{units:patrol});
 assert.deepEqual(boss,{});
 assert.equal(art.actors.children.length,1);
});

test('Act IV animal pupils are visible under the crest and horns at both three-quarter angles',async()=>{
 // Landmarks are in the moving skull, not in world space. Only a clear
 // ray to dark enamel counts, so a gilded lid or swept horn fails the test.
 const landmarks={
  bull:['Brow',.124,.065,.210],
  wolf:['Brow',.081,.049,.217],
  crane:['Crimson poll',.091,.072,.111],
  eel:['Antennae',.142,.063,.166]
 };
 for(const [id,roles] of Object.entries(patrols)){
  const art=stage();
  art.paint.side=DoubleSide;
  const units=patrol.filter((_,i)=>roles[i] in landmarks);
  for(const a of Object.values(await makeFoes(art,board(id),{units}))){
   const [name,x,y,z]=landmarks[a.type];
   const skull=a.root.getObjectByName(name);
   for(const attack of [0,.52])for(const side of [-1,1]){
    sample(a,.68,{attack});
    const target=skull.localToWorld(new Vector3(side*x,y,z));
    const origin=skull.localToWorld(new Vector3(side*(x+.85),y+.21,z+1));
    const hit=new Raycaster(origin,target.sub(origin).normalize()).intersectObject(a.root)[0];
    const label=a.type+' side '+side+' attack '+attack;
    assert.equal(hit?.object.name,name,label);
    const {surface,pigment}=skull.geometry.attributes;
    assert.equal(surface.getX(hit.face.a),ENAMEL,label);
    assert.ok(new Vector3().fromBufferAttribute(pigment,hit.face.a).length()<.19,label);
   }
  }
 }
});
