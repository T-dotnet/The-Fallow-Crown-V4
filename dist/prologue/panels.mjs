import * as T from '../shrine/vendor/three.module.min.js';
import {clamp,mix,smooth,rng} from '../shrine/forge.mjs';
import {place} from './chronicle.mjs';
import {tabernacle} from './tabernacle.mjs';
import {isPainted} from '../v3/routes.mjs';
import {paintSampling} from '../shrine/paint-sampling.mjs';

// World-space camera marks on a single immobile icon. Coordinates are read
// from the top left of the painting. The final number is the width required
// in portrait to keep a conversation or a gesture in frame.
const marks={
 valley:[[18.58,.47,.33,.75,9.3],[27.1,.46,.43,.89,10.6],[41.34,.5,.52,1,11.4]],
 vesna:[[41.34,.46,.48,.98,10.1],[50.2,.43,.45,.783,8.27],[61,.45,.395,.697,7.82],[66.28,.455,.4,.718,8]],
 engineer:[[66.28,.574,.378,.695,7.63],[73.7,.537,.44,.801,8.65],[83.16,.5,.519,1.03,11.3]],
 flood:[[93.34,.645,.387,.74,7.79],[97.7,.595,.45,.866,8.89],[104.39,.435,.535,1,11.8]],
 ana:[[116.81,.48,.433,.65,7.29],[122.1,.492,.457,.77,8.38],[128.92,.5,.503,.999,10.3]],
 exile:[[128.92,.489,.501,.997,10.35],[133.3,.453,.469,.869,9.34],[142.28,.47,.566,.756,8.55]],
 home:[[142.28,.495,.5,.988,10.67],[148.47,.432,.416,.861,9.33],[154.35,.471,.402,.782,8.96]]
};
export function framing(shot,time,aspect,reduced=false){
 const keys=marks[shot.id];
 const at=reduced?shot.start+(shot.end-shot.start)*.47:time;
 let n=1;
 while(n<keys.length-1&&at>keys[n][0])n++;
 const a=keys[n-1],b=keys[n],p=smooth(a[0],b[0],at);
 const [_,fx,fy,zoom,span]=a.map((v,i)=>mix(v,b[i],p));
 const narrow=1-smooth(.65,1.3,aspect);
 const height=Math.max(Math.min(19.75/aspect,9.65*zoom),span/aspect);
 const width=height*aspect;
 const xCap=Math.max(0,8.2-.455*width);
 const yCap=Math.max(0,4.68-.427*height);
 const x=clamp((fx-.5)*16,-xCap,xCap);
 const y=clamp((.5-fy)*9,-yCap,yCap)-narrow*.035*height;
 const t=clamp((at-shot.start)/(shot.end-shot.start));
 const reverse=shot.index%2?1:-1;
 return {height,x,y,side:reverse*(t-.5)*.154,tilt:.031*(1-2*t)};
}

