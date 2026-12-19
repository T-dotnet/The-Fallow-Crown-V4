import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,field,seats,home} from './dist/shrine/basilica-board.mjs';
import {createProfile,equip,train,reward,jobs} from './dist/shrine/jobs.mjs';
import {
 start,configure,restore,weather,risk,wet,cover,foeAt,reach,describe,
 targets,issue,preview,sealed,threat
} from './dist/shrine/boss-rules.mjs';

const east='move.E6 lightning.F5 end move.H6 lightning.G5 end move.H4 strike.I4 end move.G3 lightning.C4 end move.G2 strike.F2 end strike.F2 end move.G3 strike.F3 end strike.F3 move.G2 end move.G3 strike.F3';
const west='move.F7 counter end move.E6 lightning.F5 end move.D4 strike.C4 end move.E2 strike.F2 end strike.F2 move.D3 end move.E3 lightning.I4 end move.E2 lightning.I4 end move.E3 strike.F3 end strike.F3 move.E2 end move.E3 strike.F3';
const byId=(s,id)=>s.foes.find(f=>f.id===id);
const lost=events=>events.flatMap(e=>e.damage).reduce((n,d)=>n+(d.id==='mara'?d.amount:0),0);
const commands=['move','jump','strike','bash','lightning','ember','frost','lantern','dodge','counter','parry','rally','lunge','sunburst','tempest','sanctuary','end','beacon'];
function veteran(slots){
 let p=createProfile();
 for(const j of jobs){
  p=equip(p,'job',j.id);
  for(let i=0;i<8;i++)p=reward(p,{kind:'win'});
  for(const s of j.skills)p=train(p,s.id);
 }
 for(const [slot,id] of Object.entries({job:'warden',...slots}))p=equip(p,slot,id);
 return p;
}
function play(line,s=start(createProfile())){
 const events=[];
 for(const text of line.split(' ')){
  const [key,id]=text.split('.');
  const before=structuredClone(s),warning=threat(s);
  const review=preview(s,key,id),step=issue(s,key,id);
  assert.deepEqual(s,before,'Order or preview modified the original');
  assert.ok(step&&review,'Illegal '+text+' from '+s.at+' on turn '+s.turn);
  assert.equal(review.risk,lost(step.events)+(key==='end'?0:risk(step.state)));
  for(const e of step.events){
   assert.ok(cell(e.from)&&cell(e.to)&&e.tiles.every(id=>cell(id)));
   assert.deepEqual(e.hits,e.damage.map(d=>d.id));
   assert.ok(e.damage.every(d=>cell(d.at)&&d.amount>0));
   assert.ok(e.frame?.boss);
   if(['slam','incense','toll','judgment'].includes(e.kind)){
    assert.equal(e.kind,warning.kind);
    assert.equal(e.actor,warning.part);assert.equal(e.part,e.actor);
    assert.equal(e.from,seats[e.part]);assert.equal(e.to,warning.at);
    assert.deepEqual(e.tiles,warning.tiles);
   }
  }
  s=step.state;events.push(...step.events);
  const saved=restore(JSON.stringify(s));
  assert.deepEqual(saved,s,'Save changed state after '+text);
  assert.deepEqual(threat(saved),threat(s),'Save shifted warning');
 }
 return {s,events};
}
function exposedHeart(at='G3',profile=createProfile()){
 const s=start(profile);
 for(const f of s.foes)if(f.id!=='heart')f.hp=0;
 s.turn=8;s.at=at;s.intent={part:'heart',at};
 return restore(s);
}

test('the basilica has four independent fixed targets, a sealed heart and a locked warning',()=>{
 const s=start();
 assert.equal(s.at,home);assert.equal(s.at,'F8');assert.equal(s.boss,true);
 for(const [key,id] of Object.entries(seats))assert.equal(foeAt(s,id).id,key);
 assert.ok(sealed(s));assert.match(describe(s,'F3'),/Sealed/);
 assert.equal(threat(s).kind,'slam');assert.equal(threat(s).at,'F8');
 assert.equal(threat(s).damage,10);assert.equal(risk(s),9);
 const moved=play('move.E6',s).s;
 assert.deepEqual(threat(moved),threat(s));
 assert.equal(risk(moved),0);
 for(const key of commands){
  for(const id of Object.keys(targets(s,key)))assert.ok(preview(s,key,id));
  for(const id of ['bad','__proto__','toString',null])assert.equal(issue(s,key,id),null);
 }
 assert.equal(issue(s,'beacon'),null);
 for(const t of field){
  if(foeAt(s,t.id))continue;
  const paths=targets({...s,at:t.id},'move');
  for(const path of Object.values(paths))for(let i=1;i<path.length;i++){
   assert.ok(cell(path[i-1]).links.includes(path[i]));
   assert.ok(!foeAt(s,path[i]));
   if(wet(s,path[i]))assert.ok(wet(s,path[0])&&path.length===2,'Only one-step wading is legal');
  }
 }
});

