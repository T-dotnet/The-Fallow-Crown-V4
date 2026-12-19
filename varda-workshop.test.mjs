import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile} from './dist/shrine/jobs.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {restoreCompany,rewardCompany,exchange,equip,item,available,workshopGear} from './dist/varda/gear.mjs';
import {craft,recipes,labels} from './dist/varda/workshop.mjs';

const empty={hide:0,horn:0,blade:0,shield:0};
const stash={hide:2,horn:1,blade:1,shield:1};
const bundle={...stash,silver:11};
const revive=p=>restoreCompany(JSON.parse(JSON.stringify(p)),p.varda);
const earn=(p,loot=bundle,result='win',id='feast')=>rewardCompany(p,id,result,p.job,0,loot);

test('Old companies start with an empty stash. Only safe quantities and known patterns survive a load',()=>{
 for(const original of [createProfile(),freshCompany()]){
  const p=restoreCompany(original);
  assert.deepEqual(p.materials,empty);
  assert.deepEqual(p.crafted,[]);
  assert.ok(workshopGear.every(g=>!available(p,g.id)&&g.requirement&&g.description));
  assert.equal(equip(p,'weapon','watchblade'),p);
  assert.equal(equip(p,'shield','fenhide'),p);
  assert.equal(equip(p,'shield','watchshield'),p);
  assert.equal(equip(p,'weapon','hornblade'),p);
  assert.ok(!('materials' in original));
 }
 const bad=restoreCompany({materials:{hide:3,shield:'1',blade:1.5,horn:-1,silver:99},
  crafted:['hornblade','watchblade','hornblade','fake','fenhide',null],weapon:'watchblade',shield:'ringguard'});
 assert.deepEqual(bad.materials,{...empty,hide:3});
 assert.deepEqual(bad.crafted,['hornblade','fenhide']);
 assert.equal(bad.weapon,'sword');
 assert.equal(bad.shield,'sun');
 assert.deepEqual(revive(bad),bad);
 assert.deepEqual(restoreCompany({materials:Object.create(stash),crafted:'ringguard'}).materials,empty);
 assert.deepEqual(restoreCompany({materials:[{blade:1}],crafted:'fenhide'}).crafted,[]);
});

test('A victory banks plunder alongside the purse. A loss or a rejected result banks none',()=>{
 const p=restoreCompany(freshCompany()),initial=structuredClone(p);
 const {profile,rewards}=earn(p);
 assert.deepEqual(profile.materials,stash);
 assert.deepEqual(rewards.loot,bundle);
 assert.equal(profile.silver,p.silver+36+11);
 assert.equal(rewards.silver,47);
 assert.ok(!rewards.items.includes(labels.blade)&&!rewards.items.includes(labels.shield));
 assert.deepEqual(p,initial);
 const repeat=earn(profile,{hide:1,silver:2});
 assert.deepEqual(repeat.profile.materials,{...stash,hide:3});
 assert.equal(repeat.rewards.silver,26);
 assert.deepEqual(repeat.rewards.loot,{...empty,hide:1,silver:2});
 for(const r of [earn(profile,bundle,'loss'),earn(profile,bundle,'draw'),earn(profile,bundle,'win','no-such-mission')]){
  assert.deepEqual(r.profile.materials,stash);
  assert.equal(r.profile.silver,profile.silver);
  assert.equal(r.rewards.silver,0);
  assert.deepEqual(r.rewards.loot,{...empty,silver:0});
 }
 const cap=Number.MAX_SAFE_INTEGER;
 const full=restoreCompany({materials:{blade:cap-1,shield:cap},silver:cap-38});
 const limited=earn(full,{hide:1.5,horn:cap+1,blade:4,shield:2,silver:44,crafted:['fenhide']});
 assert.deepEqual(limited.rewards.loot,{...empty,blade:1,silver:2});
 assert.equal(limited.rewards.silver,38);
 assert.equal(limited.profile.materials.blade,cap);
 assert.deepEqual(limited.profile.crafted,[]);
 assert.deepEqual(earn(p,null).rewards.loot,{...empty,silver:0});
});

