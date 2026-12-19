import {PI,TAU,add,sub,mul,lerp,shift,arc,sin,cos,smooth,clamp,side,up,front} from '../shrine/forge.mjs';
import {pearl,paper,foil,gilt,ice,lapis,flame,sea as azure} from './effects-paint.mjs';
import {pulse,lift,impact,ground,place} from './effects-motion.mjs';
import {grain,ribbon,flight,sparks} from './effects-trails.mjs';

const bronze=[.38,.128,.021],enamel=[.018,.085,.179],amber=[1,.43,.042];

// A dark enamel bed keeps the gilded facets readable against bright sky.
// Each ray has two differently cut faces and a polished outer edge.
function nimbus(f,center,r,alpha,channel,turn){
 if(alpha<.005)return;
 const x=f.x,y=up,tone=channel?ice:amber;
 const xy=(k,d)=>add(center,add(mul(x,r*d*cos(k)),mul(y,r*d*sin(k))));
 const n=48;
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n;
  f.ink.quad(xy(a,.686),xy(a,.922),xy(b,.922),xy(b,.686),enamel,.866*alpha);
  f.ink.quad(xy(a,.918),xy(a,.971),xy(b,.971),xy(b,.918),j%3?gilt:bronze,alpha);
 }
 f.ring(center,r*.704,.008,foil,.92*alpha,n,x,y);
 f.ring(center,r*.929,.005,foil,alpha,n,x,y);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  const stem=xy(a,.737),head=xy(a,i%2?1.073:i%4?1.177:1.324);
  const a1=xy(a-.087,.922),a2=xy(a+.087,.922);
  f.ink.facet(stem,a1,head,bronze,gilt,paper,.99*alpha);
  f.ink.facet(stem,a2,head,enamel,bronze,gilt,alpha);
  f.line(stem,head,.006,foil,.37*alpha,alpha);
  const at=xy(a+PI/16,.804);
  f.gem(lift(at,-.025),lift(at,.032),.019,i%2?gilt:lapis,i%2?foil:tone,alpha,a);
  if(i%4===0)f.gleam(head,.088,foil,alpha*.83,turn);
 }
 for(let i=0;i<4;i++){
  const a=turn+i*PI*.5;
  f.ring(center,r*.568,.0058,tone,.92*alpha,10,x,y,a,PI*.395);
  f.gleam(xy(a,.568),.048,pearl,.81*alpha,a);
 }
}

// A calligraphic stroke follows the caster's rig into the exact recess of
// the stone or the centre of the brazier. Its last sample is the impact.
function kindle(f,palm,altar,t,channel){
 const warm=pulse(t,.012,.161,.296,.495);
 const v=smooth(.207,impact,t),tail=smooth(.425,.636,t);
 const bright=pulse(t,.068,.207,.455,.629);
 const path=u=>add(flight(palm,altar,u,channel?.35:.44),mul(f.x,sin(PI*u)*.175));
 const lead=path(v);
 f.glow(palm,.248,ice,warm*.3);
 f.gleam(palm,.163,pearl,warm,.74+t*1.93);
 for(let i=0;i<4&&warm>.01;i++){
  const a=i*PI/2+t*3.9;
  ribbon(f,u=>arc(palm,a+2.6*u,.315*(1-u),.528*(u-1)),i%2?gilt:ice,warm*.81,.012,8);
 }
 if(v>tail){
  ribbon(f,path,channel?ice:gilt,bright,.033,18,tail,v);
  for(const sign of [-1,1]){
   const at=u=>arc(path(u),sign*1.91+u*5.2,.087*sin(PI*u));
   ribbon(f,at,sign<0?foil:azure,bright*.88,.013,16,tail,v);
  }
  f.gleam(lead,.201,foil,bright,PI*v);
 }
 return {lead,energy:warm*.58+bright*v*.33};
}

