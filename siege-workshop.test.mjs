import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {paintSource} from './dist/shrine/lacquer.mjs';
import {dioramaBoard,playable} from './dist/siege/fields/battles.mjs';
import {siegeBoard,sites} from './dist/siege/board.mjs';
import {buildLand as field} from './dist/siege/fields/battle.mjs';
import {buildLand as fortress} from './dist/siege/land.mjs';
import {studio} from './dist/v4/diorama/dungeon/studio.mjs';
import {contour} from './dist/v4/diorama/dungeon/wilds.mjs';
import {depths} from './dist/v4/diorama/acts/depths.mjs';
import {themes} from './dist/v4/diorama/acts/themes.mjs';
import {body} from './dist/dungeon/bodies/index.mjs';
import {poseFoe} from './dist/lantern/foes.mjs';
import {paintFigure} from './dist/v4/scene/figures.mjs';
import {warnings} from './dist/dungeon/rules.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeElemental} from './dist/lantern/elemental.mjs';

// Only the canvas paint commands need a browser. Use the real mesh builders,
// joints, uniforms and saved poses in the headless geometry checks.
const quiet=()=>{};
const brush=new Proxy({createRadialGradient:()=>({addColorStop:quiet})},{get:(t,k)=>t[k]??quiet});
function workshop(board){
 const u={};
 for(const k of ['climate','horizon','deepTint','shoalTint','flame','beacon','grain','shadowInk','eye','energy','spell'])u[k]={value:new Vector3};
 for(const k of ['sea','clockTime','hit','detailTier'])u[k]={value:0};
 const paint=new ShaderMaterial({uniforms:u,fragmentShader:paintSource()});
 const art={u,paint,hidden:new Group,solids:new Group,stage:new Group,water:{material:{fragmentShader:'c+=energy*.47'}},diorama:{}};
 const plan=studio(board,depths[board.dungeon.theme]||themes.gate);
 const {document,Path2D}=globalThis;
 try{
  globalThis.Path2D=class{moveTo(){}lineTo(){}};
  globalThis.document={createElement:()=>({getContext:()=>brush})};
  plan.prepare(art);
 }finally{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 }
 return art;
}
function validate(root,geometry=true){
 root.updateMatrixWorld(true);
 let count=0;
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform');
  if(!o.isMesh||!geometry)return;
  const {attributes}=o.geometry;
  count+=attributes.position.count;
  for(const [key,a] of Object.entries(attributes)){
   assert.equal(a.count,attributes.position.count,o.name+' '+key);
   assert.ok(a.array.every(Number.isFinite),o.name+' '+key);
  }
 });
 return count;
}
const sole=(o,key)=>{
 const part=o.getObjectByName(key);
 assert.ok(part,key);return part;
};
const view={yaw:-.367,pitch:.502,span:21,look:[0,2,0]};
for(const id of playable)test(id+' · continuous banks keep every foothold at its surveyed height',async()=>{
 const b=dioramaBoard(id),{look}=await import('./dist/siege/fields/'+id+'.mjs');
 const land=contour(b,look.ground);
 assert.ok(land.edges.length>20);
 for(const t of land.edges){
  assert.ok(Math.abs(land.at(t.x,t.z)-t.y)<1e-6,t.id);
  for(const [u,v] of [[.5,0],[0,.5]]){
   const h=land.at(t.x+u,t.z+v),other=land.at(t.x+u+1e-6,t.z+v+1e-6);
   assert.ok(Number.isFinite(h)&&Math.abs(h-other)<.001,t.id+' seam');
  }
 }
});
const accents={bloom:'Orchard lamps',swamp:'Diorama · Peat pools',forest:'Hart · Votive 4',desert:'The buried king',ship:'Striking arm',
 keep:'Diorama · Pavises 1',gate:'Diorama · Sun pennon -1',abbey:'Diorama · Gate bell 5',falls:'Diorama · Mill wheel'};
