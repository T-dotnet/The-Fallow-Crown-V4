import {impactLabel,reactionHelp} from '../v5/reactions.mjs';
import {movePreview,movementChoices,movementGuide,nextOrder,followUpButton} from '../v5/move-preview.mjs';
import {dialogueButton} from '../v5/dialogue.mjs';
import {resultSheet,winnings} from '../shrine/battle-result.mjs';
import {dossier} from './dossier.mjs';
import {metal,pennant,arch,brocade,divider} from '../shrine/battle-ornaments.mjs';
import {commandButton,commandMetal,endButton,invokeCommand,locket} from './command-art.mjs';
import {phoneCommands} from './phone-command.mjs';
import {blurRow} from '../v3/lens/controls.mjs';
import {route as destination,campaign3,isV4} from '../v3/routes.mjs';
import {paintedPortrait,unitPortrait} from '../shrine/portraits.mjs';
import {header,commandRow,focusAfterDraw,squareChoice} from '../v3/command/field.mjs';
import {artCopy,chanceLabel,condition,skyReport,targetState} from '../v3/command/weather.mjs';
import {iconEdition,campaign,journey,board,chapter,mapId,rules,cell,bells,options,danger,hint,objective,targets,glassfen,focusHeight,titleOfBattle,openingOrder} from './edition.mjs';
import {icon} from '../shrine/icons.mjs';
import {relicCuts,relicIcon} from '../shrine/relic-icons.mjs';
import {afterOrder,approach,describe,forecast,terrain,orderState,waterLevel} from './tactics.mjs';
import {impactBar} from '../v4/ui/impact.mjs';
import {matchupBar} from '../v4/ui/matchup.mjs';
import {previewAction,previewInset,targetControls} from '../v4/ui/orders.mjs';
import * as field from './campaign-hud.mjs';
const route=journey?field.destinations(mapId):null;
const $=q=>document.querySelector(q);
const portrait=id=>paintedPortrait(id)||'../shrine/art/'+(id==='mara'?'mara.webp':'ally-'+({ivo:'archer',sela:'mage'}[id]||id)+'.jpg');
const hp=a=>'style="--hp:'+100*a.hp/a.max+'%"';
const keys={controls:'info',reset:'overview',pin:'arrow',ring:'chime',channel:'tempest',repair:'mallet',storm:'lightning',menu:'options',list:'tiles',back:'left',view:'inspect',guide:'info',dressing:'health',hammer:'mallet'};
const sigil=k=>icon(keys[k]||k);
const cuts=board.boss?relicCuts(mapId==='thresh'):null;
const btn=(id,label,pic=id)=>'<button class="mini" data-do="'+id+'" title="'+label+'" aria-label="'+label+'">'+sigil(pic)+'</button>';
const row=(id,label,pic=id,tail='')=>'<button class="row" data-do="'+id+'">'+sigil(pic)+label+(tail?'<span>'+tail+'</span>':'')+'</button>';
const tide=waterLevel;
const name=(s,id)=>s.units.find(a=>a.id===id);
const exposure=(s,u)=>condition(s,board,u,rules.wet);
const menuLink='<a class="atlas-link" href="'+destination('/v2/menu/',campaign3()||isV4())+'">'+icon('crown')+'Main menu'+icon('right')+'</a>';
const visit=isV4()?'/v4/visit/':'/visit/';
const diaryLink='<a class="atlas-link" href="'+destination('/v2/diary/')+'">'+icon('quill')+'Adventure Diary'+icon('right')+'</a>';
const atlas=()=>'<a class="atlas-link" href="'+destination('/v2/acts/'+(journey?'#'+mapId:''))+'">'+icon('book')+'Chapter select'+icon('right')+'</a>';
const mapLink=()=>journey?'<a class="atlas-link" href="'+field.mapURL(mapId)+'">'+icon('map')+'Campaign map'+icon('right')+'</a>':'';
const standard=journey?
 '<a class="seal" href="'+field.mapURL(mapId)+'" title="Open campaign map" aria-label="Campaign map">'+pennant+'</a>':
 '<button class="seal" data-do="guide" aria-label="How to play">'+pennant+'</button>';
function heading(vm){
 const text='<h1>'+titleOfBattle+(journey?' <small>Map ›</small>':'')+'</h1><p>◇ '+objective(vm.state)+'</p>';
 return journey?'<a class="field-map" href="'+field.mapURL(mapId)+'" title="Open campaign map">'+text+'</a>'+field.fieldLinks(vm,route):text;
}
const otherEncounter=()=>'<a class="other-encounter" href="'+destination(glassfen?'/v2/':'/v2/glassfen/',campaign3()||isV4())+'">'+
 sigil(glassfen?'ring':'beacon')+'Play '+(glassfen?'The Sunken Choir':'Glassfen')+icon('right')+'</a>';

function battleMenu(pages,selected){
 const tabs=Object.keys(pages).map(label=>{
  const active=label===selected;
  return `<button role="tab" id="tab-${label}" aria-controls="page-${label}" aria-selected="${active}" tabindex="${active?0:-1}">${label}</button>`;
 });
 const panels=Object.entries(pages).map(([label,content])=>
  `<div role="tabpanel" id="page-${label}" aria-labelledby="tab-${label}"${label===selected?'':' hidden'}>${content}</div>`);
 return '<div role="tablist" aria-label="Battle menu">'+tabs.join('')+'</div>'+
  '<div class="menu-pages">'+panels.join('')+'</div>'+
  '<div class="menu-footer">'+menuLink+'<button data-do="close">Resume'+icon('play')+'</button></div>';
}

function menuTabs(paper){
 function select(tab){
  for(const button of paper.querySelectorAll('[role=tab]')){
   const active=button===tab;
   button.setAttribute('aria-selected',String(active));
   button.tabIndex=active?0:-1;
   paper.querySelector('#'+button.getAttribute('aria-controls')).hidden=!active;
  }
  paper.scrollTop=0;
  tab.focus({preventScroll:true});
 }
 paper.addEventListener('click',e=>{
  const tab=e.target.closest('[role=tab]');
  if(tab)select(tab);
 });
 paper.addEventListener('keydown',e=>{
  if(!e.target.matches('[role=tab]'))return;
  const tabs=[...paper.querySelectorAll('[role=tab]')],index=tabs.indexOf(e.target);
  const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1}[e.key];
  if(to===undefined)return;
  e.preventDefault();
  select(tabs[(to+tabs.length)%tabs.length]);
 });
}

