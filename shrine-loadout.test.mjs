import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  createProfile, restoreProfile, equip, train, reward, jobs, signature, unlocked
} from './dist/shrine/jobs.mjs';
import {
  start, configure, targets, preview, issue, restore, reach, risk
} from './dist/shrine/rules.mjs';

// Unlock through the public profile API, without inventing XP, gear or skill ids
// in the battle state. Individual encounters below isolate one interaction.
function trainedProfile(){
  let p=createProfile();
  for(const j of jobs){
    if(j.id==='stargazer')p=reward(p,{kind:'win',boss:true,thresher:true});
    if(j.id==='founder')p=reward(p,{kind:'win',boss:true});
    assert.ok(unlocked(p,j.id));
    p=equip(p,'job',j.id);
    for(let i=0;i<8;i++)p=reward(p,{kind:'win'});
    for(const skill of j.skills)p=train(p,skill.id);
  }
  assert.equal(p.learned.length,45);
  return equip(p,'job','warden');
}
const trained=trainedProfile();
function loadout(slots={},base=trained){
  let p=base;
  for(const [slot,id] of Object.entries(slots)){
    p=equip(p,slot,id);
    assert.equal(p[slot],id);
  }
  return p;
}
function arena(slots={},at='F6',positions={}){
  const s=start(loadout(slots));
  s.at=at;
  s.foes=s.foes.filter(f=>positions[f.id]);
  for(const f of s.foes)f.at=positions[f.id];
  return s;
}
function saved(state){
  const copy=restore(JSON.stringify(state));
  assert.deepEqual(copy,state,'Save changed the equipped kit, charges or battle');
  return copy;
}
function order(s,key,id){
  const before=structuredClone(s);
  const review=preview(s,key,id),result=issue(s,key,id);
  assert.deepEqual(s,before,'Preview or order altered its source');
  assert.ok(result&&review,'Illegal '+key+' '+(id??s.at)+' on turn '+s.turn);
  saved(result.state);
  return result;
}
const next=(s,key='end',id)=>order(s,key,id).state;
const enemy=(s,id='mire')=>s.foes.find(f=>f.id===id);
const damage=(e,id='mara')=>e.damage.filter(d=>d.id===id).reduce((sum,d)=>sum+d.amount,0);

test('a fresh Warden can rally without training, cleanse venom, and exhaust both uses',()=>{
  const p=createProfile(),s=start(p);
  assert.deepEqual(s.loadout,{job:'warden',active:'',trait:'',weapon:'sword',shield:'sun'});
  assert.equal(s.ward,false);
  for(const j of jobs){
    const art=signature(j.id);
    assert.equal(s.charge[art.id],art.uses);
    if(j.id!=='warden')assert.deepEqual(targets(s,art.id),{});
  }
  const first=next(s,'rally');
  assert.equal(first.hp,s.max);assert.equal(first.charge.rally,1);
  assert.ok(first.acted);assert.equal(issue(first,'rally'),null);
  const hurt=next(first);
  hurt.hp=22;hurt.poison=2;
  const second=next(hurt,'rally');
  assert.equal(second.hp,30);assert.equal(second.poison,0);
  assert.equal(second.charge.rally,0);
  assert.equal(issue(next(second),'rally'),null);
});

test('swapping jobs or changing a secondary cannot refill a spent spell or signature',()=>{
  let s=arena({active:'tempest'},'F6',{mire:'I6'});
  s=next(s,'tempest');
  assert.equal(s.charge.tempest,0);
  assert.equal(s.charge.rally,2);
  s=next(s);
  s=next(s,'lightning',enemy(s).at);
  const current=saved(s),charges=structuredClone(s.charge);
  for(const slots of [
    {job:'storm',trait:'reservoir',active:'rally'},
    {job:'saint',weapon:'sceptre',shield:'kite'},
    {job:'duelist',trait:'vault',weapon:'sabre',shield:'mirror',active:'tempest'}
  ]){
    s=configure(s,loadout(slots));
    assert.deepEqual(s.charge,charges);
    assert.ok(s.acted);
    assert.equal(s.at,current.at);
    assert.equal(s.hp,current.hp);
    assert.equal(s.turn,current.turn);
    assert.deepEqual(s.foes,current.foes);
    saved(s);
  }
  assert.deepEqual(targets(next(s),'tempest'),{});
});

