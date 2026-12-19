import test from 'node:test';
import assert from 'node:assert/strict';
import * as shrine from './dist/shrine/jobs.mjs';
import {jobShelf} from './dist/shrine/armoury.mjs';
import {perkText,skillText} from './dist/v2/acts/kit.mjs';
import {jobs,restoreCompany} from './dist/varda/gear.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {verifiedTraining} from './dist/lantern/training.mjs';
import {fittingFor} from './dist/lantern/jobs.mjs';

const hidden=jobs.filter(j=>j.secret);
const words=html=>[...html.matchAll(/data-entry="j\d+"[^>]*data-words="([^"]*)"/g)].map(m=>m[1]);
function directory(host,raw,tab){
 if(host==='v1'||host==='v2'){
  const api=host==='v2'?{...shrine,perk:perkText,skillText}:shrine;
  const p=shrine.restoreProfile(raw);
  return jobShelf(host,p,shrine.jobs,p.job,tab==='skills',api);
 }
 const profile=restoreCompany(raw,['cistern']);
 const p=host===3?profile:verifiedTraining(profile);
 const fitting=host===3?undefined:fittingFor({act:host,book:{profile:{training:p}}});
 const ui=vestry({fitting,start:tab,link:id=>id,go:(_,body)=>body,press:(_op,_id,body)=>body});
 return ui.render(p);
}

for(const host of ['v1','v2',3,4,5])test('Job search '+host+' · match the skill details and hide unearned schools',()=>{
 const xp=Object.fromEntries(jobs.map(j=>[j.id,160]));
 for(const tab of ['jobs','skills']){
  for(const trophies of [[],['bell'],['thresh'],['bell','thresh']]){
   const html=directory(host,{xp,trophies},tab),rows=words(html);
   assert.equal(rows.length,jobs.length);
   const chorus=rows.find(s=>s.includes('Deep Chorus'));
   assert.ok(chorus.includes(host==='v1'?shrine.skill('reservoir').description:skillText('reservoir')));
   assert.equal(chorus.includes('Focus'),host!=='v1');
   if(typeof host==='number')assert.ok(rows.some(s=>s.includes('Royal Writ Heal each living ally')));
   for(const job of hidden){
    const earned=trophies.includes(job.secret.trophy);
    assert.equal(html.includes(job.name),earned,job.name);
    for(const skill of job.skills){
     assert.equal(html.includes(skill.name),earned,skill.name);
     const description=(host!=='v1'&&skillText(skill.id))||skill.description;
     assert.equal(rows.some(row=>row.includes(description)),earned,description);
    }
   }
  }
  // Winning the battle reveals a clue, never the name, until both rank
  // requirements have also been met. Even stale equipped skills stay hidden.
  const old=directory(host,{job:'dancer',active:'polestar',trait:'axis',learned:['polestar','axis'],
   trophies:['bell','thresh']},tab);
  for(const job of hidden){
   for(const name of [job.name,...job.skills.map(s=>s.name)])assert.ok(!old.includes(name),name);
  }
 }
});
