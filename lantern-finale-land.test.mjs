import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3,Triangle,Box3} from './dist/shrine/vendor/three.module.min.js';
import {finalIds,finalBoard} from './dist/lantern/finale-maps.mjs';
import {buildLand,vista} from './dist/lantern/finale-land.mjs';

const front={look:[0,2,0],yaw:-.367,pitch:.502,span:16};
const positions={
 rampart:['F12','F3','E3','G3','E3','G3'],
 seedvault:['H9','H3','G3','I3','B6','N6'],
 daybreak:['H10','H3','G3','I3','D5','L5']
};

test('Act V follows one keeper and a pair of supports across three districts',()=>{
 assert.deepEqual(finalIds,Object.keys(positions));
 assert.throws(()=>finalBoard('constructor'),RangeError);
 assert.throws(()=>finalBoard('quarry'),RangeError);
 assert.equal(new Set(finalIds.map(id=>finalBoard(id).plan.join('/'))).size,3);
});

for(const id of finalIds)test(id+' · raised routes to Dask and both objectives',()=>{
 const b=finalBoard(id),p=b.spawn;
 assert.equal(b,finalBoard(id));
 assert.ok(Object.isFrozen(b));
 assert.deepEqual([p.mara,p.boss,p.left,p.right,...b.controls],positions[id]);
 assert.deepEqual(b.spawns,{boss:p.boss,left:p.left,right:p.right});
 assert.equal(new Set(Object.values(p)).size,6);
 assert.deepEqual(b.party,[p.ivo,p.sela]);
 assert.equal(b.cell(b.rune).kind,'rune');
 assert.equal(b.near(p.boss,-1,0),p.left);
 assert.equal(b.near(p.boss,1,0),p.right);
 assert.ok(b.cell(p.left).y===b.cell(p.boss).y&&b.cell(p.right).y===b.cell(p.boss).y);
 const reach=blocked=>{
  const seen=new Set([b.home]);
  for(const key of seen)for(const next of b.cell(key).links)if(!blocked.includes(next))seen.add(next);
  return seen;
 };
 assert.equal(reach([]).size,b.cells.length);
 const dry=reach([...Object.values(b.spawns),...b.pools]);
 for(const target of [...b.controls,...Object.values(b.spawns)])assert.ok(b.cell(target).links.some(p=>dry.has(p)),target);
 for(const tile of b.cells){
  assert.equal(b.cell(tile.id),tile);
  assert.ok(Object.isFrozen(tile)&&Object.isFrozen(tile.links));
  assert.equal(b.plan[tile.row].length,b.width);
  assert.equal(b.plan[tile.row][tile.col],tile.glyph);
  assert.equal(b.coords(tile.col,tile.row),tile.id);
  assert.deepEqual(b.point(tile.id),[tile.x,tile.y,tile.z]);
  assert.ok(tile.name&&tile.p.every(Number.isFinite));
  for(const key of tile.links){
   assert.ok(tile.edges.includes(key));
   assert.ok(b.cell(key).links.includes(tile.id));
   assert.equal(b.dist(tile.id,key),1);
   assert.ok(Math.abs(b.elevation(tile.id,key))<=2);
   if(Math.abs(b.elevation(tile.id,key))>1)assert.ok(b.stair(key,tile.id));
  }
 }
 for(const [a,c] of b.stairs){
  assert.ok(b.cell(a).links.includes(c));
  assert.ok(b.elevation(a,c)<0);
 }
 if(id==='seedvault'){
  assert.equal(b.ferries.length,2);
  for(const [i,ferry] of b.ferries.entries()){
   assert.equal(ferry.length,6);assert.ok(ferry.includes(b.controls[i]));
   for(const key of ferry)assert.equal(b.cell(key).level,2);
  }
 }
});

const base={round:1,units:['left','right'].map(id=>({id,hp:19,max:19})),bells:[],broken:[],tide:0};
const clip=(kind,progress,to)=>({event:{kind,to},progress});
const rear={...front,yaw:front.yaw+Math.PI};
const profile={
 rampart:'Keeper’s balance · left',seedvault:'Rose of the granary · 1',daybreak:'Weir · -1'
};

// Test the geometry in the player's standing space. A wall can be adjacent
// to a boot, but the flights, chains, lamps and sluices must clear the torso.
function clearance(root,b){
 const tri=new Triangle(),box=new Box3(),body=new Box3();
 const x0=(b.width-1)/2,z0=(b.height-1)/2,w=.211;
 root.traverseVisible(o=>{
  if(!o.isMesh||o.name.startsWith('Threshing wind'))return;
  const p=o.geometry.attributes.position;
  for(let j=0;j<p.count;j+=3){
   tri.a.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
   tri.b.fromBufferAttribute(p,j+1).applyMatrix4(o.matrixWorld);
   tri.c.fromBufferAttribute(p,j+2).applyMatrix4(o.matrixWorld);
   box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
   for(let x=Math.ceil(box.min.x+x0-w);x<=box.max.x+x0+w;x++)
    for(let z=Math.ceil(box.min.z+z0-w);z<=box.max.z+z0+w;z++){
     const t=b.cell(b.coords(x,z));
     if(!t||box.max.y<t.y+.25||box.min.y>t.y+2.12)continue;
     body.min.set(t.x-w,t.y+.25,t.z-w);
     body.max.set(t.x+w,t.y+2.12,t.z+w);
     assert.ok(!body.intersectsTriangle(tri),o.name+' intersects '+t.id);
    }
  }
 });
}

