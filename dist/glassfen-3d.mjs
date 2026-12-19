import {arm,defenses,react} from './glassfen-reactions.mjs';
import * as G from './glassfen-engine.mjs';
import {forecastOrder} from './glassfen-orders.mjs';
import {createRenderer} from './glassfen-render.mjs';

const $=id=>document.getElementById(id);
const saveKey='fallow-crown:glassfen:3d:v1';
const params=new URLSearchParams(location.search),storybook=params.get('look')==='storybook';
const mireStudy=storybook&&params.get('enemy')==='study';
const fenWarden=storybook&&params.get('enemy')==='warden',compare=fenWarden&&params.get('compare')==='1';
if(storybook)document.documentElement.dataset.look='storybook';
const activeMedia=matchMedia('(prefers-reduced-motion: reduce)');
const captions={move:'Move',jump:'Leap',strike:'Strike',lightning:'Lightning',frost:'Frost',ember:'Ember',lantern:'Lantern',beacon:'Light beacon',parry:'Parry',dodge:'Dodge',counter:'Counter'};
const hints={
 move:'Tap a jade tile to plan a move.',jump:'Leap from floodwater or the ridge to a dry landing.',
 strike:'Pick an adjacent enemy.',lightning:'Choose an enemy or floodwater. Connected water can shock Mara too.',
 frost:'Freeze connected tiles or quench fire for steam cover.',
 ember:'Burn dry boards or reeds. Melt ice to create steam.',lantern:'Light Mara’s lantern. It makes her easier to spot.',
 beacon:'Light the amber beacon on the far bank.'
};
const iconPaths={
 techniques:'M8 1.5c.6 3.6 2 5 5.2 5.7C10 8 8.6 9.5 8 13c-.7-3.5-2.1-5-5.3-5.8C5.9 6.5 7.3 5.1 8 1.5ZM13.2 10.1c.2 1.4.8 2 2 2.4-1.2.3-1.8.8-2 2.1-.3-1.3-.9-1.8-2.1-2.1 1.2-.4 1.8-1 2.1-2.4Z',
 end:'M3.3 13.8V3.3l7.2-1.1v11.6l-7.2 1.1Zm8.7-5.8h3m-1.3-1.5L15 8l-1.3 1.5',
 options:'M2 8h1m4.5 0h1m4.5 0h1',
 move:'M2 12h11m-4-4 4 4-4 4',jump:'M2 14c2-7 7-9 12-6m-2-3 3 3-4 1',
 strike:'m3 13 8-8 3 3-8 8m-3-7 4 4',lightning:'m9 2-5 8h4l-1 6 6-9H9z',
 frost:'M8 2v12M3 5l10 6M3 11l10-6',ember:'M8 2c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 2-3 3-5l1 3c1-1 1-4 0-6Z',
 parry:'M8 2 3 4v5c0 3 5 5 5 5s5-2 5-5V4L8 2Zm-2 6 1 1 3-3',dodge:'M2 12c4 0 7-3 10-7m-1 0h3v3M3 9l-1 3 3 1',counter:'M4 12V6h7M8 3l3 3-3 3m1 4h4',
 lantern:'M5 6h6l2 8H3l2-8Zm1 0V4a2 2 0 1 1 4 0v2m-2 3v2',beacon:'M5 15h6M8 2v2m5 1-1 1M3 5l1 1m1 6 3-6 3 6Z'
};
function icon(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 16 17',fill:'none',stroke:'currentColor','stroke-width':'1.22','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 path.setAttribute('d',iconPaths[key]);svg.append(path);return svg;
}
for(const node of document.querySelectorAll('[data-glyph]'))node.append(icon(node.dataset.glyph));
let techOpen=false;
function toggleTech(open){
 techOpen=open;
 $('tech-toggle').setAttribute('aria-expanded',String(open));
 $('technique-groups').hidden=!open;
}
$('tech-toggle').addEventListener('click',()=>toggleTech(!techOpen));
const timings={defeat:1550,move:480,jump:1040,strike:1220,lightning:1470,frost:1200,ember:1230,lantern:900,beacon:1220,parry:1190,dodge:1150,counter:1350,'enemy-move':415,charge:930,spit:960,poison:310,'enemy-burn':340,weather:475};
const effects=Object.fromEntries(['land','water','storm'].map(k=>[k,new Audio('art/sound/'+k+'.mp3')]));
for(const value of Object.values(effects)){value.volume=.26;value.preload='none';}
function freshBattle(){
 const state={...G.start('dusk','canopy'),grid:true};
 state.foes.push({...G.enemies.mire,name:'Ridge sentry',hp:7,max:7,id:'extra',at:'slope2'});
 return state;
}
const read=()=>{
 try{
  const {s}=JSON.parse(localStorage.getItem(saveKey));
  if(G.gridNodes[s.at]&&Number.isInteger(s.turn)&&s.turn>0&&Number.isFinite(s.hp)&&Array.isArray(s.foes)&&s.foes.every(f=>G.gridNodes[f.at]&&Number.isFinite(f.hp))&&s.charge&&s.ice&&s.fire)return {...s,map:'canopy',grid:true};
 }catch{}
 return freshBattle();
};
function nextAction(state){
 if(state.result)return '';
 if(state.at==='beacon'&&!state.acted)return 'beacon';
 if(!state.moved&&(G.moves(state).size||G.jumpTargets(state).size))return G.moves(state).size?'move':'jump';
 if(Object.keys(G.gridNodes).some(id=>G.available(state,'strike',id)))return 'strike';
 return '';
}
const categories={move:['move','jump'],attack:['strike','beacon'],magic:['lightning','frost','ember','lantern'],defend:defenses};
const categoryOf=k=>Object.keys(categories).find(t=>categories[t].includes(k));
let selected=null,order=null;
let s=read(),mode=nextAction(s),tab=categoryOf(mode)||'move',notice=s.result==='win'?'The beacon is lit.':s.result?'Mara fell before reaching the beacon.':'',busy=false,zoom=false,fx=null,targets={},renderer,sequence=0,preview=null,inspect='',portrait=false,lastAction=null,unfreeze=null;
const save=state=>{try{localStorage.setItem(saveKey,JSON.stringify({s:state}));}catch{}};
const loc=id=>G.gridNodes[id]?.label??'Unknown';
function announce(text){if($('status').textContent!==text)$('status').textContent=text;}
function setText(id,text){if($(id).textContent!==text)$(id).textContent=text;}
function pin(text,kind){
 const e=document.createElement('span');e.className='pin '+kind;e.hidden=true;
 if(kind==='health'){const bar=document.createElement('i');bar.style.background='#df865d';e.append(bar);}
 else e.textContent=text;
 $('pins').append(e);return e;
}
const pins={mara:pin('Mara','player'),mire:pin('','health'),thorn:pin('','health'),extra:pin('','health'),beacon:pin('Amber beacon','goal')};
for(const [id,kind] of [['hollow','shelter'],['alcove','shelter'],['cairn','high'],['crown','high']]){
 pins[id]=pin(G.gridNodes[id].label,'terrain-pin '+kind);
}
function fallback(){
 $('field').classList.add('no3d');$('fallback').hidden=false;
 for(const id of ['left','right','zoom','cinema','focus-unit'])$(id).disabled=true;
}
try{
 const atlas=new Image(),finishes=new Image(),faceAlbedo=new Image(),styleAtlas=new Image(),landscapeAtlas=new Image(),mirePaint=(mireStudy||fenWarden)?new Image():null;
 atlas.src=new URL('./art/glassfen-gouache-atlas.webp',import.meta.url).href;
 finishes.src=new URL('./art/glassfen-finishes.webp',import.meta.url).href;
 faceAlbedo.src=new URL('./art/mara-illustrated-albedo.webp',import.meta.url).href;
 styleAtlas.src=new URL('./art/glassfen-illustrated-materials.webp',import.meta.url).href;
 landscapeAtlas.src=new URL(storybook?'./art/glassfen-storybook-materials.webp':'./art/glassfen-landscape-brushwork.webp',import.meta.url).href;
 if(mirePaint)mirePaint.src=new URL(fenWarden?'./art/fen-warden-albedo.webp':'./art/mireling-carved-albedo.webp',import.meta.url).href;
 await Promise.race([Promise.allSettled([atlas.decode(),finishes.decode(),faceAlbedo.decode(),styleAtlas.decode(),landscapeAtlas.decode(),...(mirePaint?[mirePaint.decode()]:[])]),new Promise(resolve=>setTimeout(resolve,2500))]);
 renderer=createRenderer($('diorama'),pins,atlas,finishes,faceAlbedo,styleAtlas,landscapeAtlas,storybook,mirePaint,mireStudy,fenWarden);
 if(!renderer)fallback();
}catch(e){fallback();console.warn('3D renderer unavailable:',e.message);}
$('diorama').addEventListener('scene-fallback',fallback);
$('left').onclick=()=>renderer?.turn(-.23);
$('right').onclick=()=>renderer?.turn(.23);
function focusOn(id){
 inspect=id;portrait=false;$('focus-unit').value=id;$('field').dataset.portrait='false';
 $('zoom').setAttribute('aria-pressed',String(!inspect&&zoom));$('zoom').setAttribute('aria-label',inspect?'Zoom in on the face':'Toggle map zoom');$('zoom').textContent=!inspect&&zoom?'−':'+';
 const u=id==='mara'?{at:s.at,name:'Mara Venn'}:
  s.foes.find(f=>f.id===id)??(compare&&id==='mire'?{at:'hollow',name:'Mireling'}:null);
 $('field').classList.toggle('is-inspecting',Boolean(id&&u));
 $('focus-caption').hidden=!u;
 if(u){
  setText('focus-name',id==='mire'&&fenWarden?'Fen Warden':u.name);
  setText('focus-place',compare&&['mara','mire'].includes(id)?'Willow Hollow · matched framing':loc(u.at));
 }
}
$('focus-unit').addEventListener('change',e=>focusOn(e.target.value));
$('zoom').onclick=()=>{
 if(inspect==='mara'||inspect==='mire'){
  portrait=!portrait;$('field').dataset.portrait=String(portrait);
  $('zoom').setAttribute('aria-pressed',String(portrait));
  $('zoom').setAttribute('aria-label',portrait?'Return to the full character view':'Zoom in on the face');
  $('zoom').textContent=portrait?'−':'+';
 }else if(inspect){focusOn('');zoom=false;}
 else{zoom=!zoom;$('zoom').setAttribute('aria-pressed',String(zoom));$('zoom').textContent=zoom?'−':'+';}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(unfreeze)unfreeze();else if(selected)cancelOrder(true);else if(portrait)$('zoom').click();else if(inspect)focusOn('');}});
