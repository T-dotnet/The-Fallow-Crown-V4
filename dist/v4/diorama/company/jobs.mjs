import {availableJobs} from './access.mjs';
import * as rules from '/varda/gear.mjs';
import {perkText,skillText} from '/v2/acts/kit.mjs';

import {icon} from '/shrine/icons.mjs';

// Each crest is the same one used in the illustrated job book.
export function crest(id) {
 return '<i class="j-crest" aria-hidden="true">'+icon('job-'+id)+'</i>';
}
export function jobPicker(campaign,camp,choice) {
 const p=campaign.profile, jobs=availableJobs(p,rules);
 const job=jobs.find(j=>j.id===choice)||rules.job(p.job);
 const current=job.id===p.job, rank=rules.rank(p,job.id);
 const xp=p.xp[job.id]||0, next=rules.rankSteps[rank], art=job.skills[0];
 const cards=jobs.map(j=>{
  const equipped=j.id===p.job;
  return '<button type="button" class="j-tile" data-act="choice" data-val="'+j.id+'" aria-pressed="'+(j===job)+'"'+(equipped?' aria-current="true"':'')+'>'+
    crest(j.id)+'<b>'+j.name+'</b><small>'+(equipped?'Equipped':'Rank '+rules.rank(p,j.id))+'</small></button>';
 }).join('');
 const progress=next?'<progress max="'+next+'" value="'+xp+'" aria-label="Job rank progress"></progress><span>'+(next-xp)+' JP to rank '+(rank+1)+'</span>':'<span>Max rank</span>';
 const summary='<section class="j-summary" aria-live="polite" aria-atomic="true"><div class="j-title">'+crest(job.id)+'<div><small>'+(current?'Current job':'Preview')+' · Rank '+rank+'</small><h3>'+job.name+'</h3></div></div>'+
  '<div class="j-progress">'+progress+'</div>'+
  (jobs.length===1&&next?'<div class="j-unlock"><strong>Two more jobs open at rank 2</strong>Finish a battle with Mara to keep the JP she earns. Moving earns 4 JP and attacking earns 8.</div>':'')+'<p>'+(perkText(job.id)||job.perk)+'</p><p><strong>'+art.name+'</strong> '+(skillText(art.id)||art.description)+'</p></section>';
 return {
  html:'<div class="j-picker"'+(jobs.length===1?' data-single':'')+'><div class="j-heading">'+(jobs.length===1?crest(job.id):'')+'<h3>Change job</h3><span>'+jobs.length+' unlocked</span></div>'+
   '<div class="j-grid" role="group" aria-label="Unlocked jobs">'+cards+'</div>'+summary+'</div>',
  hint: jobs.length===1?'Only Crown Warden is unlocked.':current?'Select a different job to preview it.':'Equip for the next battle.',
  label: current?'Learn skills':'Equip '+job.name,
  train:current,
  run:current?null:()=>availableJobs(campaign.profile,rules).some(j=>j.id===job.id)&&camp.equip('job',job.id),
  done:job.name+' equipped.'
 };
}
