import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {rewardSeats,rewardSlots,sets,heroicCalls,heroicSet,heroicCall,rewards,rewardNote,
 normalizeRewards,equipReward,fitRewards} from './dist/v3/heroic/rewards.mjs';
import {tablet} from './dist/v3/summons/icons.mjs';
import {rewardPlate} from './dist/v3/heroic/rewards-plates.mjs';
import {lord} from './dist/v3/heroic/legend.mjs';
import {spiritOdds} from './dist/v3/affinity.mjs';
import {spiritForecast,releaseSpirits} from './dist/v3/spirits.mjs';
import {callFor,echoes,battleCalls} from './dist/lantern/honours.mjs';
import {damage,attackElement} from './dist/lantern/gems-core.mjs';
import {mountTreasury,treasury} from './dist/lantern/reliquary.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {companion} from './dist/lantern/companions.mjs';

const ids=['quarry','rimeway','stormlift','daybreak'],orders=['kamen','iney','volnya','hunger'];
const known=['river',...orders];
const complete={cleared:ids,gear:{}};
const all=id=>({weapon:id,armour:id,gem:id});
const kit={cleared:ids,gear:{mara:all('quarry'),ivo:all('rimeway'),sela:all('stormlift')}};
const equipment=heroic=>({cleared:ids,heroic});
const hero=(s,id='mara')=>unit(s,id);
const game=rules(survey('quarry'));

