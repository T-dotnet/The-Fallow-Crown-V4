import {ShaderMaterial,PlaneGeometry,Mesh,DoubleSide} from './vendor/three.module.min.js';
import {Forge,PI,sin,cos,rng,shift,blend} from './forge.mjs';

// A moving free surface covers the still, mirrored river. The shorter
// counter-current lifts on the windward sides of the stone cutwaters.
const surfaceVertex=`
uniform float time;
uniform sampler2D grain;
uniform vec3 eye;
varying vec3 world;
varying vec2 travel;
varying float swell;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 vec2 v=p.xz-vec2(.127,.967)*time;
 float bend=sin(.572*v.x+.49*v.y)*.45+.32*cos(.631*v.x-v.y);
 float a=sin(1.961*v.y+1.84*bend+.36*v.x);
 float b=cos(3.393*v.y+1.97*bend-1.42*v.x+time*1.41);
 float c=sin(.971*v.y+1.311*v.x-time*.392);
 float h=pow(max(0.,.493+.246*a+.143*b+.121*c),2.);
 float chop=texture2D(grain,vec2(.161,.227)*v).r;
 // Smooth the distant river beneath the hills while leaving the
 // windward water free to move at the edges of a wide phone view.
 float distanceBack=-dot(p.xz,normalize(eye.xz));
 float bank=1.-smoothstep(8.86,12.24,length(p.xz))*smoothstep(-.097,4.,distanceBack);
 p.y+=.083+(.016+.752*h+.216*chop)*bank;
 p.z+=.124*cos(1.961*v.y+1.84*bend+.36*v.x);
 p.x+=.088*sin(3.393*v.y+1.97*bend-1.42*v.x+time*1.41);
 world=p;swell=h;travel=v;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const surfaceFragment=`
