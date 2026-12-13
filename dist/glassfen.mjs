import * as G from './glassfen-engine.mjs';
import {createCamera} from './action-camera.mjs';
const $=id=>document.getElementById(id),battle=$('battle'),map=$('map'),cam=createCamera(map),controls=$('fen-controls'),dialog=$('departure');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const labels={move:'Move',jump:'Leap',strike:'Strike',magic:'Spells',lightning:'Lightning',frost:'Frost',ember:'Ember',lantern:'Lantern',beacon:'Light beacon',end:'End turn'};
const icons={move:'↗',jump:'⌃',strike:'✦',magic:'◇',lightning:'ϟ',frost:'❄',ember:'◈',lantern:'◉',beacon:'✧'};
const spells=['lightning','frost','ember','lantern'];
const stageIcons={player:'●',enemy:'◇',replay:'▷',finished:'✓'};
const commandHints={move:'Select a mint tile to move.',jump:'Leap from flooded boards or the ridge to a highlighted landing.',strike:'Choose a nearby enemy.',magic:'Choose a spell to see its valid targets.',lightning:'Choose an enemy or flooded tile. Check who else is on the water.',frost:'Freeze highlighted water to open a temporary route.',ember:'Ignite dry reeds. Ember cannot catch in a storm.',lantern:'Light the lantern at Mara’s feet. It also attracts enemies.',beacon:'Light the beacon on this tile.'};
const xy=id=>[G.nodes[id].x,G.nodes[id].y];
const pathstr=ids=>ids.map(id=>xy(id).join(',')).join(' ');
const tpos=id=>'translate('+xy(id).join(' ')+')';
let s=G.start(),mode='move',msg='Choose mint tiles to move, or follow the high ridge.',lock=false,fx=null,actorFx=[],replay=false,scene=false,sound=false,side='player',spellsOpen=false,cinema=false,started=false,detail=false,presenting=false;
$('cinema-toggle').addEventListener('change',e=>{cinema=e.target.checked;if(!cinema)cam.reset();});
const saveKey='fallow-crown:glassfen:mission-v1';
function savedMission(){
 try{
  const {version,s:record}=JSON.parse(localStorage.getItem(saveKey)??'null')??{};
  if(version===1&&G.nodes[record?.at]&&Number.isInteger(record.turn)&&record.turn>0&&Number.isFinite(record.hp)&&!record.result&&Array.isArray(record.foes)&&record.charge&&record.ice&&record.fire)return record;
 }catch{}
 return null;
}
function persist(){
 if(!started||scene||replay)return;
 try{if(s.result)localStorage.removeItem(saveKey);else localStorage.setItem(saveKey,JSON.stringify({version:1,s}));}catch{}
}
function departure(){
 const save=savedMission();
 $('resume-glassfen').hidden=!save;
 if(save)$('resume-note').textContent='Round '+save.turn+' · '+save.hp+' HP · '+G.nodes[save.at].label;
 dialog.showModal();
}
$('map-view').addEventListener('click',()=>{
 detail=!detail;$('map-scroll').classList.toggle('map-detail',detail);const b=$('map-view');
 b.textContent=detail?'Fit map':'Map detail';b.setAttribute('aria-pressed',String(detail));
 cam.reset();
 if(detail){const wrap=$('map-scroll');wrap.scrollLeft=G.nodes[s.at].x*battle.offsetWidth/1000-wrap.clientWidth*.5;}
});
const audioNames=['land','water','storm'];
const audio=Object.fromEntries(audioNames.map(k=>[k,new Audio('art/sound/'+k+'.mp3')]));
audio.land.volume=.66;audio.water.volume=.54;audio.storm.volume=.48;
const soundPlay=k=>{if(sound&&audio[k]){try{audio[k].currentTime=0;audio[k].play().catch(()=>{});}catch{}}};
$('sound-toggle').addEventListener('click',()=>{sound=!sound;$('sound-toggle').textContent=sound?'Sound on':'Sound off';$('sound-toggle').setAttribute('aria-pressed',String(sound));if(sound)soundPlay('water');});
function actor(u){
 const pose=actorFx.find(a=>a.id===u.id),step=pose?.path,isMara=u.id==='mara',dead=u.hp<=0;
 const name=isMara?'mara':u.sprite,size=isMara?89:u.sprite==='thornback'?88:68,h=u.sprite==='thornback'?54:size;
 const flash=dead&&pose?.death,source=pose?.arc?'swing':step?'walk':pose?.hit?'recoil':pose?.pose??'idle';
 const ground=step?.length>1?step.map(xy):null;
 const attr=(coords,duration,keys='')=>'<animateTransform attributeName="transform" type="translate" values="'+coords.map(x=>x.join(' ')).join(';')+'" dur="'+duration+'ms"'+keys+' fill="freeze"/>';
 let motion='',shadow='';
 if(ground&&!reduced.matches){
  shadow=attr(ground,pose.arc?520:450);
  if(pose.arc){
   const [a,b]=ground,c=(a[1]+b[1])*.5;
   motion=attr([a,[a[0]+(b[0]-a[0])*.23,c-29],[(a[0]+b[0])*.5,c-48],[b[0]-(b[0]-a[0])*.18,c-23],b],520,' keyTimes="0;.2;.46;.75;1"');
  }else motion=attr(ground,450);
 }
 const facingRaw=step?.length>1?xy(step[0])[0]<xy(step.at(-1))[0]:undefined;
 const flip=facingRaw!==undefined&&(isMara?!facingRaw:facingRaw);
 const file=key=>'art/fen-poses/'+name+'-'+key+'.webp';
 const draw=(key,cls='')=>'<image class="fen-actor '+cls+'" href="'+file(key)+'" width="'+size+'" height="'+h+'" x="'+(-size/2)+'" y="'+(-h+1)+'" preserveAspectRatio="xMidYMax meet"/>';
 const figure=dead?draw('recoil','down-actor '+(flash?'falling':'')):step&&!pose.arc?draw('walk','fen-step')+draw('idle','fen-step-rest'):draw(source,(pose?.arc?'leap-pose ':'')+(pose?.shock?'shock-recoil':pose?.hit?'fen-hit':''));
 const track='<g transform="'+tpos(u.at)+'">'+shadow+'<ellipse class="contact-shadow '+(pose?.arc?'leap-shadow':'')+'" cx="0" cy="0" rx="'+(size*(dead?.34:.26))+'" ry="'+(dead?5:6)+'"/>'+(isMara&&!dead?'<ellipse class="hero-ring" cx="0" cy="0" rx="22" ry="8"/>':'')+'</g>';
 const bar=dead?'':'<rect x="-16" y="'+(-h-5)+'" width="32" height="3.5" rx="1.7" fill="#18201b"/><rect class="fen-hp '+(isMara?'':'enemy')+'" x="-16" y="'+(-h-5)+'" width="'+(Math.max(0,u.hp)/u.max*32)+'" height="3.5" rx="1.7"/>';
 return '<g data-actor="'+u.id+'" data-defeated="'+dead+'">'+(pose?.acting?'<ellipse class="fen-enemy-active" transform="'+tpos(u.at)+'" rx="24" ry="8"/>':'')+track+'<g transform="'+tpos(u.at)+'">'+motion+'<g transform="'+(flip?'scale(-1 1)':'scale(1 1)')+'">'+figure+'</g>'+bar+'</g></g>';
}
const isMove=k=>k==='move'||k==='jump';
function targetSet(){
 if(isMove(mode))return mode==='jump'?G.jumpTargets(s):G.moves(s);
 return new Map(Object.keys(G.nodes).filter(n=>G.available(s,mode,n)).map(n=>[n,[n]]));
}
function chooseAfterMove(){
 if(Object.keys(G.nodes).some(id=>G.available(s,'strike',id))){mode='strike';return;}
 mode='idle';
}
function field(){
 const active=targetSet(),points=[];
 for(const [id,t] of Object.entries(G.nodes)){
  const valid=isMove(mode)&&active.has(id),target=!isMove(mode)&&active.has(id),enemy=G.foeAt(s,id);
  const size=t.kind==='plank'?25:31,mark=G.flood(s,id),label=t.label+(enemy?', '+enemy.name+' '+enemy.hp+' HP':'')+(mark?', flooded':'')+(s.ice[id]?', frozen':'')+(valid?(mode==='jump'?', jump landing':', reachable'):'')+(target?', target':'');
  points.push('<g transform="'+tpos(id)+'"><polygon class="fen-tile '+(valid&&!lock?'valid ':'')+(mark?'flood ':'')+(target&&!lock?'target ':'')+(s.at===id?'chosen':'')+'" points="0,-15 '+size+',0 0,15 '+(-size)+',0" data-tile="'+id+'" role="button" tabindex="'+(!lock&&(valid||target)?'0':'-1')+'" aria-label="'+label+'"><title>'+label+'</title></polygon>'+(id==='beacon'||id==='crest'?'<text class="fen-dot" text-anchor="middle" y="29">'+(id==='crest'?'HIGH RIDGE':'BEACON')+'</text>':'')+'</g>');
 }
 return points.join('');
}
function lightning(ids){
 if(!ids.length)return ''; const [x,y]=xy(ids[0]);
 const visited=new Set([ids[0]]),links=[];
 for(const id of ids){for(const to of G.nodes[id].to){if(!ids.includes(to)||visited.has(to))continue;visited.add(to);links.push([id,to]);}}
 const arcs=links.map(([a,b],n)=>{
  const [ax,ay]=xy(a),[bx,by]=xy(b),mx=(ax+bx)*.5,my=(ay+by)*.5;
  const path='M'+ax+' '+ay+'L'+(ax+(bx-ax)*.26)+' '+(ay+(by-ay)*.26-6)+'L'+mx+' '+(my+5)+'L'+(ax+(bx-ax)*.70)+' '+(ay+(by-ay)*.70-4)+'L'+bx+' '+by;
  return '<g class="fen-current-strike" style="--lag:'+n*60+'ms"><path d="'+path+'" pathLength="100"/><ellipse cx="'+bx+'" cy="'+by+'" rx="34" ry="12"/></g>';
 }).join('');
 return '<g><g class="fen-flash"><ellipse cx="'+x+'" cy="'+y+'" rx="110" ry="56" fill="url(#fenring)"/><path class="fen-bolt" d="M'+(x-37)+' '+(y-158)+'l14 44-6 26 17 18-7 20 19 50"/></g>'+arcs+'</g>';
}
function render(){
 const c=G.forecast(s);battle.dataset.turnSide=side;battle.dataset.phase=c.phase.toLowerCase().replaceAll(' ','-');battle.dataset.weather=c.weather.toLowerCase();
 $('turn').textContent='Round '+(side==='enemy'&&!presenting?Math.max(1,s.turn-1):s.turn);$('phase').textContent=c.phase;$('weather').textContent=c.weather;$('forecast').textContent=c.text;
 const owner=s.result?'finished':side==='enemy'?'enemy':replay?'replay':'player';
 const turn=$('turn-owner'),text=owner==='finished'?(s.result==='win'?'Mission complete':'Squad down'):owner==='enemy'?'Enemy turn':owner==='replay'?'Watching turn':'Your turn';
 if(turn.textContent!==stageIcons[owner]+' '+text)turn.textContent=stageIcons[owner]+' '+text;
 turn.dataset.owner=owner;
 $('unit-health').textContent='Mara';$('fen-meter').value=s.hp;
 $('fen-resource').innerHTML='<span class="'+(s.moved?'used':'')+'">'+(s.moved?'Moved':'Move ready')+'</span><span class="'+(s.acted?'used':'')+'">'+(s.acted?'Action used':'Action ready')+'</span><span>'+s.hp+'/35 HP</span>'+(s.poison?'<span class="poisoned">Poisoned</span>':'');
 $('fen-status').textContent=msg;
 $('fen-goal').textContent=s.result==='win'?'The beacon is lit.':s.at==='beacon'?'Use Light beacon to finish.':'Reach and light the amber beacon.';
 $('fen-route-hint').textContent=s.result?'':c.weather==='Storm'?(G.wet(s,s.at)?'You’re in floodwater. Leap to the bank or freeze a route.':'Blue tiles are flooded. Use the dry ridge or Frost.'):c.weather==='Fog'?'The boardwalk is open. Fog cuts your range.':'Short route: boardwalk. Dry route: ridge.';

 $('scene-mode').hidden=!scene||!replay;$('scene-mode').textContent='Live replay';
 $('fen-grid').innerHTML=field();
 $('fen-terrain').innerHTML=Object.keys(G.nodes).map(id=>'<g transform="'+tpos(id)+'">'+(G.flood(s,id)?'<ellipse class="wave" rx="38" ry="13" fill="#53708649" stroke="#97acc66b" stroke-width="1.2"/>':'')+(s.ice[id]?'<path d="M-28 2L-7-13 20-11 27 0 9 12-16 12Z" fill="#b0e1f3bb" stroke="#ecfbff"/>':'')+(s.fire[id]?'<path class="fen-embers" d="M-13 6q-4-15 3-27 0 9 5 8 6-13 5-21 12 12 8 26 5-3 6-12 9 11 2 25z"/>':'')+'</g>').join('');
 const all=[...s.foes,{id:'mara',at:s.at,hp:s.hp,max:35}];
 $('fen-actors').innerHTML=all.sort((a,b)=>Number(b.hp<=0)-Number(a.hp<=0)||xy(a.at)[1]-xy(b.at)[1]).map(actor).join('');
 let art=s.light?'<ellipse transform="'+tpos(s.at)+'" cy="-22" rx="102" ry="66" fill="url(#fenlight)"/>':'';
 if(fx?.kind==='lightning')art+=lightning(fx.tiles);
 if(fx?.kind==='jump'){
  const p=fx.path.at(-1);
  art+='<g class="landing-splash" transform="'+tpos(p)+'"><ellipse rx="30" ry="9"/><path d="M-18 2l-10-7m15 2-6-11m24 12 9-11m3 14 12-6"/></g>';
 }
 if(fx?.kind==='warning')art+='<rect class="storm-flash" width="1000" height="563" fill="#c3d5ed"/>';
 if(fx?.kind==='spit'){const [x,y]=xy(fx.at),[tx,ty]=xy(fx.to);art+='<path class="fen-spit fen-flash" d="M'+x+' '+(y-34)+'Q'+(x+tx)/2+' '+((y+ty)/2-65)+' '+tx+' '+(ty-28)+'" fill="none"/>';}
 if(['strike','charge'].includes(fx?.kind)){let [x,y]=xy(fx.to??fx.at);art+='<path class="fen-flash" d="M'+(x-22)+' '+(y-25)+'q18-26 43-27" fill="none" stroke="#ffe2a2" stroke-width="3"/>';}
 if(Array.isArray(fx?.damage))for(const hit of fx.damage){const [x,y]=xy(hit.at);const body=s.foes.find(e=>e.id===hit.id);art+='<text class="fen-damage" x="'+x+'" y="'+(y-54)+'">'+(body.hp<=0?'Defeated':'−'+hit.amount)+'</text>';}
 if(['spit','charge','poison','enemy-burn'].includes(fx?.kind)){const [x,y]=xy(fx.to??fx.at);art+='<text class="fen-damage" x="'+x+'" y="'+(y-57)+'">−'+fx.damage+'</text>';}
 $('fen-fx').innerHTML=art;
 const busy=lock||replay||side==='enemy';
 const selected=mode==='magic'||spells.includes(mode)?'magic':mode;
 const btn=(k,off=false)=>'<button type="button" data-k="'+k+'" '+(!['end','restart'].includes(k)?'aria-pressed="'+(selected===k||mode===k)+'"':'')+' '+(busy||off?'disabled':'')+'>'+(icons[k]?'<span aria-hidden="true">'+icons[k]+'</span> ':'')+(labels[k]??'Try again')+(s.charge[k]!==undefined?' <small>'+s.charge[k]+'</small>':'')+'</button>';
 controls.innerHTML=s.result?btn('restart'):[btn('move',s.moved),btn('jump',!G.jumpTargets(s).size),btn('strike',s.acted||!Object.keys(G.nodes).some(id=>G.available(s,'strike',id))),btn('magic',s.acted),(s.at==='beacon'?btn('beacon',s.acted):''),btn('end')].join('');
 const tray=$('spell-controls');tray.hidden=!spellsOpen||s.acted||!!s.result;
 if(!tray.hidden)tray.innerHTML=spells.map(k=>btn(k,!Object.keys(G.nodes).some(id=>G.available(s,k,id)))).join('');
 const suggested=$('fen-targets'),targetRows=[...targetSet().keys()];suggested.hidden=busy||!targetRows.length||!!s.result;
 if(!suggested.hidden)suggested.innerHTML=targetRows.map(id=>'<button type="button" data-pick="'+id+'">'+(G.foeAt(s,id)?.name??G.nodes[id].label)+'</button>').join('');
 $('fen-route').replaceChildren();
}
function animate(event,actors,points,time=590,after){
 lock=true;actorFx=actors;fx=event;render();
 const action=event&&['lightning','strike','frost','ember','charge','spit'].includes(event.kind);
 if(cinema&&!detail&&action)cam.play({points:points.filter(Boolean).map(n=>G.nodes[n]),path:[],duration:time});else cam.reset();
 setTimeout(()=>{actorFx=[];fx=null;lock=false;after?.();render();},reduced.matches?0:time+50);
}
function tile(id){
 if(lock)return Promise.resolve(false);
 const a=G.act(s,mode,id);if(!a){msg='Choose a highlighted tile.';render();return Promise.resolve(false);}
 msg=a.text;persist();
 if(['move','jump'].includes(a.kind)){
  const leap=a.kind==='jump';
  if(leap){const timing=reduced.matches?0:500;setTimeout(()=>{soundPlay('land');soundPlay('water');},timing);}
  return new Promise(done=>animate(leap?a:null,[{id:'mara',path:a.path,arc:leap}],a.path,leap?835:550,()=>{
  if(!replay){chooseAfterMove();if(mode==='idle')msg=a.text+' Choose a spell or end the turn.';}done(true);
 }));
 }
 const target=a.hits.map(id=>({id,hit:true,shock:a.kind==='lightning',death:s.foes.some(e=>e.id===id&&e.hp<=0)}));
 if(a.kind==='lightning')soundPlay('storm');
 return new Promise(done=>animate(a,[{id:'mara',pose:'swing'},...target],[s.at,...a.tiles],a.kind==='lightning'?880:670,()=>{if(!replay){spellsOpen=false;mode=s.moved?'idle':'move';}done(true);}));
}
$('fen-grid').addEventListener('click',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(id&&!replay)tile(id)});
$('fen-grid').addEventListener('keydown',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(!replay&&id&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tile(id)}});
function renderBeat(state){
 const real=s;presenting=true;s=state;
 try{render();}finally{s=real;presenting=false;}
}
async function endTurn(){
 side='enemy';spellsOpen=false;lock=true;mode='idle';
 const before=structuredClone(s),previous=G.forecast(s).weather,beats=G.end(s,{frames:true});
 persist();cam.reset();
 if(!beats.length){msg='The patrol holds position.';renderBeat(before);await pause(340);}
 for(const beat of beats){
  const name=beat.frame.foes.find(e=>e.id===beat.id)?.name;
  actorFx=[];fx=beat;let time=440;
  if(beat.kind==='enemy-move'){
   msg=name+' advances to '+G.nodes[beat.path.at(-1)].label.toLowerCase()+'.';
   actorFx=[{id:beat.id,path:beat.path,acting:true}];time=485;
  }else if(beat.kind==='enemy-burn'){
   const dead=beat.frame.foes.find(e=>e.id===beat.id)?.hp===0;
   msg=dead?name+' is defeated by the burning reeds.':name+' takes '+beat.damage+' fire damage.';
   actorFx=[{id:beat.id,hit:true,death:dead}];time=dead?640:470;
  }else if(beat.kind==='poison'){
   msg='Poison deals '+beat.damage+' damage to Mara.';
   actorFx=[{id:'mara',hit:true,death:beat.frame.hp===0}];time=beat.frame.hp===0?660:520;
  }else{
   msg=name+(beat.kind==='spit'?' spits Venom at Mara. ':' charges Mara. ')+beat.damage+' damage.';
   actorFx=[{id:beat.id,pose:'swing',acting:true},{id:'mara',hit:true,death:beat.frame.hp===0}];time=beat.frame.hp===0?660:540;
  }
  renderBeat(beat.frame);
  await pause(time);
 }
 fx=null;actorFx=[];
 const weather=G.forecast(s).weather,begins=weather==='Storm'&&previous!=='Storm';
 const change=begins?'Storm arrives. The low boardwalk is flooded. ':weather!==previous&&weather==='Fog'?'Rain eases into fog. The water is receding. ':'';
 if(begins&&!s.result){msg=change;fx={kind:'warning'};soundPlay('water');soundPlay('storm');render();await pause(620);}
 fx=null;lock=false;side='player';mode=G.jumpTargets(s).size&&G.wet(s,s.at)?'jump':'move';
 const total=beats.filter(e=>e.to===s.at).reduce((x,e)=>x+e.damage,0);
 msg=s.result==='loss'?'Mara is down. Try another route.':change+(total?'Mara lost '+total+' HP. ':'')+(mode==='jump'?'Leap to escape the water.':'Choose a tile or action.');
 render();
}
function select(k){
 if(k==='magic'){spellsOpen=!spellsOpen;mode=spellsOpen?'magic':s.moved?'idle':'move';}
 else{mode=k;spellsOpen=spells.includes(k);}
 msg=commandHints[mode]??'Choose a command to continue.';render();
}
function controlsClick(e){
 const k=e.target.closest('button')?.dataset.k;if(!k||lock||replay||side==='enemy')return;
 if(k==='restart'){departure();return;}
 if(k==='end'){void endTurn();return;}
 select(k);document.querySelector('[data-k="'+k+'"]')?.focus({preventScroll:true});
}
controls.addEventListener('click',controlsClick);
$('spell-controls').addEventListener('click',controlsClick);
$('fen-targets').addEventListener('click',e=>{const id=e.target.closest('[data-pick]')?.dataset.pick;if(id&&!replay)void tile(id);});
function lightningHint(id){
 if(!G.wet(s,id))return '7 lightning damage';
 const path=G.shockPath(s,id),foes=s.foes.filter(e=>e.hp>0&&path.includes(e.at)).length;
 return (foes?'Hits '+foes+' '+(foes===1?'enemy':'enemies'):'No enemies in the water')+(path.includes(s.at)?' · Mara takes 5 HP':' · Mara is safe');
}
function preview(id){
 if(lock||replay||!id)return;
 let p=targetSet().get(id);if(!p)return;
 if(mode==='lightning'){p=G.shockPath(s,id);$('fen-status').textContent=lightningHint(id);}
 if(p.length<2)return;
 $('fen-route').innerHTML='<polyline class="fen-route-line '+(mode==='lightning'?'route-cast':'')+'" points="'+pathstr(p)+'"/>'+p.slice(1).map(n=>'<circle class="fen-route-dot" cx="'+xy(n)[0]+'" cy="'+xy(n)[1]+'" r="3"/>').join('');
}
$('fen-grid').addEventListener('pointerover',e=>preview(e.target.closest('[data-tile]')?.dataset.tile));
$('fen-grid').addEventListener('focusin',e=>preview(e.target.closest('[data-tile]')?.dataset.tile));
function clearPreview(){$('fen-route').replaceChildren();$('fen-status').textContent=msg;}
$('fen-grid').addEventListener('pointerout',clearPreview);
$('fen-grid').addEventListener('focusout',clearPreview);
const pause=ms=>new Promise(r=>setTimeout(r,reduced.matches?Math.min(310,ms):ms));
async function watch(){
 replay=true;scene=true;started=false;side='player';spellsOpen=false;s=G.stormCheckpoint();cam.reset();mode='move';
 msg='Mara is on the low crossing when the storm reaches Glassfen.';render();
 await pause(900);
 await endTurn();
 await pause(650);select('jump');
 await pause(650);const leap=await tile('start');
 await pause(620);select('lightning');
 await pause(650);const hit=await tile('plank1');
 await pause(720);replay=false;
 msg=leap&&hit?'Your turn. The Mireling has 4 HP left. Keep playing from here.':'The preview ended. You can control Mara now.';render();
}
dialog.addEventListener('close',()=>{
 const choice=dialog.returnValue;
 if(choice==='watch'){void watch();return;}
 if(!['dusk','dawn','resume'].includes(choice))return;
 if(choice==='resume'){const record=savedMission();if(!record)return;s=record;}else s=G.start(choice);
 started=true;replay=false;scene=false;side='player';spellsOpen=false;mode=s.moved?'idle':G.wet(s,s.at)&&G.jumpTargets(s).size?'jump':'move';cam.reset();
 msg=choice==='resume'?'Mission resumed. Continue to the beacon.':'Reach the beacon on the far bank. Low crossing or high ridge?';persist();render();
});
render();
if(new URLSearchParams(location.search).get('scene')==='storm')void watch();else departure();
