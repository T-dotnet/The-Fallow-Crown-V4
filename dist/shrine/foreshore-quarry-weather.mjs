import * as T from './vendor/three.module.min.js';
import {TAU,PI,sin,cos,rng,shift,lerp,tint,zero,arc} from './forge.mjs';
import {forge,PEAK} from './foreshore-quarry-craft.mjs';

// A wraparound sky seen from below the quarry lip. The rift in the clouds
// and the pale shafts below it stay over the eastern ridge when orbiting.
const skyVert=`
varying vec3 d;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 d=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;
const skyFrag=`
uniform sampler2D grain;
uniform float time;
uniform vec3 eye;
varying vec3 d;
void main(){
 vec2 ray=normalize(d.xz);
 if(dot(eye.xz,ray)>.021)discard;
 float lit=dot(ray,vec2(-.68892,-.72484));
 vec2 p=vec2(dot(ray,vec2(.72484,-.68892))*19.731,d.y);
 vec2 q=vec2(p.x-.513*p.y,p.y);
 vec4 f=texture2D(grain,q*vec2(.042,.12)+vec2(.0031*time,.01));
 vec4 g=texture2D(grain,q*vec2(.109,.246)+.139*f.xy);
 vec4 h=texture2D(grain,q*vec2(.639,.776)+.111*g.xy);
 float n=.461*f.r+.319*g.r+.22*h.g;
 float cloud=smoothstep(.292,.64,n+.082*f.g);
 float mark=smoothstep(.415,.529,n+.146*(h.g-.549));
 float high=smoothstep(.373,4.271,d.y+2.367*n);
 vec3 c=mix(vec3(.64,.705,.744),vec3(.094,.205,.251),high);
 c+=vec3(.827,.833,.762)*(.191*cloud+.114*mark+.145*n);
 float gap=q.x-5.144;
 float v=exp(-abs(gap)*.372)*smoothstep(-.21,.66,lit);
 float brush=.761+f.g*.156+h.b*.143;
 float shaft=smoothstep(.311,.735,texture2D(grain,vec2(q.x*.188,q.y*.012)).g);
 c+=(.639*v+.248*v*shaft)*vec3(.865,.856,.679);
 c+=(.388*v+.074)*vec3(.438,.278,.091)*smoothstep(.415,.829,h.r+g.g*f.g);
 c*=brush;
 c*=mix(vec3(1.),vec3(.229,.39,.472),smoothstep(8.,30.,d.y));
 gl_FragColor=vec4(c,0.);
}
`;
// Two continuous folds surround the cut. Carve long, pitched gullies
// from the silhouette down to the shore and leave the last snows on the
// sheltered edge of each gully. The lower range catches their shadow.
function range(m,r,near){
 const stone=near?['364356','334761','535960','4a4358','384463']:
  ['546577','586176','685e6b','6d6371','657081','696d7e'];
 const pale=['d5c6b6','e0d1bf','d6c1a8','d6cdbd','e5d6be','b0afbb'];
 const n=near?242:434,layers=near?6:9,rings=[];
 const profile=t=>{
  const q=t-.738-PI;
  const edge=sin(q)**2;
  const tooth=.403*sin(t*12)+.226*sin(t*31)+.197*cos(t*51)+.118*sin(t*97);
  const folds=1-Math.abs(cos(t*13+.49*sin(t*16)));
  return (near?2.583:4.326)+2.784*edge+.746*folds+tooth;
 };
 for(let i=0;i<n;i++){
  const t=(i+r(-.162,.159))*TAU/n,h=profile(t)+r(-.119,.114);
  const z=(near?15.469:18.202)+.482*sin(t*8)+.433*sin(t*21)+r(-.177,.194);
  const wind=.1*sin(t*4)+.034*cos(t*19);
  const ridge=.302*sin(t*61)+.115*sin(t*133)+.1*cos(t*12);
  const row=[];
  for(let j=0;j<=layers;j++){
   const k=j/layers,d=1-k,shift=sin(d*PI);
   const v=t+d*wind+.0033*r(-1,1)*shift;
   const a=z-d*2.749+(ridge+.186*r(-1,1))*shift;
   const y=h*k-.48*d+(.086*r(-1,1)+.847*ridge)*shift;
   row.push(arc(zero,v,a,y));
  }
  rings.push(row);
 }
 for(let i=0;i<n;i++){
  const a=rings[i],b=rings[(i+1)%n];
  const c=r.pick(stone),snow=r.pick(pale);
  const sunlight=profile((i+1)*TAU/n)>profile(i*TAU/n);
  for(let j=0;j<layers;j++){
   const f=(sunlight?.799:1.027)*r(.844,1.128);
   const snowline=layers-(sunlight?1:2);
   m.tri(a[j],a[j+1],b[j],tint(c,f),PEAK);
   m.tri(b[j],b[j+1],a[j+1],tint(c,f*r(.734,1.084)),PEAK);
   if(j>=snowline&&r()<.86){
    const c=lerp(a[j+1],b[j+1],r(.374,.976));
    const d=lerp(a[j],a[j+1],r(.058,.746));
    const pull=v=>[v[0]*.997,v[1]+.014,v[2]*.997];
    m.tri(pull(d),pull(c),pull(a[j+1]),snow,PEAK);
   }
  }
  if(!near){
   const top=a[layers],tip=shift(top,r(-.042,.059),r(.018,.091),r(-.048,.041));
   m.tri(tip,b[layers],a[layers-1],r.pick(pale),PEAK);
  }
 }
}
function peaks(m){
 const r=rng(88137);
 range(m,r,false);range(m,r,true);
}
function chalkDust(art){
 const r=rng(5026),v=[],j=[];
 for(let i=0;i<364;i++){
  v.push(r(-10.247,9),r(.861,9.426),r(-8.953,3.784));j.push(r(0,TAU),r(.316,1),r(.248,1));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('phase',new T.Float32BufferAttribute(j,3));
 const u={seconds:{value:0},pixels:art.u.viewport,flurry:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
  uniform float seconds,flurry;
  uniform vec2 pixels;
  attribute vec3 phase;
  varying float alpha;
  void main(){
   vec3 p=position;
   float t=seconds*phase.y;
   p.y=mod(p.y-.116*t,9.)+.476;
   p.x+=.396*sin(.516*t+phase.x)+.131*sin(phase.x*7.173+.753*t);
   p.z+=.235*cos(.53*t+phase.x);
   float vis=sin(t*1.291+phase.x)*.5+.5;
   alpha=phase.z*(.293+flurry*.548)*vis;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=clamp(phase.z*phase.z*pixels.x/352.,1.24,6.531);
  }
 `,
 fragmentShader:`
  varying float alpha;
  void main(){
   vec2 q=2.*gl_PointCoord-1.;
   gl_FragColor=vec4(1.,.876,.624,alpha*(1.-smoothstep(.08,.99,length(q))));
  }
 `});
 const points=new T.Points(geo,mat);
 points.name='Quarry dust';points.renderOrder=10;points.frustumCulled=false;
 art.hidden.add(points);
 return (time,reduce,state)=>{
  points.visible=!reduce;
  u.seconds.value=time;
  u.flurry.value=state.action==='boss'?sin(PI*(state.progress||0)):0;
 };
}
export function weather(art,paint){
 forge(art.hidden,paint,'The chalk ranges',peaks);
 if(!art.u?.grain)return ()=>{};
 const uniforms={grain:art.u.grain,time:{value:0},eye:art.u.eye};
 const sky=new T.Mesh(new T.CylinderGeometry(21.3,21.3,68,64,1,true),
  new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:skyVert,fragmentShader:skyFrag}));
 sky.name='The thaw · white shafts';sky.position.y=31.75;art.hidden.add(sky);
 const dust=chalkDust(art);
 return (time,reduce,state)=>{
  uniforms.time.value=reduce?2.4:time;
  dust(time,reduce,state);
 };
}
