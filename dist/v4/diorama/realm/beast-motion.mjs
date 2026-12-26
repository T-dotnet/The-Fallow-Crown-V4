// A boar carries its weight over the forefeet. A hound stretches out
// behind its shoulders. The patrol's straps, face and bells stay on the
// original joints, and the horn keeps the game's authored contact pose.
import {clamp,cos,sin,smooth,mix,PI} from '../../../shrine/forge.mjs';
import {span} from '../../../shrine/thorn.mjs';
import {enemyFamily} from '../../../shrine/portraits.mjs';
import {trot} from './footfalls.mjs';

const boar={width:.229,reach:.307,step:.071,rise:.029,pitch:.058,nose:.043,cadence:1.69,lift:.107};
const hound={width:.184,reach:.324,step:.091,rise:.037,pitch:.092,nose:.074,cadence:1.46,lift:.137};
const ram={width:.202,reach:.291,step:.058,rise:.043,pitch:-.082,nose:.026,cadence:1.63,lift:.124};
const heavy={width:.248,reach:.32,step:.065,rise:.018,pitch:.046,nose:.032,cadence:1.88,lift:.084};
const builds={hound,wolf:hound,ram,stag:ram,ibex:ram,ox:heavy,bear:heavy};
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));

// Solve the real two links. At maximum extension the shoulder blade
// travels along the rib cage instead of pulling a planted heel forward.
function plant(leg,rig,x,y,z,toe,bias,weight){
 const {thigh,shank,foot,front,side}=leg,dir=front?1:-1;
 const dx=x-rig.x-thigh.position.x,h=rig.y-y;
 const radius=2*span-.005,along=z-rig.z;
 const limit=Math.sqrt(Math.max(0,radius*radius-h*h-dx*dx));
 // As the haunch clears a high step, let it drop along the back of
 // the pelvis. Sliding beyond the rump would detach the leg entirely.
 const socket=clamp(dir*.232+bias,along-limit,along+limit);
 const reach=along-dir*clamp(dir*socket,.142,.303);
 const vertical=Math.min(h,Math.sqrt(Math.max(0,radius*radius-dx*dx-reach*reach)));
 const drop=Math.hypot(vertical,dx),drape=Math.atan2(dx,vertical);
 const bend=dir*Math.acos(clamp(Math.hypot(drop,reach)/(2*span)));
 const upper=Math.atan2(-reach,drop)+bend;
 thigh.position.y=mix(thigh.position.y,vertical-h,weight);
 thigh.position.z=mix(thigh.position.z,along-reach,weight);
 thigh.rotation.set(mix(thigh.rotation.x,upper,weight),0,mix(thigh.rotation.z,drape,weight));
 shank.rotation.x=mix(shank.rotation.x,-2*bend,weight);
 foot.rotation.set(mix(foot.rotation.x,-upper+2*bend+toe,weight),
  mix(foot.rotation.y,side*(front?.095:.135),weight),mix(foot.rotation.z,-drape,weight));
}

