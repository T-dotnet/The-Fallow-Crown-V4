import {test} from 'node:test';
import assert from 'node:assert/strict';
import {autoOrder} from './dist/shrine/autoplay.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import * as glassfen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as thresh from './dist/shrine/thresher-rules.mjs';
import {roadIds} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterIds} from './dist/shrine/winter-boards.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';

const table=(ids,load)=>Object.fromEntries(ids.map(id=>[id,load(id)]));
const encounters={glassfen,...table(roadIds,roadRules),bell,...table(winterIds,winterRules),thresh};
function play(rules,initial){
 let s=initial;
 const orders=[];
 for(let i=0;i<100&&!s.result;i++){
  const before=structuredClone(s);
  const choice=autoOrder(s);
  assert.deepEqual(s,before,'Forecast changed the live battle');
  assert.ok(choice,'No order before battle ended');
  const {id,tile}=choice;
  assert.ok(rules.targets(s,id)[tile],'Illegal '+id+' at '+tile);
  assert.ok(!id.startsWith('use-'),'Spent a supply');
  const {state}=rules.issue(s,id,tile);
  if(state.turn!==s.turn)assert.equal(id,'end');
  assert.deepEqual(state.bag,initial.bag);
  s=state;orders.push(id);
 }
 assert.equal(s.result,'win','Stopped at '+s.at+' on turn '+s.turn);
 assert.equal(autoOrder(s),null);
 return {s,orders};
}

for(const [id,rules] of Object.entries(encounters)){
 test('V1 auto battle completes '+id+' with the starting Warden and no supplies spent',()=>{
  const {s,orders}=play(rules,rules.start(createProfile()));
  assert.ok(orders.includes('end'));
  if(id==='honey'||id==='ferry')assert.ok(s.turn<9);
  if(id==='gate')assert.equal(s.held,2);
  if(id==='saltroad')assert.equal(s.halts,3);
  if(id==='archive')assert.ok(s.ledger);
  if(s.boss)assert.ok(s.foes.every(f=>!f.hp));
 });
}

test('An interrupted watch resumes from the actual positions and commands the whole company',()=>{
 const rules=roadRules('ford'),party=['archer','mage'];
 let s=rules.start({...createProfile(),party,roster:party});
 const moved=Object.keys(rules.targets(s,'move-archer'))[0];
 s=rules.issue(s,'move-archer',moved).state;
 const saved=rules.restore(structuredClone(s));
 assert.deepEqual(autoOrder(saved),autoOrder(s));
 const {orders}=play(rules,saved);
 for(const id of party)assert.ok(orders.includes('art-'+id));
});

test('The millwright, ice scout, healer and ferryman can act during auto battle',()=>{
 for(const [id,party] of [['bell',['smith','scout']],['ford',['guard','healer']]]){
  const rules=encounters[id];
  const s=rules.start({...createProfile(),party,roster:party});
  s.hp-=8;
  const {orders}=play(rules,s);
  for(const recruit of party)assert.ok(orders.includes('art-'+recruit));
 }
});

test('A Cantor can stop the mill and clear the levy without getting trapped in a dodge loop',()=>{
 const rules=encounters.mill;
 const {s}=play(rules,rules.start({...createProfile(),job:'cantor'}));
 assert.ok(s.braked&&s.foes.every(f=>!f.hp));
});

test('Take a legal mission action immediately and leave a finished battle alone',()=>{
 const s=glassfen.start(createProfile());
 s.at='K6';s.moved=true;
 assert.deepEqual(autoOrder(s),{id:'beacon',tile:s.at});
 assert.equal(autoOrder({...s,result:'loss'}),null);
 assert.equal(autoOrder(null),null);
});
