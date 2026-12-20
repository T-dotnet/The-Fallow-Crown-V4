import test from 'node:test';
import assert from 'node:assert/strict';
import {board} from './dist/lantern/maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {unit,squad} from './dist/lantern/roster.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

// Independently played routes. A coordinate alone means Move. Each line
// is one round, so a change of AP or timing breaks the expected handoff.
const routes={
 quarry:`
  J8 ember.J4 C8 use.C7 guard K8 use.K7 guard
  G6 use.G5 guard E5 pin.D4 I5 frost.J4
  G4 ember.D4 pin.G3 guard H4 storm.G3
  strike.G3 guard G6 pin.G3 frost.G3 guard
  strike.G3 guard pin.G3 guard frost.G3 guard
  strike.G3 guard pin.G3 guard frost.G3`,
 rimeway:`
  G5 ember.E3 D6 use.C6 guard H7 frost.I3
  H4 ember.I3 C5 use.C4 guard J6 use.K6 guard
  J4 use.K4 guard E4 ember.E3 I4 frost.I3
  G4 strike.G3 ember.G3 guard G6 frost.G3
  strike.G3 guard G5 pin.G3 frost.G3 guard
  ember.G3 guard ember.G3 guard frost.G3 guard
  ember.G3 guard ember.G3 guard frost.G3 guard
  strike.G3`,
 stormlift:`
  G7 use.G8 guard C7 strike.D4 J7 frost.J4
  J5 strike.J4 C5 use.C5 guard frost.J4 guard
  strike.J4 guard G5 use.G4 guard I5 frost.G3
  H4 strike.G3 strike.G3 guard frost.G3 guard
  F4 strike.G3 ember.G3 guard frost.G3 guard
  strike.G3 guard strike.G3 guard frost.G3 guard
  strike.G3 guard strike.G3 guard frost.G3 guard
  strike.G3`
};
const lords=Object.keys(routes);
const captain={training:{job:'warden'}};
function battle(id,profile={}){
 const b=survey(id,true),r=rules(b);
 return {b,r,s:r.start(profile)};
}
function play(r,s,order,to){
 const old=structuredClone(s),actor=unit(s,s.active);
 const choice=r.menu(s).find(x=>x.id===order);
 const clue=[s.id,s.round,s.active,order,to||''].join(' ');
 assert.ok(choice?.enabled,clue);
 if(to)assert.ok(choice.tiles.includes(to),clue);
 const preview=r.preview(s,order,to);
 assert.ok(preview.text,clue);
 const out=r.apply(s,order,to);
 assert.ok(out.ok,clue+' '+out.reason);
 assert.deepEqual(s,old,clue);
 if(preview.hits)assert.deepEqual(preview.hits,out.events[0].hits,clue);
 if(order==='use')assert.deepEqual(preview.tiles,out.events[0].tiles,clue);
 if(out.state.active===actor.id&&out.state.round===s.round&&order!=='undo'&&order!=='end'){
  assert.equal(unit(out.state,actor.id).ap,actor.ap-choice.cost,clue);
 }
 for(const e of out.events){
  assert.equal(e.frame.heroic,true);
  assert.ok(r.board.cell(e.from)&&r.board.cell(e.to),clue+' '+e.kind);
  assert.ok(e.tiles.every(q=>r.board.cell(q)));
 }
 return out;
}

test('Act IV accepts Heroic surveys only for the three lord territories',()=>{
 assert.equal(survey('unmapped',true).heroic,undefined);
 for(const id of ['firebird','kiln','rampart'])assert.equal(survey(id,true).heroic,undefined);
 for(const id of lords){
  board(id,true);
  assert.throws(()=>board('heroic:'+id),RangeError);
  assert.equal(board(id,1),board(id));
 }
});

