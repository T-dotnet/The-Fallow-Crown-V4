import {aim,point,glassfen,campaign,varda,lantern} from './edition.mjs';
import {PI,clamp,sin,cos,smooth,mix,lerp} from '../shrine/forge.mjs';

import {footprints} from '../shrine/footwork.mjs';
import {cadence,passage} from '../shrine/cadence.mjs';
import {train,running,wheel} from './effects-runner.mjs';

const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const face=(a,b,t)=>a+turn(a,b)*t;
const clocks=new WeakMap();
// The two later campaigns also host V1 saves. Keep those performances intact.
const company=!(varda||lantern)||new URLSearchParams(globalThis.location?.search).get('v')!=='1';
// K6 shares its southeast corner with the ceremonial lamp. Plant the
// company just northwest of centre and turn toward the eastern water.
// This keeps their weapons clear without changing the square used by rules.
const atLamp=id=>glassfen&&!campaign&&id==='K6';
export const stanceYaw=(id,facing)=>atLamp(id)?PI/2:facing;
// Come round to the heading that the clip's `turn` asks of this figure.
export function turned(yaw,e,id,at,t,reduce){
 const facing=e?.turn?.[id];
 if(facing===undefined||reduce)return yaw;
 const to=stanceYaw(at,facing);
 return yaw+Math.atan2(Math.sin(to-yaw),Math.cos(to-yaw))*smooth(.6,1,t);
}
export const stancePoint=(id,p)=>atLamp(id)?[p[0]-.22,p[1],p[2]-.21]:p;

// The event queue, the boot solver and the water all read the same clock.
// A climb takes an extra tread. A turn costs time before the change of
// heading. The short ramp at each end is in seconds, independent of length.
function clock(e){
 let c=clocks.get(e);
 if(c)return c;
 const path=e.path,n=path.length-1,marks=[0],headings=[];
 const runner=!e.forced&&(['mara','ivo','sela','guard','healer','smith','scout'].includes(e.actor)||
  company&&(e.actor==='torch'||e.actor==='marshal'));
 const pace=runner?.36:({thorn:.268,mire:.453,knight:.49})[e.actor]||.43;
 const ramp=e.forced?.06:runner?.18:e.actor==='thorn'?.075:.11;
 for(let i=0;i<n;i++){
  const a=path[i],b=path[i+1];
  headings.push(aim(a,b));
  const climb=Math.abs(point(a)[1]-point(b)[1])>.29;
  const corner=i+2<=n&&headings[i]!==aim(b,path[i+2]);
  const turnIn=atLamp(b)&&headings[i]!==PI/2;
  const step=e.forced?.271:pace+(climb?.124:0)+(corner?.041:0)+(turnIn?.126:0);
  marks.push(marks[i]+step);
 }
 c={n,ramp,marks,headings,seconds:marks[n]+ramp};
 // Cadence provides the shared contact times. The company stage also
 // accounts for the weight transfer at the start, on stairs and at rest.
 if(runner&&n&&!atLamp(path[n])){
  c.points=path.map(point);
  c.plan=cadence(c.points);
  if(company&&!['jump','lunge'].includes(e.order))c.seconds=train(c.plan,c.points,c.seconds);
 }
 clocks.set(e,c);
 return c;
}
export const moveSeconds=e=>e.order==='jump'?1.26:clock(e).seconds;
// A lunge resolves displacement and damage in two events. Finish the
// landing at the end of the first, then continue the same wound-up pose.
export const landing=.341;
export function walkTravel(e,t){
 if(e.order==='jump')return clamp((t-.119)/.64);
 if(e.order==='lunge')return smooth(.049,landing,t*landing);
 const {n,ramp,marks,seconds,plan,points}=clock(e);
 if(t<=0||!n)return 0;
 if(t>=1)return n;
 if(plan)return passage(plan,t,points,0).travel;
 const at=seconds*t;
 const elapsed=at<ramp?.5*at*at/ramp:
  at>seconds-ramp?marks[n]-.5*(seconds-at)**2/ramp:at-.5*ramp;
 let i=0;
 while(i+1<n&&elapsed>=marks[i+1])i++;
 return i+(elapsed-marks[i])/(marks[i+1]-marks[i]);
}

