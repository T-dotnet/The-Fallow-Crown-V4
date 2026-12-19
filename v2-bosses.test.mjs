import test from 'node:test';
import assert from 'node:assert/strict';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {journal} from './dist/v2/acts/progress.mjs';

const scripts={
 bell:[
  'move:D5 guard move:F4 ember:F2 move:I5 storm:E5 end',
  'move:D4 strike:C4 move:G4 pin:I4 move:I3 strike:I4 end',
  'strike:C4 move:E3 strike:F3 select:sela storm:F3 end',
  'strike:F3'
 ],
 thresh:[
  'move:F8 guard move:E7 ember:D5 move:J8 storm:H8 end',
  'move:E5 strike:D5 move:F5 ember:H2 move:J5 strike:L5 end',
  'move:G2 strike:H2 move:H5 strike:L5 move:K4 storm:L5 end',
  'strike:H2 move:G3 strike:L5 select:sela move:I3 strike:H3 end',
  'strike:H3 select:ivo ember:H3 select:sela strike:H3 end',
  'strike:H3'
 ]
};
const get=(s,id)=>s.units.find(u=>u.id===id);
function play(r,orders,s=r.start()){
 for(const order of orders.split(' ')){
  const [id,to]=order.split(':');
  const result=r.apply(s,id,to);
  assert.ok(result.ok,order+' · '+result.reason);
  s=result.state;
 }
 return s;
}

