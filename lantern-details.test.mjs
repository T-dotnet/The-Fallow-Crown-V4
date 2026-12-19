import test from 'node:test';
import assert from 'node:assert/strict';
import {details} from './dist/lantern/details.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board,ids} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {names} from './dist/lantern/story.mjs';
import {opposite} from './dist/lantern/gems-core.mjs';
import {spoils} from './dist/lantern/honours.mjs';

const cleared=[...ids,...finalIds];
const profile={cleared,gems:{mara:{weapon:'storm1',armor:'fire1'}},relics:{mara:'rampart',ivo:'daybreak',sela:'seedvault'}};
const text=html=>html.replace(/<[^>]+>/g,' ');

test('Inspecting any fighter leaves initiative, equipment and enemy plans untouched',()=>{
 let count=0;
 for(const id of cleared){
  const b=ids.includes(id)?board(id):finalBoard(id),r=rules(b),s=r.start(profile);
  const before=structuredClone(s);
  for(const u of s.units){
   const card=details(s,u.id,b,r);
   assert.doesNotMatch(card,/undefined|NaN|<button/);
   assert.ok(card.includes('<h2>'+u.name+'</h2>')&&card.includes(u.hp+' / '+u.max+' HP'));
   assert.ok(card.includes(u.tactic)&&card.includes(u.at));
   assert.ok(card.includes('<dt>Range</dt><dd>'+u.range+'</dd>'));
   if(u.side==='enemy'){
    assert.ok(card.includes('Weak to '+names[opposite[u.affinity]])&&card.includes('Resists '+names[u.affinity]));
    const intent=s.intents.find(i=>i.actor===u.id);
    if(intent){
     assert.ok(card.includes(intent.name));
     for(const at of intent.tiles)assert.ok(card.includes('<span>'+at+'</span>'));
    }
    if(u.egg)assert.ok(card.includes('Hatches in '+u.hatch));
   }else{
    assert.ok(card.includes('<dt>AP</dt><dd>'+u.ap+' / '+u.maxAP+'</dd>'));
    assert.ok(card.includes('<dt>Focus</dt><dd>'+u.focus+' / '+u.maxFocus+'</dd>'));
    for(const o of spoils)assert.ok(card.includes(o.label));
    for(const intent of s.intents.filter(i=>i.tiles.includes(u.at)))assert.ok(card.includes(intent.name));
   }
   count++;
  }
  assert.deepEqual(s,before);
 }
 assert.equal(count,45);
});

test('Live abilities and equipment reflect active gems, trophies, wards and spent summons',()=>{
 const b=finalBoard('daybreak'),r=rules(b),s=r.start(profile);
 const mara=unit(s,'mara');
 mara.ward=true;mara.guard=true;mara.hp-=8;
 const card=text(details(s,'mara',b,r));
 for(const phrase of ['Weapon · Violet Bell','Armour · Lamp Garnet','Relic · Rampart Clasp','Guarding','Ward','34 / 42 HP','Matching attacks ×1.5','Fire damage taken ×0.5','3 AP · 2 Focus'])assert.ok(card.includes(phrase),phrase);
 const used=r.apply(s,'bastion',mara.at);
 assert.ok(used.ok);
 assert.ok(!text(details(used.state,'mara',b,r)).includes('The Gatekeeper'));
 assert.match(text(details(used.state,'ivo',b,r)),/Crown of Dawn/);
 assert.match(text(details(used.state,'sela',b,r)),/Golden Sheaf/);
});

test('An airborne phoenix, fallen heroes and stale selections have distinct inspection states',()=>{
 const b=board('firebird'),r=rules(b),s=r.start();
 s.airborne=true;
 for(const id of ['left','boss','right'])assert.match(text(details(s,id,b,r)),/In flight · Out of reach/);
 unit(s,'ivo').hp=0;
 const fallen=text(details(s,'ivo',b,r));
 assert.match(fallen,/Fallen/);
 assert.doesNotMatch(fallen,/Orders/);
 assert.doesNotThrow(()=>details(s,'gone',b,r));
});
