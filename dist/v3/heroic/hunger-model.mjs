import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {PI,sin,cos,atan2,clamp,smooth,group,zero,add,sub,mul,spin,shift} from '../../shrine/forge.mjs';
import {isV5} from '../../v5/film/edition.mjs';
import {face} from './hunger-face.mjs';
import {pelt} from './hunger-pelt.mjs';
import {paw,haunch} from './hunger-limbs.mjs';

// The caller owns root, including its world transform. The internal rig
// unfolds from Dask's shoulders at G3, then the leap carries all four feet,
// spine and the counter-swinging head through the same local transform.
export function makeHunger(art,parent=art.actors){
 const root=group(parent),change=group(root),leap=group(change),spine=group(leap);
 root.name='The Gilded Hunger';
 change.name='The grain takes root';
 leap.name='The leap over Crown Dam';
 const body=pelt(spine,art.paint),head=face(leap,art.paint);
 const left=paw(leap,art.paint,-1),right=paw(leap,art.paint,1);
 const hind=[haunch(leap,art.paint,-1),haunch(leap,art.paint,1)];
 const bitePoint=[0,-.726,2.139];
 const pins={
  head:[head.root,[0,.184,1.278]],boss:[head.root,[0,-.04,1.264]],
  muzzle:[head.muzzle,[0,.031,.18]],jaw:[head.chin,[0,-.263,1.494]],
  bite:[head.root,bitePoint],heart:[body.heart,[0,0,.466]],
  crown:[body.maneRoot,[0,4.116,.061]],grain:[head.root,[0,.584,1.446]],
  eyeL:[head.lights[0],[0,0,.161]],eyeR:[head.lights[1],[0,0,.161]],
  left:[left.hand,[0,.16,.186]],right:[right.hand,[0,.16,.186]],
  scytheL:[left.knife,left.point],scytheR:[right.knife,right.point],
  fangL:[head.root,[-.764,-1.777,1.503]],fangR:[head.root,[.764,-1.777,1.503]],
  shoulderL:[left.limb],shoulderR:[right.limb]
 };
 const pivot=new Vector3();
 function anchor(id){
  const [node,v=zero]=pins[id]??pins.head;
  return node.localToWorld(pivot.fromArray(v)).toArray();
 }
 function pose(time=0,opt={}){
  const {actor='boss',target=[0,0,4],phase=0,reduce=false,film='',filmProgress=0}=opt;
  const still=reduce,clock=still?0:time;
  const u=clamp(filmProgress);
  const rise=still?+(opt.enter!==0):clamp(opt.enter??1);
  const release=clamp(opt.release??0);
  const low=clamp(opt.fall??0);
  const cut=clamp(opt.section??0);
  const attack=still?0:clamp(opt.attack??0);
  const hurt=still?0:clamp(opt.hit??0);
  const rage=phase===2?1:0;
  const fume=clamp(opt.stagger??0);
  const eat=clamp(opt.feed??0);
  const howl=film==='threaten'?sin(u*PI):0;
  const talk=film==='claim'&&!still&&!isV5()?.041+.173*(.5+.5*sin(u*37+.477))*(.5+.5*sin(u*13.47)):0;
  const breath=still?0:sin(clock*(1.719+.847*rage));
  const wind=still?0:sin(clock*1.418);
  const actorSign=actor==='left'?-1:actor==='right'?1:0;
  const devour=actor==='boss',claw=actorSign!==0;
  const crouch=smooth(.014,.108,attack)*(1-smooth(.124,.27,attack));
  const lift=smooth(.062,.269,attack)*(1-smooth(.287,.451,attack));
  const strike=smooth(.279,.46,attack)*(1-smooth(.561,.953,attack));
  const recoil=sin(PI*smooth(.514,.938,attack));
  const airborne=sin(PI*smooth(.107,.459,attack))+.739*recoil;
  // Turn the back of the dam into a section view. Fold the full figure
  // below the dais, leaving its three lit seals on the occupied squares.
  // Bring it back for the leap even when the action camera is disabled.
  const section=cut*(1-smooth(.012,.163,attack)*(1-smooth(.838,.991,attack)));
  const roar=sin(PI*smooth(.484,.987,rise));
  const scale=smooth(.038,.612,rise)*(1-smooth(.089,.972,release));
  const fold=1-smooth(.106,.668,rise);
  const power=clamp(.596*rage+.794*roar+fume+howl+.8*lift);
  const bodyDrop=.08*breath-.214*crouch-.429*strike-.633*low-.071*hurt;
  const yawn=clamp(.823*roar+.714*lift+howl+.243*fume);
  const posture=clamp(1-low);
  change.visible=scale>.002&&section<.999;
  change.scale.setScalar(Math.max(.001,scale));
  change.position.set(0,.842*(1-scale),-.15*(1-scale));
  spine.position.set(-actorSign*.093*lift,bodyDrop-6.391*section-.418*low,-.119*crouch-.181*hurt-.137*low);
  spine.rotation.set(.051*crouch+.064*strike-.047*lift+.031*breath-.041*low,
   actorSign*(.131*lift-.124*strike),.018*wind-.081*actorSign*lift-.046*hurt,'YXZ');
  const stretch=1-.324*low-.208*section;
  spine.scale.set(1+.024*breath+.046*power,stretch,1);
  body.pose(clock,{awaken:1-fold,power,bite:strike,open:opt.open??+(phase>0),collapse:low,still});
  const nod=smooth(.019,.483,attack)*(1-smooth(.529,.916,attack));
  const facing=clamp(atan2(target[0],target[2]+2.941),-.716,.716);
  const walk=devour?0:facing*nod;
  const tilt=.197+.034*breath-.192*roar-.071*lift+.142*hurt-.214*howl+.074*eat;
  const angle=tilt+(devour?.449:.211)*strike+.196*fold-.129*fume;
  const droop=low*low;
  const headY=3.964+bodyDrop+.066*breath+.263*roar+.157*lift-.271*fume;
  const height=headY-(devour?1.616:.079)*strike;
  head.root.position.set(.079*wind-.157*actorSign*lift, height*posture+1.153*low-5.571*section,
   -.783+.527*strike-.294*lift-.131*hurt-.352*low-2.21*smooth(0,.621,section));
  head.root.rotation.set(angle*posture+.083*low,walk+.051*wind-.183*low,
   .034*wind+.083*actorSign*lift-.129*hurt-.237*droop,'YXZ');
  const open=devour?(.482*lift+.183*strike):.104*lift;
  const gape=.107+.039*breath+.071*rage+.476*yawn+open+talk+.176*hurt+.131*fume+.219*eat;
  const blink=still?0:Math.pow(Math.max(0,cos(clock*1.392+.904)),161);
  head.pose(clock,{snarl:clamp(.23*rage+yawn+.581*strike+.411*eat)*posture,
   gape:Math.min(.861,gape)*posture+.053*low,blink:Math.max(.94*blink,.721*droop),
   hurt,earsBack:clamp(.069+.66*rise*(1-rise)+.49*lift+.267*strike+.713*low+.474*hurt),still});
  // Aim the closing bite with the skull socket. Contact is exact for any
  // height, including the lowest spillway or a mark on the opposite bank.
  const yaw=devour?facing*nod:(claw?.374*facing*nod:0);
  leap.rotation.y=yaw;
  const jaw=pivot.fromArray(bitePoint).applyQuaternion(head.root.quaternion).add(head.root.position).toArray();
  const end=devour?sub(target,spin(jaw,yaw)):[
   target[0]-actorSign*2.206,clamp(target[1]+1.179,-1.731,.431),Math.max(-.211,target[2]-3.414)];
  leap.position.set(...shift(mul(end,strike),0,.87*airborne,-.351*lift));
  const localTarget=spin(sub(target,leap.position.toArray()),-yaw);
  const during=smooth(.228,.705,rise);
  const state={spine,actor,lift,strike,target:localTarget,collapse:low,section,
   bearing:opt.bearing??0,power,still};
  for(let i=0;i<2;i++){
   const leg=i?right:left;
   const damage=leg.id+'Break';
   const breaking=clamp(opt[damage]??(opt[leg.id]<=0?1:0));
   leg.pose(clock,{...state,entry:i?smooth(.318,.757,rise):during,breaking,
    flinch:still?0:clamp((i?opt.hurtRight:opt.hurtLeft)??0)});
   hind[i].position.y=2.262-.348*low-.272*crouch-.122*strike-3.318*section;
   hind[i].rotation.set(.191*crouch+.656*airborne-.349*low,.044*wind,(i?1:-1)*(.179*lift+.13*low));
   hind[i].scale.y=1-.164*low-.121*crouch;
  }
  return section;
 }
 pose();
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;
  root.removeFromParent();root.traverse(o=>o.geometry?.dispose());
 }
 return {root,pose,anchor,dispose};
}
