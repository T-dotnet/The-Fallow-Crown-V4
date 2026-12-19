import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {rules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';
import {available,equip} from './dist/varda/gear.mjs';
import {craft} from './dist/varda/workshop.mjs';

const empty={hide:0,horn:0,blade:0,shield:0};
const none={...empty,silver:0};
// Separate the order earning the loot from the later order winning the map.
// These are legal commands for the starting company in each edition.
const routes={
 feast:{
  take:['move:G4 sunder:F4 end move:H3 steal:I3',
        'move:G4 sunder:F4 guard guard move:H3 steal:I3'],
  finish:['move:E5 strike:F4 move:J7 storm:I3 end move:J3 storm:F4 move:B4 beacon:B4 move:J5 strike:G5 end move:L4 beacon:L4',
          'move:E5 strike:F4 move:J7 storm:H4 move:J3 storm:G5 move:B4 beacon:B4 guard move:J5 strike:I3 move:L4 beacon:L4']
 },
 witness:{
  finish:['move:E6 ember:E4 move:E7 ember:I6 move:E8 storm:E4 end move:G4 guard move:F8 strike:F7 strike:F7 move:D7 end guard move:E6 pin:E5 move:D4 strike:E5 end guard move:F2 ember:I2 move:F3 storm:I2 end',
          'move:E6 ember:E4 move:B4 ember:D5 move:D7 storm:D5 move:G4 guard move:D4 strike:F7 strike:F7 move:F8 guard ember:E7 guard move:E5 strike:D5 guard move:H2 ember:I2 move:H4 strike:I2']
 },
 dye:{
  take:['move:D5 bash:D4 move:C4 steal:D4 guard end steal:D4',
        'move:D5 bash:D4 move:C4 steal:D4 guard steal:D4'],
  finish:['move:C3 move:B3 beacon:C3 move:D7 storm:D4 end move:F3 storm:D4 move:E4 pin:D6 move:F7 strike:D6 end move:G6 beacon:G6 move:H5 strike:D6 move:I6 storm:I2 end move:K5 ember:I2 move:L4 beacon:L4',
          'move:C3 move:B3 beacon:C3 guard move:D7 storm:D4 move:F3 storm:D4 move:E4 pin:D6 move:F7 strike:D6 move:G6 beacon:G6 lantern move:H5 strike:D6 move:I6 storm:I2 move:I3 guard move:L4 beacon:L4']
 },
 salvage:{
  take:['move:H7 strike:H6 strike:H6 select:sela storm:H6 end move:H6 skin:H6',
        'move:H7 strike:H6 strike:H6 guard storm:H6 guard move:H6 skin:H6'],
  finish:['move:C6 beacon:B6 move:H5 strike:F4 end move:J5 beacon:K5',
          'lantern move:B7 beacon:B6 guard move:I5 strike:J3 move:J5 beacon:K5']
 }
};

function storage(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
function campaign(memory,v,id){
 const page=id?'battle&battle='+id:'workshop';
 return openCampaign('?v='+v+'&screen='+page,memory);
}
function battle(memory,v,id){
 const ctx=campaign(memory,v,id),r=rules(board(id,ctx.record?.terrain===1),ctx.edition);
 const log=journal(ctx,r);
 let state=log.restore();
 assert.equal(log.warning,'');
 function play(sequence){
  const gains=[];
  for(const token of sequence.split(' ')){
   const [order,target]=token.split(':');
   const q=r.apply(state,order,target);
   assert.ok(q.ok,[v,id,token,q.reason].join(' '));
   assert.ok(log.record(order,target,q.state,q.events));
   for(const e of q.events)if(e.order==='steal'||e.order==='skin'){
    assert.deepEqual(e.loot,q.loot);
    gains.push(e.loot);
   }
   state=q.state;
  }
  return gains;
 }
 return {ctx,r,log,play,get state(){return state}};
}
const mara=s=>s.units.find(u=>u.id==='mara');

for(const v of [1,2]){
 const route=(id,step='finish')=>routes[id][step][v-1];
 test('Varda V'+v+' · carry stolen gear and a ram hide through town, craft two upgrades and deploy them',()=>{
  const memory=storage();
  const start=campaign(memory,v).profile,other=campaign(memory,3-v).profile;
  let silver=start.silver;
  for(const [id,events,loot] of [
   ['feast',[{silver:12}],{...none,silver:12}],
   ['witness',[],none],
   ['dye',[{shield:1},{blade:1}],{...none,shield:1,blade:1}],
   ['salvage',[{hide:1,horn:1}],{...none,hide:1,horn:1}]
  ]){
   let g=battle(memory,v,id);
   if(events.length){
    const before=structuredClone(g.ctx.profile);
    assert.deepEqual(g.play(route(id,'take')),events);
    if(id==='feast'){
     const taken=structuredClone(g.state),earned=g.log.earned;
     g.play('move:E5 undo');
     assert.deepEqual(g.state,taken);
     assert.equal(g.log.earned,earned);
    }
    assert.deepEqual(g.state.loot,loot);
    assert.deepEqual(campaign(memory,v).profile,before,'field gains stay provisional');
    const saved=g.state;
    g=battle(memory,v,id);
    assert.deepEqual(g.state,saved);
   }
   g.play(route(id));
   assert.equal(g.state.result,'win');
   assert.deepEqual(g.log.rewards.loot,loot);
   silver+=36+loot.silver;
   assert.equal(g.ctx.profile.silver,silver);
   assert.deepEqual(g.ctx.pending,[]);
  }

  const shop=campaign(memory,v);
  assert.deepEqual(shop.wins,['feast','witness','dye','salvage']);
  assert.deepEqual(shop.profile.materials,{hide:1,horn:1,blade:1,shield:1});
  assert.ok(shop.save(equip(equip(shop.profile,'weapon','watchblade'),'shield','watchshield')));
  const patrol=battle(memory,v,'feast');
  patrol.play('move:G5');
  assert.equal(mara(patrol.state).loadout.weapon,'watchblade');
  assert.equal(mara(patrol.state).loadout.shield,'watchshield');
  assert.ok(!patrol.r.targets(patrol.state,'strike').includes('F4'));

  const smith=campaign(memory,v),stale=campaign(memory,v);
  for(const id of ['hornblade','ringguard']){
   const quote=craft(smith.profile,id);
   assert.ok(quote.ok,quote.reason);
   assert.ok(smith.save(quote.next));
   assert.equal(craft(smith.profile,id).ok,false);
  }
  assert.equal(stale.save(craft(stale.profile,'fenhide').next),false);
  assert.ok(smith.copy('2'));
  assert.ok(smith.save(equip(smith.profile,'weapon','sword')));
  assert.ok(smith.load('2'));
  const loaded=campaign(memory,v).profile;
  assert.deepEqual(loaded.materials,empty);
  assert.equal(loaded.silver,silver-44);
  assert.deepEqual(loaded.crafted,['hornblade','ringguard']);
  for(const id of ['watchblade','watchshield'])assert.equal(available(loaded,id),false);

  // A formation already in the field keeps its original kit until restart.
  const resumed=battle(memory,v,'feast');
  assert.deepEqual(resumed.state,patrol.state);
  assert.ok(resumed.log.reset());
  const upgraded=battle(memory,v,'feast'),u=mara(upgraded.state);
  assert.equal(u.loadout.weapon,'hornblade');
  assert.equal(u.loadout.shield,'ringguard');
  assert.equal(u.ward,true);
  assert.equal(u.range,2);
  assert.equal(u.power,11);
  upgraded.play('move:G5');
  const strike=upgraded.r.apply(upgraded.state,'strike','F4');
  assert.ok(strike.ok,strike.reason);
  assert.equal(strike.events[0].hits[0].damage,10);
  const isolated=campaign(memory,3-v);
  assert.deepEqual(isolated.profile,other);
  assert.deepEqual(isolated.pending,[]);
  assert.equal(isolated.slot('2'),null);
 });

 test('Varda V'+v+' · abandoning or losing a haul leaves the stash untouched, retry pays once',()=>{
  const memory=storage(),id='salvage';
  let g=battle(memory,v,id);
  const initial=g.ctx.profile;
  g.play(route(id,'take'));
  assert.equal(craft(campaign(memory,v).profile,'fenhide').ok,false);
  assert.ok(g.ctx.copy('1'));
  assert.ok(g.log.reset());
  const fresh=battle(memory,v,id);
  assert.deepEqual(fresh.state.loot,none);
  assert.deepEqual(fresh.ctx.profile,initial);
  assert.ok(fresh.ctx.load('1'));
  const saved=g.state;
  g=battle(memory,v,id);
  assert.deepEqual(g.state,saved);
  for(let i=0;i<30&&!g.state.result;i++)g.play('end');
  assert.equal(g.state.result,'loss');
  assert.deepEqual(g.log.rewards.loot,none);
  assert.deepEqual(g.ctx.profile.materials,empty);
  assert.equal(g.ctx.profile.silver,initial.silver);
  assert.deepEqual(g.ctx.pending,[]);

  g=battle(memory,v,id);
  assert.deepEqual(g.state.loot,none);
  g.play(route(id,'take'));
  const finish=route(id).split(' '),[order,tile]=finish.pop().split(':');
  g.play(finish.join(' '));
  const q=g.r.apply(g.state,order,tile);
  assert.equal(q.state.result,'win');
  const earned=g.log.earned,rewards=g.log.rewards;
  const write=memory.setItem;
  memory.setItem=()=>{throw Error('Quota exceeded')};
  assert.equal(g.log.record(order,tile,q.state,q.events),false);
  assert.equal(g.log.earned,earned,'a failed write must roll back the winning order’s JP');
  assert.deepEqual(g.log.rewards,rewards);
  memory.setItem=write;

  // Compare retrying the same journal against reloading the last autosave.
  const backup=storage();
  backup.setItem(g.ctx.key,memory.getItem(g.ctx.key));
  const recovered=battle(backup,v,id),stale=battle(memory,v,id);
  assert.deepEqual(recovered.state,g.state);
  assert.deepEqual(recovered.ctx.profile.materials,empty);
  assert.equal(recovered.ctx.profile.silver,initial.silver);
  recovered.play(order+':'+tile);
  g.play(order+':'+tile);
  assert.equal(g.log.earned,earned+8);
  assert.deepEqual(g.log.rewards,recovered.log.rewards);
  assert.deepEqual(g.ctx.profile,recovered.ctx.profile);
  assert.equal(stale.log.record(order,tile,q.state,q.events),false,'older tab cannot award the same victory');
  assert.equal(stale.log.earned,earned);
  const town=campaign(memory,v);
  assert.deepEqual(town.pending,[]);
  assert.deepEqual(town.profile.materials,{...empty,hide:1,horn:1});
  assert.equal(town.profile.silver,initial.silver+36);
  const mantle=craft(town.profile,'fenhide');
  assert.ok(mantle.ok,mantle.reason);
  assert.ok(town.save(mantle.next));
  assert.equal(mara(battle(memory,v,id).state).max,mara(fresh.state).max+4);
 });
}
