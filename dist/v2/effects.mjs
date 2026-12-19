import {cell,point,glassfen} from './edition.mjs';
import {PI,shift,arc,sin,clamp} from '../shrine/forge.mjs';
import {ignition} from './terrain-motion.mjs';
import {paintBox,pearl,foil,gilt,ice,sea as aqua,scarlet,flame} from './effects-paint.mjs';
import {attack,ground,lift,pulse} from './effects-motion.mjs';
import {walkTravel} from './effects-steps.mjs';
import {sparks,hitFX,ward,grain} from './effects-trails.mjs';
import {bowShot,shot,slam,melee} from './effects-arms.mjs';
import {frost,storm,rally,ringBell,afterglow} from './effects-spells.mjs';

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
 function update(s,units,view,clip,reduce,sample){
  f.begin(view);
  u.energy.value.set(0,0,0);u.spell.value.set(0,1,0);u.hit.value=0;
  const e=clip?.event;
  if(!e||!cell(e.to)||reduce)return f.finish();
  const t=clamp(clip.progress),kind=attack(e),actor=units[e.actor],sea=u.sea.value;
  let tone=foil;
  if(bowShot(kind)){
   tone=shot(f,e,actor,t,sea,sample,ignition(s,e));
  }else if(kind==='slam'){
   slam(f,e,actor,t,sea,sample);tone=flame;
  }else if(['strike','bash','riposte','cleave'].includes(kind)){
   melee(f,e,actor,t,sea,kind,sample);tone=kind==='cleave'?flame:kind==='riposte'?aqua:foil;
  }else if(kind==='frost'||kind==='staff'){
   frost(f,e,actor,t,sea,kind==='staff');tone=ice;
   if(kind==='frost')afterglow(f,e,t,sea);
  }else if(kind==='storm'){
   storm(f,e,actor,t,sea);afterglow(f,e,t,sea);tone=ice;
  }else if(kind==='rally')rally(f,e,actor,t,sea);
  else if(kind==='ring')ringBell(f,e,glassfen?actor:units.knight,t,sea);
  else if(kind==='move')step(f,e,actor,t,sea);
  else if(kind==='guard'){
   const home=ground(e.from,sea);
   ward(f,e.actor,actor,home,t,true,aqua);
   f.illuminate(lift(home,.83),aqua,.51*sin(PI*t));
  }else if(kind==='repair'||kind==='break')crossing(f,e,t,sea);
  else if(kind==='interrupt')breakNote(f,e,t,sea);
  else if(kind==='win')triumph(f,s,t,sea);
  else if(kind==='burn'){
   tone=flame;
   for(const hit of e.hits)sparks(f,lift(ground(hit.at,sea),.143),t-.218,flame,13,.83,.622);
  }else if(kind==='tide')tone=ice;
  for(const h of e.hits)hitFX(f,e,h,t,units[h.id],sea,tone);
  f.finish();
 }
 return {update,ink:f.ink,light:f.light};
}