function crossings(s){
 if(!glassfen)return [];
 if(campaign){
  const title=rules.actionLabel?.(s)||objective(s);
  const points=(rules.objectiveTiles?.(s)||[]).filter(at=>cell(at)&&!s.units.some(a=>a.hp&&a.at===at))
   .map(at=>({at,id:'beacon',title}));
  for(const at of s.broken)if(!points.some(q=>q.at===at))points.push({at,id:'repair',title:'Broken span'});
  return points;
 }
 const points=[];
 if(!s.beacon)points.push({at:'K6',id:'beacon',title:'Amber beacon'});
 if(!s.channelled)points.push({at:'F3',id:'channel',title:'Still water rune'});
 for(const at of s.broken)points.push({at,id:'repair',title:'Broken timber span'});
 return points;
}

function impact(s,event,h){
 const label=impactLabel(s,event,h);
 if(label)return label;
 if(h.dodged)return 'Dodge';
 if(h.warded)return 'Ward';
 const hp=h.heal?'+'+h.heal:h.damage?'−'+h.damage:'';
 if(h.focus)return hp+(hp?' · ':'')+(h.focus>0?'+':'−')+Math.abs(h.focus)+' Focus';
 if(hp)return hp;
 if(event.order==='sanctuary')return 'Ward';
 if(['balm','dressing'].includes(event.order))return 'Cured';
 if(event.kind==='ring'&&event.target==='channel')return 'Full';
 if(event.kind==='rally')return h.id==='mara'||name(s,h.id)?.focus>=name(s,h.id)?.maxFocus?'Full':'+1 Focus';
 return h.sealed?'Sealed':'Shield';
}

function guide(s){
 const first=campaign?'<p><b>'+chapter.title+'</b> · '+chapter.location+'</p><p>'+chapter.brief+'</p>':glassfen?
  '<p><b>Light the amber beacon at K6.</b> Get any hero onto K6 with an action left, then choose Light beacon. You can slip past the patrol.</p>':
  '<p><b>Ring both bells, then defeat the Knight.</b> Reach a square beside each brass wheel at D4 and J4. Choose Ring bell to break a seal.</p>';
 const crossing=campaign?'<h3>Field orders</h3><p>'+(board.boss?'Break the three outer parts before targeting the core. Each live part shows its next attack in the forecast.':chapter.tip||'Follow the marked squares. Keep an action available to interact with the objective.')+'</p>':glassfen?
  '<h3>Two ways across</h3><p>Take the causeway through E6 and G6, or climb the steps at B5. On the high road, use Still water on F3 once to hold the next tide low and restore up to 2 Focus to each hero.</p>':'';
 const water=glassfen?
  'Fire breaks timber spans. Freeze the planks before the Sentry fires, or repair a lost span from the bank. Steam and stone shelters hide you from arrows. Storm travels through connected water and steam. Ice breaks the circuit.':
  'Fire breaks wooden bridges. Repair one from an adjacent square. Freeze water to cross, thaw ice into steam to evade arrows, or send Storm through connected water. Every third round, reach dry ground or freeze a safe square.';
 return first+crossing+
  (s.timeline?field.turns:'<h3>One move and one action</h3><p>Choose any portrait. Tap a lit tile, then confirm. Arts spend Focus. A basic attack restores one Focus. Guard also restores one and ends that hero’s turn.</p>')+
  movementGuide(s)+'<h3>Read the red crosses</h3><p>Tap the round number to preview enemy plans. Bash, Pin and Frost can interrupt an attack. '+
  (s.reactions?reactionHelp:'Guard halves damage and counters '+(campaign?'a melee attack':glassfen?'the Warden or Thornback':'the Knight')+' up close.')+'</p>'+
  '<h3>Control the water</h3><p>'+water+'</p>'+
  (s.bag?field.guide:'<p>Each portrait has two marks. Jade means the hero can still move. Gold means they can still act.</p>')+
  '<p>'+(journey?'Orders save in this browser.':'This battle is separate from campaign saves.')+'</p>'+row('controls','Controls and shortcuts','move');
}

function conclusion(vm){
 const s=vm.state,won=s.result==='win',party=s.units.filter(u=>u.side==='hero');
 const standing=party.filter(u=>u.hp>0).length;
 const base={won,id:'modal-name',close:btn('close','Close'),
  caption:'Round '+s.round+' · '+standing+' of '+party.length+' standing'};
 const retry=label=>'<button type="button" data-do="restart" data-primary>'+icon('replay')+label+'</button>';
 if(journey){
  const replay=won&&!vm.saveWarning?
   '<a class="atlas-link" href="'+destination('/v2/scene/?battle='+mapId+'&amp;when=in')+'">'+icon('replay')+'Play again'+icon('right')+'</a>':
   row('restart','Play again','replay');
  const next=destination('/v2/scene/?battle='+mapId+'&amp;when=out');
  const map=won?destination('/v2/map/?'+(chapter.contract?'from=':'battle=')+mapId):field.mapURL(mapId);
  const rewards=vm.saveWarning?null:vm.rewards;
  return resultSheet({...base,chapter:chapter.title,error:vm.saveWarning,
   copy:won?'':chapter.brief,gains:winnings(rewards||{}),...field.firstGift(rewards),
   primary:won?'<a data-primary data-ending href="'+next+'" aria-label="'+(isV4()?'Watch closing scene':'Continue to closing scene')+'">'+icon('play')+(isV4()?'Watch closing scene':'Continue')+'</a>':retry('Retry'),
   secondary:'<a href="'+map+'">'+icon('map')+'Map</a>',
   label:rewards?'Rewards & options':'More options',
   extra:field.earnings(rewards)+field.companyLinks(vm,route)+atlas()+menuLink+(won?replay:'')});
 }
 const ending=glassfen?
  (won?'The beacon burns. The boatmen turn for Glassfen.':'Try the steps by B5, or Pin the Sentry before the timber catches fire.'):
  (won?'The bells answer. A hundred boats turn for home.':'Interrupt the Cantors or ring a wheel before they loose their arrows.');
 const result=glassfen?(s.beacon?'Beacon lit':'Beacon dark')+(s.channelled?' · Rune read':''):s.bells.length+' of 2 bells';
 return resultSheet({...base,chapter:titleOfBattle,copy:ending,caption:'Round '+s.round+' · '+result,
  primary:retry(won?'Play again':'Retry'),secondary:iconEdition&&!isV4()?'':menuLink,label:'More options',
  extra:(iconEdition?'':atlas()+diaryLink+otherEncounter())+'<a href="'+visit+'">The Fallow Crown</a>'});
}

