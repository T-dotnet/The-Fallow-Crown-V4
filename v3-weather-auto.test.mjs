import test from 'node:test';
import assert from 'node:assert/strict';
import {play} from './tools/qa/v3-weather.mjs';
import {board,rules} from './dist/v3/glassfen/field.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {autoOrder as capitalOrder} from './dist/varda/auto.mjs';
import {rules as capitalRules} from './dist/varda/combat.mjs';
import {board as capitalMap} from './dist/varda/maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules as lateRules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

// A small sample across the campaign. The opt-in QA runner plays all 37
// battles and the standalone demo under each weather pattern.
test('Auto completes wet-weather objectives without fire or supplies',()=>{
 const mill=campaignBoard('mill'),dye=capitalMap('dye'),rampart=survey('rampart');
 const results=[
  play('demo',board,rules,freshCompany(),'rain'),
  play('mill',mill,initiative(roadRules(mill)),freshCompany(),'storm'),
  play('dye',dye,capitalRules(dye,'2'),freshCompany(),'rain',capitalOrder),
  play('rampart',rampart,lateRules(rampart),{training:freshCompany()},'storm',nextOrder)
 ];
 for(const {win,key,log,error,boosted} of results){
  assert.ok(win,key+' '+error+' '+log.join(' | '));
  assert.ok(boosted>0,key+' uses lightning');
  assert.doesNotMatch(log.join(' '),/\b(ember|pyre|tonic|balm|salt|undo)\b/);
 }
 assert.ok(results[0].frozen>0);
});

const quarry=lateRules(survey('quarry'));
function position(sky,{active='',weatherVersion=1}={}){
 const training=active?{...freshCompany(),learned:[active],active}:freshCompany();
 const s=quarry.start({weatherVersion,training});
 s.sky=sky;
 // Compare the same firing position after a player has spent their move.
 const mara=s.units.find(u=>u.id==='mara');
 mara.moved=true;
 mara.ap=active?1:2;
 s.units.find(u=>u.id==='thorn').hp=14;
 return s;
}
function cast(s,expected){
 const before=structuredClone(s);
 const q=nextOrder(s,quarry);
 assert.deepEqual(s,before);
 assert.deepEqual(q,{order:expected,to:'C6'});
 assert.deepEqual(nextOrder(before,quarry),q);
 const forecast=quarry.preview(s,q.order,q.to);
 const out=quarry.apply(s,q.order,q.to);
 assert.ok(out.ok,out.reason);
 const hit=out.events.find(e=>e.order===expected).hits[0];
 if(s.weatherVersion===1)assert.deepEqual(hit,forecast.hits[0]);
 return hit;
}

test('Auto stops the aurochs in rain and takes the lethal lightning bonus in a storm',()=>{
 const rain=cast(position('rain'),'frost');
 assert.equal(rain.frozen,true);
 assert.equal(rain.dead,false);
 const storm=cast(position('storm'),'storm');
 assert.equal(storm.bonus,4);
 assert.equal(storm.dead,true);
});

test('Auto can spend the final AP on a learned ice or fire cast in the right weather',()=>{
 const ice=cast(position('rain',{active:'whiteout'}),'whiteout');
 assert.equal(ice.frozen,true);
 const heat=cast(position('heat',{active:'pyre'}),'pyre');
 assert.equal(heat.bonus,2);
 const soaked=position('storm',{active:'pyre'});
 assert.equal(nextOrder(soaked,quarry).order,'guard');
});

test('Legacy orders ignore the sky and retain the original targeting policy',()=>{
 const s=position('rain',{weatherVersion:0});
 assert.deepEqual(nextOrder(s,quarry),nextOrder({...s,sky:'heat'},quarry));
 const hit=cast(s,'ember');
 assert.equal(hit.bonus,undefined);
 assert.equal(hit.frozen,undefined);
});

test('The movement survey does not spend AP, focus or training charges',()=>{
 const s=quarry.start({weatherVersion:1,training:freshCompany()});
 s.sky='rain';
 const before=structuredClone(s);
 const q=nextOrder(s,quarry);
 assert.deepEqual(s,before);
 assert.deepEqual(q,nextOrder(before,quarry));
 assert.ok(quarry.apply(s,q.order,q.to).ok);
});
