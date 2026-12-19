import * as T from '../shrine/vendor/three.module.min.js';
import {rng} from '../shrine/forge.mjs';

const wash=`
float hash(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1087,.1573,.1289));
 p+=dot(p,p.zyx+16.91);
 return fract((p.x+p.y)*p.z);
}
float stain(vec2 v){
 vec2 f=fract(v),i=floor(v);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}`;

// As in the other foreground miniatures, all pigments are display colours.
// The blue opening, lanterns and warm sill travel over the metal in world
// space. The hammer marks, grain and patina stay on their own moving parts.
export function wet(uniforms){
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 paint,N,local,world;
 varying float kind;
 void main(){
  kind=surface;paint=pigment;
  local=position;N=mat3(modelMatrix)*normal;
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 varying vec3 paint,N,local,world;
 varying float kind;
 uniform float time;
 ${wash}
 void main(){
  vec3 eye=normalize(cameraPosition-world),n=normalize(N);
  if(dot(eye,n)<0.)n=-n;
  vec2 p=local.xy+vec2(.59,-.33)*local.z;
  float dark=stain(p*4.16);
  float dapple=stain(p*23.72+.73*dark);
  float wet=stain(p*vec2(82.,4.)+.47*dapple);
  float flake=stain(p*133.);
  float brush=.76+.166*dark+.137*dapple+.139*flake;
  bool metal=abs(kind-1.)<.4||kind>14.5;
  bool rope=abs(kind-4.)<.4;
  bool wood=abs(kind-7.)<.4;
  bool glass=abs(kind-13.)<.4;
  if(metal||glass){
   n=normalize(n+vec3(.027*(wet-.5),.041*(dapple-.5),.021*(flake-.5)));
  }
  vec3 key=normalize(vec3(-.715,.235,.818)),blue=normalize(vec3(.86,-.14,-.572));
  vec3 low=normalize(vec3(.476,-.75,.622));
  float edge=pow(clamp(1.-dot(n,eye),0.,1.),2.58);
  float warm=max(0.,dot(n,key)),fill=max(0.,dot(n,blue)),bounce=max(0.,dot(n,low));
  vec3 lamp=vec3(abs(world.x)-2.817,world.y+2.508,world.z+1.044);
  float wick=(.651+.054*sin(13.2*time)+.034*cos(7.1*time))/(1.+3.117*dot(lamp,lamp));
  vec3 flame=vec3(1.,.504,.192),moon=vec3(.38,.643,.889);
  vec3 light=vec3(.213,.208,.347)+vec3(.699,.617,.477)*warm+vec3(.423,.259,.149)*bounce;
  light+=moon*(.734*fill+.32*edge);
  vec3 r=reflect(-eye,n);
  vec3 c=paint*brush*light;
  if(metal||glass||rope){
   float window=pow(max(0.,dot(r,key)),14.);
   float rim=pow(max(0.,dot(r,blue)),9.);
   float oil=1./(1.+19.*abs(r.y+.464+.175*r.x));
   float slit=pow(max(0.,1.-abs(r.x+.292+.081*r.y)),17.);
   float gold=smoothstep(.12,.73,paint.r-paint.b);
   float teeth=stain(p*vec2(13.,134.)+.32*dark);
   if(metal){
    c+=paint*(.167*teeth+.134*wet-.152);
    c+=vec3(.237,.152,.052)*gold*edge;
    c+=vec3(.041,.115,.106)*(1.-smoothstep(.32,.49,dark))*(1.-warm)*gold;
    c+=flame*(.361*oil+.226*slit)*(.28+.72*gold);
   }
   if(rope)c*=.73+.353*wet+.153*flake;
   c+=(moon*(.742*rim+.231*edge)+vec3(1.,.801,.477)*(.67*window+.412*window*window))*(rope?.62:.961);
   c+=moon*.224*pow(max(0.,dot(r,normalize(vec3(-.74,.047,-1.)))),5.);
   // Fine glints moving over beads of rain. Use the local surface so
   // a reversal in mid-swing doesn't leave the water traces behind.
   float bead=stain(p*vec2(69.,14.)+vec2(0.,8.71*time));
   c+=vec3(.52,.653,.78)*smoothstep(.782,.936,wet)*smoothstep(.655,.875,bead);
  }else{
   float timber=stain(p*vec2(45.,1.71)+.78*dapple);
   c*=wood?.647+.411*timber:.596+.237*dark;
   c+=moon*.29*fill*edge;
   c*=vec3(.69,.773,.95);
  }
  // Recess the ironwork and timbers into the blue of the storm.
  // Cast brass on the lip catches light from the two vigil cups below.
  float recess=max(smoothstep(.97,1.55,-world.z),smoothstep(2.57,3.26,abs(world.x)));
  c*=mix(vec3(1.),vec3(.648,.713,.872),recess);
  if(rope)c*=vec3(.824,.842,.893);
  if(metal||glass){
   float throat=smoothstep(.183,.362,paint.r)*(1.-smoothstep(.672,.82,paint.r));
   c*=1.-.141*throat;
   c+=vec3(.046,.104,.148)*throat*edge;
  }
  c+=flame*wick*(.733+.67*paint);
  if(abs(kind-3.)<.4)c=paint;
  float shadow=smoothstep(.11,1.54,world.y);
  c*=1.-.558*shadow;
  float farWall=smoothstep(.24,1.57,-world.z)*(1.-step(.5,kind));
  c*=1.-.21*farWall;
  c*=.68+.32*smoothstep(-6.7,-3.6,world.y);
  c+=vec3(.012,.019,.046);
  c=mix(c,.813+.191*(1.-exp(-max(vec3(0.),c-.813)*5.)),step(vec3(.813),c));
  if(world.z<-8.){
   c=mix(c,vec3(.049,.091,.151),.531);
   c=mix(c,vec3(.029,.049,.097),.871*smoothstep(.2,6.2,-world.y));
   if(abs(kind-3.)<.4)c+=flame*(.186+.019*sin(local.x*5.+time*3.))*(1.-smoothstep(3.,6.,-world.y));
  }
  gl_FragColor=vec4(c,1.);
 }`});
}
export function sky(uniforms){
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,vertexShader:`
 varying vec3 ray;
 void main(){
  vec2 p=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  ray=vec3(p,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
 }`,fragmentShader:`
 uniform float time;
 varying vec3 ray;
 ${wash}
 void main(){
  vec3 v=normalize(ray);
  vec2 p=v.xy;
  vec2 q=p*vec2(4.8,14.)+vec2(time*.104,0.);
  float bank=stain(q);
  float brush=bank*.52+.316*stain(2.87*q+bank)+.129*stain(9.43*q+bank)+.035*stain(q*42.);
  vec3 c=mix(vec3(.023,.052,.12),vec3(.173,.297,.406),smoothstep(.301,.738,brush));
  vec2 moon=p-vec2(-.271,.205);
  float silver=1./(1.+25.*dot(moon,moon));
  c+=silver*vec3(.201,.235,.179)*(.52+brush);
  c+=vec3(.768,.559,.221)*(1.-smoothstep(.047,.049,length(moon)))*smoothstep(.301,.571,brush);
  c+=vec3(.206,.076,.042)*exp(-4.1*abs(p.y+.12))*(.58+brush);
  gl_FragColor=vec4(c,1.);
 }`});
 const o=new T.Mesh(new T.PlaneGeometry(2,2),m);
 o.frustumCulled=false;o.renderOrder=-2;
 return o;
}
function cloud(n){
 const g=new T.BufferGeometry(),rand=rng(n+1723),seeds=new Float32Array(n*3);
 for(let i=0;i<seeds.length;i++)seeds[i]=rand();
 g.setAttribute('position',new T.BufferAttribute(seeds,3));
 return g;
}
export function rain(uniforms){
 const g=cloud(2120);
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,vertexShader:`
 uniform float time,shutter;
 varying float glow,trail;
 void main(){
  float t=time*(.835+.293*position.z);
  float x=mod(position.x*13.-t*3.23,13.)-6.5;
  float y=mod(position.y*11.-t*10.91,11.)-7.8;
  float z=-8.2+10.91*position.z;
  vec4 p=projectionMatrix*viewMatrix*vec4(x,y,z,1.);
  float nearPlane=smoothstep(1.8,4.4,p.w);
  float roof=smoothstep(1.11,2.39,abs(z));
  glow=(.479+.415*position.z)*roof*nearPlane;
  trail=shutter*.763+.237;
  gl_Position=p;
  gl_PointSize=clamp(154.*trail/max(2.,p.w),2.,29.);
 }`,fragmentShader:`
 varying float glow,trail;
 void main(){
  vec2 q=gl_PointCoord-.5;
  float thin=1.-smoothstep(.007,.052/trail,abs(q.x+.296*q.y));
  float fade=1.-smoothstep(.054,.49,abs(q.y));
  gl_FragColor=vec4(.758,.829,.91,thin*fade*glow);
 }`});
 const rain=new T.Points(g,m);rain.frustumCulled=false;return rain;
}
// A blow releases water at the actual point of contact, in the direction
// of the hammer. Give every bead its own ballistic flight from that point.
export function spatter(uniforms){
 const g=cloud(125);
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,vertexShader:`
 uniform float since;
 uniform vec3 strike;
 varying float glow;
 void main(){
  float t=max(0.,since-.036*position.x);
  vec3 speed=vec3(sign(strike.x)*(.66+2.931*position.y),.042+1.9*position.z,4.8*(position.x-.409));
  vec3 a=strike+speed*t-vec3(.61,4.905,0.)*t*t;
  vec4 p=projectionMatrix*viewMatrix*vec4(a,1.);
  glow=smoothstep(0.,.019,t)*(1.-smoothstep(.39,.89,t));
  gl_Position=p;
  gl_PointSize=clamp((8.+26.*position.z)/max(1.,p.w),1.,9.);
 }`,fragmentShader:`
 varying float glow;
 void main(){
  float d=length((gl_PointCoord-.5)*vec2(1.,.76));
  gl_FragColor=vec4(mix(vec3(.354,.623,.799),vec3(1.,.875,.644),gl_PointCoord.x),glow*(1.-smoothstep(.11,.388,d)));
 }`});
 const drops=new T.Points(g,m);drops.frustumCulled=false;return drops;
}
