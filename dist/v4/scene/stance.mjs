import {smooth} from '../../shrine/forge.mjs';

// Resting hand targets in chest space. Grips for attacks, guards and the bow
// are still solved from the live rig by the shared movement system.
// The company and the human patrols share this fit. Beasts have their own rig.
const company=new Set(['mara','archer','mage','guard','healer','smith','scout']);
const rests={
 mara:{rx:.249,ry:-.019,lx:-.273,ly:.091},
 archer:{rx:.318,ry:.127,lx:-.154,ly:.047},
 mage:{rx:.316,ry:.196,lx:-.31,ly:.128}
};

// Mara is the measure. The others were carved broader and under heavy
// hats, so length alone barely changed them. Torso and limb are widths
// against the old sculpt; head shrinks the face, crown gathers the rest.
const builds={
 guard:{torso:.83,limb:.8,head:.9,crown:.55,shield:.83},
 smith:{torso:.8,limb:.76,head:.9,crown:.55},
 marshal:{torso:.83,limb:.8,head:.9,crown:.6,shield:.85},
 healer:{torso:.88,limb:.86,head:.91,crown:.6},
 scout:{torso:.87,limb:.82,head:.89,crown:.55},
 torch:{torso:.88,limb:.86,head:.9,crown:.55},
 mire:{torso:.9,limb:.83,head:.85,crown:.65,shield:.88},
 extra:{torso:.84,limb:.85,head:.87,crown:.65}
};
function buildOf(actor){
 if(actor.fen)return actor.ranger?builds.extra:builds.mire;
 return builds[actor.recruit||actor.id];
}
// Pull hat, hood and hair in towards the face without moving the face. The
// limits are in neck space: half the face's width, the brow, the ears.
function gather(part,k,width,brow){
 const g=part.geometry,p=g.attributes.position,n=g.attributes.normal,s=part.scale;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i)*s.x,y=p.getY(i)*s.y,z=p.getZ(i)*s.z,nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
  if(Math.abs(x)>width){x=Math.sign(x)*(width+(Math.abs(x)-width)*k);nx/=k}
  if(y>brow){y=brow+(y-brow)*k;ny/=k}
  if(z<-.07){z=-.07+(z+.07)*k;nz/=k}
  const length=Math.hypot(nx,ny,nz)||1;
  p.setXYZ(i,x/s.x,y/s.y,z/s.z);
  n.setXYZ(i,nx/length,ny/length,nz/length);
 }
 p.needsUpdate=n.needsUpdate=true;
 g.computeBoundingBox();g.computeBoundingSphere();
}

function pauldron(p,i,x,y,z,sign){
 const out=smooth(-.012,.124,sign*x),rim=1-smooth(.07,.195,-y);
 p.setXYZ(i,x*(1-.069*rim),y-.018*out*rim,z*(1-.058*rim));
}
function forearm(p,i,x,y,z){
 const taper=1+.044*smooth(.05,0,-y)-.039*smooth(.105,.20,-y);
 p.setXYZ(i,x*taper,y,z*taper);
}
function calf(p,i,x,y,z){
 const rise=Math.exp(-(((-y-.107)/.07)**2)),ankle=smooth(.158,.254,-y);
 p.setXYZ(i,x*(1+.069*rise-.036*ankle),y,z*(1+.049*rise-.032*ankle)-.006*rise);
}

// A job change can replace sleeves and greaves on an existing skeleton.
// Fit fresh geometry once, independently of the lengths of the bones.
const tailored=new WeakSet();
function fitCloth(joint,x,y,z,shape,sign){
 for(const part of joint.children){
  if(!part.isMesh||tailored.has(part.geometry))continue;
  tailored.add(part.geometry);
  part.scale.x*=x;part.scale.y*=y;part.scale.z*=z;
  if(!shape)continue;
  const p=part.geometry.attributes.position;
  for(let i=0;i<p.count;i++)shape(p,i,p.getX(i),p.getY(i),p.getZ(i),sign);
  p.needsUpdate=true;
  part.geometry.computeBoundingSphere();
 }
}

// Sample each shoulder from its unmoved pivot on every pose. Rewinding a
// cut or tracing a blade must give the same reach as continuous playback.
function shoulderMotion(arms){
 for(const arm of arms)arm.restShoulder=arm.shoulder.position.clone();
 return (p,t,active)=>{
  const action=active?smooth(0,.17,t)*(1-smooth(.74,.99,t)):0;
  for(let i=0;i<arms.length;i++){
   const {shoulder,sign,restShoulder:at}=arms[i],goal=sign===1?p.hand:p.left;
   const reach=smooth(.13,.42,goal.z),rise=smooth(.2,.54,goal.y);
   const swing=smooth(.22,.51,Math.abs(goal.x)),breath=Math.sin(p.clock*1.91+.4*sign);
   shoulder.position.set(
    at.x+sign*(.006*swing-.008*reach),
    at.y-.011+.025*rise+.003*breath+.006*reach,
    at.z+.017*reach-.005*swing+.003*sign*action);
  }
 };
}

export function fitStance(actor){
 if(!actor?.arms||!actor.legs||actor.royalBoar||!(company.has(actor.id)||actor.fen))return;
 const build=buildOf(actor);
 if(!actor.moveShoulders){
  // The solver reads reach from the child pivots. Keep joint groups at
  // unit scale so weapons, hands and planted boots stay independent.
  for(const {shoulder,elbow,hand} of actor.arms){
   shoulder.position.x*=.964*(build?(1+build.torso)/2:1);
   elbow.position.y*=1.099;
   hand.position.y*=1.085;
   const glove=hand.children.find(m=>m.isMesh&&m!==actor.sword&&m!==actor.guard);
   glove?.scale.multiplyScalar(1.082);
  }
  for(const {shin,foot} of actor.legs){
   shin.position.y*=1.102;
   foot.position.y*=1.082;
  }
  if(build){
   actor.guard?.scale.multiplyScalar(build.shield??1);
   for(const part of actor.neck?.children??[]){
    if(!part.isMesh)continue;
    gather(part,build.crown,actor.fen?.11:.1,actor.fen?.22:.17);
    part.scale.multiplyScalar(build.head);
   }
  }
  actor.restWrists=rests[actor.id];
  actor.moveShoulders=shoulderMotion(actor.arms);
 }
 const w=build?.limb??1;
 for(const {sign,shoulder,elbow} of actor.arms){
  fitCloth(shoulder,1.035*w,1.069,1.038*w,pauldron,sign);
  fitCloth(elbow,1.073*(1+w)/2,1.081,1.067*(1+w)/2,forearm);
 }
 for(const {thigh,shin,foot} of actor.legs){
  fitCloth(thigh,1.095*w,1.102,1.092*w);
  fitCloth(shin,1.051*(1+w)/2,1.082,1.052*(1+w)/2,calf);
  fitCloth(foot,1.06*(1+w)/2,1,1.06*(1+w)/2);
 }
 // Coat and skirt narrow together; heights and pivots stay where they were.
 if(build)for(const joint of [actor.torso,actor.rig])if(joint)fitCloth(joint,build.torso,1,build.torso);
}