test('every threatened dry tile has an escape on foot before and during the flood',()=>{
 for(const source of Object.keys(seats))for(const turn of [1,4]){
  for(const t of field){
   const s=source==='heart'?exposedHeart():start();
   s.turn=turn;s.at=t.id;s.intent={part:source,at:t.id};
   if(foeAt(s,s.at)||wet(s,s.at))continue;
   const warning=threat(s);
   if(!warning.tiles.includes(t.id))continue;
   const escape=Object.keys(targets(s,'move')).find(at=>!warning.tiles.includes(at));
   assert.ok(escape,warning.name+' traps a fresh Warden at '+s.at);
   assert.equal(preview(s,'move',escape).risk,0);
  }
 }
});

test('a starter Warden can evade every warning, break all seals, dodge the beam and win in nine rounds',()=>{
 const {s,events}=play(east);
 assert.equal(s.turn,9);assert.equal(s.result,'win');assert.equal(s.hp,35);
 assert.deepEqual(events.flatMap(e=>e.defeated),['censer','hammer','halo','heart']);
 assert.equal(events.at(-1).kind,'ruin');assert.equal(events.at(-1).part,'heart');
 assert.equal(events.at(-1).actor,'heart');assert.equal(events.at(-1).from,'F3');
 assert.equal(events.at(-1).frame.result,'win');
 assert.ok(events.some(e=>e.kind==='judgment'));
 assert.equal(threat(s),null);assert.equal(risk(s),0);
 for(const key of commands)assert.deepEqual(targets(s,key),{});
 assert.deepEqual(events,play(east).events);
});

test('an alternate route counters the fist, takes the ring and incense, and wins from the west',()=>{
 const {s,events}=play(west);
 assert.equal(s.turn,10);assert.equal(s.result,'win');assert.equal(s.hp,18);
 assert.equal(s.rune,true);
 const counter=events.find(e=>e.kind==='counter');
 assert.equal(counter.actor,'mara');assert.equal(counter.attacker,'hammer');
 assert.equal(counter.attack,'slam');assert.equal(counter.origin,'C4');
 assert.equal(counter.from,'F7');assert.equal(counter.to,'C4');
 assert.deepEqual(counter.damage.map(d=>[d.id,d.amount]),[['hammer',7],['mara',4]]);
 assert.ok(events.some(e=>e.kind==='toll'&&e.hits.includes('mara')));
 assert.ok(events.some(e=>e.kind==='incense'&&e.hits.includes('mara')));
 assert.deepEqual(events.flatMap(e=>e.defeated),['hammer','halo','censer','heart']);
});

test('a sealed heart rejects direct attacks, propagation and a simultaneous last-seal Tempest',()=>{
 const kit=veteran({job:'storm',active:'sunburst',weapon:'sceptre'});
 const s=start(kit);s.at='E3';
 for(const key of ['strike','bash','lightning','ember','sunburst'])assert.equal(issue(s,key,'F3'),null);
 for(const f of s.foes)if(f.id!=='heart')f.hp=5;
 const {s:open,events}=play('tempest',s);
 assert.ok(!sealed(open));
 assert.equal(byId(open,'heart').hp,20);
 assert.ok(!events[0].tiles.includes('F3')&&!events[0].hits.includes('heart'));
 assert.equal(threat(open),null,'No surprise attack after destroying the source');
 const next=play('end',open).s;
 assert.equal(threat(next).kind,'judgment');
 assert.ok(targets(next,'strike').F3);
 assert.equal(issue(next,'tempest'),null);
});

test('the halo can be struck downhill from both bell towers or hit from range',()=>{
 for(const id of ['E2','G2']){
  const s=start();s.at=id;s.intent={part:'halo',at:id};
  assert.ok(!threat(s).tiles.includes(id));assert.equal(risk(s),0);
  assert.equal(reach(s,'lightning'),7);
  const hit=play('strike.F2',s);
  assert.equal(hit.events[0].damage[0].amount,10);
 }
 const ranged=start();ranged.at='D3';
 assert.equal(byId(play('lightning.F2',ranged).s,'halo').hp,5);
});

test('a shield bash breaks the windup without moving a limb and destruction removes future attacks',()=>{
 const s=start();s.at='D4';s.intent.at='D4';
 const staggered=play('bash.C4',s).s;
 assert.equal(foeAt(staggered,'C4').hp,11);assert.equal(threat(staggered),null);
 assert.equal(risk(staggered),0);
 const next=play('end',staggered);
 assert.ok(!next.events.length);assert.equal(threat(next.s).kind,'incense');
 byId(s,'hammer').hp=3;
 const dead=play('strike.C4 end',s).s;
 assert.equal(foeAt(dead,'C4'),undefined);assert.equal(threat(dead).part,'censer');
 const later=play('end end',dead).s;
 assert.equal(threat(later).part,'censer');
});

