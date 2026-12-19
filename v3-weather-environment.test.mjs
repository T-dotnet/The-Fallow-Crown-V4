import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {rng} from './dist/shrine/forge.mjs';
import * as fen from './dist/v2/glassfen/board.mjs';
import * as choir from './dist/v2/board.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {ids as districts,board as district} from './dist/varda/maps.mjs';
import {weather as oldWeather} from './dist/varda/land-weather.mjs';
import {ids,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {atmosphere} from './dist/lantern/land-air.mjs';
import {makeAtmosphere} from './dist/v3/weather-environment.mjs';
import {weather} from './dist/v3/weather.mjs';

const home={look:[0,1.52,0],pitch:.484,yaw:-.322,span:21};
const state=Object.freeze({weatherVersion:1,round:1});
function studio(){
 const u={};
 for(const [name,value] of Object.entries({detailTier:1,sea:.032,veil:.03,night:.12,grain:null,horizon:null}))u[name]={value};
 return {hidden:new Group(),u,paint:new ShaderMaterial({fragmentShader:'c-=max(c-.73,0.)*.539*relief;'}),
  water:{material:new ShaderMaterial({fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})}};
}
const layer=art=>art.hidden.getObjectByName('Weather · changing skies');

test('All V3 dioramas share one depth-tested batch and use real terrace and tide heights',()=>{
 const boards=[fen,choir,...campaignIds.map(campaignBoard),...districts.map(id=>district(id)),
  ...[...ids,...villageIds,...finalIds].map(id=>survey(id))];
 for(const board of boards){
  const art=studio(),tick=makeAtmosphere(art,board);
  tick(state,2,home,false);
  const mesh=layer(art);
  assert.equal(art.hidden.children.length,1);
  assert.equal(mesh.material.depthWrite,false);
  assert.equal(mesh.material.depthTest,true);
  assert.equal(mesh.material.uniforms.water,art.u.sea);
  assert.equal(mesh.visible,weather(state,board)!=='clear',board.id);
  const {position,flight}=mesh.geometry.attributes;
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(flight.array.every(Number.isFinite));
  assert.equal(mesh.geometry.index.count,position.count*1.5);
  const seen=new Set();
  for(let i=0;i<position.count;i+=4){
   const y=position.getY(i);
   if(y<0)continue;
   seen.add(y);
   if(i%20)continue;
   const x=position.getX(i),z=position.getZ(i);
   const tile=board.cells.find(p=>Math.abs(p.x-x)<.32&&Math.abs(p.z-z)<.32);
   assert.ok(tile&&Math.abs(tile.y-y)<.00001,board.id);
   assert.ok(!board.bridges?.includes(tile.id));
  }
  assert.ok(seen.size>0,board.id);
  mesh.geometry.dispose();mesh.material.dispose();
 }
});

test('Weather follows rounds, respects reduced motion, saves and close framing, and leaves no lingering flash',()=>{
 const art=studio(),tick=makeAtmosphere(art,fen);
 const legacy={...state,weatherVersion:0};
 tick(legacy,2,home,false);
 assert.equal(art.hidden.children.length,0);
 const frame=(round,t=2.315,still=false,view=home,sky)=>{
  art.u.night.value=.12;art.u.veil.value=.03;
  tick(Object.freeze({weatherVersion:1,round,sky}),t,view,still);
  const mesh=layer(art);
  return {visible:mesh.visible,count:mesh.geometry.drawRange.count,season:mesh.material.uniforms.season.value.toArray(),
   opacity:mesh.material.uniforms.opacity.value,flash:art.paint.uniforms.sheetLight.value,
   night:art.u.night.value,mist:art.u.veil.value};
 };
 const clear=frame(1),rain=frame(2),storm=frame(3);
 assert.deepEqual(clear.season,[0,0,0,0]);assert.equal(clear.visible,false);
 assert.deepEqual(rain.season,[1,0,0,0]);assert.equal(rain.visible,true);
 assert.deepEqual(storm.season,[1,0,0,1]);assert.equal(storm.visible,true);
 assert.ok(storm.count>rain.count&&storm.night>rain.night&&storm.mist>rain.mist);
 assert.equal(rain.flash,0);assert.ok(storm.flash>.9);
 assert.equal(frame(3,3.8).flash,0);
 const still=frame(3,2.315,true);
 assert.equal(still.flash,0);assert.equal(still.visible,false);
 assert.deepEqual(still.season,storm.season);
 assert.equal(frame(4).visible,false);
 assert.deepEqual(frame(5).season,[0,0,1,0]);
 assert.deepEqual(frame(1,2.315,false,home,'snow').season,[0,1,0,0]);
 assert.deepEqual(frame(2),rain);
 assert.ok(frame(3,2.315,false,{...home,span:3}).opacity<storm.opacity*.26);
 assert.equal(art.paint.uniforms.sheetLight.value,0);
 for(const kind of ['summon','oath']){
  tick({...state,round:3},2.315,home,false,{event:{kind}});
  assert.equal(art.paint.uniforms.sheetLight.value,0);
  assert.ok(layer(art).material.uniforms.opacity.value<storm.opacity*.25);
 }
 assert.equal(art.paint.uniforms.season,art.water.material.uniforms.season);
 art.u.detailTier.value=.31;
 assert.ok(frame(3).count<storm.count);
 assert.equal(art.hidden.children.length,1);
 tick(legacy,2,home,false);
 assert.equal(layer(art).visible,false);
 assert.equal(art.paint.uniforms.sheetLight.value,0);
 assert.deepEqual(art.paint.uniforms.season.value.toArray(),[0,0,0,0]);
});

test('Varda fixed showers and the final bridge give way to the forecast, without removing paper or leaves',()=>{
 for(const [id,kind] of [['feast','rain'],['glass','snow'],['cistern','drips'],['witness','paper'],['lastkey','rain']]){
  const art=studio(),board=district(id),updates=[];
  if(board.boss){
   const fixed=new Group();fixed.name='Feast rain';art.hidden.add(fixed);
  }else oldWeather({art,board,k:{air:kind},updates,r:rng(79)});
  const original=art.hidden.children[0],tick=makeAtmosphere(art,board);
  tick({...state,sky:'clear'},1,home,false);
  assert.equal(original.visible,kind==='paper');
  assert.equal(layer(art).visible,false);
  tick({...state,sky:'storm'},1,home,false);
  assert.equal(original.visible,kind==='paper');
  assert.ok(layer(art).visible);
  tick({...state,weatherVersion:0},1,home,false);
  assert.ok(original.visible);
 }
});

test('Forecast replaces late rain and flakes, keeps Rimeway steam, and gives films their original air',()=>{
 for(const id of ['rimeway','stormlift','rampart','quarry']){
  const art=studio(),board=survey(id),updates=[],vents=id==='rimeway'?[[0,1.4,2]]:[];
  const k={kind:id==='rampart'?'stormlift':id,horizon:'8c9079',sky:'163659'};
  atmosphere({art,board,k,updates,vents});
  const old=art.hidden.getObjectByName('Wind · '+id);
  const sky=art.hidden.getObjectByName('Beyond the spillway').material;
  const source=sky.fragmentShader;
  const tick=makeAtmosphere(art,board);
  tick(state,2,home,false,null,true);
  assert.equal(sky.fragmentShader,source);
  assert.ok(old.visible);
  assert.equal(layer(art),undefined);
  tick({...state,sky:'clear'},2,home,false);
  assert.equal(layer(art).visible,false);
  assert.equal(old.visible,['rimeway','quarry'].includes(id));
  if(id==='rimeway'){
   assert.equal(old.geometry.drawRange.count,6*19);
   assert.ok(old.geometry.attributes.course.getW(old.geometry.drawRange.start)<0);
  }
  tick({...state,sky:'storm'},2.315,home,false);
  assert.equal(sky.uniforms.sheetLight.value,1);
  assert.equal(layer(art).visible,true);
  tick(state,2,home,false,null,true);
  assert.equal(sky.uniforms.sheetLight.value,0);
  assert.equal(layer(art).visible,false);
  assert.equal(old.geometry.drawRange.start,0);
  assert.ok(old.visible);
 }
});
