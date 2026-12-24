import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,Mesh,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,SKIN,zero} from './dist/shrine/forge.mjs';
import {board} from './dist/lantern/maps.mjs';
import {buildLand} from './dist/lantern/land.mjs';
import {worker} from './dist/v3/finale/craft.mjs';
import {villager} from './dist/v3/settlements/people.mjs';
import {makeCast} from './dist/shrine/cinema-cast.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import * as granary from './dist/shrine/thresher-board.mjs';
import {workshop} from './dist/v4/scene/tempera.mjs';

const paint=new MeshBasicMaterial({side:DoubleSide});
// Check the first surface along each sightline. Counting skin vertices
// alone misses eyes buried by a veil or a brow hidden under a cap.
function portrait(node,x,y){
 const mesh=new Mesh(node.geometry,paint),{surface,pigment}=mesh.geometry.attributes;
 function sample(u,v){
  const [hit]=new Raycaster(new Vector3(u,v,1),new Vector3(0,0,-1)).intersectObject(mesh);
  assert.ok(hit,node.name);
  assert.equal(surface.getX(hit.face.a),SKIN,node.name);
  return {red:pigment.getX(hit.face.a),z:hit.point.z};
 }
 const nose=sample(0,y-.022);
 for(const s of [-1,1]){
  const iris=sample(s*x,y);
  assert.ok(iris.red<.3&&nose.red>.55&&nose.z>iris.z+.005,node.name);
 }
}

test('The quarry boatman and all five town head coverings leave both eyes and the nose clear',()=>{
 const m=new Forge();
 worker(m,zero,1,'a82c21',.431);
 portrait(m.bake(null,paint),.0417,.6084);
 for(const hat of ['cap','veil','scarf','fur','youth']){
  const person=villager({actors:new Group(),paint},hat,zero,{hat});
  person.tick(0);
  assert.equal(person.root.children.length,1);
  portrait(person.root.children[0],.034,.861);
 }
});

test('Both Rimeway portraits are visible and fold away independently on rescue or replay',async()=>{
 const b=board('rimeway'),u={};
 for(const key of ['horizon','flame','deepTint','shoalTint'])u[key]={value:new Vector3()};
 for(const key of ['climate','beacon','sea','night','grain'])u[key]={value:0};
 const land=await buildLand({solids:new Group(),hidden:new Group(),paint,u},b);
 const view={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
 const cells=b.workers.map(id=>land.root.getObjectByName('Frozen cutter · '+id));
 assert.equal(cells.length,2);
 for(const [index,cell] of cells.entries()){
  assert.ok(cell.isMesh&&!cell.children.length);
  portrait(cell,.0375,.673);
  const to=b.workers[index],other=cells[1-index];
  land.update(2,{},view,false,{event:{order:'use',to},progress:.5});
  assert.ok(cell.visible&&cell.scale.y>0&&cell.scale.y<1);
  assert.equal(other.scale.y,1);
  land.update(2,{bells:[to]},view);
  assert.ok(!cell.visible&&other.visible);
  land.update(2,{},view);
  assert.ok(cell.visible&&cell.scale.y===1);
 }
});

test('V4 film costumes retain Mara’s scar gesture, Ivo’s drawing hand and the hidden bowstring',async t=>{
 const before=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3',illumination:'v4'}}};
 t.after(()=>{if(before===undefined)delete globalThis.document;else globalThis.document=before});
 const film=reelById('thresh-out'),opening=reelById('thresh-in');
 // Expose the figure marker without asking a headless test for a cloth canvas.
 const stage=()=>({actors:new Group(),paint:Object.assign(new MeshBasicMaterial(),{uniforms:{pigments:{value:null}}})});
 const art=stage();
 art.illumination=workshop(art);
 const classic=await makeCast(stage(),film,granary),fitted=await makeCast(art,film,granary);
 const {mara,archer}=fitted.crew,head=a=>a.neck.children.find(o=>o.isMesh);
 assert.equal(mara.root.getObjectByName('Vesna’s comb').parent,head(mara));
 assert.equal(mara.root.getObjectByName('Mara · sheaf and pearls').parent,mara.torso);
 assert.ok(head(archer).geometry.attributes.position.count>head(classic.crew.archer).geometry.attributes.position.count);
 const bow=archer.sword.geometry;
 assert.ok(bow.drawRange.count>classic.crew.archer.sword.geometry.drawRange.count);
 assert.equal(bow.drawRange.count,bow.attributes.position.count-30);
 for(const a of [mara,archer]){
  assert.deepEqual(head(a).scale,head(classic.crew[a.id]).scale);
  assert.ok(head(a).geometry.attributes.surface.array.every(tag=>tag>=128&&tag<256));
 }
 function sample(cast,shot){
  cast.update(shot,.62,shot.start+.62*shot.duration);
  cast.crew.archer.root.updateMatrixWorld(true);
  // The scripted arm itself. The rest of a V4a company is free to act.
  const {shoulder,elbow,hand}=cast.crew.mara.arms[1];
  return [shoulder,elbow,hand].flatMap(j=>j.quaternion.toArray());
 }
 const scar=film.shots.find(s=>s.act?.mara==='scar');
 assert.deepEqual(sample(fitted,scar),sample(classic,scar));
 const draw=opening.shots.find(s=>s.act?.archer==='draw');
 const start=await makeCast(art,opening,granary);
 sample(start,draw);
 assert.ok(start.crew.archer.nocked.visible);
 assert.ok(start.crew.archer.strings.every(line=>line.scale.y>0&&line.matrixWorld.elements.every(Number.isFinite)));
});
