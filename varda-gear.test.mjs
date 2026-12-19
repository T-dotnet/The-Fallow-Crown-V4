import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,restoreProfile} from './dist/shrine/jobs.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {
 restoreCompany,rewardCompany,exchange,train,equip,rank,unlocked,available,totalJP,
 newcomer,calls,summons,headshot,writ
} from './dist/varda/gear.mjs';

const revive=p=>restoreCompany(JSON.parse(JSON.stringify(p)),p.varda);
const earn=(p,id,n=0)=>rewardCompany(p,id,'win',p.job,n);

test('the Candle Arcade imports either original purse without moving its progress',()=>{
 for(const original of [createProfile(),freshCompany(['bell','thresh','gorge'])]){
  const before=structuredClone(original);
  const p=restoreCompany(original,[]);
  assert.deepEqual(restoreProfile(p),before);
  assert.deepEqual(p.varda,[]);
  assert.deepEqual(p.roster,before.roster);
  const earned=before.cleared.includes('thresh')?['vesna','harvest']:[];
  assert.deepEqual(summons(p),earned);
  const {profile}=earn(p,'witness');
  assert.deepEqual(summons(profile),earned);
  assert.deepEqual(profile.cleared,p.cleared);
  assert.deepEqual(revive(profile),profile);
  assert.deepEqual(original,before);
 }
 assert.deepEqual(summons(restoreCompany({trophies:['thresh']})),['harvest']);
});

test('natural unlocks and repeat victories never mint duplicate trophies',()=>{
 let p=restoreCompany(freshCompany(['bell','thresh']));
 const fall=rewardCompany(p,'witness','loss',p.job,8);
 assert.equal(fall.rewards.jp,12);
 assert.equal(fall.rewards.silver,0);
 assert.deepEqual(fall.profile.varda,[]);
 assert.deepEqual(fall.rewards.summons,[]);
 const route=[
  ['feast','',36],['witness','',36],['courier','Writ of Bronze',36],
  ['dye','',36],['salvage','Rain Glass',36],['cistern','Hour Regent',36],
  ['glass','Rain Crown',36],['toll','',88],['hospice','',36],['lastkey','Veyra’s Lance',80]
 ];
 for(const [id,drop,silver] of route){
  const {profile,rewards}=earn(p,id,12);
  assert.equal(rewards.jp,28);
  assert.equal(rewards.silver,silver);
  if(drop)assert.ok([...rewards.items,...rewards.jobs,...rewards.summons].includes(drop),drop);
  if(id==='lastkey')assert.deepEqual(rewards.summons,['Veyra’s Hour']);
  const repeat=earn(profile,id);
  assert.deepEqual(repeat.profile.varda,profile.varda);
  assert.equal(repeat.rewards.silver,id==='toll'?44:id==='lastkey'?48:24);
  assert.deepEqual(repeat.rewards.summons,[]);
  if(drop)assert.ok(![...repeat.rewards.items,...repeat.rewards.jobs].includes(drop));
  assert.deepEqual(revive(profile),profile);
  p=profile;
 }
 assert.deepEqual(summons(p),calls.map(k=>k.id));
 assert.ok(calls.every(k=>k.cost===3&&k.uses===1));
 for(const id of ['edict','rainshield','keylance'])assert.ok(available(p,id));
 p=equip(equip(p,'shield','rainshield'),'weapon','keylance');
 assert.equal(p.shield,'rainshield');
 assert.equal(revive(p).weapon,'keylance');
});

