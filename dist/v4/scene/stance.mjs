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
 const base=arms.map(arm=>arm.shoulder.position.clone());
 return (p,t,active)=>{
  const action=active?smooth(0,.17,t)*(1-smooth(.74,.99,t)):0;
  for(let i=0;i<arms.length;i++){
   const {shoulder,sign}=arms[i],at=base[i],goal=sign===1?p.hand:p.left;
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
 if(!actor.moveShoulders){
  // The solver reads reach from the child pivots. Keep joint groups at
  // unit scale so weapons, hands and planted boots stay independent.
  for(const {shoulder,elbow,hand} of actor.arms){
   shoulder.position.x*=.964;
   elbow.position.y*=1.099;
   hand.position.y*=1.085;
   const glove=hand.children.find(m=>m.isMesh&&m!==actor.sword&&m!==actor.guard);
   glove?.scale.multiplyScalar(1.082);
  }
  for(const {shin,foot} of actor.legs){
   shin.position.y*=1.102;
   foot.position.y*=1.082;
  }
  actor.restWrists=rests[actor.id];
  actor.moveShoulders=shoulderMotion(actor.arms);
 }
 for(const {sign,shoulder,elbow} of actor.arms){
  fitCloth(shoulder,1.035,1.069,1.038,pauldron,sign);
  fitCloth(elbow,1.073,1.081,1.067,forearm);
 }
 for(const {thigh,shin,foot} of actor.legs){
  fitCloth(thigh,1.095,1.102,1.092);
  fitCloth(shin,1.051,1.082,1.052,calf);
  fitCloth(foot,1.06,1,1.06);
 }
}
