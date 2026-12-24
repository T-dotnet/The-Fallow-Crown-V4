import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {company} from './dist/v2/company.mjs';
import {start} from './dist/v2/glassfen/rules.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {pose,vitality}=await import('./dist/v2/effects-motion.mjs');
if(prior===undefined)delete globalThis.document;
else globalThis.document=prior;

const value=v=>({value:v});
const state=start();
const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
 u:{wake:value(new T.Vector2()),sea:value(.032)}};
const units=company(art,state);
const party={...state,units:state.units.filter(a=>a.side==='hero')};
const at=(node,reduce,time,s=party)=>{
 pose(units,s,null,1,time,reduce,art.u);
 art.actors.updateMatrixWorld(true);
 return node().getWorldPosition(new T.Vector3());
};
// The furthest a joint strays over a few breaths.
const travel=(node,reduce=false)=>{
 const first=at(node,reduce,0);
 let far=0;
 for(let t=.2;t<8;t+=.2)far=Math.max(far,first.distanceTo(at(node,reduce,t)));
 return far;
};

test('Waiting heroes visibly breathe and shift while their soles stay planted',()=>{
 for(const [id,a] of Object.entries(units)){
  assert.ok(travel(()=>a.neck)>.04,id+' head is still');
  for(const leg of a.legs)assert.ok(travel(()=>leg.foot)<.004,id+' foot slid');
  assert.ok(travel(()=>a.neck,true)<1e-7,id+' moved with reduced motion');
 }
});

test('A badly hurt hero stoops and a won field raises the blade',()=>{
 const {mara}=units,hurt={...party,units:party.units.map(u=>({...u,hp:u.id==='mara'?3:u.hp}))};
 const height=s=>at(()=>mara.neck,false,2,s).y;
 assert.ok(height(hurt)<height(party)-.04);
 const tip=s=>at(()=>mara.sword.parent,false,2,s).y;
 assert.ok(tip({...party,result:'win'})>tip(party)+.15);
});

test('Those taking part in an order hand the idle over and take it back',()=>{
 const mara=party.units.find(u=>u.id==='mara'),e={actor:'mara',kind:'strike',hits:[]};
 assert.equal(vitality(party,mara,e,0).calm,1);
 assert.equal(vitality(party,mara,e,.5).calm,0);
 assert.equal(vitality(party,mara,e,1).calm,1);
 const other=party.units.find(u=>u.id!=='mara');
 assert.equal(vitality(party,other,e,.5).calm,1);
});
