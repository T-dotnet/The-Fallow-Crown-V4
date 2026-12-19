import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,PI,sin,cos,mix,smooth,clamp} from '../shrine/forge.mjs';
import {cues,leaves} from './cues.mjs';
import {spillway} from './sluice-house.mjs';
import {axle,gear,brassKey,gate,sides} from './sluice-metal.mjs';
import {lacquer,torrent,spray} from './sluice-light.mjs';

const [sign,turn]=cues.filter(c=>c.leaf==='engineer').slice(-2);
const line=turn.start-sign.start,length=leaves.find(c=>c.id==='engineer').end-sign.start;

// Camera travels from a workbench view to a raking profile of the bit,
// follows the turn over the bow, then meets the water just above the sill.
function track(camera,t,aspect,still,slide){
 const close=smooth(.4,4.58,t)*(1-smooth(line+1.09,line+2.81,t));
 const dip=still?0:smooth(line+2.03,length,t);
 const phone=1-smooth(.65,1.34,aspect);
 const engage=still?.34:close;
 const lift=still?.5:smooth(line+.13,line+1.66,t);
 const yaw=mix(mix(-.421,-.881,engage)+lift*.162,-.043,dip);
 const pitch=mix(.284+engage*(.021+.16*lift),.058,dip);
 const fov=mix(30,38,dip);
 const span=mix(7.32,2.43,engage);
 const distance=Math.max(span,mix(3.59,3.24,engage)/aspect)/(2*Math.tan(fov*PI/360));
 const r=mix(distance,5.091,dip);
 const y=mix(mix(1.554,axle,engage),.387,dip);
 const z=mix(mix(.691+.151*phone,1.64-.456*(still?0:slide),engage),.41,dip);
 camera.fov=fov;
 camera.position.set(r*sin(yaw)*cos(pitch),y+r*sin(pitch),z+r*cos(yaw)*cos(pitch));
 camera.lookAt(0,y,z);
 // Raise the optical centre a little for the captions without banking
 // the camera or shifting the rotation axis off centre.
 camera.setViewOffset(1000*aspect,1000,0,64-10*phone,1000*aspect,1000);
 camera.updateMatrixWorld(true);
}

export function sluice(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.035,82);
 scene.background=new T.Color(0x0a0e18);
 const uniforms={time:{value:0},flood:{value:0},front:{value:0}};
 const paint=lacquer(uniforms);
 const piece=(name,make,x=0,y=0,z=0)=>{
  const m=new Forge();make(m);
  const obj=m.bake(scene,paint,[x,y,z]);obj.name=name;
  return obj;
 };
 piece('Royal spillway',spillway);
 const door=piece('Vermilion gate',gate);
 const dial=piece('Escutcheon',m=>gear(m,.338,24,true),0,axle,.446);
 const key=piece('Mara’s brass key',brassKey,0,axle,.496);
 const train=sides.flatMap(s=>[
  piece('Intermediate pinion',m=>gear(m,.112,8),s*.45,axle,.447),
  piece('Hoist',m=>gear(m,.196,14),s*.758,axle,.447)
 ]);
 const water=torrent(uniforms);water.name='Spring freshet';scene.add(water);
 const drops=spray(uniforms);drops.name='Spindrift';scene.add(drops);

 function tick(seconds,aspect=1,reducedMotion=false){
  // Use absolute voice time so seeks, pauses and snap-back all reproduce
  // the same key angle, gate lift, water front and camera.
  const t=clamp(seconds<=length?seconds:seconds-sign.start,0,length);
  const slide=smooth(3.68,line-.046,t);
  const rotation=smooth(line+.773,line+1.775,t);
  const angle=-PI*.5*rotation;
  const rise=smooth(line+1.355,line+2.68,t);
  const flood=smooth(line+1.49,line+2.697,t);
  key.position.z=.496-.506*slide;
  key.rotation.z=dial.rotation.z=angle;
  for(let i=0;i<train.length;i++){
   train[i].rotation.z=i%2?angle*(24/14):PI/8-angle*3;
  }
  door.position.y=1.137*rise;
  uniforms.time.value=reducedMotion?0:t;
  uniforms.flood.value=flood;
  uniforms.front.value=-.076+5.109*smooth(line+1.523,length+.139,t);
  drops.visible=flood>0&&!reducedMotion;
  track(camera,t,aspect,reducedMotion,slide);
  scene.updateMatrixWorld(true);
 }
 function dispose(){
  for(const o of scene.children)o.geometry.dispose();
  water.material.dispose();drops.material.dispose();paint.dispose();scene.clear();
 }
 tick(0,1);
 return {scene,camera,tick,dispose};
}
