import test from 'node:test';
import assert from 'node:assert/strict';
import * as fen from './dist/v2/glassfen/board.mjs';
import * as crossing from './dist/v2/glassfen/rules.mjs';
import * as choir from './dist/v2/rules.mjs';
import * as nave from './dist/v2/board.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {journal} from './dist/v2/acts/progress.mjs';
import {board as capital,ids as districts} from './dist/varda/maps.mjs';
import {rules as cityRules} from './dist/varda/combat.mjs';
import {openCampaign,journal as cityJournal} from './dist/varda/save.mjs';
import {resonance,releaseSpirits,spiritForecast,summonSpirit} from './dist/v3/spirits.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);
const spirit=(element,at,life=3)=>({id:'spirit-'+element,element,at,life});
const blows=out=>out.events.filter(e=>e.kind==='spiritStrike');
const spawn=out=>out.events.find(e=>e.kind==='spiritSpawn');
function field(id='glassfen',weatherVersion=1){
 const city=districts.includes(id);
 const b=city?capital(id):id==='glassfen'?fen:campaignBoard(id);
 const game=city?cityRules(b):initiative(id==='glassfen'?crossing:b.boss?bossRules(b):roadRules(b));
 const s=game.start({party:['archer','mage'],weatherVersion});
 return {s,b,game};
}
function play(game,s,order,to){
 const before=structuredClone(s);
 const preview=game.preview(s,order,to);
 const actual=game.apply(s,order,to);
 assert.ok(actual.ok,order+' '+to+' · '+actual.reason);
 assert.deepEqual(actual,preview);
 assert.deepEqual(s,before);
 return actual;
}

test('Resonance reads the aimed surface, the soaked occupant or the storm before the spell',()=>{
 const {s,b,game}=field();
 const wetTile=b.pools[0],dry='C6';
 const match=(id,to=dry)=>resonance(s,b,id,to,game.wet);
 for(const id of ['ember','frost','pin','storm','strike','beacon','harvest'])assert.equal(match(id),'');
 s.sky='heat';
 assert.equal(match('pyre'),'');
 s.fire[dry]=1;
 assert.equal(match('pyre'),'fire');
 assert.equal(match('ember'),'fire');
 assert.equal(match('ember','C5'),'');
 assert.equal(match('frost',wetTile),'ice');
 s.ice[wetTile]=2;
 assert.equal(match('whiteout',wetTile),'ice');
 unit(s,'mara').wetUntil=s.round;
 assert.equal(match('hook',b.home),'ice');
 unit(s,'mara').wetUntil=s.round-1;
 assert.equal(match('hook',b.home),'');
 s.sky='rain';
 assert.equal(match('frost',b.home),'ice');
 assert.equal(match('ember'),'');
 assert.equal(match('storm',wetTile),'');
 s.sky='storm';
 for(const id of ['tempest','pin','polestar','storm'])assert.equal(match(id),'storm');
 assert.equal(match('storm','Z99'),'');
 assert.equal(match('pyre'),'');
 s.weatherVersion=0;
 assert.equal(match('storm'),'');
 assert.equal(match('frost',wetTile),'');
});

test('One stable roll per cast, with the same result after replay and about one success in ten',()=>{
 const {s,b,game}=field();
 s.sky='storm';
 let successes=0;
 const roll=(state,order='storm',to='D3',caster='mara',board=b)=>
  !!summonSpirit({...state},board,order,to,game.wet,[],unit(state,caster));
 for(let round=1;round<=2000;round++){
  s.round=round;
  successes+=Number(roll(s));
 }
 assert.ok(successes>=160&&successes<=240,String(successes));
 // Fix a successful cast in the replay format. Changing the route, HP,
 // inventory or AP cannot spend an extra roll.
 s.round=5;
 assert.ok(roll(s));
 const serialized=JSON.parse(JSON.stringify(s));
 Object.assign(unit(serialized,'mara'),{at:'C6',hp:4,ap:2});
 assert.equal(roll(serialized),roll(s));
 assert.ok(!s.spirits);
 for(const different of [r=>roll(r,'pin'),r=>roll(r,'storm','C6'),
   r=>roll(r,'storm','D3','ivo'),r=>roll(r,'storm','D3','mara',{...b,id:'other'})]){
  assert.ok(Array.from({length:64},(_,i)=>({...s,round:i+1})).some(r=>roll(r)!==different(r)));
 }
});

