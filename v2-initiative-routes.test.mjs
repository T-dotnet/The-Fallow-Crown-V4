import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as crossing from './dist/v2/glassfen/rules.mjs';
import * as fen from './dist/v2/glassfen/board.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {journal} from './dist/v2/acts/progress.mjs';

// One line per round, from the original surveys and unmodified starter kit.
// All heroes survive these routes. Enemy turns play automatically, including
// the separate winding limbs of each giant. No setup commands or stat edits.
const routes={
 glassfen:[
  'move:F6 frost:H6 move:C7 pin:D3 move:E6 frost:H6',
  'move:H6 bash:I6 pin:D3 guard move:G6 frost:I6',
  'strike:I6 guard strike:D3 guard guard',
  'move:K6 beacon'
 ],
 ford:[
  'move:C4 bash:C3 move:D3 ember:C3 move:C5 storm:C3',
  'move:E4 frost:F5 ember:G5 guard move:F4 strike:G5',
  'salt frost:G4 guard strike:G3 guard storm:G5 guard',
  'storm:G3 guard ember:G3 guard strike:H5 guard',
  'ember:H5'
 ],
 ferry:[
  'move:H4 bash:H3 move:I3 ember:H3 move:G6 storm:H3',
  'move:F5 frost:F4 move:G3 ember:F4 strike:F4 guard',
  'strike:F4 move:B5 guard guard',
  'move:B2 beacon'
 ],
 archive:[
  'move:I6 guard move:D5 pin:E2 move:E6 frost:C5',
  'move:I5 bash:I4 move:E4 ember:E2 move:F5 strike:C5',
  'bash:I4 guard strike:E2 guard move:G6 storm:I4',
  'strike:I4 move:H5 pin:E7 guard strike:E7 move:F8',
  'ember:I4 guard strike:E7 move:C5 guard',
  'move:I2 guard move:C2 guard guard',
  'move:F2 beacon guard guard move:E7 guard',
  'move:I3 guard guard guard',
  'move:I6 guard guard guard',
  'move:F8'
 ],
 kiln:[
  'move:I6 guard move:C6 pin:F3 move:H6 frost:H5',
  'move:I2 beacon guard ember:C5 guard move:G5 frost:H5',
  'move:G3 strike:F3 pin:F3 guard strike:H5 guard',
  'move:C2 beacon'
 ],
 gate:[
  'move:F6 guard move:D4 pin:D1 move:C4 frost:C3',
  'move:F3 frost:C3 pin:D1 guard move:B5 guard',
  'guard guard guard'
 ],
 bell:[
  'move:D5 guard move:F4 ember:F2 move:I5 storm:E5',
  'move:D4 strike:C4 move:G4 pin:I4 move:I3 strike:I4',
  'strike:C4 move:E3 strike:F3 guard storm:F3 guard',
  'strike:F3'
 ],
 scales:[
  'move:E7 guard move:F7 ember:F4 move:K7 frost:K3',
  'move:F5 bash:F4 move:D6 ember:F4 frost:K3 guard',
  'strike:F4 move:G4 move:G6 strike:H2 frost:K3 guard',
  'guard guard guard',
  'guard guard guard'
 ],
 furrow:[
  'move:F7 guard move:F6 ember:G6 move:K8 frost:L7',
  'move:C5 beacon guard move:H4 guard move:J7 guard',
  'guard move:H2 beacon'
 ],
 orchard:[
  'move:C4 guard move:F6 pin:I7 move:C5 frost:D3',
  'move:G4 frost:I4 move:H4 ember:I4 move:E4 strike:D3',
  'frost:I4 guard strike:I4 guard move:F3 frost:I4',
  'salt storm:I4 guard pin:D3 move:K2 strike:D3 guard',
  'guard move:L2 beacon'
 ],
 weir:[
  'move:F6 bash:F5 move:D6 ember:F5 move:E5 storm:F5',
  'strike:F5 move:K6 move:F4 guard move:F7 guard',
  'move:N4 guard pin:F8 guard guard',
  'move:N2 beacon'
 ],
 mill:[
  'move:M3 guard move:H7 pin:D7 move:K5 frost:K2',
  'move:H3 frost:J5 move:D8 pin:D7 move:J7 frost:J5',
  'move:G4 frost:J5 move:E6 strike:D7 move:I6 strike:J5',
  'salt storm:J5 guard move:I5 pin:K2 move:J4 storm:K2',
  'move:K3 frost:K2 ember:G8 guard move:H6 strike:G5',
  'move:F3 guard guard guard',
  'move:D2 beacon'
 ],
 letter:[
  'move:J7 guard move:G5 ember:H2 move:K9 frost:K8',
  'move:L4 guard move:D3 pin:H2 move:J8 frost:K8',
  'move:M3 beacon guard move:C3 beacon'
 ],
 rope:[
  'move:D6 guard move:C6 ember:B5 move:C7 storm:B5',
  'move:I6 guard move:E3 ember:B5 strike:B6 guard',
  'move:L4 storm:L3 move:J3 strike:L3 storm:C6 move:E6',
  'strike:L3 guard strike:L3 move:L2 move:I6 guard',
  'guard beacon'
 ],
 honey:[
  'move:I7 bash:I6 move:C8 pin:E7 move:J8 storm:I6',
  'move:M6 beacon guard move:C5 beacon'
 ],
 saltroad:[
  'move:F7 guard move:E7 ember:D4 move:F6 storm:D4',
  'frost:F6 guard move:D6 ember:D4 strike:G7 guard',
  'frost:F6 guard strike:F5 guard strike:F5 guard',
  'strike:G7 guard move:G6 guard move:I6 guard',
  'move:I5 storm:L3 move:J6 pin:L3 move:K6 storm:L3',
  'move:N5 guard move:J7 guard guard',
  'guard guard guard',
  'guard guard guard',
  'guard guard guard'
 ],
 gorge:[
  'move:H6 guard move:D9 ember:E8 move:J9 frost:K8',
  'move:K4 guard move:E5 ember:E8 move:L7 frost:K8',
  'move:L4 beacon guard move:D4 beacon'
 ],
 thresh:[
  'move:F8 guard move:E7 ember:D5 move:J8 storm:H8',
  'move:E5 strike:D5 move:F5 ember:H2 move:J5 strike:L5',
  'move:G2 strike:H2 move:H5 strike:L5 move:K4 storm:L5',
  'strike:H2 move:G3 strike:L5 guard move:I3 strike:H3',
  'strike:H3 move:H2 ember:H3 guard storm:H3 guard',
  'strike:H3'
 ],

};

