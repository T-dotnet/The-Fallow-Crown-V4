// One illustrated catalogue, three campaign controllers. Only the owning
// screen may try on a piece, equip an item or spend JP. The directory finds
// existing controls and returns focus to those controls on selection.
import {icon} from './icons.mjs';
import {pathData,showPaths,pathIcon} from './job-paths.mjs';
import {emblem} from './treasure.mjs';
import {isWinter,winterNames} from './winter-index.mjs';

const short={warden:'Warden',cantor:'Cantor',duelist:'Duelist',storm:'Oracle',saint:'Saint',founder:'Founder',
 ranger:'Ranger',censer:'Keeper',scribe:'Scribe',mender:'Mender',lancer:'Lancer',corsair:'Corsair',mason:'Mason',
 regent:'Regent',dancer:'Dancer',stargazer:'Witness'};
const sealed={id:'regent',name:'Hour Regent',requirement:'Clear The Covered Wells in Act III',capital:true,skills:[]};
const sigil=k=>icon('job-'+k);
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const find='<svg class="arm-lens" aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11.5" cy="11.5" r="7.8"/><path d="M17 17L25 25"/></svg>';
const filigree='<svg class="arm-flourish" viewBox="0 0 92 15" fill="currentColor" aria-hidden="true"><path d="M0 7H91V8H0ZM8 7.5 14 2 21 7.5 14 13ZM27 7.5 31 4 35 7.5 31 11Z"/><path d="M38 7Q45 0 58 1Q52 8 38 7M38 8Q45 15 58 14Q52 7 38 8M58 7Q65 1 77 2Q72 7 58 7M58 8Q65 14 77 13Q72 8 58 8"/></svg>';
const arch='<svg class="arm-arch" aria-hidden="true" viewBox="0 0 48 52" preserveAspectRatio="none"><path d="M2 50V24Q2 14 12 9L24 1L36 9Q46 14 46 24V50Z" fill="var(--enamel)" stroke="currentColor" stroke-width="1.45"/><path d="M5 47V24Q5 15 14 11L24 5L34 11Q43 15 43 24V47ZM7 44H41" fill="none" stroke="currentColor" stroke-width=".8" opacity=".55"/></svg>';
const hosts={
 v1:{job:'cp-emblem',group:'cp-emblems',piece:'cp-piece',data:(k,id)=>'data-cp="'+k+'" data-value="'+id+'"'},
 v2:{job:'arm-medal',group:'jobs',piece:'piece',data:(k,id)=>'data-do="'+k+'" data-value="'+id+'"'},
 city:{job:'candidate',group:'gallery professions',piece:'gear-option',data:(k,id)=>'data-do="'+(k==='item'?'piece':k)+'" data-id="'+id+'"'}
};
const lookup=(h,key,text)=>'<button type="button" class="arm-find" data-arm-open="'+key+'" aria-haspopup="dialog">'+find+text+'</button>';
const paths='<button type="button" class="arm-find arm-route" data-arm-paths aria-haspopup="dialog" aria-label="Job paths" title="Job paths">'+pathIcon+'Paths</button>';
const ribbon=(h,key,title,n,cta)=>'<div class="arm-bar"><span>'+filigree+'<strong>'+title+'</strong><small>'+n+'</small></span>'+(key==='job'?paths:'')+lookup(h,key,cta)+'</div>';
const template=(t,body,chart)=>'<template data-index="'+t+'"'+(chart?' data-paths="'+esc(JSON.stringify(chart))+'"':'')+'>'+body+'</template>';
const entry=(key,name,art,status,tag,words,summary,extra='')=>
 '<button type="button" data-entry="'+key+'" data-filter="'+tag+'" data-words="'+esc(words)+'" '+extra+'>'+
 '<i>'+art+'</i><span><b>'+esc(name)+'</b><small>'+esc(summary)+'</small><em>'+esc(status)+'</em></span></button>';
// Only a public outfit can be addressed directly from the Wardrobe.
// This returns a selection, never an instruction to equip or spend JP.
export const fittingLink=(jobs,fragment)=>fragment?.startsWith('job-')?
 jobs.find(j=>!j.secret&&!j.capital&&j.id===fragment.slice(4))?.id:undefined;