export function support(s,id,sea){
 const p=stancePoint(id,point(id));
 return p&&s.ice[id]?[p[0],Math.max(p[1],sea+.05),p[2]]:p;
}

export function walkPose(s,e,t,sea,facing,reduce=false,unit=null){
 const {n,headings,plan}=clock(e);
 const points=e.path.map(id=>support(s,id,sea));
 const arrival=atLamp(e.to)?PI/2:undefined;
 facing=stanceYaw(e.from,facing);
 if(reduce||!n){
  const done=n&&t>=.5;
  return {p:points[done?n:0],yaw:done?arrival??headings[n-1]:facing,travel:done?n:0};
 }
 if(e.order==='jump'||e.order==='lunge'){
  const travel=walkTravel(e,t),a=points[0],b=points[n],p=lerp(a,b,travel);
  const height=e.order==='jump'?.74+.26*Math.abs(b[1]-a[1]):.218;
  p[1]+=4*travel*(1-travel)*height;
  const yaw=face(facing,headings[0],smooth(0,.194,t));
  const look=e.aim?aim(e.to,e.aim):arrival??yaw;
  return {p,yaw:face(yaw,look,smooth(.48,1,t)),travel};
 }
 if(plan){
  // Use the actual raised ice support for ankle height, but never retime
  // an already scheduled clip or the wake underneath its landing marks.
  const sample=passage(plan,t,points,facing);
  if(company)return running(sample);
  const {pos:p,yaw,travel,footing}=sample;
  return {p,yaw,travel,footing};
 }
 const travel=walkTravel(e,t),i=Math.min(n-1,Math.floor(travel)),u=travel-i;
 const a=points[i],b=points[i+1],p=lerp(a,b,u);
 const from=headings[i-1]??facing,to=headings[i],next=headings[i+1]??to;
 const pivot=i?.18:.18+.23*smooth(.513,2.38,Math.abs(turn(from,to)));
 let yaw=face(from,to,(i?.47:0)+(i?.53:1)*smooth(0,pivot,u));
 yaw=face(yaw,next,.47*smooth(.79,1,u));
 if(e.forced){
  // When a plank gives way there is no support for a planted boot.
  p[1]+=.173*sin(PI*u);
  return {p,yaw,travel};
 }
 // Stairs project into the low square. The pelvis crests the lip halfway
 // through the edge and the planted boot stays in world space at the turn.
 const dy=b[1]-a[1];
 if(Math.abs(dy)>.29)p[1]=mix(a[1],b[1],dy>0?smooth(0,.58,u):smooth(.42,1,u));
 const final=i===n-1&&arrival!==undefined;
 if(final)yaw=face(yaw,arrival,smooth(.545,.888,u));
 let look=final?face(to,arrival,smooth(.196,.741,u)):face(to,next,smooth(.507,.969,u));
 if(company)({yaw,look}=wheel(p,points,headings,facing,travel,arrival));
 const bank=clamp(turn(yaw,look),-1,1)*smooth(0,.162,travel);
 const footing={points,facing,bank,arrival};
 if(final&&unit&&to!==arrival&&u>.42){
  // When entering from a side stair the outer foot supports the turn.
  // Transfer the hips over its heel before the other boot comes around.
  const x=cos(yaw),z=-sin(yaw);
  for(const m of footprints(unit,footing)){
   if(m.at<i+.35||travel<m.on-.075||travel>m.off+.075)continue;
   const width=m.sign*((m.x-p[0])*x+(m.z-p[2])*z);
   const shift=Math.max(0,.061-width)*m.sign*smooth(m.on-.075,m.on,travel)*(1-smooth(m.off,m.off+.075,travel));
   p[0]-=x*shift;p[2]-=z*shift;
  }
 }
 return {p,yaw,travel,footing};
}