test('The smith spends each recipe once, preserves the other slot and restores the finished pieces',()=>{
 assert.deepEqual(recipes.map(r=>[r.id,r.slot,r.name,r.needs,r.cost]),[
  ['fenhide','shield','Houndskin Mantle',{hide:1},12],
  ['ringguard','shield','Gilded Buckler',{hide:1,shield:1},20],
  ['hornblade','weapon','Rainfang',{horn:1,blade:1},24]
 ]);
 let p=restoreCompany({materials:stash,silver:56,weapon:'watchblade',shield:'watchshield',job:'regent'},['cistern']);
 for(const recipe of recipes){
  const before=structuredClone(p);
  const result=craft(p,recipe.id);
  assert.ok(result.ok,result.reason);
  assert.deepEqual(p,before);
  assert.equal(result.next[recipe.slot],recipe.id);
  const other=recipe.slot==='weapon'?'shield':'weapon';
  assert.equal(result.next[other],p[other]);
  assert.equal(result.next.silver,p.silver-recipe.cost);
  assert.equal(item(recipe.id).name,recipe.name);
  assert.equal(available(result.next,recipe.id),true);
  p=result.next;
  assert.deepEqual(revive(p),p);
  assert.equal(craft(p,recipe.id).next,p);
 }
 assert.deepEqual(p.materials,empty);
 assert.equal(p.silver,0);
 assert.equal(p.job,'regent');
 assert.deepEqual(p.crafted,['fenhide','ringguard','hornblade']);
 assert.equal(equip(p,'shield','fenhide').shield,'fenhide');
 assert.equal(equip(p,'shield','hornblade'),p);
});

test('Captured weapons and shields are the same stock while worn, traded around or consumed',()=>{
 const p=restoreCompany({materials:stash,weapon:'watchblade',shield:'watchshield'});
 assert.equal(p.weapon,'watchblade');
 assert.equal(p.shield,'watchshield');
 assert.deepEqual(revive(p),p);
 let after=p;
 for(const action of ['sell','buy']){
  for(const id of ['blade','watchblade','shield','watchshield','hornblade','hide']){
   assert.equal(exchange(after,action,id).next,after);
  }
  after=exchange(after,action,'tonic').next;
  assert.equal(after.weapon,'watchblade');
  assert.deepEqual(after.materials,stash);
 }
 const guard=craft(after,'ringguard').next;
 assert.equal(guard.shield,'ringguard');
 assert.equal(guard.materials.shield,0);
 assert.equal(equip(guard,'shield','watchshield'),guard);
 const sword=craft(guard,'hornblade').next;
 assert.equal(sword.weapon,'hornblade');
 assert.equal(sword.materials.blade,0);
 assert.equal(equip(sword,'weapon','watchblade'),sword);
 const extra=earn(p,{blade:1,shield:1}).profile;
 const pair=craft(craft(extra,'ringguard').next,'hornblade').next;
 const oldKit=equip(equip(pair,'weapon','watchblade'),'shield','watchshield');
 assert.equal(oldKit.weapon,'watchblade');
 assert.equal(oldKit.shield,'watchshield');
 assert.deepEqual(oldKit.materials,{...stash,horn:0,hide:1});
 assert.deepEqual(revive(oldKit),oldKit);
 assert.equal(craft(oldKit,'ringguard').next,oldKit);
});

test('Unknown patterns, insufficient silver and missing parts leave inventory and gear untouched',()=>{
 for(const [p,id] of [[restoreCompany({materials:stash}),'__proto__'],[restoreCompany({materials:stash,silver:23}),'hornblade'],
  [restoreCompany({materials:{hide:1}}),'ringguard'],[restoreCompany({materials:{horn:1}}),'hornblade']]){
  const before=structuredClone(p),quote=craft(p,id);
  assert.equal(quote.ok,false);
  assert.ok(quote.reason);
  assert.equal(quote.next,p);
  assert.deepEqual(p,before);
 }
});

for(const edition of ['1','2'])test('V'+edition+' auto save and manual slots retain unspent materials and a unique fitted pattern',()=>{
 const entries=new Map(),memory={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
 const open=()=>openCampaign('?v='+edition+'&screen=jobs',memory);
 const ctx=open(),who=earn(ctx.profile).profile;
 assert.ok(ctx.writeBattle(null,who));
 assert.ok(ctx.copy('1'));
 const quote=craft(ctx.profile,'hornblade');
 assert.ok(quote.ok&&ctx.save(quote.next));
 assert.deepEqual(open().profile,quote.next);
 assert.ok(ctx.copy('2'));
 assert.ok(ctx.load('1'));
 assert.deepEqual(ctx.profile,who);
 assert.ok(ctx.load('2'));
 assert.deepEqual(ctx.profile,quote.next);
 assert.equal(craft(ctx.profile,'hornblade').next,ctx.profile);
 const other=openCampaign('?v='+(edition==='1'?2:1),memory);
 assert.deepEqual(other.profile.materials,empty);
 assert.deepEqual(other.profile.crafted,[]);
});
