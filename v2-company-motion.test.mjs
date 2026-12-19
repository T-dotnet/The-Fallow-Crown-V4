import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {company} from './dist/v2/company.mjs';
import {start,apply} from './dist/v2/glassfen/rules.mjs';
import {point} from './dist/v2/glassfen/board.mjs';
import {renew,venom} from './dist/v2/acts/arts.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {pose,shotEvent,attack,impact}=await import('./dist/v2/effects-motion.mjs');
const {makeEffects}=await import('./dist/v2/effects.mjs');
const {makeSummons}=await import('./dist/v2/effects-summons.mjs');
const {duration}=await import('./dist/v2/tempo.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
if(prior===undefined)delete globalThis.document;
else globalThis.document=prior;

const view={yaw:-.41,pitch:.48,look:[0,1,0],span:14};
const value=v=>({value:v});
function stage(p){
 const s=start(p);
 const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{energy:value(new T.Vector3()),spell:value(new T.Vector3()),wake:value(new T.Vector2()),sea:value(.032),hit:value(0),night:value(0)}};
 const units=company(art,s),fx=makeEffects(art);
 const draw=(state,e,t,reduce=false)=>{
  const sample=pose(units,{...state,units:state.units.filter(a=>a.side==='hero')},e,t,2.15,reduce,art.u);
  fx.update(state,units,view,e?{event:e,progress:t}:null,reduce,sample);
  for(const stream of [fx.ink,fx.light]){
   const {attributes}=stream.mesh.geometry;
   assert.ok(stream.vertices<attributes.position.count);
   for(const attr of Object.values(attributes))assert.ok(attr.array.subarray(0,stream.vertices*attr.itemSize).every(Number.isFinite));
  }
  assert.ok([...art.u.energy.value,...art.u.spell.value,art.u.hit.value].every(Number.isFinite));
  return sample;
 };
 return {s,art,units,fx,draw};
}
const party=['guard','healer'],winter=['smith','scout'];
const unit=(s,id)=>s.units.find(a=>a.id===id);
function order(s,actor,id,to){
 const q=apply({...s,active:actor},id,to);
 assert.ok(q.ok,id+' · '+q.reason);
 return q.events[0];
}
const count=mesh=>mesh.geometry.attributes.position.count;
const position=mesh=>mesh.getWorldPosition(new T.Vector3());

test('The formation owns exactly its travelling heroes and their real job, shield and weapon meshes',()=>{
 const {units:alone}=stage({party:[]});
 const {units:old}=stage();
 assert.deepEqual(Object.keys(alone),['mara']);
 assert.deepEqual(Object.values(old).map(a=>a.id),['mara','archer','mage']);
 const {units,art}=stage({party,job:'founder',weapon:'vesper',shield:'reliquary'});
 assert.deepEqual(Object.keys(units),['mara','guard','healer']);
 assert.deepEqual(art.actors.children,Object.values(units).map(a=>a.root));
 for(const key of ['sword','guard','cape'])assert.notEqual(count(units.mara[key]),count(alone.mara[key]),key);
 assert.equal(units.guard.sword.name,'Tovin’s oar');
 assert.equal(units.healer.sword.userData.tipY,.282);
});

test('Each new tool reaches its own contact frame and leaves no stale particles on seek or skip',()=>{
 for(const profile of [{party,job:'founder'},{party:winter,job:'duelist',weapon:'sickle',shield:'sheaf'}]){
  const {s,units,fx,draw}=stage(profile);
  assert.equal(!!units.mara.sword.userData.winter,profile.weapon==='sickle');
  s.units[0].hp-=6;
  for(const [actor,id,target,kind] of profile.party===party?
   [['guard','strike','C7','strike'],['guard','bash','C7','bash'],['healer','strike','B3','lantern'],['healer','dressing','B6','rally']]:
   [['smith','hammer','C7','strike'],['scout','hook','B3','spear'],['scout','strike','C5','spear']]){
   if(id!=='dressing')unit(s,'mire').at=target;
   const e=order(s,actor,id,target);
   assert.equal(shotEvent(e).kind,kind);
   const tool=units[actor].sword;
   draw(s,e,.047);const grip=position(tool);
   const trace=draw(s,e,impact);
   assert.ok(position(tool).distanceTo(grip)>.01,actor+' · '+id);
   if(['hammer','hook'].includes(id))assert.ok(trace.points.length>8);
   assert.ok(fx.light.vertices>0);
   draw(s,e,.63,true);assert.equal(fx.light.vertices+fx.ink.vertices,0);
  }
 }
});

