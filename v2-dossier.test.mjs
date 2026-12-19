import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dossier} from './dist/v2/dossier.mjs';
import * as choir from './dist/v2/rules.mjs';
import * as shrine from './dist/v2/glassfen/board.mjs';
import * as glassfen from './dist/v2/glassfen/rules.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);
const field=(d,key)=>d.sections.flatMap(p=>p.rows).find(r=>r.label===key)?.value;
function campaign(id){
 const board=campaignBoard(id);
 return {board,rules:(board.boss?bossRules:roadRules)(board)};
}

test('Inspecting a companion uses their own command range and preserves undo',()=>{
 const s=choir.apply(choir.start(),'move','F7').state;
 const before=structuredClone(s);
 const d=dossier(s,'ivo');
 assert.equal(d.title,'Ivo');
 assert.match(d.subtitle,/Ranger/);
 assert.match(field(d,'Pin'),/2 Focus · Range 6/);
 assert.match(field(d,'Ember'),/2 Focus · Range 5/);
 assert.match(field(d,'Strike'),/Range 5/);
 const moves=choir.targets({...s,active:'ivo'},'move');
 assert.ok(field(d,'Movement').includes(moves.length+' reachable'));
 assert.match(field(dossier(s,'mara'),'Movement'),/Spent/);
 assert.deepEqual(s,before);
 assert.ok(choir.apply(s,'undo').ok);
});

test('A forecast reflects current HP, tile hazards, Focus and a stopped shot',()=>{
 const ctx={board:shrine,rules:glassfen};
 let s=glassfen.start();
 const original=unit(s,'ivo');
 s=glassfen.apply(s,'select','ivo').state;
 s=glassfen.apply(s,'move','C7').state;
 s=glassfen.apply(s,'pin','D3').state;
 s.ice.C7=2;
 const d=dossier(s,original,ctx);
 assert.equal(field(d,'Focus'),'1 / 3');
 assert.match(field(d,'Surface'),/Ice · 2 rounds/);
 assert.match(field(d,'Pin'),/Already acted/);
 assert.match(field(d,'Position'),/C7/);
 const hp=unit(glassfen.preview(s,'end').state,'ivo').hp;
 assert.equal(field(d,'If turn ends'),hp+' HP');
 const sentry=dossier(s,'extra',ctx);
 assert.equal(field(sentry,'Orders'),'Interrupted');
 assert.equal(field(sentry,'Aim'),undefined);
 assert.match(field(dossier(s,'thorn',ctx),'Fire'),/5 damage/);
});

test('The Knight, sealed bosses and exposed cores show distinct counters',()=>{
 const s=choir.start();
 assert.match(field(dossier(s,'knight'),'Bell seals'),/D4 and J4/);
 assert.match(field(dossier(s,'east'),'Linked bell'),/J4/);
 for(const id of ['bell','thresh']){
  const ctx=campaign(id),s=ctx.rules.start();
  const initial=dossier(s,'heart',ctx);
  assert.equal(field(initial,'Orders'),'Sealed');
  assert.ok(field(initial,'Break first').includes(unit(s,'hammer').name));
  const limb=dossier(s,'hammer',ctx);
  assert.equal(field(limb,'Attack'),s.intents[0].label);
  assert.equal(field(limb,'Power'),s.intents[0].power+' base damage');
  for(const part of ['hammer','censer','halo'])unit(s,part).hp=0;
  const exposed=ctx.rules.apply(s,'guard').state;
  assert.equal(field(dossier(exposed,'hammer',ctx),'Orders'),'Broken');
  assert.match(field(dossier(exposed,'heart',ctx),'Core'),/Cannot be interrupted/);
 }
});

test('Every campaign unit yields display-ready strings without changing the combat state',()=>{
 for(const id of campaignIds){
  const ctx=campaign(id),s=ctx.rules.start(),before=structuredClone(s);
  for(const u of s.units){
   const d=dossier(s,u,ctx);
   assert.equal(d.title,u.name);
   assert.ok(d.subtitle.includes(u.at));
   assert.equal(field(d,'Health'),u.hp+' / '+u.max+' HP');
   for(const p of d.sections){
    assert.ok(p.title&&p.rows.length);
    for(const {label,value} of p.rows){
     assert.ok(label&&typeof value==='string'&&value.length,id+' '+label);
     assert.doesNotMatch(value,/undefined|NaN|\[object/);
    }
   }
  }
  assert.deepEqual(s,before);
 }
});

test('A reachable foe shows exact strike damage and loses that forecast once the action is spent',()=>{
 const ctx={board:shrine,rules:glassfen},s=glassfen.start();
 unit(s,'mara').at='H6';
 const strike=glassfen.preview(s,'strike','I6');
 assert.ok(strike.ok);
 assert.equal(field(dossier(s,'mire',ctx),'Mara’s strike'),strike.events[0].hits[0].damage+' damage · '+unit(strike.state,'mire').hp+' HP left');
 assert.equal(field(dossier(strike.state,'mire',ctx),'Mara’s strike'),undefined);
});