function nextWater(s){
 if(campaign)return objective(s);
 if(!glassfen)return s.nextTide===2?'Unfrozen low ground takes 4 damage.':'High water floods the court every third round.';
 if(s.nextTide===2)return 'Leave the pools and causeway or freeze your footing to avoid 4 damage.';
 if(s.nextTide===0&&s.tide!==2)return 'The rune holds back the flood.';
 return s.channelled?'A wet square costs two steps.':'Use Still water at F3 to hold the next tide low.';
}

// Keep the pennants on the edges of their squares, away from a hero's
// health bar and the centres of legal destinations. Work in CSS pixels
// so the lead lines stay attached at every zoom and device resolution.
function pinPoint(origin,occupied,tiles,rails){
 const [x,y]=origin;
 const {left,right,top,postBottom}=rails;
 // On a short landscape display an open order sheet may leave less than
 // a pennant's height on the map. Restore the pins as the sheet closes.
 if(postBottom-top<26)return;
 if(x<left-10||x>right+10||y<top-12||y>rails.bottom+14)return;
 let best,score=Infinity;
 for(const [dx,dy] of [[0,20],[0,-21],[29,7],[-29,7],[30,-16],[-30,-16],[0,38],[0,-40],[53,0],[-53,0],[53,27],[-53,27],[53,-27],[-53,-27]]){
  const u=Math.max(left+24,Math.min(right-24,x+dx));
  const v=Math.max(top+13,Math.min(postBottom-13,y+dy));
  const length=Math.hypot(u-x,v-y);
  let cost=length+(length<13?34:0);
  for(const [a,b,post] of occupied)if(Math.abs(u-a)<49&&Math.abs(v-b)<25)cost+=post?1000:72;
  for(const [a,b] of tiles)if(Math.abs(u-a)<23&&Math.abs(v-b)<13)cost+=24;
  if(cost<score){score=cost;best=[u,v]}
 }
 occupied.push([...best,true]);
 return best;
}

// Keep health labels apart when three allies share a narrow causeway. A
// fine line still points to the original crest above the model's head.
function labelPoint(point,occupied,rails,halo){
 const [x,y]=point;
 if(!rails||x<rails.left||x>rails.right||y<rails.top||y>rails.bottom)return point;
 const small=innerWidth<=535||innerHeight<=500;
 const w=small?35:48,h=small?18:35;
 const free=(u,v)=>{
  if(halo&&Math.abs(u-halo[0])<w*.46+halo[2]&&Math.abs(v-(small?11:19)-halo[1])<halo[3]+h*.36)return false;
  return !occupied.some(([a,b,r=w/2,t=h/2])=>Math.abs(u-a)<w/2+r&&Math.abs(v-15-b)<h/2+t);
 };
 if(free(x,y))return point;
 let best=point,score=Infinity;
 for(const dx of [-w,-w/2,0,w/2,w])for(const dy of [0,-h/2,-h,h/2,h]){
  const u=x+dx,v=y+dy;
  if(u<rails.left+w/2||u>rails.right-w/2||v<rails.top+h||v>rails.bottom||!free(u,v))continue;
  const cost=Math.hypot(dx,dy)+(dy>0?12:0);
  if(cost<score){score=cost;best=[u,v]}
 }
 return best;
}

