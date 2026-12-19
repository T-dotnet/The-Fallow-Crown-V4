// The dam releases *grain*. The broad roiling mass is a series of
// intersecting curved surfaces. Separate faceted kernels follow the same
// paths, leaving the surface in ballistic arcs where the current breaks.
import * as T from './vendor/three.module.min.js';
import {PI,rng,smooth} from './forge.mjs';

const common=`
uniform float seconds,surge,east,central,west;
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
`;
const vert=common+`
attribute vec4 seed;
attribute vec3 husk;
varying vec4 vField;
varying vec3 vWorld;
varying vec3 vShine;
varying vec2 vUV;
float ramp(float v,float a,float b){return smoothstep(a,b,v);}
float mound(float v,float c,float w){float q=(v-c)/w;return exp(-q*q);}
vec3 bed(float id,float s,float u,out float span,out float height){
 float t=seconds;
 float x,y,z,amplitude,weight;
 float ripple=.16*sin(17.3*s-2.41*t+7.13*u)+.09*sin(34.5*s+8.4*u-3.5*t);
 float w=0.;
 if(id<.5){
  // The initial breach rolls down over the top of the east flight.
  float q=ramp(s,.24,.698);
  w=.738+.767*q-.854*ramp(s,.668,1.)+.294*mound(s,.836,.091);
  w*=1.+.179*east+.096*sin(27.*s-2.1*t)+.061*sin(48.*s-1.42*t);
  x=5.459+.351*sin(2.96*s)-1.446*ramp(s,.603,1.)+u*w;
  z=-5.85+6.57*s-.236*u+.213*u*sin(8.*s+1.31*t);
  y=1.872-.54*ramp(z,-1.546,-1.073);
  amplitude=.681-.481*ramp(s,.057,.276)+.141*mound(s,.641,.156)+east*(.644-.541*ramp(s,.023,.383));
  weight=.964+.127*surge;
 }else if(id<1.5){
  // The outside current plunges off the edge and rides the blue water.
  w=.728+.349*ramp(s,.112,.419)-.344*ramp(s,.681,.989);
  x=6.131+2.688*sin(s*1.713)+u*w*ramp(s,.383,.826);
  z=-3.357+5.838*s*s-u*w*(1.-ramp(s,.411,.928));
  y=1.871-1.903*ramp(s,.328,.553);
  amplitude=.175+.119*mound(s,.27,.112)-.074*ramp(s,.469,.651);
  weight=.914+.069*east;
 }else if(id<2.5){
  // The boss’s order sends an extra wave across the field.
  w=.44+.283*sin(s*4.11)+.279*surge;
  x=5.57-5.867*s+u*w*(.56+.346*ramp(s,.54,.91));
  z=-2.477+5.865*s+.547*sin(5.17*s)+u*w*.659;
  y=1.868-.549*ramp(z,-1.573,-1.053);
  amplitude=.21+.089*surge+.048*east;
  weight=.379+.728*surge+.246*east;
 }else if(id<3.5){
  w=1.034+.52*sin(9.*s)+.319*sin(5.6*s);
  x=-4.926+.538*sin(s*4.511)+w*u;
  z=-5.821+7.297*s+.476*u*sin(4.723*s+1.231);
  y=1.872-.567*ramp(z,-1.566,-1.089);
  amplitude=1.21-.966*ramp(s,.056,.286)+.133*mound(s,.525,.121);
  weight=.996*west;
 }else if(id<4.5){
  w=1.333+.25*sin(s*11.)+.57*ramp(s,.481,.773);
  x=.318*sin(s*9.169)+u*w;
  z=-5.774+13.836*s+.71*sin(6.6*s+u)*ramp(s,.151,.736);
  y=2.416-.541*ramp(z,-1.559,-1.124)-.526*ramp(z,-.53,-.122)-1.313*ramp(z,6.53,7.035);
  amplitude=1.189-.941*ramp(s,.031,.166)+.071*sin(s*20.);
  weight=central;
 }else{
  w=.199+.269*sin(3.12*s)+.103*sin(s*18.624);
  x=8.321+.601*cos(s*5.961)+w*u;
  z=-.929+8.37*s+.186*sin(u*3.794);
  y=-.037;
  amplitude=.126-.038*s;
  weight=.946;
 }
 float edge=.047*sin(11.*u+16.*s+t*1.718)+.037*sin(34.*s+8.3*u-3.196*t);
 float head=s+.136*u*u+.035*sin(6.29*u+id)+.011*sin(21.*u+seconds*2.7);
 float rise=(1.-ramp(head,weight-.173,weight+.054))*ramp(weight,0.,.179);
 float d=1.-u*u;
 float layer=rise*sat(1.663*d);
 float swell=.291*surge*mound(s,.124+.596*surge,.117);
 float rolling=.081*sin(34.*s+1.31*u-5.393*t)+.06*sin(53.8*s+13.6*u-7.513*t);
 float h=layer*max(.001,amplitude+swell)*(.41+.53*d+ripple+rolling)+edge*layer-.012;
 h-=.106*sat(1.-layer*13.);
 height=layer;
 span=w;
 return vec3(x,y+h,z);
}
void main(){
 float id=seed.x,s=position.x,u=position.y;
 float t=seconds,velocity=1.688;
 float width,h;
 float fleck=seed.y;
 float channelLength=id>3.5&&id<4.5?16.136:8.02;
 float k=0.;
 if(id>5.5){
  // Grains left on the paving as the banks subside.
  float c=cos(seed.w*23.),a=sin(seed.w*23.);
  float scale=.063*(.517+.56*seed.z);
  vec3 p=position+scale*vec3(c*husk.x+a*husk.z*.49,husk.y*.421,c*husk.z*.49-a*husk.x);
  vShine=vec3(0.);
  vWorld=p;
  vField=vec4(id,fleck,1.,seed.w);
  vUV=vec2(0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  return;
 }
 if(fleck>.5){
  s=fract(s+t*seed.z/channelLength);
  u+=.043*sin(s*9.7+seed.w*6.28);
 }
 vec3 p=bed(id,s,u,width,h);
 vShine=vec3(0.);
 if(fleck>.5&&h>.01){
  float w,h2;
  vec3 b=bed(id,s+.007,u,w,h2);
  vec3 axis=normalize(b-p);
  vec3 side=normalize(cross(axis,vec3(.072,1.,.017)));
  vec3 up=cross(side,axis);
  float hop=fract(5.76*s+seed.w);
  float high=hop*(1.-hop)*4.;
  float spin=seed.w*7.+10.*s+4.*hop;
  float fall=abs(axis.y);
  float scale=.051*(.613+.891*seed.w);
  float scatter=seed.w>.891?1.:0.;
  float show=smoothstep(.04,.233,h)*smoothstep(.0,.012,s)*(1.-smoothstep(.961,1.,s));
  vec3 rotation=up*cos(spin)+side*sin(spin);
  vec3 transverse=side*cos(spin)-up*sin(spin);
  vec3 direction=mix(axis,normalize(axis+rotation*1.36),scatter);
  p.y+=show*(.011+.047*high+.18*fall*high+scatter*(.069+.332*high))-.026;
  p+=scale*show*(direction*husk.x+rotation*husk.y*.476+transverse*husk.z*.441);
  vShine=vec3(.63+.29*seed.w,.639+.324*high,.48*fall);
  k=seed.w;
 }
 vWorld=p;
 vField=vec4(id,fleck,h,k);
 // Include the vertical drop in the run of the current so kernels
 // stay short as they spill over the lip and down the stairs.
 vUV=vec2(u*mix(width,1.,.312),s*channelLength-.719*p.y-velocity*t-.089*surge-.07*east);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
const frag=common+`
uniform sampler2D grain;
varying vec4 vField;
varying vec3 vWorld,vShine;
varying vec2 vUV;
vec3 seedbed(vec2 q){
 vec2 cell=floor(q);
 vec2 z=fract(q)-.5;
 float r=hash(cell),f=hash(cell+7.);
 z+=.219*(vec2(r,f)-.5);
 z.x+=z.y*(r-.5)*.643;
 float radius=dot(z,z*vec2(4.93,5.928));
 float shell=1.-smoothstep(.674,1.,radius);
 float seam=1.-smoothstep(.008,.127,abs(z.x+.096*sin(z.y*6.)));
 float glint=1.-smoothstep(.0,.223,length((z+vec2(.161,-.104))*vec2(1.61,.62)));
 return vec3(shell*(.659+.441*f),seam*shell*.28,shell*glint*.908);
}
void main(){
 float k=vField.y,h=vField.z;
 if(h<.017)discard;
 vec3 n=normalize(cross(dFdx(vWorld),dFdy(vWorld)));
 float lit=.308+.347*max(0.,dot(n,normalize(vec3(-.72,1.,.47))))+.191*max(n.y,0.);
 vec3 wash=texture2D(grain,vUV*.219).rgb;
 vec3 amber=vec3(.773,.429,.083);
 vec3 light=vec3(1.,.808,.328);
 if(k<.5){
  vec2 q=vUV*vec2(13.69,7.47);
  q+=.36*vec2(sin(q.y*.579+q.x*.99),cos(q.x*.456))+.516*wash.xy;
  vec3 kernel=max(seedbed(q),seedbed(q*1.11+.557)*.636);
  if(h<.171-.158*kernel.x)discard;
  float body=lit+.319*(wash.g-.48)+.498*(wash.r-.52);
  float d=clamp(.019+1.01*kernel.x-.49*kernel.y,0.,1.);
  vec3 c=mix(vec3(.363,.169,.041),vec3(1.233,.849,.279),d);
  c*=body*mix(.632,1.043,smoothstep(.021,.53,h));
  c+=vec3(1.,.846,.534)*kernel.z*(.476+.563*lit);
  c+=vec3(.184,.088,.019)*smoothstep(.683,.967,h);
  c*=mix(.48,1.,smoothstep(-5.43,-4.59,vWorld.z));
  gl_FragColor=vec4(c,.34);
 }else{
  float gold=hash(vec2(vField.w,.242));
  float sun=dot(n,normalize(vec3(-.527,.776,.633)));
  vec3 c=mix(amber,light,gold)*(.824+.287*lit+.536*sun+.285*vShine.z);
  c+=vec3(.524,.439,.311)*smoothstep(.497,.882,sun);
  gl_FragColor=vec4(c,.33);
 }
}
`;
const eye=[1,0,0],tail=[-1,0,0],ring=[[0,-1,0],[0,0,-1],[0,1,0],[0,0,1]];
export function torrent(art,effects){
 const random=rng(731829),points=[],seed=[],husk=[],indices=[],ends={};
 function mark(s,u,k,index,piece,rate=0,tone=0){
  points.push(s,u,0);seed.push(index,k,rate,tone);husk.push(...piece);
 }
 // Lay the dormant chutes last. The renderer can stop after the breach
 // until a lock is released. Each seed has six transformed points, even
 // though its eight facets catch the light independently.
 function kernel(start){
  for(let j=0;j<4;j++){
   const a=start+2+j,b=start+2+(j+1)%4;
   indices.push(start,a,b,start+1,b,a);
  }
 }
 for(const id of [0,1,2,5,3,4]){
  const n=id===4?86:id===5?33:61,m=id===5?8:23;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const a=points.length/3,b=a+m+1;
   mark(i/n,2*j/m-1,0,id,tail);
   if(i<n&&j<m)indices.push(a,a+1,b+1,b+1,b,a);
  }
  const flakes=[1061,443,478,452,642,179][id];
  for(let i=0;i<flakes;i++){
   const s=random(),u=random(-1,1),k=random(1.477,2.088),c=random();
   const start=points.length/3;
   for(const v of [eye,tail,...ring])mark(s,u,1,id,v,k,c);
   kernel(start);
  }
  if(id===5){
   // Fans of weathered kernels on the edges of both landings.
   const r=rng(6184);
   for(const [x,y,z,rx,rz,n] of [
    [5.12,1.88,-3.17,1.843,1.283,117],[5.87,1.88,-2.14,1.528,.589,54],
    [4.76,1.34,-.192,1.874,.565,161],[5.019,1.34,.653,2.214,.689,206],
    [3.38,1.34,.827,1.038,.389,76]
   ]){
    for(let i=0;i<n;i++){
     const t=r(0,PI*2),d=Math.sqrt(r()),u=x+rx*d*Math.sin(t),v=z+rz*d*Math.cos(t);
     const start=points.length/3,scale=r(),tone=r(),h=y+.016+r(0,.026)*(1-d);
     if((u-4)**2+(v+2)**2<.238)continue; // leave the east keyhole clear
     if(u>6.437&&v>.438)continue; // open air above the dock
     for(const piece of [eye,tail,...ring]){
      points.push(u,h,v);seed.push(6,1,scale,tone);husk.push(...piece);
     }
     kernel(start);
    }
   }
  }
  ends[id]=indices.length;
 }
 const geo=new T.BufferGeometry();
 geo.setIndex(indices);
 for(const [name,v,w] of [['position',points,3],['seed',seed,4],['husk',husk,3]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(v,w));
 }
 const uniforms={seconds:{value:0},surge:{value:0},east:{value:0},central:{value:0},west:{value:0},grain:art.u?.grain||{value:null}};
 const shader=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,shader);
 mesh.name='The wave of wheat';
 mesh.frustumCulled=false;effects.add(mesh);
 return (t,view,state,flow)=>{
  const pulse=state.action==='boss'?Math.sin(PI*smooth(.112,.967,state.progress||0)):0;
  uniforms.seconds.value=t;
  uniforms.surge.value=pulse;
  uniforms.west.value=flow[1];
  uniforms.east.value=flow[2];
  uniforms.central.value=flow[0];
  geo.setDrawRange(0,flow[0]?ends[4]:flow[1]?ends[3]:ends[5]);
 };
}
