import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schools,rite,selfRite} from './dist/shrine/callings.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {hurt,counter} from './dist/v2/acts/arts.mjs';
import {perkText,skillText,signatureCost} from './dist/v2/acts/kit.mjs';
import {packOrder,replayOrder} from './dist/v2/acts/progress.mjs';
import {autoOrder} from './dist/v2/autoplay.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';
import * as glassfen from './dist/v2/glassfen/board.mjs';
import {board as varda,ids} from './dist/varda/maps.mjs';
import {rules as capital} from './dist/varda/combat.mjs';

const game=initiative(fen);
const who=(s,id='mara')=>s.units.find(u=>u.id===id);
const kit=(job,active,trait)=>({job,active,trait,learned:[active,trait].filter(Boolean),party:[]});
const skill=(r,s,id)=>r.options(s).find(o=>o.id===id);
const damage=(q,id='mire')=>q.events[0].hits.find(h=>h.id===id)?.damage;
function camp(job,active,trait,at='C6'){
 const s=game.start(kit(job,active,trait));
 who(s,'mire').at=at;
 who(s,'extra').at='C7';who(s,'thorn').at='D6';
 return s;
}
function cast(s,id,to,r=game){
 const before=structuredClone(s),p=r.preview(s,id,to),q=r.apply(s,id,to);
 assert.ok(q.ok,id+' '+q.reason);
 assert.deepEqual(s,before);
 assert.deepEqual(q,p);
 assert.deepEqual(replayOrder(r,s,...packOrder(id,to)),q);
 const action=q.events[0];
 assert.equal(action.order,id);
 return q;
}

test('The nine schools reach every V2 road, giant and both Varda editions with a single signature',()=>{
 const games=campaignIds.map(id=>{
  const b=campaignBoard(id);
  return initiative((b.boss?bossRules:roadRules)(b));
 });
 for(const id of ids)for(const edition of ['1','2'])games.push(capital(varda(id),edition));
 for(const r of [game,...games])for(const j of schools){
  const id=j.skills[0].id,c=rite(id);
  const s=r.start(kit(j.id,id,j.skills[1].id));
  const arts=r.options(s).filter(o=>o.id===id);
  assert.equal(arts.length,1,id);
  const [o]=arts;
  assert.equal(o.label,j.skills[0].name);assert.equal(o.uses,c.uses);
  assert.equal(o.range,c.range);assert.equal(o.cost,signatureCost(id));
  if(s.timeline)assert.equal(o.ap,2);
  assert.equal(who(s).loadout.job,j.id);
  assert.equal(who(s).loadout.trait,j.skills[1].id);
  assert.ok(perkText(j.id));
  for(const k of j.skills)assert.ok(skillText(k.id));
  if(selfRite(id))assert.deepEqual(r.targets(s,id),[who(s).at]);
 }
});

test('A trained secondary spends only its own Focus and uses, with AP, target and replay checks',()=>{
 for(const j of schools){
  const id=j.skills[0].id,c=rite(id),s=camp('warden',id);
  assert.ok(!skill(game,game.start({job:'warden',active:id,party:[]}),id));
  const target=selfRite(id)?undefined:'C6';
  assert.ok(!game.apply(s,id,'A1').ok);
  const q=cast(s,id,target),m=who(q.state);
  assert.equal(m.focus,3-c.cost);assert.equal(m.ap,1);
  assert.equal(m.uses[id],c.uses-1);assert.equal(m.uses.rally,2);
  assert.ok(!game.apply(q.state,id,target).ok);
  m.focus=3;m.ap=3;m.uses[id]=0;
  assert.ok(!game.apply(q.state,id,target).ok);
  m.uses[id]=1;m.focus=c.cost-1;
  assert.ok(!game.apply(q.state,id,target).ok);
  const auto=autoOrder(s,game,glassfen);
  assert.ok(auto&&game.apply(s,auto.id,auto.tile).ok);
 }
});

test('Processional Fire and Whiteout separate terrain, splash, passives and interruption',()=>{
 const s=camp('censer',null,'incense');
 who(s).loadout.weapon='sceptre';
 const q=cast(s,'pyre','C6');
 assert.equal(damage(q),14);assert.equal(damage(q,'extra'),11);
 assert.equal(damage(q,'thorn'),11);
 assert.deepEqual(q.state.fire,{C6:2});
 s.ice={C6:1,C7:1};
 const thaw=cast(s,'pyre','C6');
 assert.deepEqual(thaw.state.fire,{});assert.deepEqual(thaw.state.steam,{C6:2,C7:2});
 assert.ok(thaw.events[0].tiles.includes('D6'));assert.equal(damage(thaw,'thorn'),11);
 const w=camp('scribe',null,'rimebite','E5');
 who(w,'thorn').at='E6';
 // A moved attacker loses its old lane independently of any spell.
 for(const i of w.intents)i.from=who(w,i.actor).at;
 const snow=cast(w,'whiteout','E5');
 assert.equal(damage(snow),14);assert.equal(damage(snow,'thorn'),8);
 assert.equal(snow.state.ice.E5,2);assert.equal(snow.state.ice.E6,2);
 assert.ok(!snow.events.some(e=>e.kind==='interrupt'));
 assert.deepEqual(snow.state.intents,w.intents);
 assert.ok(!game.targets(w,'whiteout').includes('B6'));
});