for(const id of finalIds)test(id+' · continuous landscape, reversible machinery and cutaways',async()=>{
 const b=finalBoard(id),state=structuredClone(base);
 const uniforms='horizon deepTint shoalTint flame eye climate sea beacon grain night veil tide viewport atlas mirror';
 const u=Object.fromEntries(uniforms.split(' ').map(k=>[k,{value:new Vector3()}]));
 const art={solids:new Group(),hidden:new Group(),u,paint:new MeshBasicMaterial()};
 const land=await buildLand(art,b);
 const find=k=>land.root.getObjectByName(k)??art.hidden.getObjectByName(k);
 const draw=(t,s=state,e=null,reduce=false,v=front)=>{
  land.update(t,s,v,reduce,e);land.root.updateMatrixWorld(true);
 };
 draw(2.36);
 clearance(land.root,b);
 assert.equal(land.root.parent,art.solids);
 assert.ok(vista(b).every(Number.isFinite)&&vista(b)[1]>b.cell(b.spawn.boss).y+2.9);
 const landmark=find(profile[id]);
 assert.ok(landmark.visible,'front landmark');
 draw(2.36,state,null,false,rear);
 assert.ok(!landmark.visible,'rear cutaway');
 draw(2.36);
 assert.ok(landmark.visible,'restored');
 let triangles=0,objects=0;
 for(const root of [land.root,art.hidden])root.traverse(node=>{
  if(!node.isMesh)return;
  const g=node.geometry;
  objects++;triangles+=(g.index??g.attributes.position).count/3;
  if(g.index)assert.ok(g.index.count%3===0&&g.index.array.every(n=>n<g.attributes.position.count),node.name);
  for(const [key,a] of Object.entries(g.attributes)){
   assert.equal(a.count,g.attributes.position.count,node.name+' '+key);
   assert.ok(a.array.every(Number.isFinite),node.name+' '+key);
  }
 });
 assert.ok(triangles>25000&&triangles<75000,triangles+' triangles');
 assert.ok(objects<38,objects+' mesh batches');
 if(id==='rampart'){
  const left=find('Steelyard · left'),right=find('Steelyard · right');
  const zero=[left.rotation.z,right.rotation.z];
  draw(2.36,{...state,units:[{id:'left',hp:0,max:19}]});
  assert.ok(left.rotation.z<zero[0]-.32);
  assert.equal(right.rotation.z,zero[1]);
  draw(2.36);assert.equal(left.rotation.z,zero[0]);
  draw(0,state,null,true);const still=left.rotation.z;
  draw(9,state,null,true);assert.equal(left.rotation.z,still);
  assert.equal(find('Threshing wind · 0').visible,false);
 }else if(id==='seedvault'){
  const group=find('Ferry families · B6'),other=find('Ferry families · N6');
  const initial=group.position.z;
  assert.equal(other.position.z,initial);
  draw(4,state,clip('beacon',.45,'B6'));
  const waiting=group.position.z;
  assert.ok(waiting>initial&&waiting<-1.7);
  draw(4,{...state,bells:['B6']});
  clearance(land.root,b);
  assert.equal(other.position.z,initial);
  assert.ok(group.position.z>waiting&&group.position.z<-1.51);
  assert.ok(find('Rescue pennant · B6').visible&&!find('Rescue pennant · N6').visible);
  assert.ok(find('Ferry lines · B6').rotation.x>1);
  assert.equal(find('Ferry lines · N6').rotation.x,0);
  draw(4);assert.equal(group.position.z,initial);
  draw(4,state,null,true);const y=find('Bucket chain · 1').position.y;
  draw(17,state,null,true);assert.equal(find('Bucket chain · 1').position.y,y);
 }else{
  // At every bearing the sky must be behind the entire city, including
  // the sunrise. Slicing through just one dome leaves a floating outline.
  const sky=find('Beyond the spillway'),radius=Math.hypot(sky.position.x,sky.position.z);
  const vertex=new Vector3();
  for(const name of ['First light over the wards','High bank · 1','High bank · -1','The empty ovens · 1','The empty ovens · -1']){
   const piece=find(name),p=piece.geometry.attributes.position;
   for(let j=0;j<p.count;j++){
    vertex.fromBufferAttribute(p,j).applyMatrix4(piece.matrixWorld);
    assert.ok(Math.hypot(vertex.x,vertex.z)<radius,name);
   }
  }
  const gate=find('River shutter · -1'),drum=find('Broken drum · 1');
  const river=find('Spillway rising'),corn=find('Corn over the apron'),seeds=find('Winter wheat');
  assert.ok(!river.visible&&!corn.visible&&!seeds.visible);
  draw(5,state,clip('breach',.65));
  assert.ok(gate.position.y<0&&drum.rotation.z<0);
  assert.ok(river.visible&&!corn.visible&&!seeds.visible);
  draw(5,state,clip('win',.49));
  assert.ok(corn.visible&&seeds.visible);
  const range=corn.geometry.drawRange.count;
  assert.ok(range>0&&range<corn.geometry.index.count);
  const won={...state,result:'win'};
  draw(5,won);
  assert.equal(corn.geometry.drawRange.count,corn.geometry.index.count);
  for(const o of [river,corn,seeds])assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  draw(0,won,null,true);
  const frozen=seeds.geometry.attributes.position.array.slice();
  draw(8,won,null,true);
  assert.deepEqual(seeds.geometry.attributes.position.array,frozen);
  draw(2.36);
  assert.equal(gate.position.y+0,0);
  assert.ok(!river.visible&&!corn.visible&&!seeds.visible);
 }
 assert.deepEqual(state,base);
});