test('V3 Glassfen never rolls from its own fresh flame, a rejected order or a movement undo',()=>{
 const {game,s,b}=field();
 const fresh=play(game,s,'ember','C6');
 assert.ok(fresh.state.fire.C6);
 assert.ok(!fresh.resonance&&!spawn(fresh)&&!fresh.state.spirits);
 s.fire.C6=1;
 const blocked={...s,sky:'rain'};
 for(const [state,tile] of [[blocked,'C6'],[s,'Z99']]){
  const out=game.apply(state,'ember',tile);
  assert.equal(out.ok,false);
  assert.equal(out.state,state);
  assert.deepEqual(out.events,[]);
 }
 const cast=play(game,s,'ember','C6');
 assert.equal(cast.resonance,'fire');
 assert.match(cast.summary,/10% Fire spirit.*3 rounds/);
 assert.deepEqual(cast.state.spirits,[spirit('fire','C6')]);
 assert.equal(spawn(cast).actor,'mara');
 assert.equal(spawn(cast).from,b.home);
 assert.equal(spawn(cast).to,'C6');
 assert.equal(unit(cast.state,'mara').ap,unit(fresh.state,'mara').ap);
 assert.equal(unit(cast.state,'mara').focus,unit(fresh.state,'mara').focus);
 const moved=play(game,s,'move',game.targets(s,'move')[0]);
 const undo=play(game,moved.state,'undo');
 assert.deepEqual(play(game,undo.state,'ember','C6'),cast);
 assert.deepEqual(game.targets(cast.state,'move'),game.targets({...cast.state,spirits:[]},'move'));
 assert.ok(game.targets(cast.state,'move').includes('C6'));
 assert.equal(spiritForecast(cast.state,b)[0].target,'mara');
 assert.equal(resonance(cast.state,b,'ember','C6',game.wet),'');
 const warded=structuredClone(cast.state);
 unit(warded,'mara').ward=true;
 const protectedRound=game.preview(warded,'round');
 assert.ok(blows(protectedRound)[0].hits[0].warded);
 assert.equal(unit(protectedRound.state,'mara').ward,false);
 let state=cast.state;
 for(let n=3;n>0;n--){
  const round=game.preview(state,'round');
  const [bolt]=blows(round);
  assert.equal(blows(round).length,1);
  assert.equal(bolt.target,'mara');
  assert.equal(bolt.actor,'spirit-fire');
  assert.equal(bolt.spirit.life,n);
  assert.equal(bolt.expired,n===1);
  assert.equal(bolt.hits[0].damage,2); // Mara's armour still applies.
  assert.equal(state.spirits[0].life,n);
  const count=state.round;
  for(let turn=0;turn<3&&state.round===count;turn++)state=game.apply(state,'end').state;
  assert.deepEqual(state,round.state);
 }
 assert.deepEqual(state.spirits,[]);
 assert.equal(blows(game.preview(state,'round')).length,0);
});

test('A storm bolt calls a storm spirit, while rain and a normal wet circuit do not',()=>{
 const {game,s}=field();
 s.round=5;s.sky='storm';
 const out=play(game,s,'storm','D3');
 assert.deepEqual(out.state.spirits,[spirit('storm','D3')]);
 assert.equal(spawn(out).element,'storm');
 assert.ok(out.events[0].hits.some(h=>h.bonus===4));
 const rain=play(game,{...s,sky:'rain'},'storm','D3');
 assert.ok(!rain.resonance&&!rain.state.spirits);
 const other=play(game,{...s,round:1},'storm','D3');
 assert.equal(other.resonance,'storm');
 assert.match(other.summary,/10% Storm spirit/);
 assert.ok(!spawn(other));
});

