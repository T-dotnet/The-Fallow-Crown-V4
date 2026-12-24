import {companyLink,folioLink} from '../../v4/company/routes.mjs';
import {campaign3} from '../../v3/routes.mjs';
import {jobShelf,gearShelf,gearTabs,requirements,fittingLink} from '../../shrine/armoury.mjs';
import {emblem} from '../../shrine/treasure.mjs';
import {
 jobs,job,signature,skill,skillJob,rankSteps,rankProgress,unlocked,mastered,canTrain,train,
 allGear,item,available,totalJP,equip,seals,bossCalls
} from '../../shrine/jobs.mjs';
import {supplies} from '../../shrine/provisions.mjs';
import {winterTown,isWinter} from '../../shrine/winter-index.mjs';
import {icon} from '../../shrine/icons.mjs';
import {metal,pennant} from '../../shrine/battle-ornaments.mjs';
import {readProfile,saveProfile,travel} from '../acts/profile.mjs';
import {perkText,skillText,gearText,supplyText,signatureCost} from '../acts/kit.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../../v3/settlements/accent.mjs').catch(()=>null):null;

const $=q=>document.querySelector(q);
const usage=s=>signatureCost(s.id)+' Focus · '+s.uses+(s.uses===1?' use':' uses');
const panel=$('.panel'),detail=$('#detail'),chooser=$('#chooser'),actions=$('#actions');
const tabs=[...document.querySelectorAll('[data-tab]')];
const tabFromURL=()=>{
 const id=location.hash.slice(1)||new URLSearchParams(location.search).get('tab');
 return tabs.some(b=>b.dataset.tab===id)?id:'jobs';
};
let profile=readProfile(),routes=travel(),tab=tabFromURL(),selected=fittingLink(jobs,location.hash.slice(1))||profile.job;
let slot='weapon',piece=profile[slot],dress,timer;
const third=campaign3();
if(document.documentElement.dataset.illumination==='v4'){
 const bag=tabs.find(b=>b.dataset.tab==='bag');
 if(bag){
  bag.hidden=true;
  bag.style.display='none';
  bag.parentElement.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
  tabs.splice(tabs.indexOf(bag),1);
 }
 if(tab==='bag')location.replace(folioLink('bag','jobs'));
 if(tab==='skills')location.replace(folioLink('setup','jobs',selected));
 const item=allGear.find(g=>g.id===new URLSearchParams(location.search).get('piece'));
 if(item&&tab==='gear'){slot=item.slot;piece=item.id}
 const a=document.createElement('a');
 a.className='cut cp-characters';
 a.textContent='Characters';
 a.addEventListener('click',()=>{a.href=companyLink(location.pathname+location.search+location.hash)});
 a.href=companyLink(location.pathname+location.search+location.hash);
 $('#back').after(a);
}
if(third&&!location.hash){
 // This entry remembers previews only. Re-read all ownership from the save.
 const prior=history.state?.villageFit;
 const preview=allGear.find(g=>g.id===prior?.piece);
 if(preview){slot=preview.slot;piece=preview.id}
 if(jobs.some(j=>j.id===prior?.selected))selected=prior.selected;
}
const outfit=()=>tab==='gear'?{...profile,[slot]:piece}:tab==='bag'?profile:{...profile,job:selected};

function preview(){
 const p=outfit(),trial=$('#trial');
 const change=p.job!==profile.job?job(p.job):p[slot]!==profile[slot]?item(p[slot]):null;
 trial.hidden=!change;
 trial.textContent=change?'Preview · '+change.name:'';
 $('canvas').setAttribute('aria-label','Mara Venn · '+job(p.job).name+' · '+item(p.weapon).name+' · '+item(p.shield).name);
 dress?.(p);
}
function announce(message){
 clearTimeout(timer);
 $('#notice').textContent=message;
 timer=setTimeout(()=>$('#notice').textContent='',3200);
}
const button=(action,value,label,style='',attrs='')=>
 '<button data-do="'+action+'" data-value="'+value+'" class="'+style+'" '+attrs+'>'+label+'</button>';
const footerAction=(action,value,label,mark,style='primary')=>button(action,value,icon(mark)+label,'cut '+style);
const go=(url,label,mark)=>'<a class="cut primary" href="'+url+'">'+icon(mark)+label+'</a>';
const bank=id=>button('guide','',icon('jp')+profile.jp[id]+' JP'+icon('info'),'bank',
 'aria-label="'+profile.jp[id]+' unspent job points. How to earn JP" aria-haspopup="dialog"');