test('connected water powers both arms, ice cuts a channel, Grounding prevents self-damage',()=>{
 const s=start();
 const bolt=play('lightning.F5',s).events[0];
 assert.deepEqual(bolt.damage.map(d=>[d.id,d.amount]),[['hammer',5],['censer',5]]);
 const isolated={...s,ice:{G5:3}};
 assert.deepEqual(play('lightning.E5',isolated).events[0].hits,['hammer']);
 const exposed={...s,at:'F5'};
 assert.equal(play('lightning.E5',exposed).s.hp,30);
 const insulated=configure(exposed,veteran({job:'storm',trait:'grounded'}));
 const cast=play('lightning.E5',insulated);
 assert.equal(cast.s.hp,35);assert.deepEqual(cast.events[0].damage.map(d=>d.amount),[8,8]);
 const bridge=play('move.F6 frost.F5 end',s).s;
 assert.deepEqual(targets(bridge,'move').F4,['F6','F5','F4']);
 assert.ok(!wet(bridge,'F5'));
});

test('ice absorbs a marked incense sweep and melts to steam, then a dodge sidesteps the ring',()=>{
 const {s,events}=play('parry end frost.F8 end dodge end');
 const block=events.find(e=>e.kind==='parry');
 assert.equal(block.attacker,'hammer');assert.equal(block.attack,'slam');
 const flame=events.find(e=>e.kind==='incense');
 assert.equal(flame.frame.ice.F8,undefined);assert.equal(cover(flame.frame,'F8'),'Steam');
 const evade=events.find(e=>e.kind==='dodge');
 assert.equal(evade.attacker,'halo');assert.equal(evade.origin,'F2');
 assert.equal(evade.attack,'toll');assert.deepEqual(evade.path,['F8','F7']);
 assert.equal(s.hp,35);assert.equal(s.rune,true);
 assert.equal(weather(s).weather,'Storm');
});

test('fire can destroy a part before it attacks, and a crest of steam can block Judgment',()=>{
 const s=start();s.at='D4';s.intent.at='D4';byId(s,'hammer').hp=7;
 const burned=play('ember.C4 end',s);
 assert.equal(byId(burned.s,'hammer').hp,0);
 assert.ok(burned.events.some(e=>e.kind==='burn'&&e.defeated.includes('hammer')));
 assert.ok(!burned.events.some(e=>e.kind==='slam'));
 const final=exposedHeart();final.fire.G3=10;
 assert.equal(risk(final),15);
 const smoke=play('frost.G3',final).s;
 assert.equal(cover(smoke),'Steam');assert.equal(risk(smoke),0);
 assert.equal(risk({...smoke,light:10}),12);
});

test('the Font heals and recharges once, even after reloading and returning',()=>{
 const entered=play('end move.F7').s;
 assert.equal(entered.hp,34);assert.equal(entered.charge.lightning,4);
 assert.ok(entered.rune);
 const back=play('end move.F8 end move.F7',entered).s;
 assert.equal(back.charge.lightning,4);
 assert.ok(back.hp<34);
});

test('cross-job powers, shields and reaction traits survive save and equipment changes',()=>{
 const profile=veteran({job:'duelist',trait:'vengeance',shield:'kite',active:'sanctuary'});
 const s=start(profile);
 assert.equal(reach(s,'move'),4);
 assert.ok(targets(s,'sanctuary').F8);
 const answer=play('counter end',s);
 assert.equal(byId(answer.s,'hammer').hp,6);
 assert.equal(answer.s.hp,32);
 const ward=play('sanctuary',answer.s).s;
 assert.ok(ward.ward);assert.equal(ward.charge.sanctuary,0);
 const changed=configure(ward,veteran({job:'saint',trait:'fireproof'}));
 const after=play('end',changed);
 assert.ok(after.events.some(e=>e.warded&&e.attacker==='censer'));
 assert.equal(after.s.ward,false);assert.equal(after.s.charge.sanctuary,0);
 const caster=start(veteran({job:'cantor',trait:'reservoir',weapon:'sceptre'}));
 caster.at='E3';
 assert.equal(caster.charge.lightning,4);
 assert.equal(byId(play('sunburst.F2',caster).s,'halo').hp,4);
 const duelist=start(profile);duelist.at='C6';
 const lunge=play('lunge.C4',duelist);
 assert.equal(lunge.s.at,'C5');assert.equal(byId(lunge.s,'hammer').hp,6);
});

test('holding position can kill Mara, and a completed battle cannot accept orders',()=>{
 const {s,events}=play('end end end end end');
 assert.equal(s.result,'loss');assert.equal(s.hp,0);
 assert.deepEqual(events.at(-1).defeated,['mara']);
 assert.equal(events.at(-1).frame.result,'loss');
 assert.equal(threat(s),null);assert.equal(issue(s,'end'),null);
 assert.deepEqual(restore('corrupt'),start());
 const original=start();
 const forged=structuredClone(original);
 forged.foes[0].at='F7';forged.foes[0].name='other';forged.foes[3].hp=1;
 assert.deepEqual(restore(forged),original);
});
