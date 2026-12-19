import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,freshBook} from './dist/shrine/vault.mjs';
import {restoreProfile} from './dist/shrine/jobs.mjs';
import {winterDrops} from './dist/shrine/winter-gear.mjs';
import {saveProfile} from './dist/v2/acts/profile.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {available,equip,rewardCompany} from './dist/varda/gear.mjs';
import {craft} from './dist/varda/workshop.mjs';
import {rules as civicRules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';

function journey(v){
 const data=new Map(),memory={getItem:k=>data.get(k)??null,setItem:(k,value)=>data.set(k,value)};
 const town=()=>openCampaign('?v='+v+'&battle=feast',memory);
 const road=()=>openBook(v,{memory,training:town().profile});
 const winter=()=>{
  const p=restoreProfile({cleared:['mill','saltroad','glassfen']});
  if(v===1)assert.ok(createVault(memory).put({...freshBook(),profile:p}));
  else{
   memory.setItem('fallow.v2.victories',JSON.stringify(p.cleared));
   assert.ok(saveProfile(p,null,memory));
  }
 };
 return {town,road,winter};
}

for(const v of [1,2]){
 test('V'+v+' · returning winter heirlooms reach existing books and manual slots, leaving deployed kits intact',()=>{
  const {town,road,winter}=journey(v);
  const city=town(),r=civicRules(board('feast'),String(v)),log=journal(city,r);
  const s=log.restore(),to=r.targets(s,'move')[0],move=r.apply(s,'move',to);
  assert.ok(move.ok&&log.record('move',to,move.state,move.events)&&city.copy('1'));
  const first=road();
  assert.ok(first.seen('quarry')&&first.save(0));
  winter();
  const c=town(),b=road();
  assert.ok(available(c.profile,'mallet')&&available(b.profile.training,'lance'));
  assert.ok(c.load('1')&&b.load(0));
  for(const p of [c.profile,b.profile.training]){
   assert.deepEqual(p.cleared,['mill','saltroad']);
   for(const item of winterDrops)assert.equal(available(p,item.id),p.cleared.includes(item.drop),item.id);
  }
  assert.deepEqual(c.wins,[]);
  assert.deepEqual(b.profile.cleared,[]);
  assert.equal(c.profile.silver,city.profile.silver);
  assert.ok(c.save(equip(c.profile,'weapon','mallet'))&&b.equip('weapon','lance'));
  assert.equal(town().profile.weapon,'mallet');
  assert.equal(road().profile.training.weapon,'lance');
  assert.deepEqual(journal(town(),r).restore(),move.state);
  assert.deepEqual(c.slot('1').profile.cleared,[]);
  assert.deepEqual(b.slots()[0].profile.training.cleared,[]);
 });

 test('V'+v+' · Watch gear follows the stash through forging, without changing the saved Act V battle',()=>{
  const {town,road}=journey(v),c=town(),first=road();
  assert.ok(first.seen('quarry')&&first.save(0));
  const win=rewardCompany(c.profile,'feast','win','warden',0,{blade:1,shield:1,hide:1,horn:1});
  assert.ok(c.writeBattle(null,win.profile,true));
  const b=road();
  assert.ok(available(b.profile.training,'watchblade')&&available(b.profile.training,'watchshield'));
  assert.ok(b.load(0)&&b.equip('weapon','watchblade')&&b.equip('shield','watchshield'));
  const id='rampart',g=rules(survey(id)),start=formation(b.profile,id);
  const guard=g.apply(g.start(start),'guard');
  assert.ok(guard.ok&&b.checkpoint(id,start,[['guard',null]],guard.state)&&b.save(1));
  for(const recipe of ['hornblade','ringguard']){
   const result=craft(c.profile,recipe);
   assert.ok(result.ok&&c.save(result.next));
  }
  for(let pass=0;pass<2;pass++){
   const late=road();
   assert.ok(late.load(1));
   const p=late.profile.training;
   assert.equal(p.materials.blade,0);
   assert.equal(p.materials.shield,0);
   assert.equal(late.equip('weapon','watchblade'),false);
   assert.equal(late.equip('shield','watchshield'),false);
   assert.ok(late.equip('weapon','hornblade')&&late.equip('shield','ringguard'));
   assert.deepEqual(restore(road().current.battles[id],g),guard.state);
   assert.deepEqual(town().profile.materials,{blade:0,shield:0,hide:0,horn:0});
  }
  const repeat=rewardCompany(c.profile,'feast','win','warden',0,{blade:1});
  assert.ok(c.writeBattle(null,repeat.profile,true)&&road().equip('weapon','watchblade'));
  assert.deepEqual(road().profile.training.materials,{blade:1,shield:0,hide:0,horn:0});
  assert.deepEqual(restore(road().current.battles[id],g),guard.state);
 });
}
