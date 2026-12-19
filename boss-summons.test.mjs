import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,battleArt,bossCalls,available,equip,restoreProfile,reward,train} from './dist/shrine/jobs.mjs';
import {isWinter} from './dist/shrine/winter-index.mjs';
import {trade,purseVictory} from './dist/shrine/provisions.mjs';
import {routes} from './tools/qa/roads-fixture.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as thresh from './dist/shrine/thresher-rules.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import * as fen2 from './dist/v2/glassfen/rules.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules as roadRules2} from './dist/v2/acts/roads.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {freshCompany,prefix,readProfile,saveProfile} from './dist/v2/acts/profile.mjs';
import {journal,packOrder} from './dist/v2/acts/progress.mjs';
import {replaceCampaign,snapshot} from './dist/v2/menu/records.mjs';
import {earnings} from './dist/v2/campaign-hud.mjs';

const rewards=[['bell','vesna','vesper','reliquary'],['thresh','harvest','sickle','sheaf']];
const calls=['vesna','harvest'];
const unit=(s,id='mara')=>s.units.find(u=>u.id===id);
function memory(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}

for(const [id,call,weapon,shield] of rewards){
 test(id+' · victory grants a permanent summon and two equippable trophies without training',()=>{
  const api=id==='bell'?bell:thresh;
  let p=createProfile();
  if(id==='bell')for(const ally of ['archer','mage'])p=trade(p,'hire',ally);
  let s=api.start(p);
  assert.ok(!api.issue(s,call));
  for(const text of (routes[id].solo||routes[id].party).split(' ')){
   const turn=api.issue(s,...text.split('.'));
   assert.ok(turn,id+' '+text);
   s=turn.state;p=turn.events.reduce(reward,p);
  }
  assert.equal(s.result,'win');
  assert.deepEqual(bossCalls(p),[]);
  const outcome={kind:s.result,boss:true,thresher:!!s.thresher};
  p=purseVictory(reward(p,outcome),id);
  assert.deepEqual(bossCalls(p),[call]);
  assert.deepEqual(bossCalls(reward(p,outcome)),[call]);
  assert.deepEqual(api.configure(api.restore(s),p),s,'victory cannot rewrite the finished battle');
  const storage=memory();
  storage.setItem(prefix+'victories',JSON.stringify([id]));
  assert.deepEqual(bossCalls(readProfile(storage)),[call]);
  assert.match(earnings({job:'warden',jp:16,silver:40,summons:[call],items:[weapon,shield]}),new RegExp(battleArt(call).name));
  for(const owned of [p,restoreProfile({trophies:[id]}),restoreProfile({cleared:[id]}),readProfile(storage)]){
   const worn=equip(equip(owned,'weapon',weapon),'shield',shield);
   assert.equal(worn.weapon,weapon);
   assert.equal(worn.shield,shield);
   assert.deepEqual(bossCalls(worn),[call]);
   const start=fen.start(worn);
   assert.deepEqual(start.loadout.calls,[call]);
   assert.ok(fen.issue(start,call));
   assert.deepEqual(fen2.start(worn).units[0].uses,{rally:2,[call]:1});
  }
  for(const flag of [{preview:true},{committed:false},{kind:'loss'}]){
   const denied=reward(createProfile(),{...outcome,...flag});
   assert.deepEqual(bossCalls(denied),[]);
   assert.ok(!available(denied,weapon)&&!available(denied,shield));
  }
 });
}

test('Bellfounder and equipped secondary improve the same ward without stacking or duplicating it',()=>{
 const owner=restoreProfile({trophies:['bell'],xp:{founder:48},jp:{founder:48}});
 const extra=equip(train(owner,'vesna'),'active','vesna');
 for(const [p,heal] of [[owner,5],[extra,7],[equip(owner,'job','founder'),7],[equip(extra,'job','founder'),7]]){
  const s=fen.start(p),v=fen2.start(p);
  s.hp=unit(v).hp=10;
  assert.equal(fen.issue(s,'vesna').state.hp,10+heal);
  assert.equal(fen2.options(v).filter(o=>o.id==='vesna').length,1);
  const r=fen2.apply(v,'vesna');
  assert.equal(unit(r.state).hp,10+heal);
  assert.equal(unit(r.state).uses.vesna,0);
 }
});

