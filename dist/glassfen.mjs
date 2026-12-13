import * as G from './glassfen-engine.mjs';
import {createCamera} from './action-camera.mjs';
const $=id=>document.getElementById(id),battle=$('battle'),map=$('map'),cam=createCamera(map),controls=$('fen-controls'),dialog=$('departure');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const labels={move:'Move',jump:'Bank Leap',strike:'Strike',lightning:'Lightning',frost:'Frost',ember:'Ember',lantern:'Lantern',beacon:'Light beacon',end:'End turn'};
const xy=id=>[G.nodes[id].x,G.nodes[id].y];
const pathstr=ids=>ids.map(id=>xy(id).join(',')).join(' ');
const tpos=id=>'translate('+xy(id).join(' ')+')';
let s=G.start(),mode='move',msg='Choose mint tiles to move, or follow the high ridge.',lock=false,fx=null,actorFx=[],replay=false,scene=false,sound=false;
const audioNames=['land','water','storm'];
const audio=Object.fromEntries(audioNames.map(k=>[k,new Audio('art/sound/'+k+'.mp3')]));
audio.land.volume=.66;audio.water.volume=.54;audio.storm.volume=.48;
const soundPlay=k=>{if(sound&&audio[k]){try{audio[k].currentTime=0;audio[k].play().catch(()=>{});}catch{}}};
$('sound-toggle').addEventListener('click',()=>{sound=!sound;$('sound-toggle').textContent=sound?'Sound on':'Sound off';$('sound-toggle').setAttribute('aria-pressed',String(sound));if(sound)soundPlay('water');});
function actor(u){
 const [x,y]=xy(u.at),pose=actorFx.find(a=>a.id===u.id),step=pose?.path;
 let name=u.id==='mara'?'mara':u.sprite;
 const key=pose?.arc?'swing':step?'walk':pose?.hit?'recoil':pose?.pose??'idle';
 const size=u.id==='mara'?99:u.sprite==='thornback'?109:84, h=u.sprite==='thornback'?75:size;
 let movement='';
 if(step?.length>1&&!reduced.matches){
  const coords=step.map(xy);
  let times='';
  if(pose.arc){const [a,b]=coords;coords.splice(1,0,[a[0]+(b[0]-a[0])*.23,(a[1]+b[1])*.5-35],[(a[0]+b[0])*.5,(a[1]+b[1])*.5-56],[b[0]-(b[0]-a[0])*.18,(a[1]+b[1])*.5-27]);times=' keyTimes="0;.2;.46;.75;1"';}
  movement='<animateTransform attributeName="transform" type="translate" values="'+coords.map(p=>p.join(' ')).join(';')+'" dur="'+(pose.arc?'.52':'.45')+'s"'+times+' fill="freeze"/>';
 }
 return '<g transform="'+tpos(u.at)+'">'+movement+'<ellipse class="'+(pose?.arc?'leap-shadow':'')+'" cx="0" cy="1" rx="'+(size*.24)+'" ry="6" fill="#101d1ab0"/><image class="fen-actor '+(pose?.hit?'fen-hit ':'')+(pose?.shock?'shock-recoil ':'')+(pose?.arc?'leap-pose ':'')+'" href="art/'+name+'-'+key+'.webp" width="'+size+'" height="'+h+'" x="'+(-size/2)+'" y="'+(-h+1)+'"/><rect x="-17" y="'+(-h-4)+'" width="34" height="3" rx="1.5" fill="#1c2725"/><rect class="fen-hp '+(u.id==='mara'?'':'enemy')+'" x="-17" y="'+(-h-4)+'" width="'+(Math.max(0,u.hp)/u.max*34)+'" height="3" rx="1.5"/></g>';
}
function field(){
 const active=mode==='jump'?G.jumpTargets(s):G.moves(s),points=[];
 for(const [id,t] of Object.entries(G.nodes)){
  const valid=['move','jump'].includes(mode)&&active.has(id),target=!['move','jump'].includes(mode)&&G.available(s,mode,id),enemy=G.foeAt(s,id);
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
 const c=G.forecast(s);battle.dataset.phase=c.phase.toLowerCase().replaceAll(' ','-');battle.dataset.weather=c.weather.toLowerCase();
 $('turn').textContent='Turn '+s.turn;$('phase').textContent=c.phase;$('weather').textContent=c.weather;$('forecast').textContent=c.text;
 $('unit-health').textContent='Mara · '+s.hp+'/35 HP'+(s.poison?' · Poisoned':'');
 $('fen-status').textContent=msg;
 $('scene-mode').hidden=!scene;$('scene-mode').textContent=replay?'Live replay':'Your turn';
 $('fen-grid').innerHTML=field();
 $('fen-terrain').innerHTML=Object.keys(G.nodes).map(id=>'<g transform="'+tpos(id)+'">'+(G.flood(s,id)?'<ellipse class="wave" rx="38" ry="13" fill="#53708649" stroke="#97acc66b" stroke-width="1.2"/>':'')+(s.ice[id]?'<path d="M-28 2L-7-13 20-11 27 0 9 12-16 12Z" fill="#b0e1f3bb" stroke="#ecfbff"/>':'')+(s.fire[id]?'<path class="fen-embers" d="M-13 6q-4-15 3-27 0 9 5 8 6-13 5-21 12 12 8 26 5-3 6-12 9 11 2 25z"/>':'')+'</g>').join('');
 const all=[...s.foes.filter(u=>u.hp>0),{id:'mara',at:s.at,hp:s.hp,max:35}];
 $('fen-actors').innerHTML=all.sort((a,b)=>xy(a.at)[1]-xy(b.at)[1]).map(actor).join('');
 let art=s.light?'<ellipse transform="'+tpos(s.at)+'" cy="-22" rx="102" ry="66" fill="url(#fenlight)"/>':'';
 if(fx?.kind==='lightning')art+=lightning(fx.tiles);
 if(fx?.kind==='jump'){
  const p=fx.path.at(-1);
  art+='<g class="landing-splash" transform="'+tpos(p)+'"><ellipse rx="30" ry="9"/><path d="M-18 2l-10-7m15 2-6-11m24 12 9-11m3 14 12-6"/></g>';
 }
 if(fx?.kind==='warning')art+='<rect class="storm-flash" width="1000" height="563" fill="#c3d5ed"/>';
 if(fx?.kind==='spit'){const [x,y]=xy(fx.at),[tx,ty]=xy(fx.to);art+='<path class="fen-spit fen-flash" d="M'+x+' '+(y-34)+'Q'+(x+tx)/2+' '+((y+ty)/2-65)+' '+tx+' '+(ty-28)+'" fill="none"/>';}
 if(['strike','charge'].includes(fx?.kind)){let [x,y]=xy(fx.to??fx.at);art+='<path class="fen-flash" d="M'+(x-22)+' '+(y-25)+'q18-26 43-27" fill="none" stroke="#ffe2a2" stroke-width="3"/>';}
 $('fen-fx').innerHTML=art;
 controls.innerHTML=[...Object.keys(labels),...(s.result?['restart']:[])].filter(k=>!s.result||k==='restart').map(k=>'<button type="button" data-k="'+k+'" '+(k==='end'||k==='restart'?'':'aria-pressed="'+(mode===k)+'"')+' '+((lock||replay)||(['jump','move'].includes(k)&&s.moved)||(!['end','move','jump','restart'].includes(k)&&s.acted)||s.charge[k]===0||(k==='beacon'&&s.at!=='beacon')?'disabled':'')+'>'+(labels[k]??'Restart mission')+(s.charge[k]!==undefined?' · '+s.charge[k]:'')+'</button>').join('');
}
function animate(event,actors,points,time=590,after){
 lock=true;actorFx=actors;fx=event;render();
 cam.play({points:points.filter(Boolean).map(n=>G.nodes[n]),path:[],duration:time});
 setTimeout(()=>{actorFx=[];fx=null;lock=false;after?.();render();},reduced.matches?0:time+50);
}
function tile(id){
 if(lock)return Promise.resolve(false);
 const a=G.act(s,mode,id);if(!a){msg='Choose a highlighted tile.';render();return Promise.resolve(false);}
 msg=a.text;
 if(['move','jump'].includes(a.kind)){
  const leap=a.kind==='jump';
  if(leap){const timing=reduced.matches?0:500;setTimeout(()=>{soundPlay('land');soundPlay('water');},timing);}
  return new Promise(done=>animate(leap?a:null,[{id:'mara',path:a.path,arc:leap}],a.path,leap?835:550,()=>{if(leap)mode='lightning';done(true);}));
 }
 const target=a.hits.map(id=>({id,hit:true,shock:a.kind==='lightning'}));
 if(a.kind==='lightning')soundPlay('storm');
 return new Promise(done=>animate(a,[{id:'mara',pose:'swing'},...target],[s.at,...a.tiles],a.kind==='lightning'?880:490,()=>done(true)));
}
$('fen-grid').addEventListener('click',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(id&&!replay)tile(id)});
$('fen-grid').addEventListener('keydown',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(!replay&&id&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tile(id)}});
function endTurn(){
  const previous=G.forecast(s).weather,events=G.end(s),attack=events.find(a=>a.kind==='charge'||a.kind==='spit');
  const weather=G.forecast(s).weather,change=weather!==previous?(weather==='Storm'?'Storm arrives. The low boardwalk is flooded. ':weather==='Fog'?'Rain eases into fog. The water is receding. ':''):'';
  msg=change+(s.result==='loss'?'Mara is down. Restart to try another route.':attack?(attack.kind==='spit'?'Mireling spits Venom.':'Thornback charges.'):'Patrols reposition.');mode='move';
  const moves=events.filter(e=>e.path).map(e=>({id:e.id,path:e.path}));
  if(attack)moves.push({id:'mara',hit:true});
  const begins=weather==='Storm'&&previous!=='Storm';
  if(begins){soundPlay('water');soundPlay('storm');}
  if(moves.length||begins)return new Promise(done=>animate(begins?{kind:'warning'}:attack,moves,[s.at,...moves.flatMap(a=>a.path??[])],begins?820:560,done));
  render();return Promise.resolve();
}
function select(k){
 mode=k;msg=k==='move'?'Choose a mint tile.':k==='jump'?(G.jumpTargets(s).size?'Leap to a highlighted dry tile without spending your spell.':'Bank Leap starts from a flooded tile or the ridge.') :k==='ember'&&G.forecast(s).weather==='Storm'?'The storm soaks the reeds. Ember will not catch.':k==='lightning'?'Choose an enemy or flooded tile. Check who else is standing in the water.':'Choose a gold tile.';render();
}
controls.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.k;
 if(!k||lock||replay)return;
 if(k==='restart'){dialog.showModal();return;}
 if(k==='end'){void endTurn();return;}
 select(k);
});
const pause=ms=>new Promise(r=>setTimeout(r,reduced.matches?Math.min(310,ms):ms));
async function watch(){
 replay=true;scene=true;s=G.stormCheckpoint();cam.reset();mode='move';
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
 if(!['dusk','dawn'].includes(choice))return;
 s=G.start(choice);replay=false;scene=false;mode='move';cam.reset();msg='Reach the beacon on the far bank. Low crossing or high ridge?';render();
});
render();
if(new URLSearchParams(location.search).get('scene')==='storm')void watch();else dialog.showModal();
