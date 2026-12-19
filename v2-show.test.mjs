import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {actions,heroes,readOptions,poseLink,rehearsal,signature,stepClock,seconds} from './dist/v2/show/rehearsal.mjs';
import {composition,viewpoint} from './dist/v2/show/theatre.mjs';
import {createStage} from './dist/v2/show/stage.mjs';
import {duration} from './dist/v2/tempo.mjs';

test('Stage links select aliases, protect the camera bounds and reopen paused at the same pose',()=>{
 assert.equal(readOptions('').hero,'mara');
 assert.equal(readOptions('?hero=archer').hero,'ivo');
 assert.equal(readOptions('?hero=Zora').hero,'scout');
 assert.equal(readOptions('?hero=__proto__&action=constructor').action,'idle');
 assert.equal(readOptions('?zoom=Infinity').zoom,1);
 assert.equal(readOptions('?hero=all&action=move',true).playing,false);
 const state=readOptions('?hero=mage&action=special&art=mend&fx=0&speed=.25&turn=-90&zoom=2&pan=-.3&lift=.34&t=.6718');
 assert.equal(state.hero,'sela');
 assert.equal(state.action,'art');
 assert.equal(state.artID,'mend');
 const url=new URL(poseLink('https://example.test/v2/show/?discard=1#test',state));
 assert.equal(url.searchParams.has('discard'),false);
 assert.deepEqual(readOptions(url.search),state);
});

test('Single performances use the V2 order and movement clocks. The reel pauses, holds a defeat, then wraps.',()=>{
 for(const h of heroes){
  for(const a of actions){
   const clip=rehearsal(h.id,a.id);
   if(clip.event)assert.equal(clip.seconds,duration(clip.event,{}));
   if(a.id==='art')assert.equal(clip.order,signature(h.id).id);
  }
  for(const a of h.arts)assert.equal(rehearsal(h.id,'art',a.id).order,a.id);
 }
 const state=readOptions('?hero=all&action=defeat&reel=1&speed=.5');
 stepClock(state,seconds('all','defeat'));
 assert.equal(state.t,.5);
 state.playing=false;stepClock(state,2);
 assert.equal(state.t,.5);
 state.playing=true;stepClock(state,seconds('all','defeat')+.1);
 assert.equal(state.t,1);
 assert.equal(state.action,'defeat');
 stepClock(state,1.55);
 assert.equal(state.action,'idle');
 assert.equal(state.t,0);
});

test('Both company layouts give every figure room at its head and boots',()=>{
 for(const [w,h] of [[320,350],[390,446],[516,207],[1120,650],[980,800],[1920,1080]]){
  const plan=composition(true,w,h),v=viewpoint(plan,w,h,{action:'idle'});
  assert.equal(plan.stations.length,9);
  assert.equal(new Set(plan.stations.map(s=>s.id)).size,9);
  const height=v.span*h/w;
  for(const {p:[x,y,z]} of plan.stations){
   const foot=(y-v.look[1])*Math.cos(v.pitch)-z*Math.sin(v.pitch);
   assert.ok(foot>-.46*height&&foot+1.62<.49*height);
   assert.ok(Math.abs(x)+.84<v.span/2);
  }
 }
});

function painting(){
 const u={sea:{value:.032},clockTime:{value:0},wake:{value:new Vector2()},hit:{value:0},night:{value:0},
  focus:{value:.5},energy:{value:new Vector3()},spell:{value:new Vector3()},detailTier:{value:1}};
 return {u,actors:new Group(),solids:new Group(),hidden:new Group(),paint:new ShaderMaterial({uniforms:u})};
}
function snapshot(rig){
 rig.root.updateMatrixWorld(true);
 return [rig.rig,rig.neck,rig.sword,...rig.legs.map(l=>l.foot),...rig.arms.map(a=>a.hand)].flatMap(o=>o.matrixWorld.toArray());
}
const delta=(a,b)=>a.reduce((d,x,i)=>Math.max(d,Math.abs(x-b[i])),0);