test('The firing line measures each enemy on the grid and grants the promised healing once',()=>{
 const s=camp('ranger',null,'keeneye','F6');
 assert.equal(damage(cast(s,'reedshot','F6')),12);
 who(s,'mire').hp--;
 assert.equal(damage(cast(s,'reedshot','F6')),16);
 const p=camp('lancer',null,'crescent','E6');
 assert.equal(damage(cast(p,'sunpike','E6')),16);
 assert.equal(damage(cast(p,'sunpike','D6'),'thorn'),14);
 const r=camp('corsair',null,'cutpurse');
 who(r).hp-=9;who(r,'mire').hp=14;
 const coins=cast(r,'ransom','C6');
 assert.equal(damage(coins),12);assert.equal(who(coins.state).hp,who(r).hp+5);
 assert.equal(coins.events[0].hits.filter(h=>h.id==='mara').length,1);
 const m=camp('mender');
 who(m).hp-=16;who(m).poison=2;
 const cured=who(cast(m,'poultice').state);
 assert.deepEqual([cured.hp,cured.poison,cured.light],[cured.max-4,0,3]);
 const b=camp('mason');
 assert.equal(who(cast(b,'masonward').state).light,4);
 who(b).light=5;
 const shield=who(cast(b,'masonward').state);
 assert.ok(shield.ward);assert.equal(shield.light,5);
});

test('Midnight Reel wards an empty square, Pole Star never spills lightning into the party',()=>{
 const safe=game.start(kit('dancer'));
 const ward=cast(safe,'nightreel');
 assert.equal(ward.events[0].hits.length,0);assert.ok(who(ward.state).ward);
 const d=camp('dancer',null,'crescent');
 const dance=cast(d,'nightreel');
 assert.deepEqual(dance.events[0].hits.map(h=>h.damage),[12,12,12]);
 const p=camp('stargazer',null,'axis');
 who(p).ward=true;who(p).loadout.weapon='sceptre';
 p.steam={C6:1,B6:1,C7:1};
 const star=cast(p,'polestar','C6');
 assert.equal(damage(star),20);assert.equal(damage(star,'thorn'),14);
 assert.equal(who(star.state).hp,who(p).hp);
 assert.equal(star.events[0].hits.length,3);
});

test('Armour applies to direct hits before Guard and never to hazards. Guarded counterattacks use the active kit',()=>{
 const hit=(job,trait,ranged,low=false,lit=false,held=false)=>{
  const s=camp(job,null,trait),m=who(s),e={kind:ranged===undefined?'burn':'strike',hits:[]};
  if(low)m.hp=Math.floor(m.max/2);
  m.light=lit?2:0;m.guard=held;
  return hurt(s,e,m,12,{ranged}).damage;
 };
 assert.equal(hit('mason','phalanx',false),7);
 assert.equal(hit('mason','phalanx',false,false,false,true),3);
 assert.equal(hit('mason','snowblind',true),10);
 assert.equal(hit('mender','brine',true,true),7);
 assert.equal(hit('mender','vigilance',true),8);
 assert.equal(hit('mason','highwall',false,false,true),6);
 assert.equal(hit('mason','highwall',undefined,false,true),12);
 assert.equal(hit('dancer','veilstep',false),11);
 const s=camp('dancer',null,'mortar'),events=[];
 who(s).guard=true;
 counter(s,events,who(s),who(s,'mire'));
 assert.equal(events[0].hits[0].damage,11);
 // V5 also permits a counter after a one-square dodge without Guard.
 const sidestep=game.start({...kit('dancer',null,'mortar'),reactions:1}),answer=[];
 assert.equal(sidestep.reactions,1);
 assert.ok(!who(sidestep).guard);
 counter(sidestep,answer,who(sidestep),who(sidestep,'mire'));
 assert.equal(answer[0].hits[0].damage,5);
 assert.equal(damage(cast(camp('corsair','reedshot','skirmish'),'reedshot','C6')),10);
 assert.equal(damage(cast(camp('corsair','reedshot','fervour'),'reedshot','C6')),10);
 assert.equal(damage(cast(camp('dancer','reedshot','pointblank'),'reedshot','C6')),13);
 const hurtMara=camp('corsair','reedshot','coalheart');
 who(hurtMara).hp=8;
 assert.equal(damage(cast(hurtMara,'reedshot','C6')),11);
 const star=camp('stargazer',null,'conjunction');who(star).ward=true;
 assert.equal(damage(cast(star,'polestar','C6')),20);
});

test('Signatures hit exposed machinery and the rider in both editions. Sealed hearts and patients stay safe',()=>{
 for(const id of ['bell','thresh','lastkey'])for(const edition of id==='lastkey'?['1','2']:['2']){
  const b=id==='lastkey'?varda(id):campaignBoard(id);
  const r=id==='lastkey'?capital(b,edition):initiative(bossRules(b));
  for(const j of schools){
   const s=r.start(kit(j.id)),key=j.skills[0].id;
   const target=who(s,id==='lastkey'?'boss':'halo');
   who(s).at=b.cells.find(c=>b.dist(c.id,target.at)===2&&!s.units.some(v=>v.at===c.id)).id;
   const q=cast(s,key,selfRite(key)?undefined:target.at,r);
   if(rite(key).power)assert.ok(damage(q,target.id)>0,key);
   if(id!=='lastkey'){
    assert.ok(!r.targets(s,key).includes(who(s,'heart').at));
    assert.equal(who(q.state,'heart').hp,who(s,'heart').hp);
   }else{
    for(const p of s.units.filter(u=>u.side==='neutral'))assert.equal(who(q.state,p.id).hp,p.hp);
   }
  }
 }
});