export function jobList(jobs){
 const shown=jobs.filter(j=>!j.secret);
 if(!shown.some(j=>j.id==='regent'))shown.push(sealed);
 return [...shown,...jobs.filter(j=>j.secret)];
}
export function jobShelf(host,p,list,id,skills,api){
 const h=hosts[host],all=jobList(list);
 let n=0,menu='';
 const secrets=all.filter(j=>j.secret).length;
 const tiles=all.map((j,i)=>{
  const open=!j.capital&&api.unlocked(p,j.id),masked=j.secret&&!open,wearing=j.id===p.job;
  if(open)n++;
  const rk=open?api.rank(p,j.id):0;
  const known=j.skills.filter(s=>p.learned.includes(s.id)).length;
  const learn=open&&j.skills.some(s=>!p.learned.includes(s.id)&&s.cost<=p.jp[j.id]);
  const master=open&&rk===5&&known===j.skills.length;
  const name=masked?'Secret job '+(i+1-all.length+secrets):j.name,art=sigil(masked?'secret':j.id);
  const heard=masked&&(p.trophies?.includes(j.secret.trophy)||p.cleared?.includes(j.secret.trophy));
  const hint=masked&&!heard?j.secret.clue:
   masked?j.need.map(([k,r])=>api.job(k).name+' rank '+r).join(' + '):j.requirement;
  const state=wearing?'Equipped':master?'Mastered':open?'Rank '+rk:'Locked';
  const note=open?(wearing?'Equipped · ':'')+'Rank '+rk+' · '+known+'/'+j.skills.length+' skills · '+(p.jp[j.id]||0)+' JP':hint;
  const small=masked?'Secret':short[j.id];
  const badge=wearing?'confirm':master?'crown':open?learn?'skill':'':'lock';
  const description=masked?j.secret.verse:j.capital?'Visit the Royal Vestry in Varda.':(api.perk?.(j.id)||j.perk);
  const data=masked||j.capital?'data-arm-clue="'+i+'" aria-haspopup="dialog"':h.data('job',j.id);
  const label=name+' · '+(open?note:'Locked · '+hint);
  const key='j'+i;
  menu+=entry(key,name,art,note,open?'ready'+(learn?' learn':''):'locked',
   masked?'':j.skills.map(s=>s.name+' '+(api.skillText?.(s.id)||s.description)).join(' '),description,
   masked||j.capital?'data-clue="'+i+'"':'aria-pressed="'+(j.id===id)+'"');
  return '<button type="button" class="arm-job '+h.job+(open?'':' locked')+'" '+data+' data-ref="'+key+
   '" aria-pressed="'+(j.id===id)+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(wearing?' data-equipped':'')+
   (open?'':' data-locked')+'><i class="arm-glyph">'+arch+art+
   (badge?'<i class="arm-mark '+badge+'">'+icon(badge)+'</i>':'')+'</i><span class="arm-text">'+small+
   '<small>'+(skills&&open?known+' / '+j.skills.length:state)+'</small></span></button>';
 }).join('');
 return '<fc-armoury class="arm-rack arm-'+host+'" data-reading="'+(skills?'skills':'jobs')+'">'+
  ribbon(h,'job',n+' of '+all.length+' unlocked',secrets+' secret','Find job')+
  '<div class="arm-jobs '+h.group+'" role="group" aria-label="Preview a job">'+tiles+'</div>'+
  template('job',menu,pathData(all,p,id,api))+'</fc-armoury>';
}

