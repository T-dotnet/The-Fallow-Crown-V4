import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {FUR,HORN,LEATHER,ENAMEL} from './dist/shrine/forge.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {equipmentPose} from './dist/varda/effects-spoils.mjs';

const direct=g=>g.children.find(child=>child.isMesh);
const at=(node,x=0,y=0,z=0)=>node.localToWorld(new T.Vector3(x,y,z));
const bounds=node=>new T.Box3().setFromObject(node,true);
function sample(a,time,pose={},reduce=false){
 a.tick(time,reduce,pose);
 a.root.updateMatrixWorld(true);
 const values=[];
 // The hidden arrow retains its last aim until the next draw.
 a.root.traverseVisible(node=>values.push(...node.matrixWorld.elements));
 assert.ok(values.every(Number.isFinite),a.root.name+' pose');
 assert.ok(a.contact().every(Number.isFinite));
 return values;
}
function inspect(a){
 let draws=0,triangles=0;
 a.root.traverse(node=>{
  if(!node.isMesh)return;
  const g=node.geometry,{position}=g.attributes;
  assert.equal(position.count%3,0,a.root.name+' incomplete triangle');
  for(const attr of Object.values(g.attributes)){
   assert.equal(attr.count,position.count);
   assert.ok(attr.array.every(Number.isFinite),a.root.name+' invalid attribute');
  }
  assert.ok(Number.isFinite(g.boundingSphere.radius));
  draws++;triangles+=position.count/3;
 });
 const budgets={mire:[19,19500],extra:[21,20500],thorn:[17,10000]};
 const [drawLimit,triangleLimit]=budgets[a.id];
 assert.ok(draws<=drawLimit&&triangles<=triangleLimit,a.root.name+' '+draws+' draws, '+triangles+' triangles');
}
function silhouette(node){
 const g=direct(node).geometry;
 g.computeBoundingBox();
 return [g.attributes.position.count,...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()].join('/');
}
function officer(a){
 assert.equal(a.guard.name,'Guard Shield');
 assert.equal(a.sidearm.name,'Watch Sword');
 const sword=a.sidearm,hinge=sword.position.clone(),idle=sword.rotation.x;
 let angle=idle;
 for(let i=0;i<=48;i++){
  sample(a,2.04,{action:'death',progress:i/48});
  assert.ok(bounds(sword).min.y>0,a.root.name+' buried sidearm at '+i);
  assert.ok(Math.abs(sword.rotation.x-angle)<.115,'Sword jumped during fall');
  assert.deepEqual(sword.position,hinge);
  angle=sword.rotation.x;
 }
 assert.ok(bounds(sword).min.y<.018);
 const settled=sample(a,3,{dead:true});
 sample(a,1.07,{action:'death',progress:.34});
 assert.deepEqual(sample(a,5,{dead:true}),settled);
 sample(a,2.1);
 assert.equal(sword.rotation.x,idle);
 for(const [distance,height] of [[1,-.38],[2,.38]]){
  sample(a,2.1,{action:'attack',progress:.46,distance,height});
  const p=new T.Vector3(...a.contact());
  assert.ok(p.distanceTo(new T.Vector3(0,.89+height,distance))<.021,a.root.name+' pike');
  assert.ok(a.sword.geometry.attributes.position.array.some((y,i)=>i%3===1&&Math.abs(y-1.305)<1e-6));
 }
}
function sentry(a){
 const g=a.sword.geometry;
 assert.equal(g.drawRange.count,g.attributes.position.count-30,'Straight placeholder string remains hidden');
 for(const kind of ['fire','volley']){
  const shoot=progress=>sample(a,1.9,{action:'attack',kind,progress,distance:4.1,height:kind==='fire'?-.38:.38});
  shoot(.37099);
  assert.ok(a.shaft.visible&&a.nocked.visible);
  const hand=at(a.arms[0].hand),nock=at(a.nocked),tip=at(a.nocked,0,0,.636);
  assert.ok(hand.distanceTo(nock)<1e-4);
  assert.ok(tip.distanceTo(at(a.shaft,0,0,.788))<1e-5);
  for(const line of a.strings)assert.ok(at(line).distanceTo(nock)<1e-4);
  const ray=new T.Raycaster(nock,tip.clone().sub(nock).normalize(),0,nock.distanceTo(tip));
  assert.equal(ray.intersectObject(direct(a.neck),false).length,0,a.root.name+' arrow must clear visor');
  shoot(.371);assert.ok(!a.shaft.visible&&!a.nocked.visible);
 }
}
function animal(a,district){
 const ram=['cistern','salvage'].includes(district);
 const tags=node=>direct(node).geometry.attributes.surface.array;
 assert.equal(tags(a.neck).includes(HORN)||district==='cistern',ram);
 if(!ram){
  const {position,pigment}=direct(a.tail).geometry.attributes;
  assert.ok(position.count/3>200,district+' curved tail');
  assert.ok(new Set(pigment.array.filter((_,i)=>i%3===0)).size>=2,district+' contrasting locks');
 }
 for(const {foot,shank} of a.legs){
  assert.equal(tags(foot).includes(LEATHER),ram);
  assert.ok(tags(foot).includes(FUR));
  if(!ram)assert.ok(tags(shank).includes(ENAMEL),district+' ankle setting');
 }
 const step=progress=>{
  sample(a,2.34,{action:'attack',kind:'charge',progress,distance:1});
  return a.legs.filter(l=>l.front).map(leg=>bounds(leg.foot).min.y);
 };
 const standing=step(0),rear=step(.24),land=step(.46);
 assert.ok(standing.every(h=>Math.abs(h)<.015),district+' foot height');
 assert.ok(rear.every((h,i)=>h-standing[i]>.027),district+' windup');
 assert.ok(land.every((h,i)=>Math.abs(h-standing[i])<.009),district+' landing');
 assert.ok(at(a.neck,0,.383,-.009).distanceTo(new T.Vector3(...a.contact()))<1e-5);
}
function plunder(a,u){
 for(const [gain,node] of u.id==='mire'?[['shield',a.guard],['blade',a.sidearm]]:
     u.id==='extra'?[['silver',a.purse]]:[['hide',a.root]]){
  const e={target:u.id,loot:{[gain]:1}};
  equipmentPose(a,u,e,.46);assert.equal(node.visible,false);
  if(u.id==='mire')assert.equal(a.sword.visible,true);
  equipmentPose(a,u,e,.44);assert.equal(node.visible,true);
 }
}

