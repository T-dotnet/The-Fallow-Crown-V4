import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {board as bridge} from './dist/shrine/foreshore-bridge.mjs';
import {board as quarry} from './dist/shrine/foreshore-quarry.mjs';
import {board as granary} from './dist/shrine/foreshore-granary.mjs';
import {start,apply} from './dist/shrine/foreshore-orders.mjs';
import {routes} from './tools/qa/foreshore-routes.mjs';
import {effects} from './dist/shrine/foreshore-effects.mjs';

const boards={bridge,quarry,granary};
const point=(board,id)=>board.cells.find(c=>c.id===id).p;
const value=v=>({value:v});
function fixture(board){
 const art={actors:new T.Group(),solids:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{spell:value(new T.Vector3()),energy:value(new T.Vector3()),hit:value(0)}};
 const draw=effects(art,board);
 const meshes=art.hidden.children;
 const render=(event,p,overrides={})=>{
  art.u.energy.value.set(0,0,0);art.u.hit.value=0;
  const positions=Object.fromEntries((event?.frame.units||[]).map(u=>[u.id,point(board,u.at)]));
  draw({event,p,positions,state:event?.frame,view:board.view,...overrides});
 };
 const snapshot=()=>meshes.map(m=>Object.values(m.geometry.attributes)
  .map(a=>a.array.slice(0,a.itemSize*m.geometry.drawRange.count)));
 return {meshes,art,render,snapshot};
}

function replay(board){
 let state=start(board);
 const all=[];
 for(const command of routes[state.battle]){
  const result=apply(board,state,...command);
  assert.ok(result.ok,command+' '+result.reason);
  all.push(...result.events);state=result.state;
 }
 return all;
}

for(const [battle,board] of Object.entries(boards)){
 test(battle+' · the whole encounter reuses two bounded, seekable effect meshes',()=>{
  const {meshes,render,snapshot,art}=fixture(board);
  const events=replay(board);
  for(const e of events){
   const initial=JSON.stringify(e);
   let shown=false;
   for(const p of [0,.321,.442,.472,.56,.621,.744,.866,1]){
    render(e,p);
    for(const mesh of meshes){
     const n=mesh.geometry.drawRange.count;
     assert.equal(mesh.visible,n>0);
     if(!n)continue;
     shown=true;
     assert.equal(n%3,0);
     for(const a of Object.values(mesh.geometry.attributes)){
      assert.ok(n+6<a.count,e.kind+' exceeds the draw budget');
      const data=a.array;
      for(let j=0;j<n*a.itemSize;j++)if(!Number.isFinite(data[j]))assert.fail('Invalid '+e.kind+' vertex '+j);
     }
    }
    assert.ok(art.u.spell.value.toArray().every(Number.isFinite));
    assert.ok(art.u.energy.value.toArray().every(Number.isFinite));
   }
   assert.ok(shown,e.kind+' '+e.actor+' never painted');
   assert.equal(JSON.stringify(e),initial);
  }
  assert.equal(meshes.length,2);
  const boss=events.find(e=>e.kind==='boss');
  render(boss,.548);const original=snapshot();
  render(events.at(-1),.638);render(events[1],.54);
  render(boss,.548);
  assert.deepEqual(snapshot(),original);
  for(const e of [boss,null]){
   render(boss,.481);
   render(e,.581,{reduce:!!e});
   assert.ok(meshes.every(m=>!m.visible&&!m.geometry.drawRange.count));
   assert.equal(art.u.energy.value.length(),0);
   assert.equal(art.u.hit.value,0);
  }
 });
}