export function gearTabs(host,p,slot,item){
 const h=hosts[host];
 const style=host==='v1'?'cp-loadout':host==='v2'?'gear':'tabs gear-tabs';
 return '<div class="arm-slots '+style+'" role="group" aria-label="Gear slot">'+['weapon','shield'].map(type=>{
  const g=item(p[type]),label=type==='weapon'?'Weapon':'Shield';
  return '<button type="button" class="arm-slot" '+h.data(host==='city'?'slot':'gear',type)+
   ' aria-pressed="'+(slot===type)+'" title="Show equipped '+type+'">'+emblem(g.id)+
   '<span><small>'+label+'</small><b>'+g.name+'</b></span></button>';
 }).join('')+'</div>';
}
const chapter=id=>id===1?'The Flood Ledger':id===2?'The Price of Bread':'A Queen for an Hour';
const act=g=>!g.drop||g.drop==='bell'?1:isWinter(g.drop)?2:3;
export function gearShelf(host,p,all,slot,id,north,api){
 const h=hosts[host],items=all.filter(g=>g.slot===slot);
 const worn=items.find(g=>g.id===p[slot]),choice=items.find(g=>g.id===id)||worn;
 const swapping=worn.id!==choice.id;
 const has=g=>api.available(p,g.id);
 const bonus=g=>api.text?.(g.id)||g.description;
 const tag=g=>g===worn?'Equipped':!has(g)?g.requirement:g.drop==='bell'?'The Drowned Bell':winterNames[g.drop]||'Owned';
 const pane=(g,heading)=>'<div><small>'+heading+'</small><strong>'+g.name+'</strong><p>'+bonus(g)+'</p></div>';
 const comparison=swapping?'<div class="arm-compare" role="status" aria-label="Compare equipment">'+
  pane(worn,'Equipped')+icon('right')+pane(choice,has(choice)?'Preview':'Locked preview')+'</div>':
  '<div class="arm-equipped" role="status">'+icon('confirm')+'<span>'+bonus(worn)+'</span></div>';
 let menu='';
 const order=host==='city'?[3,2,1]:north?[2,1]:[1,2];
 const owned=items.filter(has);
 const groups=api.ownedFirst?
  [[null,[worn,...owned.filter(g=>g!==worn)]],...order.map(n=>[n,items.filter(g=>act(g)===n&&!has(g))])]:
  order.map(n=>[n,items.filter(g=>act(g)===n)]);
 const bands=groups.map(([n,group])=>{
  if(!group.length)return '';
  const heading=n===null?'':'<h3 class="chapter cp-catalog"><span>'+(api.ownedFirst?icon('lock'):'')+chapter(n)+'</span><small>'+
   (api.ownedFirst?group.length+' locked':group.filter(has).length+' / '+group.length)+'</small></h3>';
  return '<section class="arm-chapter'+(n===null?' arm-owned':'')+'">'+heading+'<div class="arm-pieces">'+group.map(g=>{
    const equipped=g===worn,ready=has(g),text=bonus(g);
    const status=tag(g),mark=equipped?'confirm':ready?'':'lock';
    const key='g'+g.id;
    menu+=entry(key,g.name,emblem(g.id),status,ready?'ready':'locked',chapter(act(g))+' '+g.slot+' '+g.requirement,text,
       'aria-pressed="'+(choice.id===g.id)+'"');
    const detail=n===null?'<small>'+esc(text)+'</small></span>'+(equipped?'<strong>'+icon('confirm')+'Equipped</strong>':''):
      '<small>'+(mark?icon(mark):'')+status+'</small></span>';
    return '<button type="button" '+h.data('item',g.id)+' class="arm-piece '+h.piece+(ready?'':' locked')+
      '" title="'+esc(g.name+' · '+text+' · '+status)+'" aria-label="'+esc(g.name+' · '+text+' · '+status)+
      '" data-ref="'+key+'" aria-pressed="'+(choice.id===g.id)+'">'+emblem(g.id)+'<span><b>'+g.name+
      '</b>'+detail+'</button>';
   }).join('')+'</div></section>';
 }).join('');
 return '<fc-armoury class="arm-gear arm-'+host+(api.ownedFirst?' arm-inventory':'')+'">'+
  ribbon(h,'gear',owned.length+' / '+items.length+' '+(slot==='weapon'?'weapons':'shields')+(api.ownedFirst?' owned':''),api.totalJP(p)+' JP earned','Find gear')+
  (api.ownedFirst&&!swapping?'':comparison)+bands+template('gear',menu)+'</fc-armoury>';
}
export function requirements(p,j,api){
 if(api.unlocked(p,j.id))return '';
 const rows=(j.need||[]).map(([key,needed])=>{
  const own=api.unlocked(p,key),r=own?api.rank(p,key):0;
  const met=r>=needed;
  return '<span class="'+(met?'done':'')+'">'+icon(met?'confirm':'lock')+api.job(key).name+' rank '+needed+
   '<b>'+r+' / '+needed+'</b></span>';
 });
 return '<div class="arm-needs">'+(rows.length?rows.join(''):'<span>'+icon('lock')+j.requirement+'</span>')+'</div>';
}


