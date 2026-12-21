// Load ./reliquary.css alongside the existing page. This screen has its
// own scroll region and uses the same prize ledger as battle preparation.
import {arch,workshop} from './shop.mjs';
import {icon} from '../shrine/icons.mjs';
import {engraving,setting,gemArt} from './gems-art.mjs';
import {heroes,inventory} from './gems-core.mjs';
import {previous,echoes,prize,attach,relics} from './honours.mjs';
import {byId} from './story.mjs';
import {equipmentPlaces,fittingSeat,openPlaceHint,returnLabel} from './kit-seats.mjs';
import {campaign3,illustratedRoot} from '../v3/routes.mjs';
import {heroicCalls,heroicSet,equipReward,normalizeRewards,rewardSlots} from '../v3/heroic/rewards.mjs';
import {cabinet as heroicCabinet} from '../v3/heroic/rewards-ui.mjs';
import {tablet} from '../v3/summons/icons.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../v3/settlements/accent.mjs').catch(()=>null):null;

const sources={bell:'I · The Drowned Bell',thresh:'II · The Gilded Thresher',glass:'III · The Winter Garden',lastkey:'III · The Last Key'};
const site=id=>sources[id]||(byId(id).act===4?'IV':'V')+' · '+byId(id).title;
const valid=(list,key)=>Array.isArray(list)&&list.includes(key);
const count=list=>list.filter(x=>x.earned).length+' / '+list.length;
const action=(key,text,attrs='')=>'<button type="button" data-rq="'+key+'" '+attrs+'>'+text+'</button>';
const active=on=>'aria-pressed="'+on+'"';

export function treasury(profile){
 const gear=relics(profile);
 const ledger=echoes.map(o=>{
  const early=previous.includes(o);
  return {...o,source:site(o.id),earned:valid(profile.cleared,o.id)||early&&valid(profile.prior,o.order),
   owner:heroes.find(h=>gear[h]===o.id),cost:early?'2 AP · 3 Focus':'3 AP · 2 Focus'};
 });
 if(campaign3()){
  const {cleared}=normalizeRewards(profile.heroic);
  for(const item of heroicCalls)ledger.push({...item,source:site(item.id)+' · Heroic',
   earned:cleared.includes(item.id),cost:'3 AP · 2 Focus'});
 }
 return ledger;
}

// The medallions use the same repoussé settings as the jeweller. Each
// trophy has its own inset, with a narrow second cut along the lit edge.
const mirror=path=>path+'<g transform="translate(100 0) scale(-1 1)">'+path+'</g>';
const leaf='<path d="M46 66Q17 52 15 31L29 38 21 20 36 31Q29 18 31 11L48 29Z" fill="#e0a254" stroke="#fff0a5" stroke-width="2"/>'+
 '<path d="M46 55Q27 45 24 37L39 44 28 29 46 39Z" fill="#9c2731"/>';
const phoenix=mirror(leaf)+'<path fill="#fee494" d="M13 68Q37 54 41 28L51 10 56 18 68 23 55 26 63 52 86 70 63 64 68 77 55 70 50 93 44 71 30 79 39 64Z"/>'+
 '<path fill="#f75931" d="M35 58Q53 35 48 27Q63 49 53 67L49 81 44 58Z"/><circle cx="53" cy="19" r="2" fill="#64172f"/>';
const clasp='<path d="M49 2 92 22 84 64 50 96 16 64 8 22Z" fill="#ebaf53" stroke="#ffefb3" stroke-width="3"/>'+
 '<path d="M49 10 85 27 78 60 50 86 22 60 15 27Z" fill="#144f60" stroke="#492343" stroke-width="3"/>'+
 mirror('<path d="M35 28 22 31 26 55 47 74 31 43Z" fill="#7bd2c4"/><path d="m26 29 13-7 8 6-10-1Z" fill="#ffd775"/>')+
 '<circle cx="50" cy="44" r="18" fill="#872434" stroke="#fbd47d" stroke-width="5"/><path d="M50 28 60 45 50 60 40 44Z" fill="#ffd67d"/><path d="M50 30V59L41 43Z" fill="#fff0aa"/>';
