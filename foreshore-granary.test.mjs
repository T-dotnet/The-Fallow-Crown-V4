import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {board,build,dask} from './dist/shrine/foreshore-granary.mjs';

test('a company can reach both seed piers and all three locks on foot',()=>{
 const map=new Map(board.cells.map(c=>[c.id,c.p]));
 assert.equal(map.size,board.cells.length);
 for(const id of [...Object.values(board.spawn),...board.supplies,...board.flooded,...board.controls]){
  assert.ok(map.has(id),id+' has no landing');
 }
 const walk=new Set([board.spawn.mara]);
 for(const id of walk){
  const [x,y,z]=map.get(id);
  for(const [to,[a,b,c]] of map){
   if(Math.abs(x-a)+Math.abs(z-c)!==1)continue;
   assert.ok(Math.abs(y-b)<.7,'unclimbable step '+id+' to '+to);
   walk.add(to);
  }
 }
 assert.equal(walk.size,map.size);
 assert.equal(board.controls.length,3);
 assert.equal(board.supplies.length,2);
});

test('the Keeper gives the order, each crew departs its own jetty and the dam opens',()=>{
 const art={actors:new T.Group(),hidden:new T.Group(),solids:new T.Group(),paint:new T.MeshBasicMaterial({side:T.DoubleSide})};
 const place=build(art),keeper=dask(art);
 keeper.root.position.set(...board.cells.find(c=>c.id===board.spawn.boss).p);
 const wave=art.hidden.getObjectByName('The wave of wheat').material.uniforms;
 const boats=art.solids.getObjectsByProperty('name','Reedmarket grain ferry').map(obj=>obj.parent);
 assert.equal(boats.length,2);
 const key=keeper.root.getObjectByName('The master key');
 const cloak=keeper.root.getObjectByName('Scarlet mantle');
 const door=art.solids.getObjectByName('Granary of the Fallow Crown');
 const face=keeper.root.getObjectByName('Oran Dask · the man behind the seal');
 const river=art.hidden.getObjectByName('The wave of wheat').geometry;
 let triangles=0;
 for(const root of [art.solids,art.hidden,art.actors]){
  root.traverse(o=>{
   if(!o.geometry)return;
   const {position}=o.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite),o.name);
   triangles+=(o.geometry.index?.count??position.count)/3;
  });
 }
 assert.ok(triangles<350000,'granary scene exceeds the triangle budget');
 const sample=(action='',progress=0,done=[],t=2.1,reduce=false,view=board.view)=>{
  const state={action,progress,done,targets:[],result:action==='win'?'win':''};
  place.tick(t,view,reduce,state);keeper.tick(t,reduce,state);
  for(const node of [art.solids,art.actors,art.hidden]){
   node.updateMatrixWorld(true);
   node.traverse(obj=>assert.ok(obj.matrixWorld.elements.every(Number.isFinite),obj.name));
  }
  return {
   visible:river.drawRange.count,
   portrait:face.geometry.attributes.uv.getY(2),
   key:key.getWorldPosition(new T.Vector3()).toArray(),
   cape:cloak.geometry.attributes.position.array.slice(-90),
   boats:boats.map(b=>b.position.toArray()),
   surge:wave.surge.value,
   sluices:[wave.east.value,wave.west.value,wave.central.value]
  };
 };
 const still=sample(),order=sample('boss',.54);
 assert.ok(order.surge>.95&&order.key[1]>still.key[1]+.21);
 assert.notDeepEqual(order.cape,still.cape);
 assert.notEqual(order.portrait,still.portrait);
 assert.deepEqual(still.sluices,[0,0,0]);
 const west=sample('',0,[board.supplies[0],board.controls[0]]);
 assert.deepEqual(west.sluices,[1,0,0]);
 assert.ok(west.boats[0][2]>still.boats[0][2]+1);
 assert.deepEqual(west.boats[1],still.boats[1]);
 const win=sample('win',1,board.supplies);
 assert.deepEqual(win.sluices,[1,1,1]);
 assert.ok(win.boats[1][2]>still.boats[1][2]+1);
 assert.ok(win.visible>still.visible&&win.visible===river.index.count);
 assert.notEqual(order.portrait,win.portrait);
 assert.deepEqual(sample('boss',.54),order);
 assert.deepEqual(sample('',0,[],1,true),sample('',0,[],41,true));
 assert.ok(door.visible);
 sample('',0,[],2,false,{...board.view,yaw:Math.PI});
 assert.equal(door.visible,false);
 assert.equal(art.solids.getObjectByName('The public court').visible,true);
 // The roof, barrels and shore crew must leave clear centres on every
 // landing. The water and moving torrent are in the separate FX group.
 sample();
 const {yaw,pitch}=board.view;
 const forward=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 const ray=new T.Raycaster(new T.Vector3(),forward,.001,26);
 const surfaces=[];
 art.solids.traverseVisible(o=>{if(o.geometry)surfaces.push(o)});
 for(const {id,p} of board.cells){
  ray.ray.origin.set(p[0],p[1]+.101,p[2]);
  const hit=ray.intersectObjects(surfaces,false)[0];
  assert.ok(!hit,id+' covered by '+hit?.object?.name);
 }
});
