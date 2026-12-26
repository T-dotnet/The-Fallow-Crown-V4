import {isV5} from '../../v5/film/edition.mjs';
import {companyControl,jobControl} from '../../v5/map-company.mjs';
import {companyLink} from '../../v4/company/routes.mjs';
import {route as editionURL,isV4} from '../../v3/routes.mjs';
import {paintedPortrait} from '../../shrine/portraits.mjs';
import {paintedAtlas,mapControls,mapKey} from '../../shrine/painted-atlas.mjs';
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
const link=(href,label,sign,style='',name=label)=>'<a href="'+editionURL(href)+'" class="map-link '+style+
 '" aria-label="'+name+'" title="'+name+'">'+icon(sign)+(label?'<span>'+label+'</span>':'')+'</a>';
const control=(action,label,sign)=>'<button type="button" class="seal" data-act="'+action+
 '" aria-label="'+label+'" title="'+label+'">'+icon(sign)+'</button>';
const safe=url=>url.replaceAll('&','&amp;');
let view=road.initial,departed=road.departed,reveal=road.reveal;
const chapterId=()=>view.chapterId||view.id;
const space=id=>id==='town'?view.town.name:view.list.find(c=>c.id===id)?.title;
const painting=paintedAtlas(root,()=>({
 selected:view.selected,preferred:road.returnId||road.initial.id,chapters:view.list,cleared:view.lit,
 cuts:view.cuts,visibleRoad:view.visibleRoad,bounds:view.bounds,reveal,departed,space,roman,prefs,capture
}));

function head(routes){
 const {act,north,progress,list}=view,returning=road.returnId;
 const balance=road.profile.silver;
 return '<header class="world-head"><div class="side">'+
  link(road.backTo(chapterId()),'','left','seal back',returning?'Back to battle':road.chapters?'Chapter select':'Main menu')+
  '<div class="heading"><span class="sup">Act '+(north?'II':'I')+' · '+progress+' of '+list.length+
  ' victories</span><h2>'+act.title+'</h2></div></div>'+
  '<nav aria-label="Campaign"><span class="currency" aria-label="'+balance+' silver">'+
  icon('coin')+balance+' <small>silver</small></span>'+
  (isV5()?companyControl(['mara',...road.profile.party],routes.jobs):
   link(safe(companyLink(routes.jobs,routes.map)),isV4()?'Company':'Jobs','jobs','cut compact',isV4()?'Company':'Jobs and gear'))+
  link('/v2/acts/#'+chapterId(),'Chapters','book','cut compact','Chapter select')+'</nav></header>';
}

function waymarks(routes){
 const {north,otherId,town}=view;
 const swap=link(safe(road.address(otherId)),north?'Act I':'Act II',north?'left':'right','cut volume-change');
 const varda=road.won('thresh')?link('/varda/?v=2','Act III','crown','cut volume-change varda','Act III · Varda'):'';
 if(isV5())return '<div class="map-links">'+jobControl(routes.jobs)+swap+varda+'</div>';
 const party=['mara',...road.profile.party].map(id=>'<img src="'+
  (paintedPortrait(id)||'/shrine/art/'+(id==='mara'?'mara.webp':'ally-'+id+'.jpg'))+'" alt="">').join('');
 const company=isV4()?'<a href="'+safe(companyLink(routes.jobs,routes.map))+'&amp;edit=1" class="travellers" aria-label="Edit formation">'+party+'</a>':
  '<a href="'+safe(routes.tavern)+'" class="travellers" aria-label="Manage companions in '+town.tavern+'">'+party+'</a>';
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
  const busy=road.pending(c.id),done=road.won(c.id),locked=preview&&!road.visited(c.id);
  const status=busy?'in progress':locked?'locked':done?'complete':'available';
  const badge=busy?icon('play'):locked?icon('lock'):done?icon('confirm'):roman[view.list.indexOf(c)];
  const lift=c.id===reveal&&!prefs.reduce&&!capture?'arriving ':'';
  return pin(c.id,lift+(busy?'resumable':locked?'locked':done?'cleared':'open'),badge,c.title+', '+status);
 }).join('');
 return '<section class="atlas" aria-label="Act '+(view.north?'II':'I')+' locations">'+markers+
  pin('town','quay',icon('home'),town.name)+'</section>'+
  mapControls(space(selected));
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
 const routes=travel(chapterId(),'map'),body=document.body;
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
 if(capture)await Promise.all([document.fonts.ready,painting.ready]);
 if(revision!==generation)return;
 painting.update();
 painting.focus(selected,initial&&!departed);
 departed='';reveal='';
 painting.restoreFocus(previous);
 body.dataset.ready='true';
}

function choose(id){
 if(id==='town'){location.assign(travel(chapterId(),'map').town);return}
 if(!view.available.some(c=>c.id===id))return;
 if(id===view.id&&!view.chapterId){painting.focus(view.selected);return}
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
 if(e.key==='Escape'){e.preventDefault();location.assign(road.backTo(chapterId()))}
 else mapKey(e,painting,view.selected,step=>choose(view.cycle(step)));
});
motion.addEventListener('change',()=>{
 document.body.classList.toggle('still',prefs.reduce||capture);
 painting.focus(view.selected,true);
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('fallow.v2.'))location.reload()});
render(true);