const skillCount=j=>j.skills.filter(s=>profile.learned.includes(s.id)).length;
const requirement=j=>j.id==='founder'?j.requirement:'Reach '+j.requirement;
const api={job,unlocked,rank:(p,id)=>rankProgress(p,id).rank,perk:perkText,skillText,available,totalJP,text:gearText};
function jobChooser(){return jobShelf('v2',profile,jobs,selected,tab==='skills',api)}
function jobPage(){
 const j=job(selected),s=signature(selected),open=unlocked(profile,selected);
 const {rank,xp,floor,next}=rankProgress(profile,selected);
 const pct=next===null?100:(xp-floor)/(next-floor)*100;
 const diamonds=rankSteps.map((_,i)=>'<i class="'+(i<rank?'lit':'')+'"></i>').join('');
 const progress='<div class="levels"><b>Rank '+rank+'</b><span class="ranks" aria-hidden="true">'+diamonds+
  '</span><span>'+xp+(next===null?'':' / '+next)+' XP</span></div>'+
  '<progress max="100" value="'+pct+'" aria-label="Rank progress" aria-valuetext="'+xp+
  (next===null?' XP · Highest rank':' of '+next+' XP')+'"></progress>';
 const mastery=mastered(profile,selected)?'Mastered':skillCount(j)+'/'+j.skills.length+' skills learned · '+(next===null?'Rank 5 reached':'Requires rank 5');
 return '<div class="job"><div><div class="title"><h2>'+j.name+'</h2>'+bank(selected)+'</div>'+
  (open?progress:requirements(profile,j,api))+'</div>'+
  '<div class="feature">'+icon('armor')+'<div><h3>Job bonus</h3><p>'+perkText(selected)+'</p></div></div>'+
  '<div class="feature signature">'+icon(s.id)+'<div><h3>'+s.name+'</h3><small>Signature · '+usage(s)+'</small><p>'+skillText(s.id)+'</p></div></div>'+
  '<div class="feature">'+icon('crown')+'<div><h3>Mastery</h3><p>'+mastery+'</p></div></div></div>';
}
function skillsPage(){
 const j=job(selected),open=unlocked(profile,selected);
 const lead=selected==='founder'&&open?'<p class="hint">Any job can call Vesna. Learn and equip her signature to carry the extra 2 HP of healing to another job.</p>':
  open?'<p class="hint">Each job grants its signature. Learn it to use it with another job.</p>':
  '<p class="requirement">'+icon('lock')+requirement(j)+'</p>';
 const list=j.skills.map(s=>{
  const native=s.type==='active'&&profile.job===selected;
  const learned=profile.learned.includes(s.id),on=profile[s.type]===s.id,can=canTrain(profile,s.id);
  const note=s.type==='trait'?'Trait':(native?'Native signature':'Signature')+' · '+usage(s);
  const need=open?'Need '+(s.cost-profile.jp[selected])+' more JP':j.requirement;
  let control;
  if(!learned){
   const caption='Learn '+s.name+' for '+s.cost+' JP'+(can?'':' · '+need);
   control=button('learn',s.id,'<span>'+(can?'Learn':open?'Cost':'Locked')+'<b>'+s.cost+' JP</b></span>',
    'cut primary','aria-label="'+caption+'" title="'+caption+'"'+(can?'':' disabled'));
  }else if(native&&!on){
   control='<span class="native">'+icon('confirm')+'Learned</span>';
  }else{
   const verb=on?'Remove':'Equip';
   control=button(on?'remove':'apply',s.id,verb,'cut '+(on?'':'apply'),'aria-label="'+verb+' '+s.name+'"');
  }
  return '<article class="feature ability" tabindex="-1" data-skill="'+s.id+'">'+icon(s.id)+'<div><h3>'+s.name+'</h3>'+
   '<small>'+note+(on?(native?' · Saved for other jobs':' · Equipped'):third&&!learned&&!can&&open?' · '+need:'')+'</small><p>'+skillText(s.id)+'</p></div>'+control+'</article>';
 }).join('');
 return '<div class="lead"><div class="title"><h2>'+j.name+'</h2>'+bank(selected)+'</div>'+lead+'</div>'+list;
}
function skillSlots(){
 return ['active','trait'].map(type=>{
  const s=skill(profile[type]),label=type==='trait'?'Trait':s===signature(profile.job)?'Native here':'Extra signature';
  return button('slot',type,s?icon(s.id)+'<span><small>'+label+'</small><b>'+s.name+'</b></span>':
   icon(type==='active'?'magic':'trait')+'<span><small>'+label+'</small><b>Empty</b></span>','slot',
   s?'title="Find '+s.name+'"':'disabled');
 }).join('');
}
function gearChooser(){return gearTabs('v2',profile,slot,item)}
function gearPage(){
 const calls=seals.map(c=>{
  const have=bossCalls(profile).includes(c.id);
  return '<div class="feature signature">'+icon(c.id)+'<div><h3>'+c.name+'</h3><small>'+
   (have?'Arts · '+usage(c):'Defeat '+(c.drop==='bell'?'the Drowned Bell':'the Gilded Thresher'))+
   '</small><p>'+c.description+'</p></div></div>';
 }).join('');
 return gearShelf('v2',profile,allGear,slot,piece,routes.north,api)+
  '<details class="arm-summons"><summary>'+icon('vesna')+'Summons · '+bossCalls(profile).length+' / '+seals.length+'</summary>'+calls+'</details>';
}
function bagPage(){
 return '<div class="lead"><div class="title"><h2>Supplies</h2><span class="silver">'+icon('coin')+profile.silver+' silver</span></div>'+
  '<p class="hint">Open Mara’s bag and select her tile. Use one item per round without spending AP.</p></div>'+
  supplies.map(s=>'<article class="feature supply" data-supply="'+s.id+'">'+emblem(s.id)+'<div><h3>'+s.name+'</h3><p>'+
   supplyText(s.id)+'</p><small>Buy '+s.cost+' · Sell '+s.sell+' silver</small></div>'+
   '<strong aria-label="'+profile.bag[s.id]+' in bag">× '+profile.bag[s.id]+'</strong></article>').join('');
}
function footer(){
 if(tab==='skills')return skillSlots();
 if(tab==='bag')return '<span>'+(routes.north?winterTown.market:'Ferry Exchange')+'</span>'+go(routes.market,'Visit shop','trade');
 const isJob=tab==='jobs',choice=isJob?job(selected):item(piece),current=profile[isJob?'job':slot]===choice.id;
 if(current)return '<span class="worn">'+icon('confirm')+'Equipped</span>'+
  (isJob?footerAction('skills','','View skills','skill'):go(routes.back,'Done','confirm'));
 const ready=isJob?unlocked(profile,selected):available(profile,piece);
 const revert=footerAction('revert','','Revert','undo','');
 if(ready)return revert+footerAction('equip',choice.id,isJob?'Equip job':'Equip','equip','apply');
 if(isJob)return revert+footerAction('skills','','View skills','skill');
 const reason=choice.drop?choice.requirement:(choice.threshold-totalJP(profile))+' JP to unlock';
 return '<span class="requirement">'+icon('lock')+reason+'</span>'+revert;
}