test('Dawnblade and Ash sabre affect strikes independently of Gilt sceptre spell damage',()=>{
  for(const weapon of ['sword','sabre','sceptre']){
    const s=arena({weapon},'F6',{mire:'G6'});
    const blade=order(s,'strike','G6').events[0];
    const bolt=order(s,'lightning','G6').events[0];
    assert.equal(damage(blade,'mire'),weapon==='sabre'?10:8);
    assert.equal(damage(bolt,'mire'),weapon==='sceptre'?9:7);
  }
});

test('the sceptre boosts Sunburst splash and Ember impact without changing the later burn tick',()=>{
  const s=arena({job:'cantor',weapon:'sceptre'},'E6',{mire:'H6',extra:'G6'});
  const blast=order(s,'sunburst','H6').events[0];
  assert.equal(damage(blast,'mire'),8);
  assert.equal(damage(blast,'extra'),6);
  const fire=order(s,'ember','H6');
  for(const id of ['mire','extra'])assert.equal(damage(fire.events[0],id),2);
  const turn=order(fire.state,'end');
  for(const id of ['mire','extra']){
    const burn=turn.events.find(e=>e.kind==='burn'&&e.actor===id);
    assert.equal(damage(burn,id),3);
  }
});

test('Sun disk, Procession shield, Moon mirror and Crown Warden reduce the appropriate attacks',()=>{
  for(const [job,shield,spear,arrow] of [
    ['duelist','sun',6,3],['duelist','kite',4,3],['duelist','mirror',6,1],
    ['warden','sun',5,2],['warden','kite',3,2]
  ]){
    const kit={job,shield};
    const melee=arena(kit,'F6',{mire:'G6'});
    const ranged=arena(kit,'E6',{extra:'D3'});
    assert.equal(risk(melee),spear);
    assert.equal(damage(order(melee,'end').events.find(e=>e.kind==='spear')),spear);
    const arrows=order(ranged,'end').events;
    assert.equal(damage(arrows.find(e=>e.kind==='arrow')),arrow);
    assert.equal(damage(arrows.find(e=>e.kind==='poison')),2);
  }
  const blocked=arena({job:'warden',shield:'mirror'},'E6',{extra:'D3'});
  const safe=order(blocked,'end');
  assert.equal(damage(safe.events.find(e=>e.kind==='arrow')),0);
  assert.equal(safe.state.hp,blocked.hp);assert.equal(safe.state.poison,0);
  assert.ok(!safe.events.some(e=>e.kind==='poison'));
});

test('Riposte damages a parried foe and Ashen Mantle lets Mara hold burning planks',()=>{
  const s=arena({trait:'riposte'},'F6',{mire:'G6'});
  const armed=next(s,'parry');
  assert.equal(risk(armed),0);
  const result=order(armed,'end'),parry=result.events.find(e=>e.kind==='parry');
  assert.equal(damage(parry,'mire'),4);assert.equal(result.state.hp,s.max);
  assert.equal(enemy(result.state).hp,10);
  const burning=next(arena({trait:'fireproof'}),'ember','F6');
  assert.ok(burning.fire.F6);
  assert.equal(risk(burning),0);
  assert.equal(next(burning).hp,burning.max);
  const plain=next(arena(),'ember','F6');
  assert.equal(risk(plain),3);
});

test('Cantor extends all three elemental spells and Sunburst hits only the target and neighboring foes',()=>{
  const cantor=arena({job:'cantor'},'B6',{mire:'H6'}),plain=arena({},'B6',{mire:'H6'});
  for(const [key,at] of [['lightning','H6'],['ember','G6'],['frost','F5']]){
    assert.equal(reach(cantor,key),reach(plain,key)+1);
    assert.ok(targets(cantor,key)[at]);assert.ok(!targets(plain,key)[at]);
  }
  const s=arena({job:'cantor'},'E6',{mire:'H6',extra:'I6',thorn:'H2'});
  assert.ok(!targets(s,'sunburst').H2);
  const {events,state}=order(s,'sunburst','H6');
  assert.equal(damage(events[0],'mire'),6);
  assert.equal(damage(events[0],'extra'),4);
  assert.equal(damage(events[0],'thorn'),0);
  assert.equal(state.charge.sunburst,1);
});