test('Varda district patrols retain animated contacts and loot in fixed mobile batches',async t=>{
 const shapes={mire:new Set(),extra:new Set(),thorn:new Set()};
 const barding=new Set();
 for(const district of ids)await t.test(district,()=>{
  const map=board(district);
  const members=s=>s.units.filter(u=>u.side==='enemy'&&u.id!=='boss');
  const team=members(rules(map,1).start());
  assert.deepEqual(team.map(u=>u.id),members(rules(map,2).start()).map(u=>u.id));
  const art={actors:new T.Group(),paint:new T.MeshBasicMaterial({side:T.DoubleSide})};
  for(const unit of team){
   const before=structuredClone(unit);
   const a=levy(art,map,unit);
   assert.equal(a.id,unit.id);assert.equal(a.root.name,unit.name);
   inspect(a);
   shapes[a.id].add(silhouette(a.neck));
   const idle=sample(a,1.21);
   if(a.id==='mire')officer(a);
   else if(a.id==='extra')sentry(a);
   else{barding.add(silhouette(a.body));animal(a,district)}
   plunder(a,unit);
   for(const action of ['move','hurt','death'])sample(a,3.9,{action,progress:action==='death'?1:.39,steps:2});
   assert.ok(Math.abs(bounds(a.root).min.y)<.017,unit.name+' rest height');
   assert.deepEqual(sample(a,1.21),idle,unit.name+' rewind');
   assert.deepEqual(sample(a,1.2,{},true),sample(a,7.3,{action:'attack',progress:.46},true));
   assert.deepEqual(unit,before);
  }
  assert.equal(art.actors.children.length,team.length);
 });
 assert.deepEqual(Object.values(shapes).map(group=>group.size),[10,10,9]);
 assert.equal(barding.size,9);
});
