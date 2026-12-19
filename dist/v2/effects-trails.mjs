import {TAU,add,sub,mul,sin,arc,clamp,smooth,unit,shift,lerp,up,side} from '../shrine/forge.mjs';
import {paper,foil,gilt,ice} from './effects-paint.mjs';
import {pulse,lift,impact,ground,place,shieldDepth} from './effects-motion.mjs';

import {stancePoint} from './effects-steps.mjs';

// A point on a ballistic trajectory. With a fixed time of flight, the
// acceleration is constant. Both ends are exact even on the choir steps.
export function flight(a,b,u,h){
 return lift(lerp(a,b,u),4*h*u*(1-u));
}
export function lineOfFire(e,hit,sea){
 if(hit?.anchor)return hit.anchor;
 const p=hit?stancePoint(hit.at,ground(hit.at,sea)):ground(e.to,sea);
 if(hit?.dodged){
  const origin=ground(e.from,sea),d=unit(sub(p,origin));
  return shift(p,-.31*d[2],.93,.31*d[0]);
 }
 return lift(p,hit?.id==='knight'?1.11 : hit ? .84 : .065);
}
// A repeatable distribution of lengths and phases, independent of draw rate.
export const grain=i=>{
 const a=Math.sin(i*53.1177+4.5537)*7941.2641;
 return a-Math.floor(a);
};
export function sparks(f,p,t,tone,count=18,force=1,life=.35){
 if(t<=0||t>=life)return;
 const x=t/life;
 for(let i=0;i<count;i++){
  const a=i*2.39996,seed=grain(i),v=clamp(x*(1+seed*.5));
  const size=grain(i+34),r=(.17+.81*seed)*force;
  const h=(.46+size*1.14)*force;
  const at=u=>arc(p,a,u*r,u*(h-u*1.39*force));
  const here=at(v),fade=1-smooth(.2,1,v);
  f.line(at(Math.max(0,v-.124)),here,.006+.009*size,i%3?tone:paper,.015,.97*fade);
  if(i%4===0)f.gleam(here,.068*force,tone,fade*.9,a);
 }
}

// A long calligrapher's stroke: a pool at the nib, a bright hairline in
// the centre, then a soft coloured under-stroke. 'at' is sampled in world space.
export function ribbon(f,at,col,a,r=.04,n=12,start=0,end=1,core=paper){
 if(a<.003||end<=start)return;
 let last=at(start);
 for(let i=1;i<=n;i++){
  const u=i/n,v=(i-1)/n,next=at(start+(end-start)*u);
  f.line(last,next,r*2.68,col,.32*a*v,.32*a*u,.99);
  f.line(last,next,r*(.53+.47*u),col,.91*a*v,.91*a*u,.6);
  f.line(last,next,r*.29,core,.83*a*v,.83*a*u);
  last=next;
 }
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
