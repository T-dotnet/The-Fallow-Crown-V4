import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,PI,sin,cos,mix,smooth,clamp} from '../shrine/forge.mjs';
import {cues,leaves} from './cues.mjs';
import {arm,hinge,limit,mantle,yoke,tongue} from './bell-brass.mjs';
import {tower,splice,hawser} from './bell-tower.mjs';
import {wet,sky,rain,spatter} from './bell-rain.mjs';

const [hands,iron,silence]=cues.filter(c=>c.leaf==='flood').slice(-3);
const end=leaves.find(c=>c.id==='flood').end-hands.start;
const dip=iron.start-hands.start,hold=silence.start-hands.start;
const swing=t=>(.197+.218*smooth(0,4.2,t))*cos(2.38*t-.16);
const step=1/300;

// A moving pivot drives the free pendulum. Integrate it *once* in voice
// time with an inelastic reflection in the bell's frame. Every playback,
// including a seek or a jump over a frame, samples that same performance.
function ringing(){
 const x=t=>hinge*sin(swing(t)),y=t=>-hinge*cos(swing(t));
 const acceleration=(f,t)=>(f(t+step)+f(t-step)-2*f(t))/(step*step);
 let angle=-.088,velocity=.3;
 const positions=[angle-swing(0)],impacts=[];
 for(let i=0;i<=Math.ceil(end/step);i++){
  const t=i*step;
  velocity-=step*((9.81+acceleration(y,t))*sin(angle)/arm+acceleration(x,t)*cos(angle)/arm+.097*velocity);
  angle+=velocity*step;
  const a=swing(t+step),speed=(a-swing(t))/step;
  if(Math.abs(angle-a)>=limit){
   angle=a+Math.sign(angle-a)*limit;
   if(Math.abs(velocity-speed)>.2){
    // The visible burst starts on the *outer* lip below the impact.
    const s=Math.sign(angle-a),r=1.516*s;
    impacts.push({time:t+step,x:r*cos(a)+2.737*sin(a),y:r*sin(a)-2.737*cos(a)});
   }
   velocity=speed-.32*(velocity-speed);
  }
  positions.push(angle-a);
 }
 return {positions,impacts};
}
const {positions,impacts}=ringing();

// Stretch the last fraction of the stroke over "hearing the bell".
// The integral of smoothstep gives a continuous shutter speed.
function clock(t){
 const start=hold+.075,span=1.46;
 const u=clamp((t-start)/span);
 return t-.94*(span*u*u*u*(1-.5*u)+Math.max(0,t-start-span));
}
function cameraMove(camera,t,aspect,a){
 const portrait=1-smooth(.62,1.45,aspect),pull=1-smooth(.22,2.91,t);
 const under=smooth(dip-1.68,dip+1.22,t)*(1-smooth(hold-1.17,hold+1.215,t));
 const late=smooth(hold-.636,end+.396,t),drift=smooth(0,end,t);
 const fov=mix(34,39,under);
 const span=4.99-2.536*pull-1.327*under+.307*late;
 const width=4.67-(2.31-.925*portrait)*pull-.698*under+.47*late;
 const slope=Math.min(Math.tan(fov*PI/360),.413/aspect);
 const r=Math.max(span,width/aspect)/(2*slope);
 const yaw=.084+.166*pull-.232*smooth(0,4.83,t)+under*(.194+.352*smooth(dip+.21,dip+1.58,t))+.219*late;
 const pitch=.278+.549*under+.068*drift-.123*pull+.17*late;
 const x=(1.39-.139*portrait)*pull+sin(a)*(1.064+.403*portrait)*(1.-pull)-(.17+.184*portrait)*late;
 const y=-1.633+.241*pull-.83*under-.108*late;
 const z=.22+.687*pull;
 camera.fov=360/PI*Math.atan(slope);
 camera.position.set(x+r*sin(yaw)*cos(pitch),y-r*sin(pitch),z+r*cos(yaw)*cos(pitch));
 camera.lookAt(x,y,z);
 camera.setViewOffset(1000*aspect,1000,0,58+14*portrait+8*late,1000*aspect,1000);
 camera.updateMatrixWorld(true);
}

export function bell(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.05,135);
 scene.background=new T.Color(0x09172b);
 const uniforms={time:{value:0},strike:{value:new T.Vector3()},since:{value:0},shutter:{value:1}};
 const paint=wet(uniforms);
 const add=(obj,name)=>{obj.name=name;scene.add(obj);return obj};
 const build=(parent,name,...parts)=>{
  const m=new Forge();for(const part of parts)part(m);
  const piece=m.bake(parent,paint);piece.name=name;
  return piece;
 };
 add(sky(uniforms),'Blue storm');
 build(scene,'Candle Row belfry',tower);
 const pivot=build(scene,'Oak headstock',yoke,splice);
 build(pivot,'The flood bell',mantle);
 const hammer=build(pivot,'Clapper',tongue);
 hammer.position.y=-hinge;
 const rope=hawser(scene,paint);
 const weather=add(rain(uniforms),'Driving rain'),spray=add(spatter(uniforms),'Rain shaken loose');
 function tick(absoluteSeconds,aspect=1,reduced=false){
  const t=reduced?4.15:clamp(absoluteSeconds-hands.start,0,end);
  const u=clock(t),a=swing(u),i=Math.floor(u/step);
  pivot.rotation.z=a;
  hammer.rotation.z=mix(positions[i],positions[i+1],u/step-i);
  rope(u,pivot);
  uniforms.time.value=u;
  uniforms.shutter.value=1-.94*smooth(hold+.075,hold+1.535,t);
  const strike=impacts.findLast(h=>h.time<=u);
  const since=strike?u-strike.time:1;
  uniforms.since.value=since;
  uniforms.strike.value.set(strike?.x||0,strike?.y||0,.018);
  weather.visible=!reduced;
  spray.visible=!reduced&&since<.91;
  cameraMove(camera,t,aspect,a);
  scene.updateMatrixWorld(true);
 }
 function dispose(){
  const materials=new Set();
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)materials.add(o.material)});
  for(const m of materials)m.dispose();
  scene.clear();
 }
 tick(hands.start,16/9);
 return {scene,camera,tick,dispose};
}
