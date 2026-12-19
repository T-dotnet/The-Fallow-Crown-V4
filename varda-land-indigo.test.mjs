import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {buildLand} from './dist/varda/land.mjs';

async function district(legacy){
 const map=board('dye',legacy);
 const u=Object.fromEntries(['sea','climate','horizon','deepTint','shoalTint','flame','beacon','grain']
  .map(key=>[key,{value:new Vector3()}]));
 u.sea.value=map.seaLevels[0];
 const land=await buildLand({solids:new Group(),hidden:new Group(),u},map);
 const find=name=>{
  const obj=land.root.getObjectByName(name);
  assert.ok(obj,name);
  return obj;
 };
 function sample(bells=[],{event,progress=.455,still=false,time=1.2,yaw=-.367}={}){
  const view={look:[0,1,0],pitch:.502,yaw,span:15.26};
  land.update(time,{bells,broken:[]},view,still,event?{event,progress}:null);
 }
 return {map,sample,find,sea:u.sea};
}

function clip(map,v,orders){
 const game=rules(map,v);
 let s=game.start(),event;
 for(const token of orders.split(' ')){
  const q=game.apply(s,...token.split(':'));
  assert.ok(q.ok,token+' '+q.reason);
  s=q.state;
  event=q.events.find(e=>e.kind==='ring');
 }
 assert.ok(s.bells.includes(event.to));
 return event;
}

for(const legacy of [false,true]){
 test('Indigo Tide · vat seals, frost, three tide heights and replay on terrain '+(legacy?1:2),async()=>{
  const {map,sample,find,sea}=await district(legacy);
  const spill=id=>find('Dye spill · '+id);
  const lid=id=>find('Vat cover · '+id).rotation.x;
  const race=find('Indigo race'),wash=()=>race.material.uniforms.clearWater.value;
  const drains=[['C3','D4','E4'],['G6','G4','F4'],['L4','L4','K4']];
  for(const level of map.seaLevels){
   sea.value=level;
   sample();
   for(const [id,lip,outlet] of drains){
    const jet=spill(id),src=map.cell(lip),end=map.cell(outlet);
    assert.ok(jet.visible&&jet.scale.x===1);
    assert.equal(jet.position.z,src.z);
    assert.ok(jet.position.y<src.y&&jet.position.y>level);
    // Average the two outer corners where the moving ribbon meets the sea.
    const {position,uv}=jet.geometry.attributes;
    const rim=[];
    for(let i=0;i<uv.count;i++)if(uv.getY(i)===1){
     const u=uv.getX(i);
     if(u===0||u===1)rim[u]=jet.localToWorld(new Vector3().fromBufferAttribute(position,i));
    }
    const hit=rim[0].lerp(rim[1],.5);
    assert.ok(Math.abs(hit.y-level)<1e-6);
    assert.ok(hit.distanceTo(new Vector3(end.x,level,end.z))<.025);
   }
   assert.ok(Math.abs(race.position.y*(1-race.scale.y)-level)<1e-6);
  }
  for(const v of ['1','2']){
   const hand=clip(map,v,'move:E6 ember:D4 move:B3 beacon:C3');
   const frost=clip(map,v,'move:E8 frost:G6');
   assert.equal(hand.order,'beacon');
   assert.equal(frost.order,'seal');
   for(const event of [hand,frost]){
    const id=event.to;
    sample();
    const before=lid(id);
    sample([],{event});
    const middle=spill(id).scale.x;
    assert.ok(middle>0&&middle<1&&before<lid(id)&&lid(id)<0);
    if(id==='G6')assert.ok(wash()>0&&wash()<1);
    sample([id]);
    assert.ok(lid(id)===0);
    assert.equal(spill(id).visible,false);
    assert.equal(wash(),+(id==='G6'));
    for(const other of map.goals)if(other!==id)assert.equal(spill(other).scale.x,1);
    sample([],{event});
    assert.equal(spill(id).scale.x,middle);
    sample();
    assert.ok(spill(id).visible&&lid(id)===before);
   }
  }
  sample(['L4']);
  assert.ok(!spill('L4').visible&&spill('G6').visible&&spill('C3').visible);
  sample(map.goals);
  assert.ok(map.goals.every(id=>!spill(id).visible));
 });
}

test('Indigo Tide · the upstream mill, wheel and silk move together, then hold still or clear the view',async()=>{
 const {map,sample,find}=await district(false);
 const mill=find('Imperial silk mill'),wheel=find('Silk winding wheel'),race=find('Indigo race');
 const courts=['C2','L2','B3','M4'].map(id=>find('Brocade · '+id));
 const pose=()=>[wheel.rotation.z,race.material.uniforms.clock.value,...courts.map(o=>o.rotation.x)];
 sample();
 assert.equal(wheel.parent,mill);
 assert.equal(race.parent,mill);
 assert.ok(mill.visible&&courts.every(o=>o.parent.visible));
 const mouth=race.getWorldPosition(new Vector3());
 assert.equal(mouth.x,map.cell('G3').x);
 assert.ok(mouth.z<map.cell('G3').z);
 const first=pose();
 sample([],{time:3.41});
 assert.ok(pose().every((value,i)=>value!==first[i]));
 sample([],{still:true,time:14});
 const fixed=pose();
 sample([],{still:true,time:41});
 assert.deepEqual(pose(),fixed);
 sample([],{yaw:2.8});
 assert.equal(mill.visible,false);
 sample();
 assert.ok(mill.visible);
 assert.deepEqual(pose(),first);
});
