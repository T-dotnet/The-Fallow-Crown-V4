import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {companion} from './dist/lantern/companions.mjs';
import {soundCues} from './dist/lantern/sound.mjs';
import {cadence} from './dist/shrine/cadence.mjs';
import {statSync} from 'node:fs';

globalThis.document={documentElement:{dataset:{encounter:'lantern'}}};
globalThis.location={search:'?battle=quarry&v=2'};
const [{board,rules},{createCast},{makeEffects}]=await Promise.all([
 import('./dist/v2/edition.mjs'),import('./dist/lantern/cast.mjs'),import('./dist/v2/effects.mjs')
]);
delete globalThis.document;
delete globalThis.location;

const snapshot=rig=>{
 rig.root.updateMatrixWorld(true);
 return [rig.neck,rig.sword,rig.rig,...rig.legs.map(l=>l.foot),...rig.arms.map(a=>a.hand)]
  .flatMap(x=>x.matrixWorld.toArray());
};
const delta=(a,b)=>a.reduce((d,x,i)=>Math.max(d,Math.abs(x-b[i])),0);
const view={yaw:-.39,pitch:.6,span:14};

for(const pair of [['archer','mage'],['guard','marshal'],['healer','torch'],['smith','scout']]){
 test(pair.join(' and ')+' perform separate, seekable orders, weapon trails and footfalls in Lantern',async()=>{
  const u={sea:{value:.032},clockTime:{value:0},wake:{value:new Vector2()},hit:{value:0},
   energy:{value:new Vector3()},spell:{value:new Vector3()},detailTier:{value:1}};
  const art={u,actors:new Group(),solids:new Group(),hidden:new Group(),paint:new ShaderMaterial({uniforms:u})};
  const state=rules.start({fielded:pair,training:{job:'warden'}});
  const cast=await createCast(art,board,state),fx=makeEffects(art);
  const show=(s,e,t,reduce=false)=>{
   const {event,sample}=cast.update(s,e,t,2.1,reduce,view);
   fx.update(s,cast.units,view,event?{event,progress:t}:null,reduce,sample,2.1);
   for(const stream of [fx.ink,fx.light]){
    const attrs=stream.mesh.geometry.attributes;
    assert.ok(stream.vertices<attrs.position.count);
    for(const a of Object.values(attrs))assert.ok(a.array.subarray(0,a.itemSize*stream.vertices).every(Number.isFinite));
   }
   return {event,sample,count:fx.ink.vertices+fx.light.vertices};
  };
  for(const key of pair){
   const {id,arts}=companion(key),rig=cast.heroes[id];
   const s=structuredClone(state),actor=s.units.find(a=>a.id===id);
   const other=cast.heroes[s.units.find(a=>a.side==='hero'&&a.id!=='mara'&&a.id!==id).id];
   assert.ok(rig.ally&&rig.sword&&rig!==other);
   assert.equal(rig.recruit||rig.id,key);
   s.active=id;actor.at='C7';actor.hp-=8;
   show(s,null,1);
   const base=snapshot(rig),watching=snapshot(other);
   for(const order of ['strike',...arts.map(a=>a.id),'move']){
    const to=['oath','mend','dressing'].includes(order)?actor.at:order==='move'?'D8':'C6';
    const result=rules.apply(s,order,to);
    assert.ok(result.ok,key+' '+order+' '+result.reason);
    const e=result.events[0],copy=structuredClone(e);
    const cues=soundCues(e,s,board,2.1);
    assert.ok(cues.some(c=>c.key),order);
    for(const c of cues)if(c.key)assert.ok(statSync(new URL('./dist/shrine/sound/'+c.key+'.mp3',import.meta.url)).size>0);
    if(order==='move')assert.equal(cues.length,cadence(e.path.map(board.point)).marks.length);
    show(s,e,.25);const start=snapshot(rig);
    const shot=show(s,e,.45);
    assert.ok(delta(base,start)>.025,key+' '+order+' wind-up');
    assert.ok(delta(start,snapshot(rig))>.025,key+' '+order+' release');
    assert.ok(delta(watching,snapshot(other))<1e-6,key+' '+order+' also moved the other hero');
    if(order==='hook')assert.equal(shot.event.kind,'hook');
    if(key==='torch'&&order==='ember')assert.equal(shot.event.kind,'cast');
    if(!['oath','move'].includes(order))assert.ok(shot.count>0,key+' '+order);
    assert.equal(show(s,e,.72,true).count,0);
    show(s,e,.25);
    assert.ok(delta(start,snapshot(rig))<1e-6,key+' '+order+' seek');
    assert.deepEqual(e,copy);
   }
   const hook={actor:'mire',from:'C6',to:actor.at,order:'hook',kind:'hook',tiles:[actor.at],
    hits:[{id,at:actor.at,to:actor.at,damage:5,hp:actor.hp-5}]};
   assert.equal(show(s,hook,.59).event.kind,'snare');
   assert.ok(delta(base,snapshot(rig))>.025);
   assert.ok(delta(watching,snapshot(other))<1e-6,key+' got hit along with a different hero');
  }
  cast.dispose();
 });
}
