import test from 'node:test';
import assert from 'node:assert/strict';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {squad,unit} from './dist/lantern/roster.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {network} from './dist/lantern/callings.mjs';
import {restore} from './dist/lantern/book.mjs';
import {companions} from './dist/lantern/companions.mjs';
import {jobs} from './dist/varda/gear.mjs';

const b=survey('daybreak',true),r=rules(b);
const v3={weatherVersion:1,spiritVersion:1};
const cleared=['quarry','rimeway','stormlift','firebird','rampart','seedvault','daybreak'];
const prior=['vesna','harvest','deluge','veyrahour'];
const file=value=>JSON.parse(JSON.stringify(value));

test('The Crown Dam keeps its ordinary approach, pursuit bonuses and pre-weather journals',()=>{
 const old=survey('daybreak'),standard=rules(old);
 assert.deepEqual(old.controls,['D5','L5']);
 assert.equal(old.spawn.boss,'H3');
 assert.equal(survey('daybreak',1).heroic,undefined);
 assert.ok(!old.races&&!old.heroic);
 assert.equal(b.heroic,true);
 const pursuit={rescued:2,broken:['left'],phoenix:true};
 for(const legacy of [{pursuit},{pursuit,turnOrder:'party'},{pursuit,weatherVersion:1}]){
  const before=standard.start(legacy),trial=r.start(legacy);
  assert.equal(unit(before,'boss').name,'Oran Dask');
  assert.equal(unit(before,'boss').hp,39);
  assert.equal(unit(before,'left').hp,Math.ceil(unit(before,'left').max/2));
  assert.equal(unit(before,'mara').max,unit(trial,'mara').max+6);
  assert.equal(unit(trial,'left').hp,unit(trial,'left').max);
  assert.equal(trial.rescued,0);
  assert.equal(trial.spiritVersion,undefined);
  assert.equal(trial.turnOrder,undefined);
  assert.deepEqual(trial.timeline,['mara','left','ivo','right','sela','boss']);
  const held=standard.apply(before,'guard');
  assert.ok(held.ok);
  assert.deepEqual(restore(file({formation:legacy,orders:[['guard',null]]}),standard),held.state);
  assert.equal(standard.apply(trial,'guard').ok,false);
  assert.equal(r.apply(before,'guard').ok,false);
 }
 assert.equal(r.start(v3).spiritVersion,1);
});

test('All dam terraces, wheels and three striking positions remain reachable with the wolf in place',()=>{
 assert.equal(b.width,13);
 assert.equal(b.height,11);
 assert.deepEqual(b.spawn,{mara:'G10',ivo:'F10',sela:'H10',boss:'G3',left:'D4',right:'J4'});
 assert.deepEqual(b.controls,['C7','K7','G5']);
 const wolf=Object.values(b.spawns),seen=new Set([b.home]);
 for(const q of seen)for(const p of b.cell(q).links){
  assert.ok(b.cell(p).links.includes(q));
  assert.equal(b.dist(q,p),1);
  if(!wolf.includes(p))seen.add(p);
 }
 assert.equal(seen.size,b.cells.length-wolf.length);
 for(const q of wolf)assert.ok(b.cell(q).links.some(p=>seen.has(p)));
 for(const [a,c] of b.stairs)assert.ok(b.elevation(c,a)>0&&b.elevation(c,a)<=2);
 for(const q of b.dais)assert.ok(r.range(unit(r.start(v3),'mara'),q,b.spawn.boss));
});

