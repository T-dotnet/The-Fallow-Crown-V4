// Meltwater in the weir. A low sheet of reflected blue enamel rides on
// the game's mirror. The short counter-waves curl back from each pier.
import * as T from './vendor/three.module.min.js';
import {PI,rng,rgb,sin} from './forge.mjs';

const riverVert=`
uniform float seconds,pressure;
uniform mat4 sunMatrix;
varying vec3 world,shadow;
varying vec4 wash;
void main(){
 float t=seconds;
 vec2 p=position.xz;
 vec2 q=vec2(p.x,p.y-1.349*t);
 float side=abs(p.x);
 float eddy=exp(-abs(side-2.586)*1.12)*smoothstep(.831,2.822,p.y);
 eddy+=exp(-abs(side-7.71)*1.17);
 float river=1.-smoothstep(9.6,13.07,length(p));
 float east=smoothstep(6.88,8.35,p.x)*(1.-smoothstep(-2.51,.614,p.y));
 float pitch=sin(q.x*.961+q.y*1.392)*.38+sin(q.y*4.716+p.x*1.423+t*2.293)*.21;
 float a=sin(4.31*q.y+q.x*1.301+1.316*sin(q.x*1.766+q.y*.763)+pitch);
 float b=sin(6.633*q.y-q.x*3.961+3.478*t+1.04*cos(p.x*1.256+q.y*1.038));
 float c=sin(2.449*q.y+q.x*.663+1.342*t+.782*sin(5.18*p.x+q.y));
 float swell=smoothstep(-.78,.926,.511*a+.314*b+.357*c);
 float ring=length(vec2(mod(side+.966,2.0)-1.,mod(p.y-.525,2.441)-1.22));
 float returnWave=sin(ring*9.41-4.1*t);
 float crest=swell*swell*(.271+.171*eddy+.241*east+.089*pressure);
 float h=.041+crest+.079*returnWave*eddy+.024*sin(p.x*16.36+q.y*9.);
 vec3 v=vec3(p.x+.052*a,river*h,p.y+.131*c+.057*pitch+.112*crest);
 world=v;
 wash=vec4(crest,eddy,river,east);
 shadow=(sunMatrix*vec4(v,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`;
