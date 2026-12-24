// Perform in chest space before the campaign solver fixes the wrists,
// weapon point, boot contacts and folds. No additive changes after IK.
import {blend} from '../performance.mjs';
import * as T from '../../shrine/vendor/three.module.min.js';
import {clamp,sin,cos,smooth,mix,PI} from '../../shrine/forge.mjs';
import {pulse,rebound,loft,force} from '../foes-beats.mjs';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const Q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const arch=(t,a,b)=>sin(PI*smooth(a,b,t));

function pike(p,t,distance,height,blocked){
 // Drive off a stationary back foot. The staff already has the extra
 // reach for a distant square, so there is no root slide past the tile.
 const reach=clamp(distance-1);
 const coil=pulse(t,0,.194,.217,.405),plant=pulse(t,.162,.409,.604,.908);
 const press=pulse(t,.293,.451,.498,.747),catching=pulse(t,.479,.586,.624,.953);
 const ring=rebound(t,.46,36,9)*(blocked?1:.53);
 const rise=arch(t,.149,.42),withdraw=arch(t,.578,.943);
 p.back=0;p.drive=(1.19+.81*reach)*plant;
 p.leadLift=(.089+.028*reach)*rise+.068*withdraw;
 p.leadPitch=-.146*rise+.117*withdraw;
 p.y-=.036*coil+.029*press+.039*catching+.019*ring;
 p.x-=.022*coil-.052*plant+.026*catching;
 const climb=reach*smooth(.32,.76,height)*press;
 p.z+=.025*coil-.048*reach*press-.018*ring+.086*climb;
 p.hand.y+=.056*climb;
 p.hipYaw=.152*coil-.119*plant+.053*catching;
 p.turn-=p.hipYaw+.124*catching;
 p.lean+=.079*coil-.061*ring+.067*catching;
 p.pitch-=.128*coil+.064*press-.076*ring;
 p.look+=.051*coil+.094*catching;
 p.tilt+=.035*coil-.052*press-.029*ring;
 // The icon covers the shoulder as the point draws back. Arrest a
 // blocked thrust at the shield before the blade springs away.
 p.left.y+=.072*coil+.081*catching;
 p.left.z+=.031*coil+.054*catching;
 p.shield.multiply(Q(-.112*catching,.132*coil,.088*ring));
 if(!blocked){
  const reachOut=-.155+(.235+.28*reach)*smooth(.177,.443,t);
  p.hand.z=mix(p.hand.z,reachOut,pulse(t,.121,.231,.358,.446));
 }
 p.hand.z-=.078*catching;
 p.hand.x+=.037*coil+.039*catching;
 p.grip+=.18*(1-reach)*catching;
 p.sword.multiply(Q(-.128*catching+.047*ring,.154*catching,0));
 p.flex+=.082*coil+.088*press-.04*ring;
}

function draw(a,p,t,order){
 const target=loft(order.kind,order.distance,order.height);
 const raise=pulse(t,.016,.222,.367,.745);
 const steady=pulse(t,.151,.308,.354,.548),anchor=pulse(t,.152,.305,.345,.431);
 const tuck=pulse(t,.046,.175,.202,.347);
 const kick=rebound(t,.345,43,11),follow=pulse(t,.347,.425,.481,.793);
 // Sight first, then settle on the rear heel and let the drawing elbow
 // continue backwards as the fingers open. The eyes stay on the mark.
 p.y-=.035*tuck+.014*steady+.022*follow;
 p.z-=.026*steady+.021*follow;
 p.x-=.021*tuck-.026*steady;
 p.turn-=.137*steady-.085*follow;
 p.look+=.153*steady-.094*follow;
 p.tilt+=.022*tuck+.034*follow-.028*kick;
 p.lean+=raise*(.48*Math.atan2(order.height,Math.max(1,order.distance))-.041);
 p.pitch+=(-target*.43-.025-p.lean-p.pitch)*pulse(t,.025,.208,.482,.808);
 p.flex+=.082*follow+.034*kick;
 p.left.z-=.049*follow;p.left.y+=.021*follow;
 if(!steady)return;
 const local=Q(p.lean,p.turn,p.tilt).invert();
 const nock=V(.067,.426,.155);
 const bow=local.clone().multiply(Q(-target,.012,-.053-.044*kick));
 const slot=V(-.027,.058,.032).applyQuaternion(bow);
 const direction=V(.016,sin(target),cos(target)).normalize().applyQuaternion(local);
 // Intersect the intended line from cheek through shelf with the reach
 // of the bow arm. A slight bend protects the elbow at full draw.
 const arm=a.arms[1],span=-arm.elbow.position.y-arm.hand.position.y-.029;
 const start=nock.clone().sub(slot),delta=start.clone().sub(arm.shoulder.position);
 const along=delta.dot(direction);
 const d=Math.sqrt(Math.max(0,along*along+span*span-delta.lengthSq()))-along;
 p.hand.lerp(start.addScaledVector(direction,d),steady);
 p.sword.slerp(bow,steady);
 p.left.lerp(nock,anchor);
}

