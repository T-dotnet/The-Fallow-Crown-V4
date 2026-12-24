import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {buildLand} from './dist/varda/land.mjs';
import {buildHour} from './dist/varda/land-hour.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';

const front={look:[0,2,0],yaw:-.367,pitch:.69,span:14.65};
const paint=new MeshBasicMaterial();
const {root,update}=buildHour(new Group(),paint);
const item=name=>root.getObjectByName(name);
const idle={round:1,bells:[]};
const key=item('The sovereign’s hour'),pointer=item('Veyra’s decree');
const angle=id=>item('Lock ring · '+id).rotation.z;
const wing=id=>item('Feathered brake · '+id).rotation.z;
const pose=()=>[key.rotation.z,pointer.rotation.z,angle('D6'),angle('M7'),wing('D6'),wing('M7')];

test('The eight watches clear the entire playable bridge, including each hinged feather',()=>{
 const deck=board('lastkey'),north=Math.min(...deck.cells.map(c=>c.z))-.5;
 const meshes=[];
 root.traverse(o=>{if(o.geometry)meshes.push(o)});
 let total=0;
 for(const mesh of meshes){
  const {attributes:g}=mesh.geometry;
  assert.equal(mesh.material,paint);
  for(const a of Object.values(g)){
   assert.equal(a.count,g.position.count);
   assert.ok(a.array.every(Number.isFinite),mesh.name);
  }
  total+=g.position.count/3;
 }
 assert.ok(total>10000&&total<25000,total+' triangles');
 assert.ok(meshes.length<10,meshes.length+' draws');
 // Every point, including the bottom of the tilted rim, stays beyond
 // the north edge. From the opposite bank the complete clock cuts away.
 const p=new Vector3();
 for(let i=0;i<=8;i++){
  const state={round:i||1,bells:i>4?['D6']:[]};
  update(i*.73,state,front,false,{event:{kind:'ring',to:'M7'},progress:i/8});
  assert.ok(root.visible);
  root.updateMatrixWorld(true);
  let peak=0,nearest=-Infinity;
  for(const mesh of meshes){
   const a=mesh.geometry.attributes.position;
   for(let j=0;j<a.count;j++){
    p.fromBufferAttribute(a,j).applyMatrix4(mesh.matrixWorld);
    peak=Math.max(peak,p.y);nearest=Math.max(nearest,p.z);
   }
  }
  assert.ok(peak>7.85&&peak<8.02,'north ray lost its skyline position');
  assert.ok(nearest<north,nearest+' projects onto the road');
  update(i,state,{...front,yaw:front.yaw+Math.PI},false);
  assert.ok(!root.visible);
 }
});

test('Turning one winch folds its own wing, and the other mechanism keeps running',()=>{
 const turn=progress=>update(2,idle,front,false,{event:{kind:'ring',order:'beacon',to:'D6'},progress});
 turn(0);const start=pose();
 turn(.5);const halfway=pose();
 assert.notEqual(halfway[2],start[2]);assert.notEqual(halfway[4],start[4]);
 assert.equal(halfway[3],start[3]);assert.equal(halfway[5],start[5]);
 turn(1);const closed=pose();
 assert.notEqual(halfway[2],closed[2]);
 update(2,{...idle,bells:['D6']},front,false);
 assert.deepEqual(pose(),closed);
 update(7,{done:['D6']},front,false);
 assert.equal(angle('D6'),closed[2]);assert.equal(wing('D6'),closed[4]);
 assert.notEqual(angle('M7'),closed[3]);assert.notEqual(wing('M7'),closed[5]);
 update(8,{bells:['M7','D6']},front,false);
 assert.equal(angle('D6'),-Math.PI/2);assert.equal(angle('M7'),Math.PI/2);
 turn(0);assert.deepEqual(pose(),start);
});

test('Both editions advance one ray per round, respond to Veyra and hold still with reduced motion',()=>{
 for(const edition of ['1','2']){
  const s=rules(board('lastkey'),edition).start(),before=structuredClone(s);
  update(4,s,front,true);const still=pose();
  const beat=order=>({event:{actor:'boss',kind:'slam',order},progress:.45});
  update(71,s,front,true,beat('charge'));assert.deepEqual(pose(),still);
  update(71,{...s,round:2},front,true);
  assert.ok(Math.abs(key.rotation.z-still[0]+Math.PI/4)<1e-8);
  update(4,s,front,false);const start=pose();
  update(4,s,front,false,beat('charge'));assert.notEqual(wing('M7'),start[5]);
  update(4,s,front,false,beat('decree'));assert.notEqual(pointer.rotation.z,start[1]);
  update(4,{...s,result:'win'},front,false);
  assert.equal(key.rotation.z,-Math.PI*2);
  update(4,s,front,false);assert.deepEqual(pose(),start);
  assert.deepEqual(s,before);
 }
});

test('The Last Key loads its dial alongside the original bridge controls',async()=>{
 const names='horizon deepTint shoalTint flame eye climate sea beacon grain night veil tide viewport atlas mirror';
 const u=Object.fromEntries(names.split(' ').map(k=>[k,{value:new Vector3()}]));
 const land=await buildLand({solids:new Group(),hidden:new Group(),paint,u},board('lastkey'));
 assert.equal(land.floor.name,'Granary Bridge');
 const find=k=>land.root.getObjectByName(k);
 land.update(1,idle,front,false);
 const before=find('Lock ring · M7').rotation.z;
 assert.ok(!find('Open lock M7').visible);
 land.update(1,{bells:['M7']},front,false);
 assert.ok(find('Open lock M7').visible);
 assert.notEqual(find('Lock ring · M7').rotation.z,before);
 assert.ok(!find('Open lock D6').visible);
 land.update(1,idle,front,false);
 assert.equal(find('Lock ring · M7').rotation.z,before);
});

test('A victory over a standing Veyra releases the hour with the clip, not after it',()=>{
 update(2,{...idle,result:'win'},front,false);
 const released=pose();
 const win=progress=>update(2,idle,front,false,{event:{kind:'win'},progress});
 win(0);const held=pose();
 update(2,idle,front,false);
 assert.deepEqual(pose(),held);
 win(1);
 pose().forEach((v,i)=>assert.ok(Math.abs(v-released[i])<1e-9,i+' still jumps'));
});