test('All 28 campaign maps resolve real Frost casts and spirit turns, and preserve legacy combat',()=>{
 for(const id of ['glassfen',...campaignIds,...districts]){
  const {s,b,game}=field(id);
  // An existing ice sheet makes each legal aim match. Search only the
  // opening two rounds for a natural winning roll, never injecting an RNG.
  s.sky='clear';
  let at;
  for(const round of [1,2]){
   s.round=round;
   at=game.targets(s,'frost').find(q=>{
    s.ice={[q]:2};
    return !!spawn(game.preview(s,'frost',q));
   });
   if(at)break;
  }
  assert.ok(at,id);
  const out=play(game,s,'frost',at);
  assert.equal(out.resonance,'ice',id);
  assert.match(out.summary,/10% Ice spirit/);
  assert.deepEqual(out.state.spirits,[spirit('ice',at)]);
  assert.equal(out.state.units.length,s.units.length);
  const [line]=spiritForecast(out.state,b);
  assert.equal(line.from,at);
  assert.equal(line.power,3);
  assert.equal(line.to,unit(out.state,line.target).at);
  const next=game.preview(out.state,'round');
  const [bolt]=blows(next);
  assert.equal(bolt.from,at,id);
  assert.equal(bolt.hits.length,1);
  assert.equal(bolt.target,bolt.hits[0].id);
  assert.equal(next.state.spirits[0].life,2);
  const legacy=field(id,0);
  Object.assign(legacy.s,{round:s.round,ice:s.ice});
  const kept=play(legacy.game,legacy.s,'frost',at);
  assert.ok(!kept.resonance&&!spawn(kept)&&!kept.state.spirits,id);
 }
});

test('Neutral spirits reconsider the nearest living fighter after each hit and ignore roster order',()=>{
 const {s,b}=field();
 const mara=unit(s,'mara'),foe=unit(s,'extra');
 mara.hp=3;foe.at='C6';
 for(const u of s.units)if(u!==mara&&u!==foe)u.hp=0;
 s.spirits=[spirit('ice',mara.at,1),spirit('storm',mara.at)];
 const events=[];
 releaseSpirits(s,b,e=>events.push(e),(u,n)=>{
  u.hp-=n;
  return {id:u.id,hp:u.hp,damage:n};
 });
 assert.deepEqual(events.map(e=>e.target),['mara','extra']);
 assert.deepEqual(s.spirits,[spirit('storm',mara.at,2)]);
 mara.hp=3;foe.at='D6';s.spirits[0].at='C6';
 const forecasts=spiritForecast(s,b);
 assert.deepEqual(spiritForecast({...s,units:s.units.slice().reverse()},b),forecasts);
 const calls=[];
 releaseSpirits({...s,weatherVersion:0},b,calls,()=>assert.fail('Legacy battle'));
 releaseSpirits({...s,result:'win'},b,calls,()=>assert.fail('Battle over'));
 assert.deepEqual(calls,[]);
});

test('Movement previews and danger layers apply real armour, Ward and retargeting without consuming them',()=>{
 for(const id of ['glassfen','weir','bell','thresh','lastkey']){
  const {s,game}=field(id);
  const to=game.targets(s,'move')[0];
  s.spirits=[spirit('ice',to),spirit('fire',to)];
  unit(s,'mara').ward=true;
  const next=play(game,s,'move',to);
  assert.match(next.summary,/Fire spirit −2 HP if nearest/);
  assert.doesNotMatch(next.summary,/Ice spirit/);
  const before=structuredClone(next.state);
  const risk=game.danger(next.state)[to].filter(r=>r.spirit);
  assert.deepEqual(risk.map(r=>[r.target,r.label,r.power]),[['mara','Fire spirit',2]]);
  assert.deepEqual(next.state,before);
  assert.equal(unit(next.state,'mara').ward,true);
  assert.ok(!next.state.intents.some(x=>x.spirit));
 }
});

