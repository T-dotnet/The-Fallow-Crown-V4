import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3} from './dist/shrine/vendor/three.module.min.js';
import {MOSAIC,BROCADE,ENAMEL} from './dist/shrine/forge.mjs';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

const wide={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
for(const legacy of [true,false])test('The Feast of Rain · procession and tides on survey '+(legacy?1:2),async()=>{
 const map=board('feast',legacy),hidden=new Group();
 const u=Object.fromEntries(['climate','beacon','horizon','deepTint','shoalTint','flame','grain']
  .map(k=>[k,{value:new Vector3()}]));
 u.sea={value:map.seaLevels[0]};
 const canvas={clientWidth:390,clientHeight:844};
 const land=await buildLand({solids:new Group(),hidden,u,gl:{domElement:canvas}},map);
 const render=(time,still=false)=>{
  land.update(time,{bells:[]},wide,still);
  land.root.updateMatrixWorld(true);
 };
 render(1);
 const ship=land.root.getObjectByName('Goldsmiths’ barge');
 const berth=[ship.position.x,ship.position.z];
 assert.ok(ship.visible&&ship.position.z>map.cell('G10').z+2);
 // The narrow-screen berth keeps the whole hull right of the heroes
 // and inside the opening crop, even under full sail at high water.
 u.sea.value=map.seaLevels.at(-1);
 land.update(2,{bells:map.goals},{...wide,pitch:.69},false);
 land.root.updateMatrixWorld(true);
 assert.ok(ship.visible);
 const box=new Box3().setFromObject(ship);
 const across=v=>v.x*Math.cos(wide.yaw)-v.z*Math.sin(wide.yaw);
 assert.ok(across(box.min)>2&&across(box.max)<6.28);
 canvas.clientWidth=844;canvas.clientHeight=390;
 render(1);
 assert.deepEqual([ship.position.x,ship.position.z],berth);
 const sky=hidden.getObjectByName('Weather · rain');
 assert.ok(sky.visible&&sky.material.defines.SHOWER&&sky.material.defines.OPEN_AIR);
 assert.equal(sky.material.uniforms.tide,u.sea);
 const portrait=land.root.getObjectByName('Feast of Rain · the public portrait');
 const {position,surface}=portrait.geometry.attributes;
 const tile=map.cell('G1'),v=new Vector3();
 const bounds=(tag,side=0)=>{
  const box=new Box3();
  for(let i=0;i<position.count;i++){
   if(surface.getX(i)!==tag)continue;
   v.fromBufferAttribute(position,i).applyMatrix4(portrait.matrixWorld);
   if(!side||v.x*side>1.3)box.expandByPoint(v);
  }
  return box;
 };
 const icon=bounds(MOSAIC),cloth=bounds(BROCADE);
 assert.ok(icon.min.y>tile.y&&icon.max.y-icon.min.y>1.9);
 assert.ok(cloth.max.y>icon.max.y+1&&cloth.min.x<-2.8&&cloth.max.x>2.8);
 for(const side of [-1,1]){
  const panel=bounds(ENAMEL,side);
  assert.ok(panel.min.y>tile.y&&panel.max.y-panel.min.y>2);
  assert.ok(panel.max.z<tile.z-.5,'cup bearers remain behind the upper walk');
  const shop=land.root.children.find(o=>o.name==='Goldsmith’s table'&&o.position.x*side>0);
  const spire=new Box3().setFromObject(shop).max.y;
  assert.ok(spire>map.cell(side<0?'C2':'K2').y+3.35&&spire<cloth.max.y);
 }
 const jets=land.root.getObjectByName('Gilded fish · rain pool');
 const stream=jets.geometry.attributes.position;
 const banks=new Set(),lip=jets.position.y;
 for(const tide of [...map.seaLevels,...map.seaLevels.slice().reverse()]){
  u.sea.value=tide;
  render(2.04);
  let top=-Infinity,foot=Infinity;
  for(let i=0;i<stream.count;i++){
   v.fromBufferAttribute(stream,i).applyMatrix4(jets.matrixWorld);
   top=Math.max(top,v.y);
   foot=Math.min(foot,v.y);
   banks.add(Math.sign(v.x));
   // Leave room for the shader's .014-unit lateral ripple as well.
   assert.ok(Math.abs(Math.abs(v.x)-1.5)<.15,'rain jets clear fighters in the pool');
  }
  assert.ok(Math.abs(top-lip)<1e-5&&Math.abs(foot-tide)<1e-5);
 }
 assert.equal(banks.size,2);
 render(3,true);
 assert.equal(sky.visible,false);
 const t=jets.material.uniforms.time.value;
 render(9,true);
 assert.equal(jets.material.uniforms.time.value,t);
 render(6);
 assert.equal(jets.material.uniforms.time.value,6);
 assert.ok(sky.visible);
});