// The original sample resets every joint and still owns wounds, defeat
// and the actual attack. Add a distinct hold, transfer and recovery.
function carry(a,build,time,reduce,order){
 const {rig,body,neck,tail}=a;
 const {action='idle',progress=1,dead=false}=order;
 if(dead||action==='death'&&(reduce||progress>=.12))return;
 const t=clamp(progress),weight=action==='death'?1-smooth(0,.12,t):1;
 const still=reduce||action==='stun'||order.daze;
 const attack=!still&&action==='attack',moving=!still&&action==='move';
 const hurt=action==='hurt'?1-smooth(0,.13,t)+smooth(.54,.96,t):1;
 const contact=attack?pulse(t,.255,.42,.53,.82):0;
 const ready=weight*hurt*(1-contact);
 const low=build===hound,high=build===ram;
 const wind=attack?pulse(t,.01,.14,.18,.31):0;
 const rear=attack?pulse(t,.10,.236,.263,.446):0;
 const follow=attack?pulse(t,.53,.635,.68,.93):0;
 const brace=attack?pulse(t,.20,.433,.642,.885):0;
 const clock=still?0:time*(low?2.38:high?1.96:1.68);
 const rest=still?0:ready*(moving||attack?1-pulse(t,0,.103,.89,1):1);
 const steps=Math.max(1,order.steps||(order.footing?.points?.length??2)-1);
 const walk=moving?trot(order.travel??t*steps,steps,build.cadence,order.footing,a.root):null;
 const strength=walk?pulse(t,0,.11,.89,1):0;
 const beat=(walk?.phase||0)*PI;
 const slope=clamp((walk?.slope||0)*.54,-.31,.31)*strength;
 const lower=low?.058:high?.026:.043;
 const shift=.016*rest*sin(clock*.53)+.018*strength*cos(beat);
 rig.position.x+=shift;
 rig.position.y+=ready*build.rise*(1-strength)-.017*wind-.014*follow;
 rig.position.z+=ready*(low?.023:.009)-.029*wind;
 if(walk){
  const bank=order.footing?.bank||0;
  rig.position.y+=strength*(lower*sin(beat)**2-.029);
  body.rotation.z-=strength*.108*bank;
  neck.rotation.y+=strength*(.245*bank-.046*cos(beat));
  a.jaw.rotation.x+=strength*(.086+.052*sin(beat*2));
  tail.rotation.y+=strength*(.3*sin(beat)-.314*bank);
 }
 body.rotation.x+=ready*build.pitch+slope+.034*strength*sin(beat*2-.51)+.055*wind-.041*follow;
 body.rotation.z+=-.52*shift+.032*strength*sin(beat);
 body.rotation.y+=ready*.041+.047*strength*cos(beat-.35);
 neck.position.z+=ready*build.nose;
 neck.rotation.x+=ready*(high?-.052:low?-.048:.035)-.51*slope+.097*wind-.096*rear+.092*follow
   -.036*strength*sin(beat*2-.92);
 neck.rotation.y+=-.13*ready+.064*rest*sin(clock*.72);
 neck.rotation.z+=.057*ready-.048*strength*sin(beat-.42);
 tail.rotation.x+=.12*ready*(low?-1:1)+.12*strength*sin(beat+.51);
 tail.rotation.y+=.17*rest*sin(clock*1.24)-.14*strength*cos(beat-.87);

 for(const leg of a.legs){
  const {front,side}=leg,dir=front?1:-1;
  const x=side*(build.width+(front?.012:-.012));
  const z=dir*build.reach-side*build.step;
  let lift=0,toe=0,forward=z,width=x,height=0;
  if(walk){
   const foot=walk.foot(side,front,x,z,dir*.267,build.lift);
   width=foot.x;forward=foot.z;lift=foot.lift;toe=foot.toe;
   height=clamp(foot.y,-.033,.112);
  }else if(front&&attack){
   const lead=side<0;
   const land=lead?.423:.46,off=lead?.107:.074;
   const rise=pulse(t,off,.244,.269,land);
   const recover=pulse(t,lead?.672:.598,lead?.772:.705,lead?.778:.715,lead?.905:.85);
   lift=(lead?.154:.188)*rise+.051*recover;
   toe=.18*rise+.085*recover;
   const ground=pulse(t,.20,land,lead?.672:.598,lead?.905:.85);
   forward+=(lead?.094:.167)*ground-.05*rise;
  }
  // The high shoulder carries the leading pair over a rising step.
  const bias=.022*strength*dir*side*cos(beat)-.058*brace*(front?0:1);
  plant(leg,rig.position,width,.074+height+lift,forward,toe,bias,weight);
 }
 return true;
}

export function fitBeast(actor,name){
 const sample=actor.tick,build=builds[enemyFamily(name)]||boar;
 actor.tick=(time=0,reduce=false,order={})=>{
  // Start a stride on the breathing pose. Sampling the old trot here
  // would run two different clocks on the same shoulders and head.
  if(order?.action==='move'&&!reduce&&!order.dead&&!order.daze)
   actor.animate(time,null,1,{life:order.life});
  else sample(time,reduce,order);
  if(carry(actor,build,time,reduce,order||{}))actor.placeLegs?.(true);
 };
}