const unit=(s,id)=>s.units.find(u=>u.id===id);
for(const id of ['glassfen',...campaignIds]){
 test('Initiative · '+id+' · starter company wins from deployment through a saved checkpoint',()=>{
  const board=id==='glassfen'?fen:campaignBoard(id);
  const rules=initiative(id==='glassfen'?crossing:board.boss?bossRules(board):roadRules(board));
  const store=new Map();
  const memory={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  const open=()=>journal(id,rules,memory,{company:true});
  let log=open(),state=log.restore();
  assert.deepEqual(state,rules.start(freshCompany()));
  const heroes=['mara','ivo','sela'];
  assert.deepEqual(state.timeline.filter(k=>heroes.includes(k)),heroes);
  for(const [index,line] of routes[id].entries()){
   assert.equal(state.round,index+1);
   for(const order of line.split(' ')){
    const [cmd,to]=order.split(':'),actor=unit(state,state.active);
    const label=id+' · round '+state.round+' · '+actor.name+' · '+order;
    const before=structuredClone(state);
    const option=rules.options(state).find(o=>o.id===cmd);
    assert.ok(option?.enabled&&option.ap<=actor.ap,label);
    if(to)assert.ok(rules.targets(state,cmd).includes(to),label);
    const prediction=rules.preview(state,cmd,to),out=rules.apply(state,cmd,to);
    assert.ok(out.ok,label+' · '+out.reason);
    assert.deepEqual(state,before,label);
    assert.deepEqual(prediction,out,label);
    state=out.state;
    assert.ok(log.record(cmd,to,state,out.events),label);
    if(!state.result){
     assert.equal(state.timeline[0],state.active,label);
     assert.equal(new Set(state.timeline).size,state.timeline.length,label);
     assert.ok(unit(state,state.active).ap>0,label);
     if(state.active!==actor.id||state.round!==before.round)assert.equal(state.undo,null,label);
     else assert.equal(unit(state,state.active).ap,actor.ap-option.ap,label);
    }
    if(state.sealed)assert.equal(unit(state,'heart').hp,unit(state,'heart').max,label);
    const occupied=state.units.filter(u=>u.hp).map(u=>u.at);
    assert.equal(new Set(occupied).size,occupied.length,label);
    assert.ok(occupied.every(p=>board.cell(p)&&!state.broken.includes(p)),label);
    for(const key of heroes){
     const hero=unit(state,key);
     assert.ok(hero.hp>0&&hero.hp<=hero.max&&hero.focus>=0&&hero.focus<=hero.maxFocus,label);
    }
   }
   if(index===Math.floor((routes[id].length-1)/2)){
    const resumed=open(),checkpoint=resumed.restore();
    assert.ok(resumed.resumed);
    assert.deepEqual(checkpoint,state);
    assert.equal(resumed.earned,log.earned);
    state=checkpoint;log=resumed;
   }
  }
  assert.equal(state.result,'win');
  assert.deepEqual(state.timeline,[]);
  assert.deepEqual(log.profile.cleared,[id]);
  assert.deepEqual(log.profile.bag,state.bag);
  assert.ok(log.rewards.jp>=16&&log.rewards.silver>0);
  if(board.boss){
   const bell=id==='bell';
   assert.deepEqual(log.rewards.summons,[bell?'vesna':'harvest']);
   for(const piece of bell?['vesper','reliquary']:['sickle','sheaf'])assert.ok(log.rewards.items.includes(piece));
  }else assert.deepEqual(log.rewards.summons,[]);
  assert.equal(rules.apply(state,'end').ok,false);
 });
}
