// The field diary and four manual slots share the binding of the earlier
// volumes. Storage and navigation belong to the edition that opened it.
import {metal,pennant} from '../shrine/battle-ornaments.mjs';
import {saveEdition} from '../v3/routes.mjs';
import {flourish,medallion} from '../shrine/diary-ink.mjs';
import {icon} from '../shrine/icons.mjs';
import {acts,byId,chapters,contracts,ending,names} from './story.mjs';
import {inventory,opposite} from './gems-core.mjs';
import {gemArt} from './gems-art.mjs';
import {portrait} from './hud-signs.mjs';
import {encounter} from './roster.mjs';
import {board} from './maps.mjs';
import {finalBoard} from './finale-maps.mjs';
import {battlePainting} from './loading.mjs';
import {resumePoint} from './bookmark.mjs';

const ordinal=['I','II','III','IV'];
const actName=c=>'Act '+(c.act===4?'IV':'V');
const number=c=>c.contract?'Village request':'Battle '+ordinal[c.number-1];
const fields=acts.flatMap(({act})=>[...chapters,...contracts].filter(c=>c.act===act));
const valid=list=>Array.isArray(list)?list:[];
const victories=p=>chapters.filter(c=>valid(p?.cleared).includes(c.id));
const back='<button class="ll-back" type="button" data-do="back" aria-label="Back">'+icon('left')+'</button>';
const edition=ctx=>String(ctx.edition)==='1'?'1':'2';
const date=value=>Number.isFinite(value)&&Number.isFinite(new Date(value).getTime())?
 new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Saved game';

function focus(entry){
 return byId(entry.active)||byId(entry.ending)||fields.find(c=>entry.battles?.[c.id])||
  chapters.find(c=>!valid(entry.profile?.cleared).includes(c.id))||chapters.at(-1);
}
function row(entry,i,saving){
 let details='<strong>Empty slot</strong>';
 if(entry){
  const restore=resumePoint(entry),c=restore.heroic?byId(restore.id):focus(entry),p=entry.profile;
  const place={village:'Village',gems:'Jeweller',relics:'Reliquary',jobs:'Jobs &amp; Gear',prelude:'Introduction',scene:'Opening',epilogue:'Epilogue'};
  const located=restore.screen;
  const ending=restore.heroic?located==='ending':entry.ending===c.id;
  const state=(restore.heroic?'Heroic · ':'')+(ending?'Ending':place[located]||(located==='battle'?'In battle':actName(c)));
  details='<strong>'+c.title+'</strong><span>'+state+' · '+victories(p).length+'/'+chapters.length+
   ' victories · '+inventory(p?.cleared).length+' gems</span><small>'+date(entry.updated)+'</small>';
 }
 return '<button type="button" class="ll-slot" data-slot="'+i+'"'+(!entry&&!saving?' disabled':'')+'>'+
  '<b><span class="sr">Slot </span>'+(i+1)+'</b><span>'+details+'</span>'+icon(saving?'equip':'replay')+'</button>';
}
const rows=(slots,saving)=>[0,1,2,3].map(i=>row(slots[i],i,saving)).join('');
function records(ctx){
 const saving=ctx.screen==='save',verb=saving?'Save':'Load',slots=ctx.slots();
 const point=!saving&&ctx.autosave&&resumePoint(ctx.autosave);
 const auto=point&&byId(point.heroic?point.id:ctx.autosave.active);
 const note=saving?'Each slot keeps your jobs, JP, gear, crew, supplies, silver, gems, relics and unfinished battles together.':
  slots.some(Boolean)?'Choose a slot to restore the company and its unfinished battles.':'No manual saves yet. Choose Save game from the campaign menu to make one.';
 return '<article class="ll-records"><header>'+back+'<div><p class="ll-label">Acts IV &amp; V · '+saveEdition(edition(ctx))+
  '</p><h1>'+verb+' game</h1></div>'+pennant+'</header>'+
  (auto?'<button type="button" class="ll-auto" data-do="resume">'+icon('play')+'<span>Resume autosave<small>'+(point.heroic?'Heroic · ':'')+auto.title+' · '+date(ctx.autosave.updated)+'</small></span></button>':'')+
  '<div class="ll-slots" role="group" aria-label="Manual saves">'+rows(slots,saving)+'</div>'+
  '<p role="status" aria-atomic="true">'+note+'</p>'+flourish+'</article>'+
  '<dialog aria-labelledby="ll-question" aria-describedby="ll-reason"><h2 id="ll-question"></h2>'+
  '<p id="ll-reason"></p><div class="ll-options"><button type="button" data-do="cancel" autofocus>Cancel</button>'+
  '<button type="button" data-do="confirm" class="ll-confirm">'+(saving?'Replace':'Load')+'</button></div></dialog>';
}

function illumination(c,mini=false){
 const {image,portrait}=battlePainting(c.id);
 return '<img class="ll-art" alt="" src="'+image+'" style="object-position:'+portrait+'" '+
  (mini?'loading="lazy" fetchpriority="low"':'fetchpriority="high"')+'>';
}

