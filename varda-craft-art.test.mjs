import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {soldier} from './dist/shrine/figures.mjs';
import {HORN,FUR,LEATHER} from './dist/shrine/forge.mjs';
import {dress} from './dist/varda/cast.mjs';

globalThis.document={documentElement:{dataset:{encounter:'varda'}}};
globalThis.location={search:'?v=1&battle=feast'};
const [{board,rules},{actors,cast},{directEffects}]=await Promise.all([
 import('./dist/v2/edition.mjs'),import('./dist/varda/scene-cast.mjs'),import('./dist/varda/effects.mjs')
]);
delete globalThis.document;
delete globalThis.location;

function studio(){
 const v=value=>({value});
 return {actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{sea:v(.032),night:v(.28),wake:v(new T.Vector2()),spell:v(new T.Vector3()),energy:v(new T.Vector3()),hit:v(0)}};
}
const tags=o=>o.geometry.attributes.surface.array;
const first=g=>g.children.find(q=>q.isMesh);
const view={yaw:-.4,pitch:.427,span:6,look:[0,.86,0]};
test('Workshop fittings keep their real weapon contacts and flexible mantle joints',()=>{
 const art=studio(),shapes=new Set();
 for(const [weapon,shield,name] of [['watchblade','watchshield','Guard Shield'],['hornblade','ringguard','Gilded Buckler'],['hornblade','fenhide','Houndskin Mantle']]){
  const profile={weapon,shield,job:'regent'};
  const a=dress(soldier('mara',art),art,profile);
  const sword=a.sword.geometry,guard=a.guard.geometry;
  assert.equal(a.sword.name,weapon==='watchblade'?'Watch Sword':'Rainfang');
  assert.equal(tags(a.sword).includes(HORN),weapon==='hornblade');
  assert.equal(a.guard.name,name);
  for(const o of [sword,guard])for(const attr of Object.values(o.attributes))assert.ok(attr.array.every(Number.isFinite));
  sword.computeBoundingBox();guard.computeBoundingBox();
  assert.ok(Math.abs(sword.boundingBox.max.y-.844)<.00001);
  assert.equal(a.sword.userData.tipY,.844);
  shapes.add(guard.attributes.position.count);
  if(shield==='fenhide'){
   assert.ok(tags(first(a.arms[0].shoulder)).includes(FUR));
   assert.ok(tags(a.cape).includes(LEATHER));
   assert.ok(tags(first(a.torso)).includes(HORN));
   assert.ok(guard.boundingBox.max.x<.12);
  }
  dress(a,art,profile);
  assert.equal(a.sword.geometry,sword);
  assert.equal(a.guard.geometry,guard);
 }
 assert.equal(shapes.size,3);
});

test('Stolen gear, broken shields, coin purses and hide collections survive replay and seek',async()=>{
 const art=studio(),state=rules.start({party:['torch','marshal'],weapon:'hornblade',shield:'fenhide'});
 const units=await cast(art,board,state),fx=await directEffects(art,units,board,state);
 const officer=units.mire,beast=units.thorn,archer=units.extra;
 assert.equal(officer.sidearm.name,'Watch Sword');
 const token=()=>art.actors.children.find(o=>o.visible&&o.name.startsWith('Recovered ·'));
 function sample(s,e,t,reduce=false){
  const frame=actors(board,units,s,e,t,2.06,reduce,art);
  if(e)assert.equal(frame.event.kind,'varda');
  fx.update(s,e,t,2.06,reduce,view);
  for(const buffer of [fx.light,fx.ink]){
   const g=buffer.mesh.geometry;
   assert.ok(buffer.vertices<g.attributes.position.count);
   for(const attr of Object.values(g.attributes)){
    assert.ok(attr.array.subarray(0,buffer.vertices*attr.itemSize).every(Number.isFinite));
   }
  }
  if(token()){
   token().updateMatrixWorld(true);
   assert.ok(token().matrixWorld.elements.every(Number.isFinite));
  }
 }
 const longHit={actor:'mara',kind:'strike',order:'strike',from:'G9',to:'G7',tiles:['G7'],hits:[]};
 const reach=actors(board,units,state,longHit,.415,2.06,false,art);
 assert.equal(reach.event.kind,'spear');
 fx.update(state,longHit,.415,2.06,false,view);
 assert.ok(fx.light.vertices>500);
 for(const kind of ['sunder','shield','blade','silver','skin','horn']){
  const s=structuredClone(state);
  const id=kind==='silver'?'extra':['skin','horn'].includes(kind)?'thorn':'mire';
  const item=({shield:officer.guard,blade:officer.sidearm,sunder:officer.guard,
   silver:archer.purse,skin:beast.root,horn:beast.root})[kind];
  const target=s.units.find(u=>u.id===id);
  target.at=id==='thorn'?s.units[0].at:'G8';
  if(kind==='blade')target.shieldState='broken';
  if(kind==='shield')target.hp--;
  if(id==='thorn'){target.hp=0;target.effect=kind==='horn'?'shove':'bleed'}
  const order=id==='thorn'?'skin':kind==='sunder'?kind:'steal';
  const next=rules.apply(s,order,target.at);
  const e=next.events[0];
  assert.equal(e.order,order);
  sample(s,e,.418);
  assert.equal(item.visible,true,kind);
  sample(s,e,.46);
  assert.equal(item.visible,false,kind);
  sample(s,e,.611);
  assert.ok(fx.light.vertices>45);
  if(kind==='blade'||kind==='shield')assert.equal(token().geometry,item.geometry);
  if(kind==='horn')assert.ok(tags(token()).includes(HORN));
  if(kind==='silver')assert.ok(fx.ink.vertices>=8*3*8);
  sample(s,e,.599,true);
  assert.equal(item.visible,false);assert.ok(!token());
  sample(next.state,null,0);
  assert.equal(item.visible,false,kind);
  sample(s,e,.241);
  assert.equal(item.visible,true);
  assert.equal(officer.sword.visible,true);
  assert.ok(!token());
 }
 assert.ok(art.actors.children.filter(o=>o.name.startsWith('Recovered ·')).length===1);
});
