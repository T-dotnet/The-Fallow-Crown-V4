import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector2,Vector3,Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';

globalThis.document={documentElement:{dataset:{encounter:'varda'}}};
globalThis.location={search:'?v=1&battle=lastkey'};
const [{directEffects},{patrolOrder},{actors,cast},{motion}]=await Promise.all([
 import('./dist/varda/effects.mjs'),import('./dist/varda/effects-patrol.mjs'),
 import('./dist/varda/scene-cast.mjs'),import('./dist/v2/terrain-motion.mjs')
]);
delete globalThis.document;
delete globalThis.location;

const view={look:[0,1.28,0],pitch:.502,yaw:-.367,span:15.26};
function scene(){
 const u={};
 for(const [key,value] of Object.entries({sea:.032,hit:0,spell:new Vector3(),energy:new Vector3(),wake:new Vector2()}))
  u[key]={value};
 return {u,hidden:new Group(),actors:new Group(),paint:new MeshBasicMaterial()};
}
const streams=fx=>[fx.ink,fx.light];
const copy=fx=>streams(fx).map(s=>Object.values(s.mesh.geometry.attributes).map(attr=>
 attr.array.slice(0,s.vertices*attr.itemSize)));
function closeTo(fx,p,d){
 return streams(fx).some(s=>{
  const a=s.mesh.geometry.attributes.position;
  for(let j=0;j<s.vertices;j++){
   if(Math.hypot(a.getX(j)-p[0],a.getY(j)-p[1],a.getZ(j)-p[2])<d)return true;
  }
  return false;
 });
}

test('Patrol enamels follow all eleven resolved footprints without leaving new draws or a flash',async()=>{
 const orders=new Set();
 for(const id of ids){
  const b=board(id),r=rules(b,'1'),s=r.start(),art=scene();
  const fx=await directEffects(art,{},b,s);
  const original=art.hidden.children.slice();
  for(const event of r.preview(s,'round').events.filter(patrolOrder)){
   orders.add(event.order);
   const run=(t,e=event,reduce=false)=>fx.update(s,e,t,t*2.31,reduce,view);
   const tiles=new Set(event.tiles),saved=structuredClone(event);
   for(const t of [.143,.289,.374,.432,.46,.512,.574,.621,.688,.774,.819,.929]){
    run(t);
    for(const stream of streams(fx)){
     const {vertices,mesh}=stream,g=mesh.geometry;
     assert.equal(g.drawRange.count,vertices);
     assert.ok(vertices<g.attributes.position.count*.45,event.order);
     for(const a of Object.values(g.attributes))
      assert.ok(a.array.subarray(0,a.itemSize*vertices).every(Number.isFinite),event.order);
    }
    assert.equal(art.u.hit.value,0);
    assert.ok(Math.max(...art.u.energy.value.toArray())<=.7);
    if(t>=.46)for(const tile of tiles){
     const [x,y,z]=b.point(tile);
     if(closeTo(fx,[x,Math.max(y,art.u.sea.value)+.097,z],.46))tiles.delete(tile);
    }
   }
   assert.deepEqual([...tiles],[],event.order+' must mark every threatened square');
   run(.447);
   const before=copy(fx);
   const interrupted={...event,kind:'interrupt',to:event.from,tiles:[event.from],hits:[]};
   run(.447,interrupted);
   assert.ok(fx.ink.vertices&&fx.light.vertices);
   assert.notDeepEqual(copy(fx),before,event.order+' interrupted');
   run(.852);
   run(.447);
   assert.deepEqual(copy(fx),before,event.order+' seek');
   assert.deepEqual(event,saved);
   for(const args of [[.446,event,true],[0],[1],[.417,interrupted,true],[0,null]]){
    run(...args);
    assert.ok(streams(fx).every(s=>!s.mesh.visible&&!s.vertices),event.order);
   }
   assert.deepEqual(art.hidden.children,original);
   assert.equal(art.actors.children.length,0);
  }
 }
 assert.deepEqual(orders,new Set(['firewheel','blackwrit','vial','sluiceram','sunshaft','cinders',
  'westpike','eastbow','chase','harpoon','scatter']));
 assert.equal(patrolOrder({kind:'fire',order:'flame'}),false);
});