test('Deep Chorus grants opening charges once, while Vigil keeps the lantern lit for five turns',()=>{
  const p=loadout({trait:'reservoir'}),plain=arena(),rich=start(p);
  const early=configure(arena(),p);
  for(const key of ['frost','ember','lightning']){
    assert.equal(rich.charge[key],plain.charge[key]+1);
    assert.equal(early.charge[key],rich.charge[key]);
  }
  assert.equal(rich.charge.lantern,plain.charge.lantern);
  const used=next(early,'frost','F5'),after=structuredClone(used.charge);
  assert.deepEqual(configure(configure(used,trained),p).charge,after);
  const late=next(plain,'frost','F5'),lateCharges=structuredClone(late.charge);
  assert.deepEqual(configure(late,p).charge,lateCharges);
  const moved=next(start(createProfile()),'move','E6');
  assert.deepEqual(configure(moved,p).charge,moved.charge);
  assert.deepEqual(configure(configure(early,trained),p).charge,early.charge);
  const rune=arena({trait:'reservoir'},'E3');
  assert.equal(next(rune,'move','F3').charge.lightning,rich.charge.lightning+1);
  let lit=next(arena({trait:'longlight'}),'lantern');
  assert.equal(lit.light,lit.turn+5);
  for(let turn=0;turn<4;turn++)lit=next(lit);
  assert.ok(lit.light);assert.equal(next(lit).light,0);
});

test('Duelist strides four tiles, Vault leaps from dry low ground and Lunge stops before its target',()=>{
  assert.equal(targets(arena({},'B6'),'move').F6,undefined);
  assert.deepEqual(targets(arena({job:'duelist'},'B6'),'move').F6,['B6','C6','D6','E6','F6']);
  assert.equal(issue(arena({},'B6'),'jump','D6'),null);
  assert.equal(next(arena({trait:'vault'},'B6'),'jump','D6').at,'D6');
  const s=arena({job:'duelist'},'F6',{mire:'H6'});
  const {events,state}=order(s,'lunge','H6'),lunged=events[0];
  assert.equal(lunged.kind,'lunge');assert.equal(lunged.from,'F6');
  assert.equal(lunged.to,'H6');assert.equal(lunged.landing,'G6');
  assert.deepEqual(lunged.path,['F6','G6']);
  assert.equal(state.at,'G6');assert.equal(damage(lunged,'mire'),10);
  assert.equal(state.charge.lunge,1);
  const blocked=arena({job:'duelist'},'F6',{mire:'H6',thorn:'G6'});
  assert.equal(issue(blocked,'lunge','H6'),null);
  const flooded={...s,turn:4};
  assert.equal(issue(flooded,'lunge','H6'),null);
});

test('a lethal Lunge onto the rune reports both Last Rites and rune healing in one impact',()=>{
  const s=arena({job:'duelist',trait:'mercy'},'E3',{mire:'G3'});
  s.hp=11;enemy(s).hp=10;
  const {events,state}=order(s,'lunge','G3');
  assert.equal(state.at,'F3');assert.equal(state.rune,true);
  assert.equal(state.charge.lightning,s.charge.lightning+1);
  assert.deepEqual(events[0].defeated,['mire']);
  assert.equal(state.hp,21);assert.equal(events[0].heal,state.hp-s.hp);
  assert.match(preview(s,'lunge','G3').note,/\+10 HP/);
});

test('counter previews include mitigation and Reprisal damage without charging Mara twice',()=>{
  function counter(slots){
    const s=arena(slots,'F6',{mire:'G6'});
    const forecast=preview(s,'counter').risk;
    const {events,state}=order(next(s,'counter'),'end');
    const e=events.find(e=>e.kind==='counter');
    assert.equal(forecast,damage(e));assert.equal(s.hp-state.hp,damage(e));
    assert.equal(enemy(s).hp-enemy(state).hp,damage(e,'mire'));
    return [damage(e),damage(e,'mire')];
  }
  assert.deepEqual(counter({job:'duelist'}),[3,7]);
  assert.deepEqual(counter({job:'warden'}),[2,7]);
  assert.deepEqual(counter({job:'duelist',shield:'kite'}),[1,7]);
  assert.deepEqual(counter({job:'warden',shield:'kite',trait:'vengeance'}),[0,10]);
});

test('Tempest Oracle amplifies lightning, Grounding protects only Mara and Tempest reaches distant foes',()=>{
  const storm=arena({job:'storm'},'F6',{mire:'G6',thorn:'H2',extra:'D3'});
  const dry=order(storm,'lightning','G6').events[0];
  assert.equal(damage(dry,'mire'),10);
  storm.turn=4;
  const wet=order(storm,'lightning','G6').events[0];
  assert.equal(damage(wet,'mire'),12);assert.equal(damage(wet),5);
  const protectedState=configure(storm,loadout({job:'storm',trait:'grounded'}));
  const safe=order(protectedState,'lightning','G6').events[0];
  assert.equal(damage(safe,'mire'),12);assert.equal(damage(safe),0);
  const {events,state}=order(protectedState,'tempest');
  assert.equal(damage(events[0],'mire'),10);
  assert.equal(damage(events[0],'extra'),6);assert.equal(damage(events[0],'thorn'),6);
  assert.equal(state.charge.tempest,0);
});

