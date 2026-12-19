import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {candidates,newcomer} from './dist/varda/gear.mjs';
import {companionInfo} from './dist/v2/acts/kit.mjs';
import {bySeat,companions,companion,likeness,fielded,travellers,changeTraveller} from './dist/lantern/companions.mjs';
import {fieldParty} from './dist/lantern/village.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {unit,squad} from './dist/lantern/roster.mjs';
import * as errand from './dist/lantern/village-tactics.mjs';

const codes=companions.map(ally=>ally.recruit);
const clean=()=>({silver:550,roster:['mason'],party:['mason'],travellers:[],fielded:[]});
function change(p,...args){
 const before=structuredClone(p);
 const tx=changeTraveller(p,...args);
 assert.ok(tx.ok,tx.reason);assert.deepEqual(p,before);
 assert.deepEqual(tx.next.party,p.party);assert.deepEqual(tx.next.roster,p.roster);
 return tx.next;
}

test('Lantern retains every Varda identity, portrait, price and art, plus Sela’s Mend',()=>{
 assert.equal(codes.length,8);
 assert.deepEqual([...codes].sort(),candidates.map(c=>c.id).sort());
 assert.equal(new Set(companions.map(a=>a.id)).size,8);
 for(const {id:code,name,title,cost} of candidates){
  const before=newcomer(code)||companionInfo(code),now=companion(code);
  assert.equal(now.id,before.id);assert.equal(now,companion(now.id));
  assert.equal(now.name,before.name);assert.equal(now.fullName,name);
  assert.equal(now.role,title);assert.equal(now.cost,cost);
  assert.deepEqual(now.arts.filter(o=>o.id!=='mend').map(o=>o.id),before.arts.map(o=>o.id));
  assert.equal(likeness(now.id),now.portrait);
  if(now.portrait.startsWith('/'))assert.ok(existsSync(new URL('./dist'+now.portrait,import.meta.url)));
  else assert.match(now.portrait,/^data:image\/svg\+xml,/);
 }
 assert.equal(bySeat({},'mara').name,'Mara');
 assert.equal(bySeat({},'ivo').name,'Ivo');
 assert.equal(bySeat({},'sela').name,'Sela');
 assert.equal(likeness('mara'),'/shrine/art/mara.webp');
 assert.equal(likeness('__proto__'),'');
});

test('A legacy pair, a solo company, duplicate hires and malformed formations remain distinct',()=>{
 assert.deepEqual(fielded({}),['archer','mage']);
 assert.deepEqual(travellers({party:['pilot']}),['archer','mage']);
 assert.deepEqual(fielded({fielded:[]}),[]);
 assert.equal(bySeat({fielded:['guard']},'sela'),undefined);
 const p={travellers:['bad','healer','healer','guard','smith','__proto__'],fielded:['mage','guard','guard','smith','healer']};
 assert.deepEqual(travellers(p),['healer','guard','smith']);
 assert.deepEqual(fielded(p),['guard','smith']);
 const bad=clean();
 for(const args of [['deploy','marshal'],['switch'],['hire','ivo'],['hire','boss'],['swap','healer','mage']]){
  const tx=changeTraveller(bad,...args);assert.ok(!tx.ok&&tx.reason);assert.equal(tx.next,bad);
 }
 for(const silver of [20,-10,null,2.1,Infinity]){
  const p={...bad,silver};
  assert.equal(changeTraveller(p,'hire','scout').next,p);
 }
});

test('The inn hires into free places, supports an empty party, and leaves camp specialists on duty',()=>{
 let p=clean();
 for(const id of codes){
  const initial=p.silver;
  p=change(p,'hire',id);
  assert.equal(p.silver,initial-companion(id).cost);
  assert.equal(changeTraveller(p,'hire',id).next,p);
 }
 assert.deepEqual(p.travellers,codes);assert.deepEqual(p.fielded,['archer','mage']);
 assert.equal(changeTraveller(p,'deploy','smith').next,p);
 p=change(p,'swap','marshal','archer');p=change(p,'switch');
 assert.deepEqual(p.fielded,['mage','marshal']);
 p=change(p,'bench','mage');p=change(p,'bench','marshal');
 assert.deepEqual(p.fielded,[]);
 assert.deepEqual(squad(rules(board('kiln')).start(p)).map(u=>u.id),['mara']);
 const before=p.silver;
 p=change(p,'deploy','torch');p=change(p,'deploy','healer');
 assert.deepEqual(p.fielded,['torch','healer']);assert.equal(p.silver,before);
 const full=fieldParty(p,'smith');
 assert.equal(full.match(/data-op="inspect"/g).length,8);
 assert.equal(full.match(/data-op="replace"/g).length,2);
 assert.match(full,/Replace Lida/);assert.match(full,/Replace Ana/);assert.match(full,/Mill Hammer/);
 assert.match(fieldParty(p,'torch'),/Move Lida Wick to reserve/);
 const blank=fieldParty({...p,fielded:[]},'torch');
 assert.match(blank,/Deploy Lida/);assert.doesNotMatch(blank,/data-op="switch"/);
 assert.match(fieldParty({...clean(),silver:1},'torch'),/data-op="recruit"[^>]+disabled/);
});