const normalize=value=>String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/['’]/g,'').trim();
const filter=(k,v)=>'<button type="button" data-kind="'+k+'" aria-pressed="'+(k==='all')+'">'+v+'</button>';
function library(element,opener){
 const page=element.querySelector('template'),jobs=page.dataset.index==='job';
 const search=jobs?'Find a job, skill or bonus':'Find gear by name, effect or origin';
 const dialog=document.createElement('dialog');
 dialog.className='arm-index';
 dialog.setAttribute('aria-label',jobs?'Job directory':'Equipment directory');
 dialog.innerHTML='<div class="arm-page"><header><div><small>'+filigree+' Mara Venn</small><h2>'+(jobs?'Job directory':'Armoury')+
  '</h2></div><button type="button" data-back aria-label="Close directory">'+icon('close')+'</button></header>'+
  '<label>'+find+'<input type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-label="'+search+'" placeholder="'+search+'"></label>'+
  '<div class="arm-filters" role="group" aria-label="Availability">'+filter('all','All')+
  filter('ready',jobs?'Unlocked':'Owned')+(jobs?filter('learn','Can train'):'')+filter('locked','Locked')+
  '<span role="status"></span></div><div class="arm-results"></div><footer>'+
  '<span>Choose a '+(jobs?'job':'piece')+' to preview it on Mara.</span></footer></div>';
 const results=dialog.querySelector('.arm-results'),input=dialog.querySelector('input'),status=dialog.querySelector('[role=status]');
 results.append(page.content.cloneNode(true));
 const message=dialog.querySelector('footer span'),prompt=message.textContent;
 message.setAttribute('aria-live','polite');
 const rows=[...results.children].map(el=>({
  el,words:normalize([el.dataset.words,...Array.from(el.querySelectorAll('b,small,em'),node=>node.textContent)].join(' ')),
  tags:el.dataset.filter.split(' ')
 }));
 const empty=document.createElement('div');empty.className='arm-empty';empty.hidden=true;
 empty.innerHTML='<p></p><button type="button" data-clear>Show all</button>';
 results.append(empty);
 let category='all',chosen=null;
 function apply(){
  const q=normalize(input.value).split(/\s+/);
  let n=0;
  message.textContent=prompt;
  for(const {el,words,tags} of rows){
   el.classList.remove('arm-clue');
   el.hidden=!(category==='all'||tags.includes(category))||!q.every(t=>words.includes(t));
   if(!el.hidden)n++;
  }
  status.textContent=n+' / '+rows.length;
  empty.hidden=n!==0;
  if(!n)empty.querySelector('p').textContent=category==='learn'&&!input.value?'No skills are ready to learn. Earn JP by fighting in a job.':'No matches for this selection.';
  results.scrollTop=0;
  for(const b of dialog.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===category));
 }
 input.oninput=apply;
 dialog.onclick=e=>{
  const b=e.target.closest('button');
  if(!b){
   if(e.target===dialog)dialog.close();
   return;
  }
  if(b.hasAttribute('data-back'))return dialog.close();
  if(b.hasAttribute('data-clear')){category='all';input.value='';apply();input.focus({preventScroll:true});return}
  if(b.dataset.kind){category=b.dataset.kind;apply();return}
  if(b.dataset.entry){
   if(b.hasAttribute('data-clue')){
    for(const {el} of rows)el.classList.toggle('arm-clue',b===el);
    message.textContent=b.querySelector('em').textContent;
    return;
   }
   chosen=element.querySelector('[data-ref="'+b.dataset.entry+'"]');
   dialog.close();
  }
 };
 dialog.onkeydown=e=>{
  e.stopPropagation();
  if(e.isComposing)return;
  if(e.target===input&&['ArrowDown','Enter'].includes(e.key)){
   const first=rows.find(row=>!row.el.hidden);
   if(first){e.preventDefault();first.el.focus()}
  }
 };
 dialog.onclose=()=>{
  dialog.remove();
  if(chosen?.isConnected){
   chosen.focus({preventScroll:true});chosen.click();
  }else if(opener.isConnected)opener.focus({preventScroll:true});
 };
 document.body.append(dialog);
 apply();
 // On phones, leave the keyboard closed until search is requested.
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)input.autofocus=true;
 dialog.showModal();
 const clue=opener.dataset.armClue;
 const row=clue!==undefined?results.querySelector('[data-clue="'+clue+'"]'):results.querySelector('[aria-pressed=true]');
 if(row){
  if(clue!==undefined){row.click();row.focus({preventScroll:true})}
  row.scrollIntoView({block:'nearest'});
 }
 return dialog;
}