test('Real road, boss and Varda order journals reproduce the summon and its first round without rerolling',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
 for(const [id,tile] of [['weir','E6'],['thresh','H7'],['dye','B8'],['lastkey','J10']]){
  globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true'}}};
  const {game}=field(id),data=new Map();
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  const city=()=>openCampaign('?v=2&screen=battle&battle='+id,store);
  const open=()=>districts.includes(id)?cityJournal(city(),game):journal(id,game,store,{company:true});
  const log=open();
  let state=log.restore();
  function record(order,to){
   const out=play(game,state,order,to);
   state=out.state;
   assert.ok(log.record(order,to,state,out.events));
  }
  record('frost',tile);
  assert.deepEqual(state.spirits,[spirit('ice',tile)]);
  assert.deepEqual(open().restore(),state);
  for(let turn=0;turn<3&&state.round===1;turn++)record('end',null);
  assert.equal(state.spirits[0].life,2);
  globalThis.document.documentElement.dataset={edition:'v2'};
  assert.deepEqual(open().restore(),state);
 }
});

test('Sealed hearts, patients, the yielding marshal and escort objectives stay protected',()=>{
 for(const id of ['bell','thresh']){
  const {game,s}=field(id);
  const heart=unit(s,'heart');
  s.intents=[];s.spirits=[spirit('ice',heart.at)];
  const closed=game.preview(s,'round');
  assert.notEqual(blows(closed)[0].target,'heart');
  assert.equal(unit(closed.state,'heart').hp,heart.hp);
  for(const u of s.units)if(u.side==='enemy'&&u!==heart)u.hp=0;
  heart.hp=2;
  const open=game.preview(s,'round');
  assert.equal(blows(open)[0].target,'heart');
  assert.equal(open.state.result,'win');
 }
 const {game,s,b}=field('lastkey');
 const boss=unit(s,'boss');
 for(const patient of s.units.filter(u=>u.side==='neutral')){
  assert.notEqual(spiritForecast({...s,spirits:[spirit('fire',patient.at)]},b)[0].target,patient.id);
 }
 s.intents=[];s.spirits=[spirit('fire',boss.at)];
 boss.hp=2;
 const out=game.preview(s,'round');
 assert.equal(blows(out)[0].hits[0].damage,1);
 assert.equal(unit(out.state,'boss').hp,1);
 assert.equal(unit(out.state,'boss').yielded,true);
 assert.notEqual(spiritForecast(out.state,b)[0].target,'boss');
 assert.equal(out.state.result,null);
 assert.deepEqual(out.state.bells,[]);
});

test('The optional Choir respects both seals, supports replayable summons and keeps V2 unchanged',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
 for(const edition of ['v2','v3']){
  globalThis.document={documentElement:{dataset:{edition}}};
  let s=play(choir,choir.start(),'end').state;
  s=play(choir,s,'select','sela').state;
  const out=play(choir,s,'frost','F7');
  if(edition==='v2'){
   assert.ok(!out.resonance&&!out.state.spirits);
   continue;
  }
  assert.deepEqual(out.state.spirits,[spirit('ice','F7')]);
  const turn=play(choir,out.state,'end');
  assert.equal(blows(turn).length,1);
  assert.equal(out.state.spirits[0].life,3);
  assert.equal(turn.state.spirits[0].life,2);
  const knight=unit(s,'knight');
  s.spirits=[spirit('fire',knight.at)];
  assert.notEqual(spiritForecast(s,nave)[0].target,'knight');
  s.bells=nave.bells.slice();
  assert.equal(spiritForecast(s,nave)[0].target,'knight');
 }
});
