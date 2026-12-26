import {isV5} from '../v5/film/edition.mjs';
import {companyControl,jobControl} from '../v5/map-company.mjs';
import {connectedRoad} from '../shrine/cartography.mjs';
// Load ../shrine/ledger.css, then ../v2/map/map.css (edition 2 only),
// ../varda/atlas.css and ./atlas.css. Pass <main id="folio"> as root.
// This page shares the original map's camera, glints, cloud bank and controls.
import {paintedAtlas,mapControls,mapKey} from '../shrine/painted-atlas.mjs';
import {icon} from '../shrine/icons.mjs';
import {viewSettings} from '../v2/preferences.mjs';
import {acts,chapters} from './story.mjs';
import {bySeat} from './companions.mjs';
import {inventory} from './gems-core.mjs';
import {paintingFor,illuminate} from './atlas-paint.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {choice,seal,stateLabel,trigger,showChoice} from '../v3/heroic/choice.mjs';

const roman=['I','II','III','IV'];
const town=volume=>volume.act===4?'Chalk Hollow':'Ferry Steps';
const fit='The Jeweller · Fit gems';
const link=(page,label,sign,style='',name=label)=>'<button type="button" class="map-link '+style+
 '" data-page-link="'+page+'" aria-label="'+name+'" title="'+name+'">'+icon(sign)+(label?'<span>'+label+'</span>':'')+'</button>';
const control=(action,label,sign,extra='')=>'<button type="button" class="seal" data-act="'+action+
 '" aria-label="'+label+'" title="'+label+'" '+extra+'>'+icon(sign)+'</button>';

// Practice, bookmarks and battles in progress may be beyond the current
// frontier. Keep those seals without upgrading any intervening battles.
export function route({act,chapter,profile={},edition,from,back,ending,heldIds=[],heroic}){
 const volume=acts.find(entry=>entry.act===Number(act))||acts[0];
 const list=chapters.filter(c=>c.act===volume.act);
 const wins=Array.isArray(profile.cleared)?profile.cleared:[];
 const pending=profile.battle?.id;
 // Keep the original return destination even with several paused fights.
 const held=new Set(heldIds);
 if(pending)held.add(pending);
 const frontier=list.find(c=>!wins.includes(c.id))||list.at(-1);
 const current=list.find(c=>c.id===chapter)||list.find(c=>c.id===pending)||frontier;
 const available=list.filter(c=>c===current||c===frontier||wins.includes(c.id)||held.has(c.id));
 const isolated=available.filter(c=>c.number>frontier.number).map(c=>c.id);
 const prior=list[current.number-2]?.id;
 const departed=current===frontier&&prior&&from===prior&&wins.includes(prior)&&!wins.includes(current.id)?prior:'';
 const party=['mara','ivo','sela'].map(seat=>bySeat(profile,seat)).filter(Boolean);
 const modes=String(edition)==='1'?[]:list.map(c=>choice(c.id,profile,heroic)).filter(Boolean);
 return {list,current,frontier,available,visibleRoad:connectedRoad(list,available),isolated,volume,wins,pending,held,departed,back,ending,party,
  ...(modes.length?{choices:Object.fromEntries(modes.map(mode=>[mode.id,mode]))}:{}),
  gems:inventory(wins).length,classic:String(edition)==='1'};
}

function head({list,volume,wins,classic,gems,back,party}){
 const victories=list.filter(c=>wins.includes(c.id)).length;
 return '<header class="world-head"><div class="side">'+
  link('back','','left','seal back',back==='ending'?'Play ending':back==='battle'?'Return to battle':back==='title'?'Title screen':'Chapter select')+
  '<div class="heading"><span class="sup">Act '+volume.numeral+' · '+victories+' of '+list.length+
  ' victories</span><h2>'+volume.name+'</h2></div></div><nav aria-label="Campaign">'+
  '<button type="button" data-page-link="gems" class="currency" aria-label="'+gems+' gems · Fit gems" title="'+fit+'">'+
  '<i aria-hidden="true"></i>'+gems+' <small>gems</small></button>'+
  (isV5()?companyControl(party.map(hero=>hero.recruit||hero.id)):
   link('jobs',isV4()?'Company':'Jobs','jobs','cut compact',isV4()?'Company':'Jobs · Train skills and equip gear'))+
  link('relics','Relics','crown','cut compact','The Reliquary · Relics and summons')+
  (classic?link('save','','save','seal','Save game'):'')+
  control('menu','Campaign menu','options','aria-haspopup="dialog" aria-controls="vm-menu"')+'</nav></header>';
}

