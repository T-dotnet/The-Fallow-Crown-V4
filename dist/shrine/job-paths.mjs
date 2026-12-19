import {rankSteps} from './jobs.mjs';
import {icon} from './icons.mjs';

// The diagram can only see the public side of the fitting. In particular,
// a rumour has no job id, skill list, icon, links or search keywords.
export function pathData(jobs,p,selected,api){
 const roster=jobs.map((job,index)=>{
  const open=!job.capital&&api.unlocked(p,job.id);
  const masked=job.secret&&!open;
  const known=!masked||p.trophies?.includes(job.secret.trophy)||p.cleared?.includes(job.secret.trophy);
  const need=known?(job.need||[]).map(([id,rank])=>[jobs.findIndex(x=>x.id===id),rank]):[];
  const rank=open?api.rank(p,job.id):0;
  // Earlier saves can have earned XP even when an ancestor is missing.
  // Credit those points in the total, but never expose a masked job.
  const xp=masked||job.capital?0:p.xp?.[job.id]||0;
  const name=masked?'Secret job '+jobs.slice(0,index+1).filter(j=>j.secret).length:job.name;
  const skills=open?job.skills.map(s=>({name:s.name,cost:s.cost,trained:p.learned.includes(s.id)})):[];
  const art=job.skills.find(s=>s.type==='active');
  const signature=masked||!art?null:{name:art.name,text:api.skillText?.(art.id)||art.description};
  const role=masked?job.secret.verse:job.capital?'The Royal Vestry in Varda.':job.description;
  return {name,need,rank,xp,skills,role,signature,open,icon:masked?'secret':job.id,
   jp:open?p.jp?.[job.id]||0:0,
   training:!open||!art?'':job.id==='founder'?
    'Any job can call Vesna. Train her signature to carry the extra healing to another job.':
    art.name+' comes with this job. Train it to equip it with another job.',
   gate:open||need.length?'':known?job.requirement:job.secret.clue,
   sealed:!!(masked||job.capital),worn:open&&job.id===p.job};
 });
 return {roster,selected:Math.max(0,jobs.findIndex(j=>j.id===selected))};
}

// A branch can share ancestors. Keep the highest requirement for each job
// and show a single step in the order in which it can actually be met.
export function steps(roster,index){
 const levels=new Map();
 function visit(i){
  for(const [parent,rank] of roster[i].need){
   if(parent<0||levels.get(parent)>=rank)continue;
   visit(parent);
   levels.set(parent,rank);
  }
 }
 visit(index);
 return Array.from(levels,([key,target])=>{
  const row=roster[key];
  return {key,target,done:row.rank>=target,remaining:Math.max(0,rankSteps[target-1]-row.xp)};
 });
}
const badge=row=>icon('job-'+row.icon);
const caret='<svg class="path-caret" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2L10 10L2 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const dots=(rank,limit)=>'<span class="path-rank" aria-hidden="true">'+rankSteps.map((_,i)=>
 '<i class="'+(i<rank?'complete':i<limit?'needed':'')+'"></i>').join('')+'</span>';
const summary=row=>row.open?(row.worn?'Equipped · ':'')+'Rank '+row.rank+' · '+row.jp+' JP':row.sealed&&row.icon==='secret'?'Undiscovered':'Locked';
const hint=(row,target)=>{
 const xp=rankSteps[target-1]-row.xp;
 if(row.rank>=target)return 'Complete';
 return row.open?xp+' XP left':xp<=0?'Rank saved':'Locked';
};
function branch(row,i,text,status,progress=''){
 return '<button type="button" data-visit="'+i+'"><i>'+badge(row)+'</i><span><b>'+row.name+'</b><small>'+text+'</small></span>'+
  '<span class="path-amount">'+progress+status+'</span>'+caret+'</button>';
}

