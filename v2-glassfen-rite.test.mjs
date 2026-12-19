import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {cell,seaLevels} from './dist/v2/glassfen/board.mjs';
import {start,apply,targets} from './dist/v2/glassfen/rules.mjs';

// Exercise the same edition selection as the Glassfen page in this test
// process only. No WebGL context is needed for the two geometry streams.
const previous=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {makeEffects}=await import('./dist/v2/effects.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
const {currentEdges}=await import('./dist/v2/effects-spells.mjs');
const {frameCourt,homeAngle,screenPoint,readSquare}=await import('./dist/v2/framing.mjs');
if(previous===undefined)delete globalThis.document;
else globalThis.document=previous;

const uniform=value=>({value});
const art={hidden:new T.Group(),u:{spell:uniform(new T.Vector3()),energy:uniform(new T.Vector3()),
 hit:uniform(0),sea:uniform(seaLevels[0])}};
const effect=makeEffects(art);
const view={pitch:.36,yaw:-.58};
function ritual(id,to){
 const s=start(),hero=s.units[0];
 hero.at=to;
 const {events}=apply(s,id,to);
 const hand=new T.Group();
 hand.position.set(...cell(to).p);hand.position.add(new T.Vector3(.26,1.13,.14));
 hand.rotation.set(-.37,.42,.13);
 const models={mara:{arms:[null,{hand}]}};
 const draw=(progress,reduce=false,eye=view)=>effect.update(s,models,eye,{event:events[0],progress},reduce);
 return {hand,draw};
}
const close=(p,q)=>assert.ok(p.distanceTo(new T.Vector3(...q))<1e-6,p.toArray()+' expected '+q);

test('Glassfen light tracks the hand, then touches the F3 rune or K6 brazier on the casting beat',()=>{
 for(const [id,tile,center] of [['channel','F3',[0,2.035,-1]],['beacon','K6',[5.36,1.67,2.35]]]){
  const {draw,hand}=ritual(id,tile);
  for(const delta of [0,.45]){
   hand.position.x+=delta;
   draw(.17);
   close(art.u.spell.value,hand.localToWorld(new T.Vector3(.014,.048,.077)).toArray());
   draw(.46);
   close(art.u.spell.value,center);
   assert.ok(art.u.energy.value.length()>1);
  }
  draw(.672);
  assert.ok(effect.ink.vertices>900&&effect.light.vertices>1500);
  assert.equal(art.hidden.children.length,2);
  draw(.672,true);
  assert.equal(effect.ink.vertices+effect.light.vertices,0);
  assert.equal(art.u.energy.value.length(),0);
 }
});

test('Gold facets, helices and beneficiary trails are deterministic across camera turns and seeking',()=>{
 const snapshot=()=>[effect.ink,effect.light].map(stream=>{
  const g=stream.mesh.geometry;
  assert.ok(stream.vertices<g.attributes.position.count);
  assert.equal(g.drawRange.count,stream.vertices);
  return Object.values(g.attributes).map(a=>{
   const live=a.array.slice(0,stream.vertices*a.itemSize);
   assert.ok(live.every(Number.isFinite));
   return live;
  });
 });
 for(const [id,tile] of [['channel','F3'],['beacon','K6']]){
  const {draw}=ritual(id,tile);
  draw(.67);const first=snapshot();
  for(const yaw of [-2.5,-.4,1.37])for(const t of [0,.117,.301,.46,.53,.69,.824,.936,1]){
   draw(t,false,{yaw,pitch:.717});snapshot();
   if(t===0||t===1)assert.equal(effect.ink.vertices+effect.light.vertices,0);
  }
  draw(.67);assert.deepEqual(snapshot(),first);
 }
});

test('Storm follows the B4 stair instead of shorting across the C4 cliff',()=>{
 const path=currentEdges({tiles:['C4','B4','B5','C5']});
 assert.deepEqual(path,[['C4','B4'],['B4','B5'],['B5','C5']]);
});

test('Both tides use the Glassfen terraces for picking after every quarter turn',()=>{
 const devices=[[320,568],[390,844],[844,390],[1380,840]];
 for(const actor of ['mara','ivo','sela']){
  const s=apply(start(),'select',actor).state;
  const legal=targets(s,'move');
  for(const [w,h] of devices)for(let k=0;k<8;k++){
   const camera=frameCourt(w,h,{x:0,z:0,zoom:1,yaw:homeAngle+k*Math.PI/4});
   const project=p=>screenPoint(p,camera,w,h);
   for(const tide of [0,2])for(const id of legal){
    const c=cell(id),sea=seaLevels[tide];
    const xy=project([c.x,Math.max(c.y,sea)+.047,c.z]).map(Math.round);
    assert.equal(readSquare(project,...xy,sea,s,legal),id,id+' '+w+'×'+h+' turn '+k);
   }
  }
 }
});

test('Event replay agrees with committed positions, hazard surfaces and both ritual states',()=>{
 const routes=[
  'move:F6 guard move:C7 pin:D3 move:E6 frost:H6 end move:H6 bash:I6 select:sela move:G6 frost:H6 move:F6 strike:I6 end select:ivo ember:I6 select:sela strike:I6 select:mara move:K6 beacon:K6',
  'select:sela move:B3 frost:D3 move:D4 strike:D3 move:C7 strike:D3 end select:sela frost:E2 select:mara move:F3 channel:F3 end move:J4 guard ember:E6 select:sela move:C6 storm:F6 end move:K6 beacon:K6',
  'move:E6 end repair:E6','select:sela frost:E6 end'
 ];
 const visible=s=>({units:s.units.map(u=>[u.id,u.at,u.hp]),ice:s.ice,steam:s.steam,fire:s.fire,
  broken:s.broken,channelled:s.channelled,beacon:s.beacon,tide:s.tide});
 for(const route of routes){
  let s=start();
  for(const step of route.split(' ')){
   const out=apply(s,...step.split(':'));
   assert.ok(out.ok,step);
   const screen=out.events.reduce(motion,s);
   assert.deepEqual(visible(screen),visible(out.state),step);
   s=out.state;
  }
 }
});