const stalk='<path d="M50 70V20" stroke="#bb7738" stroke-width="5"/><path d="M50 24Q40 17 50 3 60 17 50 24Z" fill="#fff0a6"/>'+
 [0,10,20].map((d,i)=>'<g transform="translate(0 '+d+')">'+mirror('<path d="M49 35Q37 33 38 18 49 22 49 35Z" fill="'+['#ffe597','#ffc455','#e79038'][i]+'"/>')+'</g>').join('');
const sheaf=mirror('<g transform="rotate(-29 50 68)">'+stalk+'</g>')+stalk+
 '<path d="M39 61H61L68 88Q51 96 32 88Z" fill="#fbd889"/><path d="M26 68Q45 54 74 68L65 76Q40 68 35 77Z" fill="#b03633" stroke="#ffd990" stroke-width="2"/>'+
 '<path d="M50 59 57 68 50 77 43 67Z" fill="#b8ffee"/>';
const dawn='<circle cx="50" cy="41" r="28" fill="#c05c34" stroke="#ffd584" stroke-width="3"/>'+
 mirror('<path d="M7 29 27 46 33 26 50 48V75L20 71Z" fill="#eca24b" stroke="#ffeda1" stroke-width="3"/>'+
 '<path d="M16 41 27 50 36 45 32 58 23 58Z" fill="#197580"/>')+
 '<path d="M50 5 66 46 50 70 34 46Z" fill="#feefa7"/><path d="M50 22 59 46 50 60 41 46Z" fill="#008b95"/>'+
 '<path d="M19 67Q50 59 82 67L79 78Q50 71 21 78Z" fill="#0c4662" stroke="#ffde7a" stroke-width="4"/><path d="M50 71 59 81 50 95 41 81Z" fill="#a6f4db"/>';
const insets={firebird:phoenix,rampart:clasp,seedvault:sheaf,daybreak:dawn};
const seal=(o,call=false)=>o.heroic?'<i class="rq-medal">'+tablet(o.order)+'</i>':'<i class="rq-medal rq-'+o.id+'" aria-hidden="true">'+setting+
 (o.relic&&!call?'<svg viewBox="0 0 100 100">'+insets[o.id]+'</svg>':icon(o.order))+'</i>';

function company(gear,selected,members){
 return '<div class="rq-party" role="group" aria-label="Choose a hero or place">'+heroes.map((h,index)=>{
  const {name,mark,portrait,place,empty}=members[h],worn=prize(gear[h])?.relic;
  const image=empty?'<b class="rq-open">+</b>':'<img src="'+portrait+'" alt="">';
  const number=index&&!empty?'<b class="rq-place">'+index+'</b>':'';
  return action('hero','<span class="rq-face" aria-hidden="true">'+image+number+'<i>'+icon(mark)+'</i></span>'+
   '<span class="rq-name">'+name+'<small>'+(worn||(empty?'Open':'Empty'))+'</small></span>',
   active(selected===h)+' data-key="'+h+'" aria-label="'+name+', '+(empty?'open':place)+', '+(worn||'no relic')+'"');
 }).join('')+'</div>';
}
function cabinet(list,selected,members){
 return '<div class="rq-case" role="group" aria-label="Choose a relic">'+list.map(o=>{
  const tag=o.earned?(o.owner?members[o.owner].name:'Available'):'Locked';
  return action('relic',seal(o)+'<span>'+o.relic+'<small>'+(o.earned?'':icon('lock'))+tag+'</small></span>',
   'data-key="'+o.id+'" '+active(selected===o.id)+' data-state="'+(o.earned?'open':'locked')+'"');
 }).join('')+'</div>';
}
function altar(hero,item,worn,members){
 const same=item.owner===hero,owner=members[item.owner],recipient=members[hero];
 const operation=same?'Remove from ':item.owner?'Move to ':'Equip on ';
 const actionText=operation+recipient.name;
 const note=[!item.earned?'Clear this battle to win the relic and its summon.':owner?'Assigned to '+owner.name+'.':'',
  item.earned&&!same&&worn?'Replaces '+worn.relic+'.':'',recipient.empty?openPlaceHint:''].filter(Boolean).join(' ');
 return '<article class="rq-altar" aria-live="polite" aria-atomic="true">'+arch+
  '<div class="rq-icon">'+engraving+seal(item)+'</div><div class="rq-copy"><small>Act '+item.source+'</small><h2>'+item.relic+'</h2>'+
  '<p>'+item.perk+'</p></div><div class="rq-switch">'+(note?'<p>'+note+'</p>':'')+
  (item.earned?action('equip',icon(same?'left':'confirm')+actionText):'<strong>'+icon('lock')+'Locked</strong>')+'</div></article>';
}
function ledger(calls,id){
 const viewer=campaign3()?illustratedRoot()+'summons/?back=relics&amp;from='+(byId(id)?.id||'quarry'):'';
 return '<section class="rq-calls"><p>In Acts IV and V, open <b>Arts</b> on any hero’s turn. Each summon can be called once per battle.</p>'+
  '<ol>'+calls.map(o=>'<li class="'+(o.earned?'earned':'locked')+'">'+seal(o,true)+'<div><h2>'+o.label+'</h2>'+
   '<small>'+icon(o.earned?'confirm':'lock')+(o.earned?'Earned':'Locked')+' · Act '+o.source+'</small>'+
   '<p>'+o.effect+'</p><strong>'+o.cost+'</strong>'+
   (viewer?'<a class="rq-watch" aria-label="Watch '+o.label+'" href="'+viewer+'#'+o.order+'">'+icon('play')+'Watch</a>':'')+
   '</div></li>').join('')+'</ol></section>';
}

