// Extra weight for the figures on this page. The game's own performance is
// sampled first; cloth lag, breath and hit timing are laid over it and taken
// off again before the next sample, so nothing can build up.
import {Vector3,Quaternion,Euler} from '../../shrine/vendor/three.module.min.js';
import {clamp,sin,smooth} from '../../shrine/forge.mjs';

export const impact=.46;
const melee=new Set(['strike','parry','cleave','slam','bash','hammer','hook']);
// Quick wind-up, a held breath, a fast blow, then a beat of weight on
// contact. Contact itself stays on the same frame, so sound and damage agree.
export function timing(t){
 if(t<=0||t>=1)return clamp(t);
 // Fade the retiming at the joins. Both sides of the hit now have
 // unit velocity instead of dropping from 1.56 to .26 in one sample.
 const before=t<impact,span=before?impact:1-impact;
 const phase=(before?t:t-impact)/span;
 const weight=before?.48:-.54;
 const envelope=smooth(0,.18,phase)*(1-smooth(.82,1,phase));
 return t+span*weight*envelope*sin(2*Math.PI*phase)/(2*Math.PI);
}
export function weigh(clip){
 const e=clip?.event;
 if(!e)return clip;
 const caught=e.hits?.some(h=>h.reaction==='Parry');
 if(!caught&&e.kind!=='parry'&&!(melee.has(e.order||e.kind)&&melee.has(e.kind)))return clip;
 return {...clip,progress:timing(clip.progress)};
}
// A short push at the blow, as strong as the harm it does. Zero before
// contact and after it settles.
export function jolt(clip){
 const e=clip?.event;
 // A caught blade makes a small, sharp contact even at zero damage.
 const harm=Math.max(0,...(e?.hits||[]).map(h=>h.reaction==='Parry'?3:h.damage||0));
 if(!harm&&!['rebirth','shatter','hatch'].includes(e?.kind))return 0;
 const t=(clip.progress-impact)/.2;
 return t<0||t>1?0:sin(t*18.85)*(1-t)**2*Math.min(1,.35+harm/20);
}

const gust=(x,z,t)=>{const v=.5+.5*sin((x*.86+z*.5)*.9-t*1.25+.8*sin(z*.7+t*.21));return v*v*(3-2*v)};
function goal(x,z,t,c,forward,across,spin){
 const wind=gust(x,z,t);
 return [clamp(.075*forward+.05*wind*(.6+.4*sin(t*2.3+x)),-.09,.24),
  clamp(-.06*across-.035*spin+.045*wind*c,-.17,.17)];
}
export function secondary(units){
 const turn=new Quaternion(),euler=new Euler(),pivot=new Vector3();
 const saved=[],state=new WeakMap();
 let last=null,count=0;
 function keep(o){
  const pose=saved[count]??={position:new Vector3(),rotation:new Quaternion()};
  count++;pose.part=o;pose.position.copy(o.position);pose.rotation.copy(o.quaternion);
 }
 function swing(o,height,x,z){
  keep(o);
  turn.setFromEuler(euler.set(x,0,z));pivot.set(0,height,0);
  o.position.sub(pivot).applyQuaternion(turn).add(pivot);
  o.quaternion.premultiply(turn);
 }
 function restore(){
  while(count){
   const pose=saved[--count],o=pose.part;
   o.position.copy(pose.position);o.quaternion.copy(pose.rotation);pose.part=null;
  }
 }
 function tick(time,reduce,s,clip){
  if(reduce){last=null;return}
  const dt=last===null?0:time-last;
  const reset=last===null||dt<0||dt>.25;
  last=time;
  for(const a of s.units){
   const unit=units[a.id];
   if(!unit?.torso||!unit.neck||!unit.root.visible||a.hp<=0)continue;
   const r=unit.root,yaw=r.rotation.y;
   let m=state.get(unit);
   if(!m||reset){m={x:r.position.x,z:r.position.z,yaw,back:0,side:0,dback:0,dside:0};[m.back,m.side]=goal(m.x,m.z,time,Math.cos(yaw),0,0,0);state.set(unit,m)}
   // Two damped springs. Split long frames so slow devices stay stable.
   if(!reset&&dt>0){
    const n=Math.ceil(dt/.012),h=dt/n;
    const vx=(r.position.x-m.x)/dt,vz=(r.position.z-m.z)/dt;
    const spin=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw))/dt;
    const c=Math.cos(yaw),q=Math.sin(yaw),forward=vx*q+vz*c,across=vx*c-vz*q;
    // Sample the wind at every step, so 24 and 120 frames a second agree.
    for(let i=1;i<=n;i++){
     const g=goal(r.position.x,r.position.z,time-dt+i*h,c,forward,across,spin);
     m.dback+=((g[0]-m.back)*62-m.dback*7.4)*h;m.back+=m.dback*h;
     m.dside+=((g[1]-m.side)*54-m.dside*6.6)*h;m.side+=m.dside*h;
    }
    m.x=r.position.x;m.z=r.position.z;m.yaw=yaw;
   }
   if(unit.cape?.position)swing(unit.cape,.34,clamp(m.back,-.1,.26),clamp(m.side,-.2,.2));
   for(const [i,tail] of (unit.tails||[]).entries())
    swing(tail,.36,clamp(m.back*1.5+.03*sin(time*3.1+i*1.9),-.16,.4),clamp(m.side*1.6+.035*sin(time*2.4+i*2.3),-.3,.3));
   // Breath and a slow shift of the head, only while standing by.
   const e=clip?.event;
   const busy=e&&(e.actor===a.id||e.hits?.some(v=>v.id===a.id));
   const rest=busy?1-smooth(0,.14,clip.progress)+smooth(.82,1,clip.progress):1;
   if(!rest)continue;
   const beat=time*1.55+m.x*3.7;
   swing(unit.torso,0,.011*rest*sin(beat),.006*rest*sin(beat*.5+1));
   swing(unit.neck,0,-.013*rest*sin(beat-.5),.012*rest*sin(time*.43+m.z*2));
  }
 }
 return {restore,tick};
}
