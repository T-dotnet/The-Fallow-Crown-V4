// World-space brushwork shared with V1. Keep it independent of either
// edition’s map, loaded orders and active battle.
import * as T from '../shrine/vendor/three.module.min.js';
import {shift,arc,lerp,smooth,clamp} from '../shrine/forge.mjs';
import {paper} from './effects-paint.mjs';

export const impact=.46;
export const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
export const lift=(a,v)=>shift(a,0,v);
export const place=(node,offset,fallback)=>node?node.localToWorld(new T.Vector3(...offset)).toArray():fallback;

// A point on a ballistic trajectory. With a fixed time of flight, the
// acceleration is constant. Both ends are exact even on the choir steps.
export function flight(a,b,u,h){
 return lift(lerp(a,b,u),4*h*u*(1-u));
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