for(const id of ['bell','thresh']){
 const board=campaignBoard(id),r=bossRules(board);
 test(id+' · clear the giant from spawn using only offered orders, with identical forecasts and saved replay',()=>{
  const data=new Map(),memory={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const log=journal(id,r,memory);
  let s=log.restore(),split=false;
  for(const line of scripts[id]){
   for(const order of line.split(' ')){
    const [cmd,to]=order.split(':');
    const before=structuredClone(s);
    if(cmd!=='select')assert.ok(r.options(s).some(o=>o.id===cmd&&o.enabled),order);
    if(to&&cmd!=='select')assert.ok(r.targets(s,cmd).includes(to),order);
    const preview=r.preview(s,cmd,to),result=r.apply(s,cmd,to);
    assert.deepEqual(s,before);
    assert.ok(result.ok,order+' · '+result.reason);
    assert.deepEqual(preview,result);
    for(const e of result.events){
     assert.ok(board.cell(e.from)&&board.cell(e.to)&&e.tiles.every(p=>board.cell(p)));
     for(const h of e.hits)assert.ok(get(s,h.id)&&board.cell(h.at));
    }
    s=result.state;
    assert.ok(log.record(cmd,to,s));
    if(s.sealed)assert.equal(get(s,'heart').hp,get(s,'heart').max);
    if(!s.sealed&&!s.result)split=true;
   }
   if(!s.result)assert.deepEqual(journal(id,r,memory).restore(),s);
  }
  assert.equal(split,true);assert.equal(s.result,'win');
  assert.ok(s.units.filter(u=>u.side==='enemy').every(u=>!u.hp));
  assert.deepEqual(JSON.parse(data.get('fallow.v2.victories')),[id]);
  assert.equal(r.apply(s,'end').ok,false);
 });
 test(id+' · moving to the spring leaves the warning locked, undo restores the spring and the entire turn',()=>{
  const s=r.start(),moved=play(r,'move:'+board.rune,s);
  assert.equal(moved.rune,true);
  assert.deepEqual(moved.intents,s.intents);
  assert.deepEqual(play(r,'undo',moved),s);
  assert.equal(r.apply(moved,'move',board.home).ok,false);
  assert.equal(r.apply(s,'pin',board.seats.hammer).ok,false);
  assert.equal(r.apply(s,'move',board.goal).ok,false);
 });
 test(id+' · a surviving companion can still act after Mara falls and an idle party eventually loses',()=>{
  let s=r.start(),handoff=false;
  for(let i=0;i<20&&!s.result;i++){
   s=play(r,'end',s);
   if(!get(s,'mara').hp&&!s.result){
    handoff=true;
    assert.ok(get(s,s.active).hp);
    assert.ok(r.targets(s,'move').length);
   }
  }
  assert.ok(handoff);
  assert.equal(s.result,'loss');
  assert.deepEqual(r.danger(s),{});
 });
}

test('The Bell keeps its heart sealed against direct fire and splash damage, and water conducts to both arms',()=>{
 const r=bossRules(campaignBoard('bell'));
 const s=play(r,'select:ivo move:F4');
 for(const order of ['pin','strike','ember'])assert.equal(r.apply(s,order,'F3').ok,false);
 const next=play(r,'select:sela move:F5',s);
 const frozen=play(r,'frost:F2',next);
 assert.equal(get(frozen,'heart').hp,20);
 assert.equal(get(frozen,'halo').hp,8);
 const charged=play(r,'storm:E5',next);
 assert.equal(get(charged,'hammer').hp,11);
 assert.equal(get(charged,'censer').hp,9);
 assert.equal(get(charged,'heart').hp,20);
 assert.equal(get(charged,'sela').hp,19);
});

test('Marked Bell attacks respect Guard, frozen footing and a destroyed source',()=>{
 const r=bossRules(campaignBoard('bell'));
 const guarded=play(r,'guard end');
 assert.equal(get(guarded,'mara').hp,36);
 const icy=play(r,'select:sela frost:F8 end',guarded);
 assert.equal(get(icy,'mara').hp,36);
 assert.equal(get(icy,'sela').hp,17);
 assert.ok(icy.steam.F8&&!icy.fire.F8);
 const prep=play(r,scripts.bell.slice(0,2).join(' '));
 assert.equal(prep.intents[0].actor,'hammer');
 const broken=play(r,'strike:C4',prep);
 assert.equal(broken.sealed,false);
 assert.deepEqual(r.danger(broken),{});
 assert.ok(!r.apply(broken,'end').events.some(e=>e.kind==='slam'));
});

test('The fan can be stopped at H5 and Last Measure only grows extra rays on the next windup',()=>{
 const r=bossRules(campaignBoard('thresh'));
 const frozen=play(r,'end end select:sela move:I7 frost:H5');
 assert.equal(frozen.intents[0].actor,'halo');
 assert.deepEqual(r.danger(frozen),{});
 assert.ok(!r.apply(frozen,'end').events.some(e=>e.kind==='toll'));
 const s=play(r,scripts.thresh.slice(0,4).join(' '));
 assert.equal(s.intents[0].kind,'judgment');
 assert.equal(s.intents[0].rays,false);
 const hurt=play(r,'strike:H3 select:ivo ember:H3',s);
 assert.ok(get(hurt,'heart').hp<=17);
 assert.deepEqual(hurt.intents,s.intents);
 const later=play(r,'end',hurt);
 assert.equal(later.intents[0].rays,true);
 assert.ok(later.intents[0].tiles.length>s.intents[0].tiles.length);
});

test('Censer fire and Frost replay between clips without flashing false ice or igniting protected cells',async()=>{
 const r=bossRules(campaignBoard('bell'));
 const {motion}=await import('./dist/v2/terrain-motion.mjs');
 let s=play(r,'end select:sela frost:F7');
 const resolve=(cmd,tile)=>{
  const result=r.apply(s,cmd,tile);
  assert.ok(result.ok);
  const frame=result.events.reduce(motion,s);
  for(const key of ['steam','ice','fire'])assert.deepEqual(frame[key],result.state[key]);
  s=result.state;
 };
 resolve('end');
 assert.ok(s.steam.F8);
 assert.equal(s.fire.G8,1);
 resolve('select','sela');
 resolve('frost','G8');
 assert.equal(s.steam.G8,2);
 assert.equal(s.ice.G8,undefined);
});
