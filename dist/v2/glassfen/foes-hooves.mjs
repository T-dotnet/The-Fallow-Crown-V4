// The shoulders of a Thornback move over four independent contact points.
// Keep each upper leg and shank at the length built into the shared rig.
import {clamp,smooth,sin,cos,PI,mix} from '../../shrine/forge.mjs';
import {pulse,rebound,force} from '../foes-beats.mjs';
import {span} from '../../shrine/thorn.mjs';

function plant(a,leg,lift,advance,amount){
 const {thigh,shank,foot,front,side}=leg,dir=front?1:-1;
 const {x,y,z}=a.rig.position;
 const dx=.25*side-thigh.position.x-x,h=y-.074-lift;
 const reach=dir*.241+advance-thigh.position.z-z;
 const length=Math.hypot(h,dx),d=Math.hypot(length,reach);
 const fold=dir*Math.acos(clamp(d/(2*span)));
 const drape=Math.atan2(dx,h),upper=Math.atan2(-reach,length)+fold;
 thigh.rotation.z=mix(thigh.rotation.z,drape,amount);
 thigh.rotation.x=mix(thigh.rotation.x,upper,amount);
 shank.rotation.x=mix(shank.rotation.x,-2*fold,amount);
 foot.rotation.x=mix(foot.rotation.x,-upper+2*fold-.67*lift,amount);
 foot.rotation.z=mix(foot.rotation.z,-drape,amount);
}

export function hooves(a,{action,order,progress:t,quiet,time}){
 // The original roll projects the entire silhouette onto the floor,
 // including racks, horns, saddles and each district's crest.
 if(action==='death'&&t>=.191)return;
 const {body,neck,rig,jaw,tail}=a;
 const phase=(time+3.09)%11.8;
 const sniff=quiet*pulse(phase,7.85,8.48,9.34,10.36);
 const glance=quiet*(.183*pulse(phase,.38,1.06,2.13,3.98)-.164*pulse(phase,5.08,5.54,6.18,7.19));
 neck.rotation.y-=glance;
 neck.rotation.x+=.202*sniff;
 jaw.rotation.x+=sniff*(.062+.049*sin(time*12.3));
 tail.rotation.y+=.29*sniff;
 if(action==='move'){
  // The diagonal pair of supporting feet is sampled by poseThorn.
  const gait=pulse(t,0,.112,.87,1),cycle=PI*3*(order.travel??t*(order.steps||1));
  const bank=order.footing?.bank||0;
  neck.rotation.x-=gait*.063*sin(cycle*2-.46);
  neck.rotation.y+=gait*(.245*bank-.046*cos(cycle));
  body.rotation.z-=gait*.108*bank;
  jaw.rotation.x+=gait*(.086+.052*sin(cycle*2));
  tail.rotation.y-=gait*.314*bank;
  return;
 }
 let rear=0,brace=0;
 if(action==='attack'){
  const crouch=pulse(t,.002,.125,.152,.326);
  rear=pulse(t,.079,.236,.263,.452);
  const stamp=pulse(t,.376,.46,.487,.642);
  const recoil=rebound(t,.463,31,7.6);
  brace=pulse(t,.16,.428,.631,.912);
  // Load the haunches, throw the shoulders up, then land across the
  // front pair. The head follows through after the breastplate stops.
  const drive=pulse(t,.21,.46,.46,.74);
  rig.position.y+=.043*rear-.032*crouch+.019*stamp-.009*recoil;
  rig.position.z-=.015*stamp+.034*recoil;
  // On a descending stair the muzzle cannot follow the shockwave
  // below its own tread. Limit the downhill pitch, keeping the uphill lift.
  body.rotation.x+=.104*crouch-.332*rear+.061*stamp+.021*recoil
   -.285*clamp(-(order.height||0),0,.7)*drive;
  body.rotation.y+=.053*rear-.022*stamp;
  neck.rotation.x+=-.117*rear+.173*stamp+.056*recoil;
  neck.rotation.y*=1-.84*stamp;
  neck.rotation.z+=.104*rear-.061*recoil;
  jaw.rotation.x+=.117*rear-.116*stamp+.067*recoil;
  tail.rotation.z+=.246*rear-.161*stamp;
 }else if(action==='stun'){
  const k=order.kind==='interrupt'?smooth(0,.397,t):1;
  neck.rotation.x+=.349*k;jaw.rotation.x+=.171*k;
  tail.rotation.x-=.274*k;
 }else if(action==='hurt'){
  const pain=force(order)*pulse(t,0,.171,.226,.787);
  const side=sin(order.hitAngle||0),front=cos(order.hitAngle||0);
  rig.position.x-=.059*pain*side;
  rig.position.z+=.105*pain*(1-front);
  body.rotation.z+=.195*pain*side;
  neck.rotation.y-=.29*pain*side;
  jaw.rotation.x+=.082*pain;
 }
 const amount=action==='death'?1-smooth(0,.092,t):1;
 if(!amount)return;
 for(const leg of a.legs){
  const lead=leg.side<0;
  const paw=leg.front?(lead?.112:.145)*rear:0;
  const scratch=lead&&leg.front?.046*sniff*pulse(phase,8.14,8.47,8.53,8.91):0;
  const back=leg.front&&brace?sin(PI*smooth(.584,.924,t)):0;
  const lift=paw+scratch+.046*back;
  plant(a,leg,lift,leg.front?.128*brace-.048*rear+.42*scratch:0,amount);
 }
}
