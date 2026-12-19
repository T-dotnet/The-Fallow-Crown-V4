import {PI,TAU,sin,cos,arc,add,mul,sub,shift,mix,lerp,clamp,smooth} from '../../shrine/forge.mjs';
import {pearl,ice,flame,scarlet,foil} from '../../v2/effects-paint.mjs';
import {grain,pulse,flight,ribbon} from '../../v2/effects-strokes.mjs';

const lavender=[.697,.546,1],indigo=[.293,.111,.993];
const fields={
 fire:{dark:scarlet,light:flame,core:foil},
 ice:{dark:[.013,.337,.929],light:ice,core:pearl},
 storm:{dark:indigo,light:lavender,core:pearl}
};
export const spiritHue=element=>fields[element]?.light;
const crown=(f,p,r,a)=>add(p,add(mul(f.x,r*cos(a)),mul(f.y,r*sin(a))));

// The little lights below the familiar count only its own remaining
// attacks. They stay attached to the figure, away from the party HUD.
export function aura(f,spirit,foot,p,size,life,time,still,small){
 const {dark,light,core}=fields[spirit.element];
 const glow=.56+.18*sin(time*2.761);
 f.glow(foot,.331*size,light,.265,.147*size);
 f.glow(p,.544*size,dark,glow*.459);
 const height=spirit.element==='ice'?.337:.264;
 const base=add(p,mul(f.y,-size*height));
 if(spirit.friendly){
  // A tiny three-point crown follows the camera. Its outline stays
  // legible without animation or the party colour.
  const mint=[.12,1,.62],h=add(p,mul(f.y,size*(spirit.element==='ice'?.46:.39)));
  const pt=(x,y)=>add(h,add(mul(f.x,x*size),mul(f.y,y*size)));
  const rim=[[-.125,.05],[-.103,-.063],[.103,-.063],[.125,.05],[.059,-.012],[0,.099],[-.059,-.012],[-.125,.05]];
  f.glow(h,.21*size,mint,.48);
  for(let i=1;i<rim.length;i++)f.line(pt(...rim[i-1]),pt(...rim[i]),.019*size,mint,.98);
  f.line(pt(-.085,-.084),pt(.085,-.084),.015*size,foil,.95);
 }
 for(let i=0;i<life;i++){
  const k=i-(life-1)*.5;
  const q=add(base,mul(f.x,k*.103*size));
  const r=(small?.041:.033)*size;
  f.ink.facet(crown(f,q,r,PI),crown(f,q,r*1.52,PI/2),crown(f,q,r,0),light,core,light,.96);
  f.ink.facet(crown(f,q,r,PI),crown(f,q,r*1.52,-PI/2),crown(f,q,r,0),dark,light,dark,.93);
  f.glow(q,r*2.13,light,.77);
 }
 if(still)return;
 // Each animal sheds a different trace. Sparks rise, ice falls, a tiny
 // violet current curls around the ram's horns.
 for(let i=0;i<(small?2:4);i++){
  const u=(time*.642+i*.267)%1,a=sin(PI*u);
  const angle=i*2.39+time*.335;
  const radius=size*(.246+.127*grain(i));
  if(spirit.element==='storm'){
   const A=arc(p,angle,radius,.137*size);
   const B=arc(A,angle-.636,.079*size,.088*size);
   const C=arc(B,angle+1.79,.084*size,-.045*size);
   const v=a*a*a*.811;
   f.line(A,B,.008*size,light,.02,v);
   f.line(B,C,.007*size,core,v,.17*v);
  }else{
   const cold=spirit.element==='ice';
   const q=arc(p,angle,radius,(cold?-1:1)*(.659*u-.295)*size);
   if(cold)f.gleam(q,.061*size,light,.72*a,angle-.41*u);
   else{
    f.line(shift(q,0,-.061*size),q,.012*size,light,0,a);
    f.glow(q,.066*size,core,.64*a);
   }
  }
 }
}

// Converging strands grow from the tile on arrival. On the last strike
// the same colours lift from the vanishing figure into three points.
export function apparition(f,element,foot,p,t,leaving,small){
 const {light,core}=fields[element];
 const u=leaving?smooth(.52,.988,t):smooth(.047,.734,t);
 if(!u||u===1)return;
 const a=sin(PI*u);
 const orb=leaving?shift(p,0,.262*u):lerp(foot,p,smooth(.05,.46,u));
 for(let i=0;i<3;i++){
  const theta=i*TAU/3+.89*t;
  const mark=x=>arc(lerp(foot,orb,x),theta+x*2.49,.253*(1-x)+.275*x*u,.019);
  ribbon(f,mark,light,a*.79,.024,small?5:9,Math.max(0,u-.674),u,core);
  f.gleam(mark(u),.122*a,core,.841*a,theta);
 }
 f.glow(orb,.455,light,.389*a);
 f.illuminate(orb,light,.458*a);
}

// First contact is the same normalized frame as the hit, ward and
// recoil rig. A same-square attack still travels on a visible arc.
export function bolt(f,element,origin,to,t,small){
 const {dark,light,core}=fields[element];
 const wind=pulse(t,.024,.153,.211,.339),a=pulse(t,.164,.227,.433,.533);
 if(wind){
  f.gleam(origin,.232*wind,core,.89*wind,t*3);
  f.glow(origin,.257,light,.67*wind);
 }
 if(!a)return;
 const u=clamp((t-.203)/.257),length=Math.hypot(...sub(to,origin));
 const height=clamp(.19+.11*length,.267,.75);
 const path=v=>flight(origin,to,v,height);
 const head=path(u);
 if(element==='storm'){
  const n=small?8:13;
  let p=origin;
  for(let i=1;i<=n;i++){
   const k=i/n,s=grain(i*13),r=(.047+.137*s)*sin(k*PI);
   const q=i===n?head:arc(path(u*k),TAU*grain(i+34),r,.019);
   f.line(p,q,.064,light,a*.417,a*.291,.961);
   f.line(p,q,.014,core,a,a*.881);
   if(i%4===0)f.line(q,arc(q,s*TAU,.16,.091),.012,light,.847*a,.06);
   p=q;
  }
 }else{
  const cold=element==='ice';
  const base=Math.max(0,u-.519);
  for(const s of [-1,1]){
   const at=v=>arc(path(v),s*PI/2+v*7,.098*sin((u-v)*5.6));
   ribbon(f,at,s<0?light:dark,a*.824,.031,small?5:9,base,u,core);
  }
  if(cold){
   const tail=path(Math.max(0,u-.183));
   if(u>0)f.gem(tail,head,.092,dark,core,a,.361);
   f.line(tail,head,.024,light,.33*a,.93*a);
  }else{
   f.glow(head,.291,light,.823*a);
   f.glow(head,.135,core,a);
   for(let i=0;i<5;i++){
    const q=arc(head,TAU*i/5,.181,.052);
    f.line(q,head,.013,light,.05,.97*a);
   }
  }
 }
 f.gleam(head,mix(.109,.201,u),core,.94*a,.355+u);
 f.illuminate(head,light,.617*a);
}
