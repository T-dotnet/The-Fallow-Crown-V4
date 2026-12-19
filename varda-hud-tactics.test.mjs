import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {page,tactic} from './dist/varda/hud-pages.mjs';
import {warnings} from './dist/varda/hud.mjs';

function setup(id,edition='2'){
 const b=board(id),r=rules(b,edition),s=r.start({party:['torch','marshal']});
 const inspect=(who,short=false,state=s)=>page('details',{state},{},b,r,who,short);
 return {s,b,r,inspect};
}
const unit=(s,id)=>s.units.find(u=>u.id===id);
const first=s=>s.intents.find(i=>i.special);

for(const edition of ['1','2']){
 test('Act III V'+edition+' · announced orders agree across the card, forecast, markers and counters',()=>{
  for(const id of ids){
   const {s,b,r,inspect}=setup(id,edition);
   const before=structuredClone(s),notes=warnings(s,b);
   const forecast=page('forecast',{state:s},{},b,r);
   assert.equal(notes.orders.length,id==='lastkey'?2:1,id);
   for(const {i,title,tip,counter} of notes.orders){
    const card=inspect(i.actor);
    assert.ok(title.includes(i.label+' → '+i.to)&&title.includes(i.power+' base damage'));
    assert.ok(tip.includes(i.description)&&counter);
    assert.equal(notes.units[i.actor],tip);
    for(const html of [card,forecast]){
     assert.ok(html.includes(title)&&html.includes(i.description),id);
     if(i.device)assert.ok(html.includes(' · '+i.device),id);
     for(const at of i.tiles)assert.ok(html.includes('<span>'+at+'</span>'),at);
    }
    for(const at of [...i.tiles,i.device].filter(Boolean))assert.ok(notes.sites[at].includes(tip),at);
    assert.ok(card.indexOf('class="held"')<card.indexOf('Condition'));
    const short=inspect(i.actor,true);
    assert.ok(short.indexOf('class="held"')<short.indexOf('class="seats"'));
   }
   assert.deepEqual(s,before);
  }
 });

 test('Act III V'+edition+' · projections follow direct hits and forced movement, including mitigated damage',()=>{
  const {s,b,inspect}=setup('feast',edition);
  assert.match(inspect('extra'),/5 base damage.*If all pass · Mara −4 HP · Lida −5 HP · Marko −5 HP/);
  assert.match(inspect('mara'),/data-do="details" data-key="extra".*Freeze H9/);
  assert.match(warnings(s,b).units.mara,/Firewheel · row → H9/);
  unit(s,'mara').ward=true;
  assert.match(inspect('extra'),/If all pass · Mara warded/);
  const salvage=setup('salvage',edition);
  assert.match(salvage.inspect('extra'),/Marko −6 HP → H7/);
 });

 test('Act III V'+edition+' · Black Writ reports the change in Focus on the guarded ledger',()=>{
  const {s,inspect}=setup('witness',edition);
  const u=unit(s,'mara');
  Object.assign(u,{at:'G4',focus:3});
  assert.match(inspect('extra'),/Rent ledger · G4.*Mara −4 HP, −2 Focus/);
  Object.assign(u,{guard:true,focus:1});
  assert.match(inspect('extra'),/Mara guards, \+2 Focus/);
  assert.equal(u.focus,1);
 });

 test('Act III V'+edition+' · a stopped attack or a staggered advance has no stale damage or device warning',()=>{
  for(const [id,from,action,to] of [['feast','G9','frost','H9'],['dye','C6','frost','C3']]){
   const {s,b,r,inspect}=setup(id,edition),i=first(s);
   unit(s,'mara').at=from;
   const q=r.apply(s,action,to);
   assert.ok(q.ok,q.reason);
   const card=inspect(i.actor,false,q.state);
   assert.equal(warnings(q.state,b).orders.length,0);
   assert.doesNotMatch(card,/base damage|class="held"|Freeze H9|Seal or freeze/);
   assert.match(card,/Interrupted for this round|Staggered/);
  }
 });
}

test('The packet location follows its carrier and the declared chase stays fixed',()=>{
 const {s,b}=setup('courier');
 const i=first(s),aim=i.to;
 s.carrier='mara';
 const carrier=unit(s,'mara');
 assert.notEqual(i.device,carrier.at);
 const {at,counter,title,device}=tactic(s,i,b);
 assert.equal(at,carrier.at);
 assert.equal(device,'Packet · '+carrier.at);
 assert.equal(counter,'Pass the packet');
 assert.ok(title.includes('→ '+aim));
 carrier.hp=0;
 assert.equal(tactic(s,i,b).at,carrier.at);
 assert.equal(tactic(s,i,b).counter,'Leave the trail');
});

test('An old patrol or a finished encounter never reveals a new order',()=>{
 const {s,b,r,inspect}=setup('glass');
 s.tactics=1;
 r.turns.plan(s);
 assert.equal(warnings(s,b).orders.length,0);
 assert.doesNotMatch(inspect('extra'),/Prism shot|West mirror|class="held"/);
 delete s.tactics;
 assert.equal(warnings(s,b).orders.length,0);
 s.tactics=2;
 r.turns.plan(s);
 assert.equal(warnings(s,b).orders.length,1);
 s.result='win';
 assert.equal(warnings(s,b).orders.length,0);
 assert.doesNotMatch(inspect('extra'),/Prism shot|West mirror|class="held"/);
});