test('The wheel douses a whole mill race, interrupts just its scythe and opens a circuit ice can cut',()=>{
 const s=r.start({...v3,training:{job:'storm'}});
 s.round=3;
 unit(s,'mara').at='C8';
 s.fire.D6=2;s.ice.D7=2;
 assert.equal(r.wet(s,'D4'),false);
 assert.deepEqual(r.stations(s),b.wheels);
 assert.ok(!r.targets(s,'storm').includes('C7'));
 const preview=r.preview(s,'use','C7');
 const out=r.apply(s,'use','C7'),p=out.state;
 assert.ok(out.ok);
 assert.deepEqual(out.events[0].tiles,preview.tiles);
 assert.deepEqual(out.events[0].hits,preview.hits);
 assert.deepEqual(out.events[0].stopped,['left']);
 assert.deepEqual(p.intents.map(x=>x.actor),['right','boss']);
 assert.equal(p.fire.D6,undefined);
 assert.equal(p.ice.D7,undefined);
 assert.equal(unit(s,'left').hp-unit(p,'left').hp,18);
 assert.deepEqual(r.stations(p),['K7']);
 for(const tile of b.races[0]){
  assert.ok(r.wet(p,tile));
  assert.ok(network(b,p,'C7').includes(tile));
 }
 assert.ok(!r.wet(p,'J4'));
 assert.ok(r.targets(p,'storm').includes('C7'));
 const storm=r.preview(p,'storm','C7'),after=r.apply(p,'storm','C7');
 assert.ok(storm.hits.some(h=>h.id==='left'&&h.soaked&&h.bonus===2));
 assert.deepEqual(storm.hits,after.events[0].hits);
 p.ice.D6=2;
 assert.ok(!network(b,p,'C7').includes('D4'));
 assert.ok(!r.targets(p,'storm').includes('C7'));
});

test('Both wheels and both broken claws are required. The spillway interrupts the bite and exposes the wolf',()=>{
 const s=r.start(v3);
 unit(s,'mara').at='G4';
 s.bells=[...b.wheels];
 for(const id of ['left','right']){
  assert.deepEqual(r.stations(s),[]);
  assert.equal(r.apply(s,'use','G5').state,s);
  assert.ok(!r.targets(s,'strike').includes('G3'));
  unit(s,id).hp=0;
 }
 assert.deepEqual(r.stations(s),['G5']);
 const preview=r.preview(s,'use','G5');
 const out=r.apply(s,'use','G5');
 assert.deepEqual(out.events[0].stopped,['boss']);
 assert.deepEqual(out.events[0].tiles,preview.tiles);
 assert.equal(out.events[1].heroic,'expose');
 assert.equal(out.state.phase,1);
 assert.equal(unit(out.state,'mara').ap,2);
 assert.ok(r.targets(out.state,'strike').includes('G3'));
 assert.deepEqual(r.remaining(out.state),[]);
});

function feeding(phase){
 const s=r.start(v3),boss=unit(s,'boss'),prey=unit(s,'sela');
 s.bells=[...b.controls];s.phase=phase;s.round=5;
 boss.hp=phase===2?60:120;
 for(const id of ['left','right'])unit(s,id).hp=0;
 s.active=prey.id;s.timeline=[prey.id,'boss'];
 prey.at='G4';prey.hp=23;
 s.intents=r.plan(s);
 return s;
}
for(const phase of [1,2])test('Devour phase '+phase+' · wounds draw the bite, guard limits healing and a sidestep starves the wolf',()=>{
 const s=feeding(phase),boss=unit(s,'boss'),attack=s.intents[0];
 const drain=phase===2?12:8;
 assert.equal(attack.heroic,'devour');
 assert.equal(attack.to,'G4');
 assert.equal(attack.drain,drain);
 assert.equal(s.intents[1].name,'West spillway');
 const guard=r.apply(s,'guard'),bite=guard.events.find(e=>e.heroic==='devour');
 const fed=guard.events.find(e=>e.order==='feed');
 assert.ok(bite.hits[0].damage<drain);
 assert.equal(fed.hits[0].damage,-bite.hits[0].damage);
 assert.equal(unit(guard.state,'boss').hp,boss.hp+bite.hits[0].damage);
 const ward=structuredClone(s);
 unit(ward,'sela').ward=true;
 const deflected=r.apply(ward,'end');
 assert.ok(!deflected.events.some(e=>['feed','starve'].includes(e.order)));
 assert.equal(unit(deflected.state,'boss').hp,boss.hp);
 const step=r.apply(s,'move','G7');
 assert.deepEqual(step.state.intents,s.intents);
 const miss=r.apply(step.state,'guard');
 assert.equal(miss.events.find(e=>e.order==='starve').hits[0].damage,drain);
 assert.equal(unit(miss.state,'boss').hp,boss.hp-drain);
 assert.equal(miss.state.intents[1].name,'East spillway');
});

