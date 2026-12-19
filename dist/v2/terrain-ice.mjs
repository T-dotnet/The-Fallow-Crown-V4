import * as T from '../shrine/vendor/three.module.min.js';
import {cell} from './board.mjs';
import {ignition} from './terrain-motion.mjs';
import {Forge,arc,add,cos,sin,TAU,smooth,rng,shift} from '../shrine/forge.mjs';

const iceVertex=`
attribute vec3 pigment;
attribute float surface;
varying vec3 world,colour;
varying float crack;
void main(){
 vec4 q=modelMatrix*vec4(position,1.);
 world=q.xyz;colour=pigment;crack=surface;
 gl_Position=projectionMatrix*viewMatrix*q;
}`;
const iceFragment=`
varying vec3 world,colour;
varying float crack;
uniform sampler2D grain;
uniform vec3 energy,spell;
uniform float clockTime;
void main(){
 vec4 g=texture2D(grain,world.xz*.78);
 vec3 c=colour+vec3(.21,.158,.061)*(g.r-.5)+.19*(g.g-.5)+.19*(g.a-.5);
 c+=vec3(.096,.081,.072)*smoothstep(.85,1.,sin(world.z*11.2+world.x*4.+g.r*.73-clockTime*1.117));
 c+=energy*.44*exp(-length(world-spell)*1.6);
 gl_FragColor=vec4(c,mix(.65,.94,crack));
}`;

function floe(slope){
 const m=new Forge(),r=rng(7334);
 const p=(x,z,h=0)=>[x,h-slope*z,z];
 const ring=[[-.46,-.39],[-.454,.357],[-.34,.455],[.29,.447],[.456,.359],[.453,-.324],[.392,-.461],[-.34,-.444]];
 const rim=ring.map(([x,z])=>p(x,z));
 const low=ring.map(([x,z])=>p(x*.986,z*.986,-.049));
 const core=ring.map(([x,z])=>p(x*.95,z*.95,.007));
 m.join(rim,low,'276493');
 m.join(core,rim,'99efff',1);
 const centre=p(-.079,.024,.004);
 m.fan(core,'4294ba',0,centre);
 // Split lines split again, as brittle ice does when a planted staff lands.
 function vein(a,angle,distance,width,depth){
  const next=arc(a,angle,distance);
  const b=p(next[0],next[2],.013);
  const l=add(a,p(sin(angle-1.54)*width,cos(angle-1.54)*width));
  const k=add(a,p(sin(angle+1.54)*width,cos(angle+1.54)*width));
  m.tri(l,k,b,'cefaff',1);
  if(depth>0){
   vein(b,angle+r(-.71,.71),distance*.72,width*.86,depth-1);
   vein(b,angle+r(.43,1.53),distance*.449,width*.623,depth-1);
  }
 }
 for(let i=0;i<7;i++)vein(shift(centre,0,.009),TAU*i/7+r(-.17,.17),r(.123,.159),r(.008,.015),2);
 return m.geometry();
}

// Cache one sheet per pitch. The pool grows only to the number of frost
// squares visible at the same time and is reused across restarts.
export function iceSheets(art){
 if(!art.hidden)return null;
 const bucket=[],models=new Map();
 const mat=new T.ShaderMaterial({vertexShader:iceVertex,fragmentShader:iceFragment,uniforms:art.u,
  transparent:true,side:T.DoubleSide,depthWrite:true,forceSinglePass:true});
 function face(index,slope){
  if(!models.has(slope))models.set(slope,floe(slope));
  const geometry=models.get(slope);
  if(!bucket[index]){
   const unit=new T.Mesh(geometry,mat);
   unit.name='Ice';
   unit.renderOrder=3;
   bucket.push(unit);art.hidden.add(unit);
  }
  bucket[index].geometry=geometry;
  return bucket[index];
 }
 function tick(t,reduce,state,clip){
  const event=clip?.event;
  const ids=new Set(Object.keys(state?.ice||{}));
  const thaw=ignition(state,event)?.mist;
  if(event?.kind==='frost')for(const id of event.tiles)ids.add(id);
  let index=0;
  for(const id of ids){
   const tile=cell(id);
   if(!tile||tile.kind==='bell'||state?.broken?.includes(id))continue;
   const hit=event?.tiles?.includes(id);
   let k=1;
   if(hit&&event.kind==='frost')k=smooth(.278,.72,clip.progress);
   if(thaw?.includes(id))k=1-smooth(.412,.866,clip.progress);
   if(reduce)k=+(k>.5);
   if(k<.001)continue;
   const slope=tile.kind==='bridge'?.463:tile.kind==='ramp'?.237:tile.kind==='stair'?.313:0;
   const piece=face(index++,slope);
   piece.position.set(tile.x,Math.max(art.u.sea.value,tile.y)+.023,tile.z);
   piece.visible=true;
   piece.scale.setScalar(k);
  }
  for(let i=index;i<bucket.length;i++)bucket[i].visible=false;
 }
 return {tick,bucket};
}
