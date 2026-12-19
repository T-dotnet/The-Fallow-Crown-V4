import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {schools,rite,selfRite} from './dist/shrine/callings.mjs';
import {icon} from './dist/shrine/icons.mjs';
import {orders} from './dist/v2/campaign-hud.mjs';
import {choice} from './dist/varda/hud-orders.mjs';
import {company} from './dist/v2/company.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';
import {cell} from './dist/v2/glassfen/board.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {pose,shotEvent,schoolArt,impact}=await import('./dist/v2/effects-motion.mjs');
const {makeEffects}=await import('./dist/v2/effects.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
const {duration}=await import('./dist/v2/tempo.mjs');
if(prior===undefined)delete globalThis.document;
else globalThis.document=prior;

const value=v=>({value:v});
const art={actors:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),
 u:{energy:value(new Vector3()),spell:value(new Vector3()),hit:value(0),sea:value(.032),wake:value(new Vector2())}};
const view={pitch:.43,yaw:-.392},game=initiative(fen);
const fx=makeEffects(art),actors=company(art,{units:[{side:'hero',id:'mara'}]});
const streams=[fx.ink,fx.light];
function order(j,wet=false){
 const s=game.start({job:j.id,party:[]}),id=j.skills[0].id;
 s.units[0].hp-=14;s.units[0].poison=2;
 s.units[1].at='C6';s.units[2].at='C7';s.units[3].at='D6';
 if(wet)s.ice={C6:2,C7:1};
 const q=game.apply(s,id,selfRite(id)?undefined:'C6');
 assert.ok(q.ok,id+' '+q.reason);
 return {s,e:q.events[0],state:q.state};
}
function draw({s,e},t,reduce=false){
 const sample=pose(actors,{...s,units:[s.units[0]]},e,t,2.15,reduce,art.u);
 fx.update(s,actors,view,{event:e,progress:t},reduce,sample);
 for(const batch of streams){
  const attributes=batch.mesh.geometry.attributes;
  assert.ok(batch.vertices<attributes.position.count,e.order+' fills the stream');
  for(const attr of Object.values(attributes)){
   assert.ok(attr.array.subarray(0,batch.vertices*attr.itemSize).every(Number.isFinite),e.order);
  }
 }
 assert.ok([...art.u.energy.value,...art.u.spell.value,art.u.hit.value].every(Number.isFinite));
 return streams.map(b=>b.vertices);
}
const geometry=()=>streams.map(b=>b.mesh.geometry.attributes.position.array.slice(0,b.vertices*3));

test('Both battle menus present each unique signature, its remaining uses and actual AP price',()=>{
 for(const school of schools){
  const {s,e}=order(school);
  const o=game.options(s).find(o=>o.id===e.order);
  const menu=orders({state:s,mode:'arts'},[o],icon);
  for(const html of [menu,choice(o,s)]){
   assert.ok(html.includes('data-do="'+o.id+'"'));
   assert.ok(html.includes(o.label)&&html.includes('2 AP'));
   assert.ok(html.includes(o.description));
   assert.ok(!html.includes('sigil-info'),o.id);
   assert.match(html,/aria-label=/);
  }
  assert.ok(menu.includes(o.uses+' left'));
 }
});

test('The nine performances retain the original order and use the live rig and two reusable streams',()=>{
 const marks=new Set();
 for(const j of schools){
  const clip=order(j),{s,e,state}=clip;
  const c=rite(e.order),shot=shotEvent(e);
  assert.equal(shot.order,e.order);assert.equal(shot.kind,c.motion);
  assert.equal(duration(e,{reduce:true}),.36);
  assert.ok(duration(e,{fast:true})<duration(e,{}));
  for(const t of [0,.146,.297,.342,.429,.471,.547,.71,.87,1])draw(clip,t);
  const sizes=draw(clip,impact);
  assert.ok(sizes[1]>90,j.id+' contact');marks.add(sizes.join('/'));
  const first=geometry();
  assert.deepEqual(draw(clip,.6,true),[0,0]);
  draw(clip,impact);
  assert.deepEqual(geometry(),first,j.id+' seek');
  const next=motion(s,e);
  assert.deepEqual(next.ice,state.ice);
  assert.deepEqual(next.fire,state.fire);
  for(const {id,hp} of state.units)assert.equal(next.units.find(v=>v.id===id).hp,hp);
  fx.update(s,actors,view,null,true);
  assert.deepEqual(streams.map(b=>b.vertices),[0,0]);
 }
 assert.ok(marks.size===schools.length);
 assert.equal(art.hidden.children.length,2);
 assert.ok(!schoolArt({actor:'mara',kind:'summon',order:'bastion'}));
});

test('The fire procession on ice carries its own damage area and the smaller thaw into the next clip',()=>{
 const clip=order(schools.find(j=>j.id==='censer'),true);
 const {s,e,state}=clip;
 assert.ok(e.tiles.length>e.mist.length);
 for(const t of [.37,.46,.51,.634,.752])draw(clip,t);
 const after=motion(s,e);
 assert.deepEqual(after.fire,state.fire);assert.deepEqual(after.steam,state.steam);
});

test('A full cross of five falling enemies leaves room in both effects streams',()=>{
 for(const j of schools.filter(j=>rite(j.skills[0].id).area==='cross')){
  const s=game.start({job:j.id,party:[]}),target='C4';
  const sites=[target,...cell(target).edges];
  const foes=sites.map((at,i)=>{
   const unit=s.units[i+1];
   return {...(unit||s.units[2]),at,id:unit?.id||'patrol'+i,hp:1};
  });
  s.units=[s.units[0],...foes];
  const q=game.apply(s,j.skills[0].id,target);
  assert.ok(q.ok,q.reason);
  const e=q.events[0];
  assert.equal(e.hits.filter(h=>h.dead).length,5);
  for(const t of [impact,.493,.541,.61,.674,.775,.825,.931])draw({s,e},t);
 }
});