test('The stage samples all nine live V2 rigs with independent weapons, hips and feet on a reversible timeline',()=>{
 const stage=createStage(painting()),{rigs,fx}=stage;
 function show(action,t,hero='all',extra={}){
  const view=stage.frame({hero,action,t,width:1092,height:623,...extra});
  assert.ok([...view.look,view.span,view.time].every(Number.isFinite));
  for(const stream of [fx.ink,fx.light]){
   const attrs=stream.mesh.geometry.attributes;
   assert.ok(stream.vertices<attrs.position.count);
   for(const a of Object.values(attrs))assert.ok(a.array.subarray(0,a.itemSize*stream.vertices).every(Number.isFinite));
  }
  return heroes.map(h=>snapshot(rigs[h.id]));
 }
 const rest=show('idle',0);
 assert.equal(new Set(Object.values(rigs).map(r=>r.root)).size,9);
 for(const h of heroes)assert.equal(rigs[h.id].recruit||rigs[h.id].id,h.recruit||'mara');
 for(const {id:action} of actions){
  const t=action==='defeat'?.94:action==='hit'?.598:.447;
  const first=show(action,t);
  if(action==='move')for(const [i,h] of heroes.entries()){
   assert.ok(rigs[h.id].walk?.marks.length>=5,h.id);
   assert.ok(delta(first[i].slice(0,16),rest[i].slice(0,16))>.02,h.id+' hips');
   assert.ok(delta(first[i].slice(48,80),rest[i].slice(48,80))>.05,h.id+' feet');
  }
  const last=show(action,1);
  const back=show(action,t);
  for(const [i,h] of heroes.entries()){
   assert.ok(first[i].every(Number.isFinite),h.id+' '+action);
   assert.ok(delta(first[i],rest[i])>.001,h.id+' moved for '+action);
   assert.ok(delta(first[i],last[i])>.001,h.id+' finished '+action);
   assert.ok(delta(first[i],back[i])<1e-6,h.id+' rewound '+action);
  }
 }
 for(const h of heroes){
  for(const a of h.arts)show('art',.453,h.id,{artID:a.id});
  assert.equal(Object.values(rigs).filter(r=>r.root.visible).length,1);
  assert.ok(rigs[h.id].root.visible);
 }
 // The ends of these long weapons can travel further than the actor's
 // entire body. Test the actual mesh on wide and narrow default views.
 const vertex=new Vector3();
 for(const [hero,action,width,height] of [
  ['smith','strike',1260,693],['smith','art',1260,693],
  ['scout','hit',1260,693],['scout','dodge',375,418],['scout','defeat',375,418]
 ]){
  for(const t of [.15,.235,.355,.46,.54,.66,.72,.879,1]){
   const view=stage.frame({hero,action,width,height,t});
   const weapon=rigs[hero].sword;
   weapon.updateWorldMatrix(true,false);
   const coords=weapon.geometry.attributes.position;
   for(let i=0;i<coords.count;i+=8){
    vertex.fromBufferAttribute(coords,i).applyMatrix4(weapon.matrixWorld);
    const y=(vertex.y-view.look[1])*Math.cos(view.pitch)-vertex.z*Math.sin(view.pitch);
    assert.ok(2*Math.abs(y)<view.span*height/width,hero+' '+action+' vertical margin at '+t);
    assert.ok(2*Math.abs(vertex.x)<view.span,hero+' '+action+' horizontal margin at '+t);
   }
  }
 }
});

test('A direct clean-view link restores the main menu and retry if WebGL cannot start',async t=>{
 const nodes=new Map();
 function element(){
  const attributes=new Map(),classes=new Set();
  return {children:[],dataset:{},style:{setProperty(){}},addEventListener(key,fn){this[key]=fn},
   append(child){this.children.push(child)},insertAdjacentHTML(){},
   setAttribute(key,value){attributes.set(key,value)},getAttribute:key=>attributes.get(key),
   classList:{toggle:(key,flag)=>flag?classes.add(key):classes.delete(key),contains:key=>classes.has(key)}};
 }
 function get(key){
  if(!nodes.has(key))nodes.set(key,element());
  return nodes.get(key);
 }
 const body=get('body');
 get('signature').parentElement=element();
 get('retry').hidden=true;
 let reloads=0,attempted=false;
 get('canvas').getContext=()=>{attempted=true;return null};
 globalThis.document={body,documentElement:element(),addEventListener(){},createElement:element,
  getElementById:get,querySelector:get,querySelectorAll:()=>[]};
 globalThis.location={search:'?clean=1&hero=all',reload(){reloads++}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 t.mock.method(console,'error',()=>{});
 try{
  await import('./dist/v2/show/player.mjs');
  assert.ok(attempted);
  assert.equal(body.classList.contains('clean'),false);
  assert.equal(body.dataset.ready,'false');
  assert.equal(get('screen').getAttribute('aria-busy'),'false');
  assert.equal(get('retry').hidden,false);
  get('retry').click();
  assert.equal(reloads,1);
 }finally{
  delete globalThis.document;delete globalThis.location;delete globalThis.matchMedia;
 }
});
