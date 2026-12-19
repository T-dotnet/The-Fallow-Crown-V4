import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell} from './dist/shrine/glassfen-board.mjs';
import {start,issue,preview,targets,restore,cover,describe,wet,weather} from './dist/shrine/rules.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {createProfile,equip,train,reward,jobs} from './dist/shrine/jobs.mjs';
import {group} from './dist/shrine/forge.mjs';
import {elements} from './dist/shrine/elements.mjs';

function veteran(){
 let p=createProfile();
 for(const role of jobs){
  p=equip(p,'job',role.id);
  for(let i=0;i<8;i++)p=reward(p,{kind:'win',boss:true});
  for(const skill of role.skills)p=train(p,skill.id);
 }
 return equip(p,'job','warden');
}
const trained=veteran();
function kit(slots={},party=[]){
 let p={...trained,party,bag:{tonic:1,balm:1,salt:1}};
 for(const [slot,id] of Object.entries(slots)){
  p=equip(p,slot,id);assert.equal(p[slot],id);
 }
 return p;
}
function step(s,key,id){
 const order=issue(s,key,id);
 assert.ok(order,'Rejected '+key+' '+(id??s.at));
 return order.state;
}
function thaw(){
 let s=start(kit({},['mage']));s.foes=[];
 for(const text of ['move.E6','move-mage.D6','end','move.F6','end','ember.F6','end']){
  s=step(s,...text.split('.'));
 }
 assert.equal(weather(s).weather,'Storm');
 assert.equal(cover(s,'F6'),'Steam');
 return s;
}

test('Glassfen · Mara and Sela both displace steam along the entire new ice path',()=>{
 const fog=thaw();
 const mara=step(fog,'frost','F6'),sela=step(fog,'art-mage','F6');
 assert.deepEqual(mara.ice,sela.ice);
 assert.deepEqual(mara.steam,sela.steam);
 for(const id of ['E6','F6','G6']){
  assert.ok(mara.ice[id]);
  assert.equal(cover(mara,id),null);
  assert.match(describe(mara,id),/Ice/);
  assert.equal(wet(mara,id),false);
 }
 // Existing saves can carry old overlapping material layers.
 const old={...mara,steam:{...fog.steam}};
 assert.deepEqual(restore(JSON.stringify(old)),mara);
 const expired=step(step(mara,'end'),'end');
 assert.deepEqual(expired.ice,{});
 assert.equal(wet(expired,'F6'),true);
});

test('Glassfen · steam, rime, and expired surfaces use separate live geometry',()=>{
 const fog=thaw(),ice=step(fog,'frost','F6'),empty=step(step(ice,'end'),'end');
 const art={u:{},hidden:group()},draw=elements(art);
 const [solid,particles]=art.hidden.children;
 draw(fog,0);
 assert.ok(!solid.visible&&particles.visible);
 const mist=new Set(particles.geometry.attributes.surface.array);
 draw(ice,1);
 assert.ok(solid.visible&&particles.visible);
 assert.ok(!particles.geometry.attributes.surface.array.some(id=>mist.has(id)),'Ice kept drawing clouds');
 for(const mesh of [solid,particles]){
  const attributes=Object.values(mesh.geometry.attributes);
  assert.ok(attributes.every(a=>a.count===attributes[0].count&&a.array.every(Number.isFinite)));
 }
 draw(empty,2);assert.ok(!solid.visible&&!particles.visible);
 draw(ice,.1,true);
 assert.ok(solid.visible&&particles.visible);
 assert.equal(solid.material.uniforms.still.value,1);
 draw(ice,.2,false);assert.equal(solid.material.uniforms.still.value,0);
});