function access(profile,c){
 const won=valid(profile?.cleared).includes(c.id);
 return {won,known:won||valid(profile?.reached).includes(c.id)};
}
function prologue(profile,c){
 const first=chapters.find(entry=>entry.act===c.act);
 return fields.some(entry=>entry.act===c.act&&access(profile,entry).known)?first.id:'';
}
function leaves(profile,current){
 return '<nav class="ll-index" aria-label="Field notes">'+acts.map(act=>
  '<div><h2 class="ll-label">Act '+act.numeral+'<span> · '+act.name+'</span></h2><div class="ll-tabs">'+
  fields.filter(c=>c.act===act.act).map(c=>{
   const {won,known}=access(profile,c);
   const title=known?c.title:number(c);
   const status=won?'Complete':known?'Opening available':'Locked';
   return '<button type="button" data-leaf="'+c.id+'" aria-current="'+(current===c?'page':'false')+'" aria-label="'+
    actName(c)+' · '+title+' · '+status+'"><span class="ll-number">'+(c.contract?icon('quill'):ordinal[c.number-1])+'</span>'+
    (known?illumination(c,true):'<span class="ll-hidden">'+icon('lock')+'</span>')+
    '<span class="ll-name">'+title+'</span>'+(won?icon('confirm'):'')+'</button>';
  }).join('')+'</div></div>').join('')+'</nav>';
}
function films(c,known,won,intro){
 function link(page,word,open,hint){
  const description=open?'Watch film':hint;
  return '<button type="button" data-do="'+page+'" '+(open?'':'disabled ')+
   'aria-label="'+word+' · '+description+'">'+icon(open?'play':'lock')+
   '<span><strong>'+word+'</strong><small>'+description+'</small></span></button>';
 }
 const last=c.id==='daybreak'&&won;
 return '<div class="ll-films'+(last?' ll-finale':'')+'" role="group" aria-label="Chapter films">'+
  link('prelude',actName(c)+' intro',intro,'Enter this act')+
  link('scene','Opening',known,c.contract?'Start request':'Enter battle')+link('ending','Ending',won,c.contract?'Win request':'Win battle')+
  (last?link('epilogue','Epilogue',true):'')+'</div>';
}

// Read names, emblems, affinities and tactics from the same roster as the
// battlefield. Matching wings, eggs and support arms share a single note.
function field(c){
 const units=encounter((c.act===4||c.contract?board:finalBoard)(c.id)).units.filter(u=>u.side==='enemy');
 const groups=new Map();
 for(const u of units){
  if(!groups.has(u.weapon))groups.set(u.weapon,[]);
  groups.get(u.weapon).push(u);
 }
 const element=units[0].affinity;
 return '<section class="ll-foes" id="ll-opponents"><div class="ll-meta"><h3>Opponents</h3>'+
  '<button type="button" class="ll-jump" data-do="entry" aria-controls="ll-report">Entry'+icon('left')+'</button>'+
  '</div><div class="ll-element">'+gemArt(element+'1')+
  '<span>'+names[element]+' · Weak to '+names[opposite[element]].toLowerCase()+'</span></div>'+
  '<ul>'+Array.from(groups.values(),group=>{
   const u=group[0];
   return '<li>'+portrait(u)+'<div><h4>'+group.map(e=>e.name).join(' · ')+'</h4>'+
    '<p><b>'+u.weapon+'.</b> '+u.tactic+'</p></div></li>';
  }).join('')+'</ul></section>';
}
function leaf(profile,c){
 const {known,won}=access(profile,c);
 const title=known?c.title:number(c);
 let inside;
 if(known){
  const [speaker,line]=(won?ending[c.id]:c.opening)[0];
  inside='<section class="ll-report" id="ll-report">'+illumination(c)+'<div class="ll-meta"><p class="ll-label">'+actName(c)+' · '+number(c)+'</p>'+
   '<button type="button" class="ll-jump" data-do="foes" aria-controls="ll-opponents">Opponents'+icon('right')+'</button></div>'+
   '<h2 id="ll-title">'+title+'</h2><p class="ll-tip">'+c.tip+'</p>'+
   '<blockquote>“'+line+'”<cite>'+speaker+'</cite></blockquote></section>'+field(c);
 }else{
  inside='<section class="ll-sealed">'+medallion('seal',true)+'<p class="ll-label">'+actName(c)+' · Locked</p>'+
   '<h2 id="ll-title">'+title+'</h2><p>'+(c.contract?'Take the request in '+c.subtitle+' to see its opening. Complete the request to unlock the ending.':
    'Enter this battle from the map or Chapter Select to reveal the painting, opponents and opening film. Win the battle to unlock its ending.')+'</p>'+flourish+'</section>';
 }
 return '<div class="ll-paper" role="region" tabindex="0" aria-labelledby="ll-title">'+inside+'</div>'+films(c,known,won,prologue(profile,c));
}
function diary(ctx,c){
 const count=chapters.filter(entry=>access(ctx.profile,entry).known).length;
 const requests=contracts.filter(entry=>access(ctx.profile,entry).known).length;
 return '<header>'+back+pennant+'<div><p class="ll-label">Mara Venn · '+count+' / '+chapters.length+
  ' entries<span class="ll-requests"> · '+requests+' / '+contracts.length+' requests</span></p><h1>Field diary</h1></div><button class="ll-earlier" type="button" data-do="earlier" aria-label="Earlier acts · Field diary">'+
  icon('quill')+'<span>Acts I–III</span></button></header><div class="ll-volume">'+leaves(ctx.profile,c)+
  '<article class="ll-page">'+leaf(ctx.profile,c)+'</article></div>';
}
const initial=ctx=>byId(ctx.id)||fields.findLast(c=>access(ctx.profile,c).known)||chapters[0];
export function ledgerMarkup(ctx){
 const book=ctx.screen==='diary';
 return '<section class="ll-shell '+(book?'ll-book':'ll-saves')+'">'+metal+
  (book?diary(ctx,initial(ctx)):records(ctx))+'</section>';
}