function spires(f,origin,t,channel,strength){
 if(strength<.004)return;
 const height=channel?2.54:1.83;
 const broad=channel?.643:.373;
 const head=smooth(.351,.769,t),tail=smooth(.706,1,t);
 for(let i=0;i<3;i++){
  const angle=i*TAU/3+(t-.45)*2.12;
  const line=u=>{
   const radius=broad*(.93-.682*u+.346*sin(PI*u));
   return arc(origin,angle+8.94*u,radius,height*u);
  };
  ribbon(f,line,i===0?foil:i===1?ice:channel?azure:amber,strength*.84,i===0?.018:.029,32,tail,head);
  for(let j=0;j<6;j++){
   const k=(j+.37)/6;
   if(k<=tail||k>=head)continue;
   const glow=smooth(tail,tail+.072,k)*smooth(head,head-.063,k)*strength;
   const a=line(k),b=line(k+.037);
   f.gem(a,b,.027,i===1?lapis:bronze,i===1?ice:foil,glow,angle+k*7);
  }
  f.gleam(line(head),.099,pearl,strength*.74,angle);
 }
}

function blessing(f,e,origin,t,sea){
 for(const [i,h] of e.hits.entries()){
  if(h.id===e.actor)continue;
  const start=.454+i*.025,v=clamp((t-start)/.353),a=pulse(t,start,start+.107,.81,.974);
  if(a<.003)continue;
  const recipient=lift(ground(h.at,sea),.94);
  const path=u=>flight(lift(origin,.19),recipient,u,.96);
  ribbon(f,path,ice,a*.91,.022,25,Math.max(0,v-.67),v);
  f.gleam(path(v),.166,foil,a,t*4);
  f.medallion(recipient,.336,foil,smooth(.74,1,v)*a,-.25*t,f.x,up);
 }
}

function blaze(f,bowl,t,alpha){
 if(alpha<.005)return;
 const rise=smooth(.397,.572,t);
 for(let i=0;i<7;i++){
  const theta=i*2.39+1.7*t;
  const h=(.455+.368*grain(i)+.096*sin(19*t+i))*rise;
  const foot=arc(bowl,theta,.107,-.048);
  const tip=arc(bowl,theta+1.3,.055+.067*grain(i+12),h);
  f.gem(foot,tip,.023+.031*grain(i),i%2?amber:flame,i%2?gilt:foil,.71*alpha,theta);
  f.line(foot,tip,.029,gilt,alpha*.588,alpha*.04,.96);
 }
 const core=lift(bowl,.21);
 f.glow(core,.257,amber,alpha*.27,.504);
 f.gleam(core,.312,foil,alpha*.88,.272);
}

export function fenRite(f,e,actor,t,sea){
 const channel=e.target==='channel',home=ground(e.to,sea);
 const altar=channel?lift(home,.033):shift(home,.36,1.188,.35);
 const palm=place(actor?.arms?.[1]?.hand,[.014,.048,.077],lift(home,1.09));
 const {lead,energy}=kindle(f,palm,altar,t,channel);
 const trace=pulse(t,.018,.247,.568,.966);
 const flare=pulse(t,.411,impact,.493,.712);
 const mantle=pulse(t,.362,.53,.754,.999);
 const halo=pulse(t,.39,.563,.807,.973);
 const tone=channel?ice:gilt;
 const floor=lift(home,.055);
 f.medallion(floor,.453+.19*trace,foil,trace*.824,.17*t,side,front,8);
 for(let i=0;i<3;i++){
  const u=clamp((t-.302-i*.092)/.407),a=sin(PI*u);
  f.ring(lift(altar,channel?.024:i*.039),.133+u*(channel?1.533:.677),.012,i===1?foil:azure,.75*a);
 }
 const crest=channel?lift(home,1.319):lift(altar,.431);
 const behind=sub(crest,mul(f.eye,channel?.366:.182));
 nimbus(f,behind,(channel?.584:.425)*(.61+.39*smooth(.375,.592,t)),halo,channel,t*.727);
 spires(f,altar,t,channel,mantle);
 if(channel)blessing(f,e,altar,t,sea);
 else blaze(f,altar,t,pulse(t,.39,.55,.845,.998));
 f.gleam(altar,.389,pearl,flare,.461);
 f.glow(altar,.671,tone,flare*.19);
 sparks(f,altar,t-impact,channel?pearl:foil,23,channel?1.18:.851,.391);
 const focus=lift(lead,smooth(impact,.755,t)*(channel?.674:.181));
 const tint=lerp(ice,channel?azure:foil,smooth(.33,.51,t));
 f.illuminate(focus,tint,energy+flare*.814+mantle*.72,.044*flare);
}