test('Glassfen · a ward absorbs its own blow without taking credit for Mara’s parry',()=>{
 let s=start(kit({},['guard']));
 s=step(s,'move','D6');s=step(s,'art-guard',s.at);
 assert.match(preview(s,'parry').note,/no trigger/);
 const first=issue(step(s,'parry'),'end').events.filter(e=>e.kind==='parry');
 assert.deepEqual(first.map(e=>[e.attack,e.warded]),[['arrow',true]]);
 const two=start(kit({},['guard']));
 two.at='F6';two.allies[0].at='C6';
 two.foes=two.foes.filter(f=>f.id!=='extra');
 two.foes[0].at='G6';two.foes[1].at='E6';
 const ward=step(two,'art-guard','F6');
 const actual=issue(step(ward,'parry'),'end').events.filter(e=>e.kind==='parry');
 assert.deepEqual(actual.map(e=>[e.attacker,!!e.warded]),[['mire',true],['thorn',false]]);
 assert.equal(preview(ward,'parry').note,actual[1].text);
});

test('Glassfen · Reprisal advertises the same counter damage that it deals',()=>{
 for(const amount of [7,10]){
  const s=start(kit(amount===10?{trait:'vengeance'}:{}));s.foes=[];
  assert.ok(preview(s,'counter').note.includes('deal '+amount+' back'));
  const ready=start(kit(amount===10?{trait:'vengeance'}:{}));
  ready.at='H6';ready.foes=ready.foes.slice(0,1);
  const event=issue(step(ready,'counter'),'end').events.find(e=>e.kind==='counter');
  assert.equal(event.damage.find(d=>d.id==='mire').amount,amount);
 }
});

test('Glassfen · defence forecasts include Last Rites and a rune reached by sidestepping',()=>{
 const counter=start(kit({trait:'mercy'}));
 counter.at='H6';counter.hp=11;counter.foes=counter.foes.slice(0,1);counter.foes[0].hp=4;
 const blow=issue(step(counter,'counter'),'end').events[0];
 const reaction=preview(counter,'counter');
 assert.equal(reaction.remainingHp,13);
 assert.equal(reaction.risk,2);
 assert.equal(reaction.note,blow.text);
 assert.match(reaction.note,/Last Rites \+4 HP/);
 const dodge=start(kit());
 dodge.at='E3';dodge.hp=11;dodge.foes=dodge.foes.slice(0,1);dodge.foes[0].at='D3';
 const evade=preview(dodge,'dodge');
 const stepAside=issue(step(dodge,'dodge'),'end').events[0];
 assert.equal(evade.remainingHp,17);
 assert.match(evade.note,/sidestep to F3/);
 assert.match(evade.note,/\+6 HP · \+1 lightning/);
 assert.ok(evade.note.includes(stepAside.text));
});

test('Glassfen · Vesperbrand and Last Rites show one capped healing total',()=>{
 for(const hp of [11,30,34,35]){
  const s=start(kit({trait:'mercy',weapon:'vesper'}));
  s.at='H6';s.hp=hp;s.foes[0].hp=6;
  const amount=Math.min(6,s.max-hp);
  const cast=issue(s,'strike','I6');
  assert.equal(cast.state.hp,hp+amount);
  assert.equal(cast.events[0].heal??0,amount);
  const note=preview(s,'strike','I6').note;
  assert.deepEqual(note.match(/\+\d+ HP/g)??[],amount?['+'+amount+' HP']:[]);
 }
});

test('Glassfen · the Heart Reliquary suppresses a false burn but keeps other hazards',()=>{
 const s=start(kit({shield:'reliquary'}));s.foes=[];s.at='F6';s.poison=1;
 const fire=step(s,'ember','F6');
 assert.equal(preview(fire,'end').risk,2);
 const round=issue(fire,'end');
 assert.equal(round.state.hp,33);
 assert.deepEqual(round.events.map(e=>e.kind),['poison']);
 assert.ok(round.state.fire.F6);
});