export function mountLedger(root,ctx){
 const book=ctx.screen==='diary',saving=ctx.screen==='save',controller=new AbortController(),{signal}=controller;
 const $=q=>root.querySelector(q);
 let current=initial(ctx),pending=null;
 root.innerHTML=ledgerMarkup(ctx);
 const modal=$('dialog'),note=$('[role="status"]');
 function select(c){
  if(!c||c===current)return;
  current=c;
  $('[aria-current="page"]').setAttribute('aria-current','false');
  const button=$('[data-leaf="'+current.id+'"]');
  button.setAttribute('aria-current','page');
  $('.ll-page').innerHTML=leaf(ctx.profile,c);
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function refresh(i,message){
  $('.ll-slots').innerHTML=rows(ctx.slots(),saving);
  note.textContent=message;
  const slot=$('[data-slot="'+i+'"]');
  (slot.disabled?$('.ll-back'):slot).focus({preventScroll:true});
 }
 function perform(i){
  if(saving){
   if(ctx.save(i))refresh(i,'Saved in slot '+(i+1)+'.');
   else refresh(i,'Could not save. Check this browser’s storage and try again.');
  }else if(!ctx.load(i))refresh(i,'Could not load this slot. Choose another save or go back.');
 }
 function ask(i){
  const entry=ctx.slots()[i];
  if(!entry){
   if(saving)perform(i);
   else refresh(i,'This slot is empty.');
   return;
  }
  pending={i,updated:entry.updated};
  $('#ll-question').textContent=(saving?'Replace':'Load')+' slot '+(i+1)+'?';
  const point=resumePoint(entry),title=point.heroic?'Heroic · '+byId(point.id).title:focus(entry).title;
  $('#ll-reason').textContent=saving?'Your current campaign will replace this copy of '+title+'.':
   'Loading '+title+' will replace your Acts IV and V autosave. Your manual saves and earlier acts will stay intact.';
  modal.showModal();
 }
 function confirm(){
  if(!pending||!modal.open)return;
  const {i,updated}=pending;
  pending=null;modal.close();
  // Keep a second tab’s newer save out of an older confirmation.
  const entry=ctx.slots()[i];
  if(!entry||entry.updated!==updated)refresh(i,'This slot changed. Review it before continuing.');
  else perform(i);
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const {leaf,slot,do:page}=b.dataset;
  if(page==='back')ctx.back();
  else if(page==='resume'&&!book&&!saving&&ctx.autosave)ctx.load();
  else if(book){
   if(leaf)select(byId(leaf));
   else if(page==='earlier')ctx.go(page,current.id);
   else if(page==='foes'||page==='entry'){
    if(page==='foes')$('.ll-foes').scrollIntoView({block:'start',inline:'nearest'});
    else $('.ll-paper').scrollTop=0;
    $(page==='foes'?'[data-do="entry"]':'[data-do="foes"]').focus({preventScroll:true});
   }
   else if(['prelude','scene','ending','epilogue'].includes(page)){
    const {known,won}=access(ctx.profile,current);
    const id=page==='prelude'?prologue(ctx.profile,current):(page==='scene'?known:won)&&current.id;
    if(id&&(page!=='epilogue'||current.id==='daybreak'))ctx.go(page,id,{back:'diary',replay:'1',returnLeaf:current.id});
   }
  }else if(page==='confirm')confirm();
  else if(page==='cancel'){pending=null;modal.close()}
  else if(slot!==undefined&&!modal.open)ask(Number(slot));
 },{signal});
 window.addEventListener('keydown',e=>{
  if(modal?.open||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
  if(e.key==='Escape'){e.preventDefault();ctx.back();return}
  if(!book||!e.target.closest?.('[data-leaf]'))return;
  const step=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
  if(step){e.preventDefault();select(fields[(fields.indexOf(current)+step+fields.length)%fields.length])}
 },{signal});
 document.title=(book?'Field diary':saving?'Save game':'Load game')+' · The Fallow Crown';
 if(book)$('[data-leaf="'+current.id+'"]').scrollIntoView({block:'nearest',inline:'nearest'});
 return ()=>{controller.abort();if(modal?.open)modal.close()};
}