test('Deep Freeze crosses a third linked water tile without freezing dry stone',()=>{
  const plain=next(arena(),'frost','E5');
  const deep=next(arena({trait:'deepfreeze'}),'frost','E5');
  assert.ok(!plain.ice.H5&&deep.ice.H5);
  assert.ok(!deep.ice.F6&&!deep.ice.I5);
  assert.ok(targets(deep,'move').H5);
});

test('Sanctuary heals and absorbs exactly one hit, Saint recovers only between living turns',()=>{
  const s=arena({job:'saint'},'F6',{mire:'G6'});s.hp=15;
  const ward=next(s,'sanctuary');
  assert.equal(ward.hp,27);assert.equal(ward.ward,true);
  assert.equal(ward.charge.sanctuary,0);assert.equal(risk(ward),0);
  const first=next(ward);
  assert.equal(first.hp,29);assert.equal(first.ward,false);
  assert.equal(next(first).hp,25);
  const dying=arena({job:'saint'},'F6',{mire:'G6'});dying.hp=3;
  const lost=next(dying);
  assert.equal(lost.result,'loss');assert.equal(lost.hp,0);
});

test('an existing ward survives reassignment, stops the spear, then lets the arrow through',()=>{
  const s=arena({job:'saint'},'F6',{mire:'G6',extra:'D3'});
  const ward=next(s,'sanctuary');
  const reassigned=saved(configure(ward,loadout({job:'duelist',active:'sanctuary'})));
  assert.equal(reassigned.ward,true);assert.equal(reassigned.charge.sanctuary,0);
  const {state,events}=order(reassigned,'end');
  assert.equal(events.filter(e=>e.warded).length,1);
  assert.equal(events.find(e=>e.warded).attack,'spear');
  assert.equal(damage(events.find(e=>e.kind==='arrow')),3);
  assert.equal(state.hp,s.max-5);assert.equal(state.ward,false);
  assert.deepEqual(targets(state,'sanctuary'),{});
});

test('Purity prevents venom and Last Rites heals for each enemy defeated in a single cast',()=>{
  const clean=arena({job:'duelist',trait:'purity'},'E6',{extra:'D3'});
  const {events,state}=order(clean,'end');
  assert.ok(events.some(e=>e.kind==='arrow'));assert.ok(!events.some(e=>e.kind==='poison'));
  assert.equal(state.poison,0);assert.equal(state.hp,clean.max-3);
  const s=arena({job:'storm',trait:'mercy'},'F6',{mire:'G6',extra:'D3',thorn:'H2'});
  s.hp=18;enemy(s).hp=4;enemy(s,'extra').hp=5;
  const cast=order(s,'tempest');
  assert.deepEqual(new Set(cast.events[0].defeated),new Set(['mire','extra']));
  assert.equal(cast.state.hp,26);
});

test('a first win carries training and gear into a fresh, winnable replay with replenished signatures',()=>{
  const route='move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon';
  function clear(profile){
    let s=start(profile),earned=profile;
    for(const cmd of route.split(' ')){
      const answer=order(s,...cmd.split('.'));
      s=answer.state;earned=answer.events.reduce(reward,earned);
    }
    assert.equal(s.result,'win');assert.equal(s.at,'K6');
    return reward(earned,{kind:'win'});
  }
  const winner=clear(createProfile());
  const learned=train(train(winner,'riposte'),'rally');
  const kit=loadout({job:'duelist',trait:'riposte',active:'rally',weapon:'sabre',shield:'kite'},learned);
  const replay=restoreProfile(JSON.stringify(kit)),fresh=saved(start(replay));
  assert.equal(fresh.turn,1);assert.equal(fresh.hp,35);assert.equal(fresh.result,null);
  assert.equal(fresh.charge.rally,2);assert.equal(fresh.charge.lunge,2);
  assert.ok(targets(fresh,'rally').B6);
  const spent=next(fresh,'rally');
  assert.equal(spent.charge.rally,1);
  assert.equal(start(replay).charge.rally,2);
  const second=clear(replay);
  assert.ok(second.xp.duelist>0);
  assert.equal(second.xp.warden,winner.xp.warden);
  assert.deepEqual(second.learned,replay.learned);
});
