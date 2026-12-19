import test from 'node:test';
import assert from 'node:assert/strict';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {restore} from './dist/lantern/book.mjs';
import {limits} from './dist/lantern/story.mjs';
import {spiritForecast,spiritChance} from './dist/v3/spirits.mjs';

const game=id=>rules(finalIds.includes(id)?finalBoard(id):board(id));
const company={training:{job:'storm'},turnOrder:'party',weatherVersion:1};
const spirit=(element,at,life=3)=>({id:'spirit-'+element,element,at,life});
const strikes=result=>result.events.filter(e=>e.order==='spiritStrike');
function play(r,s,id,to){
 const answer=r.apply(s,id,to);
 assert.ok(answer.ok,[s.id,s.round,s.active,id,to,answer.reason].join(' '));
 return answer;
}
function battle(id,profile={}){
 const r=game(id),s=r.start({...company,...profile});
 return {r,s};
}
// Stationary troops isolate the neutral turn from planned advances,
// projected hits and flooding. The real initiative queue remains intact.
function closeRound(r,s){
 const ready={...s,intents:[]};
 return play(r,ready,'end');
}

test('Aiming reads the battlefield before the spell, offering a single 10% chance and no extra targets',()=>{
 const fire=battle('quarry'),ice=battle('rimeway'),storm=battle('stormlift');
 const at=unit(fire.s,'thorn').at;
 assert.equal(fire.r.preview(fire.s,'ember',at).resonance,'');
 fire.s.fire[at]=2;
 for(const [field,order,to,element] of [[fire,'ember',at,'fire'],[ice,'frost','E8','ice'],[storm,'tempest','G10','storm']]){
  const {r,s}=field,original=structuredClone(s);
  const preview=r.preview(s,order,to);
  assert.equal(preview.resonance,element);
  assert.ok(preview.text.includes(spiritChance(element)));
  assert.equal(preview.text.match(/10%/g).length,1);
  assert.deepEqual(s,original);
  const active={...s,spirits:[spirit(element,to)]};
  assert.equal(r.preview(active,order,to).resonance,'');
  assert.deepEqual(r.targets(active,order),r.targets(s,order));
 }
 fire.s.sky='rain';
 assert.equal(fire.r.apply(fire.s,'ember',at).ok,false);
 assert.doesNotMatch(fire.r.preview(fire.s,'ember',at).text,/10%/);
 storm.s.sky='rain';
 assert.equal(storm.r.preview(storm.s,'tempest','G10').resonance,'');
});

test('The same legal Stormlift cast always summons the same spirit after its own animation and replays identically',()=>{
 const {r,s}=battle('stormlift');
 let witness,miss=false;
 for(const q of r.targets(s,'move')){
  const step=play(r,s,'move',q).state;
  if(!r.targets(step,'tempest').includes(q))continue;
  const action=play(r,step,'tempest',q);
  if(action.events.some(e=>e.kind==='spiritSpawn'))witness={q,step,action};
  else miss=true;
  if(witness&&miss)break;
 }
 assert.ok(miss&&witness);
 const {q,step,action}=witness,initial=structuredClone(step);
 const expected=spirit('storm',q);
 for(let i=0;i<3;i++){
  const preview=r.preview(step,'tempest',q);
  assert.deepEqual(preview.hits,action.events[0].hits);
  assert.deepEqual(play(r,step,'tempest',q),action);
 }
 assert.deepEqual(step,initial);
 assert.deepEqual(action.events.map(e=>e.order),['tempest','spiritSpawn']);
 const [cast,birth]=action.events;
 assert.ok(!cast.frame.spirits?.length);
 assert.equal(birth.actor,'mara');assert.equal(birth.to,q);
 assert.equal(birth.target,expected.id);
 assert.deepEqual(birth.spirit,expected);
 assert.deepEqual(birth.frame.spirits,[expected]);
 assert.deepEqual(action.state.spirits,[expected]);
 assert.deepEqual(action.state.units.map(u=>u.id),s.units.map(u=>u.id));
 assert.ok(!action.state.timeline.includes(expected.id));
 const orders=[['move',q],['tempest',q]];
 const saved=JSON.parse(JSON.stringify({formation:company,orders}));
 assert.deepEqual(restore(saved,r),action.state);
 const legacy=restore({formation:{...company,weatherVersion:0},orders},r);
 assert.ok(legacy&&!legacy.spirits);
});

test('A spell cannot summon from its own terrain, and a matching weapon gem is still a Strike',()=>{
 for(const [id,q,key,kind] of [['ember','F9','fire','fire'],['frost','C7','ice','ice']]){
  const {r,s}=battle('quarry',{training:{job:'warden'}});
  unit(s,'thorn').at=q;
  const dry=play(r,s,id,q);
  assert.ok(dry.state[key][q]);
  assert.ok(!dry.events.some(e=>e.kind==='spiritSpawn'));
  s[key][q]=1;
  const overlapping=play(r,s,id,q);
  assert.deepEqual(overlapping.state.spirits,[spirit(kind,q)]);
  assert.equal(overlapping.events.filter(e=>e.kind==='spiritSpawn').length,1);
 }
 const {r,s}=battle('quarry',{gems:{mara:{weapon:'fire1'}}});
 unit(s,'mara').at='C7';s.fire.C6=2;
 assert.equal(r.preview(s,'strike','C6').resonance,'');
 assert.ok(!play(r,s,'strike','C6').state.spirits?.length);
});

