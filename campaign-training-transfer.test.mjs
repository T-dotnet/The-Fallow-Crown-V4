import test from 'node:test';
import assert from 'node:assert/strict';
import {jobs,createProfile,restoreProfile} from './dist/shrine/jobs.mjs';
import {createVault,freshBook} from './dist/shrine/vault.mjs';
import {saveProfile} from './dist/v2/acts/profile.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {rules as civicRules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';
import {carryTraining} from './dist/varda/training-transfer.mjs';
import {equip,train,regent,restoreCompany,rewardCompany,unlocked,summons} from './dist/varda/gear.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {keyFor} from './dist/lantern/progress.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';

function campaign(edition){
 const data=new Map();
 const memory={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const earlier=p=>{
  if(edition===1)assert.ok(createVault(memory).put({...freshBook(),profile:p}));
  else{
   memory.setItem('fallow.v2.victories',JSON.stringify(p.cleared));
   assert.ok(saveProfile(p,null,memory));
  }
 };
 const city=(id='feast')=>openCampaign('?v='+edition+'&screen=battle&battle='+id,memory);
 const road=(readonly=false)=>{
  const training=city().profile;
  return openBook(edition,{memory,training,inherited:summons(training),readonly});
 };
 return {data,memory,earlier,city,road};
}
function mastered(){
 const xp=Object.fromEntries(jobs.map(j=>[j.id,120]));
 const p=restoreProfile({cleared:['bell','thresh'],trophies:['bell','thresh'],xp,job:'stargazer',
  active:'nightreel',trait:'axis',learned:jobs.flatMap(j=>j.skills.map(s=>s.id)),silver:877,bag:{tonic:33}});
 assert.equal(p.learned.length,45);
 return p;
}
const warden=(xp,jp,learned=[])=>restoreCompany({xp:{warden:xp},jp:{warden:jp},learned,trait:'riposte'});

test('only a higher lifetime total pays for earlier skills, preserving the entire local bank and the current kit',()=>{
 const local=warden(36,24,['riposte']),other=warden(36,24,['rally']);
 assert.deepEqual(carryTraining(local,other),local);
 assert.deepEqual(carryTraining(local,warden(24,24)),local);
 const partial=carryTraining(local,warden(44,32,['rally']));
 assert.deepEqual(partial.learned,['riposte']);
 assert.equal(partial.jp.warden,32);
 const source=warden(48,36,['rally']),next=carryTraining(local,source);
 assert.deepEqual(next.learned,['riposte','rally']);
 assert.equal(next.jp.warden,24);
 assert.equal(next.trait,'riposte');
 assert.deepEqual(carryTraining(next,source),next);
 assert.deepEqual(local.learned,['riposte']);
 assert.deepEqual(source.learned,['rally']);
 const paid=carryTraining(warden(24,24),warden(28,0,['fireproof']));
 assert.equal(paid.xp.warden,28);
 assert.equal(paid.jp.warden,24);
 assert.deepEqual(paid.learned,[]);
});

test('unexplained shortfalls survive in either direction and lifetime totals stay within the numeric limit',()=>{
 const local=warden(32,12,['riposte']); // Eight points unaccounted for.
 const earlier=warden(64,32,['rally']); // Twenty points unaccounted for.
 const a=carryTraining(local,earlier);
 assert.deepEqual(a.learned,['riposte','rally']);
 assert.equal(a.jp.warden,20);
 assert.deepEqual(carryTraining(a,earlier),a);
 const b=carryTraining(a,warden(72,72));
 assert.equal(b.jp.warden,28);
 const max=Number.MAX_SAFE_INTEGER;
 assert.equal(carryTraining(b,warden(max,max)).jp.warden,max-44);
});

for(const v of [1,2]){
 test('V'+v+' · an undone Varda order and a deployed Lantern battle preserve their formations while all earlier jobs catch up',()=>{
  const {data,memory,earlier,city,road}=campaign(v);
  const ctx=city(),r=civicRules(board('feast'),String(v)),log=journal(ctx,r);
  let s=log.restore();
  for(const name of ['move','undo']){
   const to=name==='move'?r.targets(s,name)[0]:undefined;
   const action=r.apply(s,name,to);
   assert.ok(action.ok&&log.record(name,to,action.state,action.events));
   s=action.state;
  }
  assert.deepEqual(ctx.pending,[]);assert.ok(ctx.copy('1'));
  const first=road(),id='quarry',g=rules(survey(id)),start=formation(first.profile,id);
  const guard=g.apply(g.start(start),'guard');
  assert.ok(guard.ok&&first.checkpoint(id,start,[['guard',null]],guard.state));
  assert.ok(first.save(0));
  const prior=mastered();earlier(prior);
  const before=new Map(data),citySlot=ctx.key+'.1',roadSlot=keyFor(v)+'.slot.1';
  const check=p=>{
   for(const j of jobs){
    assert.ok(unlocked(p,j.id),j.name);
    assert.equal(p.xp[j.id],prior.xp[j.id]);
    assert.equal(p.jp[j.id],prior.jp[j.id]);
   }
   assert.equal(p.learned.length,45);
   assert.equal(p.job,'warden');
   assert.deepEqual(p.trophies,['bell','thresh']);
  };
  const town=city(),late=road();
  check(town.profile);check(late.profile.training);
  assert.equal(town.profile.silver,ctx.profile.silver);
  for(const k of ['party','roster','bag','cleared','varda'])assert.deepEqual(town.profile[k],ctx.profile[k]);
  for(const k of ['silver','goods','gems','cleared','reached'])assert.deepEqual(late.profile[k],first.profile[k]);
  assert.deepEqual(journal(town,r).restore(),s);
  assert.deepEqual(restore(late.current.battles[id],g),guard.state);
  assert.deepEqual(town.record,ctx.record);
  assert.deepEqual(late.current.battles,first.current.battles);
  const view=road(true);
  assert.ok(view.equip('job','dancer'));
  assert.deepEqual(data,before);
  assert.ok(town.save(equip(town.profile,'job','dancer')));
  assert.ok(late.equip('job','stargazer'));
  assert.equal(city().profile.job,'dancer');
  assert.equal(road().profile.training.job,'stargazer');
  for(let pass=0;pass<3;pass++){
   assert.ok(town.load('1'));assert.ok(late.load(0));
   check(city().profile);check(road().profile.training);
   assert.deepEqual(journal(city(),r).restore(),s);
   assert.deepEqual(restore(road().current.battles[id],g),guard.state);
  }
  for(const [key,value] of before)if(key!==ctx.key&&key!==keyFor(v))assert.equal(memory.getItem(key),value,key);
  assert.equal(memory.getItem(citySlot),before.get(citySlot));
  assert.equal(memory.getItem(roadSlot),before.get(roadSlot));
  assert.equal(memory.getItem(keyFor(3-v)),null);
  assert.equal(memory.getItem('fallow.varda.'+(3-v)),null);
 });

 test('V'+v+' · a prelude before Ranger training follows the first outfit, then stops following when the player chooses one',()=>{
  const {data,earlier,road}=campaign(v);
  const first=road();assert.ok(first.seen('quarry'));assert.ok(first.seen('rampart'));
  assert.ok(first.save(2,'quarry'));
  const ranger=restoreProfile({xp:{warden:24,ranger:24},learned:['reedshot'],job:'ranger',active:'reedshot'});
  earlier(ranger);
  const before=new Map(data),late=road();
  assert.deepEqual(late.profile.reached,['quarry','rampart']);
  assert.equal(late.profile.training.job,'ranger');
  assert.equal(late.profile.training.jp.ranger,4);
  assert.equal(late.profile.training.active,'reedshot');
  assert.deepEqual(data,before);
  assert.ok(late.equip('job','cantor'));
  earlier(mastered());
  const after=road();
  assert.equal(after.profile.training.job,'cantor');
  assert.equal(after.profile.training.xp.ranger,120);
  assert.equal(after.profile.training.learned.length,45);
  assert.ok(after.load(2));
  assert.equal(after.profile.training.job,'warden');
  assert.equal(after.profile.training.learned.length,45);
  assert.equal(data.get(keyFor(v)+'.slot.3'),before.get(keyFor(v)+'.slot.3'));
 });

 test('V'+v+' · Cistern carries the Regent and its three paid skills to both later acts without crediting either story twice',()=>{
  const {city,road,earlier,data}=campaign(v);
  earlier(mastered());assert.ok(road().seen('rampart'));
  const town=city('cistern');
  let p=rewardCompany(town.profile,'cistern','win','warden',0).profile;
  p=equip(p,'job','regent');
  p=rewardCompany(p,'feast','win','regent',104).profile;
  for(const art of regent.skills)p=train(p,art.id);
  p=equip(p,'trait','raiment');
  assert.ok(town.writeBattle(null,p,true));
  const before=new Map(data);
  for(let i=0;i<3;i++){
   const late=road();
   const t=late.profile.training;
   assert.equal(t.job,'regent');assert.equal(t.trait,'raiment');
   assert.equal(t.xp.regent,120);assert.equal(t.jp.regent,40);
   assert.equal(t.learned.length,48);
   assert.deepEqual(late.profile.cleared,[]);
   for(const id of ['quarry','rampart']){
    const mara=rules(survey(id)).start(formation(late.profile,id)).units.find(u=>u.id==='mara');
    assert.equal(mara.loadout.job,'regent');assert.equal(mara.loadout.trait,'raiment');
   }
  }
  assert.deepEqual(data,before);
 });

 test('V'+v+' · another edition’s wins and old slots cannot overwrite a live job or refill spent points',()=>{
  const {memory,city,road,earlier}=campaign(v);
  const town=city();assert.ok(town.save(warden(24,24)));assert.ok(road().equip('job','cantor'));
  const other=3-v;
  if(other===1)assert.ok(createVault(memory).put({...freshBook(),profile:mastered()}));
  else{
   memory.setItem('fallow.v2.victories','["bell","thresh"]');
   assert.ok(saveProfile(mastered(),null,memory));
  }
  assert.equal(city().profile.xp.warden,24);
  assert.equal(road().profile.training.learned.length,0);
  assert.ok(road().train('riposte'));
  earlier(warden(24,12,['rally']));
  const t=road().profile.training;
  assert.deepEqual(t.learned,['riposte']);
  assert.equal(t.jp.warden,12);
  assert.equal(t.job,'cantor');
 });
}