uniform float time;
uniform sampler2D grain,mirror,atlas;
uniform vec3 eye;
uniform vec2 viewport;
varying vec3 world;
varying vec2 travel;
varying float swell;
void main(){
 vec2 p=world.xz,q=travel;
 vec3 a=texture2D(grain,q*vec2(.214,.121)).rgb;
 vec4 b=texture2D(grain,q*vec2(.432,.633)+vec2(.018,-.073)*time+.109*a.r);
 vec3 c=texture2D(grain,q*vec2(.216,.927)+vec2(-.037,.028)*time+vec2(.077*b.r,.111*a.r)).rgb;
 vec3 swatch=texture2D(atlas,(vec2(.027,.027)+.936*fract(q*vec2(.227,.386)+.081*a.r))/vec2(3.,2.)).rgb;
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 normal=normal.y<0.?-normal:normal;
 float fres=1.-clamp(dot(eye,normal),.0,1.);
 float lit=max(0.,dot(normal,normalize(vec3(-.72,.877,.32))));
 float face=lit*(.383+swell);
 float brush=.612*(b.r-.5)+.65*(a.g-.5)+.727*(c.r-.5)+.773*(swatch.g-.286);
 float ridge=.441*swell+.507*face+.632*brush;
 vec3 deep=vec3(.023,.07,.155),green=vec3(.027,.325,.364),light=vec3(.226,.608,.666);
 vec3 ink=mix(deep,green,smoothstep(.103,.692,ridge));
 ink=mix(ink,light,smoothstep(.492,.901,ridge));
 ink+=vec3(.129,.166,.201)*min(1.,fres*fres+.34*lit);
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 perturb=.018*normal.xz+.053*(b.rg-.5)+vec2(.0,.087)*(swell-.3);
 vec4 reflection=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+perturb,.001,.999));
 ink=mix(ink,reflection.rgb*vec3(.613,.841,.919),.44*reflection.a*(.37+fres));
 float band=sin(8.44*q.y+2.722*q.x+a.r*9.+b.g*4.);
 float eddy=.362*c.r+.299*b.r+.204*a.r+.081*band+.261*b.g+.617*(swatch.g-.274);
 float seam=sin(18.9*q.y+.917*q.x+16.8*c.r+8.*a.r);
 float cap=smoothstep(.409,.762,swell+.27*brush);
 float froth=smoothstep(.654,.821,eddy+.192*cap+.081*seam);
 float foam=froth*max(cap, .552*smoothstep(.145,.537,swell));
 foam+=.381*smoothstep(.729,.881,eddy-.333*abs(swell-.341));
 vec3 white=mix(vec3(.498,.751,.844),vec3(.948,.967,.931),smoothstep(.497,.817,eddy));
 ink=mix(ink,white,clamp(foam,0.,1.));
 ink+=(c.g-.5)*vec3(.107,.146,.181)+.287*(swatch-.284);
 ink+=vec3(.981,.611,.124)*smoothstep(.967,1.,seam)*smoothstep(.651,.79,c.r);
 float bank=smoothstep(8.862,12.746,length(world.xz))*smoothstep(-.097,4.,-dot(world.xz,normalize(eye.xz)));
 ink=mix(ink,vec3(.132,.223,.326),bank);
 gl_FragColor=vec4(ink,.104);
}`;

// A curling lip and a separate foaming edge for each breaker.
// Parametric strips leave the bore free to move even under an arch.
const curlVertex=`
uniform float time;
attribute vec3 pigment;
attribute float surface;
varying vec3 shade;
varying vec2 tc;
void main(){
 tc=uv;shade=pigment;
 vec3 p=position;
 float u=uv.x*11.37+surface-time*2.761;
 float v=uv.y*1.749;
 p.z+=.145*sin(u*.551)*uv.y+.127*cos(time*2.441+surface)+.133*sin(u*1.73+v);
 p.y+=.076*sin(u+v)+(.123*cos(time*3.116+surface)+.076*sin(2.813*u+5.846*v))*sin(uv.y*3.14);
 p.y*=1.-smoothstep(9.6,12.4,length(p.xz));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const curlFragment=`
uniform sampler2D grain,atlas;
uniform float time;
varying vec3 shade;
varying vec2 tc;
void main(){
 vec2 q=vec2(tc.x*1.119,tc.y-.741*time);
 vec3 a=texture2D(grain,q*vec2(.379,.444)).rgb;
 vec3 b=texture2D(grain,q*vec2(.912,.257)+a.g*.073).rgb;
 vec3 c=texture2D(grain,q*vec2(1.71,1.37)+a.rr*.19).rgb;
 vec3 colour=texture2D(atlas,(vec2(.027,.027)+.936*fract(q*vec2(.68,.84)+.121*a.r))/vec2(3.,2.)).rgb;
 float ridge=sin(77.13*tc.x+11.41*a.r+4.82*b.g+9.68*c.r);
 float mark=.527*a.r+.274*a.g+.244*b.r+.091*ridge+.593*(c.r-.5)+.617*(colour.g-.274);
 float line=tc.y-.534+.22*(a.r-.5)+.077*sin(16.34*tc.x+c.r*3.997)+.047*(colour.g-.18);
 float foam=1.-smoothstep(.017,.217,abs(line)-.36*(mark-.536));
 float flash=smoothstep(.614,.849,mark+.103*foam);
 float streak=smoothstep(.893,.982,ridge)*smoothstep(.268,.86,c.r);
 vec3 water=shade*(.488+.92*mark+.067*ridge)+.321*(colour-.277);
 vec3 wash=mix(water,vec3(.489,.694,.781),flash*.783);
 vec3 froth=mix(vec3(.48,.727,.803),vec3(1.,.992,.947),flash);
 wash=mix(wash,froth,min(1.,foam*.773+flash*.191+streak*.411));
 gl_FragColor=vec4(wash,.128);
}`;
function breaker(m,r,p,w,h,angle,fall=false){
 const n=Math.ceil(w*14),mood=r(0,19),length=fall?16:12;
 const colors=['33717a','06536a','0d5264','216379','146178','155572'];
 const u=(x,y)=>[x,y];
 const F=(x,t)=>{
  const k=sin(x*PI),a=mood+19.136*x;
  const cut=.132*sin(3.73*a)+.091*sin(a*1.7)+.073*cos(a*.838);
  const x1=(x-.5)*w+.147*sin(7*x+t*3.09+mood);
  const z1=fall?.488*t+.171*sin(PI*t)+.088*sin(a):-1.419+2.533*t+.456*sin(PI*t)+cut*.807+.196*cos(6*x);
  const y=fall?-h*t*t+.109*sin(7*x+t*4.3):.056+Math.pow(Math.max(.001,k),.48)*(h+.437*cut)*Math.pow(sin(t*PI),1.48);
  const lip=fall?.037*sin(23.3*x):cut*.476*t*t;
  return shift(p,x1*cos(angle)+z1*sin(angle),y+lip,z1*cos(angle)-x1*sin(angle));
 };
 for(let i=0;i<n;i++){
  const x=i/n,y=(i+1)/n,c=r.pick(colors);
  for(let j=0;j<length;j++){
   const a=j/length,b=(j+1)/length;
   const shade=fall?blend('33868b',c,a):c;
   m.quad(F(x,a),F(y,a),F(y,b),F(x,b),shade,mood,null,[u(x,a),u(y,a),u(y,b),u(x,b)]);
  }
 }
}
const sprayVertex=`
uniform float time;
attribute vec3 pigment;
attribute float surface;
varying float alpha;
varying vec3 shade;
void main(){
 float phase=fract(time*(1.056+.276*surface)+uv.x);
 float age=phase*2.-1.;
 vec3 p=position+vec3(uv.y*age,surface*(1.-age*age),.611*phase);
 alpha=(1.-age*age)*.937*(1.-smoothstep(9.6,12.4,length(p.xz)));
 shade=pigment;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const sprayFragment=`
varying float alpha;
varying vec3 shade;
void main(){gl_FragColor=vec4(shade,alpha);}`;
function spray(m,r,p,w,h,n){
 for(let i=0;i<n;i++){
  const a=r(-.5,.5),b=shift(p,a*w,r(-.077,.161),r(-.427,.173));
  const size=r(.004,.023),c=r.pick(['ffffff','85bcce','bee2f1','efebce']);
  const uv=[r(),r(-.429,.416)],height=h*r(.111,.918);
  m.tri(shift(b,-size),shift(b,size,-.003),shift(b,.007,size*r(1.157,2.881),-size),c,height,null,[uv,uv,uv]);
 }
}
export function torrent(ctx){
 const {art,backdrop,updates}=ctx,u=art.u,time={value:2.4};
 const base={time,grain:u.grain,atlas:u.atlas,eye:u.eye,mirror:u.mirror,viewport:u.viewport};
 const water=new Mesh(new PlaneGeometry(38,38,151,154),
  new ShaderMaterial({vertexShader:surfaceVertex,fragmentShader:surfaceFragment,uniforms:base,side:DoubleSide}));
 water.name='The old river';water.rotation.x=-PI/2;
 backdrop.add(water);
 const m=new Forge(),drops=new Forge(),r=rng(62181);
 for(const side of [-1,1]){
  const a=side>0?-.694:.608;
  for(let j=0;j<4;j++){
   const x=side*(5.72+2.594*j*cos(a)),z=(side>0?1.528:.661)+2.594*j*Math.abs(sin(a));
   const p=[x,.05,z+.842];
   breaker(m,r,p,r(2.227,3.133),r(.641,.993),a*.89);
   spray(drops,r,shift(p,0,.561),1.406,1.161,122);
   const second=shift(p,side*1.217,-.008,1.528);
   breaker(m,r,second,r(3.21,4.633),r(.617,1.149),a*.418);
   spray(drops,r,shift(second,0,.481),2.431,.764,93);
  }
  for(const [x,z,k] of [[4.8,6.311,1.44],[8.481,-1.053,1.9],[8.511,-3.471,1.438],
   [9.551,-.119,1.248],[3.58,7.916,1.659],[2.217,6.827,1.632],[1.177,8.94,1.917]]){
   const q=[side*x,0,z];
   breaker(m,r,q,k*2.09,r(.621,.989),r(-.717,.678));
   spray(drops,r,shift(q,0,.629),1.53*k,.81,108);
  }
 }
 // The fracture at the head of the avenue vents the surge through the
 // hollow deck. Foam is heaped against the sill where the jets meet.
 breaker(m,r,[-2.453,2.624,-.84],1.035,1.37,.051,true);
 breaker(m,r,[-2.621,1.326,-.129],1.012,.612,-.097);
 breaker(m,r,[-2.531,1.523,.32],1.604,.628,-.113);
 breaker(m,r,[-3.326,2.107,.351],.981,.863,-.361,true);
 spray(drops,r,[-2.512,1.867,-.061],.981,1.021,154);
 spray(drops,r,[-3.153,1.842,.536],.981,.703,139);
 for(const s of [-1,1]){
  const p=[s*.431,1.836,6.067];
  breaker(m,r,p,.812,1.663,s*.341,true);
  spray(drops,r,shift(p,0,-1.223,.361),1.266,1.393,114);
 }
 const curl=m.bake(backdrop,new ShaderMaterial({vertexShader:curlVertex,fragmentShader:curlFragment,
  uniforms:{time,grain:u.grain,atlas:u.atlas},side:DoubleSide}));
 curl.name='Water over the breach';
 const mist=drops.bake(backdrop,new ShaderMaterial({vertexShader:sprayVertex,fragmentShader:sprayFragment,
  uniforms:{time},side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}));
 mist.name='Spindrift';
 updates.push(t=>{time.value=t});
}