export function mountTreasury(root,{profile,edition,save,go,id,suspended=false,returnTo,panel:requestedPanel}){
 const query=new URLSearchParams(globalThis.location?.search),selectedPanel=query.get('panel')||requestedPanel;
 const third=campaign3(),hash=globalThis.location?.hash||'';
 const prizeId=heroicSet(hash.replace(/^#heroic-/,''))?.id||heroicSet(query.get('reward'))?.id;
 let current=profile,hero=fittingSeat(profile),tab='relics';
 let hunt=prizeId||(selectedPanel==='heroic'&&heroicSet(id)?.id)||normalizeRewards(profile.heroic).cleared[0]||heroicCalls[0].id;
 if(third&&(selectedPanel==='summons'||hash==='#summons'))tab='summons';
 if(third&&(selectedPanel==='heroic'||hash.startsWith('#heroic-')))tab='heroic';
 const members=equipmentPlaces(profile);
 const initial=treasury(current).filter(o=>o.relic);
 let selected=relics(current)[hero]||initial.find(o=>o.earned)?.id||initial[0].id;
 const here=byId(id),fromBattle=returnTo==='battle',back=fromBattle?'Map':returnLabel(returnTo);
 const mapButton=action('map',icon(fromBattle?'quill':'left')+back);
 const battleButton=action('battle',icon(fromBattle?'left':suspended?'play':'strike')+(suspended?'Resume':'Battle'),
  'aria-label="'+(suspended?'Resume battle':fromBattle?'Return to battle':'Enter battle')+'"');
 root.innerHTML='<section class="reliquary" aria-label="The Reliquary" data-edition="'+(Number(edition)===1?1:2)+'">'+workshop('reliquary')+'<div class="rq-body">'+
  '<header class="rq-head">'+(fromBattle?battleButton:mapButton)+
   '<div><small'+(suspended?' class="shop-note"':'')+'>'+(suspended?'Changes apply next battle.':here?'Act '+site(id):'Acts IV and V')+'</small><h1>The Reliquary</h1></div>'+(fromBattle?mapButton:battleButton)+'</header>'+
  '<div class="rq-panel"></div><div class="rq-status" role="status" aria-live="polite"></div></div></section>';
 const screen=root.querySelector('.reliquary'),panel=screen.querySelector('.rq-panel'),status=screen.querySelector('.rq-status');
 function draw(focus){
  const gear=relics(current),calls=treasury(current),list=calls.filter(o=>o.relic),choice=list.find(o=>o.id===selected);
  const gems=inventory(current.cleared).length;
  const before=screen.scrollTop;
  panel.innerHTML='<nav '+(third?'class="rq-hero-nav" ':'')+'aria-label="Collection">'+action('relics','Relics <small>'+count(list)+'</small>',active(tab==='relics'))+
   action('summons','Summons <small>'+count(calls)+'</small>',active(tab==='summons'))+
   (third?action('heroic','Heroic <small>'+count(calls.filter(o=>o.heroic))+'</small>',active(tab==='heroic')):'')+
   action('gems','<i>'+gemArt('ice1')+'</i> Gems <small>'+gems+'</small>')+
   action('jobs',icon('jobs')+'Jobs')+'</nav>'+
   (tab==='summons'?ledger(calls,id):tab==='heroic'?heroicCabinet(current,hunt,hero,members,id):
    '<div class="rq-inventory"><div class="rq-left">'+company(gear,hero,members)+'<p>Choose a hero and a relic. Relics stay with each numbered place.</p>'+
     cabinet(list,selected,members)+'</div>'+altar(hero,choice,prize(gear[hero]),members)+'</div>');
  if(focus){
   const next=panel.querySelector('[data-rq="'+focus.rq+'"]'+(focus.key?'[data-key="'+focus.key+'"]':''));
   next?.focus({preventScroll:true});
   screen.scrollTop=before;
  }
 }
 function send(event){
  const button=event.target.closest('button[data-rq]');
  if(!button||!screen.contains(button))return;
  const {rq,key}=button.dataset,previousTab=tab;
  let fitted=false;
  status.textContent='';
  if((rq==='battle'&&returnTo==='battle')||(rq==='map'&&back!=='Map')){go('back',id);return}
  if(['map','battle','gems','jobs'].includes(rq)){go(rq,id);return}
  if((rq==='hero'||rq==='wearer')&&heroes.includes(key))hero=key;
  if(rq==='relic')selected=key;
  if(rq==='relics'||rq==='summons'||third&&(rq==='heroic'||rq==='hunt')){
   if(rq==='hunt'&&heroicSet(key))hunt=key;
   tab=rq==='hunt'?'heroic':rq;
   if(campaign3()&&globalThis.history?.replaceState&&globalThis.location?.href){
    // Keep an originating village panel in the query when following
    // a gallery link. Returning from a preview reopens the same list.
    const here=new URL(location.href);
    if(['summons','heroic'].includes(here.searchParams.get('panel')))here.searchParams.delete('panel');
    here.searchParams.delete('reward');
    here.hash=tab==='summons'?'summons':tab==='heroic'?'heroic-'+hunt:'';
    history.replaceState(history.state,'',here);
   }
  }
  if(rq==='equip'||rq==='wear'){
   const special=rq==='wear';
   const earned=normalizeRewards(current.heroic);
   if(special&&(!third||tab!=='heroic'||!rewardSlots.includes(key)||!earned.cleared.includes(hunt)))return;
   const worn=special?earned.gear[hero]?.[key]===hunt:relics(current)[hero]===selected;
   const next={...current};
   if(special)next.heroic={...current.heroic,...equipReward(earned,hero,key,worn?null:hunt)};
   else next.relics=attach(current,hero,worn?null:selected);
   let saved=false;
   try{saved=save(next)}catch{}
   if(!saved){
    status.textContent='Could not save. Equipment is unchanged.';
    status.scrollIntoView({block:'nearest'});return;
   }
   fitted=!worn&&(special?next.heroic.gear[hero]?.[key]===hunt:next.relics[hero]===selected);
   current=next;
   const piece=special?heroicSet(hunt)[key]:prize(selected).relic;
   status.textContent=piece+(worn?' removed from ':' assigned to ')+members[hero].name+'.';
  }
  draw(button.dataset);
  if(third&&tab!==previousTab)screen.scrollTop=0;
  if(fitted){
   const anchor=rq==='wear'?panel.querySelector('[data-piece="'+key+'"]'):panel;
   accents?.then(m=>m?.play(anchor,'relic'));
  }
 }
 function escape(e){
  if(e.key!=='Escape'||e.repeat||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
  e.preventDefault();go('back',id);
 }
 draw();
 screen.addEventListener('click',send);
 root.ownerDocument?.addEventListener('keydown',escape);
 return ()=>{root.ownerDocument?.removeEventListener('keydown',escape);screen.removeEventListener('click',send);screen.remove()};
}