test('A Heroic win grants exactly one four-piece set, with distinct illustrations and the right guardian',()=>{
 assert.deepEqual(sets.map(v=>v.id),ids);
 assert.deepEqual(heroicCalls.map(v=>v.order),orders);
 const names=new Set(),art=new Set();
 for(const {id,element,order,label,effect} of heroicCalls){
  assert.equal(lord(id).name,label);
  assert.equal(lord(id).element,element);
  assert.equal(heroicCall(order),callFor(order));
  const loot=rewards(id);
  assert.deepEqual(Object.keys(loot),[...rewardSlots,'summon']);
  assert.equal(loot.summon,label);
  assert.equal(rewardNote(id,'summon'),effect);
  for(const [slot,piece] of Object.entries(loot)){
   assert.equal(names.has(piece),false);
   names.add(piece);
   const svg=slot==='summon'?tablet(order):rewardPlate(id,slot);
   assert.match(svg,/^<svg .*aria-hidden="true"/);
   assert.doesNotMatch(svg,/undefined|NaN|url\(|<use |<image |id="/);
   assert.equal(art.has(svg),false);
   art.add(svg);
  }
 }
 assert.equal(art.size,16);
 assert.equal(heroicCall('not-a-call'),undefined);
 assert.equal(rewards('firebird'),undefined);
 assert.equal(heroicCall('river'),undefined);
 assert.equal(heroicCall('quarry'),undefined);
 assert.equal(heroicSet('__proto__'),undefined);
 assert.equal(orders.some(id=>echoes.some(e=>e.order===id)),false);
});

test('Normalize unknown or repeated prizes and reject unearned, inherited or malformed slots',()=>{
 for(const value of [null,undefined,4,'quarry',{},[],{cleared:'quarry'},Object.create(complete)]){
  assert.deepEqual(normalizeRewards(value),{cleared:[],gear:{}});
 }
 const raw={cleared:['stormlift','quarry','rampart','quarry','unknown'],
  gear:{mara:{armour:'stormlift',weapon:'quarry',gem:'rimeway',unknown:'quarry'},
   ivo:{armour:'stormlift',weapon:'quarry',gem:'quarry'},sela:{weapon:'stormlift'},guest:all('stormlift')}};
 const expected={cleared:['quarry','stormlift'],gear:{
  mara:{armour:'stormlift',weapon:'quarry'},ivo:{gem:'quarry'},sela:{weapon:'stormlift'}}};
 assert.deepEqual(normalizeRewards(raw),expected);
 assert.deepEqual(normalizeRewards(expected),expected);
 assert.deepEqual(normalizeRewards({cleared:ids,gear:Object.create(kit.gear)}),complete);
 assert.deepEqual(normalizeRewards({cleared:ids,gear:{mara:Object.create(all('quarry'))}}),complete);
 for(const args of [['ivy','weapon','quarry'],['ivo','armour','rimeway'],['mara','__proto__','stormlift'],
  ['constructor','weapon','quarry'],['mara','gem','stone']])assert.deepEqual(equipReward(raw,...args),expected);
});

test('Moving, replacing and removing a piece is atomic and never touches the other slots',()=>{
 for(const id of ids)for(const slot of rewardSlots){
  let worn=complete;
  for(const seat of rewardSeats){
   const before=structuredClone(worn);
   const next=equipReward(worn,seat,slot,id);
   assert.deepEqual(worn,before);
   assert.deepEqual(next,{cleared:ids,gear:{[seat]:{[slot]:id}}});
   assert.deepEqual(equipReward(next,seat,slot,id),next);
   assert.deepEqual(equipReward(next,seat,slot,null),complete);
   worn=next;
  }
 }
 const moved=equipReward(kit,'sela','gem','quarry');
 assert.equal(moved.gear.sela.gem,'quarry');
 assert.deepEqual(moved.gear.mara,{armour:'quarry',weapon:'quarry'});
 assert.deepEqual(moved.gear.ivo,all('rimeway'));
 assert.equal(kit.gear.mara.gem,'quarry');
 assert.equal(equipReward(moved,'mara','gem','stormlift').gear.mara.gem,'stormlift');
});

test('Ordinary victories never unlock a Heroic order. Every place keeps its own kit across new formations',()=>{
 const ordinary=game.start({cleared:ids,prior:orders});
 assert.deepEqual(ordinary.calls,['river']);
 assert.equal(ordinary.units.some(u=>u.heroic),false);
 const forged=game.start(equipment({cleared:['quarry'],gear:kit.gear}));
 assert.deepEqual(forged.calls,['river','kamen']);
 assert.ok(!hero(forged,'ivo').heroic&&!hero(forged,'sela').heroic);
 assert.deepEqual(game.start(equipment({cleared:[...ids,...ids]})).calls,known);
 for(const pair of [[],['archer','mage'],['guard','marshal'],['healer','torch'],['smith','scout']]){
  const profile={...equipment(kit),fielded:pair,relics:{mara:'firebird'},cleared:[...ids,'firebird']};
  const base=game.start({...profile,heroic:undefined}),s=game.start(profile);
  assert.deepEqual(s.calls,['summon',...known]);
  assert.deepEqual(battleCalls(s).map(c=>c.order),s.calls);
  const troop=s.units.filter(u=>u.side==='hero');
  assert.equal(troop.length,pair.length+1);
  for(const [i,u] of troop.entries()){
   const from=hero(base,u.id),item=sets[i];
   assert.deepEqual(u.heroic,all(item.id));
   const carried=['archer','healer','torch'].includes(u.recruit);
   assert.equal(u.technique,u.id==='mara'||carried?from.technique:item.technique);
   assert.equal(u.power,from.power+item.power);
   assert.equal(u.range,from.range+(item.range||0));
   assert.equal(u.move,from.move+(item.move||0));
   assert.equal(u.hp,from.hp+6);
   assert.equal(u.max,from.max+6);
   assert.equal(attackElement('basic',u),item.element);
   assert.equal(u.relic,from.relic);
  }
  assert.equal(s.units.filter(u=>u.heroic).length,troop.length);
  assert.ok(s.units.filter(u=>u.side==='enemy').every(u=>!u.heroic));
  const once=structuredClone(s);
  fitRewards(s,kit);
  assert.deepEqual(s,once);
 }
});

test('Heroic damage honors the normal socket first, then its multiplier and resistance, then the new flat modifiers',()=>{
 const u=hero(game.start(equipment(kit)));
 assert.equal(damage(8,'basic',u,{}),12);
 assert.equal(damage(8,'basic',u,u),8);
 assert.equal(damage(8,'earth',u,{affinity:'earth'}),8);
 assert.equal(damage(8,'storm',u,{affinity:'earth'}),14);
 assert.equal(damage(8,'physical',u,u),8);
 assert.equal(damage(3,'earth',{},u),0);
 const worn=hero(game.start({...equipment(kit),gems:{mara:{weapon:'ice1',armor:'earth1'}}}));
 assert.equal(attackElement('basic',worn),'ice');
 assert.equal(damage(8,'basic',worn,{}),14);
 assert.equal(damage(16,'earth',{},worn),4);
 assert.equal(damage(16,'ice',{},worn),16);
 for(const item of sets){
  const u={side:'hero',heroic:{weapon:item.id}};
  const school=item.element==='earth'?'fire':item.element;
  const odds=spiritOdds({spiritVersion:1},school,u,'frost');
  assert.ok(odds.chance>10&&odds.friendly>0);
  assert.deepEqual(odds.source.map(x=>x.key),['relic']);
 }
});

test('A Heroic strike consumes one real order, preserves the preview, and replays on the same board',()=>{
 for(const [i,item] of sets.entries()){
  const profile=equipment({cleared:[item.id],gear:{mara:all(item.id)}});
  const s=game.start(profile),m=hero(s),target=hero(s,'thorn');
  m.at='C7';target.hp=target.max=100;
  const preview=game.preview(s,'strike',target.at),result=game.apply(s,'strike',target.at);
  const hit=result.events[0].hits[0];
  assert.ok(result.ok);
  assert.equal(hit.element,item.element);
  assert.equal(hit.damage,preview.damage,orders[i]);
  assert.equal(hit.hp,100-hit.damage);
  assert.equal(hit.damage,damage(m.power,'basic',m,target));
  assert.deepEqual(game.apply(structuredClone(s),'strike',target.at).events[0],result.events[0]);
 }
});

test('All Heroic spells spend 3 AP and 2 Focus once. Exact previews respect elemental scaling and living allies',()=>{
 for(const seat of rewardSeats)for(const set of sets){
  const profile={...equipment(kit),turnOrder:'party'};
  const s=game.apply(game.start(profile),'select',seat).state;
  for(const u of s.units){
   if(u.side==='hero'){u.hp-=13;u.focus=u.id===seat?2:1}
   else u.hp=u.max=100;
  }
  const actor=hero(s,seat),snapshot=structuredClone(s);
  const option=game.options(s).find(o=>o.id===set.order);
  assert.equal(option.enabled,true);
  assert.equal(option.focus,2);assert.equal(option.cost,3);
  assert.deepEqual(game.targets(s,set.order),[actor.at]);
  const forecast=game.preview(s,set.order,actor.at);
  assert.deepEqual(s,snapshot);
  const out=game.apply(s,set.order,actor.at);
  assert.ok(out.ok);
  const event=out.events[0];
  assert.equal(event.kind,'summon');
  assert.deepEqual(forecast.hits,event.hits);
  assert.deepEqual(forecast.tiles,event.tiles);
  const frame=event.frame;
  assert.equal(hero(frame,seat).ap,set.order==='hunger'?1:0);
  assert.deepEqual(frame.calls,known.filter(key=>key!==set.order));
  assert.ok(!game.options(out.state).find(o=>o.id===set.order));
  assert.ok(!game.apply(out.state,set.order).ok);
  for(const foe of s.units.filter(u=>u.side==='enemy')){
   const base={kamen:12,iney:10,volnya:15,hunger:18}[set.order];
   const expected=damage(base,set.element,actor,foe);
   assert.equal(100-hero(frame,foe.id).hp,expected);
   assert.ok(forecast.text.includes(foe.at+' −'+expected+' HP'));
  }
  for(const h of s.units.filter(u=>u.side==='hero')){
   const end=hero(frame,h.id);
   assert.equal(!!end.ward,set.order==='kamen');
   assert.equal(end.hp,h.hp+(set.order==='iney'?10:set.order==='hunger'&&h.id==='mara'?13:0));
   assert.equal(end.focus,h.focus-(h===actor?2:0)+(set.order==='volnya'?2:0));
  }
  assert.deepEqual(s,snapshot);
  const empty=structuredClone(s);
  hero(empty,seat).focus=1;
  assert.equal(game.apply(empty,set.order,actor.at).ok,false);
  assert.equal(hero(empty,seat).ap,3);
  assert.deepEqual(empty.calls,known);
 }
});

test('Heroic spells cannot bypass closed lords, reach an airborne bird or break the standard dam',()=>{
 for(const id of ids){
  const fight=rules(survey(id,true)),s=fight.start(equipment(kit));
  for(const order of orders){
   const {events}=fight.apply(s,order,hero(s).at);
   const e=events[0];
   assert.equal(hero(e.frame,'boss').hp,hero(s,'boss').hp);
   assert.equal(e.hits.some(h=>h.id==='boss'&&h.damage),false);
   assert.ok(e.hits.some(h=>h.id==='left'||h.id==='right'));
  }
 }
 for(const id of ['firebird','daybreak']){
  const fight=rules(survey(id)),s=fight.start(equipment(kit));
  if(id==='firebird')s.airborne=true;
  for(const order of orders){
   const out=fight.apply(s,order,hero(s).at);
   assert.ok(out.ok);
   const e=out.events[0];
   assert.equal(hero(e.frame,'boss').hp,hero(s,'boss').hp);
   if(s.airborne)assert.equal(e.hits.some(h=>['left','right','boss'].includes(h.id)),false);
  }
 }
});

const wolfKit={cleared:['daybreak'],gear:{mara:all('daybreak')}};
const wolfProfile={cleared:['daybreak'],heroic:wolfKit,weatherVersion:1,spiritVersion:1};

test('The fire set stacks with a Censer Keeper and leaves ordinary socket, armour and spirit rules intact',()=>{
 for(const job of ['warden','censer']){
  const profile={...wolfProfile,training:{job}};
  const s=game.start(profile),m=hero(s),base=hero(game.start({...profile,heroic:undefined}));
  assert.equal(m.power,base.power+(job==='censer'?5:4));
  assert.equal(m.hp,base.hp+8);assert.equal(m.max,base.max+8);
  assert.equal(attackElement('basic',m),'fire');
  assert.equal(damage(8,'basic',m),13);
  assert.equal(damage(8,'ice',m),10);
  assert.equal(damage(8,'physical',m),8);
  assert.equal(damage(9,'fire',{},m),5);
  assert.equal(damage(9,'storm',{},m),9);
  const odds=spiritOdds(s,'fire',m,'ember');
  assert.deepEqual([odds.chance,odds.friendly],job==='censer'?[30,55]:[20,25]);
  assert.deepEqual(spiritOdds(s,'ice',m,'frost'),{chance:10,friendly:0,source:[]});
  assert.deepEqual(spiritOdds({},'fire',m,'ember'),{chance:10,friendly:0,source:[]});
  const garnet=hero(game.start({...profile,gems:{mara:{weapon:'fire1',armor:'fire1'}}}));
  assert.equal(damage(8,'basic',garnet),17);
  assert.equal(garnet.armor,null);
  const other=hero(game.start({...profile,gems:{mara:{weapon:'ice1',armor:'fire1'}}}));
  assert.equal(attackElement('basic',other),'ice');
  assert.equal(damage(8,'basic',other),14);
  assert.equal(damage(12,'fire',{},other),2);
 }
});

test('Hunger remains usable in rain and storm and drains only real wounds, with no resurrection',()=>{
 for(const sky of ['rain','storm'])for(const limit of [7,24,0]){
  const s=game.start({...wolfProfile,turnOrder:'party'});
  const m=hero(s),ivo=hero(s,'ivo'),sela=hero(s,'sela');
  s.sky=sky;
  for(const u of s.units.filter(u=>u.side==='enemy'))u.hp=limit===7?(u.id==='thorn'?7:0):u.max;
  if(limit){
   sela.hp=0;ivo.hp=1;m.hp-=9;
  }
  const copy=structuredClone(s),preview=game.preview(s,'hunger',m.at);
  assert.ok(game.options(s).find(x=>x.id==='hunger').enabled);
  assert.deepEqual(s,copy);
  const out=game.apply(s,'hunger',m.at);
  assert.ok(out.ok);
  const e=out.events[0];
  assert.deepEqual(preview.hits,e.hits);
  assert.equal(e.ap,1);
  assert.equal(hero(e.frame).ap,m.ap-2);
  assert.equal(hero(e.frame).focus,m.focus-2);
  assert.equal(hero(e.frame,'ivo').hp,ivo.hp+limit);
  assert.equal(hero(e.frame,'sela').hp,sela.hp);
  assert.equal(hero(e.frame).hp,m.hp);
  assert.deepEqual(e.hits.filter(h=>h.damage<0).map(h=>[h.id,h.damage]),limit?[['ivo',-limit]]:[]);
  assert.ok(e.hits.some(h=>h.element==='fire'&&h.damage>0));
  assert.match(preview.text,/\+1 AP/);
  if(limit)assert.ok(preview.text.includes('Ivo +'+limit+' HP'));
  assert.deepEqual(e.frame.calls,['river']);
  assert.deepEqual(game.apply(copy,'hunger',m.at),out);
 }
});

test('No exposed targets means no discarded Hunger call. Standard keystones and the Heroic seal gate spirits independently',()=>{
 for(const heroic of [false,true]){
  const b=survey('daybreak',heroic),fight=rules(b),s=fight.start(wolfProfile),body=hero(s,'boss');
  const mote={id:'ember',element:'fire',at:body.at,life:3};
  s.spirits=[mote];
  const forecast=()=>spiritForecast(s,b).map(h=>h.target);
  assert.notDeepEqual(forecast(),['boss']);
  for(const part of ['left','right'])hero(s,part).ward=true;
  assert.equal(fight.options(s).find(o=>o.id==='hunger').enabled,false);
  for(const part of ['left','right'])hero(s,part).hp=0;
  assert.deepEqual(fight.targets(s,'hunger'),[]);
  const before=structuredClone(s);
  assert.equal(fight.apply(s,'hunger',hero(s).at).ok,false);
  assert.deepEqual(s,before);
  // Neither opening the other kind of objective nor the disappearance
  // of the paws can accidentally expose this core to a neutral hit.
  if(heroic)s.bells=[...b.controls];else s.phase=1;
  assert.ok(!forecast().includes('boss'));
  mote.friendly=true;
  assert.deepEqual(forecast(),[]);
  const events=[];
  releaseSpirits(s,b,events,()=>assert.fail('hit a sealed target'));
  assert.deepEqual(events,[]);
  assert.equal(s.spirits[0].life,2);
  if(heroic){s.bells=[];s.phase=1}
  else{s.phase=0;s.bells=[...b.controls]}
  assert.deepEqual(forecast(),['boss']);
  const out=fight.apply(s,'hunger',hero(s).at);
  assert.ok(out.ok);
  assert.ok(out.events[0].hits.some(h=>h.id==='boss'&&h.damage>0));
  releaseSpirits(s,b,events,(u,power)=>({id:u.id,damage:power}));
  assert.equal(events[0].target,'boss');
  assert.equal(events[0].hits[0].damage,3);
 }
});

function visit(t,url){
 const page=new URL(url,'https://crown.invalid');
 const values={document:{documentElement:{dataset:{edition:'v3',campaign:'true',encounter:'lantern'}}},
  location:page,history:{state:{v:'test'},replaceState(state,title,target){page.href=target.href}}};
 for(const [key,value] of Object.entries(values)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 }
 return page;
}

function treasuryRoom(profile,{save=()=>true,id='quarry',suspended=false}={}){
 const changes=[],routes=[],handlers={};
 const status={scrollIntoView(){this.shown=true}};
 const panel={querySelector:q=>({focus:()=>{panel.focused=q}})};
 const screen={scrollTop:85,contains:()=>true,querySelector:q=>q==='.rq-panel'?panel:status,remove(){screen.closed=true},
  addEventListener:(key,handler)=>handlers[key]=handler,removeEventListener:key=>delete handlers[key]};
 const root={querySelector:()=>screen,ownerDocument:screen};
 const close=mountTreasury(root,{profile,id,suspended,edition:2,returnTo:'village',go:key=>routes.push(key),
  save:next=>{if(!save(next))return false;changes.push(next);return true}});
 const click=(rq,key)=>handlers.click({target:{closest:()=>({dataset:{rq,key}})}});
 return {root,screen,panel,status,click,changes,routes,handlers,close};
}

test('The V3 Reliquary distinguishes standard and Heroic rewards and returns directly to a particular set',t=>{
 const page=visit(t,'/v3/lantern/?screen=relics&battle=seedvault&panel=heroic&reward=rimeway');
 const profile={cleared:ids,fielded:['guard','healer'],heroic:{cleared:['quarry']}};
 const shelf=treasury(profile);
 assert.equal(shelf.length,echoes.length+4);
 assert.deepEqual(shelf.filter(x=>x.id==='daybreak').map(x=>[x.order,x.earned]),[['river',true],['hunger',false]]);
 assert.deepEqual(shelf.filter(x=>x.heroic&&x.earned).map(x=>x.id),['quarry']);
 const {panel,click,changes,screen,handlers,routes,close}=treasuryRoom(profile,{id:'seedvault'});
 assert.match(panel.innerHTML,/data-set="rimeway"/);
 assert.match(panel.innerHTML,/Win this Heroic battle/);
 assert.match(panel.innerHTML,/from=seedvault&amp;panel=heroic&amp;reward=rimeway#iney/);
 assert.doesNotMatch(panel.innerHTML,/data-rq="wear"|undefined|NaN|\[object|#sg-/);
 click('wear','weapon');
 assert.equal(changes.length,0);
 click('hunt','quarry');
 assert.equal(page.hash,'#heroic-quarry');
 for(const name of Object.values(rewards('quarry')))assert.ok(panel.innerHTML.includes(name));
 assert.match(panel.innerHTML,/Tovin/);
 assert.match(panel.innerHTML,/Ana/);
 assert.match(panel.innerHTML,/All spirits · \+4% summon, \+15% friendly/);
 assert.equal((panel.innerHTML.match(/data-rq="wear"/g)||[]).length,3);
 assert.equal(screen.scrollTop,85);
 click('summons');
 assert.equal(page.hash,'#summons');
 assert.equal(screen.scrollTop,0);
 for(const {order,label} of heroicCalls){
  assert.ok(panel.innerHTML.includes('from=seedvault#'+order));
  assert.ok(panel.innerHTML.includes(label));
 }
 assert.equal(changes.length,0);
 click('heroic');
 assert.equal(page.hash,'#heroic-quarry');
 handlers.keydown({key:'Escape',preventDefault(){}});
 assert.deepEqual(routes,['back']);
 close();
 assert.deepEqual(handlers,{});
 assert.ok(screen.closed);
});

test('Heroic fittings survive a real save callback, use the place, and stay unchanged after a rejection',t=>{
 const page=visit(t,'/v3/lantern/?screen=relics&battle=quarry&panel=party#heroic-stormlift');
 let ok=false;
 const profile={...equipment(kit),relics:{mara:'firebird'},gems:{mara:{weapon:'fire1'}},fielded:['guard']};
 const before=structuredClone(profile);
 const {root,panel,status,changes,click}=treasuryRoom(profile,{save:()=>ok,suspended:true});
 assert.match(root.innerHTML,/Changes apply next battle/);
 click('wearer','sela');
 assert.match(panel.innerHTML,/village inn/);
 assert.match(panel.innerHTML,/Remove from Place 2/);
 click('hunt','quarry');
 assert.ok(page.href.includes('panel=party#heroic-quarry'));
 assert.match(panel.innerHTML,/Worn by Mara/);
 assert.match(panel.innerHTML,/Replaces Skycoil Sabre/);
 click('wear','weapon');
 assert.equal(changes.length,0);
 assert.match(status.textContent,/Could not save/);
 assert.ok(status.shown);
 ok=true;
 click('wear','weapon');
 assert.equal(changes.length,1);
 assert.equal(changes.at(-1).heroic.gear.mara.weapon,undefined);
 assert.equal(changes.at(-1).heroic.gear.sela.weapon,'quarry');
 assert.equal(changes.at(-1).heroic.gear.sela.armour,'stormlift');
 assert.deepEqual(changes.at(-1).gems,profile.gems);
 assert.deepEqual(changes.at(-1).relics,profile.relics);
 assert.ok(panel.focused.includes('data-key="weapon"'));
 assert.match(status.textContent,/Cairn King’s Maul assigned to Place 2/);
 click('wear','weapon');
 assert.equal(changes.at(-1).heroic.gear.sela.weapon,undefined);
 assert.match(status.textContent,/removed from Place 2/);
 assert.deepEqual(profile,before);
 click('relics');
 assert.equal(page.hash,'');
 assert.equal(page.searchParams.get('panel'),'party');
});

test('V2 and V1 retain their original screens, while V3 keeps the formation used to start a saved battle',async t=>{
 const profile=equipment(kit),{formation,restore}=await import('./dist/lantern/book.mjs');
 assert.equal(treasury(profile).length,8);
 assert.doesNotMatch(treasuryRoom(profile).panel.innerHTML,/data-rq="heroic"/);
 assert.equal(formation(profile,'quarry',2).heroic,undefined);
 visit(t,'/v3/lantern/?v=3&battle=quarry&screen=battle');
 assert.equal(formation(profile,'quarry',1).heroic,undefined);
 const start=formation(profile,'quarry',2);
 assert.deepEqual(start.heroic,kit);
 const s=game.start(start);
 const result=game.apply(s,'iney',hero(s).at);
 assert.ok(result.ok);
 const saved=JSON.parse(JSON.stringify({formation:start,orders:[['iney',hero(s).at]]}));
 assert.deepEqual(restore(saved,game),result.state);
 const later=formation({...profile,heroic:equipReward(kit,'mara','gem','stormlift')},'quarry',2);
 assert.notDeepEqual(later.heroic,saved.formation.heroic);
 assert.deepEqual(restore(saved,game),result.state);
});

test('A single Crown Dam victory unlocks one reusable fire set across every late board, including contracts and earlier Heroics',async t=>{
 visit(t,'/v3/lantern/?screen=battle&v=3&battle=quarry');
 const {formation,award,restore}=await import('./dist/lantern/book.mjs');
 const {chapters,contracts}=await import('./dist/lantern/story.mjs');
 const normal=[...chapters,...contracts].map(x=>x.id);
 const win={id:'daybreak',heroic:true,result:'win'};
 const incomplete={cleared:['quarry']};
 assert.equal(award(incomplete,win),incomplete);
 const victory=award({cleared:normal},win);
 assert.deepEqual(victory.heroic,{cleared:['daybreak'],gear:{}});
 assert.deepEqual(award(victory,win),victory);
 const profile={...victory,heroic:wolfKit};
 assert.deepEqual(award(profile,win),profile);
 assert.equal(formation(profile,'quarry',1).heroic,undefined);
 for(const [keys,heroic] of [[normal,false],[ids,true]]){
  for(const id of keys){
   const setup=formation(profile,id,2),fight=rules(survey(id,heroic)),s=fight.start(setup);
   assert.equal(s.id,id);
   assert.equal(!!s.heroic,heroic);
   assert.deepEqual(hero(s).heroic,all('daybreak'));
   assert.deepEqual(s.calls.filter(x=>['hunger','river'].includes(x)),['river','hunger']);
   const q=hero(s).at,out=fight.apply(s,'hunger',q);
   assert.ok(out.ok,id);
   assert.ok(!out.state.result,id);
   assert.ok(!out.state.calls.includes('hunger'));
   assert.ok(out.state.calls.includes('river'));
   const file=JSON.parse(JSON.stringify({formation:setup,orders:[['hunger',q]]}));
   assert.deepEqual(restore(file,fight),out.state);
   assert.ok(fight.start(formation(profile,id,2)).calls.includes('hunger'));
  }
 }
});

test('The Wolfskin, Scythe and Ember Grain can all be fitted alongside the Crown of Dawn without moving its relic',t=>{
 visit(t,'/v3/lantern/?screen=relics&battle=daybreak&panel=heroic&reward=daybreak');
 const profile={cleared:['daybreak'],heroic:{cleared:['daybreak']},relics:{mara:'daybreak'}};
 const {panel,click,changes,close}=treasuryRoom(profile,{id:'daybreak'});
 const markup=panel.innerHTML;
 assert.match(markup,/data-set="daybreak"/);
 assert.match(markup,/panel=heroic&amp;reward=daybreak#hunger/);
 assert.match(markup,/Fire spirits · \+10% summon, \+25% friendly/);
 assert.match(markup,/\+5 for a Censer Keeper/);
 assert.match(markup,/\+8 maximum HP/);
 assert.match(markup,/\+5 for fire/);
 for(const name of Object.values(rewards('daybreak')))assert.ok(markup.includes(name));
 for(const slot of rewardSlots)click('wear',slot);
 assert.equal(changes.length,3);
 assert.deepEqual(changes.at(-1).heroic,wolfKit);
 assert.equal(changes.at(-1).relics.mara,'daybreak');
 const s=game.start(changes.at(-1));
 assert.equal(hero(s).maxAP,4);
 assert.equal(hero(s).relic,'daybreak');
 assert.deepEqual(hero(s).heroic,all('daybreak'));
 assert.deepEqual(s.calls,['river','hunger']);
 click('relics');
 assert.match(panel.innerHTML,/Crown of Dawn/);
 click('summons');
 assert.match(panel.innerHTML,/The Open River/);
 assert.match(panel.innerHTML,/The Gilded Hunger/);
 close();
});

test('All nine rigs carry the prizes on moving joints, and the bow and lamp keep their working shapes',async t=>{
 visit(t,'/v3/lantern/?v=3&battle=quarry&screen=battle');
 const {createCast}=await import('./dist/lantern/cast.mjs');
 const {dressRewards}=await import('./dist/v3/heroic/rewards-rig.mjs');
 const {direct}=await import('./dist/v2/glassfen/foes-craft.mjs');
 // Keep the selected survey. Omit only the texture fetch on the CPU-only rig.
 delete globalThis.document;
 const seen=new Set(),view={yaw:-.39,pitch:.6,span:14};
 const pairings=[['archer','mage'],['guard','marshal'],['healer','torch'],['smith','scout']];
 for(const [i,pair] of pairings.entries()){
  const uniforms={sea:{value:.032},clockTime:{value:0},wake:{value:new Vector2()},hit:{value:0},
   energy:{value:new Vector3()},spell:{value:new Vector3()},detailTier:{value:1}};
  const art={u:uniforms,actors:new Group(),solids:new Group(),hidden:new Group(),paint:new ShaderMaterial({uniforms})};
  const gear=Object.fromEntries(rewardSeats.map((s,j)=>[s,all(ids[(i+j)%sets.length])]));
  const state=game.start({...equipment({cleared:ids,gear}),fielded:pair,training:{job:'warden'}});
  const cast=await createCast(art,game.board,state);
  const troop=state.units.filter(v=>v.side==='hero');
  for(const [j,u] of troop.entries()){
   const rig=cast.heroes[u.id],item=sets[(i+j)%sets.length];
   assert.ok(rig);
   if(j)assert.equal(u.id,companion(pair[j-1]).id);
   seen.add(u.id);
   assert.equal(rig.sword.userData.heroic,item.weapon);
   if(rig.id==='archer')assert.ok(rig.sword.children.length>=2);
   else if(rig.id==='healer')assert.equal(rig.sword.userData.tipY,.282);
   else assert.equal(rig.sword.name,item.weapon);
   assert.equal(direct(rig.torso).userData.heroic,item.gem);
   for(const arm of rig.arms)assert.equal(direct(arm.shoulder).userData.heroic,item.armour);
   const pieces=[rig.sword,direct(rig.torso),...rig.arms.map(a=>direct(a.shoulder))];
   const vertices=pieces.map(p=>p.geometry.attributes.position.count);
   dressRewards(art,cast.heroes,state);
   assert.deepEqual(pieces.map(p=>p.geometry.attributes.position.count),vertices);
   for(const mesh of pieces){
    const attrs=mesh.geometry.attributes;
    for(const a of Object.values(attrs)){
     assert.equal(a.count,attrs.position.count);
     assert.ok(a.array.every(Number.isFinite));
    }
   }
   const s=structuredClone(state);s.active=u.id;hero(s,u.id).at='C7';
   const event=game.apply(s,'strike','C6').events[0];
   assert.ok(event);
   const pose=p=>{
    cast.update(s,event,p,2.1,false,view);rig.root.updateMatrixWorld(true);
    return pieces.flatMap(mesh=>mesh.matrixWorld.toArray());
   };
   const windup=pose(.24),strike=pose(.47);
   assert.ok(windup.every(Number.isFinite)&&strike.every(Number.isFinite));
   assert.ok(strike.some((n,k)=>Math.abs(n-windup[k])>.03));
   const replay=pose(.24);
   assert.ok(windup.every((n,k)=>Math.abs(n-replay[k])<1e-6));
  }
  cast.dispose();
  for(const group of [art.actors,art.solids,art.hidden])group.traverse(o=>o.geometry?.dispose());
  art.paint.dispose();
 }
 assert.equal(seen.size,9);
});

test('Heroic HUD names the right battle, displays the equipped pieces and asks once before calling each guardian',async t=>{
 visit(t,'/v3/lantern/?screen=battle&v=3&battle=quarry&heroic=1');
 const [{makeHud},{details},{glyph,portrait}]=await Promise.all([
  import('./dist/lantern/hud.mjs'),import('./dist/lantern/details.mjs'),import('./dist/lantern/hud-signs.mjs')]);
 const doc=globalThis.document,parts=new Map();
 const stub=id=>{
  if(!parts.has(id))parts.set(id,{dataset:{},ownerDocument:doc,style:{setProperty(){}},firstElementChild:{innerText:''},
   classList:{toggle(){},contains(){return false}},children:[],closest:()=>stub('#play'),querySelector:stub,querySelectorAll:()=>[],
   setAttribute(){},addEventListener(){},removeEventListener(){},append(){},insertAdjacentHTML(){},contains(){return false},
   focus(){},getBoundingClientRect:()=>({width:0,height:0,top:700,bottom:100,left:5,right:385})});
  return parts.get(id);
 };
 Object.assign(doc,{createElement:()=>stub('created'),body:{dataset:{}},addEventListener(){},removeEventListener(){}});
 Object.assign(doc.documentElement,{clientWidth:390,clientHeight:844});
 const seals=new Set();
 for(const item of sets){
  const map=survey(item.id,true),fight=rules(map),s=fight.start(equipment(kit));
  const ui={mode:'move',threats:true},orders=[];
  const h=makeHud(stub('#hud'),{edition:2,board:map,rules:fight,order:(...args)=>orders.push(args),
   select(mode,target){Object.assign(ui,{mode,target});h(s,ui)}});
  h(s,ui);
  const title='Heroic · '+(item.short||item.title.split(',')[0]);
  const markup=stub('#top').innerHTML;
  assert.ok(markup.includes(title));
  assert.ok(markup.includes(fight.objective(s)));
  assert.ok(markup.includes(glyph(item.order)));
  seals.add(glyph(item.order));
  if(item.order==='hunger'){
   const arms=['left','right'].map(id=>portrait(hero(s,id)).replace(/data-face="[^"]+"/,''));
   assert.notEqual(arms[0],arms[1]);
   assert.ok(arms.every(mark=>!mark.includes(glyph('crown'))));
  }
  const sheet=details(s,'mara',map,fight);
  assert.match(sheet,/Heroic equipment/);
  for(const slot of rewardSlots)assert.ok(sheet.includes(sets[0][slot]));
  assert.doesNotMatch(sheet,/undefined|NaN|\[object/);
  h.command('arts');
  assert.ok(stub('#dock').innerHTML.includes(item.title));
  assert.ok(stub('#dock').innerHTML.includes(item.effect));
  assert.match(stub('#dock').innerHTML,new RegExp('data-do="'+item.order+'" class="choice summon"'));
  h.command(item.order);
  assert.deepEqual(orders,[]);
  assert.equal(ui.mode,item.order);
  assert.equal(ui.target,hero(s).at);
  assert.match(stub('#dock').innerHTML,/data-do="confirm"/);
  h.command('confirm');
  assert.deepEqual(orders,[[item.order,hero(s).at]]);
 }
 assert.equal(seals.size,4);
});
