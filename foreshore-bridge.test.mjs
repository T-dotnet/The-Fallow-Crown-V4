import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {group,TAU,sin,cos} from './dist/shrine/forge.mjs';
import {build,board} from './dist/shrine/foreshore-bridge.mjs';

const cells=new Map(board.cells.map(({id,p})=>[id,p]));
const starts=[...Object.values(board.spawn),...board.evacuees];
const goals=[...board.controls,board.exit];
function reachable(start,avoid=[]){
 const seen=new Set([start]);
 for(const id of seen){
  const [x,y,z]=cells.get(id);
  for(const [next,[a,b,c]] of cells){
   if(Math.abs(x-a)+Math.abs(z-c)!==1||avoid.includes(next))continue;
   assert.ok(Math.abs(y-b)<=.7,id+' to '+next);
   seen.add(next);
  }
 }
 return seen;
}
test('Both patients can reach the west chapel without entering the two-wide charge',()=>{
 assert.equal(cells.size,117);
 assert.equal(new Set([...starts,...goals]).size,starts.length+goals.length);
 for(const id of [...starts,...goals,...board.charge])assert.ok(cells.has(id),id);
 assert.equal(reachable(board.spawn.mara).size,cells.size);
 for(const id of board.evacuees)assert.ok(reachable(id,board.charge).has(board.exit));
 for(const id of board.controls)assert.ok(reachable(board.spawn.mara,board.charge).has(id));
 const [x,,z]=cells.get(board.spawn.boss);
 assert.equal(board.charge.length,8);
 for(const [i,id] of board.charge.entries()){
  const [a,,c]=cells.get(id);
  assert.equal(a,x+(i%2)-1);
  assert.equal(c,z+1+Math.floor(i/2));
 }
});

const u={};
for(const name of ['horizon','deepTint','shoalTint','flame','eye'])u[name]={value:new Vector3()};
for(const name of ['climate','sea','beacon','grain','night','veil','tide','viewport','atlas','mirror'])u[name]={value:0};
const art={solids:group(),hidden:group(),actors:group(),paint:new MeshBasicMaterial({side:DoubleSide}),u};
const scene=build(art);
const get=name=>art.solids.getObjectByName(name);

test('The bridge and storm have finite vertices and fit the theatre budget',()=>{
 let faces=0;
 for(const layer of [art.solids,art.hidden])layer.traverse(obj=>{
  if(!obj.geometry)return;
  const g=obj.geometry;
  assert.ok(g.attributes.position.array.every(Number.isFinite),obj.name);
  faces+=(g.index?.count||g.attributes.position.count)/3;
 });
 assert.ok(faces<350000,faces+' faces');
});

test('Each royal key winds independently, holds, and resets after replay',()=>{
 scene.tick(0,board.view,false,{});
 const [left,right]=board.controls;
 const key=id=>get('Royal key '+id).rotation.z;
 const leftAtRest=key(left),rightAtRest=key(right);
 scene.tick(1,board.view,false,{action:'interact',targets:[left],progress:.48});
 const middle=key(left);
 assert.notEqual(middle,leftAtRest);
 assert.equal(key(right),rightAtRest);
 assert.ok(!get('Open lock '+left).visible);
 scene.tick(2,board.view,false,{done:[left]});
 const open=key(left);
 assert.notEqual(open,middle);
 assert.ok(get('Open lock '+left).visible);
 assert.ok(!get('Open lock '+right).visible);
 assert.ok(get('Chain and pin '+left).scale.y<1);
 scene.tick(9,board.view,true,{done:[left,right]});
 assert.equal(key(left),open);
 assert.ok(get('Open lock '+right).visible);
 const flag=get('Varda in the rain').geometry.attributes.position;
 const resting=flag.array.slice();
 scene.tick(32,board.view,true,{});
 assert.deepEqual(flag.array,resting);
 assert.equal(key(left),leftAtRest);
 assert.equal(key(right),rightAtRest);
 assert.equal(get('Chain and pin '+left).scale.y,1);
});

test('The roofs part for the reverse view and return without hiding the landings',()=>{
 const west=get('Chapel of the first rain'),east=get('Chapel of the living sovereign');
 for(const turn of [0,.5,1]){
  const view={...board.view,yaw:board.view.yaw+TAU*turn};
  scene.tick(1.63,view,false,{});
  assert.equal(west.visible,turn!==.5);
  assert.equal(east.visible,turn!==.5);
  assert.ok(get('West landing').visible&&get('East landing').visible);
  art.solids.updateMatrixWorld(true);
  const direction=new Vector3(sin(view.yaw)*cos(view.pitch),sin(view.pitch),cos(view.yaw)*cos(view.pitch));
  for(const id of [...starts,...goals]){
   const origin=new Vector3(...cells.get(id));
   origin.y+=.969;
   const ray=new Raycaster(origin,direction),hits=[];
   art.solids.traverseVisible(obj=>{if(obj.isMesh)obj.raycast(ray,hits)});
   assert.equal(hits.length,0,id+' hidden by '+hits[0]?.object.name);
  }
 }
});

test('The opening camera sees the charge and crank plates over the course of the turn',()=>{
 const {yaw,pitch}=board.view;
 const direction=new Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 for(const done of [[],board.controls]){
  scene.tick(2.4,board.view,false,{done});
  art.solids.updateMatrixWorld(true);
  for(const id of [...board.charge,...goals]){
   const origin=new Vector3(...cells.get(id));
   origin.y+=.046;
   const ray=new Raycaster(origin,direction),hits=[];
   art.solids.traverseVisible(obj=>{if(obj.isMesh)obj.raycast(ray,hits)});
   assert.equal(hits.length,0,id+' covered by '+hits[0]?.object.name);
  }
 }
});
