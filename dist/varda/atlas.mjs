import {isV5} from '../v5/film/edition.mjs';
import {companyControl,jobControl} from '../v5/map-company.mjs';
import {companyLink} from '../v4/company/routes.mjs';
import {route as editionURL,campaign3,isV4} from '../v3/routes.mjs';
// The Act III road uses the painted camera and controls of Acts I and II.
// Neither changing a pin nor opening the map can grant a discovery.
import {paintedAtlas,mapControls,mapKey} from '../shrine/painted-atlas.mjs';
import {vardaPanels} from '../shrine/atlas-plates.mjs';
import {viewSettings} from '../v2/preferences.mjs';
import {winterStory} from '../shrine/winter-index.mjs';
import {icon} from '../shrine/icons.mjs';
import {lanternRoute} from '../shrine/later-chapters.mjs';
import {story,contracts} from './story.mjs';
import {city,roman} from './book-art.mjs';
import {revealed} from './fog.mjs';
import {vardaPainting} from './atlas-paint.mjs';
import {headshot} from './town-faces.mjs';
import {battleAction} from './town-routes.mjs';
import {esc} from './hud-art.mjs';

const town='Candle Arcade';
// In short landscape views a pin alone can leave the district's painted
// subject behind the title bar. Keep the arcade and market together at
// the start, then follow each landmark through the upper streets.
export const cityBounds={
 feast:[48,557,609,897],witness:[78,119,467,435],dye:[614,602,1123,882],
 cistern:[556,314,1027,581],glass:[491,72,920,328],hospice:[1148,399,1579,644],
 lastkey:[1090,23,1563,323]
};
const link=(page,url,label,sign,style='',name=label)=>'<a href="'+esc(url)+'" class="map-link '+style+
 '" data-page-link="'+page+'" aria-label="'+name+'" title="'+name+'">'+icon(sign)+(label?'<span>'+label+'</span>':'')+'</a>';
const control=(action,label,sign,extra='')=>'<button type="button" class="seal" data-act="'+action+
 '" aria-label="'+label+'" title="'+label+'" '+extra+'>'+icon(sign)+'</button>';