test('Vesna and the Ferryman share the active formation, including wards on Tovin and Ana',async()=>{
 const {s,art,units,draw}=stage({party,job:'founder'});
 const summons=await makeSummons(art,units,s);
 for(const [actor,id,tile,kind,seconds,name] of [
  ['mara','vesna','B6','vesna',5.8,'Vesna’s Reprieve'],
  ['guard','oath','B5','sanctuary',5.1,'The Ferryman’s Oath'],
  ['guard','oath','B7','sanctuary',5.1,'The Ferryman’s Oath']]){
  const e=order(s,actor,id,tile),root=art.hidden.getObjectByName(name);
  assert.equal(shotEvent(e).kind,kind);
  assert.equal(duration(e,{}),seconds);
  assert.equal(duration(e,{fast:true}),seconds*.65);
  for(const t of [.2,.46,.835,.35]){
   const cam=summons.camera(s,e,t,1.6,view);
   assert.ok([...cam.look,cam.yaw,cam.span,cam.pitch].every(Number.isFinite));
   if(id==='oath'&&t===.835)assert.ok(Math.abs(cam.look[2]-point(tile)[2])<.05);
   draw(s,e,t);
   summons.update(s,e,t,2.15,false,cam);
   assert.ok(root.visible&&root.children.length);
  }
  summons.update(s,e,.48,2.15,true,view);assert.ok(!root.visible);
  summons.update(s,e,.48,2.15,false,view);assert.ok(root.visible);
  summons.update(s,null,1,2.15,false,view);assert.ok(!root.visible);
 }
});

test('Mara casts through the equipped weapon and can jump and lunge without a landing discontinuity',()=>{
 const {s,units,fx,draw}=stage({job:'duelist',weapon:'sceptre',shield:'mirror',active:'sunburst',trait:'vault',
  learned:['vault','sunburst'],party:[],bag:{tonic:1,salt:1,balm:1}});
 assert.ok(units.mara.sword.getObjectByName('Sun crystal'));
 unit(s,'mire').at='D6';
 for(const [id,to] of [['sunburst','D6'],['ember','D6'],['storm','D6'],['frost','D6'],['lantern','B6']]){
  const e=order(s,'mara',id,to);
  assert.notEqual(shotEvent(e).kind,'arrow');
  for(const t of [.182,.33,.455,.58,.77]){
   draw(s,e,t);assert.ok(fx.light.vertices>0,id+' at '+t);
  }
 }
 const jump=order(s,'mara','jump','B4');
 draw(s,jump,.42);assert.ok(units.mara.root.position.y>point('B6')[1]+.6);
 const [move,strike]=apply(s,'lunge','D6').events;
 assert.equal(attack(move),'move');assert.equal(attack(strike),'lunge');
 draw(s,move,1);
 const first=position(units.mara.sword);
 draw(motion(s,move),strike,0);
 assert.ok(first.distanceTo(position(units.mara.sword))<1e-5);
});

test('Tempest, protective rites, items and status marks sample the real orders and clear on skip',()=>{
 const {s,fx,draw}=stage({job:'saint',active:'tempest',learned:['tempest'],party:[],bag:{tonic:1,salt:1,balm:1}});
 const mara=unit(s,'mara');
 mara.hp-=9;
 for(const id of ['tempest','sanctuary','tonic','balm','salt']){
  if(id==='salt')mara.focus--;
  const e=order(s,'mara',id,mara.at);
  assert.equal(attack(e),id);
  draw(s,e,impact);
  assert.ok(fx.light.vertices>0,id);
  draw(s,e,impact,true);
  assert.equal(fx.light.vertices+fx.ink.vertices,0);
 }
 for(const key of ['ward','light','poison']){
  mara[key]=1;
  draw(s,null,0);
  assert.ok(fx.light.vertices>0,key);
  draw(s,null,0,true);
  assert.equal(fx.light.vertices+fx.ink.vertices,0);
  mara[key]=0;
 }
 const events=[];
 mara.poison=1;
 venom(s,events);renew(s,events);
 assert.deepEqual(events.map(attack),['venom','recovery']);
 for(const e of events){
  draw(s,e,impact);
  assert.ok(fx.light.vertices>0,e.order);
 }
});