if(globalThis.customElements&&!customElements.get('fc-armoury')){
 customElements.define('fc-armoury',class extends HTMLElement{
  constructor(){
   super();
   this.addEventListener('click',e=>{
    const b=e.target.closest('[data-arm-open],[data-arm-clue],[data-arm-paths]');
    if(!b||this.box?.open)return;
    e.preventDefault();e.stopPropagation();
    this.box=b.hasAttribute('data-arm-paths')?showPaths(this,b):library(this,b);
   });
   this.addEventListener('keydown',e=>{
    const button=e.target.closest('.arm-job,.arm-piece');
    if(!button||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
    const jobs=button.classList.contains('arm-job');
    const all=[...this.querySelectorAll(jobs?'.arm-job':'.arm-piece')];
    const i=all.indexOf(button);
    const cols=getComputedStyle(button.parentElement).gridTemplateColumns.split(' ').length;
    const step={ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1}[e.key];
    const target=all[e.key==='Home'?0:e.key==='End'?all.length-1:(i+step+all.length)%all.length];
    if(!target)return;
    e.preventDefault();e.stopPropagation();
    target.focus({preventScroll:true});
    if(!target.hasAttribute('data-arm-clue'))target.click();
    document.activeElement?.scrollIntoView?.({block:'nearest',inline:'nearest'});
   });
  }
  connectedCallback(){
   // Observe the actual panel, so rotation, a split window, dynamic type
   // and a storage warning all keep the current fitting reachable.
   const pane=this.parentElement;
   let width=innerWidth,height=innerHeight;
   const keepSelection=()=>{
    if(!this.isConnected)return;
    const selected=this.querySelector('.arm-job[aria-pressed=true]');
    if(selected){
     const rail=selected.parentElement;
     if(rail.scrollWidth>rail.clientWidth+1){
      const item=selected.getBoundingClientRect(),frame=rail.getBoundingClientRect();
      rail.scrollLeft+=item.left-frame.left+(item.width-frame.width)*.5;
     }
     return;
    }
    const gear=this.querySelector('.arm-piece[aria-pressed=true]');
    if(!gear)return;
    const panel=pane.getBoundingClientRect(),slot=gear.getBoundingClientRect();
    const compare=this.querySelector('.arm-compare'),h=compare?.offsetHeight||0;
    const pinned=h>0&&h+Math.max(85,slot.height+16)<=pane.clientHeight;
    this.toggleAttribute('data-compare',pinned);
    this.style.setProperty('--arm-clearance',(pinned?h+5:0)+'px');
    // An early sword in a later town initially opens on local wares.
    // Centre only an active preview or a current item after a resize.
    const changed=width!==innerWidth||height!==innerHeight;
    width=innerWidth;height=innerHeight;
    if(compare||changed||document.activeElement===gear){
     const inset=pinned?h+5:0;
     if(slot.top<panel.top+inset-1)pane.scrollTop+=slot.top-panel.top-inset;
     else if(slot.bottom>panel.bottom+1)pane.scrollTop+=slot.bottom-panel.bottom+2;
     if(compare&&!pinned&&document.activeElement!==gear&&pane.clientHeight>h+8)pane.scrollTop=0;
    }
   };
   this.observer=new ResizeObserver(keepSelection);
   this.observer.observe(this);this.observer.observe(pane);
   requestAnimationFrame(keepSelection);
  }
  disconnectedCallback(){
   this.observer?.disconnect();
   if(this.box?.open)this.box.close();
  }
 });
}
