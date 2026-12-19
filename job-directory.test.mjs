import test from 'node:test';
import assert from 'node:assert/strict';
import * as shrine from './dist/shrine/jobs.mjs';
import * as city from './dist/varda/gear.mjs';
import {jobList,jobShelf,gearShelf,requirements} from './dist/shrine/armoury.mjs';
import {gearText,perkText} from './dist/v2/acts/kit.mjs';
import {verifiedTraining} from './dist/lantern/training.mjs';

const count=(s,k)=>s.split(k).length-1;
const concealed=city.jobs.filter(j=>j.secret);
const directory=(p,tab='jobs')=>jobShelf('city',p,city.jobs,p.job,tab==='skills',{...city,perk:perkText});

test('Every armoury shows the same 14 public jobs and two mysteries in the same order',()=>{
 const all=city.jobs.map(j=>j.id);
 assert.equal(new Set(all).size,16);
 assert.equal(concealed.length,2);
 assert.deepEqual(jobList(shrine.jobs).map(j=>j.id),all);
 assert.deepEqual(jobList(city.jobs).map(j=>j.id),all);
 const signatures=city.jobs.map(j=>j.skills.find(s=>s.type==='active').id);
 assert.equal(new Set(signatures).size,16);
 assert.equal(new Set(city.jobs.flatMap(j=>j.skills.map(s=>s.id))).size,48);
 const profile=shrine.createProfile();
 for(const host of ['v1','v2']){
  const s=jobShelf(host,profile,shrine.jobs,'warden',false,shrine);
  assert.equal(count(s,'data-entry="j'),16);
  assert.equal(count(s,'data-arm-clue='),3);
  assert.match(s,/1 of 16 unlocked/);
  assert.match(s,/Covered Wells in Act III/);
 }
});

test('Neither the search index nor item explanations can spoil a hidden job or a signature',()=>{
 const p=city.restoreCompany({});
 const catalogue=directory(p)+directory(p,'skills')+
  ['weapon','shield'].map(slot=>gearShelf('city',p,city.allGear,slot,p[slot],true,{...city,text:gearText})).join('');
 for(const j of concealed){
  assert.ok(catalogue.includes(j.secret.verse));
  for(const key of [j.name,...j.skills.map(s=>s.name)])assert.ok(!catalogue.includes(key),key);
 }
 assert.equal(count(directory(p),'data-arm-clue='),2);
 for(const j of concealed){
  const q={...p,trophies:[j.secret.trophy]};
  const text=directory(q);
  assert.ok(!text.includes(j.secret.clue));
  assert.ok(!text.includes(j.name));
  assert.ok(text.includes(j.need.map(([k,r])=>city.job(k).name+' rank '+r).join(' + ')));
 }
});

test('A veteran keeps the whole roster, learned skills and chosen outfit entering the final acts',()=>{
 const bank=Object.fromEntries(city.jobs.map(j=>[j.id,200]));
 const p=city.restoreCompany({trophies:['bell','thresh'],xp:bank,jp:bank},['cistern']);
 const ready=directory(p);
 assert.equal(count(ready,'data-arm-clue='),0);
 assert.equal(count(ready,'data-filter="ready learn"'),16);
 assert.match(ready,/16 of 16 unlocked/);
 for(const j of city.jobs){
  const q=city.equip(city.train(p,j.skills[0].id),'job',j.id),r=verifiedTraining(q);
  assert.equal(r.job,j.id);
  assert.ok(r.learned.includes(j.skills[0].id));
  assert.equal(r.jp[j.id],200-j.skills[0].cost);
  assert.equal(requirements(r,j,city),'');
  assert.ok(ready.includes(j.name));
 }
});

test('Every gear slot compares its current bonus and the selected preview without changing a save',()=>{
 const p=city.restoreCompany({}),before=structuredClone(p);
 for(const g of city.allGear){
  const s=gearShelf('city',p,city.allGear,g.slot,g.id,true,city);
  assert.equal(count(s,'data-entry="g'),city.allGear.filter(i=>i.slot===g.slot).length);
  assert.equal(count(s,'aria-pressed="true"'),2);
  assert.ok(s.includes(city.item(p[g.slot]).description));
  assert.ok(s.includes(g.description));
  assert.equal(s.includes('Compare equipment'),g.id!==p[g.slot]);
 }
 assert.deepEqual(p,before);
});
