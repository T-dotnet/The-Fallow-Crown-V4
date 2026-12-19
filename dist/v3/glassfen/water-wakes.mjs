// One two-triangle patch per wet actor, drawn together after the river.
// The raised tactical marks, ice, spells and birds remain in front.
import * as T from '../../shrine/vendor/three.module.min.js';
import {smooth} from '../../shrine/forge.mjs';
import {cell} from '../../v2/glassfen/board.mjs';

const vertexShader=`
attribute vec4 footprint;
attribute vec3 facing;
uniform float sea;
varying vec2 local;
varying vec3 motion;
void main(){
 float running=footprint.w;
 local=vec2(position.x*.686,-(.692+.27*running)*position.y-running*.22);
 vec2 q=footprint.xy+local.x*vec2(facing.y,-facing.x)+local.y*facing.xy;
 motion=vec3(footprint.zw,facing.z);
 gl_Position=projectionMatrix*viewMatrix*vec4(q.x,sea+.0021,q.y,1.);
}`;
const fragmentShader=`
uniform float waterTime;
varying vec2 local;
varying vec3 motion;
void main(){
 float t=waterTime+motion.z;
 float run=motion.y;
 float aft=max(0.,-local.y);
 float r=length(local*vec2(1.,1.-run*.31*smoothstep(.06,.47,aft)));
 float phase=r*18.62-2.353*t+.28*sin(14.*local.x+t);
 float line=smoothstep(.37,.968,cos(phase));
 float crescent=(1.-smoothstep(.017,.077,abs(r-.166)))*(.68+.23*sin(6.*t));
 float fade=(1.-smoothstep(.19,.674,r))*smoothstep(.083,.166,r);
 float wake=abs(local.x)-(.098+.364*aft+.027*sin(t*4.8+aft*13.));
 float tail=run*smoothstep(.0,.22,aft)*(1.-smoothstep(.45,1.07,aft))*
  (1.-smoothstep(.022,.096,abs(wake)));
 float milk=max(tail,crescent+line*(.24+.22*run)*fade);
 vec3 pigment=mix(vec3(.038,.209,.251),vec3(.833,.99,.91),smoothstep(.0,.27,milk));
 gl_FragColor=vec4(pigment,motion.x*min(.91,.095*fade+.764*milk));
}`;

export function footfalls(art,units={},u){
 const capacity=6;
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);
 const poses=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
 const turns=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('footprint',poses);g.setAttribute('facing',turns);
 g.instanceCount=0;
 const paint=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{sea:u.sea,waterTime:u.waterTime},
  depthWrite:false,transparent:true});
 const mesh=new T.Mesh(g,paint);
 mesh.name='Glassfen · rings around the company';
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=-1;
 art.hidden.add(mesh);
 function tick(s,clip,reduce){
  const e=clip?.event,sea=u.sea.value;
  let count=0,index=0;
  for(const a of s?.units??[]){
   const phase=1.293*index++;
   if(!a.hp||count>=capacity)continue;
   const root=units[a.id]?.root,here=cell(a.at);
   if(root?.visible===false||!here)continue;
   const moving=e?.kind==='move'&&e.actor===a.id;
   const p=root?.position??here;
   if((!moving&&s.ice?.[a.at])||p.y>=sea+.028)continue;
   // The leading edge of the flood can still leave dry planks behind it.
   if(p.y>.2&&p.z>u.crest.value+.07)continue;
   const yaw=root?.rotation?.y??a.face??0;
   const stride=moving&&!reduce?smooth(.0,.106,clip.progress)*smooth(1,.88,clip.progress):0;
   const strength=smooth(-.028,.072,sea-p.y);
   poses.setXYZW(count,p.x,p.z,strength,stride);
   turns.setXYZ(count,Math.sin(yaw),Math.cos(yaw),phase);
   count++;
  }
  mesh.visible=count>0;
  g.instanceCount=count;
  if(count)poses.needsUpdate=turns.needsUpdate=true;
 }
 function dispose(){mesh.removeFromParent();g.dispose();paint.dispose()}
 return {mesh,tick,dispose};
}
