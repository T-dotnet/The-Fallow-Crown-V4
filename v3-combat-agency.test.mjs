import test from 'node:test';
import assert from 'node:assert/strict';
import * as crossing from './dist/v2/glassfen/rules.mjs';
import * as choir from './dist/v2/rules.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {autoOrder} from './dist/v2/autoplay.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules as city} from './dist/varda/combat.mjs';
import {autoOrder as capitalOrder} from './dist/varda/auto.mjs';
import {journal} from './dist/varda/save.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules as lantern} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {restore} from './dist/lantern/book.mjs';

const company={party:['archer','mage'],weatherVersion:1,spiritVersion:1};
const unit=(s,id)=>s.units.find(u=>u.id===id);
const spirit=(element,at,friendly)=>({id:'spirit-'+element,element,at,life:3,friendly});

function forecast(r,s){
 const before=structuredClone(s);
 const forecast=r.spiritForecast(s);
 assert.deepEqual(s,before);
 const strikes=[];
 for(let i=0;i<3&&s.round===1&&!s.result;i++){
  const out=r.apply(s,'end');
  assert.ok(out.ok,out.reason);
  strikes.push(...out.events.filter(e=>e.kind==='spiritStrike'));
  s=out.state;
 }
 assert.deepEqual(forecast.map(x=>[x.target,x.to,x.damage]),strikes.map(e=>[e.target,e.to,e.hits[0].damage]));
 assert.ok(forecast.every(x=>x.life===3&&x.power===3));
 return forecast;
}

for(const [id,r] of [
 ['glassfen',initiative(crossing)],['ford',initiative(roadRules(campaignBoard('ford')))],
 ['bell',initiative(bossRules(campaignBoard('bell')))],['thresh',initiative(bossRules(campaignBoard('thresh')))],
 ['feast',city(board('feast'))],['lastkey',city(board('lastkey'))],
 ['quarry',lantern(survey('quarry'))],['daybreak',lantern(survey('daybreak'))],['choir',choir]
]){
 test(id+' · two spirits retarget in order and preview each defence only once',()=>{
  const s=r.start(company);
  s.weatherVersion=1;
  s.intents=[]; // Isolate the round-end volley from movement and attacks.
  const first=s.units.find(u=>u.side==='enemy'&&!['boss','heart','knight'].includes(u.id));
  first.hp=1;
  s.spirits=[spirit('fire',first.at,true),spirit('ice',first.at,true)];
  const friendly=forecast(r,s);
  assert.deepEqual(friendly.map(x=>x.damage),[1,3]);
  assert.ok(friendly.every(x=>x.friendly));
  assert.notEqual(friendly[0].target,friendly[1].target);
  const mara=unit(s,'mara');
  mara.ward=true;
  s.spirits=[spirit('fire',mara.at,false),spirit('ice',mara.at,false)];
  const neutral=forecast(r,s);
  assert.deepEqual(neutral.map(x=>x.target),['mara','mara']);
  if(id!=='choir')assert.equal(neutral[0].damage,0);
  assert.ok(neutral[1].damage>0);
 });
}

function play(r,s,orders){
 for(const [id,to] of orders){
  const out=r.apply(s,id,to);
  assert.ok(out.ok,id+' · '+out.reason);
  s=out.state;
 }
 return s;
}
function blocked(r,s,id,reason=/No exposed foes/){
 const before=structuredClone(s);
 const option=r.options(s).find(o=>o.id===id);
 assert.equal(option.enabled,false);
 assert.match(option.reason,reason);
 assert.deepEqual(r.targets(s,id),[]);
 const view=r.preview(s,id);
 assert.match(view.reason||view.text,reason);
 const out=r.apply(s,id,unit(s,s.active).at);
 assert.equal(out.ok,false);
 assert.match(out.reason,reason);
 assert.deepEqual(out.state,before);
 assert.deepEqual(s,before);
}

test('Toll · after the patrol falls, keep Harvest even with mission objectives outstanding. Replay an old empty cast',()=>{
 const r=city(board('toll'));
 const formation={...company,cleared:['bell','thresh'],varda:['lastkey']};
 const orders=[
  ['move','D6'],['ember','F5'],['move','E6'],['ember','G5'],['move','E5'],['storm','H5'],
  ['move','D3'],['ember','F6'],['move','C4'],['strike','F4'],['move','D4'],['strike','F4'],
  ['move','F4'],['repair','F5'],['lantern','F4'],['move','E4'],['pin','G6'],['move','E3'],['storm','G6'],
  ['move','J3'],['strike','J2'],['move','I3'],['pin','J2'],['move','H3'],['strike','J2']
 ];
 const s=play(r,r.start(formation),orders);
 assert.equal(s.round,5);
 assert.equal(s.active,'mara');
 assert.equal(s.result,null);
 assert.equal(s.units.filter(u=>u.side==='enemy'&&u.hp).length,0);
 blocked(r,s,'harvest');
 const record={formation,orders:[...orders,['harvest','J3']],tactics:2,contracts:2};
 const save=journal({record,profile:formation},r);
 const restored=save.restore(),mara=unit(restored,'mara');
 assert.equal(save.warning,'');
 assert.deepEqual([restored.round,mara.at,mara.ap,mara.focus,mara.uses.harvest],[5,'J3',1,0,0]);
 assert.ok(!('legacyCall' in restored));
});