for(const id of lords){
 test(id+' · separate Heroic geometry, all staircases, controls and boss contacts physically reachable',()=>{
  const normal=board(id),trial=board(id,true);
  assert.equal(board(id),normal);
  assert.notEqual(normal,trial);
  assert.notDeepEqual(normal.plan,trial.plan);
  assert.equal(normal.boss,false);
  assert.ok(!normal.heroic);
  assert.equal(trial.boss,true);
  assert.equal(trial.heroic,true);
  assert.equal(new Set(Object.values(trial.spawn)).size,6);
  assert.ok(Object.isFrozen(trial)&&Object.isFrozen(trial.cells));
  assert.ok(survey(id,true).vista.every(Number.isFinite));
  for(const [a,b] of trial.stairs){
   assert.ok(trial.cell(a).links.includes(b)&&trial.cell(b).links.includes(a));
   assert.ok(trial.elevation(b,a)>0&&trial.elevation(b,a)<=2);
  }
  for(const c of trial.cells){
   assert.equal(trial.plan[c.row].length,trial.width);
   assert.equal(trial.cell(c.id),c);
   assert.ok(c.p.every(Number.isFinite));
   for(const q of c.links)assert.ok(trial.cell(q).links.includes(c.id)&&trial.dist(c.id,q)===1);
  }
  // Even if both tributaries thaw, the raised spine remains connected.
  const parts=Object.values(trial.spawns);
  const excluded=new Set([...parts,...trial.causeway]);
  const open=new Set([trial.home]);
  for(const p of open)for(const q of trial.cell(p).links)if(!excluded.has(q))open.add(q);
  assert.equal(open.size,trial.cells.length-excluded.size);
  for(const q of trial.controls)assert.ok(open.has(q));
  for(const q of parts)assert.ok(trial.cell(q).links.some(p=>open.has(p)));
  const {s,r}=battle(id);
  const mara=unit(s,'mara');
  for(const q of trial.dais)assert.ok(open.has(q)&&r.range(mara,q,trial.spawn.boss));
  const standard=rules(normal);
  assert.equal(standard.apply(s,'guard').ok,false);
  assert.equal(r.apply(standard.start(),'guard').ok,false);
 });

 test(id+' · no damage through a sealed heart, no AP loss on rejected actions, fixed telegraphs',()=>{
  const {s,r,b}=battle(id,{weatherVersion:0,turnOrder:'party'});
  assert.ok(s.heroic&&s.boss&&s.weatherVersion===1&&r.sealed(s));
  assert.deepEqual(s.timeline,['mara','left','ivo','right','sela','boss']);
  assert.equal(s.phase,0);
  assert.equal(s.limit,11);
  const core=unit(s,'boss');
  const near=structuredClone(s);
  unit(near,'mara').at='G4';
  assert.ok(!r.targets(near,'strike').includes(core.at));
  for(const [order,q] of [['strike',core.at],['use',b.controls.at(-1)],['move',b.spawn.left]]){
   const out=r.apply(s,order,q);
   assert.ok(!out.ok&&out.state===s&&!out.events.length);
  }
  const names={quarry:['hammer','hammer','quake'],rimeway:['antler','antler','whiteout'],
   stormlift:['coil','coil','tempest']};
  assert.deepEqual(s.intents.map(x=>x.heroic),names[id]);
  const pending=structuredClone(s.intents);
  let state=s;
  for(const x of pending){
   const out=play(r,state,'guard');
   const event=out.events.find(e=>e.actor===x.actor&&e.heroic===x.heroic);
   assert.equal(event.to,x.to);
   assert.deepEqual(event.tiles,x.tiles);
   assert.ok(x.tiles.includes(x.to));
   assert.ok(event.hits.every(h=>x.tiles.includes(h.at)));
   state=out.state;
  }
  assert.equal(state.round,2);
  assert.equal(unit(state,'boss').hp,core.max);
 });

 test(id+' · friendly spirits do not mark danger or strike a sealed core',()=>{
  const {s,r,b}=battle(id);
  s.intents=[];
  s.spirits=[{id:'spirit-fire',element:'fire',at:b.spawn.boss,life:3,friendly:true}];
  const [warning]=r.spiritForecast(s);
  assert.ok(['left','right'].includes(warning.target));
  assert.deepEqual(r.danger(s),{});
  s.spirits[0].friendly=false;
  assert.ok(r.danger(s)[warning.to]>0);
 });

 for(const trained of [false,true])test(id+' · '+(trained?'Warden':'untrained')+' manual route clears both phases with legal AP',()=>{
  const {r,s}=battle(id,trained?captain:{});
  let state=s;
  const breaches=[];
  const lines=routes[id].trim().split('\n');
  for(const [turn,line] of lines.entries()){
   assert.equal(state.round,turn+1);
   for(const word of line.trim().split(/\s+/)){
    const [order,to]=/^[A-Z]/.test(word)?['move',word]:word.split('.');
    const out=play(r,state,order,to);
    for(const e of out.events)if(e.kind==='breach')breaches.push(e.heroic);
    state=out.state;
    if(!state.phase)assert.equal(unit(state,'boss').hp,unit(state,'boss').max);
   }
  }
  assert.equal(state.result,'win');
  assert.deepEqual(breaches,['expose','enrage']);
  assert.equal(state.round,lines.length);
  assert.equal(unit(state,'boss').hp,0);
  assert.equal(state.supplies,s.supplies);
  assert.equal(squad(state).length,3);
  assert.deepEqual(state.timeline,[]);
  assert.deepEqual(state.intents,[]);
  assert.deepEqual(r.remaining(state),[]);
  if(id==='stormlift'){
   assert.deepEqual(state.bells,['G8','C5','G4']);
   assert.ok(unit(state,'left').hp>0&&unit(state,'right').hp===0);
  }else{
   assert.equal(unit(state,'left').hp+unit(state,'right').hp,0);
   assert.equal(state.bells.length,r.board.controls.length);
  }
 });

 test(id+' · Auto wins with starter, storm school and all-melee companies without buying turns',()=>{
  for(const profile of [{},{training:{job:'storm'}},{fielded:['guard','smith']}]){
   const {r,s}=battle(id,profile);
   let state=s;
   for(let i=0;i<100&&!state.result;i++){
    const {order,to}=nextOrder(state,r);
    assert.notEqual(order,'tonic');
    const out=r.apply(state,order,to);
    assert.ok(out.ok,order+' '+to+' '+out.reason);
    state=out.state;
   }
   assert.equal(state.result,'win',JSON.stringify(profile));
   assert.ok(state.round<=s.limit);
   assert.equal(state.supplies,s.supplies);
  }
 });
}

