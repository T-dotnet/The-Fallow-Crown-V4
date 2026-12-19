import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readUnit,dossier} from './dist/shrine/dossier.mjs';
import {start,targets,issue} from './dist/shrine/encounter.mjs';
import {people} from './dist/shrine/director.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';

function battle(){
 const profile={...createProfile(),party:['archer','mage']};
 return {profile,s:start(profile)};
}
const fighter=(vm,id)=>people(vm.s).find(f=>f.id===id);
test('A dossier simulates the actual end phase for every fighter without spending an order',()=>{
 const vm=battle(),before=structuredClone(vm),future=issue(vm.s,'end').state;
 for(const u of people(vm.s)){
  const d=readUnit(vm,u,'Guard');
  assert.equal(d.hp,people(future).find(f=>f.id===u.id).hp);
  assert.equal(d.enemy,vm.s.foes.some(f=>f.id===u.id));
  const html=dossier(vm,u,'Guard');
  assert.ok(html.includes(u.name));
  assert.doesNotMatch(html,/undefined|NaN|\[object/);
 }
 const enemy=readUnit(vm,fighter(vm,'extra'),'Sentry');
 assert.match(enemy.forecast,/Advance to C3/);
 assert.match(enemy.forecast,/Venom/);
 assert.deepEqual(vm,before);
});
test('Equipment, active effects, ability uses and movement reflect current orders',()=>{
 const vm=battle();
 vm.s.poison=2;
 vm.s.charge.ember=1;
 const record=()=>readUnit(vm,fighter(vm,'mara'),'Warden');
 assert.ok(record().status.includes('Venom ×2'));
 assert.ok(record().rows.some(r=>r.title==='Dawnblade'));
 assert.ok(record().rows.some(r=>r.title==='Ember'&&r.detail.includes('1 left')));
 const mage=readUnit(vm,fighter(vm,'mage'),'Cantor');
 assert.equal(mage.stats[1].value,Object.keys(targets(vm.s,'move-mage')).length);
 assert.ok(mage.rows.some(r=>r.title==='Frost'&&r.detail.includes('freeze')));
 vm.s=issue(vm.s,'move','E6').state;
 assert.equal(record().stats[0].value,'Spent');
 assert.equal(record().stats[1].value,0);
 assert.equal(record().stats[2].value,'Ready');
});
