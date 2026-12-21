import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';

const dataset={encounter:'glassfen',edition:'v3',illumination:'v4',campaign:'true'};
globalThis.document={documentElement:{dataset}};
const {rules,openingOrder}=await import('./dist/v2/edition.mjs');
const {afterOrder}=await import('./dist/v2/tactics.mjs');
const {createHud}=await import('./dist/v2/hud.mjs');

function orders(){
 const node=()=>({ownerDocument:document,dataset:{},addEventListener(){},append(){},setAttribute(){},
  insertAdjacentHTML(){},classList:{toggle(){}},showModal(){},querySelector(){return null}});
 const dock=node(),paper=node(),profile=freshCompany();
 document.createElement=node;
 document.querySelector=q=>q==='#dock'?dock:q==='#paper'?paper:node();
 const hud=createHud(()=>assert.fail('Preview issued an order'));
 function show(state,mode,target,pending=false){
  const before=structuredClone(state);
  const vm={state,mode,target,pending,profile};
  hud.render(vm);
  hud.overlay('list',vm);
  assert.deepEqual(state,before);
  return {html:dock.innerHTML,list:paper.innerHTML};
 }
 return {start:rules.start(profile),show};
}
function play(s,id,at){
 const out=rules.apply(s,id,at);
 assert.ok(out.ok,out.reason);
 return out.state;
}
const suggested=s=>openingOrder(s,rules.options(s));
const hp=(s,id)=>s.units.find(u=>u.id===id).hp;

test('Mara can still afford Guard after moving, and each forecast identifies its time span',()=>{
 const {start,show}=orders();
 assert.match(show(start,'move').html,/Guard.*Ends turn/s);
 assert.match(afterOrder(start,'move','F6').copy,/−13 HP by round end if all pass/);
 const moved=play(start,'move','F6');
 assert.equal(suggested(moved).id,'guard');
 assert.match(show(moved,'guard').html,/data-do="guard">Preview Guard/);
 assert.equal(hp(moved,'mara'),36);
 for(const [order,loss] of [['end',9],['guard',4]]){
  const forecast=afterOrder(moved,order);
  if(order==='guard')assert.equal(forecast.title,'Guard · 2 AP');
  assert.match(forecast.copy,new RegExp('−'+loss+' HP before Ivo acts'));
  const {html}=show(moved,order,undefined,true);
  assert.match(html,/v4-impact[^>]*><span><\/span>/);
  const actual=play(moved,order);
  assert.equal(actual.active,'ivo');
  assert.equal(hp(actual,'mara'),36-loss);
  assert.equal(forecast.impact.to,hp(actual,'mara'));
 }
});

test('Ivo previews a legal Pin and Sela sees the live Warden position after the interruption',()=>{
 const {start,show}=orders();
 const guarded=play(play(start,'move','F6'),'guard');
 const ivo=play(guarded,'move','C7');
 const pin=suggested(ivo);
 assert.equal(pin.id,'pin');
 assert.equal(pin.at,'D3');
 assert.match(show(ivo,'pin').html,/data-key="D3">Preview Pin/);
 assert.match(show(ivo,'pin','D3',true).html,/<em>Interrupted<\/em>.*Next · Sela/s);
 assert.doesNotMatch(show(ivo,'strike','D3',true).html,/<em>Interrupted<\/em>/);
 const sela=play(ivo,pin.id,pin.at);
 assert.equal(sela.active,'sela');
 assert.ok(sela.intents.some(i=>i.actor==='extra'&&i.interrupted));
 const {list}=show(sela,'move');
 const tiles=[...list.matchAll(/data-do="tile" data-key="(\w+)"/g)].map(m=>m[1]);
 assert.equal(tiles[0],'E6');
 assert.deepEqual(tiles.toSorted(),rules.targets(sela,'move').toSorted());
 assert.match(list,/data-key="E6"[^>]+data-suggested/);
 const ready=play(sela,'move','E6');
 const frost=suggested(ready);
 assert.equal(frost.id,'frost');
 assert.match(show(ready,'frost').html,/data-key="H6">Preview Frost/);
 assert.doesNotMatch(rules.hint(ready),/interrupt the Warden/);
 assert.ok(hp(play(ready,frost.id,frost.at),'mire')<hp(ready,'mire'));
});

test('Opening guidance respects the selected edition, available actions and live intentions',()=>{
 const {start}=orders();
 const mara=play(start,'move','F6');
 const ivo=play(play(mara,'guard'),'move','C7');
 assert.equal(openingOrder(ivo,rules.options(ivo).filter(o=>o.id!=='pin')),undefined);
 assert.equal(suggested({...ivo,intents:[]}),undefined);
 assert.equal(suggested({...mara,round:2}),undefined);
 assert.equal(suggested({...mara,intents:[]}),undefined);
 delete dataset.illumination;
 try{assert.equal(suggested(ivo),undefined)}
 finally{dataset.illumination='v4'}
});