test('Every member can occupy either gem seat on each story board and village request in either turn order',()=>{
 for(const b of [...ids,...villageIds].map(board).concat(finalIds.map(finalBoard))){
  const r=rules(b);
  for(const turnOrder of ['party',undefined])for(const [i,first] of codes.entries()){
   const second=codes[(i+1)%codes.length];
   const p={turnOrder,fielded:[first,second],travellers:codes,gems:{ivo:{weapon:'fire1'},sela:{armor:'ice1'}}};
   const s=r.start(p),heroes=squad(s);
   assert.deepEqual(heroes.map(h=>h.id),['mara',companion(first).id,companion(second).id]);
   assert.deepEqual(heroes.slice(1).map(h=>h.seat),['ivo','sela']);
   assert.deepEqual(heroes.slice(1).map(h=>h.at),b.party);
   assert.equal(heroes[1].weapon,'fire1');assert.equal(heroes[2].armor,'ice1');
   assert.equal(r.options(s).find(o=>o.id==='end').label,turnOrder?'End round':'End turn');
   for(const a of heroes.slice(1)){
    assert.equal(a.name,companion(a.recruit).name);assert.equal(a.kind,a.id);
    assert.ok(s.timeline.includes(a.id));
    const deck=r.options({...s,active:a.id}).filter(o=>o.group==='art');
    assert.deepEqual(deck.map(o=>o.id),companion(a.recruit).arts.map(o=>o.id));
    for(const o of deck)assert.ok(o.description.length>12&&o.range>=1&&o.focus>=1&&o.cost===2);
   }
  }
 }
});

test('Target lists enforce friend, distance, Focus, ward, solid ground and steam rules',()=>{
 const b=board('quarry'),r=rules(b);
 const ready=code=>{
  const s=r.start({fielded:[code],turnOrder:'party'});
  const actor=s.units[1];actor.at='C7';s.active=actor.id;
  return s;
 };
 for(const code of codes){
  const s=ready(code),a=unit(s,s.active);
  for(const o of companion(code).arts){
   if(['dressing','mend'].includes(o.id)){
    assert.deepEqual(r.targets(s,o.id),[]);a.hp--;
    assert.deepEqual(r.targets(s,o.id),[a.at]);a.hp++;
   }else if(o.id==='oath'){
    assert.ok(r.targets(s,o.id).includes(a.at));a.ward=true;
    assert.ok(!r.targets(s,o.id).includes(a.at));
   }else assert.ok(r.targets(s,o.id).includes('C6'),code+' '+o.id);
   a.focus=0;assert.deepEqual(r.targets(s,o.id),[]);a.focus=3;
   a.ap=1;assert.deepEqual(r.targets(s,o.id),[]);a.ap=3;
  }
 }
 const s=ready('mage');
 s.steam={C6:2,C7:2,C8:2};
 assert.ok(r.targets(s,'storm').includes('C8'));
 s.broken.push('C7');assert.ok(!r.targets(s,'storm').includes('C8'));
 s.fire={C8:2};assert.ok(r.targets(s,'frost').includes('C8'));
 s.broken.push('C8');assert.ok(!r.targets(s,'frost').includes('C8'));
});

test('Kiln rescue notices count the actual rescue party, including a lost ledge',()=>{
 const b=board('kiln'),s=rules(b).start({fielded:[]});
 s.buried=[b.apprentices[0]];s.bells=b.apprentices.slice(1);
 assert.match(errand.hint(b,s),/1 AP/);
 s.bells.push(b.goal);assert.equal(errand.interact(b,s,b.goal),'Vent open · 2 safe');
});
