import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3,Box3,Ray} from './dist/shrine/vendor/three.module.min.js';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {buildLand} from './dist/varda/land.mjs';
import {diorama} from './dist/v3/capital/diorama.mjs';
import {capitalVista} from './dist/v3/capital/vistas.mjs';

const home={look:[0,1.52,0],pitch:.455,yaw:-.367,span:18};
const moving={
 feast:'Hanging guild lamp · B4',witness:'Petition · 1',dye:'Skein · G6',
 cistern:'Valve chime · 0',glass:'Prism · the winter sun',hospice:'Mercy light · G2',
 lastkey:'Sanctuary bell · 1',courier:'Quill vane',salvage:'The sail under repair',
 toll:'Penny · shield and ferry'
};
function studio(width=1376){
 const u=Object.fromEntries(['climate','horizon','deepTint','shoalTint','flame','beacon','night','tide','veil','grain']
  .map(k=>[k,{value:new Vector3()}]));
 u.sea={value:.032};
 return {u,paint:new MeshBasicMaterial(),solids:new Group(),hidden:new Group(),gl:{domElement:{clientWidth:width}}};
}
function budget(root){
 let n=0,meshes=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;
  const {attributes:a}=o.geometry;
  assert.ok(a.position.count>0&&a.position.count%3===0,o.name);
  for(const field of Object.values(a))assert.ok(field.array.every(Number.isFinite),o.name);
  n+=a.position.count/3;
 });
 assert.ok(n>1000&&n<24500,'additional triangles '+n);
 assert.ok(meshes<=22,'additional meshes '+meshes);
 return n;
}
function pose(root){
 root.updateMatrixWorld(true);
 const all=[];
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
  all.push(o.visible,...o.matrixWorld.elements);
 });
 return all;
}

// Cast independent rays through each tread centre and at shoulder height.
// All moving geometry, including the wings and the ferries at high water,
// must fit the volumes that control hiding on an orbit.
function sightLines(d,b,view){
 const ray=new Ray();
 ray.direction.set(Math.sin(view.yaw),Math.tan(view.pitch),Math.cos(view.yaw)).normalize();
 for(const {g,box} of d.sites){
  if(!g.visible)continue;
  const actual=new Box3().setFromObject(g);
  assert.ok(box.containsBox(actual),g.name+' sweeps beyond its reserved space');
  for(const q of b.cells)for(const y of [.021,1.54]){
   ray.origin.set(q.x,q.y+y,q.z);
   assert.ok(!ray.intersectsBox(actual),g.name+' hides '+q.id);
  }
 }
}

for(const id of ids)test('V3 Varda · '+id+' can be turned, played, held and restored',async()=>{
 const b=board(id),game=rules(b,'2'),start=game.start(),copy=structuredClone(start);
 const art=studio(),land=await buildLand(art,b);
 const original=land.floor.geometry.clone(),vertices=original.attributes.position.array;
 const d=await diorama(art,b,land);
 assert.ok(art.solids.children.includes(d.root));
 assert.ok(capitalVista(id)?.every(Number.isFinite));
 assert.equal(!!d.river,!b.boss);
 assert.deepEqual(land.floor.geometry.attributes.position.array,vertices,'original survey and mesh positions');
 const triangles=budget(d.root);
 const shot=(time,s=start,clip=null,still=false,view=home)=>{
  art.u.sea.value=b.seaLevels[s.tide];
  land.update(time,s,view,still,clip);
  d.tick(time,s,view,still,clip);
  return pose(d.root);
 };
 const a=shot(1.33);
 assert.ok(d.root.getObjectByName(moving[id]));
 for(const {g} of d.sites)assert.ok(g.visible,g.name+' missing on arrival');
 assert.notDeepEqual(shot(4.29),a,'live movement');
 assert.deepEqual(shot(0,start,null,true),shot(18,start,null,true),'reduce motion');
 assert.deepEqual(shot(1.33),a,'seek back');
 assert.deepEqual(start,copy,'the painter must leave the ledger untouched');
 let state=start,signals=0;
 for(let i=0;i<100&&!state.result;i++){
  const order=autoOrder(state,game,b);
  const out=game.apply(state,order.id,order.tile);
  assert.ok(out.ok,out.reason);
  for(const event of out.events){
   if(!event.safe&&!['witness','beacon','seal'].includes(event.order))continue;
   signals++;
   const before=shot(1.33,state,{event,progress:0});
   const mid=shot(1.33,state,{event,progress:event.safe?.86:.513});
   assert.notDeepEqual(mid,before,event.actor+' at '+event.to+' moves the mechanism');
   assert.deepEqual(shot(1.33,state,{event,progress:0}),before,'scrub the signal');
  }
  state=out.state;
 }
 assert.equal(state.result,'win');
 assert.ok(signals>0);
 const victory=structuredClone(state);
 assert.notDeepEqual(shot(1.33,state),a);
 if(b.boss)for(const [i,tile] of b.controls.entries()){
  assert.ok(d.root.getObjectByName('Charge chain · '+tile).visible);
  assert.ok(d.root.getObjectByName('Patient light · '+(i+1)).visible);
 }
 for(let i=0;i<24;i++){
  const view={...home,yaw:home.yaw+i*Math.PI/12,pitch:[.423,.69,.455,1.02][i%4]};
  const s=i%2?state:start;
  shot(i*.387,s,null,false,view);
  sightLines(d,b,view);
 }
 assert.deepEqual(shot(1.33),a);
 assert.deepEqual(state,victory);
 // A compact viewport must keep every mechanism, including the optional
 // missions. It can drop individual leaves, facets and additional birds.
 const phone=studio(390),small=await diorama(phone,b,{...land,floor:{geometry:original}});
 assert.ok(small.root.getObjectByName(moving[id]));
 assert.ok(budget(small.root)<triangles);
 const portrait={...home,pitch:.69};
 for(const s of [start,state]){
  land.update(1.33,s,portrait,true);
  phone.u.sea.value=b.seaLevels[s.tide];
  small.tick(1.33,s,portrait,true);
  sightLines(small,b,portrait);
 }

});

test('A saved patrol on the lower Varda survey keeps its original roof heights',async()=>{
 const b=board('feast',true),art=studio(),land=await buildLand(art,b);
 const s=rules(b,'1').start();
 land.update(1.33,s,home,false);
 const original=pose(land.root);
 const d=await diorama(art,b,land);
 d.tick(1.33,s,home,false);
 assert.equal(b.revision,1);
 assert.equal(d.sites.length,0);
 assert.ok(d.root.getObjectByName('Retaining walls · feast'));
 assert.deepEqual(pose(land.root),original);
});