// Independently played. A bare coordinate means Move, one row per round.
const script=`
 G5 guard C8 use.C7 guard K8 use.K7 guard
 D5 strike.D4 C4 pin.D4 K4 frost.J4
 strike.D4 G6 E5 pin.D4 I5 frost.J4
 J5 strike.J4 F5 use.G5 guard H5 frost.G3
 G4 strike.G3 G6 pin.G3 I6 frost.G3
 strike.G3 guard pin.G3 guard G5 strike.G3
 strike.G3 H7 F7 pin.G3 I6 frost.G3
 G4 strike.G3 G5 strike.G3 G7 strike.G3
 strike.G3`;
for(const trained of [false,true])test('Hand-played '+(trained?'Warden':'starter')+' victory frees Dask in nine rounds and survives a mid-fight reload',()=>{
 const formation=trained?{...v3,training:{job:'warden'}}:v3;
 const orders=[],events=[];
 let s=r.start(formation);
 for(const [i,row] of script.trim().split('\n').entries()){
  assert.equal(s.round,i+1);
  for(const word of row.trim().split(/\s+/)){
   const [order,to]=/^[A-Z]/.test(word)?['move',word]:word.split('.');
   const preview=r.preview(s,order,to);
   const a=unit(s,s.active),before=structuredClone(s);
   const option=r.menu(s).find(x=>x.id===order);
   const out=r.apply(s,order,to);
   assert.ok(out.ok&&option.enabled,[s.round,a.id,word,out.reason].join(' '));
   assert.deepEqual(s,before);
   assert.equal(unit(out.events[0].frame,a.id).ap,a.ap-option.cost);
   if(preview.hits)assert.deepEqual(preview.hits,out.events[0].hits);
   orders.push([order,to??null]);
   events.push(...out.events);
   s=out.state;
   if(!s.phase)assert.equal(unit(s,'boss').hp,unit(s,'boss').max);
  }
  if(i===3||i===6){
   const held=restore(file({formation,orders}),r);
   assert.deepEqual(held,s);
   s=held;
  }
 }
 assert.deepEqual(events.filter(e=>e.kind==='breach').map(e=>e.heroic),['expose','enrage']);
 assert.ok(events.some(e=>e.order==='starve'));
 assert.equal(s.result,'win');
 assert.equal(events.at(-1).text,'Dask is free');
 assert.equal(squad(s).length,3);
 assert.equal(unit(s,'boss').hp,0);
 assert.deepEqual(s.timeline,[]);
 assert.equal(r.objective(s),'Dask is free');
});

test('Heroic Daybreak Auto clears each school and every two-companion pairing without consumables',()=>{
 const recruits=companions.map(c=>c.recruit);
 const pairs=recruits.flatMap((id,i)=>recruits.slice(i+1).map(next=>[id,next]));
 const setups=[{},...pairs.map(fielded=>({fielded})),
  ...jobs.map(({id:job})=>({training:{job},cleared,prior})),
  {fielded:['torch','guard'],cleared,prior},{fielded:['torch','smith'],cleared,prior}];
 for(const profile of setups){
  let s=r.start({...v3,...profile});
  const stock=s.supplies;
  for(let turn=0;turn<150&&!s.result;turn++){
   const action=nextOrder(s,r);
   assert.notEqual(action.order,'tonic');
   const move=r.apply(s,action.order,action.to);
   assert.ok(move.ok,JSON.stringify({profile,action,reason:move.reason}));
   s=move.state;
  }
  assert.equal(s.result,'win',JSON.stringify(profile));
  assert.ok(s.round<=s.limit);
  assert.equal(s.supplies,stock);
 }
});