export function pageFor(roster,i){
 const row=roster[i];
 const tree=steps(roster,i);
 const children=roster.map((j,k)=>[j,k,j.need.find(([id])=>id===i)?.[1]]).filter(([,k,rank])=>k!==i&&rank);
 const stepRows=tree.map(({key,target,done})=>{
  const parent=roster[key];
  return '<li'+(done?' class="done"':'')+'>'+branch(parent,key,'Reach rank '+target,
   hint(parent,target),dots(parent.rank,target))+'</li>';
 }).join('');
 const progress=row.open?'<div class="path-level">'+dots(row.rank,row.rank)+
  (row.rank===rankSteps.length?'Maximum rank':row.xp+' / '+rankSteps[row.rank]+' XP')+'</div>':'';
 const top='<section class="path-hero"><i>'+badge(row)+'</i><div><small>'+summary(row)+'</small><h3 tabindex="-1">'+
  row.name+'</h3>'+progress+'</div></section><p>'+row.role+'</p>';
 const remaining=tree.reduce((sum,step)=>sum+step.remaining,0);
 const next=tree.find(step=>!step.done&&roster[step.key].open);
 const advice=next?'<p class="path-advice">'+icon('jp')+'<span>Earn '+next.remaining+' more XP as '+roster[next.key].name+' to reach rank '+next.target+'.</span></p>':'';
 const signature=!row.open&&row.signature?'<h4>Signature · '+row.signature.name+'</h4><p>'+row.signature.text+'</p>':'';
 const needs=row.gate?'<h4>How to unlock</h4><p class="path-story">'+icon('lock')+row.gate+'</p>':
  !row.open&&tree.length?'<h4>Training required · '+remaining+' XP</h4><ol>'+stepRows+'</ol>'+advice:'';
 const onward=children.length?'<h4>Leads to</h4><ul>'+children.map(([child,k,rank])=>{
  const other=child.need.length>1;
  const label=child.open?'Unlocked':row.rank>=rank?'Next step':hint(row,rank);
  return '<li'+(child.open?' class="done"':'')+'>'+branch(child,k,'Rank '+rank+(other?' + another job':''),label)+'</li>';
 }).join('')+'</ul>':'';
 const mastery=row.open?'<h4>Skills · '+row.skills.filter(s=>s.trained).length+' of '+row.skills.length+' learned</h4>'+
  '<p>'+row.training+'</p><ul class="path-skills">'+row.skills.map(s=>'<li'+(s.trained?' class="done"':'')+'>'+icon(s.trained?'confirm':'skill')+
   '<b>'+s.name+'</b><span>'+(s.trained?'Learned':s.cost+' JP')+'</span></li>').join('')+'</ul>':'';
 return top+needs+signature+onward+mastery;
}

export const pathIcon='<svg class="arm-lens" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">'+
 '<path d="M14 19V16Q14 13 11 13H8Q5 13 5 10V8M14 17V16Q14 13 17 13H20Q23 13 23 10V8"/>'+
 '<path fill="currentColor" d="M5 2L8 5L5 8L2 5Z M23 2L26 5L23 8L20 5Z M14 19L18 23L14 27L10 23Z"/></svg>';

export function showPaths(rack,opener){
 const {roster,selected}=JSON.parse(rack.querySelector('template[data-index="job"]').dataset.paths);
 const dialog=document.createElement('dialog');
 dialog.className='arm-index arm-paths';
 dialog.setAttribute('aria-label','Job paths');
 const nav=roster.map((row,i)=>'<button type="button" data-view="'+i+'">'+badge(row)+'<span>'+row.name+'</span>'+
  (row.worn?icon('confirm'):row.open?'<b>'+row.rank+'</b>':icon('lock'))+'</button>').join('');
 dialog.innerHTML='<div class="path-paper"><header>'+pathIcon+'<h2>Job paths</h2>'+
  '<button type="button" data-close-paths aria-label="Close job paths" autofocus>'+icon('close')+'</button></header>'+
  '<nav aria-label="Choose a job">'+nav+'</nav>'+
  '<label class="path-picker"><select aria-label="Choose a job">'+roster.map((row,i)=>'<option value="'+i+'">'+row.name+'</option>').join('')+'</select>'+caret+'</label>'+
  '<article></article><footer><button type="button" data-return>'+icon('left')+'Back</button><span></span>'+
  '<button type="button" data-preview>'+icon('inspect')+'Preview</button></footer></div>';
 const select=dialog.querySelector('select'),panel=dialog.querySelector('article');
 const buttons=Array.from(dialog.querySelectorAll('[data-view]'));
 const back=dialog.querySelector('[data-return]'),tryOn=dialog.querySelector('[data-preview]');
 const note=dialog.querySelector('footer span'),history=[];
 let current,choice;
 function view(id,{remember=true,focus=false}={}){
  if(id===current)return;
  if(remember&&current!=null)history.push(current);
  current=id;
  select.value=String(id);
  panel.innerHTML=pageFor(roster,id);panel.scrollTop=0;
  back.hidden=history.length===0;
  tryOn.hidden=roster[id].sealed;
  tryOn.setAttribute('aria-label','Preview '+roster[id].name);
  note.textContent=roster[id].sealed?'Unlock this job to preview it.':'';
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(id===k)));
  buttons[id].scrollIntoView({block:'nearest',inline:'nearest'});
  if(focus)panel.querySelector('h3').focus({preventScroll:true});
 }
 dialog.onclick=e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target===dialog)dialog.close();return}
  if(b.hasAttribute('data-close-paths'))dialog.close();
  else if(b.hasAttribute('data-view'))view(Number(b.dataset.view));
  else if(b.hasAttribute('data-visit'))view(Number(b.dataset.visit),{focus:true});
  else if(b.hasAttribute('data-return'))view(history.pop(),{remember:false,focus:true});
  else if(b.hasAttribute('data-preview')&&!roster[current].sealed){
   choice=rack.querySelector('[data-ref="j'+current+'"]');
   dialog.close();
  }
 };
 select.onchange=()=>view(Number(select.value));
 dialog.onkeydown=e=>e.stopPropagation();
 dialog.onclose=()=>{
  dialog.remove();
  if(choice?.isConnected){choice.focus({preventScroll:true});choice.click()}
  else if(opener.isConnected)opener.focus({preventScroll:true});
 };
 document.body.append(dialog);dialog.showModal();view(selected);
 return dialog;
}
