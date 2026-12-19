import test from 'node:test';
import assert from 'node:assert/strict';
import {available,equip,restoreCompany,rewardCompany,summons} from './dist/varda/gear.mjs';
import {journal,openCampaign} from './dist/varda/save.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {rewards} from './dist/varda/hud-pages.mjs';
import {createVault,freshBook} from './dist/shrine/vault.mjs';

const party=['archer','mage'];
const hour='veyrahour';
const profile=()=>restoreCompany({roster:party,party},['lastkey']);
const oldBook=(edition,p,battles={})=>{
 const records=new Map([['fallow.varda.'+edition,JSON.stringify({version:1,edition,profile:p,battles})]]);
 return {getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)};
};
const shelf=(p,start)=>vestry({start,go:(url,text)=>text,press:(_a,_id,text)=>text,link:page=>page}).render(p);

test('The Last Key grants a wearable lance and a permanent call exactly once, with working Vestry views',()=>{
 const p=restoreCompany({}),unchanged=structuredClone(p);
 assert.deepEqual(rewardCompany(p,'lastkey','loss',p.job,12).rewards.summons,[]);
 assert.deepEqual(summons(rewardCompany(p,'witness','win',p.job,12).profile),[]);
 assert.deepEqual(summons({varda:['witness']}),[]);
 const {profile:won,rewards:prize}=rewardCompany(p,'lastkey','win',p.job,12);
 assert.deepEqual(p,unchanged);
 assert.deepEqual(summons(won),[hour]);
 assert.ok(available(won,'keylance'));
 assert.deepEqual(prize.summons,['Veyra’s Hour']);
 assert.ok(prize.items.includes('Veyra’s Lance'));
 const receipt=rewards(prize,{id:'lastkey',link:page=>'/'+page});
 for(const name of ['Veyra’s Hour','Veyra’s Lance'])assert.equal(receipt.split(name).length,2);
 assert.ok(receipt.includes('/jobs#summons')&&receipt.includes('/jobs#gear-keylance'));
 assert.match(shelf(won,'summons'),/Veyra’s Hour.*Ready in battle/);
 assert.match(shelf(won,'summons'),/1 \/ 4 unlocked/);
 assert.match(shelf(won,'gear-keylance'),/Veyra’s Lance.*Owned/);
 assert.match(shelf(p,'summons'),/Defeat Veyra in The Last Key/);
 const both=equip(won,'weapon','keylance');
 assert.equal(restoreCompany(both,both.varda).weapon,'keylance');
 const repeat=rewardCompany(won,'lastkey','win',p.job,4);
 assert.deepEqual(repeat.rewards.summons,[]);
 assert.ok(!repeat.rewards.items.includes('Veyra’s Lance'));
});

