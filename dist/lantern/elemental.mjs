// Enemy magic for the workshops and the three Crown encounters. Two streams
// serve the whole district, even when both banks of the vault go under.
import {PI,sin,smooth,clamp,arc,shift,sub,add,mul,unit,up,cross,lerp} from '../shrine/forge.mjs';
import {paintBox,ice,lapis,sea,gilt,foil,stone,pearl} from '../v2/effects-paint.mjs';
import {impact,lift,place,flight,pulse,grain,sparks} from '../v2/effects-strokes.mjs';
import {stroke,sun} from './phoenix-fire-brush.mjs';
import {strikes,chips,bolt} from './elemental-strikes.mjs';
import {unit as fighter} from './roster.mjs';

const hues={earth:gilt,ice:sea,storm:ice},crystal=[.83,.414,1];
const rime={base:[.029,.29,.443],wash:sea,fillet:pearl};
const storm={base:[.28,.18,.484],wash:lapis,fillet:ice};

// Small cuts of light indicate the actual affected cells, including misses.
// Keep the outside corners open to leave space for facing and target markers.
function mark(f,p,colour,k,r){
 const a=shift(p,-r),b=shift(p,0,.009,r),c=shift(p,r),d=shift(p,0,.009,-r);
 for(const [x,y] of [[a,b],[c,d]]){
  f.line(x,y,.032,stone,k*.64,k*.38,.12,f.ink);
  f.line(x,y,.017,colour,k*.97,k*.82);
 }
 for(const [x,y] of [[b,c],[d,a]])f.line(x,y,.015,colour,k*.79,k*.38);
}

function water(f,p,t,i,wide){
 const a=pulse(t,.26,.448,.579,.829);
 const v=smooth(.268,.813,t),z=(v-.5)*.898;
 const h=a*(.14+.126*grain(i+7));
 const l=shift(p,-.462,.014,z),r=shift(p,.462,.014,z);
 const q=lift(lerp(l,r,.371+.241*grain(i)),h);
 f.ink.facet(l,r,q,lapis,sea,pearl,a*.63);
 f.line(l,q,.024,sea,.14*a,.926*a);
 f.line(q,r,.016,pearl,.91*a,.08*a);
 f.glow(q,.396,ice,.222*a,.184);
 if(!wide||!f.compact&&i%3===0)chips(f,q,t,i,true,wide?1:3);
}

function weather({f,t,e,tiles,goal,burst}){
 const thaw=e.kind==='thaw',fall=e.name==='Rockfall'||!!e.shot,flash=e.name==='Lightning';
 for(const [i,p] of tiles.entries()){
  const a=pulse(t,.103,.341,.46,.567),seed=grain(i);
  if(fall){
   // Luminous seams disclose the dark heart of each tumbling geode.
   const v=smooth(.123+seed*.108,.44+.045*grain(i+4),t);
   const q=shift(p,(seed-.51)*(1-v),.053+(2.31+seed)*(1-v*v));
   const d=arc(q,i*3+v*4,.132,.214);
   f.gem(q,d,.146+seed*.077,stone,gilt,a,i+v*4);
   f.line(d,lift(d,.63*v),.055,gilt,a*.62,0,.91);
   chips(f,p,t,i,false,f.compact?2:5);
  }else if(thaw){
   const v=smooth(.394,.821,t);
   for(let j=0;j<3;j++){
    const k=i*3+j,r=grain(k),q=arc(p,k*2.4,.129+v*.18,.069+.327*sin(PI*v)-v*v*.238);
    f.gem(q,arc(q,k*2.4,.218,.072+r*.17),.114,lapis,pearl,pulse(t,.165,.434,.547,.749),k+t*3);
   }
   f.ring(p,.099+v*.37,.019,pearl,burst,14);
   chips(f,p,t,i,true,5);
  }else if(flash){
   const top=shift(p,.319*(seed-.5),1.38+seed*1.947);
   const v=smooth(.194,.446,t);
   bolt(f,top,lerp(top,p,v),t,i,a*v,.024,8);
   f.glow(p,.408,ice,.47*burst,.228);
   sparks(f,p,t-.444,foil,f.compact?3:6,.621,.288);
  }else water(f,p,t,i,true);
 }
 return goal;
}

// The same key seals each decree. The dam transforms the blow into broken
// masonry, a curling wave or forked lightning along the marked channels.
function crown({f,t,e,src,goal,base,tiles,colour,cast,wind,burst,travel,right}){
 const decree=e.kind==='decree',wet=e.element==='ice',spark=e.element==='storm';
 const sign=e.actor==='left'?1:-1;
 const at=u=>add(flight(src,goal,u,decree?.96:.59),mul(right,decree?0:sign*.819*sin(PI*u)));
 const p=at(travel);
 if(decree){
  f.medallion(src,.384*wind,foil,wind*.848,t*.84,f.x,f.y);
  f.medallion(base,.422+.242*smooth(.345,.67,t),colour,.924*burst,-t*.441);
 }else{
  // A sickle of gold precedes a support's advancing blow.
  stroke(f,u=>lift(add(p,mul(right,(u-.5)*1.49)),sign*(u-.5)*.226+.237*sin(PI*u)),.069,cast,sun);
 }
 stroke(f,u=>at(travel*u),decree?.093:.069,cast*travel,wet?rime:spark?storm:sun,21);
 f.gleam(p,.222+.29*burst,foil,cast,-t);
 for(const [i,q] of tiles.entries()){
  if(wet)water(f,q,t,i,false);
  else if(spark){
   // Keep the central fork legible across the wide spillway. A shorter
   // spark touches each alternating stone between the main bolts.
   const main=Math.floor(q[0]+q[2])%2===0;
   if(main){
    const a=shift(q,.199*sign,.767+grain(i)*.686);
    bolt(f,a,q,t,i,.778*burst,.018,f.compact?4:6);
   }else f.gleam(lift(q,.192),.224,foil,.865*burst,.41);
   if(main&&!f.compact)chips(f,q,t,i,false,2);
  }else{
   const k=pulse(t,.365,.473,.548,.834);
   for(const j of [-1,1]){
    const b=shift(q,j*.18);
    f.gem(b,shift(b,j*.104,(.228+grain(i+j)*.426)*k),.133*k,stone,gilt,k,i);
   }
   chips(f,q,t,i);
  }
 }
 return p;
}

