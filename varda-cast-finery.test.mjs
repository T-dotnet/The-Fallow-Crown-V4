import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {veyra as foreshore} from './dist/shrine/foreshore-veyra.mjs';
import {cast} from './dist/varda/scene-cast.mjs';
import {player} from './dist/varda/film-cast.mjs';
import {ENAMEL,METAL,GLOW} from './dist/shrine/forge.mjs';

const stage=()=>({actors:new Group(),paint:new MeshBasicMaterial()});
function meshes(a){
 const parts=[];
 a.root.traverse(o=>{if(o.isMesh)parts.push(o)});
 return parts;
}
function bounds(mesh){
 mesh.geometry.computeBoundingBox();
 return mesh.geometry.boundingBox;
}
const count=o=>o.geometry.attributes.position.count;
const fittings=['Chamfron and bridle','Cavalry helmet','Lamellar spaulder','Lamellar spaulder','The Last Key'];

test('Last Key fittings match the film, retaining Foreshore geometry, charge, reins and key dimensions',async()=>{
 const original=foreshore(stage());
 const {boss}=await cast(stage(),{boss:true},{units:[{id:'boss',side:'enemy'}]});
 const film=await player(stage(),'veyra');
 const prior=meshes(original),newParts=meshes(boss),onFilm=meshes(film);
 assert.equal(newParts.length,prior.length);
 assert.deepEqual(newParts.map(o=>o.name),onFilm.map(o=>o.name));
 const changed=[];
 let added=0;
 for(const [i,mesh] of newParts.entries()){
  const base=prior[i];
  assert.equal(base.name,mesh.name);
  if(count(mesh)>count(base))changed.push(mesh.name);
  added+=(count(mesh)-count(base))/3;
  for(const [key,a] of Object.entries(base.geometry.attributes)){
   const b=mesh.geometry.attributes[key].array;
   assert.ok(a.array.every((n,j)=>n===b[j]),mesh.name+' changed original '+key);
   const c=onFilm[i].geometry.attributes[key].array;
   assert.equal(b.length,c.length);
   assert.ok(b.every((n,j)=>n===c[j]),mesh.name+' film differs in '+key);
  }
 }
 assert.deepEqual(changed.sort(),fittings.slice().sort());
 assert.ok(added<2100,'keep the mobile budget within three percent');
 const helmet=bounds(boss.root.getObjectByName('Cavalry helmet'));
 assert.ok(helmet.max.x>.24&&helmet.min.x<-.24,'both wing crests are visible');
 assert.ok(bounds(boss.key).equals(bounds(original.root.getObjectByName('The Last Key'))));
 for(const action of ['boss','win'])for(const progress of [.44,.97,.18,.44]){
  for(const actor of [original,boss]){
   actor.tick(2.27,false,{action,progress,result:action==='win'?'win':''});
   actor.root.updateMatrixWorld(true);
  }
  for(const [i,mesh] of newParts.entries())
   assert.ok(mesh.matrixWorld.equals(prior[i].matrixWorld),mesh.name+' missed its joint '+action);
 }
});

test('The new cloak seals and working tools stay on their original joints and effect tips',async()=>{
 for(const [id,tip] of [['marshal',.751],['torch',.282]]){
  const a=await player(stage(),id);
  const surface=m=>m.geometry.attributes.surface.array;
  assert.equal(a.sword.userData.tipY,tip);
  assert.ok(surface(a.cape).includes(ENAMEL));
  assert.ok(surface(a.sword).includes(METAL)&&surface(a.sword).includes(ENAMEL));
  assert.equal(surface(a.sword).includes(GLOW),id==='torch');
  assert.ok(Math.abs(bounds(a.sword).max.y-(id==='torch'?.39:tip))<.003);
  assert.ok(meshes(a).length<=(id==='torch'?17:18));
 }
});