function waymarks({classic,volume,wins,party},c){
 const select=classic?link('chapters','Chapter select','book','cut volume-change chapter-access'):'';
 const next=volume.act===4&&wins.includes('firebird');
 const shortcut=next?link('nextAct','Act V','right','cut volume-change','Act V map'):
  link('previousAct',volume.act===4?'Act III':'Act IV','left','cut volume-change',volume.act===4?'Act III map':'Act IV map');
 if(isV5())return '<div class="map-links">'+jobControl('/v4/lantern/?v=3&screen=jobs&battle='+c.id)+select+shortcut+'</div>';
 const portraits=party.map(hero=>'<img src="'+hero.portrait+'" alt="'+hero.name+'">').join('');
 if(isV4())return '<div class="map-links"><button type="button" class="travellers" data-page-link="formation" aria-label="Edit formation" title="Edit formation">'+portraits+'</button>'+select+shortcut+'</div>';
 return '<div class="map-links"><button type="button" class="travellers" data-page-link="gems" aria-label="Fit the company’s gems" title="'+
  fit+'">'+portraits+'</button>'+select+shortcut+'</div>';
}

function locations({available,held,wins,volume,choices},c,reveal){
 const pins=available.map(({id,title,number})=>{
  const active=id===c.id,busy=held.has(id),done=wins.includes(id);
  const state=busy?'in progress':done?'complete':'available';
  const badge=busy?icon('play'):done?icon('confirm'):roman[number-1];
  const style=busy?'resumable':done?'cleared':'open';
  return '<button type="button" data-act="site" data-anchor="'+id+'" data-choose="'+id+'" data-val="'+id+
   '" class="site '+style+(active?' picked':'')+(id===reveal?' arriving':'')+'" aria-current="'+(active?'location':'false')+
   '" aria-label="'+title+', '+state+stateLabel(choices?.[id])+'"><i>'+badge+'</i><span>'+title+'</span>'+seal(choices?.[id])+'</button>';
 }).join('');
 return '<section class="atlas" aria-label="Act '+volume.numeral+' locations">'+pins+
  '<button type="button" class="site quay" data-act="site" data-anchor="town" data-val="town" data-page-link="village" aria-label="'+
  town(volume)+' · Village"><i>'+icon('home')+'</i><span>'+town(volume)+'</span></button></section>'+
  mapControls(c.title);
}

function foot({available,held,wins,volume,ending,choices},c){
 const busy=held.has(c.id),won=wins.includes(c.id);
 const heroic=choices?.[c.id];
 const style='primary cut'+(heroic?' hc-standard':'');
 const prefix=heroic?'<small>Standard</small>':'';
 const suffix=heroic?' · Standard':'';
 const action=ending===c.id?link('battle',prefix+'Play ending','video',style,'Play ending'+suffix):
  link('battle',prefix+(busy?'Resume':won?'Replay':'Enter battle'),busy?'play':won?'replay':'strike',
  style,(busy?'Resume battle':won?'Replay battle':'Enter battle')+suffix);
 const step=available.length>1?'<div class="turn-page">'+control('prev-site','Previous location','left')+
  control('cycle','Next location','right')+'</div>':'';
 return '<footer class="world-foot"><div class="quest" aria-live="polite" aria-atomic="true"><span class="sup">'+
  'Battle '+roman[c.number-1]+' · '+c.subtitle.replace(/^[IV]+ · /,'')+'</span><h3>'+c.title+'</h3><p>'+
  c.goal+'</p></div><div class="actions">'+step+link('village',town(volume),'home','town cut',town(volume)+' · Village')+action+trigger(heroic)+'</div></footer>';
}

