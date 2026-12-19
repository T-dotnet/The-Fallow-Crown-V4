import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as shrine from './dist/shrine/jobs.mjs';
import * as company from './dist/varda/gear.mjs';
import {jobList,fittingLink} from './dist/shrine/armoury.mjs';
import {pathData,steps,pageFor} from './dist/shrine/job-paths.mjs';
import {skillText} from './dist/v2/acts/kit.mjs';

const all=jobList(company.jobs);
const index=id=>all.findIndex(j=>j.id===id);
const rows=raw=>pathData(all,company.restoreCompany(raw,raw.varda),'warden',company).roster;
const badges=all.filter(j=>j.secret);
test('Shared ancestors count once, with the highest rank and the exact remaining XP',()=>{
 const fresh=rows({});
 const target=index('corsair');
 const path=steps(fresh,target);
 assert.deepEqual(path.map(s=>[all[s.key].id,s.target,s.remaining]),[['warden',3,48],['ranger',3,48],['duelist',2,24]]);
 const partial=rows({xp:{warden:32,ranger:12}});
 const html=pageFor(partial,target);
 assert.match(html,/Training required · 76 XP/);
 assert.match(html,/Earn 16 more XP as Crown Warden/);
 assert.match(html,/Signature · Salt Ransom/);
 const trained=rows({xp:{warden:55,ranger:46,duelist:24}});
 assert.match(pageFor(trained,target),/Earn 2 more XP as Fen Ranger/);
 assert.ok(rows({xp:{warden:55,ranger:48,duelist:24}})[target].open);
});
test('Every job path is acyclic, progressive and leads to the rank requirements shown in the fitting',()=>{
 const list=rows({trophies:['bell','thresh']});
 for(const [i,job] of all.entries()){
  const path=steps(list,i);
  const xp={};
  assert.equal(path.length,new Set(path.map(s=>s.key)).size);
  for(const {key,target} of path){
   assert.notEqual(key,i);
   assert.ok(rows({xp,trophies:['bell','thresh']})[key].open,all[key].id);
   xp[all[key].id]=shrine.rankSteps[target-1];
  }
  assert.ok(rows({xp,trophies:['bell','thresh'],varda:['cistern']})[i].open,job.id);
 }
});
test('A hidden job stays anonymous in the diagram even after the first clue and reveals no signature early',()=>{
 for(const job of badges){
  const n=index(job.id);
  for(const trophies of [[],[job.secret.trophy]]){
   const list=rows({trophies}),target=list[n];
   const json=JSON.stringify(list)+list.map((_,i)=>pageFor(list,i)).join();
   assert.ok(!json.includes(job.name));
   assert.ok(!json.includes('"'+job.id+'"'));
   assert.equal(target.icon,'secret');assert.equal(target.sealed,true);
   assert.equal(target.signature,null);
   assert.deepEqual(target.skills,[]);
   assert.equal(steps(list,n).length>0,!!trophies.length);
   assert.ok(pageFor(list,n).includes(job.secret.verse));
   for(const skill of job.skills)assert.ok(!json.includes(skill.name));
  }
  const unlocked=rows({xp:Object.fromEntries(all.map(j=>[j.id,120])),trophies:[job.secret.trophy]});
  assert.equal(unlocked[n].name,job.name);assert.equal(unlocked[n].sealed,false);
  for(const skill of job.skills)assert.ok(pageFor(unlocked,n).includes(skill.name));
 }
});
test('The early roster links the public Regent to its story gate and keeps the active job independent',()=>{
 const p=shrine.createProfile(),before=structuredClone(p);
 const {selected,roster}=pathData(jobList(shrine.jobs),p,'censer',{...shrine,skillText});
 assert.equal(selected,index('censer'));
 assert.equal(roster.length,16);assert.equal(roster[index('regent')].sealed,true);
 assert.match(pageFor(roster,index('regent')),/Clear The Covered Wells in Act III/);
 assert.equal(roster[selected].signature.text,skillText(all[selected].skills[0].id));
 assert.equal(roster.filter(j=>j.worn).length,1);
 for(const [i] of roster.entries())assert.doesNotMatch(pageFor(roster,i),/undefined|NaN/);
 assert.deepEqual(p,before);
});

test('A partial company retains previous training even when an earlier job is still locked',()=>{
 const legacy={xp:{ranger:48,duelist:24}};
 const list=rows(legacy);
 assert.ok(!list[index('ranger')].open);
 assert.match(pageFor(list,index('warden')),/Rally comes with this job/);
 assert.match(pageFor(rows({trophies:['bell']}),index('founder')),/carry the extra healing/);
 assert.match(pageFor(list,index('corsair')),/Training required · 48 XP/);
 assert.match(pageFor(list,index('corsair')),/Rank saved/);
 const additional={...legacy.xp,warden:48};
 assert.ok(rows({xp:additional})[index('corsair')].open);
 for(const j of badges)assert.equal(rows({xp:{[j.id]:120}})[index(j.id)].xp,0);
});

test('Wardrobe links select the requested public outfit and can never reveal either secret job',()=>{
 const list=jobList(shrine.jobs);
 for(const j of all){
  const fragment='job-'+j.id;
  assert.equal(fittingLink(list,fragment),j.id==='regent'||j.secret?undefined:j.id);
  assert.equal(fittingLink(all,fragment),j.secret?undefined:j.id);
 }
 for(const source of [null,'','gear-hornblade','job-','job-unknown','job-__proto__','job-duelist/','job-<em>'])
  assert.equal(fittingLink(all,source),undefined);
});
