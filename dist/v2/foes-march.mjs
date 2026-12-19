import * as T from '../shrine/vendor/three.module.min.js';
import {footprints,sampleBoot} from '../shrine/footwork.mjs';
import {cos,sin} from '../shrine/forge.mjs';

// The Choir's boots have a wider turnout than the fen patrol. Move the
// shared heel marks out to the greaves before sampling in world space.
export function march(actor,pose,k){
 const route=pose.footing;
 if(!(route?.points?.length>1)||pose.travel==null)return;
 const {root}=actor,scale=actor.rig.scale.x;
 const marks=footprints(actor,route);
 const n=route.points.length-1,stance=actor.shield?.315:.289;
 for(const m of marks){
  const {sign}=m,ends=m.at===0||m.at===n;
  const angle=m.yaw-sign*(ends?.182:.096);
  const width=scale*(ends?stance:.219)*sign;
  const reach=ends?.131*scale*sign:0;
  const dx=width-(ends?.134:.11)*sign,dz=reach+(ends?.09:0)*sign;
  m.x+=dx*cos(angle)+dz*sin(angle);m.z+=dz*cos(angle)-dx*sin(angle);
  m.yaw+=sign*(ends?.108:.038);
  if(m.pivot)Object.assign(m.pivot,{lateral:width,reach});
 }
 const sample={footing:route,travel:pose.travel,pos:root.position.toArray(),yaw:root.rotation.y};
 k.feet=actor.limbs.map(({side})=>sampleBoot(marks,side,sample,scale));
 const [left,right]=k.feet;
 const bearing=route.bank||0;
 k.hip.x+=.057*(left.pass-right.pass);
 k.hip.y-=.023*(1-left.pass-right.pass)*k.gait;
 k.hip.z+=.036*k.gait;
 // The visor leads the turn before the shoulders follow.
 k.face.multiply(new T.Quaternion().setFromAxisAngle(
  new T.Vector3(0,1,0),bearing*.35*k.gait));
}
