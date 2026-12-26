import {availableJobs} from './access.mjs';
import * as rules from '/varda/gear.mjs';
import {perkText,skillText} from '/v2/acts/kit.mjs';

// The atlas is in costume order, independent of the order jobs are earned.
const costumes = ['warden','cantor','ranger','duelist','mender','censer','scribe','lancer',
 'storm','saint','corsair','mason','founder','regent','dancer','stargazer'];
export function figure(id) {
 const cell=costumes.indexOf(id);
 return '<i class="j-figure" aria-hidden="true" style="background-position:'+((cell%4)*100/3)+'% '+(Math.floor(cell/4)*100/3)+'%"></i>';
}
export function jobPicker(campaign,camp,choice) {
 const p=campaign.profile, jobs=availableJobs(p,rules);
 const job=jobs.find(j=>j.id===choice)||rules.job(p.job);
 const current=job.id===p.job, rank=rules.rank(p,job.id);
 const xp=p.xp[job.id]||0, next=rules.rankSteps[rank], art=job.skills[0];
 const cards=jobs.map(j=>{
  const equipped=j.id===p.job;
  return '<button type="button" class="j-tile" data-act="choice" data-val="'+j.id+'" aria-pressed="'+(j===job)+'"'+(equipped?' aria-current="true"':'')+'>'+
    figure(j.id)+'<b>'+j.name+'</b><small>'+(equipped?'Equipped':'Rank '+rules.rank(p,j.id))+'</small></button>';
 }).join('');
 const progress=next?'<progress max="'+next+'" value="'+xp+'" aria-label="Job rank progress"></progress><span>'+(next-xp)+' JP to rank '+(rank+1)+'</span>':'<span>Max rank</span>';
 const summary='<section class="j-summary" aria-live="polite" aria-atomic="true"><div class="j-title">'+figure(job.id)+'<div><small>'+(current?'Current job':'Preview')+' · Rank '+rank+'</small><h3>'+job.name+'</h3></div></div>'+
  '<div class="j-progress">'+progress+'</div><p>'+(perkText(job.id)||job.perk)+'</p><p><strong>'+art.name+'</strong> '+(skillText(art.id)||art.description)+'</p></section>';
 return {
  html:'<div class="j-picker"'+(jobs.length===1?' data-single':'')+'><div class="j-heading">'+(jobs.length===1?figure(job.id):'')+'<h3>'+(jobs.length===1?'Current job':'Change job')+'</h3><span>'+jobs.length+' unlocked</span></div>'+
   '<div class="j-grid" role="group" aria-label="Unlocked jobs">'+cards+'</div>'+summary+'</div>',
  hint: jobs.length===1?'Earn JP in battle. More jobs open at rank 2.':current?'Choose a job to preview it.':'Applies to the next battle.',
  label: current?'Learn skills':'Equip '+job.name,
  train:current,
  run:current?null:()=>availableJobs(campaign.profile,rules).some(j=>j.id===job.id)&&camp.equip('job',job.id),
  done:job.name+' equipped.'
 };
}
