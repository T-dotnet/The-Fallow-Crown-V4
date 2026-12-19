import {paintedAtlas} from '../../shrine/painted-atlas.mjs';
import {viewSettings} from '../preferences.mjs';
import {icon} from '../../shrine/icons.mjs';
import {travel} from '../acts/profile.mjs';
import {mapRoad,roman} from './road.mjs';

const root=document.getElementById('folio');
const road=mapRoad(location.search);
const capture=new URLSearchParams(location.search).has('capture');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const prefs=viewSettings();
document.body.classList.toggle('still',prefs.reduce||capture);
const link=(href,label,sign,style='',name=label)=>'<a href="'+href+'" class="map-link '+style+
 '" aria-label="'+name+'" title="'+name+'">'+icon(sign)+(label?'<span>'+label+'</span>':'')+'</a>';
const control=(action,label,sign)=>'<button type="button" class="seal" data-act="'+action+
 '" aria-label="'+label+'" title="'+label+'">'+icon(sign)+'</button>';
const safe=url=>url.replaceAll('&','&amp;');
let view=road.initial,departed=road.departed,reveal=road.reveal;
const space=id=>id==='town'?view.town.name:view.list.find(c=>c.id===id)?.title;
const painting=paintedAtlas(root,()=>({
 selected:view.selected,chapters:view.list,cleared:view.lit,reveal,departed,space,roman,prefs,capture
}));

function head(routes){
 const {act,north,progress,list}=view,returning=road.returnId;
 const balance=road.profile.silver;
 return '<header class="world-head"><div class="side">'+
  link(road.back,'','left','seal back',returning?'Back to battle':'Main menu')+
  '<div class="heading"><span class="sup">Act '+(north?'II':'I')+' · '+progress+' of '+list.length+
  ' victories</span><h2>'+act.title+'</h2></div></div>'+
  '<nav aria-label="Campaign"><span class="currency" aria-label="'+balance+' silver">'+
  '<i class="piece-of-silver" aria-hidden="true">✦</i>'+balance+' <small>silver</small></span>'+
  link(safe(routes.jobs),'Jobs','jobs','cut compact','Jobs and gear')+
  link('/v2/acts/#'+view.id,'Chapters','quill','cut compact','Chapter select')+'</nav></header>';
}

function waymarks(routes){
 const {north,otherId,town}=view;
 const party=['mara',...road.profile.party].map(id=>'<img src="/shrine/art/'+
  (id==='mara'?'mara.webp':'ally-'+id+'.jpg')+'" alt="">').join('');
 const company='<a href="'+safe(routes.tavern)+'" class="travellers" aria-label="Manage companions in '+town.tavern+'">'+party+'</a>';
 const swap=link(safe(road.address(otherId)),north?'Act I':'Act II',north?'left':'right','cut volume-change');
 const varda=road.won('thresh')?link('/varda/?v=2','Act III','crown','cut volume-change varda','Act III · Varda'):'';
 return '<div class="map-links">'+company+swap+varda+'</div>';
}

function pin(id,style,chip,label){
 const selected=view.selected===id;
 return '<button type="button" class="site '+style+(selected?' picked':'')+'" data-act="site" data-anchor="'+id+
  '" data-val="'+id+'" aria-label="'+label+'" aria-current="'+(selected?'location':'false')+'"><i>'+
  chip+'</i><span>'+space(id)+'</span></button>';
}

function locations(){
 const {road:places,preview,town,selected}=view;
 const markers=places.map(c=>{
  const busy=road.pending(c.id),done=road.won(c.id),locked=preview&&!road.deployed(c.id);
  const status=busy?'in progress':locked?'locked':done?'complete':'available';
  const badge=busy?icon('play'):locked?icon('lock'):done?icon('confirm'):roman[view.list.indexOf(c)];
  const lift=c.id===reveal&&!prefs.reduce&&!capture?'arriving ':'';
  return pin(c.id,lift+(busy?'resumable':locked?'locked':done?'cleared':'open'),badge,c.title+', '+status);
 }).join('');
 return '<section class="atlas" aria-label="Act '+(view.north?'II':'I')+' locations">'+markers+
  pin('town','quay',icon('home'),town.name)+'</section>'+
  '<div class="map-zoom" role="group" aria-label="Map view">'+control('north','Map overview','reset')+
  control('focus','Center on '+space(selected),'targets')+'</div>';
}

function foot(routes){
 const {available,primary,location,caption,town,c}=view;
 const cycle=available.length>1?'<div class="turn-page">'+control('prev-site','Previous location','left')+
  control('cycle','Next location','right')+'</div>':'';
 return '<footer class="world-foot"><div class="quest" aria-live="polite" aria-atomic="true">'+
  '<span class="sup">'+location+'</span><h3>'+c.title+'</h3><p>'+caption+'</p></div>'+
  '<div class="actions">'+cycle+link(safe(routes.town),town.name,'home','town cut')+
  link(safe(primary.url),primary.label,primary.icon,'primary cut')+'</div></footer>';
}

let generation=0;
async function render(initial=false){
 const revision=++generation,{id,north,selected}=view;
 const routes=travel(id,'map'),body=document.body;
 const previous=document.activeElement?.dataset.act;
 body.dataset.act=north?'II':'I';
 body.dataset.chapter=id;
 body.dataset.ready='false';
 document.title=view.act.title+' · The Fallow Crown';
 painting.edition(north);
 root.innerHTML=head(routes)+waymarks(routes)+locations()+foot(routes);
 if(initial){
  painting.magnify(0);
  painting.focus(departed||selected,true);
  if(road.crossing&&!capture&&!prefs.reduce)document.getElementById('world').classList.add('crossing');
 }else painting.update();
 await Promise.all([document.fonts.ready,painting.ready]);
 if(revision!==generation)return;
 painting.update();
 painting.focus(selected,initial&&!departed);
 departed='';reveal='';
 if(previous&&previous!=='site')root.querySelector('[data-act="'+previous+'"]')?.focus({preventScroll:true});
 else if(previous)root.querySelector('.site.picked')?.focus({preventScroll:true});
 body.dataset.ready='true';
}

function choose(id){
 if(id==='town'){location.assign(travel(view.id,'map').town);return}
 if(!view.available.some(c=>c.id===id))return;
 if(id===view.id){painting.focus(view.selected);return}
 view=road.select(id);
 history.replaceState(null,'',road.address(id));
 render();
}
root.addEventListener('click',e=>{
 const item=e.target.closest('button[data-act]');
 if(!item)return;
 switch(item.dataset.act){
  case 'site':choose(item.dataset.val);break;
  case 'cycle':choose(view.cycle(1));break;
  case 'prev-site':choose(view.cycle(-1));break;
  case 'north':painting.focus();break;
  case 'focus':painting.focus(view.selected);break;
 }
});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
 const key=e.key;
 if(key==='Escape')location.assign(road.back);
 else if(key==='Home')painting.focus();
 else if(key==='End')painting.focus(view.selected);
 else if(key==='+'||key==='=')painting.magnify(1.28);
 else if(key==='-'||key==='_')painting.magnify(1/1.28);
 else if(key==='ArrowRight'||key==='ArrowDown')choose(view.cycle(1));
 else if(key==='ArrowLeft'||key==='ArrowUp')choose(view.cycle(-1));
 else return;
 e.preventDefault();
});
motion.addEventListener('change',()=>{
 document.body.classList.toggle('still',prefs.reduce||capture);
 painting.focus(view.selected,true);
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('fallow.v2.'))location.reload()});
render(true);
