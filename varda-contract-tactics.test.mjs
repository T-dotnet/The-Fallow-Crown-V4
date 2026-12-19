import test from 'node:test';
import assert from 'node:assert/strict';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {journal,openCampaign} from './dist/varda/save.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {orders} from './dist/varda/hud-orders.mjs';

function storage(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}

// Replay legal inputs through the journal. Only the separate scout trial
// uses a party other than the starter formation.
function battle(v,id,memory=storage(),profile){
 const ctx=openCampaign('?v='+v+'&screen=battle&battle='+id,memory);
 const b=board(id),r=rules(b,v),log=profile?null:journal(ctx,r);
 let s=log?log.restore():r.start(profile);
 assert.ok(!log?.warning);
 function play(sequence){
  let q;
  for(const token of sequence.split(' ')){
   const [key,target]=token.split(':');
   const {id,tile}=key==='auto'?autoOrder(s,r,b):{id:key,tile:target};
   q=r.apply(s,id,tile);
   assert.ok(q.ok,[v,s.id,token,q.reason].join(' '));
   if(log)assert.ok(log.record(id,tile,q.state,q.events));
   s=q.state;
  }
  return q;
 }
 return {ctx,log,r,b,play,get state(){return s},get captain(){return s.units.find(u=>u.id==='mire')},
  hint:()=>orders({state:s,mode:'move'},b,r).notice,
  page:key=>page(key,{state:s,rewards:log?.rewards},ctx,b,r)};
}

