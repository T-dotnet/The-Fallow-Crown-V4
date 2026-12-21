import test from 'node:test';
import assert from 'node:assert/strict';
import {collection} from '../dist/v4/gallery/collection.mjs';
import {allGear,jobs,labels} from '../dist/varda/gear.mjs';
import {fieldArts} from '../dist/varda/plunder.mjs';
import {goods} from '../dist/lantern/economy.mjs';
import {gems} from '../dist/lantern/gems-core.mjs';
import {spoils} from '../dist/lantern/honours.mjs';
import {supplies} from '../dist/shrine/provisions.mjs';
import {companions} from '../dist/lantern/companions.mjs';
import {sets,rewardSlots} from '../dist/v3/heroic/rewards.mjs';
import {catalogue} from '../dist/v3/summons/catalogue.mjs';
import {chapters,contracts} from '../dist/lantern/story.mjs';
import {encounter} from '../dist/lantern/roster.mjs';
import {survey} from '../dist/lantern/survey.mjs';

test('V4 collection covers inventory, skills, summons and enemy techniques',async t=>{
 const records=await collection();
 const byCategory=category=>records.filter(r=>r.category===category);
 assert.equal(new Set(records.map(r=>r.category+'/'+r.id)).size,records.length);
 for(const r of records){
  assert.match(r.id,/^[a-z0-9-]+$/);
  assert.ok(r.group&&r.name&&r.description,r.id);
  assert.match(r.icon,/^<svg /);
  assert.doesNotMatch(r.icon,/sigil-info/);
  for(const [label,value] of r.details)assert.ok(label&&typeof value==='string'&&value.trim(),r.id);
 }
 for(const category of ['Items','Jobs','Arts'])t.diagnostic(category+' '+byCategory(category).length);
 const items=byCategory('Items').map(r=>r.name);
 const expected=[...allGear,...goods,...gems,...supplies].map(g=>g.name);
 expected.push(...Object.values(labels),...spoils.map(s=>s.relic),...sets.flatMap(s=>rewardSlots.map(slot=>s[slot])),'Tonic');
 assert.deepEqual(items.sort(),[...new Set(expected)].sort());
 assert.deepEqual(byCategory('Jobs').map(j=>j.id),jobs.map(j=>j.id));
 const arts=byCategory('Arts');
 for(const id of [...jobs.flatMap(j=>j.skills),...companions.flatMap(c=>c.arts),...fieldArts].map(a=>a.id).concat(catalogue.map(s=>s.order))){
  assert.ok(arts.some(r=>r.id===id),id);
 }
 const enemy=arts.filter(r=>r.group==='Enemy arts').map(a=>a.name);
 for(const c of [...chapters,...contracts,...sets]){
  for(const u of encounter(survey(c.id,!!c.weapon)).units.filter(u=>u.side==='enemy')){
   assert.ok(enemy.includes(u.technique),u.technique);
  }
 }
 for(const name of ['Damp arrow','Gilt sweep','Last Judgment','Last Measure','Prism shot','Royal decree','Double quake','Crown vortex','Spark']){
  assert.ok(enemy.includes(name),name);
 }
 t.diagnostic('Enemy arts '+enemy.length);
});
