import test from 'node:test';
import assert from 'node:assert/strict';
import {jobs as outfits,company,fittingHref} from './tools/cinema/dressing/portraits.mjs';
import {catalogue,renderCatalogue} from './tools/cinema/dressing/catalogue.mjs';
import guide from './tools/cinema/dressing/guide.mjs';
import {jobs,writ} from './dist/varda/gear.mjs';
import {perkText,signatureCost,skillText} from './dist/v2/acts/kit.mjs';

test('Every public outfit carries its V2 bonus, signature and both traits to the Wardrobe',()=>{
 assert.deepEqual(guide,catalogue());
 assert.equal(outfits.length,14);
 assert.equal(Object.keys(guide).length,outfits.length);
 for(const item of outfits){
  const id=item.id,j=jobs.find(j=>j.id===id),entry=guide[id];
  assert.equal(entry.bonus,perkText(id)||j.perk);
  assert.equal(entry.focus,id==='regent'?writ.cost:signatureCost(j.skills[0].id));
  assert.ok(entry.focus>0);
  assert.equal(entry.uses,j.skills[0].uses);
  assert.equal(entry.skills.length,3);
  assert.equal(entry.skills[0].name,item.detail);
  for(const [index,skill] of j.skills.entries()){
   assert.equal(skill.type,index?'trait':'active');
   assert.deepEqual(entry.skills[index],{name:skill.name,info:skillText(skill.id)||skill.description,jp:skill.cost});
  }
  const url=new URL(fittingHref(item));
  assert.equal(url.hash,'#job-'+id);
  assert.equal(url.pathname,id==='regent'?'/varda/':'/v2/jobs/');
  if(id==='regent')assert.equal(url.searchParams.get('screen'),'jobs');
 }
 for(const person of company)assert.equal(new URL(fittingHref(person)).hash,'');
});
test('The compiled public guide carries no secret title, skill, artwork key or clue',()=>{
 const source=renderCatalogue();
 assert.deepEqual(JSON.parse(source.split('export default ')[1].trim().slice(0,-1)),guide);
 assert.doesNotMatch(source,/import |\.\.\/|\bundefined\b/);
 let count=0;
 for(const j of jobs.filter(j=>j.secret)){
  count++;
  assert.ok(!source.includes('"'+j.id+'"'));
  for(const text of [j.name,j.secret.verse,j.secret.clue,...j.skills.map(s=>s.name)]){
   assert.ok(!source.includes(text));
  }
  assert.equal(new URL(fittingHref(j)).hash,'');
 }
 assert.equal(count,2);
});
