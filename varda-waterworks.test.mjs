import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {MOSAIC,GLOW} from './dist/shrine/forge.mjs';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

const wide={look:[0,1.7,0],yaw:-.367,pitch:.502,span:18};
const opening=(to,progress)=>({event:{kind:'ring',order:'beacon',to},progress});
const almost=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

function clearsTerrace(building,finish,tile){
 const {surface,position}=building.geometry.attributes;
 let low=Infinity;
 for(let i=0;i<position.count;i++)if(surface.getX(i)===finish)
  low=Math.min(low,position.getY(i));
 assert.ok(Number.isFinite(low)&&low+building.position.y>tile.y,building.name+' must clear '+tile.id);
}

async function studio(id,legacy=false){
 const map=board(id,legacy),u={grain:{value:null}};
 for(const key of ['sea','night','climate','beacon'])u[key]={value:0};
 for(const key of ['flame','horizon','deepTint','shoalTint'])u[key]={value:new Vector3()};
 const art={u,solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial()};
 const {root,update}=await buildLand(art,map);
 function draw(state={},clip=null,still=false,time=1.91,view=wide){
  update(time,state,view,still,clip);
  root.updateMatrixWorld(true);
 }
 draw();
 return {map,u,draw,get:name=>root.getObjectByName(name)};
}

for(const legacy of [true,false])test('The aqueduct follows the water level and releases only the selected race on survey '+(legacy?1:2),async()=>{
 const {map,u,get,draw}=await studio('cistern',legacy);
 const [west,east,centre]=map.goals;
 const race=get('High race · '+west),other=get('High race · '+east),rotor=get('Seven spokes · '+west);
 const jet=get('Spillway · '+west),outlet=get('Great outlet'),shutter=get('Outlet grate');
 const rest=rotor.rotation.z,start=race.scale.x,gate=shutter.position.y;
 assert.ok(get('Pressure house · '+west).visible&&get('Pressure house · '+east).visible);
 assert.ok(get('Cistern vaults').visible&&jet.visible&&!outlet.visible);
 clearsTerrace(get('Cistern vaults'),MOSAIC,map.cell('G1'));
 assert.ok(rotor.getWorldPosition(new Vector3()).y>map.cell('C2').y);
 almost(gate,map.cell(centre).y-.111);
 draw({},opening(west,.661));
 assert.ok(rotor.rotation.z!==rest&&race.scale.x>start);
 almost(other.scale.x,start);
 draw({bells:[west]});
 assert.ok(!jet.visible&&get('Spillway · '+east).visible);
 draw({bells:[west]},{event:{kind:'storm',order:'spill',from:west,to:east},progress:.5});
 assert.ok(jet.visible&&jet.scale.x>1);
 draw({bells:[west,east]});
 assert.ok(!jet.visible&&!outlet.visible);
 u.sea.value=.335;
 draw({bells:map.controls},null,true);
 assert.ok(outlet.visible&&shutter.position.y<0);
 for(const stream of [race,other,outlet]){
  const y=stream.position.y;
  almost(stream.localToWorld(new Vector3(0,-y,0)).y,u.sea.value);
 }
 const still=rotor.rotation.z;
 draw({bells:map.controls},null,true,655);
 almost(rotor.rotation.z,still);
 draw();
 assert.ok(jet.visible&&!outlet.visible);
 almost(shutter.position.y,gate);almost(rotor.rotation.z,rest);
});

for(const legacy of [true,false])test('A crane aligns the hook, hoists each of the three loads and parks without drift on survey '+(legacy?1:2),async()=>{
 const {map,get,draw}=await studio('salvage',legacy);
 const dock=get('Half-built keel');
 assert.ok(dock.visible);
 const bell=get('Shipwright’s pennant'),start=bell.position.y;
 draw({},opening(map.goals[0],.849));
 assert.ok(Math.abs(bell.rotation.z)>.3&&bell.position.y>start);
 draw({bells:[map.goals[0]]},opening(map.goals[0],.849),true);
 almost(bell.rotation.z,0);almost(bell.position.y,start+.603);
 draw();
 almost(bell.rotation.z,0);almost(bell.position.y,start);
 const starts=map.goals.map(id=>get(map.cell(id).name).position.clone());
 for(const [i,id] of map.goals.entries()){
  const side=i===2?1:-1,hook=get('Hoist hook · '+side),jib=get('Slewing jib · '+side);
  const load=get(map.cell(id).name),line=get('Hoist cable · '+side);
  const rest=jib.rotation.y;
  const positions=[];
  for(const t of [.354,.48,.537,.64,.74,.873]){
   draw({},opening(id,t));
   const eye=hook.localToWorld(new Vector3(0,-.19,0));
   almost(eye.x,load.position.x);almost(eye.z,load.position.z);
   almost(eye.y-load.position.y,i===0?.391:.302);
   assert.ok(line.scale.y>0);
   positions.push(load.position.clone());
  }
  assert.ok(positions[2].y>map.cell('E1').y+.86);
  draw({bells:[id]});
  almost(jib.rotation.y,rest);
  assert.ok(load.visible&&load.position.z<-4.46&&load.position.y>map.cell('E1').y);
  draw({bells:[id]},opening(id,.64));
  assert.deepEqual(load.position,positions[3]);
  draw();
  assert.deepEqual(load.position,starts[i]);
 }
 draw({bells:map.goals.slice(0,2)},null,true,1);
 const first=get(map.cell(map.goals[0]).name),second=get(map.cell(map.goals[1]).name);
 assert.ok(first.position.distanceTo(second.position)>.83);
 assert.deepEqual(get(map.cell(map.goals[2]).name).position,starts[2]);
});

for(const legacy of [true,false])test('The captain releases the coin and the ferry clears the gate on survey '+(legacy?1:2),async()=>{
 const {map,get,draw,u}=await studio('toll',legacy);
 const coin=get('Penny keystone'),grate=get('Portcullis'),boat=get('Ferry'),scale=get('Customs balance');
 const locked=coin.rotation.z,angle=scale.rotation.z,start=boat.position.z;
 assert.ok(get('Penny Gate').visible&&get('Customs House').visible&&get('The boat scales').visible);
 clearsTerrace(get('Customs House'),GLOW,map.cell('K1'));
 draw({},null,false,1,{...wide,yaw:Math.PI});
 assert.equal(get('Penny Gate').visible,false);
 const defeated={units:[{id:'mire',hp:0}]};
 draw(defeated);
 assert.ok(get('Penny Gate').visible);
 assert.ok(coin.rotation.z>locked&&angle>scale.rotation.z);
 almost(boat.position.z,start);
 u.sea.value=.335;
 const barZ=grate.getWorldPosition(new Vector3()).z;
 for(let i=0;i<=32;i++){
  draw(defeated,opening(map.goal,i/32));
  const hull=new Box3().setFromObject(boat,true);
  if(barZ>=hull.min.z&&barZ<=hull.max.z)
   assert.ok(grate.position.y-.086>hull.max.y,'blocked passage at '+i+'/32');
 }
 draw({bells:map.controls},null,true,1);
 assert.ok(boat.position.z<barZ-1.31&&grate.position.y>1.44);
 draw();
 almost(grate.position.y,.073);almost(boat.position.z,start);almost(coin.rotation.z,locked);
});
