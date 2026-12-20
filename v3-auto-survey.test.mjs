import test from 'node:test';
import assert from 'node:assert/strict';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const attacks=['strike','pin','frost','ember','storm','hook','whiteout','pyre','tempest','polestar'];
const spells=(r,s)=>r.menu(s).filter(o=>attacks.includes(o.id));
const active=s=>s.units.find(u=>u.id===s.active);
const profile={weatherVersion:1,spiritVersion:1};

test('Auto surveys the Crown Dam once per decision, with no full menu or board scan per landing',()=>{
 const b=survey('daybreak');
 let distances=0,menus=0;
 const r=rules({...b,dist:(...xs)=>{distances++;return b.dist(...xs)}});
 const s=r.start({...profile,training:{job:'warden'}});
 const steps=r.targets(s,'move').length;
 assert.ok(steps>30);
 distances=0;
 const before=structuredClone(s);
 const choice=nextOrder(s,{...r,menu:state=>{menus++;return r.menu(state)}});
 assert.equal(menus,1);
 assert.ok(distances<steps*b.cells.length/2,'Shared firing sites should avoid testing the board from each landing');
 assert.deepEqual(choice,{order:'move',to:'H5'});
 assert.deepEqual(s,before);
 assert.ok(r.apply(s,choice.order,choice.to).ok);
});

test('Every projected shot matches the real menu after moving, including channels, charges and range bonuses',()=>{
 const verified=new Set();
 // Use real menu entries and movement transactions, including an old
 // untrained deck and a trained caster with one AP left after moving.
 for(const [id,heroic,seat,sky,training] of [
  ['quarry',false,0,'clear',undefined],
  ['firebird',false,0,'heat',{job:'storm',active:'pyre',learned:['pyre']}],
  ['quarry',false,0,'rain',{job:'warden',active:'whiteout',learned:['whiteout']}],
  ['daybreak',true,0,'storm',{job:'cantor',active:'polestar',learned:['polestar']}],
  ['seedvault',false,1,'snow'],
  ['daybreak',true,2,'clear'],
  ['rimeway',false,1,'rain']
 ]){
  const b=survey(id,heroic),r=rules(b);
  const s=r.start({...profile,training,fielded:id==='rimeway'?['scout','mage']:['archer','mage']});
  s.sky=sky;s.active=s.units[seat].id;
  s.timeline=[s.active,...s.timeline.filter(key=>key!==s.active)];
  if(training?.active==='whiteout')active(s).ap=2;
  if(heroic){
   s.bells.push(b.wheels[0]);
   s.fire.G5=2;s.ice.G6=1;s.steam.G7=2;
  }
  const before=structuredClone(s);
  const choices=r.attackSurvey(s,spells(r,s));
  for(const q of r.targets(s,'move')){
   const out=r.apply(s,'move',q);
   assert.ok(out.ok);
   const moved=out.state;
   assert.equal(moved.active,s.active);
   const list=choices(active(moved));
   assert.deepEqual(list,spells(r,moved).filter(o=>o.enabled),id+' '+s.active+' '+q);
   for(const option of list){
    if(verified.has(option.id))continue;
    const tile=option.tiles[0],copy=structuredClone(moved);
    const cast=r.forecastCast(moved,option,tile),preview=r.preview(moved,option.id,tile);
    assert.deepEqual(cast.hits,preview.hits);
    assert.deepEqual(cast.tiles,preview.tiles);
    assert.deepEqual(moved,copy);
    verified.add(option.id);
   }
  }
  assert.deepEqual(s,before);
 }
 assert.deepEqual(verified,new Set(attacks));
});

test('A landing rune can fund an attack. Rain and an exhausted signature still prevent casts',()=>{
 const r=rules(survey('firebird'));
 const s=r.start({...profile,training:{job:'storm',active:'whiteout',learned:['whiteout']}});
 s.sky='rain';
 active(s).focus=1;
 active(s).uses.whiteout=0;
 const choices=r.attackSurvey(s,spells(r,s));
 assert.ok(!r.targets(s,'storm').length);
 const rune=r.apply(s,'move','H9').state;
 const list=choices(active(rune));
 assert.equal(active(rune).focus,2);
 assert.ok(list.some(o=>o.id==='storm'));
 assert.ok(!list.some(o=>o.id==='ember'||o.id==='whiteout'));
 assert.deepEqual(list,spells(r,rune).filter(o=>o.enabled));
});

test('Individual commands keep the full menu’s ranges, costs and reasons as the turn advances',()=>{
 for(const [id,heroic] of [['quarry',false],['firebird',false],['daybreak',true]]){
  const r=rules(survey(id,heroic));
  const s=r.start({...profile,training:{job:'warden'}});
  const destination=r.targets(s,'move').find(q=>r.stations(s).some(site=>r.near(q,site)))||r.targets(s,'move')[0];
  const moved=r.apply(s,'move',destination).state;
  const tired=structuredClone(moved);
  active(tired).ap=1;
  for(const state of [s,moved,tired]){
   const options=r.menu(state);
   for(const id of ['move','strike','use','frost','undo','guard']){
    const entry=options.find(o=>o.id===id);
    assert.deepEqual(r.option(state,id),entry);
    assert.deepEqual(r.targets(state,id),entry?.tiles||[]);
    if(entry&&!entry.enabled)assert.equal(r.preview(state,id).text,entry.reason);
   }
  }
 }
});
