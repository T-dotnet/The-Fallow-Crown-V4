import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {paintBox} from './dist/v2/effects-paint.mjs';
import {weatherFX} from './dist/v3/command/weather-fx.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {board as city,ids as districts} from './dist/varda/maps.mjs';
import {board as north,ids as mountains,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {rules,board}=await import('./dist/v2/edition.mjs');
const {freshCompany}=await import('./dist/v2/acts/profile.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
const {makeEffects}=await import('./dist/v2/effects.mjs');
if(prior===undefined)delete globalThis.document;
else globalThis.document=prior;

const view={yaw:-.367,pitch:.455,span:16};
function studio(width){
 return {hidden:new Group(),gl:{domElement:{clientWidth:width}},
  u:{energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0},sea:{value:.032}}};
}
function figure(q){
 const root=new Group();
 root.position.set(q.x,q.y,q.z);
 const arms=[-1,1].map(side=>{
  const shoulder=new Group(),elbow=new Group();
  shoulder.position.set(.131*side,1.04,0);
  elbow.position.set(0,-.224,0);
  root.add(shoulder);shoulder.add(elbow);
  return {shoulder,elbow};
 });
 return {root,arms};
}
function snapshot(f){
 return [f.ink,f.light].map(stream=>{
  const g=stream.mesh.geometry;
  assert.equal(g.drawRange.count,stream.vertices);
  assert.ok(stream.vertices<g.attributes.position.count);
  return Object.values(g.attributes).map(attr=>{
   const data=attr.array.slice(0,attr.itemSize*stream.vertices);
   assert.ok(data.every(Number.isFinite));
   return data;
  });
 });
}
const vertices=snap=>snap.reduce((sum,[p])=>sum+p.length/3,0);
function start(sky){
 const s=rules.start({...freshCompany(),job:'cantor',weatherVersion:1});
 s.units.find(u=>u.id==='mire').at='D6';
 s.sky=sky;
 return s;
}
function stage(edition='v3',width=1300){
 const art=studio(width);
 let f;
 try{
  globalThis.document={documentElement:{dataset:{edition}}};
  f=makeEffects(art);
 }finally{
  if(prior===undefined)delete globalThis.document;
  else globalThis.document=prior;
 }
 const units=Object.fromEntries(start('clear').units.map(u=>[u.id,figure(board.cell(u.at))]));
 function draw(s,e,progress=.54,time=2.7,reduce=false){
  f.update(s,units,view,e?{event:e,progress}:null,reduce,null,time);
  assert.equal(art.hidden.children.length,2);
  return snapshot(f);
 }
 return {units,draw};
}

test('A wet Frost hit acquires rime through the queue and sheds it on the lost activation',()=>{
 const s=start('rain'),q=rules.apply(s,'frost','D6');
 const hit=q.events[0],warden=a=>a.units.find(u=>u.id==='mire');
 assert.ok(hit.hits[0].frozen);
 const iced=motion(s,hit);
 assert.ok(warden(iced).frozen);
 assert.ok(iced.intents.find(i=>i.actor==='mire').frozen);
 const pass=rules.apply(q.state,'end').events.find(e=>e.order==='freeze');
 assert.ok(pass);
 const cleared=motion(iced,pass);
 assert.equal(warden(cleared).frozen,false);
 assert.equal(!!warden(s).frozen,false);
 const {draw}=stage(),before=structuredClone([s,hit,iced,pass]);
 const wet=draw(s),idle=draw(iced),impact=draw(s,hit,.679);
 assert.ok(vertices(idle)>vertices(wet)+72);
 assert.ok(vertices(impact)>vertices(idle));
 assert.notDeepEqual(draw(iced,pass,.491),idle);
 assert.deepEqual(draw(cleared),wet);
 assert.deepEqual(draw(iced),idle);
 assert.deepEqual(draw(s,hit,.679),impact);
 assert.deepEqual([s,hit,iced,pass],before);
});

test('Weather strengthens the resolved cast but leaves neutral, blocked and summoned performances alone',()=>{
 const {draw}=stage();
 function cast(sky,id,t){
  const s=start(sky),q=rules.apply(s,id,'D6');
  assert.ok(q.ok,q.reason);
  return vertices(draw(s,q.events[0],t))-vertices(draw(s));
 }
 for(const t of [.235,.581]){
  assert.ok(cast('heat','ember',t)>cast('clear','ember',t));
  assert.ok(cast('storm','storm',t)>cast('rain','storm',t));
  assert.ok(cast('rain','storm',t)>cast('clear','storm',t));
 }
 assert.ok(cast('snow','frost',.624)>cast('clear','frost',.624));
 const s=start('rain');
 assert.equal(rules.apply(s,'ember','D6').ok,false);
 const event={actor:'mire',from:'D6',to:'D6',hits:[],tiles:['D6'],kind:'interrupt',order:'doused'};
 assert.ok(vertices(draw(s,event,.315))>vertices(draw(s)));
 event.kind='storm';
 for(const order of ['vesna','harvest','oath','deluge','veyrahour','harbour','river','summon','bastion']){
  const e={...event,order,kind:'summon'};
  assert.deepEqual(draw(s,e),draw({...s,weatherVersion:0},e),order);
 }
});

test('Clinging beads track both sleeves and compact art retains static status at reduced motion',()=>{
 const desktop=stage(),phone=stage('v3',390);
 const s=start('rain'),wet=desktop.draw(s);
 assert.ok(vertices(phone.draw(s))>0);
 assert.ok(vertices(phone.draw(s))<vertices(wet));
 desktop.units.mara.arms[0].shoulder.position.x-=.207;
 desktop.units.mara.arms[1].shoulder.position.x+=.198;
 assert.notDeepEqual(desktop.draw(s),wet);
 const frozen=rules.apply(s,'frost','D6').state;
 for(const state of [s,frozen]){
  const at=t=>phone.draw(state,null,0,t,true);
  assert.deepEqual(at(.033),at(7.11));
  assert.ok(vertices(at(1))>0);
 }
 assert.equal(vertices(desktop.draw({...s,weatherVersion:0})),0);
 assert.equal(vertices(desktop.draw(start('clear'))),0);
 for(const id of ['v2','1'])assert.equal(vertices(stage(id).draw(frozen)),0);
});

test('A real water crossing retains dew on dry land through the next round',()=>{
 const s=rules.start({...freshCompany(),job:'cantor',weatherVersion:1});
 s.sky='clear';
 const move=rules.apply(s,'move','E5');
 assert.ok(move.ok,move.reason);
 const landing=motion(s,move.events[0]);
 const mara=state=>state.units.find(u=>u.id==='mara');
 assert.equal(mara(landing).wetUntil,mara(move.state).wetUntil);
 assert.equal(mara(s).wetUntil,undefined);
 const shore=motion(landing,{kind:'move',actor:'mara',from:'E5',to:'E6',hits:[]});
 assert.equal(rules.wet(shore,'E6'),false);
 const {draw}=stage();
 const wet=draw(shore);
 assert.ok(vertices(wet)>0);
 assert.deepEqual(draw({...shore,round:2}),wet);
 assert.equal(vertices(draw({...shore,round:3})),0);
});

test('A protected heart and unboosted splash receive no extra surge, even in a storm',()=>{
 const art=studio(1136),paint=paintBox(art),sky=weatherFX(art,board,rules.wet);
 const s=start('storm'),rigs={mire:figure(board.cell('D6'))};
 const h={id:'mire',at:'D6',damage:0,soaked:true};
 const e={actor:'mara',kind:'storm',from:'B6',to:'D6',hits:[h]};
 function sample(progress){
  paint.begin(view);
  sky(paint,s,rigs,progress?{event:e,progress}:null,false,2);
  paint.finish();
  return snapshot(paint);
 }
 const idle=sample();
 for(const t of [.235,.581])assert.deepEqual(sample(t),idle);
 h.damage=4;
 assert.deepEqual(sample(.581),idle);
 h.bonus=4;
 for(const t of [.235,.581])assert.ok(vertices(sample(t))>vertices(idle));
});

test('Each campaign survey supports wet bodies, ice and a moving impact anchor without new meshes',()=>{
 const fields=[board,...campaignIds.map(campaignBoard),...districts.map(id=>city(id)),
  ...[...mountains,...villageIds].map(north),...finalIds.map(finalBoard)];
 const art=studio(390),paint=paintBox(art);
 for(const b of fields){
  const q=b.cells.find(v=>v.kind==='water')??b.cells[0],p=b.cells.find(v=>v.id!==q.id);
  const foe={id:'foe',at:q.id,side:'enemy',hp:11};
  const state={units:[foe],weatherVersion:1,sky:'clear'};
  const rigs={foe:figure(q)},sky=weatherFX(art,b,(_,at)=>at===q.id);
  const sample=(event=null)=>{
   paint.begin({...view,pitch:.69});
   sky(paint,state,rigs,event&&{event,progress:.603},false,3.8);
   paint.finish();
   assert.equal(art.hidden.children.length,2);
   return snapshot(paint);
  };
  const soaked=vertices(sample());
  assert.ok(soaked>0);
  const h={id:'foe',at:q.id,anchor:[q.x+.331,q.y+.89,q.z],damage:8,interrupted:true,soaked:true};
  const hit={kind:'frost',actor:'mara',from:p.id,to:q.id,tiles:[q.id],hits:[h]};
  const a=sample(hit);
  assert.ok(vertices(a)>soaked);
  h.anchor[0]+=.421;
  assert.notDeepEqual(sample(hit),a);
  foe.frozen=true;
  const ice=vertices(sample());
  assert.ok(ice>soaked&&ice<700);
  foe.hp=0;
  assert.equal(vertices(sample()),0);
 }
});
