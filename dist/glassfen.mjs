import * as G from './glassfen-engine.mjs';
import {createCamera} from './action-camera.mjs';
const $=id=>document.getElementById(id),battle=$('battle'),map=$('map'),cam=createCamera(map),controls=$('fen-controls'),dialog=$('departure');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const labels={move:'Move',strike:'Strike',lightning:'Lightning',frost:'Frost',ember:'Ember',lantern:'Lantern',beacon:'Light beacon',end:'End turn'};
const xy=id=>[G.nodes[id].x,G.nodes[id].y];
const pathstr=ids=>ids.map(id=>xy(id).join(',')).join(' ');
const tpos=id=>'translate('+xy(id).join(' ')+')';
let s=G.start(),mode='move',msg='Choose mint tiles to move, or follow the high ridge.',lock=false,fx=null,actorFx=[];
function actor(u){
 const [x,y]=xy(u.at),pose=actorFx.find(a=>a.id===u.id),step=pose?.path;
 let name=u.id==='mara'?'mara':u.sprite;
 const key=step?'walk':pose?.hit?'recoil':pose?.pose??'idle';
 const size=u.id==='mara'?99:u.sprite==='thornback'?109:84, h=u.sprite==='thornback'?75:size;
 const movement=step&&!reduced.matches?'<animateTransform attributeName="transform" type="translate" values="'+step.map(n=>xy(n).join(' ')).join(';')+'" dur="520ms" fill="freeze"/>':'';
 return '<g transform="'+tpos(u.at)+'">'+movement+'<ellipse cx="0" cy="1" rx="'+(size*.24)+'" ry="6" fill="#101d1ab0"/><image class="fen-actor '+(pose?.hit?'fen-hit':'')+'" href="art/'+name+'-'+key+'.webp" width="'+size+'" height="'+h+'" x="'+(-size/2)+'" y="'+(-h+1)+'"/><rect x="-17" y="'+(-h-4)+'" width="34" height="3" rx="1.5" fill="#1c2725"/><rect class="fen-hp '+(u.id==='mara'?'':'enemy')+'" x="-17" y="'+(-h-4)+'" width="'+(Math.max(0,u.hp)/u.max*34)+'" height="3" rx="1.5"/></g>';
}
function field(){
 const active=G.moves(s),points=[];
 for(const [id,t] of Object.entries(G.nodes)){
  const valid=mode==='move'&&active.has(id),target=mode!=='move'&&G.available(s,mode,id),enemy=G.foeAt(s,id);
  const size=t.kind==='plank'?25:31,mark=G.flood(s,id),label=t.label+(enemy?', '+enemy.name+' '+enemy.hp+' HP':'')+(mark?', flooded':'')+(s.ice[id]?', frozen':'')+(valid?', reachable':'')+(target?', target':'');
  points.push('<g transform="'+tpos(id)+'"><polygon class="fen-tile '+(valid&&!lock?'valid ':'')+(mark?'flood ':'')+(target&&!lock?'target ':'')+(s.at===id?'chosen':'')+'" points="0,-15 '+size+',0 0,15 '+(-size)+',0" data-tile="'+id+'" role="button" tabindex="'+(!lock&&(valid||target)?'0':'-1')+'" aria-label="'+label+'"><title>'+label+'</title></polygon>'+(id==='beacon'||id==='crest'?'<text class="fen-dot" text-anchor="middle" y="29">'+(id==='crest'?'HIGH RIDGE':'BEACON')+'</text>':'')+'</g>');
 }
 return points.join('');
}
function lightning(ids){
 if(!ids.length)return ''; const [x,y]=xy(ids[0]);
 const arcs=ids.slice(1).map(id=>{
  const b=xy(id),a=ids.map(xy).filter(z=>z[0]!==b[0]).sort((p,q)=>Math.abs(p[0]-b[0])-Math.abs(q[0]-b[0]))[0];
  return 'M'+a.join(' ')+'l'+((b[0]-a[0])*.31)+' '+((b[1]-a[1])*.31-8)+'L'+((a[0]+b[0])/2)+' '+((a[1]+b[1])/2+6)+'L'+b.join(' ');
 }).join('');
 return '<g class="fen-flash"><ellipse cx="'+x+'" cy="'+y+'" rx="110" ry="56" fill="url(#fenring)"/><path class="fen-bolt" d="M'+(x-37)+' '+(y-158)+'l14 44-6 26 17 18-7 20 19 50 '+arcs+'"/></g>';
}
function render(){
 const c=G.forecast(s);battle.dataset.phase=c.phase.toLowerCase().replaceAll(' ','-');battle.dataset.weather=c.weather.toLowerCase();
 $('turn').textContent='Turn '+s.turn;$('phase').textContent=c.phase;$('weather').textContent=c.weather;$('forecast').textContent=c.text;
 $('unit-health').textContent='Mara · '+s.hp+'/35 HP'+(s.poison?' · Poisoned':'');
 $('fen-status').textContent=msg;
 $('fen-grid').innerHTML=field();
 $('fen-terrain').innerHTML=Object.keys(G.nodes).map(id=>'<g transform="'+tpos(id)+'">'+(G.flood(s,id)?'<ellipse class="wave" rx="38" ry="13" fill="#587f9a76" stroke="#a9c5e6b5" stroke-width="1.2"/>':'')+(s.ice[id]?'<path d="M-28 2L-7-13 20-11 27 0 9 12-16 12Z" fill="#b0e1f3bb" stroke="#ecfbff"/>':'')+(s.fire[id]?'<path class="fen-embers" d="M-13 6q-4-15 3-27 0 9 5 8 6-13 5-21 12 12 8 26 5-3 6-12 9 11 2 25z"/>':'')+'</g>').join('');
 const all=[...s.foes.filter(u=>u.hp>0),{id:'mara',at:s.at,hp:s.hp,max:35}];
 $('fen-actors').innerHTML=all.sort((a,b)=>xy(a.at)[1]-xy(b.at)[1]).map(actor).join('');
 let art=s.light?'<ellipse transform="'+tpos(s.at)+'" cy="-22" rx="102" ry="66" fill="url(#fenlight)"/>':'';
 if(fx?.kind==='lightning')art+=lightning(fx.tiles);
 if(fx?.kind==='spit'){const [x,y]=xy(fx.at),[tx,ty]=xy(fx.to);art+='<path class="fen-spit fen-flash" d="M'+x+' '+(y-34)+'Q'+(x+tx)/2+' '+((y+ty)/2-65)+' '+tx+' '+(ty-28)+'" fill="none"/>';}
 if(['strike','charge'].includes(fx?.kind)){let [x,y]=xy(fx.to??fx.at);art+='<path class="fen-flash" d="M'+(x-22)+' '+(y-25)+'q18-26 43-27" fill="none" stroke="#ffe2a2" stroke-width="3"/>';}
 $('fen-fx').innerHTML=art;
 controls.innerHTML=[...Object.keys(labels),...(s.result?['restart']:[])].filter(k=>!s.result||k==='restart').map(k=>'<button type="button" data-k="'+k+'" '+(k==='end'||k==='restart'?'':'aria-pressed="'+(mode===k)+'"')+' '+(lock||(k==='move'&&s.moved)||(k!=='end'&&k!=='move'&&k!=='restart'&&s.acted)||s.charge[k]===0||(k==='beacon'&&s.at!=='beacon')?'disabled':'')+'>'+(labels[k]??'Restart mission')+(s.charge[k]!==undefined?' · '+s.charge[k]:'')+'</button>').join('');
}
function animate(event,actors,points,time=590,after){
 lock=true;actorFx=actors;fx=event;render();
 cam.play({points:points.filter(Boolean).map(n=>G.nodes[n]),path:[],duration:time});
 setTimeout(()=>{actorFx=[];fx=null;lock=false;after?.();render();},reduced.matches?0:time+50);
}
function tile(id){
 if(lock)return;
 const a=G.act(s,mode,id);if(!a){msg='Choose a highlighted tile.';render();return;}
 msg=a.text;
 if(a.kind==='move'){animate(null,[{id:'mara',path:a.path}],a.path,550);return;}
 const target=a.tiles?.flatMap(n=>s.foes.filter(e=>e.at===n).map(e=>({id:e.id,hit:true})))??[];
 animate(a,[{id:'mara',pose:'swing'},...target],[s.at,...a.tiles],a.kind==='lightning'?690:490);
}
$('fen-grid').addEventListener('click',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(id)tile(id)});
$('fen-grid').addEventListener('keydown',e=>{const id=e.target.closest('[data-tile]')?.dataset.tile;if(id&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tile(id)}});
controls.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.k;if(!k||lock)return;
 if(k==='restart'){dialog.showModal();return;}
 if(k==='end'){
  const previous=G.forecast(s).weather,events=G.end(s),attack=events.find(a=>a.kind==='charge'||a.kind==='spit');
  const weather=G.forecast(s).weather,change=weather!==previous?(weather==='Storm'?'Storm arrives. The low boardwalk is flooded. ':weather==='Fog'?'Rain eases into fog. The water is receding. ':''):'';
  msg=change+(s.result==='loss'?'Mara is down. Restart to try another route.':attack?(attack.kind==='spit'?'Mireling spits Venom.':'Thornback charges.'):'Patrols reposition.');mode='move';
  const moves=events.filter(e=>e.path).map(e=>({id:e.id,path:e.path}));
  if(attack)moves.push({id:'mara',hit:true});
  if(moves.length)animate(attack,moves,[s.at,...moves.flatMap(a=>a.path??[])],560);else render();
  return;
 }
 mode=k;msg=k==='move'?'Choose a mint tile.':k==='ember'&&G.forecast(s).weather==='Storm'?'The storm soaks the reeds. Ember will not catch.':k==='lightning'?'Choose an enemy or flooded tile. Check who else is standing in the water.':'Choose a gold tile.';render();
});
dialog.addEventListener('close',()=>{if(!['dusk','dawn'].includes(dialog.returnValue))return;s=G.start(dialog.returnValue);mode='move';cam.reset();msg='Reach the beacon on the far bank. Low crossing or high ridge?';render();});
render();dialog.showModal();
