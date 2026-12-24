import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {dress} from './dist/varda/cast.mjs';
import {frame} from './dist/varda/scene-lens.mjs';

// The shared motion sampler selects a survey once at module load.
globalThis.document={documentElement:{dataset:{encounter:'varda'}}};
globalThis.location={search:'?v=1&battle=lastkey'};
const [{board,rules},{cast,actors},{directEffects}]=await Promise.all([
 import('./dist/v2/edition.mjs'),import('./dist/varda/scene-cast.mjs'),import('./dist/varda/effects.mjs')
]);
delete globalThis.document;
delete globalThis.location;

const profile={party:['torch','marshal'],job:'regent',weapon:'keylance',shield:'rainshield',trophies:['thresh'],varda:['glass','lastkey']};
const wide={look:[0,1,0],span:17,pitch:.51,yaw:-.33};
const U=value=>({value});
function studio(){
 return {actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{sea:U(.038),night:U(.35),energy:U(new T.Vector3()),spell:U(new T.Vector3()),hit:U(0),wake:U(new T.Vector2())}};
}
function checkStream(stream){
 const g=stream.mesh.geometry;
 assert.ok(stream.vertices<g.attributes.position.count,'particle buffer must fit');
 for(const a of Object.values(g.attributes)){
  assert.ok(a.array.subarray(0,a.itemSize*stream.vertices).every(Number.isFinite));
 }
}

test('Act III • the lens keeps summons and recipients in the frame on phones and widescreens',()=>{
 const points=[[-3,.1,-3],[2,7,-2],[-1,1,4],[3,.3,4]];
 for(const aspect of [.46,1,2.1]){
  const {pitch,yaw,look,span}=frame(points,aspect,-.69,.42);
  const x=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const y=new T.Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));
  for(const p of points){
   const delta=new T.Vector3(...p).sub(new T.Vector3(...look));
   assert.ok(Math.abs(delta.dot(x))<=span*.5-.699);
   assert.ok(Math.abs(delta.dot(y))<=span*.5/aspect-.699);
  }
 }
});

