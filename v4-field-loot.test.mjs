import test from 'node:test';
import assert from 'node:assert/strict';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {rules as varda} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';

globalThis.document={documentElement:{dataset:{illumination:'v4',campaign:'true'}}};
const training=restoreCompany({gems:{mara:{weapon:'earth1',armor:'ice1'},ivo:{weapon:'earth1'}},
 materials:{hide:2,shield:1},party:['archer','mage'],roster:['archer','mage']});
test('Varda fits a stone once, increases strike damage and hands the setting to the expedition',()=>{
 const b=board('feast'),r=varda(b);
 function strike(gems){
  const s=r.start({...training,gems}),u=unit(s,'mara'),v=unit(s,'mire');
  u.at=b.cell(v.at).edges.find(q=>!s.units.some(x=>x.at===q));
  v.shieldState='broken';
  const out=r.apply(s,'strike',v.at);
  assert.ok(out.ok,out.reason);
  return v.hp-unit(out.state,'mire').hp;
 }
 assert.equal(training.gems.ivo.weapon,null);
 assert.ok(strike(training.gems)>strike(null));
});
for(const id of ['rampart','seedvault','daybreak','mooring','quarry']){
 test(id+' · legal theft and shield breaks spend AP, respect target state and preserve the original',()=>{
  const b=survey(id),r=rules(b),s=r.start(formation({},id,2));
  const a=unit(s,'mara'),part=unit(s,'left')||unit(s,'mire'),purse=s.units.find(u=>u.purse);
  for(const [action,target] of [['steal',purse],['sunder',part],['steal',part]]){
   a.at=b.cell(target.at).links.find(q=>!s.units.some(u=>u.at===q));
   if(action==='steal'&&target===part)part.hp--;
   const pre=r.preview(s,action,target.at);
   assert.ok(pre.tiles.includes(target.at),pre.text);
   const out=r.apply(s,action,target.at);
   assert.ok(out.ok,out.reason);
   assert.equal(unit(out.state,'mara').ap,1);
   assert.equal(s.loot.silver,0);
   if(action==='sunder')assert.equal(unit(out.state,part.id).shieldState,'broken');
   else assert.equal(out.state.loot[target===part?'shield':'silver'],target===part?1:12);
  }
  const beast=unit(s,'thorn');
  if(beast){
   a.at=beast.at;
   assert.equal(r.targets(s,'skin').length,0);
   beast.hp=0;
   const next=r.apply(s,'skin',a.at).state;
   assert.equal(next.loot.hide,1);
   assert.equal(next.loot.horn,id==='quarry'?1:0);
   assert.equal(r.targets(next,'skin').length,0);
  }
 });
}
test('Act V victory, epilogue, reopen and manual reload preserve the party and loot exactly once',()=>{
 const db=new Map(),memory={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 const open=()=>openBook(2,{memory,training});
 let book=open();
 assert.deepEqual(book.profile.gems,training.gems);
 assert.ok(book.write({...book.profile,goods:{boots:1},roster:['pilot'],party:['pilot']}));
 const initial=book.profile.silver;
 for(const id of ['mooring','rampart','seedvault','daybreak']){
  const r=rules(survey(id)),f=formation(book.profile,id,2),s=r.start(f);
  assert.ok(book.checkpoint(id,f,[],s));
  assert.ok(restore(open().raw.battles[id],r).loot);
  s.result='win';s.loot.silver=12;
  if(id==='mooring')Object.assign(s.loot,{blade:1,hide:1});
  if(id==='daybreak')s.loot.shield=1;
  assert.ok(book.checkpoint(id,f,[['end',null]],s));
  assert.ok(book.finish(id));
  book=open();
 }
 assert.equal(book.raw.screen,'epilogue');
 assert.equal(book.profile.training.xp.warden,96);
 assert.equal(book.profile.silver,initial+55+3*40+4*12);
 assert.deepEqual(book.profile.training.materials,{horn:0,shield:2,hide:3,blade:1});
 assert.equal(book.profile.goods.boots,1);
 assert.deepEqual(book.profile.party,['pilot']);
 assert.equal(book.profile.gems.mara.weapon,'earth1');
 assert.ok(book.equip('weapon','watchblade'));
 const expected=structuredClone(book.profile);
 assert.ok(book.save(0));
 assert.ok(book.visit('map','daybreak'));
 assert.deepEqual(open().profile,expected);
 assert.ok(book.load(0));
 assert.deepEqual(open().profile,expected);
});