test('Glassfen · lethal conduction and a lit beacon stop all later orders and persist',()=>{
 const s=start(kit({},['mage']));s.turn=4;s.at='F6';s.hp=4;
 s.foes[0].at='G6';s.foes[0].hp=8;
 Object.assign(s.allies[0],{at:'E6',hp:3});
 const forecast=preview(s,'lightning','G6');
 assert.equal(forecast.risk,4);assert.match(forecast.warning,/Lethal/);
 assert.equal(forecast.lethal,true);assert.equal(forecast.remainingHp,0);
 assert.equal(forecast.allyRisk[0].lethal,true);
 const lost=step(s,'lightning','G6');
 assert.equal(lost.result,'loss');assert.equal(lost.allies[0].hp,0);
 const last=start(kit());last.at='K6';last.poison=1;last.hp=1;
 assert.match(preview(last,'end').warning,/Lethal/);
 assert.equal(preview(last,'end').lethal,true);
 assert.equal(preview(last,'beacon').risk,0);
 assert.equal(preview(last,'beacon').lethal,false);
 assert.equal(preview(last,'beacon').remainingHp,1);
 const won=step(last,'beacon');assert.equal(won.result,'win');
 for(const result of [won,lost]){
  assert.deepEqual(restore(JSON.stringify(result)),result);
  for(const key of ['end','beacon','move','art-mage','rally','use-tonic']){
   assert.equal(preview(result,key),null);assert.equal(issue(result,key),null);
  }
 }
});

test('Preview distinguishes damage from final health, including healing and a missed ferry deadline',()=>{
 const saint=start(kit({job:'saint'}));saint.foes=[];saint.hp=11;saint.poison=1;
 const forecast=preview(saint,'sanctuary');
 assert.equal(forecast.risk,2);
 assert.equal(forecast.remainingHp,23);
 assert.equal(forecast.lethal,false);
 const ferry=roadRules('ferry'),s=ferry.start();
 s.turn=8;
 for(const foe of s.foes)foe.hp=0;
 const [tile]=Object.keys(ferry.targets(s,'move'));assert.ok(tile);
 for(const plan of [ferry.preview(s,'move',tile),ferry.preview(s,'end')]){
  assert.equal(plan.lethal,true);assert.match(plan.warning,/ninth bell/);
  assert.equal(plan.remainingHp,s.hp);assert.equal(plan.risk,0);
 }
});

test('Glassfen · command and companion previews agree with the next round through a second flood',()=>{
 let checks=0;
 for(const turn of [1,3,4,6,7,9,10,12,13,16]){
  const s=start(kit({job:'duelist',active:'sunburst'},['mage','healer']));
  s.turn=turn;s.at='E6';s.hp=23;
  Object.assign(s.allies[0],{at:'D6',hp:8});
  Object.assign(s.allies[1],{at:'C6',hp:10});
  s.foes[0].at='G6';
  const before=structuredClone(s);
  for(const key of ['move','jump','lantern','parry','counter','dodge','ember','lightning','frost',
   'lunge','sunburst','move-healer','move-mage','art-mage','art-healer','use-balm','end']){
   const ids=Object.keys(targets(s,key));
   if(!ids.length)continue;
   const id=ids[(turn+key.length)%ids.length],plan=preview(s,key,id),order=issue(s,key,id);
   const next=key==='end'||order.state.result?null:issue(order.state,'end');
   const sequence=order.events.concat(next?.events??[]);
   const outcome=next?.state??order.state;
   assert.equal(plan.lethal,outcome.result==='loss');
   assert.equal(plan.remainingHp,outcome.hp);
   const damage=id=>sequence.flatMap(e=>e.damage).reduce((sum,d)=>sum+(d.id===id?d.amount:0),0);
   assert.equal(plan.risk,damage('mara'));
   for(const a of s.allies){
    const threat=plan.allyRisk.find(r=>r.id===a.id);
    assert.equal(threat?.amount??0,damage(a.id));
    assert.equal(threat?.lethal??false,sequence.some(e=>e.defeated.includes(a.id)));
   }
   for(const e of sequence){
    assert.ok(e.text&&!e.text.endsWith(' · '));
    assert.ok(e.tiles.every(t=>cell(t)));
    const live=[e.frame,...e.frame.allies,...e.frame.foes].filter(u=>u.hp);
    assert.equal(new Set(live.map(u=>u.at)).size,live.length);
   }
   assert.deepEqual(restore(JSON.stringify(order.state)),order.state);
   checks++;
  }
  assert.deepEqual(s,before);
 }
 assert.ok(checks>100);
});
