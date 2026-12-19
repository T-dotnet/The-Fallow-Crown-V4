import {board,cell,point,glassfen,wet} from './edition.mjs';
import {PI,shift,arc,sin,clamp,side,front} from '../shrine/forge.mjs';
import {ignition} from './terrain-motion.mjs';
import {paintBox,pearl,foil,gilt,ice,jade,sea as aqua,scarlet,flame} from './effects-paint.mjs';
import {attack,ground,lift,pulse,schoolArt} from './effects-motion.mjs';
import {walkTravel} from './effects-steps.mjs';
import {sparks,hitFX,ward,grain} from './effects-trails.mjs';
import {bowShot,shot,slam,melee,toolImpact} from './effects-arms.mjs';
import {cast} from './effects-ember.mjs';
import {frost,storm,tempest,rally,renew,ringBell,afterglow} from './effects-spells.mjs';
import {calling} from './effects-callings.mjs';
import {spellBrush} from '../v3/command/spells.mjs';
import {weatherFX} from '../v3/command/weather-fx.mjs';
import {spiritArt,spiritHue} from '../v3/command/spirit-art.mjs';

function crossing(f,e,t,sea){
 const p=lift(ground(e.to,sea),.105);
 const repair=e.kind==='repair';
 const k=pulse(t,.079,.337,.58,.934);
 for(let i=0;i<5;i++){
  const q=shift(p,0,.163-i*.09,-.36+i*.18);
  const a=pulse(t,.107+i*.092,.183+i*.092,.299+i*.093,.459+i*.09);
  f.line(shift(q,-.428),shift(q,.428),.027,repair?foil:flame,a,a,.43);
  sparks(f,q,t-(.13+i*.096),repair?foil:ice,5,.44,.237);
 }
 f.illuminate(p,repair?gilt:aqua,.871*k);
}
function step(f,e,actor,t,sea){
 if(!actor||!e.path?.length)return;
 if(e.order==='jump'||e.order==='lunge'){
  const landing=e.order==='jump'?.745:.861;
  for(const [id,start] of [[e.from,.097],[e.to,landing]]){
   const p=lift(ground(id,sea),.04);
   const wet=point(id)[1]<=sea+.015;
   const v=clamp((t-start)/Math.min(.235,1-start));
   const tone=wet?aqua:foil;
   f.ring(p,.079+.446*v,.017,tone,.76*sin(v*PI),20);
   sparks(f,p,v*.27,tone,9,.58,.27);
  }
  return;
 }
 const u=walkTravel(e,t);
 // Plant the bright edge of a wake beneath the boot making contact. It
 // expands from the original point even as the actor strides onto dry land.
 if(actor.walk?.marks&&!e.forced){
  for(const mark of actor.walk.marks){
   const v=(u-mark.on)/.48;
   if(!mark.on||v<=0||v>=1||mark.y>sea+.015)continue;
   const p=[mark.x,sea+.023,mark.z],k=sin(PI*v);
   f.ring(p,.067+.338*v,.013,aqua,k*.76,18);
   for(let i=0;i<6;i++){
    const q=arc(p,i*2.39+mark.yaw,.06+v*.241,v*(1-v)*grain(i+mark.on)*.81);
    f.line(lift(q,.036),q,.011,pearl,k*.82,k*.45);
   }
  }
  return;
 }
 const idx=Math.min(Math.floor(u),e.path.length-2);
 const start=e.path[idx],end=e.path[idx+1];
 if(Math.min(point(start)[1],point(end)[1])>sea+.015&&!e.forced)return;
 const c=actor.root.position.toArray();
 if(c[1]>sea+.135&&!e.forced)return;
 const p=[c[0],Math.max(sea,c[1]-.062)+.031,c[2]];
 const v=(u*2)%1,k=sin(v*PI);
 f.ring(p,.118+.337*v,.014,aqua,k*.66,18);
 for(let i=0;i<8;i++){
  const r=grain(i),q=arc(p,i*2.39,.113+v*.268,v*(1-v)*r*(e.forced?1.64:.73));
  f.line(lift(q,.042),q,.011,pearl,k*.78,k*.48);
 }
}
function statuses(f,s,units,t,sea){
 for(const u of s.units){
  if(!u.hp||!(u.light||u.ward||u.poison))continue;
  const p=units[u.id]?.root.position.toArray()||ground(u.at,sea);
  const floor=[p[0],Math.max(p[1],sea)+.063,p[2]];
  if(u.ward){
   for(let i=0;i<6;i++)f.ring(floor,.381,.012,aqua,.79,7,side,front,t*.186+i*PI/3,.829);
  }
  if(u.light){
   const lamp=lift(floor,1.561+.035*sin(t*2.28));
   f.gleam(lamp,.108,foil,.914,t*.65);
   f.glow(lamp,.253,gilt,.51);
   f.illuminate(lamp,gilt,.41);
  }
  if(u.poison)for(let i=0;i<5;i++){
   const q=(i*.327+t*.451)%1;
   f.glow(arc(floor,i*2.4,.32,q*.69),.076,jade,sin(PI*q)*.8);
  }
 }
}
function breakNote(f,e,t,sea){
 const p=lift(ground(e.to,sea),e.actor==='knight'?1.98:1.55);
 const a=sin(t*PI);
 for(const sign of [-1,1]){
  const center=shift(p,sign*t*.32,-t*t*.173,0);
  f.ring(center,.221,.015,scarlet,a,12,f.x,f.y,(sign>0?-.5:.5)*PI+sign*t,PI*.91);
 }
 sparks(f,p,t,foil,9,.645,.89);
}
function triumph(f,s,t,sea){
 const a=pulse(t,.043,.272,.745,.99);
 for(const u of s.units){
  if(u.hp<=0||u.side!=='hero')continue;
  const p=lift(ground(u.at,sea),.096);
  f.medallion(p,.632,gilt,a,.76*t);
  for(let i=0;i<15;i++){
   const k=i*2.39+t*2.68,q=clamp((t-grain(i)*.27)*1.44),h=1.156+grain(i+2)*1.352;
   const tip=arc(p,k,.29+.682*q,q*h);
   f.gem(tip,lift(tip,.087),.039,gilt,foil,sin(PI*q),k*2);
  }
 }
}