test('Ivo and the toll archer release exactly at the held arrowhead',()=>{
 const {art,render}=fixture(bridge);
 for(const id of ['archer','extra']){
  const model=id==='archer'?recruit(id,art):soldier(id,art);
  const e=replay(bridge).find(e=>e.actor===id&&['art','attack'].includes(e.kind));
  const q=point(bridge,e.from),target=point(bridge,e.to);
  const v=target.map((n,i)=>n-q[i]);
  model.root.position.set(...q);model.root.rotation.y=Math.atan2(v[0],v[2]);
  animate(model,2.4,{kind:'arrow',actor:id},.34499,{height:v[1],distance:Math.hypot(v[0],v[2])});
  const held=model.nocked.localToWorld(new T.Vector3(0,0,.636));
  render(e,.32,{models:{[id]:model}});
  assert.ok(held.distanceTo(art.u.spell.value)<.003,id+' detached arrowhead');
 }
});

test('World lights follow the angled winch and Dask seals the exact marked tile',()=>{
 const {art,render}=fixture(bridge),event=replay(bridge).find(e=>e.kind==='interact');
 const lever=new T.Group();lever.name='Royal key '+event.to;
 art.solids.position.set(.4,0,-.8);art.solids.rotation.y=.69;
 art.solids.add(lever);
 for(const x of [-4.6,-4.8]){
  lever.position.set(x,2.61,.8);
  render(event,.601);
  const contact=lever.getWorldPosition(new T.Vector3());
  contact.y+=.256;
  assert.ok(contact.distanceTo(art.u.spell.value)<.001);
 }
 art.solids.visible=false;render(event,.601);
 assert.equal(art.u.spell.value.x,point(bridge,event.to)[0]);
 const court=fixture(granary),seal=replay(granary).find(e=>e.kind==='boss'&&e.frame.turn%2===0);
 const mark=point(granary,seal.frame.mark);
 court.render(seal,.561,{positions:{mara:[5,1.34,2]}});
 assert.equal(court.art.u.spell.value.x,mark[0]);
 assert.equal(court.art.u.spell.value.z,mark[2]);
});

test('Winches and sluices remove their lanes from the visible boss strike',()=>{
 for(const [board,check] of [[bridge,x=>x>-.08],[granary,x=>x<3.2]]){
  const events=replay(board).filter(e=>e.kind==='boss');
  const first=events[0],partial=events[board===bridge?1:2];
  const {render,meshes}=fixture(board);
  function points(event){
   render(event,.561);
   const {drawRange,attributes}=meshes[0].geometry;
   return Array.from({length:drawRange.count},(_,i)=>attributes.position.getX(i));
  }
  assert.ok(points(first).some(x=>!check(x)));
  const reduced=points(partial);
  assert.ok(reduced.length);
  assert.ok(reduced.every(check));
 }
});

test('Sela restores a wounded ally while full allies receive the protective ring',()=>{
 const {art,render,snapshot}=fixture(quarry);
 let s=start(quarry);
 s=apply(quarry,s,'select','mage').state;
 const cast=state=>apply(quarry,state,'art',quarry.spawn.mage).events[0];
 const full=cast(s);
 const wounded=cast({...s,units:s.units.map(u=>u.id==='mage'?{...u,hp:u.hp-6}:u)});
 assert.equal(full.hits.find(h=>h.id==='mage').heal,0);
 assert.equal(wounded.hits.find(h=>h.id==='mage').heal,4);
 render(full,.716);const shield=snapshot();
 render(wounded,.716);
 assert.ok(art.u.energy.value.length()>0);
 assert.notDeepEqual(snapshot(),shield);
});

test('A hidden casualty never sends the contact flash to a previous world position',()=>{
 const {render,art}=fixture(bridge);
 const e=replay(bridge).find(e=>e.kind==='attack'&&e.actor==='mara'&&e.hits[0].dead);
 const id=e.hits[0].id,q=point(bridge,e.to);
 const root=new T.Group(),torso=new T.Group();root.add(torso);
 root.position.set(33,22,-100);root.visible=false;
 render(e,.56,{models:{[id]:{root,torso}},positions:{}});
 assert.equal(art.u.spell.value.x,q[0]);
 assert.equal(art.u.spell.value.z,q[2]);
});