function allTargets(key) {
 if(busy||s.result)return {};
 if(key==='move'||key==='jump')return Object.fromEntries(key==='move'?G.moves(s):G.jumpTargets(s));
 return Object.fromEntries(Object.keys(G.gridNodes).filter(at=>G.available(s,key,at)).map(at=>[at,[at]]));
}
function button(label,attr,onClick){
 const b=document.createElement('button');b.type='button';b.textContent=label;
 for(const [k,v] of Object.entries(attr))b.setAttribute(k,v);
 b.addEventListener('click',onClick);return b;
}
function updateOrder(){
 const candidate=selected&&Object.hasOwn(targets,selected)?forecastOrder(s,mode,selected):null;
 if(!candidate)selected=null;
 order=candidate;
 $('order-review').dataset.selected=String(!!order);
 $('order-buttons').hidden=!order;$('order-warning').hidden=!order?.warning;
 setText('order-warning',order?.warning??'');
 setText('order-kicker',order?(captions[mode]+' preview'):'Target preview');
 setText('order-name',order?.title??(busy?'Action in progress':s.result?'Mission ended':mode==='move'||mode==='jump'?'Choose a destination':mode?'Choose a target':tab==='defend'?'Choose a reaction':'Choose an order'));
 setText('order-note',order?.note??(busy?'':s.result?'Play again to start a new mission.':Object.keys(targets).length?'Select a map marker or use the list.':tab==='defend'&&!s.acted?'Defensive reactions trigger on the enemy turn.':''));
 setText('order-confirm',order?'Confirm '+captions[mode].toLowerCase():'Confirm');
 for(const b of $('targets').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.location===selected));
}
function selectOrder(id,keyboard=false){
 if(!Object.hasOwn(targets,id)||busy||s.result)return;
 selected=id;preview=null;toggleTech(false);updateOrder();
 if(order){
  if($('orders-body').hidden)$('orders-toggle').click();
  $('target-list').open=false;
  setText('order-announcement',[order.title,order.note,order.warning].filter(Boolean).join('. '));
  if(keyboard)$('order-confirm').focus();
  $('order-confirm').scrollIntoView({block:'nearest'});
 }
}
function cancelOrder(focus=false){
 if(!selected)return;
 selected=null;preview=null;updateOrder();setText('order-announcement','Order cancelled.');
 if(focus&&!$('target-list').hidden)$('target-count').focus({preventScroll:true});
}
$('order-clear').onclick=()=>cancelOrder(true);
$('order-confirm').onclick=()=>{if(selected)use(selected);};
function update(){
 const {weather,phase,text}=G.forecast(s);
 $('field').dataset.weather=weather;
 setText('sky',phase+' · '+weather);setText('forecast',text);setText('round','Round '+s.turn);
 const turn=$('owner');let owner=s.result==='win'?'Mission complete':s.result?'Mission lost':busy&&turn.dataset.enemy==='true'?'Enemy turn':'Your turn';
 setText('owner',owner);$('owner').dataset.enemy=String(owner==='Enemy turn');$('field').dataset.turn=s.result?'complete':owner==='Enemy turn'?'enemy':'player';$('turn-banner').dataset.turn=$('field').dataset.turn;
 setText('health',s.hp+' / 35 HP');$('meter').value=s.hp;
 setText('route',s.result==='win'?'Glassfen’s night crossing is secured.':s.result?'Restart the mission to try another route.':s.at==='beacon'?'Mara is at the beacon. Light it to finish.':weather==='Storm'?'The crossing is flooded. Take the ridge, freeze a route or leap to dry land.':'Take the short boardwalk or climb the dry ridge. Willow roots and stone offer cover.');
 setText('turn-guide', s.result==='win'?'The beacon is lit':s.result?'The beacon remains dark':
   owner==='Enemy turn'?'Resolving enemy actions':busy?'Action in progress':s.moved&&s.acted?'Ready to end turn':s.moved?'Choose an action':s.acted?'Mara can still move':'Move or choose an action');
 const noTarget=s.result?'':s.moved&&s.acted?'Mara is ready to end the turn.':s.acted?'Mara can still move.':'Select an action or end the turn.';
 announce(notice||hints[mode]||noTarget);
 const here=G.mapFor(s)[s.at];
 const surface=s.fire[s.at]?'Fire':s.ice[s.at]?'Ice':s.steam?.[s.at]?'Steam':G.wet(s,s.at)?'Flood':here.label;
 setText('terrain',surface);
 const forecast=structuredClone(s);
 if(!busy&&!s.result)G.end(forecast,{react});
 const risk=s.hp-forecast.hp;
 $('danger').hidden=!risk;
 setText('danger',risk?'End turn here · −'+risk+' HP'+(!forecast.hp?' · Lethal':''):'');
 const list=$('resources');list.replaceChildren();
 for(const [text,ready] of [...(G.hiddenInCover(s)?[['In cover',true]]:G.coverAt(s)?[['Lantern exposed',false]]:[]),...(G.elevationAt(s)?[[G.elevationAt(s),true]]:[]),...(s.guard?[[captions[s.guard]+' ready',true]]:[]),...(s.poison?[['Venom · '+s.poison+(s.poison===1?' round':' rounds'),false]]:[])]){
  const tag=document.createElement('span');tag.textContent=text;if(ready)tag.className='ok';list.append(tag);
 }
 targets=allTargets(mode);
 preview=null;const prev=document.activeElement?.dataset?.command,prevTarget=document.activeElement?.dataset?.location;
 const actions={};const keyList=Object.keys(captions);
 for(const k of keyList){
  const legal=defenses.includes(k)?!busy&&!s.result&&!s.acted:Object.keys(allTargets(k)).length>0;
  if(!legal)continue;
  const b=button(captions[k],{'data-command':k,'aria-pressed':String(mode===k)},()=>{
   if(defenses.includes(k)){
    if(!arm(s,k))return;
    notice=k==='parry'?'Parry blocks the next melee attack.':k==='dodge'?'Dodge evades the next direct attack and sidesteps if there’s space.':'Counter trades reduced damage for an immediate retaliation.';
    selected=null;mode=nextAction(s);tab=categoryOf(mode)||'move';toggleTech(false);save(s);update();
    $('orders-toggle').focus({preventScroll:true});return;
   }
   selected=null;notice='';mode=k;tab=categoryOf(k)||'move';update();
  });
  const title=document.createElement('span');title.textContent=captions[k];b.replaceChildren(icon(k),title);
  if(k in s.charge){const tip=document.createElement('small');tip.textContent=s.charge[k]+' left';b.append(tip);}
  actions[k]=b;
 }
 const quick=['move','strike','beacon'].filter(k=>actions[k]);
 if(!actions.move&&actions.jump)quick.unshift('jump');
 $('quick-orders').replaceChildren(...quick.map(k=>actions[k]));
 $('quick-orders').hidden=!quick.length;
 const inTech=keyList.filter(k=>actions[k]&&!quick.includes(k));
 const groups=[['Mobility',['jump']],['Spells',categories.magic],['Reactions',defenses]];
 const sections=[];
 for(const [label,keys] of groups){
  const found=keys.filter(k=>inTech.includes(k));if(!found.length)continue;
  const group=document.createElement('section'),title=document.createElement('h4');
  title.textContent=label;group.append(title,...found.map(k=>actions[k]));sections.push(group);
 }
 $('technique-groups').replaceChildren(...sections);
 $('tech-toggle').hidden=!inTech.length;
 if(!inTech.length)toggleTech(false);
 else if(inTech.includes(mode))toggleTech(true);
 const locationButtons=Object.keys(targets).map(id=>{
  const b=button(loc(id)+(G.foeAt(s,id)?' · '+G.foeAt(s,id).name:''),{'data-location':id},()=>selectOrder(id,true));
  b.addEventListener('focus',()=>{preview=id;});b.addEventListener('blur',()=>{if(preview===id)preview=null;});
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview=id;});
  b.addEventListener('pointerleave',()=>{if(preview===id&&document.activeElement!==b)preview=null;});
  return b;
 });
 $('targets').replaceChildren(...locationButtons);
 $('target-list').hidden=!locationButtons.length;
 setText('target-count',(mode==='move'||mode==='jump'?'Destinations':'Targets')+' · '+locationButtons.length);
 if(!locationButtons.length)$('target-list').open=false;
 if(prev)actions[prev]?.focus({preventScroll:true});
 if(prevTarget)locationButtons.find(x=>x.dataset.location===prevTarget)?.focus({preventScroll:true});
 updateOrder();
 $('end').disabled=busy;
 for(const demo of $('gallery-actions').querySelectorAll('button'))demo.disabled=busy;
 $('replay-action').hidden=!lastAction;
 $('replay-action').disabled=busy;
 setText('end-label',s.result?'Play again':'End turn');
}
$('orders-toggle').addEventListener('click',()=>{
 const open=$('orders-body').hidden;
 $('orders-body').hidden=!open;$('orders-toggle').setAttribute('aria-expanded',String(open));
 setText('orders-toggle-symbol',open?'−':'+');
});
function audio(key){if(!$('sound').checked||!effects[key])return;const a=effects[key];a.currentTime=0;a.play().catch(()=>{});}
function clearAction(){$('field').classList.remove('is-cinematic');$('action-caption').hidden=true;}
function visual(event,actor,duration=timings[event.kind]||310){
 const ms=activeMedia.matches?Math.min(duration,110):duration;
 const fallen=s.hp<=0&&event.damage?'mara':event.kind==='enemy-burn'&&s.foes.some(u=>u.id===actor&&!u.hp)?actor:null;
 fx={...event,fallen,actor,t0:performance.now(),duration:ms};
 const shot=($('cinema').checked||event.gallery)&&!activeMedia.matches&&fx.at!==undefined&&!['move','enemy-move','weather'].includes(event.kind);
 $('field').classList.toggle('is-cinematic',shot);
 const spellName={strike:'Sword strike',lightning:'Lightning',ember:'Ember',frost:'Frost',jump:'Leap',lantern:'Light lantern',beacon:'Light the beacon',parry:'Parry',counter:'Counterattack',dodge:'Dodge',defeat:'Defeat',charge:'Charge',spit:'Venom spit',poison:'Venom','enemy-burn':'Burning'};
 const reaction=Boolean(event.defended)||['parry','counter','dodge'].includes(event.kind);
 const actorName=reaction||actor==='mara'?'Mara Venn':s.foes.find(f=>f.id===actor)?.name??'Enemy';
 setText('action-title',spellName[event.kind]??'');
 setText('action-source',event.gallery?'Combat gallery':event.replay?'Replay':actorName);
 setText('action-context',event.gallery?actorName:event.text??(event.damage>0?event.damage+' damage':''));
 $('action-caption').hidden=!(shot&&spellName[event.kind]);

 if((event.gallery||event.replay)&&$('hold-frame').checked){
  fx.frame=event.kind==='defeat'?.62:.49;
  const restore=document.activeElement;
  $('leave-frame').hidden=false;$('leave-frame').focus({preventScroll:true});
  return new Promise(resolve=>{unfreeze=()=>{unfreeze=null;$('leave-frame').hidden=true;resolve();requestAnimationFrame(()=>restore?.focus({preventScroll:true}));};});
 }
 return new Promise(resolve=>setTimeout(resolve,ms));
}
async function use(id){
 if(!Object.hasOwn(targets,id)||busy||s.result)return;
 const castFrom=s.at,e=G.act(s,mode,id);if(!e)return;selected=null;toggleTech(false);const ticket=++sequence;
 if(e.kind!=='move'){
   e.from=castFrom;e.at??=e.path?.at(-1)??id;
   e.defeated=s.foes.filter(u=>u.hp===0&&e.hits?.includes(u.id)).map(u=>u.id);
   lastAction=structuredClone(e);
 }
 if(inspect)focusOn('');
 save(s);notice=e.text;busy=true;update();
 if(e.kind==='move'||e.kind==='jump')audio(id.startsWith('plank')?'water':'land');
 if(e.kind==='lightning')audio('storm');
 await visual(e,'mara');if(ticket!==sequence)return;
 busy=false;fx=null;clearAction();mode=nextAction(s);tab=categoryOf(mode)||'attack';
 update();if(!$('end').disabled&&Object.keys(targets).length===0&&document.activeElement===document.body)$('end').focus({preventScroll:true});
}
async function end(){
 if(busy)return;if(s.result){restart();return;}
 selected=null;toggleTech(false);
 if(inspect)focusOn('');
 const ticket=++sequence;
 const old=G.forecast(s).weather,next=structuredClone(s),events=G.end(next,{frames:true,react});
 next.guard=null;
 save(next);
 $('owner').dataset.enemy='true';busy=true;update();
 for(const e of events){
  if(e.frame)s=e.frame;
  const foe=s.foes.find(f=>f.id===e.id);
  notice=e.defended?(e.kind==='parry'?'Mara parries the '+e.foe+' attack.':e.kind==='dodge'?'Mara dodges the '+e.foe+' attack.':'Mara counters for '+e.retaliation+' and takes '+e.damage+' damage.') :
   e.kind==='enemy-move'?(foe?.name??'Enemy')+' moves to '+loc(e.path.at(-1))+'.':
   e.kind==='burn'?'Fire costs Mara '+e.damage+' HP.':
   e.kind==='poison'?'Venom costs Mara '+e.damage+' HP.':
   e.kind==='enemy-burn'?(foe?.name??'Enemy')+' takes '+e.damage+' fire damage.':
   (foe?.name??'Enemy')+(e.kind==='spit'?' spits Venom':' charges')+' for '+e.damage+' damage.';
  update();
  await visual(e,e.id);if(ticket!==sequence)return;
  clearAction();
 }
 s=next;
 if(G.forecast(s).weather!==old){notice=G.forecast(s).text;update();if(old==='Clear')audio('storm');await visual({kind:'weather',at:s.at});if(ticket!==sequence)return;}
 else if(!events.length)notice='';
 fx=null;busy=false;clearAction();mode=nextAction(s);tab=categoryOf(mode)||'move';$('owner').dataset.enemy='false';update();
}
function restart(){
 sequence++;unfreeze?.();toggleTech(false);$('extras').open=false;busy=false;s=freshBattle();mode='move';tab='move';notice='';fx=null;lastAction=null;focusOn('');clearAction();$('owner').dataset.enemy='false';save(s);update();
}
const gallery=[
 ['strike','Strike'],['lightning','Lightning'],['frost','Frost'],['ember','Ember'],['parry','Parry'],['dodge','Dodge'],['counter','Counterattack'],['defeat','Defeat']
];
for(const [kind,label] of gallery)$('gallery-actions').append(button(label,{'data-demo':kind},()=>previewAction(kind,label)));
async function previewAction(kind,label){
 if(busy)return;
 if(inspect)focusOn('');
 const ticket=++sequence,original=s,text=notice;
 const rehearsal={...G.start('dusk','canopy'),grid:true};rehearsal.at='start';rehearsal.foes[0].at='plank1';rehearsal.foes[1].at='west';
 const target=['strike','lightning','frost','ember','defeat'].includes(kind)?'plank1':kind==='counter'?'stairs':'start';
 const from=['parry','dodge'].includes(kind)?'plank1':'start';
 const actor='mara';
 if(kind==='defeat'){rehearsal.foes[0].hp=0;}
 if(kind==='counter'){rehearsal.foes[1].at='stairs';rehearsal.foes[1].hp=11;}
 if(kind==='lightning'){rehearsal.turn=4;rehearsal.foes[0].at='plank2';}
 if(kind==='frost'){rehearsal.turn=4;rehearsal.ice={plank1:6,plank2:6};}
 if(kind==='ember')rehearsal.fire.plank1=3;
 if(kind==='dodge')rehearsal.at='camp';
 if(kind==='parry'||kind==='dodge'){rehearsal.foes[0].at='reeds';rehearsal.foes[1].at='plank1';}
 $('extras').open=false;s=rehearsal;busy=true;notice=label+' · animation preview';update();
 const e={kind,from,at:target,to:kind==='dodge'?'camp':target,gallery:true,defended:defenses.includes(kind),attacker:defenses.includes(kind)?"thorn":null,origin:"start",
   tiles:kind==='lightning'?['plank1','plank2','plank3','plank4']:[],
   path:kind==='dodge'?['start','camp']:undefined,
   hits:kind==='strike'||kind==='lightning'?['mire']:kind==='counter'?['thorn']:[],
   defeated:kind==='defeat'?['mire']:[]};
 await visual(e,actor);
 if(ticket!==sequence)return;
 s=original;busy=false;fx=null;notice=text;
 clearAction();update();
}
$('end').addEventListener('click',()=>end().catch(error=>{
 busy=false;fx=null;clearAction();$('owner').dataset.enemy='false';
 console.error('Unable to complete turn:',error);
 notice='The turn could not finish. You can try again.';
 update();
}));
$('leave-frame').addEventListener('click',()=>unfreeze?.());
$('replay-action').addEventListener('click',async()=>{
 if(!lastAction||busy)return;
 if(inspect)focusOn('');
 const ticket=++sequence;busy=true;update();await visual({...lastAction,replay:true},'mara');if(ticket!==sequence)return;
 busy=false;fx=null;clearAction();update();
});
$('fresh').addEventListener('click',restart);
let down=null;
$('diorama').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
$('diorama').addEventListener('pointercancel',()=>{down=null;});
$('diorama').addEventListener('pointerup',e=>{
 if(!down)return;
 const [x,y]=down;down=null;
 const dx=e.clientX-x,dy=e.clientY-y;
 if(Math.hypot(dx,dy)>10){if(Math.abs(dx)>Math.abs(dy)*1.5) renderer?.turn(clampDrag(dx));return;}
 const b=e.currentTarget.getBoundingClientRect(),at=renderer?.pick(e.clientX-b.left,e.clientY-b.top);if(at)selectOrder(at);
});
$('diorama').addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!renderer||down)return;
 const box=e.currentTarget.getBoundingClientRect();preview=renderer.pick(e.clientX-box.left,e.clientY-box.top);
});
$('diorama').addEventListener('pointerleave',()=>{preview=null;});
const clampDrag=dx=>Math.min(.6,Math.max(-.6,dx*.005));
let last=0;
function frame(now){
 if(renderer&&now-last>31){
  const {phase,weather}=G.forecast(s);
  renderer.render({s,phase,weather,targets,mode,fx,now,zoom,preview:preview??selected,order,inspect,portrait,compare,cinema:$('cinema').checked||!!fx?.gallery,reduce:activeMedia.matches});last=now;
 }
 requestAnimationFrame(frame);
}
document.body.dataset.renderer=renderer?.kind??'fallback';
update();
const initial=params.get('focus');
if((mireStudy||fenWarden)&&initial==='mire'&&(compare||s.foes.some(u=>u.id==='mire'))||
   compare&&initial==='mara'){
 focusOn(initial);$('zoom').click();
}
requestAnimationFrame(frame);
