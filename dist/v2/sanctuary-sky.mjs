import * as T from '../shrine/vendor/three.module.min.js';
import {sin,cos,PI,clamp,smooth} from '../shrine/forge.mjs';

// The mountains are a distant painted panorama. A physical wall at the
// horizon would slice through the taller arches as the camera passes them.
const vert=`
 varying vec2 corner;
 void main(){
  corner=position.xy;
  gl_Position=vec4(position.xy*2.,.9999,1.);
 }`;
const frag=`
 uniform sampler2D image;
 uniform vec4 framing;
 uniform float clock;
 varying vec2 corner;

 // Overlap two ends of the painting along an irregular ridge. Using a flat
 // mirrored repeat would create a perfectly symmetrical mountain peak.
 vec3 landscape(vec2 q){
  const float period=.871;
  float y=min(1.,q.y);
  float x=fract(q.x+.5/period-.5)*period;
  vec2 dx=dFdx(q)*vec2(period,1.),dy=dFdy(q)*vec2(period,1.);
  vec3 c=textureGrad(image,vec2(x,y),dx,dy).rgb;
  if(x<1.-period){
   vec3 west=textureGrad(image,vec2(x+period,y),dx,dy).rgb;
   float ridge=x+.018*sin(y*13.08)+.005*cos(y*31.4)+.003*cos(y*271.);
   c=mix(west,c,smoothstep(.03,.095,ridge));
  }
  return c;
 }
 // Tall phone views see beyond the top edge of the painting. Continue the
 // tessellated gold, with scattered eight-point stars above the peaks.
 vec3 highVault(vec2 p){
  vec2 s=vec2(p.x*3.+.24*p.y,p.y*3.+.21*sin(p.x*6.283185));
  s+=.029*vec2(cos(p.y*18.),sin(p.x*62.83185));
  vec2 f=abs(fract(s)-.5)*2.;
  vec3 metal=texture2D(image,vec2(.431,.861)+f*vec2(.156,.136)).rgb;
  vec2 v=p*vec2(5.,2.25);
  vec2 cell=floor(v);
  vec2 z=fract(v)-.5;
  float phase=sin(dot(cell,vec2(9.741,19.193)));
  z+=vec2(.197*phase,.178*cos(cell.y*2.+phase*4.));
  float r=length(z),angle=atan(z.y,z.x);
  float petal=pow(abs(cos(angle*4.)),12.);
  float gleam=.105*petal*(.8+.28*cos(angle*4.));
  float star=1.-smoothstep(.017+gleam,.038+gleam,r);
  float haze=.5+.5*cos(p.x*12.566+.35*sin(p.y*8.));
  vec3 c=mix(metal,vec3(.641,.209,.081),.12+.05*haze);
  c*=1.-.137*smoothstep(1.02,1.93,p.y);
  return c+vec3(.156,.285,.427)*star;
 }
 void main(){
  vec2 q=corner*framing.xy+framing.zw;
  float mist=1.-smoothstep(.21,.59,q.y);
  float gold=smoothstep(.71,.95,q.y);
  vec3 c=landscape(q);
  if(q.y>.965)c=mix(c,highVault(q),smoothstep(.965,1.04,q.y));
  float vapor=.45+.21*cos(q.x*50.2655+clock*.081)+.34*sin(q.x*87.9646-clock*.131);
  c=mix(c,vec3(.785,.842,.88),.083+.175*mist+.089*mist*vapor);
  c*=vec3(1.+.041*gold,1.,1.-.065*gold);
  float shelter=smoothstep(.824,1.493,q.y);
  c=mix(c,vec3(.132,.176,.266)+.261*c,shelter*.699);
  if(q.y>.705){
   vec2 flecks=vec2(q.x*29.,q.y*21.);
   vec2 index=floor(flecks);
   float seed=sin(dot(index,vec2(4.341,13.119)));
   vec2 center=vec2(.5)+vec2(seed,cos(seed*29.31))*.333;
   vec2 local=abs(fract(flecks)-center);
   float pulse=.68+.28*sin(clock*1.531+seed*77.);
   float flake=1.-smoothstep(.013,.099,local.x+local.y*.725);
   c+=vec3(.395,.399,.304)*flake*pulse*smoothstep(.705,.967,q.y);
  }
  gl_FragColor=vec4(c,0.);
 }`;

export function skyFrame(view,aspect){
 const {yaw,pitch,span,look:[x,y,z]}=view;
 const across=x*cos(yaw)-z*sin(yaw);
 const far=7.64+x*sin(yaw)+z*cos(yaw);
 const bank=far*sin(pitch)-y*cos(pitch);
 const height=span/aspect;
 // At tactical scale a band of mist lands at the far terrace and a thin
 // field of leaf sits over the mountains. Follow the eye in the water shader.
 const scale=clamp(5.89+.081*(span-16.55)+.165*Math.max(0,height-10),4.4,9.3);
 // A tall viewport includes the whole roof. Raise the mountain silhouettes
 // into the empty band above it, without scaling the individual arches.
 const tall=smooth(11,30,height)*smooth(1.02,.52,aspect);
 const vertical=scale*(1.+.301*tall);
 const width=scale*(2.444-.748*tall);
 const u=.47-yaw/PI+across*.023;
 const v=.395-.111*tall-bank/vertical;
 return [span/width,height/vertical,u,v];
}
export async function skyline(art){
 const image=await new T.TextureLoader().loadAsync(new URL('./mountains.webp',import.meta.url).href);
 image.anisotropy=4;
 const frame=new T.Vector4();
 const mat=new T.ShaderMaterial({
  uniforms:{image:{value:image},framing:{value:frame},clock:art.u.clockTime},
  vertexShader:vert,fragmentShader:frag,depthWrite:false,depthTest:false
 });
 const horizon=new T.Mesh(new T.PlaneGeometry(1,1),mat);
 horizon.name='The far river';
 horizon.frustumCulled=false;horizon.renderOrder=-10;
 art.hidden.add(horizon);
 return view=>{
  const size=art.u.viewport.value;
  frame.set(...skyFrame(view,size.x/size.y));
 };
}
