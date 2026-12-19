import {test} from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';

test('Varda has seven distinct story surveys and three contracts',()=>{
 assert.deepEqual(ids,['feast','witness','dye','cistern','glass','hospice','lastkey','courier','salvage','toll']);
 assert.deepEqual(ids.filter(id=>board(id).contract),['courier','salvage','toll']);
 assert.equal(new Set(ids.map(id=>board(id).plan.join('/'))).size,10);
 assert.throws(()=>board('constructor'),RangeError);
 assert.throws(()=>board('gate'),RangeError);
});

for(const id of ids)test('Varda · '+id+' has connected, reversible paths to all landings',()=>{
 const map=board(id);
 assert.equal(map,board(id));
 assert.ok(Object.isFrozen(map));
 assert.equal(map.cells.length,new Set(map.cells.map(c=>c.id)).size);
 assert.equal(map.goal,map.goals.at(-1));
 assert.equal(map.home,map.spawn.mara);
 assert.equal(map.spawn.ivo,map.party[0]);
 assert.equal(map.spawn.sela,map.party[1]);
 assert.equal(map.boss,id==='lastkey');
 const spawns=[...Object.values(map.spawn),...map.evacuees];
 assert.equal(spawns.length,new Set(spawns).size);
 for(const at of [...spawns,...map.goals,...map.controls,...map.charge,...map.bridges])assert.ok(map.cell(at),at);
 const seen=new Set([map.home]);
 for(const at of seen){
  const tile=map.cell(at);
  assert.ok(Object.isFrozen(tile));
  assert.ok(Object.isFrozen(tile.links));
  assert.equal(map.plan[tile.row].length,map.width);
  assert.equal(map.plan[tile.row][tile.col],tile.glyph);
  assert.deepEqual(map.point(at),[tile.x,tile.y,tile.z]);
  assert.ok(tile.p.every(Number.isFinite));
  for(const near of tile.edges){
   assert.equal(map.dist(at,near),1);
   assert.ok(map.cell(near).edges.includes(at));
   const [dx,dz]=[Math.round(Math.sin(map.aim(at,near))),Math.round(Math.cos(map.aim(at,near)))];
   assert.equal(map.near(at,dx,dz),near);
  }
  for(const near of tile.links){
   assert.ok(tile.edges.includes(near));
   assert.ok(map.cell(near).links.includes(at));
   if(Math.abs(map.elevation(at,near))>1)assert.ok(map.stair(at,near));
   seen.add(near);
  }
 }
 assert.equal(seen.size,map.cells.length);
 for(const [lo,hi] of map.stairs){
  assert.ok(map.cell(lo).links.includes(hi),lo+' to '+hi);
  assert.ok(map.elevation(lo,hi)<0);
 }
 for(const at of map.bridges)assert.equal(map.cell(at).kind,'bridge');
 for(const at of map.goals)assert.equal(map.cell(at).kind,'beacon');
 if(!map.boss)assert.equal(map.cell(map.rune).kind,'rune');
});

test('The Last Key preserves every foreshore anchor, crossing and lane of the charge',async()=>{
 const {board:source}=await import('./dist/shrine/foreshore-bridge.mjs');
 const {paths}=await import('./dist/shrine/foreshore-orders-grid.mjs');
 const map=board('lastkey');
 assert.deepEqual(map.cells.map(({id,p})=>({id,p})),source.cells);
 const {archer:ivo,mage:sela,...spawn}=source.spawn;
 assert.deepEqual(map.spawn,{...spawn,ivo,sela});
 for(const field of ['exit','controls','charge','evacuees'])assert.deepEqual(map[field],source[field]);
 for(const tile of map.cells){
  const adjacent=paths(source,tile.id,1,new Set());
  adjacent.delete(tile.id);
  assert.deepEqual(new Set(tile.links),new Set(adjacent.keys()));
 }
});

test('Varda builds reversible timber spans and keeps distant fixtures readable at the opening angle',async()=>{
 const [{Group,Vector3},{buildLand}]=await Promise.all([
  import('./dist/shrine/vendor/three.module.min.js'),import('./dist/varda/land.mjs')
 ]);
 const view={look:[0,1,0],pitch:.502,yaw:-.367,span:15.26};
 for(const id of ['feast','hospice','toll']){
  const u=Object.fromEntries(['sea','climate','horizon','deepTint','shoalTint','flame','beacon'].map(k=>[k,{value:new Vector3()}]));
  u.sea.value=.032;
  const art={solids:new Group(),hidden:new Group(),u};
  const map=board(id),court=await buildLand(art,map);
  const initial={bells:[],broken:[]};
  court.update(1,initial,view,false);
  for(const at of map.goals){
   const name=id==='toll'?'Penny Gate':(id==='hospice'?'Infirmary':'Arch')+' · '+at;
   if(id==='toll')assert.ok(art.solids.getObjectByName('Spillway wheel · '+at)?.visible);
   assert.ok(art.solids.getObjectByName(name)?.visible,name);
  }
  let triangles=0;
  art.solids.traverse(obj=>{
   if(!obj.geometry)return;
   const {position,normal,pigment,surface}=obj.geometry.attributes;
   for(const a of [position,normal,pigment,surface])assert.equal(a.count,position.count,obj.name);
   assert.ok(Number.isFinite(obj.geometry.boundingSphere.radius),obj.name);
   triangles+=position.count/3;
  });
  assert.ok(triangles>10_000&&triangles<75_000,id+' '+triangles);
  const key=court.root.getObjectByName('Square key · B4');
  const flag=court.root.getObjectByName('Boat signal · B5');
  const initialKey=key?.rotation.z,initialFlag=flag?.position.y;
  const at=map.bridges[0],plank=art.solids.getObjectByName('Timber · '+at);
  assert.equal(plank.position.y,map.cell(at).y);
  court.update(3,{bells:map.controls,broken:[at]},view,true);
  assert.equal(plank.visible,false);
  assert.ok(plank.position.y<0);
  if(id==='feast')assert.notEqual(key.rotation.z,initialKey);
  if(id==='hospice'){
   assert.ok(court.root.getObjectByName('Rescue sheet · B5').visible);
   assert.ok(flag.position.y>initialFlag+.4);
  }
  court.update(2,initial,{...view,yaw:2.8},false);
  assert.equal(plank.visible,true);
  assert.equal(plank.position.y,map.cell(at).y);
  if(id==='hospice')assert.equal(court.root.getObjectByName('Rescue sheet · B5').visible,false);
  assert.equal(key?.rotation.z,initialKey);
  assert.equal(flag?.position.y,initialFlag);
 }
});