// All effects are pure samples of the current event. Seeking and the fast
// forward control use the same normalized clock as the rigs and damage cues.
export function makeEffects(art){
 const f=paintBox(art),u=art.u;
 const v3=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const brush=v3?spellBrush(art,cell):null,climate=v3?weatherFX(art,board,wet):null;
 const visitors=v3?spiritArt(art,board):null;
 function finish(s,units,clip,reduce,time){
  climate?.(f,s,units,clip,reduce,time);
  visitors?.(f,s,units,clip,reduce,time);
  f.finish();
 }
 function update(s,units,view,clip,reduce,sample,time=0){
  f.begin(view);
  u.energy.value.set(0,0,0);u.spell.value.set(0,1,0);u.hit.value=0;
  const e=clip?.event;
  if(!e&&!reduce)statuses(f,s,units,time,u.sea.value);
  if(!e||!cell(e.to)||reduce)return finish(s,units,clip,reduce,time);
  const t=clamp(clip.progress),kind=attack(e),actor=units[e.actor],sea=u.sea.value;
  let tone=kind==='spiritStrike'?spiritHue(e.element)??foil:foil;
  if(schoolArt(e))tone=calling(f,s,e,actor,t,sea);
  else if(['cast','lamp','sunburst'].includes(kind)){
   tone=cast(f,e,actor,t,sea,kind,ignition(s,e));
  }else if(bowShot(kind)){
   tone=shot(f,e,actor,t,sea,sample,ignition(s,e));
  }else if(kind==='slam'){
   slam(f,e,actor,t,sea,sample);tone=flame;
  }else if(kind==='hammer'||kind==='hook'){
   melee(f,e,actor,t,sea,kind,sample);
   toolImpact(f,e,t,sea,kind);tone=kind==='hammer'?gilt:ice;
  }else if(['strike','bash','riposte','cleave','lunge','spear'].includes(kind)){
   melee(f,e,actor,t,sea,kind,sample);tone=kind==='cleave'?flame:kind==='riposte'?aqua:foil;
  }else if(kind==='frost'||kind==='staff'){
   frost(f,e,actor,t,sea,kind==='staff');tone=ice;
   if(kind==='frost')afterglow(f,e,t,sea);
  }else if(kind==='storm'){
   storm(f,e,actor,t,sea);afterglow(f,e,t,sea);tone=ice;
  }else if(kind==='tempest'){
   tempest(f,e,actor,t,sea);tone=ice;
  }else if(['lantern','sanctuary','tonic','balm','salt','recovery'].includes(kind)){
   renew(f,e,actor,t,sea,kind);
  }else if(kind==='rally'||kind==='dressing')rally(f,e,actor,t,sea);
  else if(kind==='ring')ringBell(f,e,glassfen?actor:units.knight,t,sea);
  else if(kind==='move'||kind==='jump')step(f,e,actor,t,sea);
  else if(kind==='guard'){
   const home=ground(e.from,sea);
   ward(f,e.actor,actor,home,t,true,aqua);
   f.illuminate(lift(home,.83),aqua,.51*sin(PI*t));
  }else if(kind==='repair'||kind==='break')crossing(f,e,t,sea);
  else if(kind==='interrupt'&&!(v3&&(e.order==='freeze'||e.order==='doused')))breakNote(f,e,t,sea);
  else if(kind==='win')triumph(f,s,t,sea);
  else if(kind==='burn'||kind==='venom'){
   tone=kind==='venom'?jade:flame;
   for(const hit of e.hits)sparks(f,lift(ground(hit.at,sea),.143),t-.218,tone,13,.83,.622);
  }else if(kind==='tide')tone=ice;
  for(const h of e.hits)hitFX(f,e,h,t,units[h.id],sea,tone);
  brush?.(f,s,e,actor,kind,t,sea);
  finish(s,units,clip,reduce,time);
 }
 return {update,ink:f.ink,light:f.light};
}