const formation={...company,cleared:['firebird','daybreak'],prior:['harvest','veyrahour']};
const open=[['river'],['summon']];
for(const id of ['rimeway','daybreak']){
 test(id+' · no exposed foes after two calls. Old journals preserve spent AP and charges',()=>{
  const r=lantern(survey(id)),s=play(r,r.start(formation),open);
  assert.equal(s.active,'sela');
  assert.ok(id==='daybreak'?r.sealed(s):!r.foes(s).length);
  blocked(r,s,'harvest');
  const orders=[...open,['harvest',unit(s,s.active).at]];
  const prior=restore({formation,orders},r);
  assert.equal(prior.active,'sela');
  assert.equal(unit(prior,'sela').ap,1);
  assert.equal(unit(prior,'sela').focus,unit(s,'sela').focus-3);
  assert.ok(!prior.calls.includes('harvest'));
  assert.ok(!('legacyCall' in prior));
  assert.equal(restore({formation,orders:[...open,['harvest','A99']]},r),null);
  assert.equal(restore({formation,orders:[...orders,['harvest']]},r),null);
  if(id==='daybreak')assert.ok(r.apply(s,'veyrahour').ok);
  else blocked(r,s,'veyrahour',/No enemy orders/);
 });
}

test('Veyra’s Hour waits for an attack. Launch and hazards stay intact and a real dive can be stopped',()=>{
 const quarry=lantern(survey('quarry'));
 const s=play(quarry,quarry.start(formation),[['river']]);
 blocked(quarry,s,'veyrahour',/No enemy orders/);
 blocked(quarry,{...s,intents:[{actor:'field',kind:'surge'}]},'veyrahour',/No enemy orders/);
 const prior=restore({formation,orders:[['river'],['veyrahour']]},quarry);
 assert.ok(prior&&!prior.calls.includes('veyrahour'));
 const r=lantern(survey('firebird'));
 const perch=play(r,r.start(formation),open);
 assert.deepEqual(perch.intents.map(i=>i.kind),['launch']);
 blocked(r,perch,'veyrahour',/No enemy orders/);
 const air=play(r,perch,[['end'],['end'],['end']]);
 assert.ok(air.airborne);
 blocked(r,air,'harvest');
 const safe=play(r,air,[['veyrahour']]);
 assert.equal(safe.intents.find(i=>i.kind==='dive').power,0);
});

test('An empty field preserves the Phoenix unless an ally can be brought back. V2 plays its original calls',()=>{
 const r=lantern(survey('daybreak'));
 const s=r.start(formation);
 for(const limb of ['left','right'])unit(s,limb).hp=0;
 for(const order of ['summon','river','harvest'])blocked(r,s,order);
 const old={...s,weatherVersion:0};
 for(const order of ['summon','river','harvest'])assert.ok(r.apply(old,order).ok);
 unit(s,'ivo').hp=0;
 const after=play(r,s,[['summon']]);
 assert.ok(unit(after,'ivo').hp>0);
});

test('Auto uses a legal initiative slot and leaves the same state as a manual preview with mixed spirits',()=>{
 for(const [b,rules,choose] of [
  [campaignBoard('ford'),b=>initiative(roadRules(b)),autoOrder],
  [campaignBoard('thresh'),b=>initiative(bossRules(b)),autoOrder],
  [board('toll'),city,capitalOrder],
  [survey('firebird'),lantern,nextOrder],
  [survey('daybreak',true),lantern,nextOrder]
 ]){
  const r=rules(b);
  let s=r.start({...formation,cleared:[...formation.cleared,'bell','thresh']});
  const foe=s.units.find(u=>u.side==='enemy'&&!['boss','heart'].includes(u.id));
  s.spirits=[spirit('fire',foe.at,true),spirit('ice',unit(s,'mara').at,false)];
  for(let n=0;n<12&&s.round===1&&!s.result;n++){
   const before=structuredClone(s),choice=choose(s,r,b);
   const id=choice.id??choice.order,to=choice.tile??choice.to;
   assert.equal(s.active,s.timeline[0]);
   assert.equal(new Set(s.timeline).size,s.timeline.length);
   assert.ok(unit(s,s.active).hp>0&&unit(s,s.active).side==='hero');
   assert.ok(r.options(s).some(o=>o.id===id&&o.enabled));
   if(to!=null)assert.ok(r.targets(s,id).includes(to));
   const view=r.preview(s,id,to),out=r.apply(s,id,to);
   assert.ok(out.ok,out.reason);
   assert.deepEqual(s,before);
   if(view.state)assert.deepEqual(view.state,out.state);
   s=out.state;
  }
  assert.equal(s.round,2,b.id);
 }
});