// Touch scrollbars disappear between gestures. Keep the cue in the action
// row so it never covers a line of text or moves the details while reading.
const jobScroll=document.documentElement.dataset.v4Page==='jobs'&&globalThis.ResizeObserver?
 document.createElement('button'):null;
let jobSize;
if(jobScroll){
 jobScroll.className='job-scroll';
 jobScroll.setAttribute('aria-controls','detail');
 const atEnd=()=>detail.scrollTop+detail.clientHeight>=detail.scrollHeight-1;
 const update=()=>{
  jobScroll.hidden=detail.scrollHeight<=detail.clientHeight+1;
  const label=atEnd()?'Top ↑':'More ↓';
  if(jobScroll.textContent!==label)jobScroll.textContent=label;
 };
 jobScroll.onclick=()=>{detail.scrollTop=atEnd()?0:detail.scrollTop+detail.clientHeight*.85};
 detail.addEventListener('scroll',update,{passive:true});
 jobSize=new ResizeObserver(update);
}

// Redrawing the lists must preserve the reader's scroll position when a
// point is spent and the keyboard user's focus when a button changes role.
function render({keep=false,reveal=false,focus}={}){
 if(job(selected)?.secret&&!unlocked(profile,selected))selected=profile.job;
 if(third&&(history.state?.villageFit?.selected!==selected||history.state?.villageFit?.piece!==piece))
  history.replaceState({...history.state,villageFit:{selected,piece}},'',location.href);
 const top=keep?detail.scrollTop:0;
 const active=document.activeElement;
 const previous=active.dataset.do,id=active.dataset.value;
 const {back,deployed,north}=routes;
 $('#back').href=back;
 const room={town:north?winterTown.name:'Reedmarket',tavern:'Tavern',market:'Market',contracts:'Contracts'}[routes.backRoom];
 $('#back span').textContent=room||(back===routes.battle?'Battle':back===routes.menu?'Main menu':
  back===routes.closing?'Closing scene':back===routes.map?'Map':'Chapters');
 $('#pending').hidden=!deployed;
 $('#equipped').textContent=job(profile.job).name+' · Rank '+rankProgress(profile).rank;
 for(const b of tabs)b.setAttribute('aria-pressed',tab===b.dataset.tab);
 panel.dataset.tab=tab;
 chooser.innerHTML=tab==='bag'?'':tab==='gear'?gearChooser():jobChooser();
 detail.innerHTML=({jobs:jobPage,skills:skillsPage,gear:gearPage,bag:bagPage})[tab]();
 actions.innerHTML=footer();
 detail.scrollTop=top;
 jobSize?.disconnect();
 if(jobScroll&&tab==='jobs'){
  actions.lastElementChild.before(jobScroll);
  jobSize.observe(detail);
  jobSize.observe(detail.firstElementChild);
 }
 const buttons=[...panel.querySelectorAll('button:enabled')];
 const next=focus?$(focus):previous?buttons.find(n=>n.dataset.do===previous&&n.dataset.value===id):null;
 if(next)next.focus({preventScroll:true});
 else if(previous)tabs.find(b=>b.dataset.tab===tab).focus({preventScroll:true});
 // A visitor to Loafbridge may still be carrying the first sword. Open
 // on northern goods, keeping the equipped name in the slot above.
 if(reveal&&(keep||piece!==profile[slot]||isWinter(item(piece).drop)===north)){
  const chosen=detail.querySelector('.piece[aria-pressed=true]');
  // When crossing acts, show the equipped piece with its chapter heading
  // instead of leaving half of an unrelated locked item above it.
  const head=chosen?.closest('.arm-chapter')?.querySelector('.chapter');
  if(!keep&&chosen&&chosen.getBoundingClientRect().bottom>detail.getBoundingClientRect().bottom){
   const include=head&&chosen.getBoundingClientRect().bottom-head.getBoundingClientRect().top<=detail.clientHeight;
   (include?head:chosen).scrollIntoView({block:'start'});
  }else chosen?.scrollIntoView({block:'nearest'});
 }
 if(focus)next?.scrollIntoView({block:'nearest'});
 preview();
}
function selectTab(id){
 if(id==='skills'&&document.documentElement.dataset.illumination==='v4'){
  location.assign(folioLink('setup',tab,tab==='jobs'?selected:profile.job));
  return;
 }
 tab=id;
 const url=new URL(location.href);
 url.hash='';
 url.searchParams.set('tab',id);
 url.searchParams.delete('piece');
 history.replaceState(third?history.state:null,'',url);
 render({reveal:tab==='gear'});
}
function refresh(){
 profile=readProfile();
 routes=travel();
 if(!third){selected=profile.job;piece=profile[slot]}
 render({reveal:tab==='gear'});
}
function commit(next,message,focus){
 if(next===profile)return;
 if(!saveProfile(next,profile)){
  refresh();
  $('#error').textContent='Could not save. Your campaign changed or storage is unavailable. Check your loadout and try again.';
  return;
 }
 $('#error').textContent='';
 const before=profile;
 profile=readProfile();
 render({keep:true,reveal:tab==='gear',focus});
 announce(message);
 accents?.then(m=>m?.afterSave(document,before,next));
}