test('A deployed V2 summon survives journal replay and changes to the equipped weapon',()=>{
 const r=initiative(fen2),store=memory(),open=()=>journal('glassfen',r,store,{company:true});
 store.setItem(prefix+'victories',JSON.stringify(['bell','thresh']));
 const log=open(),s=log.restore(),out=r.apply(s,'harvest');
 assert.ok(log.record('harvest',null,out.state,out.events));
 const profile=readProfile(store);
 assert.ok(saveProfile(equip(profile,'weapon','sickle'),profile,store));
 const resumed=open(),restored=resumed.restore();
 assert.deepEqual(restored,out.state);
 assert.equal(unit(restored).uses.harvest,0);
 assert.equal(unit(restored).loadout.weapon,'sword');
 assert.ok(resumed.reset());
 const next=open().restore();
 assert.equal(unit(next).loadout.weapon,'sickle');
 assert.equal(unit(next).uses.harvest,1);
});

test('A paid tonic remains legal after a historic five-HP Vesna cast, even across a manual slot load',()=>{
 const r=initiative(fen2),store=memory(),open=()=>journal('glassfen',r,store,{company:true});
 const party={...freshCompany(['bell']),job:'founder',party:[]};
 const data={victories:['bell'],profile:{...party,bag:{...party.bag,tonic:0}},
  'formation.glassfen':party,'orders.glassfen':[['move','F6'],['guard',null],['vesna',null],['tonic',null]]};
 assert.ok(replaceCampaign(data,store));
 const old=open(),restored=old.restore();
 assert.ok(old.resumed);
 assert.equal(unit(restored).hp,36);
 assert.equal(restored.bag.tonic,0);
 assert.ok(!('legacyVesna' in restored));
 assert.ok(replaceCampaign({victories:['bell'],profile:party},store));
 const log=open();
 let s=log.restore();
 for(const [key,to] of data['orders.glassfen'].slice(0,3)){
  const out=r.apply(s,key,to||undefined);
  assert.ok(out.ok,key);
  assert.ok(log.record(key,to,out.state,out.events));
  s=out.state;
 }
 assert.equal(unit(s).hp,36);
 assert.ok(!r.apply(s,'tonic').ok);
 const slot=snapshot(store);
 assert.deepEqual(slot['orders.glassfen'].at(-1),packOrder('vesna',null));
 assert.ok(replaceCampaign(slot,store));
 assert.deepEqual(open().restore(),s);
});

for(const id of ['glassfen',...campaignIds]){
 test(id+' · both summons forecast and spend one charge in each edition',()=>{
  const board=id==='glassfen'?null:campaignBoard(id);
  const one=id==='glassfen'?fen:id==='bell'?bell:id==='thresh'?thresh:isWinter(id)?winterRules(id):roadRules(id);
  const two=initiative(!board?fen2:board.boss?bossRules(board):roadRules2(board));
  const p=freshCompany(['bell','thresh']);
  for(const key of calls){
   const oneState=one.start(p),twoState=two.start(p),boss=!!board?.boss;
   const power=key==='harvest'?boss?5:7:boss?4:5;
   // A single call breaks the last three seals without reaching the
   // newly revealed heart. On roads it reaches all three living patrols.
   if(boss)for(const part of ['hammer','censer','halo']){
    oneState.foes.find(f=>f.id===part).hp=unit(twoState,part).hp=power;
   }
   const old=structuredClone(oneState),hint=one.preview(oneState,key);
   const cast=one.issue(oneState,key),first=cast.events[0];
   assert.deepEqual(oneState,old);
   assert.equal(first.text,hint.note);
   assert.equal(first.damage.length,3);
   assert.ok(first.damage.every(d=>d.amount===power&&d.id!=='heart'));
   assert.equal(cast.state.charge[key],0);
   assert.ok(cast.state.acted);
   assert.deepEqual(one.restore(cast.state),cast.state);
   const reload=one.configure(one.restore(cast.state),equip(p,'job','founder'));
   assert.equal(reload.charge[key],0);
   assert.equal(one.issue({...reload,acted:false},key),null);
   const option=two.options(twoState).find(o=>o.id===key);
   assert.ok(option.enabled);
   assert.deepEqual([option.ap,option.cost,option.uses],[2,3,1]);
   const prediction=two.preview(twoState,key),result=two.apply(twoState,key);
   assert.ok(result.ok,result.reason);
   assert.deepEqual(result,prediction);
   const event=result.events[0],hits=event.hits.filter(h=>h.damage);
   assert.equal(event.order,key);assert.equal(event.kind,'storm');
   assert.equal(hits.length,3);
   assert.ok(hits.every(h=>h.damage===power&&h.id!=='heart'));
   const mara=unit(result.state);
   assert.deepEqual([mara.ap,mara.focus,mara.uses[key]],[1,0,0]);
   assert.equal(unit(twoState).uses[key],1);
   if(boss){
    assert.equal(unit(result.state,'heart').hp,unit(twoState,'heart').max);
    assert.equal(cast.state.foes.find(f=>f.id==='heart').hp,old.foes.find(f=>f.id==='heart').max);
   }
  }
 });
}
