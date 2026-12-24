import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {group,MOSAIC,ENEMY} from './dist/shrine/forge.mjs';
import {FUR,HORN,ENAMEL,STEEL} from './dist/shrine/materials.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';

const actors=group(),paint=new T.MeshBasicMaterial();
const [mire,extra,thorn]=['mire','extra','thorn'].map(id=>enemy({actors,paint},id));
const v=(node,...p)=>node.localToWorld(new T.Vector3(...p));
const height=a=>new T.Box3().setFromObject(a.root,true).min.y;
function inspect(a){
 let tris=0,meshes=0;
 const tags=new Set();
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;
  const {attributes:g}=o.geometry;
  tris+=g.position.count/3;
  for(const key of ['position','normal','surface','pigment','uv']){
   assert.equal(g[key].count,g.position.count);
   assert.ok(g[key].array.every(Number.isFinite),a.id+' '+key);
  }
  for(const v of g.surface.array)tags.add(v);
 });
 assert.ok(tris<=26000&&meshes<=22,a.id+' rendered in '+meshes+' parts, '+tris+' triangles');
 return tags;
}
function pose(a,time,p={},reduce=false){
 a.tick(time,reduce,p);
 a.root.updateMatrixWorld(true);
 const values=[];
 a.root.traverse(o=>values.push(...o.matrixWorld.elements,Number(o.visible)));
 assert.ok(values.every(Number.isFinite));
 return values;
}

test('Glassfen armour, ivory and fur retain face and icon UVs in mobile-sized batches',()=>{
 assert.deepEqual(actors.children,[mire.root,extra.root,thorn.root]);
 for(const [a,expected] of [[mire,[MOSAIC,STEEL,FUR]],[extra,[ENEMY,STEEL]],[thorn,[FUR,HORN]]]){
  const tags=inspect(a);
  for(const tag of [...expected,ENAMEL])assert.ok(tags.has(tag),a.id+' finish '+tag);
 }
});
test('The Warden lands his spear on the selected tile even across a stair and a long step',()=>{
 for(const distance of [1,2])for(const height of [-.38,0,.38]){
  pose(mire,2.1,{action:'attack',kind:'cleave',progress:.46,distance,height});
  const contact=new T.Vector3(...mire.contact());
  assert.ok(contact.distanceTo(new T.Vector3(0,.89+height,distance))<.021,contact.toArray().join(', '));
 }
});
test('The Warden opens his guard before a clean strike and recoils from a blocked spear',()=>{
 const idle=pose(mire,2.1);
 for(const dead of [false,true]){
  const incoming=pose(mire,2.1,{incoming:{kind:'strike',progress:.46,dead}});
  assert.notDeepEqual(incoming,idle);
  assert.deepEqual(pose(mire,2.1,{action:dead?'death':'hurt',kind:'strike',progress:0}),incoming);
 }
 const attack={action:'attack',kind:'cleave',progress:.59};
 assert.notDeepEqual(pose(mire,3.8,attack),pose(mire,3.8,{...attack,blocked:'parry'}));
});
test('A blocked blow is met from the standing pose and the parry returns to it',()=>{
 const idle=pose(mire,2.1),at=progress=>pose(mire,2.1,{action:'guard',kind:'strike',progress});
 const delta=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
 assert.ok(delta(at(0),idle)<1e-6,'starts');
 assert.ok(delta(at(.001),idle)<.002,'enters gently');
 assert.ok(delta(at(.46),idle)>.1,'parries at contact');
 assert.ok(delta(at(.999),at(1))<.002,'settles');
 assert.ok(delta(at(1),idle)<1e-6,'ends');
});
test('A dazed figure eases into the slump and keeps it through a blow',()=>{
 const delta=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
 for(const a of [mire,extra,thorn]){
  const at=p=>pose(a,2.1,p),idle=at({}),slump=at({action:'stun',daze:1});
  assert.ok(delta(idle,slump)>.02,a.id+' slumps');
  assert.ok(delta(at({action:'stun',kind:'interrupt',progress:0}),idle)<1e-6,a.id+' starts upright');
  assert.ok(delta(at({action:'stun',kind:'interrupt',progress:1}),slump)<1e-6,a.id+' ends slumped');
  assert.ok(delta(at({action:'hurt',kind:'strike',progress:1,daze:1}),slump)<1e-6,a.id+' stays down');
  assert.ok(delta(at({action:'stun',daze:0}),idle)<1e-6,a.id+' rouses');
 }
});
test('Both Sentry arrows share the wrist, string, in-flight launch point and release frame',()=>{
 for(const kind of ['fire','volley']){
  const shoot=progress=>pose(extra,3.8,{action:'attack',kind,progress,height:-.76,distance:4.1});
  shoot(.37099);
  assert.ok(extra.shaft.visible&&extra.nocked.visible);
  const a=v(extra.nocked,0,0,0);
  assert.ok(a.distanceTo(v(extra.arms[0].hand,0,0,0))<.0001);
  assert.ok(v(extra.nocked,0,0,.636).distanceTo(v(extra.shaft,0,0,.788))<.00001);
  for(const s of extra.strings)assert.ok(a.distanceTo(v(s,0,0,0))<.0001);
  shoot(.371);
  assert.ok(!extra.shaft.visible&&!extra.nocked.visible);
 }
});
test('The Thornback raises its front hooves before the impact and stamps both back down',()=>{
 const feet=t=>{
  pose(thorn,2.34,{action:'attack',kind:'slam',progress:t,distance:1});
  return thorn.legs.filter(l=>l.front).map(l=>v(l.foot,0,0,0).y);
 };
 const idle=feet(0),rear=feet(.24),stamp=feet(.46);
 assert.ok(rear.every((y,i)=>y>idle[i]+.031));
 assert.ok(stamp.every((y,i)=>Math.abs(y-idle[i])<.007));
});
test('Every enemy can seek through walking, wounds and death and recover the same idle pose',()=>{
 for(const a of [mire,extra,thorn]){
  const idle=pose(a,2.4);
  assert.notDeepEqual(pose(a,3.7),idle);
  for(const action of ['move','guard','stun','hurt','death']){
   for(const progress of [0,.38,.82,1])pose(a,1.71,{action,progress,steps:2,kind:'interrupt'});
  }
  assert.ok(Math.abs(height(a))<.014,a.id+' should rest on the ground');
  const settled=pose(a,2.3,{dead:true});
  assert.deepEqual(pose(a,4.7,{dead:true}),settled);
  assert.deepEqual(pose(a,2.4),idle);
  assert.deepEqual(pose(a,1.2,{},true),pose(a,7.3,{action:'attack',progress:.46},true));
 }
});
