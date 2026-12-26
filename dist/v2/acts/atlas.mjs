import {companyLink} from '../../v4/company/routes.mjs';
import {route as editionURL,campaign3,isV4} from '../../v3/routes.mjs';
import {choice,seal,stateLabel,trigger,showChoice} from '../../v3/heroic/choice.mjs';
import {acts,chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts,openWinter} from '../../shrine/winter-story.mjs';
import {winterTown} from '../../shrine/winter-index.mjs';

import {isV5} from '../../v5/film/edition.mjs';
import {campaignArt,chapterPrint,paintingThumbnail} from '../../shrine/campaign-art.mjs';
import {story as district,contracts as cityContracts} from '../../varda/story.mjs';
import {engraving,city as cityMap} from '../../varda/book-art.mjs';
import {openCampaign} from '../../varda/save.mjs';
import {laterBooks,laterContracts,laterShelf,lanternRoute} from '../../shrine/later-chapters.mjs';
import {travel,readProfile,inProgress,validOrders} from './profile.mjs';
import {icon} from '../../shrine/icons.mjs';
import {offered} from '../../trials/record.mjs';
const $=q=>document.querySelector(q);
const art='/shrine/art/';
// Versions 4 and 5 list the dungeon after the last act, and every contract.
const below=offered()?await import('../../dungeon/shelf.mjs'):null;
const errands=below?cityContracts:[],requests=below?laterContracts:[];
const city=[...district,...errands];
// A late contract keeps the battle ID that its own pages know.
const battleId=c=>c.battle||c.id,known=c=>c.battle?{...c,id:c.battle}:c;
const books=[
 {...acts[0],label:'Act I',list:chapters},
 {...acts[1],label:'Act II',list:winterRoute},
 {...acts[2],label:'Act III',list:district},
 ...laterBooks,
 ...(below?[below.book]:[]),
 {title:winterTown.tavern,label:'Tavern contracts',list:contracts,
  summary:winterTown.description},
 ...(below?[{title:'The Rain Barrel',label:'Act III contracts',list:errands,summary:'Three jobs posted in Varda’s tavern.'},
  {title:'Village Requests',label:'Act IV–V contracts',list:requests,summary:'Chalk Hollow and Ferry Steps need the company’s help.'}]:[])
];
const all=books.flatMap(b=>b.list);
const bosses=['bell','thresh','lastkey',...all.filter(c=>c.boss).map(c=>c.id)];
const numeral=i=>['I','II','III','IV','V','VI','VII','VIII'][i];
const read=key=>{
 try{
  const list=JSON.parse(localStorage.getItem('fallow.v2.'+key));
  return Array.isArray(list)?list:[];
 }catch{return []}
};
const unfinished=c=>c.dungeon?under.pending(c):c.act>=4?lantern.pending(battleId(c)):city.includes(c)?varda.pending.includes(c.id):inProgress(read('orders.'+c.id));
const plate=c=>city.includes(c)||winterRoute.includes(c)||c.id==='glassfen'||campaign3()&&chapters.includes(c);
const backup=c=>city.includes(c)?cityMap:art+(c.id==='glassfen'?'first-light.webp':bosses.includes(c.id)?'cinema-'+c.id+'-in.webp':'diary/'+c.id+'.webp');
// V5 uses the V3 chapter layout but the same illustrations as its battles.
const chapterArt=c=>isV4()||isV5()?chapterPrint(known(c)):'';
const backdrop=c=>c.mapArt||(errands.includes(c)?'/v4/art/'+c.id+'.webp':plate(c)?campaignArt(c.id):backup(c));
const entries=$('.entries'),scene=$('dialog');
if(below){
 const link=document.createElement('a');
 link.dataset.act='6';link.href=location.pathname+'#'+below.list[0].id;link.textContent='Dungeon';
 link.setAttribute('aria-controls','battle-list');link.setAttribute('aria-label','Dungeon floors');
 $('nav').append?.(link);
}
const actLinks=campaign3()?[...document.querySelectorAll('nav a[data-act]')]:null;
const ledger=actLinks&&$('.ledger');
const aheadNotes=new Map();
if(isV4()){
 for(const link of document.querySelectorAll('.enter')){
  const note=document.createElement('p');
  const actions=link.closest('.actions');
  note.id=actions?'chapter-ahead':'story-ahead';
  note.className='play-ahead';
  note.textContent='Locked on the map. Your first order moves Continue here.';
  (actions||link).before(note);
  aheadNotes.set(link,note);
 }
}
const modes=actLinks&&document.createElement('span');
if(modes){
 modes.className='hc-slot';
 $('#read').before?.(modes);
}
const remembered=new Map();
const compact=()=>matchMedia('(max-width:760px) and (orientation:portrait),(max-width:550px)').matches;
const target=book=>remembered.get(book)||first(book.list);
$('#map').innerHTML=icon('map')+'View map';
$('.back').innerHTML=icon('left');
let complete,current,volume,varda,lantern,under;
let pendingArt,shownArt;
function paintChapter(c){
 if(actLinks){
  // A new tab or a changed save can rebuild the shelf before the image
  // arrives. Keep the last painting until its replacement is ready.
  if(pendingArt?.dataset.id===c.id)return;
  if(pendingArt){
   pendingArt.onload=pendingArt.onerror=null;
   pendingArt.removeAttribute?.('src');
   pendingArt=null;
  }
  if(shownArt===c)return;
 }
 const floor=c.dungeon&&isV5()?new URL('../../dungeon/arrivals/'+c.id+'.webp',import.meta.url).href:'';
 const img=new Image(),painted=floor||chapterArt(c),src=painted||backdrop(c);
 img.alt='';img.dataset.id=c.id;
 if(painted)img.style.objectPosition='center';
 else if(c.crop){img.style.cssText=c.crop;img.fetchPriority='high'}
 let alternate=false;
 img.onload=()=>{
  if(current!==c||actLinks&&pendingArt!==img)return;
  if(actLinks){
   pendingArt=null;shownArt=alternate?null:c;
   img.onload=img.onerror=null;
  }
  $('.art').replaceChildren(img);
 };
 if(actLinks){
  pendingArt=img;img.fetchPriority='high';
  img.onerror=()=>{
   if(pendingArt!==img)return;
   if(!alternate&&painted){
    alternate=true;img.style.cssText=c.crop||'';img.src=backdrop(c);return;
   }
   if(!alternate&&!c.mapArt&&src!==backup(c)){
    alternate=true;img.src=backup(c);return;
   }
   pendingArt=null;img.onload=img.onerror=null;
  };
 }else if(!c.mapArt)img.onerror=()=>{img.onerror=null;img.src=backup(c)};
 img.src=src;
}
function navigation(){
 if(actLinks){
  remembered.set(volume,current);
  for(const [i,a] of actLinks.entries()){
   a.href=location.pathname+location.search+'#'+target(books[i]).id;
   a.setAttribute('aria-current',a.classList.contains('chosen')?'true':'false');
  }
  $('#map').setAttribute('aria-label','View map for '+volume.label);
  return;
 }
 const firstOpen=list=>first(list).id;
 // V2 act links open the painted road. Choosing a practice encounter
 // from the list does not uncover intervening districts or change a save.
 for(const [i,list] of [chapters,winterRoute].entries()){
  const c=list.includes(current)&&(complete.has(current.id)||validOrders(read('orders.'+current.id)))?current.id:firstOpen(list);
  document.querySelector('[data-act="'+(i+1)+'"]').href=editionURL('/v2/map/?battle='+c+'&back=chapters');
 }
 document.querySelector('[data-act="3"]').href=varda.link('atlas',city.includes(current)?current.id:varda.id,{back:'chapters'});
 for(const {act} of laterBooks)document.querySelector('[data-act="'+act+'"]').href=lantern.map(act,current.id);
}
function buildList(book){
 volume=book;
 const tally=book.list.filter(c=>complete.has(c.id)).length;
 $('#act').textContent=book.title;
 $('#volume').textContent=book.label;
 $('#progress').textContent=tally+' / '+book.list.length+' complete';
 const act=book.list[0].contract?book.list[0].act:books.indexOf(book)+1;
 document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('chosen',Number(el.dataset.act)===act));
 for(const el of document.querySelectorAll('[data-change]')){
  const dest=books[(books.indexOf(book)+Number(el.dataset.change)+books.length)%books.length];
  el.setAttribute('title',dest.label+' · '+dest.title);
  el.setAttribute('aria-label','Show '+dest.label+' chapters');
 }
 $('.seals').innerHTML=book.list.map(c=>'<i'+(complete.has(c.id)?' class="won"':'')+'></i>').join('');
 entries.replaceChildren(...book.list.map((c,i)=>{
  const row=document.createElement('button');
  const won=complete.has(c.id),boss=bosses.includes(c.id),saved=unfinished(c);
  const icon=saved?'book':won?'win':boss?'crown':'star';
  row.dataset.id=c.id;
  row.className=won?'won':boss?'boss':'';
  const heroic=actLinks&&choice(c.id,lantern);
  const badge=heroic?'<small class="hc-row">'+seal(heroic)+'Heroic · '+heroic.status+'</small>':'';
  row.setAttribute('aria-label',c.title+(boss?', boss battle':'')+(saved?', in progress':won?', complete':'')+stateLabel(heroic));
  const painted=chapterArt(c);
  const thumb=painted?'<img src="'+paintingThumbnail(painted)+'" alt="" loading="lazy" fetchpriority="low">':
   c.mapArt?'<img src="'+(c.print||c.mapArt)+'" style="'+(c.print?'':c.crop)+'" alt="" loading="lazy" fetchpriority="low">':
   city.includes(c)?engraving(c.id):'<img loading="lazy" src="'+art+'diary/'+c.id+'.webp" alt="">';
  row.innerHTML='<span class="roman">'+(c.dungeon?c.floor:numeral(i))+'</span><span class="mini">'+thumb+'</span><strong>'+c.title+badge+'</strong><svg><use href="#'+icon+'"/></svg>';
  row.onclick=e=>{
   select(c,true);
   if(actLinks&&e?.detail&&compact())$('article').scrollIntoView?.({block:'nearest'});
  };
  return row;
 }));
}
function markOverflow(){
 // Ignore fractional pixels and elastic overscroll on touch screens.
 const more=entries.scrollHeight-entries.clientHeight>Math.max(0,entries.scrollTop)+1;
 ledger.classList.toggle('more-battles',more);
}
function select(c,reveal=false){
 // Back or a changed save may select another battle while Story is open.
 // Close the old dialogue before changing either Enter battle link.
 if(actLinks&&scene.open&&c!==current)scene.close();
 const book=books.find(b=>b.list.includes(c));
 const changed=volume!==book;
 if(changed)buildList(book);
 current=c;navigation();
 const boss=bosses.includes(c.id);
 const index=book.list.indexOf(c);
 const marker=c.dungeon?'Floor '+c.floor+' · '+c.kind:boss?'Boss battle':(c.contract?'Contract ':'Battle ')+numeral(index);
 const row=entries.children[index];
 for(const item of entries.children)item.setAttribute('aria-pressed',item===row);
 if(entries.scrollHeight>entries.clientHeight){
  const y=row.offsetTop-entries.scrollTop;
  if(y<0||y+row.offsetHeight>entries.clientHeight){
   // A wrapped Heroic badge can take more than half of a short phone's
   // list. Centre the entire selected row, keeping its title in view.
   const offset=actLinks?Math.max(0,(entries.clientHeight-row.offsetHeight)/2):entries.clientHeight/2;
   entries.scrollTop=row.offsetTop-offset;
  }
 }
 if(actLinks)markOverflow();
 paintChapter(c);
 if(below)floorDoors(c);
 $('#number').textContent=marker;
 $('#place').textContent=c.location;
 $('#title').textContent=c.title;
 $('#title').className=c.title.length>15?'long':'';
 $('#objective').textContent=c.brief;
 document.title=c.title+' · The Fallow Crown';
 if(c.dungeon)return settle(c,reveal,changed);
 const isCity=city.includes(c),late=c.act>=4;
 const routes=late?{map:lantern.map(c.act,battleId(c)),town:lanternRoute(2,'gems',battleId(c)),jobs:lanternRoute(2,'relics',battleId(c))}:
  isCity?{map:varda.link('atlas',c.id,{back:'chapters'}),town:varda.link('town',c.id,{back:'chapters'}),jobs:varda.link('jobs',c.id,{back:'chapters'})}:travel(c.id,'atlas');
 $('#map').href=late||isCity?routes.map:routes.map+'&back=chapters';
 $('#late-town').hidden=$('#late-jobs').hidden=!late;
 if(late){
  $('#late-town').href=lanternRoute(2,'village',battleId(c));
  $('#late-jobs').href=companyLink(lanternRoute(2,'jobs',battleId(c)),'/v4/acts/#'+c.id);
 }
 $('#village').href=routes.town;
 $('#village').innerHTML=late?'Gems':icon('home')+(isCity?'Candle Arcade':routes.north?'Loafbridge':'Reedmarket');
 $('#jobs').href=late?routes.jobs:companyLink(routes.jobs,'/v4/acts/#'+c.id);
 const company=isV4()||isV5();
 $('#jobs').innerHTML=late?'Relics':icon('jobs')+(company?'Company':'Jobs &amp; gear');
 if(late&&company)$('#late-jobs').innerHTML=icon('jobs')+'Company';
 $('#purse').textContent=late?'':(isCity?varda.profile:readProfile()).silver+' silver';
 const resume=late||isCity?unfinished(c):routes.pending;
 // Only the early campaign hides unvisited battles on the map. An
 // existing deployment remains reachable even after a full undo.
 const ahead=isV4()&&!isCity&&!late&&!routes.deployed&&!complete.has(c.id)&&
  (routes.north?!openWinter(c.id,[...complete]):chapters.slice(0,index).some(entry=>!complete.has(entry.id)));
 const launch=late?lantern.launch(battleId(c)):isCity?varda.link(resume?'battle':'opening',c.id):routes.launch;
 const heroic=modes&&choice(c.id,lantern);
 if(modes){
  modes.hidden=!heroic;
  modes.innerHTML=trigger(heroic);
  modes.onclick=heroic?e=>showChoice(e.target.closest('button'),heroic,c.title,'chapters'):null;
 }
 document.querySelectorAll('.enter').forEach(a=>{
  a.href=launch;
  const label=resume?'Resume':complete.has(c.id)?'Replay battle':ahead?'Play ahead':'Enter battle';
  const note=aheadNotes.get(a);
  if(note){
   note.hidden=!ahead;
   if(ahead)a.setAttribute('aria-describedby',note.id);
   else a.removeAttribute('aria-describedby');
  }
  const caption=a.querySelector('span');
  if(heroic)caption.innerHTML='<small>Standard</small>'+label;
  else caption.textContent=label;
  if(modes){
   a.classList.toggle('hc-standard',!!heroic);
   a.setAttribute('aria-label',label+(heroic?' · Standard':''));
  }
 });
 settle(c,reveal,changed);
}
function settle(c,reveal,changed){
 if(reveal&&actLinks){
  // Back returns to the previous act's last selection. Moving through
  // individual rows in one act should not fill the history stack.
  const hash='#'+c.id;
  if(location.hash!==hash){
   if(changed)history.pushState(null,'',hash);
   else history.replaceState(null,'',hash);
  }
  if(changed&&compact())window.scrollTo(0,0);
 }else if(reveal){
  history.replaceState(null,'','#'+c.id);
  if(matchMedia('(max-width: 760px)').matches)window.scrollTo(0,0);
 }
}
// A floor has no map, village or opening scene. Its second button opens the
// full run, which is only offered once the story is finished.
function floorDoors(c){
 const floor=c.dungeon===true;
 document.documentElement.dataset.shelf=floor?'dungeon':'acts';
 $('#map').hidden=$('.company').hidden=floor;
 $('#read').hidden=floor&&!under.open;
 $('#read').innerHTML='<svg><use href="#'+(floor?'crown':'book')+'"/></svg>'+(floor?under.run:'Story');
 if(!floor)return;
 c.brief=c.goal;
 if(modes)modes.hidden=true;
 for(const a of document.querySelectorAll('.enter')){
  const label=under.pending(c)?'Resume floor':complete.has(c.id)?'Replay floor':'Enter floor';
  a.href=under.launch(c);a.querySelector('span').textContent=label;
  a.classList.remove('hc-standard');a.setAttribute('aria-label',label+' '+c.floor);a.removeAttribute('aria-describedby');
 }
 for(const note of aheadNotes.values())note.hidden=true;
}
function first(list){
 return list.find(unfinished)||list.find(c=>!complete.has(c.id))||list[0];
}
function restore(){
 if(modes)$('#hc-choice[open]')?.close();
 const refocusRow=actLinks&&entries.contains(document.activeElement);
 const refocusAct=actLinks?.includes(document.activeElement);
 varda=openCampaign('?v=2');
 lantern=laterShelf(2);
 under=below?.shelf();
 // The Broken Kiln request and Act I's Kiln Steps share a local ID.
 // The late one is listed under its own name.
 const later=[...laterBooks.flatMap(b=>b.list),...requests].filter(c=>lantern.won(battleId(c)));
 complete=new Set([...read('victories'),...varda.wins,...later.map(c=>c.id),...(under?.won||[])]);
 volume=null;
 select(all.find(c=>c.id===location.hash.slice(1))||first(all.filter(c=>!c.contract&&!c.dungeon)));
 if(refocusRow)entries.children[volume.list.indexOf(current)].focus({preventScroll:true});
 if(refocusAct)actLinks.find(a=>a.classList.contains('chosen'))?.focus({preventScroll:true});
}
if(actLinks){
 addEventListener('online',()=>paintChapter(current));
 entries.addEventListener('scroll',markOverflow,{passive:true});
 if(globalThis.ResizeObserver)new ResizeObserver(markOverflow).observe(entries);
 else addEventListener('resize',markOverflow);
 document.fonts?.addEventListener?.('loadingdone',markOverflow);
 const modified=e=>e.altKey||e.ctrlKey||e.metaKey||e.shiftKey;
 function show(i){
  const c=target(books[i]);
  if(c!==current||location.hash!=='#'+c.id)select(c,true);
  actLinks[i].focus({preventScroll:true});
 }
 for(const [i,a] of actLinks.entries()){
  a.onclick=e=>{
   if(e.defaultPrevented||modified(e)||e.button>0)return;
   e.preventDefault();
   show(i);
  };
  a.onkeydown=e=>{
   if(modified(e))return;
   const n=actLinks.length;
   const dest={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1,' ':i}[e.key];
   if(e.key==='ArrowDown'){
    e.preventDefault();
    show(i);
    entries.children[volume.list.indexOf(current)].focus();
   }else if(Number.isInteger(dest)){
    e.preventDefault();
    show(dest);
   }
  };
 }
}
document.querySelectorAll('[data-change]').forEach(btn=>{
 const delta=Number(btn.dataset.change);
 btn.innerHTML=icon(delta>0?'right':'left');
 btn.onclick=()=>{
  const index=(books.indexOf(volume)+delta+books.length)%books.length;
  select(target(books[index]),true);
  btn.focus({preventScroll:true});
 };
});
entries.addEventListener('keydown',e=>{
 const d={ArrowDown:1,ArrowUp:-1,Home:-Infinity,End:Infinity}[e.key];
 if(!d)return;
 e.preventDefault();
 const i=Math.min(volume.list.length-1,Math.max(0,volume.list.indexOf(current)+d));
 select(volume.list[i],true);entries.children[i].focus({preventScroll:true});
});
$('#read').onclick=()=>{
 const c=current;
 if(c.dungeon){location.assign(under.all);return}
 $('#scene-act').textContent=volume.label+' · '+volume.title;
 $('#scene-title').textContent=c.title;
 $('#scene-play').textContent='Watch opening';
 $('.watch').href=c.mapArt?lantern.preview(battleId(c)):city.includes(c)?varda.link('opening',c.id,{back:'chapters'}):
  editionURL('/v2/scene/?battle='+c.id+'&when=in&back=chapters');
 $('#preface').textContent=volume.list[0]===c?volume.summary:volume.epigraph||volume.summary;
 const shots=c.contract?'diary/'+c.id:'cinema-'+c.id+'-in';
 const painted=chapterArt(c);
 $('.plate').style.backgroundImage='url('+(painted||(c.mapArt||plate(c)?backdrop(c):art+shots+'.webp'))+')';
 $('.plate').style.backgroundPosition=painted?'center':c.position||'';
 $('dl').replaceChildren(...c.opening.flatMap(({speaker,line})=>{
  const dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=speaker;dd.textContent=line;return [dt,dd];
 }));
 scene.showModal();scene.scrollTop=0;
};
$('#close').onclick=()=>scene.close();
scene.addEventListener('click',e=>{
 if(e.target!==scene)return;
 const {left,right,top,bottom}=scene.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)scene.close();
});
addEventListener('pageshow',e=>{if(e.persisted){if(scene.open)scene.close();restore()}});
addEventListener('hashchange',restore);
addEventListener('storage',e=>{if(!e.key||e.key==='fallow.varda.2'||e.key==='fallow.lantern.2'||e.key==='fallow.trials'||e.key.startsWith('fallow.dungeon.')||e.key.startsWith('fallow.v2.'))restore()});
restore();