test('the Hour Regent spends JP once, retains rank, and can teach another job',()=>{
 const newRun=restoreCompany(createProfile(),['cistern']);
 const job=equip(newRun,'job','regent');
 assert.ok(unlocked(job,'regent'));
 assert.equal(job.job,'regent');
 assert.equal(train(job,'writ'),job);
 const p=earn(job,'glass',104).profile;
 let next=p;
 for(const id of ['writ','valor','raiment'])next=train(next,id);
 assert.equal(next.jp.regent,40);
 assert.equal(totalJP(next),120);
 assert.equal(rank(next),5);
 assert.equal(train(next,'writ'),next);
 assert.ok(available(next,'mirror'));
 assert.equal(equip(next,'shield','sabre'),next);
 assert.equal(writ.cost,3);
 assert.equal(writ.uses,2);
 next=equip(equip(equip(equip(next,'job','warden'),'active','writ'),'trait','valor'),'shield','mirror');
 assert.equal(next.active,'writ');
 assert.equal(next.trait,'valor');
 assert.equal(next.shield,'mirror');
 assert.deepEqual(revive(next),next);
 const different=rewardCompany(next,'toll','win','regent',4);
 assert.equal(different.profile.jp.warden,0);
 assert.equal(different.profile.jp.regent,60);
 assert.equal(different.profile.job,'warden');
});

test('both recruits can trade, join, sit out and replace any companion in place',()=>{
 let p=restoreCompany(freshCompany());
 assert.deepEqual(p.party,['archer','mage']);
 for(const id of ['torch','marshal']){
  const unit=newcomer(id);
  assert.equal(unit.arts.length,2);
  assert.ok(unit.arts.every(a=>a.cost&&a.range&&a.label&&a.description&&a.group==='art'));
  assert.match(headshot(id),/^data:image\/svg\+xml/);
  p=exchange(p,'hire',id).next;
  assert.equal(exchange(p,'hire',id).next,p);
  assert.equal(exchange(p,'deploy',id).next,p);
 }
 assert.equal(p.silver,6);
 assert.equal(exchange(p,'buy','tonic').next,p);
 p=exchange(p,'swap','torch','mage').next;
 p=exchange(p,'swap','marshal','archer').next;
 assert.deepEqual(p.party,['marshal','torch']);
 p=exchange(p,'sell','tonic').next;
 assert.equal(p.silver,11);
 assert.equal(revive(p).bag.tonic,0);
 assert.equal(exchange(p,'sell','tonic').next,p);
 p=exchange(p,'buy','tonic').next;
 assert.equal(p.silver,1);
 assert.deepEqual(revive(p),p);
 p=exchange(p,'bench','marshal').next;
 p=exchange(p,'deploy','archer').next;
 assert.deepEqual(p.party,['torch','archer']);
 assert.equal(exchange(p,'swap','mage','healer').next,p);
 assert.equal(exchange(p,'deploy','smith').next,p);
 assert.equal(exchange(p,'hire','smith').next,p);
 assert.deepEqual(revive(p),p);
});

test('forged wins, invalid slots, negative balances and malformed parties are ignored',()=>{
 const bad={silver:-1,job:'regent',active:'writ',learned:['valor','writ','valor'],trait:'valor',
  jp:{regent:80},xp:{regent:80},varda:['cistern','glass','lastkey'],weapon:'keylance',shield:'rainshield',
  roster:['torch','torch','archer','bad','marshal'],party:['bad','marshal','torch','archer']};
 const p=restoreCompany(bad,[]);
 assert.equal(p.job,'warden');
 assert.equal(p.jp.regent,0);
 assert.equal(p.silver,0);
 assert.deepEqual(p.learned,[]);
 assert.deepEqual(p.party,['marshal','torch']);
 assert.deepEqual(summons(p),[]);
 assert.equal(p.weapon,'sword');
 assert.equal(p.shield,'sun');
 assert.equal(equip(p,'job','regent'),p);
 assert.equal(equip(p,'weapon','edict'),p);
 assert.equal(equip(p,'active','writ'),p);
 assert.equal(rewardCompany(p,'xx','win','warden',999).profile,p);
 const poor=restoreCompany({...bad,xp:{regent:25},jp:{regent:25}},['cistern','unknown','cistern']);
 assert.deepEqual(poor.varda,['cistern']);
 assert.deepEqual(poor.learned,['valor']);
 assert.equal(poor.jp.regent,5);
 const full=restoreCompany({silver:Number.MAX_SAFE_INTEGER});
 assert.equal(exchange(full,'sell','tonic').next,full);
 assert.equal(earn(full,'lastkey').rewards.silver,0);
});