function recoil(p,t,order){
 const k=force(order),front=cos(order.hitAngle||0),side=sin(order.hitAngle||0);
 const hit=pulse(t,0,.18,.223,.605),give=pulse(t,.114,.334,.39,.844);
 const jolt=rebound(t,.014,23,7);
 // Transfer the shared frontal recoil into the plane of the incoming
 // blow. Knees absorb the shock before the hands recover their grip.
 const load=(1-front*k)*hit;
 p.z+=.092*load;p.x+=.037*hit-.077*side*hit*k;
 p.lean+=.342*load+.036*give;
 p.tilt+=.243*side*hit*k-.075*hit;
 p.pitch+=.198*load-.059*jolt;
 p.roll+=.161*side*hit*k;
 p.turn+=.135*side*give*k;
 p.look-=.192*side*hit*k;
 p.hand.y-=.071*give*k;
 p.left.y-=.04*give;
 p.flex+=.091*give;
}

export function patrol(a,p,event,t,options){
 const {action,order,progress,quiet,time,daze}=options;
 const warden=a.id==='mire';
 // A blocked blow is met from the standing pose and returns to it. The
 // parry itself has no wind-up, so ease the arms across as heroes do.
 if(action==='guard'||action==='dodge'){
  const rest=1-smooth(0,order.kind==='arrow'?.088:.187,t)+smooth(.721,.997,t);
  if(rest)blend(a,p,null,rest);
 }
 if(quiet){
  const phase=time+(warden?1.61:6.14),u=phase%11.8;
  const scan=t=>-.269*pulse(t,.38,1.06,2.13,3.98)+.211*pulse(t,5.08,5.54,6.18,7.19);
  const breath=sin(phase*1.73+.16*sin(phase));
  const glance=scan(u),turn=scan(u-.21);
  p.look+=quiet*(glance-.29*turn);
  p.pitch+=quiet*(.13*glance-.025*breath);
  p.turn+=quiet*.32*turn;p.lean+=quiet*.016*breath;
  p.tilt+=quiet*.018*sin(phase*.75);
  p.x+=quiet*.019*sin(phase*1.07);
  p.hand.y+=quiet*.009*sin(phase*1.73-.47);
 }
 if(action==='attack'){
  if(warden)pike(p,t,options.distance,options.height,order.blocked);
  else draw(a,p,t,{kind:order.kind,height:options.height,distance:options.distance});
 }else if(action==='move'){
  const step=p.weight||0,trail=options.footing?.bank||0;
  p.pitch-=.034*step;p.look+=.074*trail;
  p.hand.x+=step*(warden?.044:.061);
  if(warden){
   p.left.y+=.049*step;
   p.sword.multiply(Q(.115*step,.067*trail,-.038*step));
  }
 }else if(action==='hurt'||action==='death'){
  recoil(p,progress,order);
  // As the knees give, keep the wrist up long enough for the horn
  // recurves and their ivory inlays to roll flat before the arm lands.
  if(!warden&&action==='death')p.hand.y+=.153*pulse(progress,.177,.362,.471,.628);
 }
 if(daze){
  p.y-=.072*daze;p.lean+=.192*daze;
  p.pitch+=.327*daze;p.roll-=.122*daze;
  p.left.y-=.069*daze;
 }
}