function spell(s,e,own){
 if(!e)return;
 if(e.actor==='field')return e.kind==='surge'||e.kind==='thaw'?weather:null;
 const u=fighter(s,e.actor);
 if(u?.side!=='enemy')return;
 if(e.kind==='decree'||e.kind==='sweep')return own?.[u.technique]||crown;
 if(e.kind==='attack'||e.kind==='hook'||e.kind==='snare')return (own||strikes)[u.technique];
}

export function makeElemental(art,board,units,own=null,lord=null){
 const u=art.u,pins={};
 let f,active=false;
 const ground=q=>{
  const [x,y,z]=board.point(q);
  return [x,Math.max(y,u.sea.value)+.059,z];
 };
 function tip(e){
  if(lord)return units[e.actor]?.contact?.()||lord.anchor(e.actor);
  if(units[e.actor]?.contact)return units[e.actor].contact();
  // The three animated Crown targets belong to one rig outside units.
  const key=e.actor,center=key==='boss';
  if(!pins[key]){
   const root=art.solids?.getObjectByName('Oran Dask · '+board.id);
   pins[key]=center?root?.getObjectByName('Master key'):
    root?.getObjectByName(key+' support')?.getObjectByName('Hot strike seal');
  }
  return place(pins[key],center?[.067,-.55,.078]:[0,0,.037],lift(ground(e.from),center?1.611:1.16));
 }
 function update(s,e,progress,time,reduce,view){
  const show=board.id!=='firebird'&&!(board.heroic&&!board.dungeon&&['decree','sweep'].includes(e?.kind))&&spell(s,e,own);
  if(!show||progress<=0||progress>=1||!e.tiles?.length){
   if(active){f.begin(view);f.finish();active=false}
   return;
  }
  if(!f){
   f=paintBox(art);
   f.ink.mesh.name='Lantern · cut enamel';
   f.light.mesh.name='Lantern · elemental light';
  }
  active=true;
  f.begin(view);
  f.compact=(u.detailTier?.value??art.paint?.uniforms?.detailTier?.value??1)<=.05;
  const t=clamp(progress),wind=pulse(t,.039,.241,.324,.552),cast=pulse(t,.208,.343,.48,.673);
  const travel=smooth(.236,impact,t),burst=pulse(t,.39,impact,.499,.738);
  const field=show===weather,tiles=e.tiles.map(ground);
  const hazard=field&&e.name===board.dungeon?.hazard?.name&&art.hall?.hazard;
  const colour=hazard?.colour||(e.name==='Prism'?crystal:hues[e.element]||ice);
  const weight=reduce?.55:pulse(t,.078,.286,.541,.793)*.68+burst*.27;
  const radius=reduce?.361:.257+.151*smooth(.133,.487,t);
  if(weight>.01)for(const p of tiles)mark(f,p,colour,weight,radius);
  if(reduce)return f.finish();
  const focus=field?e.hits?.[0]?.at||e.tiles[Math.floor(e.tiles.length/2)]:e.to;
  const base=ground(focus),goal=lift(base,e.hits?.some(h=>h.at===focus)?.684:.184);
  const src=field?goal:tip(e);
  const axis=cross(up,sub(goal,src)),right=Math.hypot(...axis)>.003?unit(axis):f.x;
  if(!field){
   f.glow(src,.23+.143*wind,colour,.486*wind);
   f.gleam(src,.237,foil,.875*wind,t*.981);
  }
  const paint=hazard?.paint||show;
  const lamp=paint({f,t,e,src,base,goal,tiles,wind,travel,cast,burst,right,colour,units,ground});
  if(!field){
   f.glow(goal,.412,colour,.478*burst);
   sparks(f,base,t-.439,colour,f.compact?5:10,.822,.296);
  }
  // The ordinary effects pass clears the light first. Preserve any direct
  // hit cue and never claim a light on a hero, a summon or an idle frame.
  const energy=field?.542*burst:.341*wind+.468*cast+.586*burst;
  if(energy>.001)f.illuminate(lamp,colour,energy,u.hit.value);
  f.finish();
 }
 function dispose(){
  if(!f)return;
  for(const {mesh} of [f.ink,f.light]){
   mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
  f=null;active=false;
 }
 return {update,dispose};
}