for(const id of [...playable,...Object.keys(sites)])test(id+' · V5 land and every garrison miniature have finite geometry and seekable joints',async()=>{
 const open=playable.includes(id),b=open?dioramaBoard(id):siegeBoard(id);
 const art=workshop(b),land=await (open?field:fortress)(art,b),{root}=land;
 const state=rules(b).start({turnOrder:'party'});
 const accent=sole(root,accents[id]);
 for(const enemy of b.dungeon.foes){
  const a=body(art,enemy.body);
  a.type=enemy.body;a.id=enemy.key;
  const count=validate(a.root);
  art.hall.dress(a);paintFigure(a.root);
  assert.ok(validate(a.root)>count,enemy.body);
  for(const pose of [{attack:.52},{move:1},{hit:1},{fall:.62},{reduce:true}]){
   poseFoe(a,1.86,pose);validate(a.root,false);
  }
 }
 if(!open){
  const bank=sole(root,'Diorama · River margins').geometry.attributes;
  assert.ok(bank.uv.array.some(u=>u===46));
 }else{
  const soil=sole(root,'Diorama · Living banks').geometry.attributes;
  assert.ok(soil.position.count>0);
  for(let i=0;i<soil.position.count;i++)assert.ok(soil.normal.getY(i)>0&&soil.uv.getX(i)>=46);
 }
 land.update(2,state,view);
 validate(root);
 if(id==='forest'){
  assert.equal(accent.visible,false);
  const foe=state.units.find(u=>u.id===b.dungeon.foes[4].key),before=foe.hp;
  foe.hp=0;land.update(3,state,view);assert.ok(accent.visible);
  foe.hp=before;land.update(2,state,view);assert.equal(accent.visible,false);
 }
 if(id==='bloom'){
  const spike=sole(root,'Thorn cluster 0'),dust=sole(root,'Toxic pollen 0');
  const attack=state.intents.find(x=>x.name==='Spiked roots');
  const pollen=state.intents.find(x=>x.name==='Toxic pollen');
  assert.deepEqual(spike.position.toArray(),[...b.point(attack.tiles[0])]);
  assert.equal(dust.position.x,b.cell(pollen.tiles[0]).x);
  assert.equal(dust.position.z,b.cell(pollen.tiles[0]).z);
  const initial=spike.scale.y;
  land.update(2,state,view,false,{event:attack,progress:.46});
  assert.ok(spike.scale.y>initial*2);
  land.update(2,state,view,false,{event:attack,progress:.98});
  assert.equal(spike.scale.y,initial);
 }
 if(id==='ship'){
  state.round=4;
  const strikes=warnings(b,state);
  assert.equal(strikes.length,2);
  let snapshot;
  for(const event of [...strikes,strikes[0]]){
   land.update(3,state,view,false,{event,progress:.44});
   assert.equal(accent.visible,true);
   assert.equal(accent.position.x,b.cell(event.from).x);
   const p=accent.geometry.attributes.position;
   assert.ok(p.array.every(Number.isFinite));
   assert.ok(accent.position.z+accent.geometry.boundingSphere.center.z+accent.geometry.boundingSphere.radius>=b.cell(event.to).z);
   if(event===strikes[0]){
    if(snapshot)assert.deepEqual(p.array,snapshot);
    else snapshot=p.array.slice();
   }
  }
  land.update(2,{...state,solved:true},view);
  assert.equal(sole(root,'The octopus').visible,false);
  assert.equal(accent.visible,false);
 }
 land.update(7,state,view,true);validate(root,false);
 const pose=accent.matrixWorld.clone();
 land.update(91,state,view,true);validate(root,false);
 assert.deepEqual(accent.matrixWorld.elements,pose.elements);
});

for(const id of playable)test(id+' · hazard effects cover the marked squares and respect reduced motion',()=>{
 const board=dioramaBoard(id),art=workshop(board),fx=makeElemental(art,board,{});
 const s=rules(board).start({turnOrder:'party'});
 s.round=4;
 const events=warnings(board,s);
 assert.ok(events.length>0);
 const read=()=>art.hidden.children.map(({geometry:{drawRange,attributes}})=>{
  const n=drawRange.count;
  assert.ok(n<attributes.position.count&&n%3===0);
  for(const a of Object.values(attributes))assert.ok(a.array.subarray(0,n*a.itemSize).every(Number.isFinite));
  return attributes.position.array.slice(0,n*3);
 });
 for(const e of events)for(const level of [0,1]){
  art.u.detailTier.value=level;
  const frame=(at,reduce=false)=>{fx.update(s,e,at,1,reduce,view);return read()};
  const hit=frame(.46);
  const quiet=frame(.46,true);
  assert.ok(hit[1].length>quiet[1].length);
  assert.deepEqual(quiet,frame(.29,true));
  for(const id of e.tiles){
   const [x,,z]=board.point(id);
   assert.ok(quiet[1].some((v,i,a)=>i%3===0&&Math.hypot(v-x,a[i+2]-z)<.44),e.name+' misses '+id);
  }
  for(const t of [.09,.257,.41,.553,.684,.904])frame(t);
  assert.deepEqual(frame(.46),hit);
  assert.ok(frame(1).every(a=>a.length===0));
 }
 fx.dispose();
});
