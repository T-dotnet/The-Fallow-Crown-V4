import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector3,Vector2} from './dist/shrine/vendor/three.module.min.js';
import {jobs} from './dist/varda/gear.mjs';

// Match the live Lantern URL before importing the shared motion sampler.
globalThis.document={documentElement:{dataset:{encounter:'lantern'}}};
globalThis.location={search:'?battle=quarry'};
const [{board,rules},{createCast},{makeEffects}]=await Promise.all([
 import('./dist/v2/edition.mjs'),import('./dist/lantern/cast.mjs'),import('./dist/v2/effects.mjs')
]);
delete globalThis.document;
delete globalThis.location;

test('Wardrobe and live spell aliases use the actual rig on both stationary and moving orders',async()=>{
 const u={sea:{value:.032},clockTime:{value:0},wake:{value:new Vector2()},hit:{value:0},
  energy:{value:new Vector3()},spell:{value:new Vector3()},detailTier:{value:1}};
 const art={u,actors:new Group(),solids:new Group(),hidden:new Group(),paint:new ShaderMaterial({uniforms:u})};
 const training={job:'regent',weapon:'keylance',shield:'rainshield',trait:'vault',learned:['vault']};
 const initial=rules.start({training});
 const cast=await createCast(art,board,initial),fx=makeEffects(art),view={yaw:-.39,pitch:.6,span:14};
 assert.equal(cast.heroes.mara.sword.name,'Veyra’s Lance');
 assert.equal(cast.heroes.mara.guard.name,'Rain Glass');
 function sample(s,e,t,reduce=false){
  const time=1+t*2;
  const {event,sample}=cast.update(s,e,t,time,reduce,view);
  fx.update(s,cast.units,view,{event,progress:t},reduce,sample,time);
  art.actors.updateMatrixWorld(true);
  art.actors.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),e.order));
  for(const stream of [fx.ink,fx.light]){
   const attrs=stream.mesh.geometry.attributes;
   assert.ok(stream.vertices<attrs.position.count);
   for(const a of Object.values(attrs))assert.ok(a.array.subarray(0,a.itemSize*stream.vertices).every(Number.isFinite),e.order);
  }
  if(reduce)assert.equal(fx.light.vertices+fx.ink.vertices,0);
  for(const h of event.hits)if(h.heal)assert.equal(h.damage,0);
  return {kind:event.kind,order:event.order,n:fx.light.vertices+fx.ink.vertices};
 }
 const cases=[...jobs.map(j=>[j.id,j.skills[0].id]),...['bash','frost','ember','storm','jump','lantern','strike'].map(id=>['regent',id])];
 for(const [job,id] of cases){
  let s=rules.start({training:{...training,job}});
  const a=s.units[0];a.hp-=12;a.at=id==='bash'?'C7':'C8';
  const q=rules.targets(s,id)[0],result=rules.apply(s,id,q);
  assert.ok(result.ok,id+' '+result.reason);
  for(const e of result.events.filter(x=>x.actor==='mara')){
   let n=0;
   for(const t of [.22,.455,.65]){
    const f=sample(s,e,t);
    n+=f.n;
    if(id==='strike')assert.equal(f.kind,'spear');
   }
   sample(s,e,.455,true);
   // Summons run in the separate litany stream and landing sparks
   // have their own clock in the first segment of a lunge.
   if(e.kind!=='summon'&&e.kind!=='move')assert.ok(n>0,id);
   s=e.frame;
  }
  if(id==='jump'){
   const undo=rules.apply(s,'undo').events[0];
   assert.equal(sample(s,undo,.4).order,'jump');
   assert.equal(undo.order,'undo');
  }
 }
 cast.dispose();
});
