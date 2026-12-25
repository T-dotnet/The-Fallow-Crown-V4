import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY} from './dist/shrine/forge.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {makeCrown} from './dist/lantern/crown.mjs';

const paint=new MeshBasicMaterial({side:DoubleSide});
async function cast(id){
 const board=finalBoard(id),solids=new Group();
 const model=await makeCrown({solids,paint},board);
 assert.equal(model.root.parent,solids);
 return {...model,board,rear:model.root.getObjectByName('Dam mechanism')};
}
function bounds(root){
 root.updateWorldMatrix(true,true);
 const box=new Box3(),p=new Vector3();
 root.traverseVisible(m=>{
  if(!m.isMesh)return;
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)box.expandByPoint(p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld));
 });
 return box;
}
function snapshot(root){
 root.updateWorldMatrix(true,true);
 const pose=[];
 root.traverseVisible(m=>{if(m.isMesh)pose.push([m.name,...m.matrixWorld.elements])});
 return pose;
}

for(const [i,id] of finalIds.entries()){
 test(id+' • the Keeper and his articulated machine fit the tactical survey',async()=>{
  const {root,rear,board,pose,dispose}=await cast(id);
  const box=bounds(root),size=box.getSize(new Vector3());
  assert.ok(Math.abs(size.x-[4.2,6,10][i])<.16);
  assert.ok(Math.abs(size.y-[3,4.2,6.3][i])<.1);
  assert.ok(box.min.y>=-.001);
  let calls=0,triangles=0;
  root.traverse(m=>{
   if(!m.isMesh)return;
   const {position,normal,surface,pigment}=m.geometry.attributes;
   triangles+=position.count/3;calls++;
   assert.ok(position.array.every(Number.isFinite)&&pigment.array.every(Number.isFinite));
   assert.equal(surface.count,position.count);
   for(let j=0;j<normal.count;j+=3){
    const l=Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j));
    assert.ok(l>.97&&l<1.03,m.name+' has a bad normal');
   }
  });
  assert.ok(triangles<76000&&calls<=50);
  assert.ok(root.getObjectByName('Oran Dask · the man behind the seal').geometry.attributes.surface.array.includes(ENEMY));
  assert.ok(root.getObjectByName(['Hospital rolls','Winding lever','Granary keys'][i]));
  const origin=board.point(board.spawn.boss);
  root.position.set(...origin);
  for(const side of ['left','right']){
   const anchor=root.getObjectByName(side+' support');
   assert.ok(anchor.getWorldPosition(new Vector3()).distanceTo(new Vector3(...board.point(board.spawn[side])))<.05);
  }
  pose(3,{view:{yaw:Math.PI,span:13}});
  assert.equal(rear.visible,false);
  assert.equal(root.getObjectByName('Master key').visible,true);
  pose(3,{view:{yaw:-.37,span:14}});
  assert.equal(rear.visible,true);
  assert.deepEqual(root.position.toArray(),origin);
  let released=false;
  const onDispose=()=>{released=true};
  paint.addEventListener('dispose',onDispose);
  dispose();
  paint.removeEventListener('dispose',onDispose);
  assert.equal(released,false);
 });

 test(id+' • independent strike, recoil, surrender and rewind',async()=>{
  const {root,pose,rear}=await cast(id);
  const west=root.getObjectByName('left support'),east=root.getObjectByName('right support');
  const key=root.getObjectByName('Master key');
  const raised=()=>key.getWorldPosition(new Vector3()).y;
  const initial=snapshot(root),atRest=raised();
  pose(0,{attack:.336,part:'left'});
  assert.ok(raised()>atRest+.1);
  assert.equal(west.getObjectByName('Hot strike seal').visible,true);
  assert.equal(east.getObjectByName('Hot strike seal').visible,false);
  const before=bounds(west).max.z;
  pose(0,{attack:.56,part:'left'});
  assert.ok(bounds(west).max.z>before+.37);
  const folded=west.getObjectByName('Burnished piston');
  pose(0,{left:0,right:1,health:.5});
  assert.ok(bounds(folded).max.y<.4);
  assert.ok(bounds(east).max.y>1.5);
  pose(0,{hit:1,part:'right'});
  assert.notDeepEqual(snapshot(root),initial);
  pose(0,{left:0,right:0,health:0,fall:1,breach:1});
  assert.ok(bounds(rear).min.y>=-.003);
  const vertex=new Vector3();
  rear.traverseVisible(m=>{
   if(!m.isMesh)return;
   const positions=m.geometry.attributes.position;
   for(let j=0;j<positions.count;j++){
    vertex.fromBufferAttribute(positions,j).applyMatrix4(m.matrixWorld);
    if(vertex.y<1.47)assert.ok(vertex.z< -2.35,m.name+' obstructs the rear flank');
   }
  });
  const face=root.getObjectByName('Oran Dask · the man behind the seal');
  assert.ok(bounds(face).max.y>1.42&&bounds(face).max.y<2.1);
  pose(17,{reduce:true});
  const still=snapshot(root);
  pose(201,{reduce:true});
  assert.deepEqual(snapshot(root),still);
  pose(0);
  assert.deepEqual(snapshot(root),initial);
 });
}

test('the Carmine train follows the Keeper’s shoulders when he bows in defeat',async()=>{
 const {root,pose}=await cast('daybreak');
 const train=root.getObjectByName('Carmine train').geometry;
 const forward=(low,high)=>{
  const p=train.attributes.position;
  let z=-Infinity;
  for(let i=0;i<p.count;i++)if(p.getY(i)>=low&&p.getY(i)<=high)z=Math.max(z,p.getZ(i));
  return z;
 };
 const rest=train.attributes.position.array.slice(),shoulders=forward(1.55,2),hem=forward(0,.4);
 const crest=()=>Math.max(...Array.from({length:train.attributes.position.count},(_,i)=>train.attributes.position.getY(i)));
 assert.ok(crest()<1.75,'the collar rests on his shoulders');
 pose(0,{fall:1,breach:1});
 assert.ok(forward(1.3,2)>shoulders+.25);
 assert.ok(crest()<1.82,'bowing does not lift the collar behind his head');
 assert.equal(forward(0,.4),hem);
 pose(0);
 assert.deepEqual(train.attributes.position.array,rest);
});

test('the paired doors open the full daybreak spillway beneath the last wheel',async()=>{
 const {rear,pose}=await cast('daybreak');
 const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1),0,1.062);
 for(const breach of [0,1,0]){
  pose(1,{breach});
  rear.updateWorldMatrix(true,true);
  for(let x=-3;x<=3;x++)for(let y=0;y<8;y++){
   ray.ray.origin.set(x*.23,.178+y*.21,-2.107);
   const hit=ray.intersectObject(rear).at(0);
   if(!breach)assert.match(hit?.object.name??'',/^(West|East) gate$/);
   else assert.equal(hit?.object.name,undefined);
  }
 }
});