for(const v of [1,2]){
 const end=v===1?' end':'',left=v===2?' guard':'';
 const yard='move:G4 guard move:C7 guard move:K7 guard'+end;
 const papers=yard+' move:E2 beacon:E2';
 const captain='move:E5 sunder:F5 move:F6';
 const crossing='move:D6 guard'+end+' move:G3 guard guard guard'+end+' move:J4';

 test('V'+v+' · ship’s papers and the harpooner’s purse are two distinct, provisional rewards',()=>{
  const memory=storage(),start=battle(v,'salvage',memory),bank=start.ctx.profile.silver;
  assert.match(start.hint(),/papers at E2.*12 silver/i);
  assert.match(start.page('guide'),/E2 pay 12 extra silver/);
  start.play(yard+' move:E2');
  const preview=start.r.preview(start.state,'beacon','E2');
  assert.deepEqual(preview.events[0].loot,{silver:12});
  assert.equal(preview.events[0].signal.loot.silver,12);
  assert.equal(start.state.loot.silver,0);
  assert.deepEqual(start.play('beacon:E2'),preview);
  assert.equal(start.ctx.profile.silver,bank);
  assert.equal(start.ctx.record.contracts,2);
  const resumed=battle(v,'salvage',memory);
  assert.deepEqual(resumed.state,start.state);
  assert.ok(!resumed.r.apply(resumed.state,'beacon','E2').ok);
  resumed.play((left?'guard ':'')+'guard move:J4 steal:J3');
  const final=battle(v,'salvage',memory);
  assert.equal(final.ctx.profile.silver,bank);
  assert.equal(final.state.loot.silver,24);
  final.play((end?'end ':'')+'guard move:B6 beacon:B6');
  assert.equal(final.state.result,'win');
  assert.equal(final.log.rewards.loot.silver,24);
  assert.equal(final.ctx.profile.silver,bank+36+24);
  assert.match(final.page('conclusion'),/includes 12 for papers \+ 12 stolen/);
  const next=battle(v,'salvage',memory);
  assert.equal(next.ctx.profile.silver,bank+60);
  assert.equal(next.ctx.record,undefined);
  assert.equal(next.state.loot.silver,0);
 });

 test('V'+v+' · failing with papers aboard pays nothing, and E2 can be the last load on retry',()=>{
  const memory=storage(),attempt=battle(v,'salvage',memory),bank=attempt.ctx.profile.silver;
  attempt.play(papers);
  const loss=battle(v,'salvage',memory);
  for(let i=0;!loss.state.result&&i<24;i++)loss.play('end');
  assert.equal(loss.state.result,'loss');
  assert.equal(loss.log.rewards.loot.silver,0);
  const retry=battle(v,'salvage',memory);
  assert.equal(retry.ctx.profile.silver,bank);
  assert.equal(retry.state.loot.silver,0);
  retry.play(yard+' guard move:B6 beacon:B6'+left+' guard'+end+' move:E2');
  const q=retry.play('beacon:E2');
  assert.match(q.summary,/Papers \+12 silver/);
  assert.equal(retry.ctx.profile.silver,bank+48);
 });

 test('V'+v+' · breaking the shield exposes the sword, but taking it unlocks the gate and leaves a live opponent',()=>{
  const memory=storage(),start=battle(v,'toll',memory);
  assert.match(start.page('guide'),/Defeat or disarm.*3 less power/);
  assert.match(start.hint(),/Break his shield.*Steal his sword/);
  const power=start.captain.power;
  start.play(captain);
  assert.match(start.hint(),/Steal at F5.*sword.*K4.*still fights/);
  assert.deepEqual(start.r.objectiveTiles(start.state),['F5']);
  const forecast=start.r.preview(start.state,'steal','F5');
  assert.match(forecast.summary,/K4 unlocked.*Captain still fights/);
  assert.deepEqual(start.play('steal:F5'),forecast);
  const finish=battle(v,'toll',memory);
  assert.equal(finish.captain.power,power-3);
  assert.deepEqual(finish.r.objectiveTiles(finish.state),['K4']);
  assert.match(finish.hint(),/K4.*still attacks/);
  finish.play(crossing);
  assert.ok(finish.state.intents.some(i=>i.actor==='mire'&&!i.interrupted));
  finish.play('beacon:K4');
  assert.equal(finish.state.result,'win');
  assert.equal(finish.captain.hp,25);
  assert.equal(finish.log.rewards.loot.blade,1);
 });

 test('V'+v+' · stealing the intact shield leaves the captain in command until his sword is taken',()=>{
  const t=battle(v,'toll');
  t.play('move:E5 bash:F5 move:F6');
  assert.match(t.hint(),/Take his shield first/);
  t.play('steal:F5');
  assert.equal(t.captain.shieldState,'stolen');
  assert.deepEqual(t.r.objectiveTiles(t.state),['F5']);
  assert.equal(t.captain.disarmed,false);
  t.play('guard'+end+' steal:F5');
  assert.deepEqual(t.r.objectiveTiles(t.state),['K4']);
  assert.equal(t.state.loot.shield,1);
  assert.equal(t.state.loot.blade,1);
 });

 for(const id of ['toll','salvage'])test('V'+v+' · an unfinished '+id+' order book without a contract revision keeps the original terms',()=>{
  const memory=storage(),first=battle(v,id,memory);
  first.play(id==='toll'?captain+' steal:F5':papers);
  const key=first.ctx.key,book=JSON.parse(memory.getItem(key));
  delete book.battles[id].contracts;
  memory.setItem(key,JSON.stringify(book));
  const old=battle(v,id,memory);
  assert.equal(old.state.tactics,2);
  assert.equal(old.state.contracts,1);
  assert.equal(old.state.loot.silver,0);
  assert.doesNotMatch(old.page('guide'),/Defeat or disarm|extra silver/);
  if(id==='toll'){
   assert.ok(old.captain.disarmed);
   old.play(crossing);
   assert.match(old.r.objective(old.state),/Defeat the Toll Captain/);
   assert.deepEqual(old.r.targets(old.state,'beacon'),[]);
  }else old.play('guard');
  assert.equal(old.ctx.record.contracts,1);
  assert.deepEqual(battle(v,id,memory).state,old.state);
  assert.ok(old.log.reset());
  assert.equal(battle(v,id,memory).state.contracts,2);
 });

 test('V'+v+' · Auto passes to the ready scout and delivers in round two',()=>{
  const t=battle(v,'courier',storage(),{party:['archer','scout']});
  t.play('move:C3 beacon:B3');
  if(v===2)assert.match(t.hint(),/1 AP left · Pass packet.*stop the chase/);
  t.play('guard'+left+' move:H6 guard'+end+' move:G3');
  assert.match(t.hint(),/Pass packet to H6/);
  assert.equal(t.play('auto').events[0].order,'relay');
  assert.equal(t.state.carrier,'scout');
  for(let i=0;!t.state.result&&i<8;i++)t.play('auto');
  assert.equal(t.state.result,'win');
  assert.equal(t.state.round,2);
 });

 test('V'+v+' · the opening patrols explain their counters and the vat forecast follows the fumes',()=>{
  const feast=battle(v,'feast'),witness=battle(v,'witness'),dye=battle(v,'dye');
  assert.match(feast.hint(),/Firewheel.*Freeze H9/);
  assert.match(witness.hint(),/Guard.*Black Writ.*2 Focus/);
  assert.match(dye.hint(),/Fumes at C3.*Frost/);
  dye.play('move:C6');
  const frost=dye.play('auto');
  assert.match(frost.summary,/Seal C3.*Fumes at G6/);
  assert.ok(dye.r.danger(dye.state).G6.some(i=>i.label==='Indigo fumes'));
  assert.deepEqual(dye.state.bells,['C3']);
 });
}

test('V1 · Ivo protects the courier’s crossing by using his bow on the guard at E3',()=>{
 const t=battle(1,'courier');
 t.play('move:B3 beacon:B3 move:C4');
 assert.ok(t.r.targets(t.state,'ember').includes('E3'));
 assert.deepEqual(autoOrder(t.state,t.r,t.b),{id:'strike',tile:'E3'});
 t.play('auto');
 assert.deepEqual(t.state.broken,[]);
});