const firstOpen=ctx=>story.find(c=>!ctx.wins.includes(c.id))||story.at(-1);
function chapterAddress(ctx,c){
 const id=c.contract?firstOpen(ctx).id:c.id;
 return ctx.edition==='1'?'/crown.html?screen=chapters&chapter='+id:editionURL('/v2/acts/#'+id);
}
const menuLabel=ctx=>ctx.edition==='1'?'Title screen':'Main menu';
function previous(ctx,c){
 if(ctx.returnTo){
  const {page,id}=ctx.returnTo;
  return {href:ctx.link(page,id),label:page==='closing'?'Return to ending':'Return to battle'};
 }
 if(ctx.back==='chapters')return {href:chapterAddress(ctx,c),label:'Chapter select'};
 return {href:ctx.menu,label:menuLabel(ctx)};
}
const locked=(ctx,c)=>c.requires&&!ctx.wins.includes(c.requires)&&!ctx.deployed.includes(c.id)&&!ctx.wins.includes(c.id);
function route(ctx){
 const list=contracts.some(c=>c.id===ctx.id)?contracts:story;
 const visible=revealed(ctx);
 const available=list.filter(c=>visible.includes(c.id)||c.id===ctx.id);
 const current=available.find(c=>c.id===ctx.id)||available[0]||firstOpen(ctx);
 return {list,available,current};
}
function head(ctx,c){
 const wins=story.filter(entry=>ctx.wins.includes(entry.id)).length;
 const classic=ctx.edition==='1';
 const back=previous(ctx,c);
 return '<header class="world-head"><div class="side">'+link(ctx.returnTo?'back':'menu',back.href,'','left','seal back',back.label)+
  '<div class="heading"><span class="sup">Act III · '+wins+' of '+story.length+' victories</span><h2>A Queen for an Hour</h2></div></div>'+
  '<nav aria-label="Campaign"><span class="currency" aria-label="'+ctx.profile.silver+' silver">'+
  icon('coin')+ctx.profile.silver+' <small>silver</small></span>'+
  (isV5()?companyControl(['mara',...ctx.profile.party],ctx.link('jobs',c.id)):
   link('jobs',companyLink(ctx.link('jobs',c.id),ctx.link('atlas',c.id)),isV4()?'Company':'Jobs','jobs','cut compact',isV4()?'Company':'Jobs and gear'))+
  (classic?link('save',ctx.link('save',c.id),'','save','seal','Save game'):'')+
  control('menu','Campaign menu','options','aria-haspopup="dialog" aria-controls="vm-menu"')+'</nav></header>';
}
function previousMap(ctx){
 const previous=winterStory.find(id=>!ctx.profile.cleared?.includes(id))||'thresh';
 return ctx.edition==='1'?'/crown.html?screen=map&chapter='+previous:editionURL('/v2/map/?battle='+previous);
}
const ward=ctx=>lanternRoute(ctx.edition,'map','quarry');
function waymarks(ctx,c){
 const swap=c.contract?link('atlas',ctx.link('atlas',firstOpen(ctx).id),'Main road','left','cut volume-change'):
  ctx.wins.includes('lastkey')?link('nextAct',ward(ctx),'Act IV','right','cut volume-change','Act IV map'):
  link('previous',previousMap(ctx),'Act II','left','cut volume-change','Act II map');
 const select=ctx.edition==='1'?link('chapters',chapterAddress(ctx,c),'Chapter select','book','cut volume-change chapter-access'):'';
 if(isV5())return '<div class="map-links">'+jobControl(ctx.link('jobs',c.id))+select+swap+'</div>';
 const party=['mara',...ctx.profile.party].map(id=>{
  const src=headshot(id)||(id==='mara'?'/shrine/art/mara.webp':'/shrine/art/ally-'+id+'.jpg');
  return '<img src="'+esc(src)+'" alt="">';
 }).join('');
 if(isV4())return '<div class="map-links"><a class="travellers" aria-label="Edit formation" href="'+
  esc(companyLink(ctx.link('jobs',c.id),ctx.link('atlas',c.id)))+'&amp;edit=1">'+party+'</a>'+select+swap+'</div>';
 return '<div class="map-links"><a class="travellers" data-page-link="tavern" aria-label="Manage companions in The Rain Barrel" href="'+
   esc(ctx.link('tavern',c.id))+'">'+party+'</a>'+select+swap+'</div>';
}
function locations(ctx,c,list,available,reveal){
 const pins=available.map(entry=>{
  const {id,title}=entry,active=id===c.id;
  const busy=ctx.pending.includes(id),done=ctx.wins.includes(id),closed=locked(ctx,entry);
  const state=busy?'in progress':closed?'locked':done?'complete':'available';
  const badge=busy?icon('play'):closed?icon('lock'):done?icon('confirm'):roman[list.indexOf(entry)];
  const style=busy?'resumable':closed?'locked':done?'cleared':'open';
  return '<button type="button" data-act="site" data-anchor="'+id+'" data-choose="'+id+'" data-val="'+id+
   '" class="site '+style+(active?' picked':'')+(id===reveal?' arriving':'')+'" aria-current="'+(active?'location':'false')+
   '" aria-label="'+title+', '+state+'"><i>'+badge+'</i><span>'+title+'</span></button>';
 }).join('');
 return '<section class="atlas" aria-label="'+(c.contract?'Tavern contracts':'Act III locations')+'">'+pins+
  '<button type="button" class="site quay" data-act="site" data-anchor="town" data-val="town" aria-label="'+town+'"><i>'+
  icon('home')+'</i><span>'+town+'</span></button></section>'+
  mapControls(c.title);
}
function foot(ctx,c,list,available){
 const {pending,ending,href}=battleAction(ctx,c.id),won=ctx.wins.includes(c.id),closed=locked(ctx,c);
 const action=closed?link('atlas',ctx.link('atlas',firstOpen(ctx).id),'Main road','left','primary cut'):
  ending?link('battle',href,'Watch ending','play','primary cut',ctx.ending===c.id?'Watch ending':'Watch ending, then continue to '+c.title):
  link('battle',href,pending?'Resume':won?'Replay':'Enter battle',
   pending?'play':won?'replay':'strike','primary cut',pending?'Resume battle':won?'Replay battle':'Enter battle');
 const task=closed?'Complete '+story.find(entry=>entry.id===c.requires).title+' to take this contract.':c.brief;
 const step=available.length>1?'<div class="turn-page">'+control('prev-site','Previous location','left')+
  control('cycle','Next location','right')+'</div>':'';
 return '<footer class="world-foot"><div class="quest" aria-live="polite" aria-atomic="true"><span class="sup">'+
  (c.contract?'Contract ':'Battle ')+roman[list.indexOf(c)]+' · '+c.location+'</span><h3 id="vb-title">'+c.title+'</h3><p>'+
  task+'</p></div><div class="actions">'+step+link('town',ctx.link('town',c.id),town,'home','town cut')+action+'</div></footer>';
}
function menu(ctx,c){
 const destinations=[['diary','Field diary','quill'],['contracts','Contracts','loaf'],['save','Save game','save'],['load','Load game','load']];
 return '<dialog id="vm-menu" aria-labelledby="vm-caption"><header><h2 id="vm-caption">Campaign</h2>'+
  control('close','Close menu','close','autofocus')+'</header><nav aria-label="Campaign pages">'+
  destinations.map(([page,label,stamp])=>link(page,ctx.link(page,c.id),label,stamp,'cut')).join('')+
  link('chapters',chapterAddress(ctx,c),'Chapters','book','cut')+
  (ctx.returnTo?link('menu',ctx.menu,menuLabel(ctx),'left','cut'):'')+
  (ctx.wins.includes('lastkey')?link('previous',previousMap(ctx),'Act II map','left','cut'):'')+
  link('nextAct',ward(ctx),'Act IV map','right','cut')+
  (locked(ctx,c)?'':link('opening',ctx.link('opening',c.id,{back:'atlas'}),'Watch opening','play','cut'))+
  (ctx.wins.includes(c.id)?link('closing',ctx.link('closing',c.id,{back:'atlas'}),'Watch ending','crown','cut'):'')+
  '</nav></dialog>';
}
export function markup(ctx,c=route(ctx).current,reveal=''){
 const {list,available}=route(ctx);
 return head(ctx,c)+waymarks(ctx,c)+locations(ctx,c,list,available,reveal)+foot(ctx,c,list,available)+menu(ctx,c);
}

