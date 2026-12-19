import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

// Geometry only. No renderer, GPU or wall clock is needed to check a clip.
async function district(id){
 const u=Object.fromEntries(['sea','climate','horizon','deepTint','shoalTint','flame','beacon']
  .map(key=>[key,{value:new Vector3()}]));
 u.sea.value=.032;
 const art={solids:new Group(),hidden:new Group(),u};
 const map=board(id),land=await buildLand(art,map);
 const find=name=>{
  const o=land.root.getObjectByName(name);
  assert.ok(o,name);
  return o;
 };
 const sample=(bells=[],{to,progress=.455,still=false,time=1.2,yaw=-.367}={})=>{
  const view={look:[0,1,0],pitch:.502,yaw,span:15.26};
  const clip=to?{event:{kind:'ring',order:'beacon',to},progress}:null;
  land.update(time,{bells,broken:[]},view,still,clip);
 };
 return {map,find,sample,sea:u.sea};
}

test('Winter Garden · each mirror winds one sun wheel, and the reverse view clears the ice',async()=>{
 const {map,find,sample}=await district('glass');
 const [west,east,gate]=map.goals;
 const wheel=id=>find('Sun wheel · '+id);
 const light=id=>find('Sunburst · '+id).scale.x;
 const weight=id=>find('Solar weight · '+id).position.y;
 const floe=find('Dam floe');
 sample();
 assert.ok(wheel(west).parent.visible&&wheel(east).parent.visible);
 const initial=light(west),high=weight(west),turn=wheel(west).rotation.z;
 sample([],{to:west});
 const halfway=light(west);
 assert.ok(halfway>initial&&halfway<1);
 assert.equal(light(east),initial);
 sample([west]);
 assert.equal(light(west),1);
 assert.ok(weight(west)<high-.5);
 assert.ok(Math.abs(wheel(west).rotation.z-turn)>2);
 assert.ok(floe.position.y===0);
 sample([west,east,gate]);
 assert.ok(floe.position.y<-5);
 sample([],{yaw:2.8});
 assert.ok(!floe.visible&&!wheel(west).parent.visible&&!wheel(east).parent.visible);
 sample([],{to:west});
 assert.equal(light(west),halfway);
 assert.ok(floe.position.y===0);
 sample([east],{still:true,time:5});
 const fixed=wheel(east).rotation.z;
 sample([east],{still:true,time:50});
 assert.equal(wheel(east).rotation.z,fixed);
});

test('Hospice · opening a ward lowers one basket to the tide and pays out the matching length of cable',async()=>{
 const {map,find,sample,sea}=await district('hospice');
 const read=id=>{
  const line=find('Hoist cable · '+id),basket=find('Medical supplies · '+id);
  const drum=find('Windlass · '+id),sheet=find('Rescue sheet · '+id);
  const door=find('Ward shutter · '+id);
  assert.ok(Math.abs(line.position.y-line.scale.y-basket.position.y)<1e-9);
  assert.ok(Math.abs(Math.abs(drum.rotation.z)*.146-(line.scale.y-.64))<1e-9);
  return {height:basket.position.y,turn:door.rotation.y,visible:sheet.visible};
 };
 for(const id of map.goals){
  sample();
  const before=read(id);
  assert.ok(find('Infirmary · '+id).visible);
  assert.ok(!before.visible&&before.turn===0);
  sample([],{to:id});
  const moving=read(id);
  assert.ok(moving.height<before.height&&Math.abs(moving.turn)>1);
  for(const tide of map.seaLevels){
   sea.value=tide;
   sample([id]);
   const open=read(id);
   assert.ok(open.visible&&Math.abs(open.height-tide-.54)<1e-9);
   for(const other of map.goals)if(other!==id)assert.ok(!read(other).visible);
  }
  sea.value=.032;
  sample([],{to:id});
  assert.deepEqual(read(id),moving);
  sample();
  assert.deepEqual(read(id),before);
 }
 sample(map.goals,{yaw:2.8});
 assert.ok(!find('Medical supplies · G2').parent.visible);
});