function menu({wins,volume,pending,list,choices,ending},c){
 const other=list.find(entry=>entry.id===pending&&entry!==c);
 const destinations=[['diary','Field diary','quill'],['chapters','Chapters','book'],
  ['save','Save game','save'],['load','Load game','load'],
  ['previousAct',volume.act===4?'Act III map':'Act IV map','left']];
 // Phone styles hide the gem counter. The shortest landscape layouts
 // also hide the portraits, so retain a named route in the campaign menu.
 if(campaign3())destinations.splice(2,0,['gems','Fit gems','reliquary']);
 if(volume.act===4)destinations.push(['nextAct','Act V map','right']);
 destinations.push(['prelude','Act '+volume.numeral+' introduction','video'],['scene','Watch opening','play']);
 if(wins.includes(c.id)){
  const alternate=choices?.[c.id]?.alternate;
  destinations.push(['ending',alternate?'Standard ending':'Watch ending','crown']);
  if(alternate&&ending!==c.id)destinations.push(['epilogue','Watch epilogue','quill']);
 }
 destinations.push(['menu','Title screen','crown']);
 return '<dialog id="vm-menu" aria-labelledby="vm-caption"><header><h2 id="vm-caption">Campaign</h2>'+
  control('close','Close menu','close','autofocus')+'</header><nav aria-label="Campaign pages">'+
  destinations.map(([page,label,stamp])=>link(page,label,stamp,'cut')).join('')+
  (other?link('resume','Resume','play','cut','Resume '+other.title):'')+'</nav></dialog>';
}
export function markup(road,c=road.current,reveal=''){
 return head(road)+waymarks(road,c)+locations(road,c,reveal)+foot(road,c)+menu(road,c);
}

export async function mountAtlas(root,ctx){
 const road=route(ctx),{list,available,volume,wins,current}=road;
 const edition=road.classic?'1':'2',prefs=viewSettings(edition),capture=!!ctx.capture;
 const body=document.body,controller=new AbortController(),{signal}=controller;
 body.classList.add('illuminated');
 body.classList.toggle('still',prefs.reduce||capture);
 Object.assign(body.dataset,{page:'map',version:edition,lanternAtlas:volume.numeral});
 root.setAttribute('aria-label','Campaign map');
 root.inert=true;
 root.insertAdjacentHTML('beforebegin','<div id="world" aria-hidden="true"></div><div id="veil"></div>');
 const plate=paintingFor(volume.act,list,road.isolated);
 let c=current,departed=road.departed,reveal=departed?c.id:'';
 const space=id=>id==='town'?town(volume):list.find(entry=>entry.id===id)?.title;
 const painting=paintedAtlas(root,()=>({
  selected:c.id,preferred:road.pending,chapters:list,cleared:wins,reveal,departed,space,roman,prefs,capture
 }),{src:plate.src,first:list[0].id,bounds:plate.bounds,panels:campaign3()?plate.panels:undefined,
  create:(world,shown)=>illuminate(world,plate,shown,road.visibleRoad)});
 const $=q=>root.querySelector(q);
 function render(){
  root.innerHTML=markup(road,c,!capture&&!prefs.reduce?reveal:'');
  body.dataset.chapter=c.id;
 }
 function choose(next){
  if(!next)return;
  if(next!==c){
   const previous=document.activeElement?.dataset.act;
   c=next;render();
   ctx.selected?.(c.id);
   painting.update();
   painting.restoreFocus(previous);
  }
  painting.focus(c.id);
 }
 const cycle=step=>choose(available[(available.indexOf(c)+step+available.length)%available.length]);
 // Moving the map's cursor must not replace the battle we came from.
 const back=()=>ctx.go('back',road.back==='battle'&&road.pending?road.pending:c.id);
 render();
 painting.edition(volume.act);
 // The map uses design coordinates, so selecting a chapter, opening the
 // village and going back need not wait for a large image to decode.
 if(capture)await Promise.all([document.fonts.ready,painting.ready]);
 painting.magnify(0);
 if(departed)painting.focus(departed,true);
 painting.focus(c.id,!departed);
 departed='';reveal='';
 root.addEventListener('click',e=>{
  const item=e.target.closest('button');
  if(!item)return;
  if(item.dataset.hc)return showChoice(item,road.choices?.[c.id],c.title,'map');
  const page=item.dataset.pageLink;
  if(page){
   if($('#vm-menu').open)$('#vm-menu').close();
   if(page==='back')back();
   else if(page==='resume')ctx.go('battle',road.pending);
   else ctx.go(page,c.id);
   return;
  }
  switch(item.dataset.act){
   case 'site':choose(available.find(entry=>entry.id===item.dataset.anchor));break;
   case 'cycle':cycle(1);break;
   case 'prev-site':cycle(-1);break;
   case 'north':painting.focus();break;
   case 'focus':painting.focus(c.id);break;
   case 'menu':$('#vm-menu').showModal();break;
   case 'close':$('#vm-menu').close();break;
  }
 },{signal});
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
  if(e.key==='Escape'){e.preventDefault();back()}
  else mapKey(e,painting,c.id,cycle);
 },{signal});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{
  body.classList.toggle('still',prefs.reduce||capture);
  painting.focus(c.id,true);
 },{signal});
 root.inert=false;
 return ()=>{controller.abort();painting.hide()};
}