export async function mount(root,ctx){
 const {list,available,current}=route(ctx);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const prefs=viewSettings(ctx.edition);
 const capture=ctx.capture;
 document.body.classList.toggle('still',prefs.reduce||capture);
 const prior=story[story.indexOf(current)-1]?.id;
 // A town visit or chapter replay must not replay the cloud lift just
 // because the previous victory is still the active save.
 const third=campaign3(),source=third?ctx.from:ctx.from||ctx.active;
 let c=current,departed=prior&&source===prior&&ctx.wins.includes(prior)&&!ctx.wins.includes(c.id)&&
  (!third||c===firstOpen(ctx))?prior:'';
 let reveal=departed?c.id:'';
 const space=id=>id==='town'?town:list.find(entry=>entry.id===id)?.title;
 const painting=paintedAtlas(root,()=>({
  selected:c.id,preferred:ctx.active,chapters:list,cleared:ctx.wins,reveal,departed,space,roman,prefs,capture
 }),{src:city,first:'feast',bounds:third?cityBounds:undefined,panels:vardaPanels,known:new Set(revealed(ctx)),create:world=>vardaPainting(world,ctx)});
 const $=q=>root.querySelector(q);
 const controller=new AbortController(),{signal}=controller;
 function render(){
  root.innerHTML=markup(ctx,c,!capture&&!prefs.reduce?reveal:'');
  document.title='A Queen for an Hour · The Fallow Crown';
  document.body.dataset.chapter=c.id;
 }
 function choose(next){
  if(!next)return;
  if(c.id!==next.id){
   const previous=document.activeElement?.dataset.act;
   c=next;render();
   history.replaceState(history.state,'',ctx.link('atlas',c.id,capture?{capture:'1'}:{}));
   painting.update();
   painting.restoreFocus(previous);
  }
  painting.focus(c.id);
 }
 const cycle=step=>choose(available[(available.indexOf(c)+step+available.length)%available.length]);
 render();
 painting.edition('varda');
 if(capture)await Promise.all([document.fonts.ready,painting.ready]);
 painting.magnify(0);
 if(departed)painting.focus(departed,true);
 painting.focus(c.id,!departed);
 departed='';reveal='';
 root.addEventListener('click',e=>{
  const item=e.target.closest('button[data-act]');
  if(!item)return;
  switch(item.dataset.act){
   case 'site':if(item.dataset.anchor==='town')location.assign(ctx.link('town',c.id));
    else choose(available.find(entry=>entry.id===item.dataset.anchor));break;
   case 'cycle':cycle(1);break;
   case 'prev-site':cycle(-1);break;
   case 'north':painting.focus();break;
   case 'focus':painting.focus(c.id);break;
   case 'menu':$('#vm-menu').showModal();break;
   case 'close':$('#vm-menu').close();break;
  }
 },{signal});
 window.addEventListener('keydown',e=>{
  if($('#vm-menu').open||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)location.assign(previous(ctx,c).href)}
  else mapKey(e,painting,c.id,cycle);
 },{signal});
 motion.addEventListener('change',()=>{
  document.body.classList.toggle('still',prefs.reduce||capture);
  painting.focus(c.id,true);
 },{signal});
 return ()=>{controller.abort();painting.hide()};
}
