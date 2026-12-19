import assert from 'node:assert/strict';
import test from 'node:test';
import {treasury,mountTreasury} from './dist/lantern/reliquary.mjs';
import {attach,echoes,previous,spoils} from './dist/lantern/honours.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board} from './dist/lantern/maps.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {panel} from './dist/lantern/hud-orders.mjs';

const complete={prior:previous.map(c=>c.order),cleared:spoils.map(c=>c.id)};

test('The reliquary lists every call in campaign order with its source, description and unlock state',()=>{
 assert.equal(typeof mountTreasury,'function');
 const locked=treasury({});
 assert.deepEqual(locked.map(o=>o.order),['vesna','harvest','deluge','veyrahour','summon','bastion','harbour','river']);
 assert.deepEqual(locked.map(o=>o.source.split(' · ')[0]),['I','II','III','III','IV','V','V','V']);
 assert.equal(locked.filter(o=>o.earned).length,0);
 const mixed=treasury({prior:['deluge','vesna','vesna'],cleared:['rampart','daybreak','unknown']});
 assert.deepEqual(mixed.filter(o=>o.earned).map(o=>o.order),['vesna','deluge','bastion','river']);
 assert.deepEqual(mixed.map(o=>o.effect),echoes.map(o=>o.effect));
 assert.equal(mixed.find(o=>o.order==='deluge').source,'III · The Winter Garden');
});

test('Every awarded relic can be worn, transferred, replaced or removed without duplicating it',()=>{
 for(const o of spoils){
  const locked={cleared:[],relics:{mara:o.id}};
  assert.ok(treasury(locked).every(x=>!x.owner));
  const profile={...complete,gems:{mara:{weapon:'storm1'}}};
  for(const h of ['mara','ivo','sela']){
   profile.relics=attach(profile,h,o.id);
   const items=treasury(profile).filter(x=>x.owner);
   assert.equal(items.length,1);
   assert.equal(items[0].id,o.id);
   assert.equal(items[0].owner,h);
   const hero=unit(rules(board('quarry')).start(profile),h);
   assert.equal(hero.relic,o.id);
  }
  profile.relics=attach(profile,'sela',spoils.find(x=>x.id!==o.id).id);
  assert.ok(treasury(profile).filter(x=>x.owner).every(x=>x.id!==o.id));
  profile.relics=attach(profile,'sela',null);
  assert.ok(treasury(profile).every(x=>!x.owner));
 }
});

test('The archive and Arts menu agree with the live price, preview and one-use rule for all eight summons',()=>{
 const r=rules(board('quarry')),state=r.start(complete),u=unit(state,state.active);
 const items=r.options(state),arts=items.filter(o=>o.group==='art');
 const book=panel({s:state,u,items,arts,pane:'arts'});
 for(const call of treasury(complete)){
  assert.ok(call.earned);
  const skill=arts.find(o=>o.id===call.order);
  assert.ok(skill.enabled);
  assert.equal(call.cost,skill.cost+' AP · '+skill.focus+' Focus');
  assert.ok(book.includes('data-do="'+call.order+'"')&&book.includes(call.effect));
  const preview=r.preview(state,call.order,u.at);
  assert.equal(preview.text,call.effect);
  const result=r.apply(state,call.order,u.at);
  assert.ok(result.ok);
  assert.ok(!result.state.calls.includes(call.order));
  assert.ok(state.calls.includes(call.order));
 }
});

test('A socketed basic strike names the relevant weakness or resistance and keeps the real damage',()=>{
 const b=board('quarry'),r=rules(b);
 for(const [id,label] of [['storm1','Weak to Storm'],['earth1','Resists Earth']]){
  const s=r.start({gems:{mara:{weapon:id}}}),u=unit(s,'mara');
  const enemy=unit(s,'thorn');
  u.at=b.cell(enemy.at).links[0];
  const items=r.options(s),current=items.find(o=>o.id==='strike');
  const targets=r.targets(s,current.id),target=enemy.at;
  const preview=r.preview(s,current.id,target),aim=panel({s,u,items,current,targets,rules:r,ui:{mode:'strike',target}});
  assert.ok(aim.includes(label));
  assert.ok(aim.includes('−'+preview.damage+' HP'));
 }
});