test('A hovering spirit is never a blocker. It attacks the nearest fighter on either side and then fades',()=>{
 const {r,s}=battle('quarry');
 const mara=unit(s,'mara'),v=unit(s,'thorn');
 const q=r.targets(s,'move')[0];
 const floating={...s,spirits:[spirit('storm',q)]};
 assert.ok(r.targets(floating,'move').includes(q));
 assert.match(r.preview(floating,'move',q).text,/Storm spirit/);
 assert.deepEqual(r.stations(floating),r.stations(s));
 assert.deepEqual(r.foes(floating),r.foes(s));
 s.spirits=[spirit('ice',mara.at),spirit('storm',v.at)];
 let state=s;
 for(let life=3;life;life--){
  const original=structuredClone(state),forecast=r.spiritForecast(state);
  assert.deepEqual(state,original);
  assert.deepEqual(forecast.map(x=>x.target),['mara','thorn']);
  assert.deepEqual(forecast.map(x=>x.damage),[3,5]);
  const outcome=closeRound(r,state),attacks=strikes(outcome);
  assert.equal(attacks.length,2);
  for(const [i,e] of attacks.entries()){
   assert.equal(e.spirit.life,life);
   assert.equal(e.actor,e.spirit.id);
   assert.equal(e.expired,life===1);
   assert.equal(e.target,forecast[i].target);
   assert.equal(e.hits[0].damage,forecast[i].damage);
   assert.equal(unit(e.frame,e.target).hp,e.hits[0].hp);
   assert.ok(r.board.cell(e.from)&&r.board.cell(e.to));
  }
  state=outcome.state;
  assert.ok(state.spirits.every(v=>v.life===life-1));
 }
 assert.deepEqual(state.spirits,[]);
 assert.deepEqual(strikes(closeRound(r,state)),[]);
});

test('The danger map includes neutral damage. Guard forecasts the actual armour-reduced end of round',()=>{
 const {r,s}=battle('quarry',{fielded:[]});
 const hero=unit(s,'mara');
 s.intents=[];
 s.spirits=[spirit('fire',hero.at)];
 const initial=structuredClone(s);
 assert.equal(r.danger(s)[hero.at],3);
 for(const [action,n] of [['end',3],['guard',2]]){
  const forecast=r.preview(s,action);
  assert.match(forecast.text,/Fire spirit/);
  assert.equal(forecast.spiritHits[0].damage,n);
  assert.deepEqual(forecast.spiritHits,strikes(play(r,s,action))[0].hits);
 }
 assert.deepEqual(s,initial);
});

test('A neutral attack respects Ward and Guard. The next spirit reacquires a living target after a kill',()=>{
 const {r,s}=battle('quarry');
 const ally=unit(s,'mara');
 ally.ward=true;ally.guard=true;
 s.spirits=[spirit('storm',ally.at),spirit('ice',ally.at)];
 const preview=r.spiritForecast(s);
 assert.deepEqual(preview.map(x=>x.damage),[0,2]);
 assert.deepEqual(strikes(closeRound(r,s)).map(e=>e.hits[0].damage),[0,2]);
 const at=unit(s,'thorn').at;
 unit(s,'thorn').hp=1;
 s.spirits=[spirit('fire',at),spirit('ice',at)];
 const targets=r.spiritForecast(s).map(x=>x.target);
 assert.equal(targets[0],'thorn');
 assert.notEqual(targets[1],'thorn');
 assert.deepEqual(strikes(closeRound(r,s)).map(e=>e.target),targets);
});

test('Neutral targeting skips sealed machinery, airborne wings and unhatched eggs',()=>{
 for(const id of ['rampart','daybreak','firebird']){
  const {r,s}=battle(id);
  const boss=unit(s,'boss');
  s.airborne=id==='firebird';
  s.spirits=[spirit('ice',boss.at)];
  const [prediction]=spiritForecast(s,r.board);
  if(s.airborne)assert.equal(unit(s,prediction.target).side,'hero');
  else assert.ok(['left','right'].includes(prediction.target));
  const result=closeRound(r,s);
  assert.equal(strikes(result)[0].target,prediction.target);
  assert.equal(unit(result.state,'boss').hp,boss.hp);
 }
});

test('A kill can trigger rebirth, stop at a pursuit threshold, or finish a battle exactly once',()=>{
 const bird=battle('firebird');
 unit(bird.s,'boss').hp=1;
 bird.s.spirits=[spirit('ice',unit(bird.s,'boss').at)];
 const phoenix=closeRound(bird.r,bird.s);
 assert.equal(phoenix.state.eggsUsed,1);
 assert.equal(phoenix.events.filter(e=>e.kind==='rebirth').length,1);
 assert.equal(phoenix.state.timeline.filter(key=>key==='boss').length,1);
 for(const id of ['seedvault','daybreak']){
  const {r,s}=battle(id);
  const boss=unit(s,'boss');
  boss.hp=limits[id]+1;
  s.bells=[...r.board.controls];
  s.spirits=[spirit('fire',boss.at),spirit('storm',boss.at)];
  const result=closeRound(r,s);
  assert.equal(strikes(result).length,1);
  assert.equal(unit(result.state,'boss').hp,limits[id]);
  assert.equal(result.state.result,'win');
  assert.equal(result.events.at(-1).kind,'win');
 }
 const {r,s}=battle('quarry',{fielded:[]});
 const last=unit(s,'mara');last.hp=1;
 s.spirits=[spirit('fire',last.at),spirit('ice',last.at)];
 const loss=closeRound(r,s);
 assert.equal(strikes(loss).length,1);
 assert.equal(loss.state.result,'loss');
 assert.equal(loss.events.at(-1).kind,'loss');
});
