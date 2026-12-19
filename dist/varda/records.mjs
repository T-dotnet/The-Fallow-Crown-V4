import {metal} from '../shrine/battle-ornaments.mjs';
import {saveEdition} from '../v3/routes.mjs';
import {job} from './gear.mjs';
import {glyph,standard,frieze,esc} from './hud-art.mjs';
import {story} from './story.mjs';

const date=value=>Number.isFinite(new Date(value).getTime())?new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Saved game';
export function mount(root,ctx){
 const saving=ctx.screen==='save',verb=saving?'Save':'Load';
 const params=new URLSearchParams(location.search),fromTitle=params.get('back')==='title';
 const atlas=ctx.link('atlas',ctx.id,params.get('from')==='chapters'?{back:'chapters'}:{});
 const back=fromTitle?ctx.menu:['battle','closing'].includes(ctx.back)?ctx.link(ctx.back):atlas;
 const label=fromTitle?'Title screen':ctx.back==='battle'?'Return to battle':ctx.back==='closing'?'Return to ending':'Return to atlas';
 const journal=name=>ctx.chapters.find(c=>c.id===name);
 const focus=entry=>entry?.active||story.find(c=>!entry?.profile.varda.includes(c.id))?.id||'feast';
 const title=entry=>journal(focus(entry)).title;
 // Loading a different campaign ends the old map visit.
 const resume=id=>ctx.link(ctx.deployed.includes(id)?'battle':ctx.ending===id?'closing':'atlas',id,{returnBattle:null});
 const auto=ctx.ending||(ctx.deployed.includes(ctx.active)?ctx.active:story.find(c=>!ctx.wins.includes(c.id))?.id||story.at(-1).id);
 const autosave=!saving&&ctx.updated?'<a class="leaf" href="'+esc(resume(auto))+'">'+glyph('replay')+
  '<span><strong>Resume autosave</strong><span>'+esc(journal(auto).title)+'</span><small>'+esc(date(ctx.updated))+'</small></span></a>':'';
 function row(n){
  const entry=ctx.slot(n);
  const track=focus(entry);
  const order=entry?.battles[track];
  let details='<strong>Empty slot</strong>';
  if(entry){
   const p=entry.profile;
   details='<strong>'+esc(title(entry))+'</strong><span>'+esc(job(p.job).name)+' · '+p.silver+' silver · '+
    p.varda.length+'/10 victories</span><small>'+(order?'In battle · ':entry.ending?'Ending · ':'')+esc(date(entry.updated))+'</small>';
  }
  return '<button class="leaf" data-slot="'+n+'" '+(!entry&&!saving?'disabled':'')+'>'+
   '<b>'+n+'</b><span>'+details+'</span>'+glyph(saving?'equip':'replay')+'</button>';
 }
 root.innerHTML='<section class="records">'+metal+
  '<article><header><a href="'+esc(back)+'" aria-label="'+label+'">'+glyph('left')+'</a>'+
  '<div><p>Act III · '+saveEdition(ctx.edition)+'</p><h1>'+verb+' game</h1></div>'+standard+'</header>'+
  autosave+'<div class="slots">'+ctx.slots.map(row).join('')+'</div>'+
  '<p class="rec-note" role="status">'+(saving?'Each slot keeps your party, silver and unfinished battles together.':'Varda autosaves after each order. Loading a manual slot replaces only your Act III autosave.')+'</p>'+
  (!saving?'<button class="import" data-slot="import">'+glyph('crown')+'Start from Acts I &amp; II</button>':'')+
  '<a class="atlas-back" href="'+esc(atlas)+'">'+frieze+'Return to atlas</a>'+
  '</article><dialog aria-labelledby="book-question"><h2 id="book-question"></h2><p></p><form method="dialog">'+
  '<button value="cancel" autofocus>Cancel</button><button class="yes" value="yes"></button></form></dialog></section>';
 const modal=root.querySelector('dialog'),note=root.querySelector('[role=status]');
 function perform(n){
  const active=ctx.slot(n);
  if(saving){
   if(!ctx.copy(n,ctx.back==='atlas'?ctx.returnTo?.id||ctx.id:undefined)){note.textContent='Could not save. Check the storage in this browser or reload the atlas.';return}
   const b=root.querySelector('button[data-slot="'+n+'"]');
   b.outerHTML=row(n);root.querySelector('button[data-slot="'+n+'"]').focus();
   note.textContent='Saved Varda in slot '+n+'.';
  }else{
   if(!ctx.load(n)){note.textContent='Could not load this record. Reload the atlas to see your latest save.';return}
   location.replace(resume(focus(active)));
  }
 }
 function confirm(n){
  const restart=n==='import';
  if(saving&&!ctx.slot(n))return perform(n);
  modal.returnValue='';
  modal.querySelector('h2').textContent=restart?'Start Act III again?':saving?'Replace slot '+n+'?':'Load slot '+n+'?';
  modal.querySelector('p').textContent=restart?
   'Copy your company from the earlier acts and begin in Goldsmiths’ Square. This replaces the Act III autosave only. Manual saves are kept.':
   saving?'Your current Varda campaign will replace this copy of '+title(ctx.slot(n))+'.':
    'This replaces your current Act III autosave. Your manual saves and the earlier acts are kept.';
  modal.querySelector('.yes').textContent=restart?'Start Act III':saving?'Replace':'Load';
  const expected=JSON.stringify(ctx.slot(n));
  modal.onclose=()=>{
   if(modal.returnValue!=='yes')return;
   if(JSON.stringify(ctx.slot(n))!==expected){
    note.textContent='This slot changed. Reopen the records to see the latest copy.';return;
   }
   perform(n);
  };
  modal.showModal();
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-slot]');
  if(b&&!b.disabled)confirm(b.dataset.slot);
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open)location.assign(back);
 });
}