test('Granary Bridge uses the live release pose, with no duplicate volley or cleave',async()=>{
 const b=board('lastkey'),r=rules(b,'1'),s=r.start(),art=scene();
 const units=await cast(art,b,s),fx=await directEffects(art,units,b,s);
 let state=s;
 const seen=[];
 for(const event of r.preview(s,'round').events){
  if(patrolOrder(event)){
   const sample=(t,reduced=false)=>{
    const time=t*1.65;
    const q=actors(b,units,state,event,t,time,reduced,art);
    assert.equal(q.event.kind,'varda');
    fx.update(state,event,t,time,reduced,view);
    return q.sample;
   };
   seen.push(event.order);
   const launch=sample(.373);
   if(event.order==='eastbow'){
    assert.ok(launch.tip.every(Number.isFinite));
    assert.ok(closeTo(fx,launch.tip,.196));
   }
   const early=copy(fx);
   sample(.461);
   assert.ok(fx.light.vertices&&fx.ink.vertices);
   sample(.539,true);
   assert.ok(!fx.ink.vertices&&!fx.light.vertices);
   sample(.373);
   assert.deepEqual(copy(fx),early);
  }
  state=motion(state,event);
 }
 assert.deepEqual(seen,['westpike','eastbow']);

 const fresh=r.start();
 fresh.units.find(u=>u.id==='mara').at='M7';
 const stop=r.apply(fresh,'beacon','M7').events.find(e=>e.kind==='interrupt'&&e.order==='eastbow');
 assert.equal(stop.device,'M7');
 const q=actors(b,units,fresh,stop,.264,.42,false,art);
 assert.equal(q.event.kind,'varda');
 fx.update(fresh,stop,.264,.42,false,view);
 const [x,y,z]=b.point(stop.device);
 assert.ok(closeTo(fx,[x,y+.51,z],.12),'winch emits the counter');
 assert.ok(closeTo(fx,units.extra.contact('head'),.52),'counter breaks above the archer');
});

test('Black Writ jewels flow into a guard and away from an unprotected reader',async()=>{
 const b=board('witness'),r=rules(b,'2'),art=scene();
 const fx=await directEffects(art,{},b,r.start());
 for(const guard of [false,true]){
  const s=r.start(),events=[];
  Object.assign(s.units.find(u=>u.id==='mara'),{at:b.goal,guard,focus:guard?1:3});
  r.turns.resolve(s,events,s.intents.find(i=>i.order==='blackwrit'));
  const e=events.find(event=>event.order==='blackwrit');
  assert.equal(e.hits[0].focus,guard?2:-2);
  const [x,y,z]=b.point(b.goal);
  // The high arc reverses its vertical velocity in both cases. Follow
  // the stones along the lectern-to-reader axis instead.
  const alongDesk=t=>{
   fx.update(s,e,t,t*2,false,view);
   const {position,pigment}=fx.ink.mesh.geometry.attributes;
   const offsets=[];
   for(let j=0;j<fx.ink.vertices;j++){
    if(Math.abs(position.getX(j)-x)>.1||Math.abs(position.getZ(j)-z)>.42)continue;
    if(position.getY(j)<y+.64)continue;
    if(guard?pigment.getY(j)>.91&&pigment.getX(j)<.02:pigment.getZ(j)>.99&&pigment.getY(j)<.19)
     offsets.push(position.getZ(j)-z);
   }
   assert.ok(offsets.length);
   return offsets.reduce((a,b)=>a+b,0)/offsets.length;
  };
  const delta=alongDesk(.76)-alongDesk(.526);
  assert.ok(guard?delta>.17:delta<-.17,'direction follows the actual Focus change');
 }
});