test('Kamen · fracturing one fault cancels just that fist and the Crown fault waits for both sides',()=>{
 const {b,r,s}=battle('quarry');
 unit(s,'mara').at='C8';
 assert.deepEqual(r.stations(s),['C7','K7']);
 const out=play(r,s,'use','C7');
 assert.deepEqual(out.events[0].stopped,['left']);
 assert.equal(unit(out.state,'left').hp,unit(s,'left').hp-16);
 assert.deepEqual(out.state.intents.map(x=>x.actor),['right','boss']);
 assert.deepEqual(r.stations(out.state),['K7']);
 assert.ok(!r.targets(out.state,'use').includes(b.goal));
 assert.ok(!r.apply(out.state,'use','C7').ok);
});

test('A sealed heart alone cannot consume a strike, a damage-only call or a Phoenix without a fallen ally',()=>{
 const {r,s}=battle('quarry',{cleared:['firebird','daybreak'],prior:['harvest']});
 for(const key of ['left','right'])unit(s,key).hp=0;
 s.timeline=s.timeline.filter(key=>unit(s,key).hp);
 s.intents=s.intents.filter(x=>unit(s,x.actor).hp);
 assert.deepEqual(r.foes(s),[]);
 for(const id of ['summon','harvest','river']){
  assert.equal(r.preview(s,id).text,'No exposed foes');
  const out=r.apply(s,id);
  assert.ok(!out.ok&&out.state===s&&s.calls.includes(id));
 }
 unit(s,'sela').hp=0;
 s.timeline=s.timeline.filter(key=>unit(s,key).hp);
 const out=play(r,s,'summon');
 assert.equal(unit(out.state,'sela').hp,Math.ceil(unit(s,'sela').max/2));
 assert.equal(unit(out.state,'boss').hp,unit(s,'boss').max);
 assert.ok(!out.state.calls.includes('summon'));
});

test('Iney · one sluice fixes its ice, whereas an unsecured crossing drops a hero onto the bank',()=>{
 const {b,r,s}=battle('rimeway');
 const move=play(r,s,'move','J8');
 assert.match(r.preview(s,'move','J8').text,/Thaw/);
 assert.deepEqual(r.apply(move.state,'undo').state,s);
 let state=move.state;
 for(let i=0;i<3;i++)state=play(r,state,'guard').state;
 assert.ok(state.broken.includes('J8'));
 assert.ok(!b.causeway.includes(unit(state,'mara').at));
 unit(s,'mara').at='K5';
 const secured=play(r,s,'use','K6');
 assert.ok(r.stations(secured.state).includes('K4'));
 let fixed=secured.state;
 for(let i=0;i<3;i++)fixed=play(r,fixed,'guard').state;
 assert.ok(fixed.frozen.includes('J8')&&!fixed.broken.includes('J8'));
});

test('Volnya · grounding a side weakens its arc. Both sides must be resolved to reach the hoist',()=>{
 const {r,s}=battle('stormlift');
 assert.deepEqual(r.stations(s),['G8']);
 let state=play(r,s,'move','G7').state;
 state=play(r,state,'use','G8').state;
 assert.deepEqual(r.stations(state),['C5','K5']);
 unit(state,'mara').at='C5';
 state=play(r,state,'use','C5').state;
 assert.deepEqual(r.stations(state),['K5']);
 const arc=r.plan(state).find(x=>x.actor==='left');
 assert.equal(arc.power,5);
 assert.equal(arc.tiles.length,1);
 unit(state,'right').hp=0;
 assert.deepEqual(r.stations(state),['G4']);
 assert.deepEqual(r.remaining(state),['G4']);
 assert.ok(r.sealed(state));
});