const guide=$('dialog');
function showGuide(){guide.showModal();guide.scrollTop=0}
function choose(b){
 const {do:action,value,tab:section}=b.dataset;
 if(section)return selectTab(section);
 if(action==='guide'||b.id==='guide')return showGuide();
 if(action==='job'){selected=value;return render()}
 if(action==='gear'){
  const worn=slot===value;
  slot=value;piece=profile[slot];
  return render({reveal:true,focus:worn?'.piece[aria-pressed=true]':null});
 }
 if(action==='item'){piece=value;return render({keep:true,reveal:true})}
 if(action==='slot'){
  const id=profile[value];
  selected=skillJob(id).id;
  return render({focus:'[data-skill="'+id+'"] button'});
 }
 if(action==='revert'){
  if(tab==='gear')piece=profile[slot];
  else selected=profile.job;
  return render({focus:tab==='gear'?'.piece[aria-pressed=true]':'.jobs [aria-pressed=true]'});
 }
 if(action==='skills'){
  $('[data-tab="skills"]').focus();
  return selectTab('skills');
 }
 if(action==='equip'){
  const jobs=tab==='jobs',kind=jobs?'job':slot,choice=jobs?job(value):item(value);
  return commit(equip(profile,kind,value),choice.name+' equipped.',jobs?'.jobs [aria-pressed=true]':'.piece[aria-pressed=true]');
 }
 if(['learn','apply','remove'].includes(action)){
  const s=skill(value),learning=action==='learn',remove=action==='remove';
  const next=learning?train(profile,value):equip(profile,s.type,remove?'':value);
  const message=learning?'Learned '+s.name+' · −'+s.cost+' JP':s.name+(remove?' removed.':' equipped.');
  const focus=s.type==='active'&&profile.job===selected?'[data-skill="'+value+'"]':'[data-skill="'+value+'"] button';
  return commit(next,message,focus);
 }
}
function expand(on){
 const el=$('#expand');
 document.body.classList.toggle('expanded',on);
 panel.inert=on;
 el.setAttribute('aria-pressed',on);
 el.title=on?'Return to loadout':'Enlarge preview';
 el.setAttribute('aria-label',el.title);
 el.innerHTML=icon(on?'close':'focus');
}
$('#expand').onclick=()=>expand(!panel.inert);
panel.addEventListener('click',e=>{
 const b=e.target.closest('button:enabled');
 if(b)choose(b);
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('.arm-index[open]')||guide.open||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){
  if(panel.inert){expand(false);$('#expand').focus()}
  else $('#back').click();
  return;
 }
 const b=e.target.closest('button');
 if(!b||!panel.contains(b))return;
 const action=b.dataset.do;
 if(!b.dataset.tab&&!['job','gear','item'].includes(action))return;
 const group=b.dataset.tab?tabs:[...panel.querySelectorAll('[data-do="'+action+'"]')];
 const [prev,next]=action==='item'?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
 const index=group.indexOf(b);
 const target=({[prev]:(index+group.length-1)%group.length,[next]:(index+1)%group.length,Home:0,End:group.length-1})[e.key];
 if(!group[target])return;
 e.preventDefault();
 group[target].focus({preventScroll:true});
 choose(group[target]);
});
addEventListener('pageshow',e=>{if(e.persisted)refresh()});
addEventListener('hashchange',()=>{
 tab=tabFromURL();
 const look=fittingLink(jobs,location.hash.slice(1));
 if(look)selected=look;
 render({reveal:tab==='gear'});
});
addEventListener('storage',e=>{
 if(!e.key||routes.closing&&e.key==='fallow.v2.ending'||
    ['fallow.v2.profile','fallow.v2.victories','fallow.v2.orders.'+routes.id].includes(e.key)){
  refresh();
  announce('Campaign updated in another tab.');
 }
});
$('#banner').innerHTML=metal+pennant;
$('#steps').innerHTML=rankSteps.map((xp,i)=>'<li>Rank '+(i+1)+'<b>'+xp+' XP</b></li>').join('');
for(const n of document.querySelectorAll('[data-icon]'))n.outerHTML=icon(n.dataset.icon);
render({reveal:tab==='gear'});
$('main').inert=false;
$('main').removeAttribute('aria-busy');
if(tab==='jobs'&&!location.hash&&new URLSearchParams(location.search).get('tab')==='paths'){
 $('[data-arm-paths]')?.click();
}

// A slow or unsupported WebGL context must never block the inventory.
try{
 const {portrait}=await import('./portrait.mjs');
 dress=await portrait($('canvas'),$('#turn'));
 preview();
 $('figure').dataset.scene='ready';
 $('.fallback').textContent='The fitting room is reconnecting…';
}catch(err){
 $('figure').dataset.scene='unavailable';
 $('canvas').removeAttribute('tabindex');
 $('.fallback').textContent='3D preview unavailable. You can still change jobs and gear.';
 console.warn('Fitting room unavailable',err);
}
