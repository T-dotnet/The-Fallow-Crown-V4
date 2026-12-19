import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {group,TAU} from './dist/shrine/forge.mjs';
import {inspection,axes} from './dist/shrine/director.mjs';
import {winterBoard,winterIds} from './dist/shrine/winter-boards.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {buildWinter} from './dist/shrine/winter-islands.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {thornback} from './dist/shrine/thorn.mjs';
import {dressWarden} from './dist/shrine/warden.mjs';
import {dressSentry} from './dist/shrine/sentry.mjs';

function studio(){
 const u={};
 for(const k of ['horizon','deepTint','shoalTint','flame'])u[k]={value:new Vector3()};
 for(const k of ['climate','sea','beacon','grain','night'])u[k]={value:0};
 return {solids:group(),actors:group(),paint:new MeshBasicMaterial({side:DoubleSide}),u};
}
const wide={look:[0,1,0],span:23,yaw:-.31,pitch:.56};
test('The Wick Archer and Ridge Ibex stay visible on a low orbit. Exiting restores every triangle',()=>{
 for(const [id,actor] of [['furrow','extra'],['rope','thorn']]){
  const art=studio(),board=winterBoard(id),s=winterRules(id).start();
  const island=buildWinter(art,board),g=island.floor.geometry;
  const pos=board.point(board.spawns[actor]),yaw=board.aim(board.spawns[actor],board.home);
  const initial=island.tick(2,wide,false,s),face=new Vector3(...pos);
  face.y+=actor==='thorn'?.54:1.13;
  let cut=false;
  for(const zoom of [1,1.8])for(let i=0;i<8;i++){
   const view=inspection({pos,yaw},actor,1.78,i*TAU/8,zoom,0);
   island.tick(2,view,false,s,pos);
   cut||=g.drawRange.count<g.attributes.position.count;
   if(id==='rope'&&i===0)assert.ok(island.cutTiles.has(board.field.find(t=>t.kind==='+').id));
   art.solids.updateMatrixWorld(true);
   const ray=new Raycaster(face,new Vector3(...axes(view.yaw,view.pitch).toward)),hits=[];
   art.solids.traverseVisible(o=>{if(o.isMesh)o.raycast(ray,hits)});
   assert.equal(hits.length,0,id+' blocked by '+hits[0]?.object.name);
  }
  assert.ok(cut);
  assert.equal(island.tick(2,wide,false,s),initial);
  assert.equal(island.cutTiles.size,0);
  assert.equal(g.drawRange.count,g.attributes.position.count);
  assert.ok(g.index.array.every((value,i)=>value===i));
 }
});
test('The caravan follows its rules position and clears the tile centre when escorted',()=>{
 const art=studio(),board=winterBoard('saltroad'),s=winterRules('saltroad').start();
 const island=buildWinter(art,board),cart=art.solids.getObjectByName('Flour caravan');
 for(const [wagon,id] of board.convoy.entries()){
  const [x,,z]=board.point(id);
  island.tick(1.7,wide,true,{...s,wagon,at:id});
  const gap=Math.hypot(cart.position.x-x,cart.position.z-z);
  assert.ok(gap>.3&&gap<.5,id);
  assert.ok(cart.scale.x<1);
 }
});
test('Winter patrols use the campaign rigs once and the ram settles on the ground after a fall',()=>{
 assert.deepEqual(Object.keys(winterCompanies).sort(),[...winterIds].sort());
 const art=studio(),board=winterBoard('scales');
 const units={mire:soldier('mire',art),extra:soldier('extra',art),thorn:thornback(art)};
 dressWarden(units.mire,art);dressSentry(units.extra,art);
 dressPatrol(art,units,board);
 const {thorn}=units,body=thorn.body.children.find(o=>o.isMesh);
 assert.equal(body.name,'scales ram');
 const original=body.geometry;
 dressPatrol(art,units,board);
 assert.equal(body.geometry,original);
 assert.ok(units.mire.neck.getObjectByName('scales headpiece'));
 assert.ok(units.extra.neck.getObjectByName('scales headpiece'));
 thorn.animate(1,null,1,{dead:true});
 assert.equal(thorn.eyes.visible,false);
 let lowest=Infinity;
 const v=new Vector3();
 thorn.rig.traverseVisible(o=>{
  if(!o.isMesh)return;
  const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++)lowest=Math.min(lowest,v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).y);
 });
 assert.ok(Math.abs(lowest)<.002);
 thorn.animate(2,null,1,{dead:false});
 assert.ok(thorn.eyes.visible);
});