const riverFrag=`
uniform sampler2D grain,mirror,shadowInk;
uniform float seconds;
uniform vec2 viewport;
uniform vec3 eye;
varying vec3 world,shadow;
varying vec4 wash;
float sat(float v){return clamp(v,0.,1.);}
void main(){
 float t=seconds,crest=wash.x,eddy=wash.y,river=wash.z;
 vec2 q=world.xz-vec2(.075,.988)*t;
 vec4 brush=texture2D(grain,q*vec2(.176,.349)+.074*sin(q.y*.64));
 vec4 scratch=texture2D(grain,q*vec2(.472,1.437)+.101*brush.rg+vec2(.067,-.237)*t);
 vec4 dabs=texture2D(grain,q*vec2(.867,3.019)+.317*brush.g+.149*scratch.r);
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 n=n.y<0.?-n:n;
 float day=step(shadow.z-.0004,texture2D(shadowInk,shadow.xy).r);
 day=mix(day,1.,smoothstep(.443,.51,max(abs(shadow.x-.5),abs(shadow.y-.5))));
 float sunlight=sat(dot(n,normalize(vec3(-.84,1.,.43))));
 float fres=1.-sat(dot(eye,n));
 float hue=.51*brush.r+.41*scratch.g+.1*dabs.r;
 float nib=sin(19.72*q.y+2.62*q.x+brush.r*17.24+scratch.r*7.63+dabs.g*4.12);
 vec3 ink=mix(vec3(.019,.046,.138),vec3(.039,.319,.481),sat(.23+.81*hue+crest*.97-.67*fres));
 ink*=.719+.419*sunlight+.121*nib;
 ink+=vec3(.071,.231,.226)*smoothstep(.25,.854,hue+crest)*sunlight;
 vec2 uv=gl_FragCoord.xy/viewport;
 vec4 gild=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+.043*n.xz+.057*(brush.rg-.5),.002,.998));
 ink=mix(ink,gild.rgb*vec3(.636,.796,.969)+.106*ink,gild.a*(.176+.396*fres));
 ink*=.616+.395*day;
 // Parallel gouache strokes break into lichen-like patches just behind
 // each lip. The reverse side of a wave is darker turquoise.
 float foam=.36*scratch.r+.435*scratch.g+.193*dabs.r+.183*dabs.g+.126*nib;
 float churning=smoothstep(.62,1.06,foam+.382*crest+.076*eddy+.06*wash.w);
 float cap=smoothstep(.229,.494,crest+(foam-.51)*.278+.084*eddy);
 float lip=smoothstep(.744,.983,foam+.261*crest);
 float lace=sat(.49*churning+cap*1.023+lip*.479);
 vec3 cloud=mix(vec3(.473,.792,.876),vec3(.996,.989,.917),smoothstep(.391,.889,foam));
 ink=mix(ink,cloud*(.742+.237*day),lace);
 float glint=smoothstep(.973,.998,nib)*smoothstep(.658,.861,hue+.093*dabs.r);
 ink+=vec3(1.,.633,.281)*glint*(.261+.671*day);
 ink=mix(vec3(.251,.281,.47),ink,.226+.774*river);
 gl_FragColor=vec4(ink,.173);
}`;
function water(art,parent,seconds,pressure){
 const u=art.u||{},empty={value:null};
 const shader=new T.ShaderMaterial({vertexShader:riverVert,fragmentShader:riverFrag,side:T.DoubleSide,
  uniforms:{seconds,pressure,sunMatrix:u.sunMatrix||empty,grain:u.grain||empty,mirror:u.mirror||empty,
   shadowInk:u.shadowInk||empty,eye:u.eye||empty,viewport:u.viewport||empty}});
 const sheet=new T.PlaneGeometry(26.4,26.4,164,162);
 sheet.rotateX(-PI*.5);sheet.translate(0,.1,0);
 const mesh=new T.Mesh(sheet,shader);mesh.name='Meltwater and whitecaps';mesh.renderOrder=2;
 parent.add(mesh);
}
const sprayVert=`
uniform float seconds,pressure;
attribute vec4 mark;
attribute vec3 tone;
attribute vec2 corner;
varying vec4 ink;
varying vec3 uvw;
void main(){
 float t=seconds,id=mark.x,w=mark.y,r=mark.z,s=mark.w;
 float phase=6.283*r;
 vec2 surface=corner*w;
 vec3 p=position;
 float age=0.;
 if(id<.5){
  // White foam thrown off the arch and the bows.
  age=fract(r+t*(.784+.285*s));
  p+=vec3(.326*cos(phase)*age,s*(1.-pow(abs(2.*age-1.),2.))+.043*sin(phase+t),.538*age);
  ink=vec4(tone,.928)*(.834+.166*s)*sin(age*3.14159);
  surface*=vec2(.743,.883+.307*age);
  surface.x+=.415*cos(phase)*surface.y;
 }else if(id<1.5){
  // Steam climbs warmer than the mist above the thaw.
  age=fract(r+t*(.186+.031*s));
  p+=vec3(.133*sin(t*1.162+phase)+age*age*(.871+.163*s),age*(1.021+.916*s),.219*cos(age*7.+phase));
  surface*=.477+age*.897;
  ink=vec4(mix(tone,vec3(.902,.926,.984),age),.936)*smoothstep(.0,.11,age)*(1.-smoothstep(.17,.966,age))*.741;
 }else if(id<2.5){
  // Reflected lanterns and the smoke of the counting house.
  surface*=.949+.097*cos(phase+3.179*t)+.024*sin(t*8.109);
  ink=vec4(tone,0.)*s;
 }else{
  age=fract(r+t*(.188+.089*s));
  p+=vec3(.381*age+.176*age*sin(t*1.78+phase),age*(1.833+1.164*s),.201*cos(t*.847+phase));
  surface*=vec2(1.,.436);
  ink=vec4(tone,.74)*sin(age*3.14159);
 }
 uvw=vec3(corner,id);
 vec4 v=viewMatrix*vec4(p,1.);
 v.xy+=surface;
 gl_Position=projectionMatrix*v;
}`;
const sprayFrag=`
uniform sampler2D grain;
uniform float seconds;
varying vec4 ink;
varying vec3 uvw;
void main(){
 float d=max(0.,1.-length(uvw.xy));
 float id=uvw.z;
 float alpha=d;
 if(id<.5)alpha=.756*smoothstep(.126,.71,d);
 else if(id<1.5){
  vec3 c=texture2D(grain,uvw.xy*.21+vec2(.093,-.206)*seconds).rgb;
  alpha=d*d*(.53+.789*smoothstep(.301,.843,c.r*.513+c.g*.529));
 }else if(id<2.5)alpha=d*d*d;
 else alpha=1.-smoothstep(.373,.97,abs(uvw.x)+abs(uvw.y));
 gl_FragColor=ink*alpha;
}`;
function spray(art,parent,seconds,pressure){
 const r=rng(3991),points=[],corners=[],paint=[],mark=[];
 function blow(p,id,w,c,s,phase=r()){
  const tone=rgb(c);
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   points.push(...p);corners.push(x,y);paint.push(...tone);mark.push(id,w,phase,s);
  }
 }
 for(const [x,z,n,s] of [[-8.095,4.629,53,.422],[7.95,3.881,71,.623],[8.014,-3.14,141,.929],
  [-8.216,-3.901,44,.653],[-3.427,1.461,109,.692],[3.491,1.431,143,.831],
  [-2.633,3.895,63,.549],[2.637,4.019,68,.669],[-1.126,6.51,39,.646],[1.112,6.54,44,.639]]){
  for(let i=0;i<n;i++)blow([x+r(-.761,.696),r(.018,.178),z+r(-.466,.659)],0,r(.012,.049),r.pick(['9bcfe0','efefe1','c0edec','ffefd9']),s*r(.247,1.113));
 }
 const steam=[[4.506,2.071,-4.779,17,.719],[6.683,2.052,-4.617,21,.893],[7.856,.24,-3.092,28,.722],[-8.259,.176,-1.928,14,.976],
  [-8.926,.217,4.411,13,.291],[4.149,.049,1.851,10,.342],[-3.668,.079,1.761,9,.282],[-8.936,3.781,-7.649,23,1]];
 for(const [x,y,z,n,s] of steam){
  for(let i=0;i<n;i++){
   const p=[x+r(-.225,.25),y+r(-.091,.089),z+r(-.18,.18)];
   blow(p,1,r(.427,.762)*(.641+s*.571),y>1?'ffe0b9':'c9dfef',s,(i+r())/n);
  }
 }
 for(const [x,y,z,w] of [[-7.488,2.019,.291,1.211],[-6.56,2.316,-.19,.906],[-8.069,1.72,-5.841,1.367],[9.171,1.761,-5.841,1.251],[5.715,2.472,-4.71,1.437]]){
  blow([x,y,z],2,w,'f88228',.531);
  blow([x,y,z],2,w*.463,'ffbf53',.539);
 }
 for(let i=0;i<161;i++)blow([r(3.393,7.756),r(1.438,2.436),r(-5.141,-.659)],3,r(.008,.028),'ffcf59',r());
 const geo=new T.BufferGeometry();
 for(const [name,v,w] of [['position',points,3],['corner',corners,2],['tone',paint,3],['mark',mark,4]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(v,w));
 }
 const mat=new T.ShaderMaterial({vertexShader:sprayVert,fragmentShader:sprayFrag,uniforms:{seconds,pressure,grain:art.u?.grain||{value:null}},
  transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 const mesh=new T.Mesh(geo,mat);mesh.name='Steam, spray and chaff';mesh.renderOrder=6;mesh.frustumCulled=false;parent.add(mesh);
}
export function river(art,parent){
 const seconds={value:0},pressure={value:0};
 water(art,parent,seconds,pressure);spray(art,parent,seconds,pressure);
 return (t,_view,state,flow)=>{
  seconds.value=t;
  pressure.value=.218*flow[2]+.591*flow[0]+(state.action==='boss'?sin(PI*(state.progress||0)):0);
 };
}