test('Act III • the household, the rider and all three local summons replay from any frame',async t=>{
 const s=rules.start(profile),art=studio(),units=await cast(art,board,s);
 const fx=await directEffects(art,units,board,s);
 const sample=(e,t,reduce=false)=>{
  const time=1.39+t*3.68;
  const view=e?fx.camera(s,e,t,.53,wide):wide;
  assert.ok([view.yaw,view.pitch,view.span,...view.look].every(Number.isFinite));
  const shot=actors(board,units,s,e,t,time,reduce,art);
  fx.update(s,e,t,time,reduce,view);
  for(const stream of [fx.ink,fx.light])checkStream(stream);
  art.actors.updateMatrixWorld(true);
  art.actors.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name));
  return shot;
 };
 await t.test('wardrobe gear and the two portraits share the rig without stacking',()=>{
  sample(null,0);
  assert.equal(units.mara.guard.name,'Rain Glass');
  assert.equal(units.mara.sword.name,'Veyra’s Lance');
  const first=units.mara.sword.geometry;
  dress(units.mara,art,s.units[0].loadout);
  assert.equal(units.mara.sword.geometry,first);
  assert.equal(units.torch.root.name,'Lida Wick');
  assert.equal(units.marshal.root.name,'Marko Quay');
  for(const actor of [units.torch,units.marshal]){
   const head=actor.neck.children.find(q=>q.isMesh);
   const {surface,uv}=head.geometry.attributes;
   assert.ok(surface.array.filter(tag=>tag===9).length>1500);
   assert.ok(uv.array.every(Number.isFinite));
  }
  const bounds=o=>new T.Box3().setFromObject(o,true);
  assert.ok(!bounds(units.mara.guard).intersectsBox(bounds(units.marshal.guard)));
  const destination=board.cells.find(c=>board.dist(c.id,s.units[0].at)===2);
  const spear={kind:'strike',order:'strike',actor:'mara',from:s.units[0].at,to:destination.id,tiles:[destination.id],hits:[]};
  assert.equal(sample(spear,.421).event.kind,'spear');
 });
 await t.test('turning the hour folds heroes and enemies without changing any rig or triggering a run',()=>{
  for(const id of ['mara','marshal','mire']){
   const fighter=s.units.find(v=>v.id===id);
   fighter.echo=board.cells.find(c=>board.dist(c.id,fighter.at)>4&&!s.units.some(u=>u.at===c.id)).id;
   const e=rules.apply(s,'hour',fighter.at).events[0];
   assert.equal(e.order,'hour');
   const root=units[id].root,scale=root.scale.clone(),dest=board.point(e.to);
   assert.equal(sample(e,.245).event.kind,'varda');
   assert.ok(fx.light.vertices>400);
   sample(e,.46);
   assert.ok(root.scale.y<.001);
   sample(e,.46,true);
   assert.deepEqual(root.scale,scale);
   sample(e,.64);
   assert.equal(root.position.x,dest[0]);
   assert.equal(root.position.z,dest[2]);
   sample(e,.37);
   sample(null,0);
   assert.deepEqual(root.scale,scale);
   fighter.echo=null;
  }
 });
 await t.test('court mechanisms and the relay suppress ordinary storm and beacon effects',()=>{
  for(const order of ['prism','spill','relay']){
   const pass=order==='relay',from=pass?s.units[0].at:board.goals[0];
   const to=pass?s.units[1].at:s.units[3].at;
   const e={actor:'mara',target:pass?'torch':'boss',kind:pass?'ring':'storm',order,from,to,
    tiles:[from,to],hits:pass?[]:[{id:'boss',at:to,damage:3}]};
   const shot=sample(e,.329);
   assert.equal(shot.event.kind,'varda');
   assert.ok(fx.light.vertices>100);
   sample(e,.465);
   assert.ok(fx.ink.vertices>0||order==='relay');
   sample(e,.578);
   sample(e,.429,true);
   assert.equal(fx.ink.vertices,0);
  }
 });
 const events=rules.apply(s,'end').events;
 await t.test('the rider returns to her square and a patient vanishes only at the chapel',()=>{
  const charge=events.find(e=>e.order==='charge');
  const home=new T.Vector3(...board.point(charge.from));
  sample(charge,.46);
  assert.ok(units.boss.root.position.distanceTo(home)>2);
  sample(charge,1);
  assert.ok(units.boss.root.position.distanceTo(home)<1e-6);
  sample(charge,.46,true);
  assert.ok(units.boss.root.position.distanceTo(home)<1e-6);
  const decree={...charge,order:'decree',to:s.units[0].at,tiles:[s.units[0].at,...board.cell(s.units[0].at).edges]};
  sample(decree,.46);
  assert.ok(units.boss.key.rotation.z<-.4);
  const escort=events.find(e=>e.kind==='move'&&e.actor.startsWith('patient'));
  assert.ok(escort);
  const rescue={...escort,safe:true};
  sample(rescue,.79);
  assert.equal(units[escort.actor].root.visible,true);
  sample(rescue,1);
  assert.equal(units[escort.actor].root.visible,false);
  sample(escort,.29);
  assert.equal(units[escort.actor].root.visible,true);
 });
 for(const id of ['harvest','deluge','veyrahour'])await t.test(id+' resolves all targets and rewinds cleanly',()=>{
  const e=rules.apply(s,id).events.find(e=>e.order===id);
  const show=fx.performances[id];
  if(id==='veyrahour')assert.deepEqual(e.stopped,['boss','mire','extra']);
  else assert.ok(e.hits.length>=3);
  const record=()=>{
   const shot=sample(e,.22);
   assert.equal(shot.event.kind,'varda');
   assert.equal(show.root.visible,true);
   assert.ok(fx.light.vertices>100);
   return [show.root.matrixWorld.toArray(),fx.light.vertices,fx.ink.vertices];
  };
  const first=record();
  for(const p of [.37,.46,.576,.78,.931])sample(e,p);
  assert.deepEqual(record(),first);
  sample(e,.462,true);
  assert.equal(show.root.visible,false);
  sample(e,1);
  assert.equal(show.root.visible,false);
 });
 await t.test('no hidden performance on a company that has yet to earn a summon',async()=>{
  const plain=rules.start({...profile,trophies:[],varda:[]});
  const off=await directEffects(studio(),units,board,plain);
  assert.deepEqual(Object.values(off.performances),[undefined,undefined,undefined]);
 });
});

test('Veyra surrenders during the victory clip even when they were not struck down',async()=>{
 const s=rules.start(profile),art=studio(),units=await cast(art,board,s);
 const boss=s.units.find(u=>u.id==='boss');
 const won={kind:'win',actor:'mara',from:s.units[0].at,to:s.units[0].at,tiles:[],hits:[]};
 const bow=(state,e,t)=>{
  actors(board,units,state,e,t,2.4,false,art);
  return units.boss.root.getObjectByName('Withers').quaternion.toArray();
 };
 const standing=bow(s,null,1),first=bow(s,won,0),last=bow(s,won,1);
 const rest=bow({...s,result:'win',units:s.units.map(u=>u===boss?{...u,yielded:true}:u)},null,1);
 const apart=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
 assert.ok(apart(first,standing)<.001,'the clip opens on the standing pose');
 assert.ok(apart(last,rest)<.001,'and closes on the surrender');
 assert.ok(apart(rest,standing)>.1);
});