for(const edition of ['1','2']){
 test('V'+edition+' · recorded Bellfounder casts preserve their original heal after the upgrade',()=>{
  const b=board('feast'),r=rules(b,edition),url='?v='+edition+'&screen=battle&battle=feast';
  const formation=restoreCompany({job:'founder',trophies:['bell']});
  const p={terrain:2,tactics:2,formation,orders:[['end',null],['vesna',null]]};
  const memory=oldBook(edition,formation,{feast:p}),ctx=openCampaign(url,memory);
  const log=journal(ctx,r),old=log.restore(),wounded=r.apply(r.start(formation),'end').state;
  assert.equal(log.warning,'');
  assert.equal(old.units[0].hp,wounded.units[0].hp+5);
  assert.ok(log.reset());
  let state=log.restore();
  for(const id of ['end','vesna']){
   const q=r.apply(state,id);
   assert.ok(q.ok&&log.record(id,null,q.state,q.events));
   state=q.state;
  }
  assert.equal(state.units[0].hp,wounded.units[0].hp+7);
  const recovered=journal(openCampaign(url,memory),r);
  assert.deepEqual(recovered.restore(),state);
  assert.equal(recovered.earned,log.earned);
 });
 test('V'+edition+' · returning from an earlier act imports seals without touching an active battle or purse',()=>{
  const memory=oldBook(edition,{...profile(),silver:27,bag:{salt:3,tonic:2,balm:5}});
  const b=board('feast'),r=rules(b,edition),url='?v='+edition+'&screen=battle&battle=feast';
  const ctx=openCampaign(url,memory),log=journal(ctx,r),s=log.restore();
  const q=r.apply(s,'move',r.targets(s,'move')[0]);
  assert.ok(q.ok&&log.record('move',q.events[0].to,q.state,q.events));
  assert.ok(ctx.copy('3'));
  const old=memory.getItem(ctx.key),original=ctx.profile;
  const earn=v=>{
   if(v==='2')memory.setItem('fallow.v2.victories',JSON.stringify(['bell','thresh','ford']));
   else{
    const ledger=freshBook();
    ledger.profile.cleared=['bell','thresh','ford'];ledger.profile.silver=999;
    assert.ok(createVault(memory).put(ledger));
   }
  };
  earn(edition==='2'?'1':'2');
  assert.deepEqual(openCampaign(url,memory).profile,original);
  earn(edition);
  const updated=openCampaign(url,memory);
  assert.deepEqual(updated.profile,{...original,trophies:['bell','thresh']});
  assert.deepEqual(summons(updated.profile),['vesna','harvest',hour]);
  assert.equal(memory.getItem(ctx.key),old);
  assert.deepEqual(journal(updated,r).restore(),q.state);
  assert.ok(updated.load('3'));
  const resumed=journal(updated,r);
  assert.deepEqual(resumed.restore(),q.state);
  assert.ok(resumed.reset());
  const next=resumed.restore();
  for(const id of ['vesna','harvest',hour])assert.equal(next.units[0].uses[id],1);
  assert.equal(next.bag.salt,3);assert.equal(updated.profile.silver,27);
 });
 test('V'+edition+' · the clock stops pending attacks, never tides, fire, escort or the next round',()=>{
  for(const id of ids){
   const b=board(id),r=rules(b,edition),s=r.start(profile()),a=s.units[0];
   const option=r.options(s).find(o=>o.id===hour);
   assert.equal(option.enabled,true,id);
   assert.equal(option.cost,3);
   assert.equal(option.ap,edition==='2'?2:undefined);
   assert.deepEqual(r.targets(s,hour),[a.at]);
   s.fire[a.at]=1;
   const before=structuredClone(s),preview=r.preview(s,hour);
   assert.deepEqual(s,before);assert.deepEqual(preview,r.apply(s,hour));
   const {events,state}=preview;
   assert.ok(preview.ok);
   assert.equal(events.length,1);
   assert.deepEqual(events[0].stopped,before.intents.filter(i=>!i.interrupted).map(i=>i.actor));
   assert.equal(state.intents.every(i=>i.interrupted),true);
   if(id==='lastkey')assert.ok(events[0].stopped.includes('boss'));
   assert.equal(state.hourUsed,false);
   assert.equal(state.units[0].focus,0);assert.equal(state.units[0].uses[hour],0);
   if(edition==='2'){
    assert.equal(state.units[0].ap,1);
    assert.deepEqual(state.timeline,['mara','ivo','sela']);
   }else assert.equal(state.units[0].acted,true);
   const next=r.preview(state,'round');
   assert.equal(next.state.round,2);
   assert.ok(next.events.some(e=>e.kind==='tide'));
   assert.ok(next.events.some(e=>e.kind==='burn'&&e.hits.some(h=>h.id==='mara'&&h.damage===3)));
   assert.equal(next.events.some(e=>events[0].stopped.includes(e.actor)),false);
   if(id==='lastkey')assert.ok(next.events.some(e=>e.actor?.startsWith('patient')));
   assert.ok(next.state.intents.some(i=>!i.interrupted));
   next.state.units[0].focus=3;
   assert.equal(r.apply(next.state,hour).ok,false);
  }
 });
 test('V'+edition+' · a halted foe is never counted twice or charged against an empty timeline',()=>{
  const r=rules(board('feast'),edition),s=r.start(profile());
  s.intents[0].interrupted=true;
  const q=r.apply(s,hour);
  assert.deepEqual(q.events[0].stopped,s.intents.slice(1).map(i=>i.actor));
  for(const i of s.intents)i.interrupted=true;
  assert.deepEqual(r.targets(s,hour),[]);
  assert.match(r.apply(s,hour).reason,/No enemy orders/);
  assert.equal(s.units[0].focus,3);
  s.intents=[];assert.equal(r.apply(s,hour).ok,false);
  assert.equal(r.apply(r.start(),hour).ok,false);
 });
 test('V'+edition+' · an old Witness journal keeps the spent Thresher, a past Veyra win gains her call',()=>{
  const r=rules(board('feast'),edition),url='?v='+edition+'&screen=battle&battle=feast';
  const p={varda:['witness','lastkey'],roster:party,party,weapon:'keylance'};
  const memory=oldBook(edition,p,{feast:{terrain:2,tactics:2,formation:p,orders:[['harvest',null]]}});
  const ctx=openCampaign(url,memory),log=journal(ctx,r),saved=log.restore();
  assert.equal(log.warning,'');
  assert.deepEqual(summons(ctx.profile),['harvest',hour]);
  assert.equal(saved.units[0].uses.harvest,0);
  assert.equal(saved.units[0].uses[hour],1);
  assert.equal(saved.units[0].range,2);
  assert.ok(ctx.copy('2'));assert.ok(ctx.load('2'));
  const restored=journal(openCampaign(url,memory),r);
  assert.deepEqual(restored.restore(),saved);
  assert.ok(restored.reset());
  const fresh=restored.restore(),q=r.apply(fresh,hour);
  assert.ok(restored.record(hour,null,q.state,q.events));
  const again=journal(openCampaign(url,memory),r);
  assert.deepEqual(again.restore(),q.state);
  assert.equal(again.warning,'');
  const modern=rewardCompany(restoreCompany({}),'witness','win','warden',0).profile;
  assert.deepEqual(summons(openCampaign(url,oldBook(edition,modern)).profile),[]);
 });
 test('V'+edition+' · Bell winners can call Vesna from any job without duplicating the signature',()=>{
  for(const job of ['warden','founder','regent']){
   const r=rules(board('dye'),edition);
   const start=r.start(restoreCompany({job,trophies:['bell','thresh']},['cistern','lastkey']));
   assert.equal(start.units[0].loadout.job,job);
   const list=r.options(start);
   for(const id of ['vesna','harvest',hour])assert.equal(list.filter(o=>o.id===id).length,1);
   start.units[0].hp-=10;
   const q=r.apply(start,'vesna');
   assert.ok(q.ok);assert.equal(q.state.units[0].uses.vesna,0);
   assert.equal(q.state.units[0].hp-start.units[0].hp,job==='founder'?7:5);
   assert.equal(q.state.units[0].ward,true);
  }
 });
}