// A tiny amount of gold leaf catches the moving light. The pigment and
// carved frame remain still. No screen-space displacement of the painting.
function gilding(uniforms){
 const detail=isPainted();
 return new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec2 st;
 varying vec3 world;
 void main(){
  st=uv;
  world=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D painting;
 uniform float clock,storm;
 varying vec2 st;
 varying vec3 world;
 ${detail?paintSampling:''}
 void main(){
  vec3 c=texture2D(painting,st).rgb;
  ${detail?`
  c=magnifiedPaint(painting,st,c);
  // Recover fine ink contrast on close-ups without lifting flat washes.
  float zoom=1.-smoothstep(.55,1.,fwidth(st.x)*float(textureSize(painting,0).x));
  vec3 ridge=c-textureLod(painting,st,1.).rgb;
  c+=zoom*clamp(.28*ridge,vec3(-.042),vec3(.042));
  `:''}
  float foil=smoothstep(.66,.94,c.r)*smoothstep(.435,.8,c.g)*smoothstep(.14,.47,c.r-c.b);
  vec3 view=normalize(cameraPosition-world);
  vec3 light=normalize(vec3(.45*sin(.17*clock),.21*cos(.315*clock),1.));
  float line=pow(max(0.,dot(view,light)),23.);
  float candle=(.85+.08*sin(clock*13.+world.x*2.)+.07*sin(clock*7.5-world.x*3.))*exp(-st.y*4.);
  float edge=dot(st-.5,st-.5);
  vec3 surface=c*(1.018-.201*edge)+vec3(.037,.017,.005)*candle;
  surface+=vec3(1.,.783,.39)*foil*(.114*line+.070*candle);
  surface+=storm*vec3(.36,.43,.49)*(.28+.65*st.y);
  gl_FragColor=vec4(surface,1.);
 }`});
}

function dust(scene,uniforms){
 const random=rng(18439),a=[];
 for(let i=0;i<337;i++)a.push(random(-9,9),random(-6.5,6.5),random(.18,4.2));
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));
 const material=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`
  uniform float clock;
  varying float brightness;
  void main(){
   vec3 p=position;
   float t=clock*(.43+.043*p.z)+p.y;
   p.x+=.12*sin(t+p.x);
   p.y+=.115*cos(.75*t+p.z);
   vec4 pos=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*pos;
   gl_PointSize=clamp(28./max(1.,-pos.z),1.6,6.3);
   brightness=.14+.133*sin(t*2.+p.y)+.06*cos(t*1.3+p.z);
  }`,fragmentShader:`
  varying float brightness;
  void main(){
   gl_FragColor=vec4(1.,.796,.39,(1.-smoothstep(.09,.5,length(gl_PointCoord-.5)))*max(0.,brightness));
  }`});
 const motes=new T.Points(geometry,material);
 motes.name='Wax and incense';
 scene.add(motes);
}

export function panels(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.08,88);
 const uniforms={clock:{value:0},storm:{value:0},painting:{value:null}};
 tabernacle(scene,{clock:uniforms.clock});
 const panel=new T.Mesh(new T.PlaneGeometry(16,9),gilding(uniforms));
 panel.name='The painted panels';scene.add(panel);
 dust(scene,{clock:uniforms.clock});
 const textures=new Map(),loader=new T.TextureLoader();
 let active,queued,disposed=false;
 function prune(){
  for(const [id,entry] of textures)if(id!==active&&id!==queued){
   textures.delete(id);
   entry.texture?.dispose();
  }
 }
 function prepare(shot){
  if(disposed)return Promise.resolve();
  queued=shot.id;prune();
  if(textures.has(shot.id))return textures.get(shot.id).ready;
  const entry={};
  textures.set(shot.id,entry);
  entry.ready=loader.loadAsync(new URL(shot.file,import.meta.url).href).then(texture=>{
   if(disposed||textures.get(shot.id)!==entry){texture.dispose();return}
   texture.colorSpace=T.NoColorSpace;
   texture.anisotropy=4;
   entry.texture=texture;
  },e=>{
   if(textures.get(shot.id)===entry)textures.delete(shot.id);
   throw e;
  });
  return entry.ready;
 }
 function tick(at,aspect,reduced=false){
  const {shot}=place(at);
  const texture=textures.get(shot.id)?.texture;
  if(!texture)return false;
  active=shot.id;prune();
  uniforms.painting.value=texture;
  uniforms.clock.value=reduced?0:at;
  uniforms.storm.value=reduced||shot.id!=='flood'?0:.23*Math.exp(-Math.pow((at-97.6)/.176,2));
  const {height,x,y,side,tilt}=framing(shot,at,aspect,reduced);
  const distance=height/(2*Math.tan(camera.fov*Math.PI/360));
  camera.aspect=aspect;
  camera.position.set(x+side*distance,y+tilt*distance,distance);
  camera.lookAt(x,y,0);camera.updateProjectionMatrix();
  return true;
 }
 function dispose(){
  disposed=true;active=null;queued=null;
  uniforms.painting.value=null;prune();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 }
 return {scene,camera,tick,prepare,dispose};
}
