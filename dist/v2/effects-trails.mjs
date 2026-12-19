import {TAU,add,sub,mul,arc,clamp,smooth,unit,shift,up} from '../shrine/forge.mjs';
import {foil,gilt,ice} from './effects-paint.mjs';
import {pulse,lift,impact,ground,place,shieldDepth} from './effects-motion.mjs';

import {grain,sparks,ribbon,flight} from './effects-strokes.mjs';
export {grain,sparks,ribbon,flight};
import {stancePoint} from './effects-steps.mjs';

export function lineOfFire(e,hit,sea){
 if(hit?.anchor)return hit.anchor;
 const p=hit?stancePoint(hit.at,ground(hit.at,sea)):ground(e.to,sea);
 if(hit?.dodged){
  const origin=ground(e.from,sea),d=unit(sub(p,origin));
  return shift(p,-.31*d[2],.93,.31*d[0]);
 }
 return lift(p,hit?.id==='knight'?1.11 : hit ? .84 : .065);
}
export function falling(f,e,h,t,sea){
 const u=clamp((t-impact)/(1-impact)),a=pulse(u,.055,.34,.72,.993);
 if(a<=.001)return;
 const p=lift(ground(h.at,sea),.046);
 const knight=h.id==='knight',n=knight?18:9;
 const spread=knight?1.06:.71;
 // Fragments drift up from the body. The second impact follows the knees
 // giving way, so it remains centred on the stone and never tracks a head.
 for(let i=0;i<n;i++){
  const turn=i*2.4+u*(1.09+grain(i)),y=u*(1.38+grain(i+1)*1.23);
  const c=arc(p,turn,(.21+grain(i-1)*.52)*spread*(1-u*.41),.09+y);
  const r=(.034+grain(i+2)*.05)*spread;
  f.gem(shift(c,-.013,-r,0),shift(c,.027,r,0),r*.48,gilt,foil,a*(1-u*.19),turn*2.14);
  if(i%3===0)f.gleam(c,.119,foil,a*.93,turn);
 }
 const dust=pulse(u,.52,.71,.72,1);
 if(dust>0){
  f.ring(p,spread*(.12+.92*smooth(.52,1,u)),.022,foil,dust*.59);
  sparks(f,p,u-.536,foil,19,.78,.46);
 }
}
export function ward(f,id,unit,body,t,guard,tone){
 const held=id==='knight'?unit?.shield:unit?.guard;
 const face=id==='knight'?.29:id==='mara'?shieldDepth:.16;
 const frontOfShield=place(held,[0,0,face],body);
 const p=held?frontOfShield:lift(body,.86);
 const a=guard?pulse(t,.06,.36,.72,.96):pulse(t,.33,.458,.53,.74);
 if(a<=0)return;
 const r=(id==='knight'?.67:.366)*(.73+.34*smooth(.14,.46,t)+.26*smooth(.47,.67,t));
 const x=held?unitAxis(held,frontOfShield,.24,0,face):f.x;
 const y=held?unitAxis(held,frontOfShield,0,.24,face):f.y;
 f.medallion(p,r,tone,a,.36*t,x,y);
 f.glow(p,r*.91,tone,a*.22);
 if(!guard)f.gleam(p,r*.62,foil,a,-.17);
}
function unitAxis(held,p,x,y,z){return unit(sub(place(held,[x,y,z]),p))}

export function hitFX(f,e,h,t,unit,sea,tone){
 if(h.heal||e.kind==='rally')return;
 const u=t-impact,p=lineOfFire(e,h,sea),home=ground(h.at,sea);
 if(h.dodged){
  const a=pulse(t,.23,.396,.5,.75);
  for(let i=0;i<3;i++){
   const k=i*.31+.17;
   ribbon(f,v=>arc(home,TAU*(.56*v+t+k),.43+.094*v,k+v*.45),ice,.7*a,.025,9);
  }
  return;
 }
 if(h.dead)falling(f,e,h,t,sea);
 if(h.guarded||h.sealed)ward(f,h.id,unit,home,t,false,h.sealed?foil:ice);
 if(!h.damage&&!h.guarded&&!h.sealed)return;
 const a=pulse(t,.415,.46,.49,.665);
 const hue=h.guarded||h.sealed?foil:tone;
 const dir=unitAxisToSource(e,p);
 const c=h.id==='mara'&&h.guarded&&!h.dead&&unit?.guard?
  place(unit.guard,[0,0,shieldDepth]):add(p,mul(dir,h.id==='knight'?.3:.186));
 // Knocking sparks off the near face keeps wounds legible against opaque
 // armour without exposing light through the far side of the combatant.
 const q=add(c,mul(f.eye,.18));
 f.gleam(q,h.dead?.58:h.guarded?.4:.32,hue,a,-.39);
 f.glow(c,.85,hue,.21*a,.44);
 sparks(f,c,u,hue,h.dead?24:13,h.dead?1.24:.84);
}
function unitAxisToSource(e,p){
 return e.actor?unit(sub(ground(e.from,0),p)):up;
}