// Reading a unit is independent of the active hero and any pending order.
function picture(unit){
  const painted=unitPortrait(unit);
  if(painted)return '<img src="'+painted+'" alt="">';
  if(unit.side==='hero')return '<img src="'+portrait(unit.id)+'" alt="">';
  if(!glassfen)return sigil(unit.id==='knight'?'bash':'arrow');
  if(board.boss)return relicIcon(cuts,unit.id)||sigil('enemy');
  return '<img src="../shrine/art/diary/'+mapId+'-'+unit.id+'.webp" alt="">';
}
function folio(s,u){
 const info=dossier(s,u);
 const climate=exposure(s,u);
 const tabs=s.units.map(unit=>'<button type="button" data-do="details" data-key="'+unit.id+'" title="'+unit.name+' · '+unit.at+'" aria-label="View details for '+unit.name+'" aria-pressed="'+(unit===u)+'" class="'+unit.side+(unit.hp?'':' fallen')+'">'+picture(unit)+'</button>').join('');
 const identity='<header class="identity '+u.side+'"><div class="likeness">'+picture(u)+'</div><div>'+
  '<span class="rank">'+info.subtitle+'</span><strong>'+info.title+'</strong><div class="vital">'+icon('health')+u.hp+' / '+u.max+' HP'+(climate?' · '+climate:'')+'</div>'+
  '<div class="pool" '+hp(u)+'></div></div></header>';
 const tables=info.sections.map(section=>'<section><h3>'+section.title+'</h3><dl>'+section.rows.filter(r=>r.label!=='Health').map(({label,value})=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></section>').join('');
 const locate=u.hp?'<button data-do="'+(u.id===s.active&&!s.timeline?'reselect':'locate')+'" data-key="'+u.id+'">'+sigil('focus')+'Find '+u.name+'</button>':'';
 return '<nav class="portraits" aria-label="Inspect combatants">'+tabs+'</nav>'+identity+
  '<div class="pages">'+tables+'</div><footer>'+locate+'<button data-do="close">'+icon('left')+'Return to battle</button></footer>';
}

export function createHud(send){
 const third=campaign3();
 const top=$('#top'),tools=$('#tools'),dock=$('#dock'),paper=$('#paper'),markers=$('#marks'),beats=$('#beats'),notice=$('#voice');
 const phone=phoneCommands(tools);
 top.insertAdjacentHTML('beforebegin',metal+commandMetal);
 $('#play').classList.toggle('journey',journey);
 paper.classList.toggle('journey',journey);
 const stop=document.createElement('button');
 stop.dataset.do='stop-auto';stop.setAttribute('aria-keyshortcuts','Escape Shift+A');stop.innerHTML=icon('pause')+'Stop auto';stop.hidden=true;
 $('#play').append(stop);
 function auto(enabled){
  stop.hidden=!enabled;
  $('#play').classList.toggle('automatic',!!enabled);
 }
 const actions=e=>{
  const button=e.target.closest('button[data-do]');
  invokeCommand(button,paper,button?.dataset.sky?()=>send('forecast','weather'):send);
 };
 $('#play').addEventListener('click',actions);paper.addEventListener('click',actions);
 if(isV4())menuTabs(paper);
 paper.addEventListener('click',e=>{if(e.target===paper)paper.close()});
 const positions=new Map();
 let seenCursor='',readout=null,rails=null;
 function read(vm,s){
  if(!readout||seenCursor===vm.cursor)return;
  seenCursor=vm.cursor;
  const unit=s.units.find(u=>u.hp&&u.at===vm.cursor);
  const report=[describe(s,vm.cursor),exposure(s,unit)].filter(Boolean).join(' · ');
  readout.textContent=report;
  readout.hidden=!report;
 }
 function mark(key,klass){
  let m=positions.get(key);
  if(!m){m=document.createElement(klass==='damage'?'span':'button');positions.set(key,m);markers.append(m)}
  m.hidden=false;m.className=klass;return m;
 }
 const position=(m,v)=>{m.style.left=v[0]+'px';m.style.top=v[1]+'px'};
 function place(vm,scene,s,clip){
  for(const a of positions.values())a.hidden=true;
  const p=scene.art.project;
  if(clip){
   const t=clip.progress;
   if(t>.435&&t<.96)for(const h of clip.event.hits){
    const c=cell(h.at);if(!c)continue;
    const m=mark(h.id+'-hit','damage');
    m.textContent=impact(s,clip.event,h);
    position(m,p([c.x,c.y+1.4+(t-.43)*.94,c.z]));
   }
   return;
  }
  if(vm.clean||s.result)return;
  read(vm,s);
  const strikes=glassfen&&['','move','arts','beacon','repair','channel'].includes(vm.mode)?targets(s,'strike'):[];
  const legal=targets(s,vm.mode),enemy=a=>a.side==='enemy',occupied=[];
  const counters=scene.art.counters;
  if(counters)occupied.push(...counters.values());
  const halo=scene.art.illumination?.haloBounds(p);
  for(const u of s.units){
   if(!u.hp)continue;
   const cellPoint=cell(u.at),chosen=u.id===s.active;
   const destination=vm.mode==='move'&&(vm.target||vm.cursor);
   if(chosen&&destination&&legal.includes(destination))continue;
   const cut=s.intents.some(x=>x.actor===u.id&&x.interrupted);
   const m=mark(u.id,'marker'+(enemy(u)?'':' friend')+(chosen?' chosen':'')+(cut?' interrupted':''));
   m.dataset.do='tile';m.dataset.key=u.at;
   m.classList.toggle('in-range',enemy(u)&&(legal.includes(u.at)||strikes.includes(u.at)));
   const state=exposure(s,u);
   const text=u.name+', '+u.hp+' of '+u.max+' HP. '+u.at+(cut?', interrupted':'')+(state?', '+state:'');
   if(text!==m.title){
    m.title=text;m.setAttribute('aria-label',text);
    m.innerHTML='<span>'+(cut?(isV4()?'Interrupted':'Quiet'):u.hp)+'</span><b class="line" '+hp(u)+'></b><i></i>';
   }
   // The low horns sit just below the queen's mosaic. Anchor the tag to
   // the armour, leaving the camera's taller focus point unchanged.
   const pinHeight=u.id==='thorn'?1.0:focusHeight(u.id);
   const anchor=board.boss&&scene.anchor?.(u.id);
   const disc=counters?.get(u.id);
   const pos=disc?[disc[0],disc[1]-disc[3]-2]:anchor?p([anchor[0],anchor[1]+.46,anchor[2]]):p([cellPoint.x,cellPoint.y+pinHeight,cellPoint.z]);
   if(destination&&legal.includes(destination)&&innerWidth<=720){
    const t=cell(destination),xy=p(t.p);
    if(Math.abs(xy[0]-pos[0])<35&&Math.abs(xy[1]-pos[1]+13)<32){m.hidden=true;continue}
   }
   // At the shrine's upper terrace, keep the beast's tag clear of the
   // painted face. Project the cheek at the current zoom and bearing so
   // the tag returns over the horns when the player turns the camera.
   let pin=pos;
   if(isV4()&&u.id==='thorn'&&u.at==='H2'){
    const [x,y]=p([2.6,3.35,-3.95]);
    const radius=Math.abs(p([2.6,2.68,-3.95])[1]-y);
    const side=pos[0]>=x?1:-1;
    const edge=x+side*(radius+(innerWidth<535?16:23));
    if(Math.abs(pos[0]-x)<radius+20&&Math.abs(pos[1]-20-y)<radius*1.5&&
       edge>25&&edge<innerWidth-25)pin=[edge,pos[1]];
   }
   const label=s.timeline?labelPoint(pin,occupied,rails,halo):pin;
   if(label!==pos){
    const dx=pos[0]-label[0],dy=pos[1]-label[1];
    m.classList.add('offset');
    m.style.setProperty('--leader',Math.hypot(dx,dy)+'px');
    m.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad');
   }
   position(m,label);
   occupied.push([label[0],label[1]-15]);
  }
  for(const id of bells){
   if(s.bells.includes(id))continue;
   const c=cell(id),m=mark(id,'tile ring');
   m.textContent='♢ '+id;m.dataset.do='tile';m.dataset.key=id;m.setAttribute('aria-label','Bell '+id);
   position(m,p([c.x,c.y+.38,c.z+.52]));
  }
  const cueHint=vm.mode==='move'?hint(s).match(/\b[A-Z]\d{1,2}\b/)?.[0]:null;
  const cue=vm.target||vm.cursor||cueHint;
  const posts=crossings(s);
  if(cue&&legal.includes(cue)&&!bells.includes(cue)&&!posts.some(o=>o.at===cue)&&!s.units.some(u=>u.hp&&u.at===cue)){
   const a=cell(cue),m=mark('cursor','tile focus');
   m.dataset.do='tile';m.dataset.key=cue;m.textContent=cue;
   const xy=p([a.x,Math.max(a.y,scene.art.u.sea.value)+.075,a.z]);
   m.classList.toggle('candidate',!vm.target&&cue===cueHint);
   // The small pennant must leave the centre of the tile touchable.
   position(m,[xy[0],xy[1]]);
   occupied.push([xy[0],xy[1]-20]);
  }
  if(posts.length&&rails){
   const floor=id=>{
    const c=cell(id);
    return p([c.x,Math.max(c.y,scene.art.u.sea.value)+.06,c.z]);
   };
   const centres=legal.map(floor);
   for(const {at,id,title} of posts){
    const origin=floor(at),point=pinPoint(origin,occupied,centres,rails);
    if(!point)continue;
    const m=mark('post-'+at,'tile post '+id+(cue===at&&legal.includes(at)?' aimed':''));
    if(!m.dataset.key){
     m.dataset.do='tile';m.dataset.key=at;
     m.title=title+' · '+at;
     m.setAttribute('aria-label',m.title);
     m.innerHTML=sigil(id)+'<strong>'+at+'</strong>';
    }
    const dx=origin[0]-point[0],dy=origin[1]-point[1];
    m.style.setProperty('--leader',Math.hypot(dx,dy)+'px');
    m.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad');
    position(m,point);
   }
  }
 }
 function render(vm){
  const focus=third?focusAfterDraw(document):null;
  const {state:s,mode,target}=vm;
  auto(vm.auto&&!s.result);
  const a=name(s,s.active),turns=!!s.timeline;
  $('#play').classList.toggle('turns',turns);
  const items=options(s),arts=items.filter(o=>o.group==='art'),extra=items.filter(o=>o.group==='context');
  const party=third||turns?'':s.units.filter(u=>u.side==='hero').map((u,i)=>
   '<button class="party '+(a===u?'picked':'')+(u.moved&&u.acted?' spent':'')+'" data-do="select" data-key="'+u.id+'" aria-label="Select '+u.name+', '+u.hp+' HP, '+orderState(u)+'" aria-pressed="'+(a===u)+'" title="'+(i+1)+' · '+u.name+' · '+u.hp+' HP · '+orderState(u)+'" '+(!u.hp?'disabled':'')+'><img alt="" src="'+portrait(u.id)+'">'+arch+'<b '+hp(u)+'></b><small aria-hidden="true" class="allowance"><i class="'+(u.moved?'empty':'')+'"></i><i class="'+(u.acted?'empty':'')+'"></i></small></button>').join('');
  // The enemy paintings open the same square as a tap on the battlefield.
  const watch=!third&&glassfen&&!turns?s.units.filter(u=>u.side==='enemy'&&u.hp).map(u=>{
   const art={mire:'warden',extra:'sentry',thorn:'thorn'}[u.id];
   const portrait=board.boss?'<span class="effigy relic">'+picture(u)+'</span>':
    campaign?'<img alt="" src="../shrine/art/diary/'+mapId+'-'+u.id+'.webp">':'<span class="effigy '+art+'"></span>';
   const label=u.name+' · '+u.at+' · '+u.hp+' HP';
   return '<button class="party foe" data-do="tile" data-key="'+u.at+'" title="'+label+'" aria-label="'+label+'">'+
    portrait+arch+'<b '+hp(u)+'></b></button>';
  }).join(''):'';
  const rail=watch?'<div class="watch">'+divider+watch+'</div>':'';
  top.innerHTML=third?header({s,board,wet:rules.wet,target:vm.pending&&target,title:titleOfBattle,act:chapter?.act===2?'II':'I',objective:objective(s),level:tide[s.tide],
   links:journey?{atlas:field.mapHref(mapId),village:route.town,jobs:route.jobs}:{atlas:destination('/v2/acts/')},
   standalone:!journey,picture,choose:u=>u.hp&&!(u.acted&&u.moved)?'select':'details',jp:journey&&field.battleCredit(vm)}):
   '<div class="heading">'+standard+'<div class="oath">'+
   heading(vm)+'</div></div>'+(turns?field.timeline(s,picture):'')+
   '<div class="order">'+party+rail+'<button class="round" data-do="forecast" title="Enemy plans and tide forecast (T)"><strong>Round '+s.round+'</strong><span>'+tide[s.tide]+'</span><i class="wave-meter" aria-hidden="true">'+[0,1,2].map(n=>'<i class="'+(n<=s.tide?'full':'')+'"></i>').join('')+'</i></button>'+btn('menu','Options')+'</div>';
  phone.render(btn('in','Zoom in (+)')+btn('out','Zoom out (−)')+btn('rotate-left','Rotate left (Q)')+btn('rotate-right','Rotate right (E)')+
    btn('reset','Full battlefield (Home)')+btn('focus','Focus on a hero or target (F)')+btn('forecast','Enemy plans (T)','enemy')+btn('list','Choose by square (L)')+
    (s.result?'':'<button class="mini" data-do="auto" aria-label="Auto battle" aria-keyshortcuts="Shift+A" title="Auto battle (Shift + A) · Never uses supplies">'+icon('play')+'Auto</button>'),s.result);
  const choice=items.find(o=>o.id===mode);
  const slots=s.bag?['move','strike','arts','bag','guard']:['move','strike','arts','guard'];
  const actions=s.result?'':slots.map(id=>{
   const obj=id==='arts'?{label:'Arts',enabled:!!s.bag||arts.some(o=>o.enabled)}:
    id==='bag'?{label:'Bag',enabled:true}:items.find(o=>o.id===id);
   if(!obj)return '';
   const armed=id==='arts'&&choice?.group==='art'||id==='bag'&&choice?.group==='bag';
   const on=id===mode||armed;
   const label=armed&&!s.bag?choice.label:obj.label;
   const price=turns?field.actionPoints(id,obj,arts,choice):'';
   const glyph=armed?sigil(choice.id):id==='bag'||id==='arts'?'':sigil(id);
   const detail=third?[obj.label,armed&&choice.label,armed&&choice.cost&&choice.cost+' Focus',obj.reason||obj.description].filter(Boolean).join(' · '):obj.reason||obj.label;
   return commandButton(id,label,detail,on,obj.enabled,glyph,price,armed&&{label:choice.label,focus:choice.cost});
  }).join('');
  let pre='',message=vm.message||hint(s);
  const plan=vm.pending&&movePreview(rules,s,mode,target,()=>{
   const road=approach(s,target);
   return {ground:terrain(s,target),detail:road&&road.steps+'/'+road.budget+' move'};
  },vm.moveFilter);
  if(plan){
   pre=plan.html;message=plan.notice;
  }else if(vm.pending){
   const q=afterOrder(s,mode,target);
   const state=targetState(s,board,target,rules.wet,q.title+' '+q.copy);
   if(state)q.title+=' · '+state;
   const confirm=mode==='end'?(q.lethal?'End anyway':'End turn'):choice?.label?.length>12?'Confirm':choice?.label||'Confirm';
   const next=turns?field.handoff(s,q):'';
   const matchup=q.pair&&choice&&matchupBar(q.pair,{choice,picture,glyph:sigil,
    detail:[q.title,q.copy].filter(Boolean).join(' · '),line:next,format:chanceLabel});
   pre='<div class="aim'+(q.lethal?' lethal':q.warning?' risky':'')+'">'+btn('cancel','Cancel order (Esc)','close')+
    (matchup||'<span class="outlook"><b>'+q.title+'</b>'+chanceLabel(q.copy)+impactBar(q)+(next?'<small>'+next+'</small>':'')+'</span>')+
    (isV4()&&target?targetControls(targets(s,mode),target):'')+
    '<button title="Confirm order (Enter)" class="confirm" data-do="confirm">'+(matchup?'Confirm':confirm)+'</button></div>';
   message=q.title+'. '+q.copy+' '+next;
  }else if(s.bag&&(mode==='arts'||mode==='bag')){
   pre=field.orders(vm,items,sigil,board);
   message=mode==='bag'?'Bag. One item per round.':'Arts. Choose a command.';
  }else if(mode==='arts'){
   pre='<div class="arts">'+arts.map(o=>'<button data-do="'+o.id+'" aria-disabled="'+!o.enabled+'">'+sigil(o.id)+'<span><strong>'+o.label+' <small>'+o.cost+' ◆</small></strong>'+artCopy(s,board,o)+'</span></button>').join('')+'</div>';
  }else if(!s.result){
   const orders=s.units.filter(u=>u.hp&&u.side==='hero'&&(!u.moved||!u.acted));
   const other=orders.some(u=>u.id!==s.active);
   const next=!turns&&other&&(a.moved||a.acted)?'<button data-do="next-hero" class="next-hero" title="Next hero with orders left">Next hero'+icon('right')+'</button>':'';
   const suggested=!vm.message&&openingOrder(s,items);
   const lesson=suggested?.id===mode?suggested:null;
   const reply=!vm.message&&!suggested&&turns&&(!mode||mode==='strike')&&nextOrder(rules,s,items);
   if(reply)message=reply.text;
   if(lesson)message=lesson.text;
   if(s.bag&&choice?.group==='art'&&vm.message)message=choice.label+' · '+vm.message;
   const shortcut=followUpButton(reply);
   pre='<div class="hint'+(shortcut?' v5-next':'')+'">'+extra.map(o=>'<button class="'+(o.id==='undo'?'undo':'call')+'" data-do="'+o.id+'">'+sigil(o.id)+o.label+(o.ap?' · '+o.ap+' AP':'')+'</button>').join('')+
    '<span class="advice">'+message+'</span>'+next+(shortcut||(isV4()&&(!extra.length||lesson)?previewAction(vm,message,targets,choice,lesson):''))+'</div>';
  }
  const stats=a.name+' · '+a.hp+' of '+a.max+' HP · '+(turns?a.ap+' of '+a.maxAP+' AP · ':'')+a.focus+' of '+a.maxFocus+' Focus';
  if(third)dock.innerHTML=pre+commandRow({u:a,picture:picture(a),commands:actions,done:!!s.result,round:!turns});
  else dock.innerHTML=pre+'<div class="stack gilded">'+brocade+'<button class="cap" data-hero="'+a.id+'" data-do="details" aria-label="View details for '+stats+'" title="View details (I)">'+
   locket(a.id,portrait(a.id))+
   '<span class="meter"><strong>'+a.name+' <small>'+a.at+'</small></strong><span>'+icon('health')+a.hp+' / '+a.max+'</span><i class="life" '+hp(a)+'></i>'+
   (turns?field.currentAP(a):'')+'<span class="focus" aria-label="'+a.focus+' of '+a.maxFocus+' Focus">'+'◆'.repeat(a.focus)+'<small>'+'◇'.repeat(a.maxFocus-a.focus)+'</small></span></span></button>'+
   '<div class="tray">'+actions+'</div>'+endButton(s.result)+'</div>';
  readout=$('#inspect-tile');seenCursor=null;read(vm,s);
  notice.textContent=a.name+'. '+(turns?a.ap+' AP. ':'')+message;
  focus?.();
 }
 function overlay(key,vm,who){
  const s=vm.state,a=name(s,who||s.active),intents=s.intents,action=options(s).find(o=>o.id===vm.mode);
  let title='',body='';
  if(key==='list'){
   if(!action||!targets(s,vm.mode).length){
    title='Orders for '+a.name;body=options(s).filter(x=>x.enabled).map(o=>row(o.id,o.label,o.id,s.bag?field.orderPrice(o,s):o.cost?o.cost+' ◆':'')).join('');
   }else{
    title=action.label+' · '+a.name;
    const warnings=danger(s),posts=crossings(s);
    let legal=targets(s,vm.mode);
    let recommended;
    if(isV4()&&mapId==='glassfen'&&!vm.pending){
     const order=openingOrder(s,options(s));
     const at=vm.mode==='move'?hint(s).match(/\b[A-Z]\d{1,2}\b/)?.[0]:order?.id===vm.mode?order?.at:null;
     if(legal.includes(at)){
      recommended=at;
      legal=[at,...legal.filter(id=>id!==at)];
     }
    }
    const standalone=iconEdition&&isV4(),detailed=third||standalone;
    const objectives=detailed&&rules.objectiveTiles?.(s);
    const instruction=isV4()&&vm.pending&&legal.includes(vm.target)?
     'Choose '+vm.target+' again to confirm.':'Choose a square to preview.';
    const intro=detailed?'<p>'+[action.description,instruction].filter(Boolean).join(' ')+'</p><div class="tile-list v3-squares">':
     '<p>'+action.description+' Red tiles are threatened.</p><div class="tile-list">';
    body=movementChoices(rules,s,vm.mode,legal,vm.target,id=>{
     const point=posts.find(o=>o.at===id);
     return {subject:point?.title||terrain(s,id),objective:objectives?.includes(id)||point&&point.id!=='repair',
      threats:warnings[id]?.map(i=>i.label),suggested:id===recommended};
    },false,vm.moveFilter)||intro+legal.map(id=>{
     const point=posts.find(o=>o.at===id);
     const occupant=s.units.find(u=>u.hp&&u.at===id);
     if(detailed)return squareChoice({at:id,subject:occupant?.name||point?.title||terrain(s,id),
      hp:occupant?.hp,condition:exposure(s,occupant),objective:objectives?.includes(id)||point&&point.id!=='repair',
      threats:warnings[id]?.map(i=>i.label)||[],selected:vm.target===id,suggested:id===recommended});
     const subject=point?.title||occupant&&[occupant.name,exposure(s,occupant)].filter(Boolean).join(' · ')||terrain(s,id);
     const title=id+' · '+subject+(warnings[id]?' · Threatened':'');
     return '<button class="'+(warnings[id]?'danger':'')+'" data-do="tile" data-key="'+id+'" title="'+title+'" aria-label="'+title+'">'+
      (point?sigil(point.id):'')+id+'</button>';
    }).join('')+'</div>';
   }
  }else if(key==='forecast'){
   const outcome=forecast(s);
   const sky=skyReport(s,board,rules);
   title=who==='weather'?'Weather forecast':'Enemy plans';
   body='<div class="forecast-head"><strong>'+(s.timeline?'If everyone ends now':'If you end now')+'</strong><span>Round '+s.round+' · '+tide[s.tide]+'</span></div>'+
    '<div class="prophecy">'+outcome.reports.map(r=>'<div class="'+(r.falls?'fatal':r.loss?'cost':'')+'"><img alt="" src="'+portrait(r.id)+'"><span><b>'+r.name+' · '+r.at+'</b><br>'+r.from+' → '+r.to+' HP</span><strong>'+(r.falls?'Falls':r.loss?'−'+r.loss+' HP':'Safe')+'</strong></div>').join('')+'</div>';
   const first=s.timeline?.find(id=>name(s,id)?.side==='enemy');
   for(const i of intents){
    const u=name(s,i.actor);if(!u?.hp)continue;
    if(first===u.id)body+='<h3 class="next-attack">Next enemy</h3>';
    body+='<button class="row plan-unit" data-do="details" data-key="'+u.id+'">'+u.name+' <small>'+u.at+' · '+u.hp+' HP</small><span>Details ›</span></button><p>'+(i.interrupted?'Interrupted for this round.':'<b>'+i.label+'</b> · '+i.power+' base damage<br>'+i.description+'</p><div class="zones">'+i.tiles.map(id=>'<span>'+id+'</span>').join('')+'</div>')+(i.interrupted?'</p>':'');
   }
   body+='<p>Next tide · '+tide[s.nextTide]+'. '+nextWater(s)+'</p>';
   body=who==='weather'?sky+body:body+sky;
  }else if(key==='guide'){
   title='How to play';
   body=guide(s);
  }else if(key==='controls'){
   title='Controls';
   body='<h3>Touch and mouse</h3><p>'+(s.timeline?'Tap a portrait to inspect that unit.':'Choose a portrait or a hero.')+' Tap a lit square to see the outcome. Tap the square again or use the green button to commit. Use × to cancel. '+(isV4()?'Open Tiles to choose a square from a list.':'The quill opens a list of reachable squares.')+'</p>'+
    '<p>Drag to pan. Turn with two fingers, right-drag or Shift-drag. Pinch or scroll to zoom around a square. The reticle finds your hero or target. The circular arrow resets the view.</p>'+
    '<h3>Keyboard</h3><div class="bindings">'+[
     ['1 · 2 · 3',s.timeline?'Inspect heroes':'Choose Mara, Ivo or Sela'],['Arrows','Move the cursor'],['[  ]','Cycle legal targets'],['Enter','Choose or confirm'],['Esc','Cancel, stop Auto or skip'],['Shift + A','Toggle Auto battle'],['M · X','Move or strike'],['C · G','Arts or guard'],['4 · 5','First or second Art'],
     ...(s.bag?[['V','Open the bag']]:[]),...(s.timeline?[]:[['PgUp · PgDn','Cycle heroes']]),
     ['B',campaign?'Use objective, rune or repair':glassfen?'Light the beacon, read the rune or repair':'Ring a bell or repair'],['Z','Undo last move'],['L · T','Square list or forecast'],['I','View unit details'],['End','Review the end of the turn'],['Q · E','Rotate'],['W A S D','Pan'],['+  −','Zoom'],['F · Home','Find target or reset view'],['H · ?','Controls or how to play']
    ].map(([k,v])=>'<div><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')+'</div>'+row('guide','How to play','guide');
  }else if(key==='details'){
   title='Unit details';body=folio(s,a);
  }else if(key==='conclusion'){
   body=conclusion(vm);
  }else if(key==='restart-check'){
   title='Restart the encounter?';body=(journey?'<p>Replay with your current party, gear and supplies. This clears the orders and unbanked JP for this battle. Spent items stay spent.</p>':'<p>Your orders from this battle will be cleared. Campaign saves are separate.</p>')+row('restart','Restart','replay');
  }else{
   const restartNote=isV4()?'Restart to apply party and gear changes.':'Restart to use your current party, gear and supplies.';
   const company=journey?mapLink()+field.companyLinks(vm,route)+(!s.result&&(!s.bag||field.destinations(mapId).deployed)?'<p class="resume-note">'+restartNote+'</p>':''):'<p>Version '+(isV4()?'5':third?'3':'2')+' · Standalone encounter</p>';
   const autoplay=s.result?'':row('auto','Auto battle',vm.auto?'pause':'play',vm.auto?'On':'Off')+
    (isV4()?'<div class="auto-note">Uses no supplies. Stop at any time.</div>':'<p class="auto-note">Plays turns without using supplies. Stop at any time, even during an animation.</p>');
   title=titleOfBattle;
   const details=row('details',isV4()?'Unit details':'View details','view');
   const help=row('guide','How to play','guide')+row('controls',isV4()?'Controls':'Controls and shortcuts','move');
   const settings=row('sound','Sound',vm.sound?'sound':'muted',vm.sound?'On':'Off')+
    row('cinema','Action camera','video',vm.cinema?'On':'Off')+blurRow(vm,sigil('inspect'))+
    row('fast','Quick actions','charge',vm.fast?'On':'Off')+
    row('reduce','Reduce motion','leaf',vm.reduce?'On':'Off')+row('quality','Detail','sun',vm.quality==='auto'?'Adaptive':vm.high?'High':'Performance');
   const view=row('reselect','Find '+a.name,'focus')+row('reset','Full battlefield','reset');
   const restart=row('restart-check','Restart encounter','replay');
   const more=otherEncounter()+'<a href="'+visit+'">'+(isV4()?'Mini-site':'Return to the mini-site')+'</a>';
   if(isV4()){
    // Settings redraw the open dialog. A fresh visit always starts on Battle.
    const settingsOpen=paper.open&&paper.querySelector('#tab-Settings[aria-selected=true]');
    body=battleMenu({
     Battle:(autoplay?'<div class="menu-auto">'+autoplay+'</div>':'')+details+view+restart+'<div class="menu-help">'+help+'</div>',
     [journey?'Campaign':'Explore']:company+(journey?atlas()+diaryLink+'<div class="menu-more">'+more+'</div>':more),
     Settings:settings
    },settingsOpen?'Settings':'Battle');
   }else body=company+autoplay+details+help+settings+view+restart+atlas()+diaryLink+menuLink+more;
  }
  paper.classList.toggle('folio',key==='details');
  paper.dataset.page=key;
  paper.innerHTML=key==='conclusion'?body:'<div class="read"><h2 id="modal-name">'+title+'</h2>'+(journey?field.filigree:'')+btn('close','Close')+'</div>'+body;
  if(key==='menu')dialogueButton(paper.querySelector('[data-do="restart-check"]'),chapter,board);
  paper.setAttribute('aria-labelledby','modal-name');
  const primary=key==='conclusion'&&paper.querySelector('[data-primary]');
  if(primary)primary.setAttribute('autofocus','');
  if(!paper.open)paper.showModal();
  if(primary)primary.focus({preventScroll:true});
  if(key==='details')paper.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  paper.scrollTop=0;
 }
 function bounds(w,h){
  if($('#play').classList.contains('busy')||!dock.querySelector('.stack'))return null;
  const stack=dock.querySelector('.stack').getBoundingClientRect();
  const short=h<=510;
  const header=top.getBoundingClientRect();
  phone.layout(w,h,header,stack);
  if(journey)$('#play').style.setProperty('--header-end',Math.ceil(header.bottom+4)+'px');
  const bar=tools.getBoundingClientRect();
  const horizontal=bar.width>bar.height;
  // In a shallow window the Arts sheet temporarily hides the camera
  // buttons. Keep the previous margins until the sheet closes.
  const prior=!bar.width&&rails?.width===w&&rails.height===h?rails:null;
  const edge=bar.width&&!horizontal?bar.left:prior?.right??header.right;
  // Keep the frame still when an order expands into a confirmation. The
  // extra row can occupy the same space as the hint and undo controls.
  const margin=short?33:w<=535?51:50;
  const b={top:prior?.top??Math.ceil((horizontal?bar.bottom:header.bottom)+3),
   left:Math.max(6,header.left),right:Math.max(6,w-edge),
   bottom:Math.ceil(h-stack.top+(isV4()?previewInset(w,h,margin):margin))};
  // The Arts tray and wrapped hints can sit higher than the fixed camera
  // margin. Move pennants clear of the actual tray without moving the board.
  rails={width:w,height:h,top:b.top,left:b.left,right:w-b.right,bottom:h-b.bottom,
   postBottom:Math.min(h-b.bottom,dock.getBoundingClientRect().top-3)};
  return b;
 }
 function busy(e){
  $('#play').classList.toggle('busy',!!e);
  if(e&&readout)readout.hidden=true;
  beats.innerHTML=e?'<span class="banner">'+e.text+'</span><button data-do="skip">Skip</button>':'';
 }
 return {render,overlay,busy,place,paper,bounds,auto,phoneCommand:phone.command};
}
