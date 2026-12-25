// VIGIL. A drowned shrine at night. The moon only draws edges: every readable
// surface is lit by a flame, the brightest one follows whoever is acting, and
// the beacon the player has come to light stays dark until they light it.
import {Forge,GLOW,METAL,WOOD,rng,arc,zero,shift} from '../../shrine/forge.mjs';
import {Mesh,PlaneGeometry,ShaderMaterial,Group} from '../../shrine/vendor/three.module.min.js';
import {hearth} from '../../v2/glassfen/beacon.mjs';
import {point} from '../../v2/glassfen/board.mjs';
import {noise as NOISE} from '../diorama/matter.mjs';

// Candles stand at the back of a tile or in a corner, never where a foot falls.
const votives=[['H1',-.02,-.4,7,.62],['I1',.05,-.42,6,.5],['B3',-.36,-.34,5,.62],['J4',.38,-.36,4,.55],
 ['A5',-.36,.0,4,.5],['G2',.0,-.42,4,.46],['K3',.36,-.36,3,.42]];
const drifting=[[-9.2,1.9],[-7.7,5.6],[2.6,7.6],[9.6,1.8],[8.9,-6.2],[-8.4,-6.6],[6.1,6.9],[-3.9,8.4],[11.4,-1.9],[-11.5,-2.4]];
const count=16;
const library=`
#define LAMPS ${count}
uniform vec4 lamps[LAMPS];
uniform float ratio;
float nFlick(int i,float t){return 1.+.07*sin(t*7.3+float(i)*2.4)+.05*sin(t*17.+float(i)*5.1);}
vec3 nHeat(float f){return mix(vec3(1.,.27,.045),vec3(1.,.70,.33),clamp(f,0.,1.));}
// Light and highlight of all flames together.
vec3 nFlames(vec3 P,vec3 n,vec3 e,float t,float polish,out vec3 shine){
 vec3 sum=vec3(0.);shine=vec3(0.);
 for(int i=0;i<LAMPS;i++){
  float w=lamps[i].w;if(w<=0.)continue;
  vec3 ray=lamps[i].xyz-P;float d2=dot(ray,ray);if(d2>30.)continue;
  vec3 l=ray*inversesqrt(d2+.0001);
  float reach=w*nFlick(i,t)*(1.-smoothstep(8.,30.,d2));
  float f=reach/(.30+d2);
  sum+=nHeat(f*1.1)*f*clamp(dot(n,l)*.8+.2,0.,1.);
  if(polish>0.)shine+=nHeat(f*2.)*f*pow(clamp(dot(n,normalize(l+e)),0.,1.),22.)*polish;
 }
 return sum;
}
vec3 nWater(vec2 q,vec3 e,vec4 seen,float wash,float line,float chop,float t){
 vec2 dir=e.xz/max(length(e.xz),.002);
 vec3 c=mix(vec3(.006,.018,.034),vec3(.020,.066,.096),smoothstep(.25,.85,wash+.12*line));
 c=mix(c,seen.rgb*vec3(.72,.80,.92),smoothstep(.02,.9,seen.a)*(.62+.10*line));
 // The moon lies on the crests, broken by the current.
 c+=vec3(.10,.17,.25)*smoothstep(.44,.72,chop+.26*line+.2*wash)*(.35+.65*wash);
 // A flame stands on the water as a long broken column towards the eye.
 float lean=length(e.xz)/max(e.y,.2);
 for(int i=0;i<LAMPS;i++){
  float w=lamps[i].w;if(w<=0.)continue;
  vec2 l=q-lamps[i].xz;
  float across=dot(l,vec2(dir.y,-dir.x))+.10*line+.42*(wash-.5),along=dot(l,dir)-lean*max(0.,lamps[i].y);
  float path=exp(-across*across*13.)*exp(-along*along*.42);
  float cut=smoothstep(.30,.62,.5+.42*sin(q.y*23.+q.x*7.+line*2.2-t*1.7)+.9*chop);
  c+=nHeat(.35+.5*cut)*path*cut*w*nFlick(i,t)*1.05;
  float pool=exp(-dot(l,l)*1.7)*w*step(lamps[i].y,1.);
  c+=nHeat(.3)*pool*.34*(.6+.5*wash);
 }
 return c;
}
vec3 nAway(vec3 c,vec2 q,float t){
 float r=length((q-vec2(.2,-.8))*vec2(.92,1.));
 float bank=mFbm(vec3(q*.21+vec2(t*.014,0.),t*.02));
 float fog=smoothstep(6.8,12.5,r+3.4*(bank-.5));
 vec3 haze=mix(vec3(.030,.058,.086),vec3(.008,.016,.032),smoothstep(10.,23.,r));
 return mix(c,haze*(.6+.8*bank),fog*.86);
}
`;
const paint=`
{
 vec3 P=world;
 float toned=dot(c,vec3(.27,.6,.13));
 bool person=figure>.5;
 // Keep the painter's broad wash. Drop most of its daylight and dry grain.
 vec3 pig=mix(c,col,person?.30:.52)/mix(.80,1.22,key);
 float grey=dot(pig,vec3(.27,.6,.13));
 vec3 cool=mix(vec3(grey),pig,person?.62:.30)*vec3(.50,.72,1.12);
 vec3 night=cool*(vec3(.19,.255,.35)*(.45+.55*up)+vec3(.44,.60,.82)*key);
 night+=vec3(.16,.26,.38)*pow(fres,2.6)*(.25+.75*sunValue)*(person?1.1:.35);
 if(person)night+=pig*vec3(.62,.58,.60);
 bool metal=abs(mode-1.)<.3||abs(mode-13.)<.3||abs(mode-15.)<.3||abs(mode-8.)<.3;
 vec3 shine,lampsLight=nFlames(P,n,eye,clockTime,metal?1.5:.10,shine);
 // A flame at arm's length must not burn a face away.
 if(person){float hot=dot(lampsLight,vec3(.27,.6,.13));lampsLight*=1./(1.+.62*hot);shine*=1./(1.+.4*hot);}
 vec3 lit=pig*lampsLight*(person?1.05:1.18);
 if(abs(mode-6.)<.3){float v=dot(texture2D(queenMap,st).rgb,vec3(.3,.58,.12));lit=texture2D(queenMap,st).rgb*(lampsLight*.42+vec3(.10,.075,.05))*(.30+1.25*v);night*=.35;}
 if(abs(mode-2.)<.3)lit=pig*(lampsLight*.75+.12*lampsLight.r);
 vec3 o=night+lit+shine*(metal?mix(vec3(1.),pig*1.6,.5):vec3(.6));
 if(abs(mode-3.)<.3)o=max(c,vec3(0.))*1.55;
 // Wet stone at the tide line takes a dark edge and a bright one.
 if(!person&&mode<.5){float wetline=1.-smoothstep(.0,.16,P.y-sea);o*=1.-.45*wetline;}
 // Whatever is far from the board belongs to the fog.
 if(!person)o=nAway(o,P.xz,clockTime);
 c=o+energy*localLight(n,world,spell,vec3(1.),2.6);
}
`;
const water=`
{
 vec3 w=nWater(q,eye,bounce,wash,line,chop,t);
 float lip=clamp(foam*(.30+.5*wash)+.8*froth+pressure*(.42+.5*tumble)+.5*wakeWave+birds+impact,0.,1.);
 vec3 shine;vec3 near=nFlames(vec3(q.x,sea,q.y),vec3(0.,1.,0.),eye,t,0.,shine);
 w=mix(w,vec3(.16,.25,.33)*(.55+.45*lit)+near*vec3(.62,.60,.55),lip*.72);
 w+=vec3(.5,.42,.16)*chime+energy*.46*exp(-1.41*length(q-spell.xz))*(1.+chop);
 gl_FragColor=vec4(nAway(w,q,t),gl_FragColor.a);
}
`;
const willow=`
{
 vec3 shine;vec3 warm=nFlames(world,n,eye,1.7,0.,shine);
 float value=dot(c,vec3(.27,.6,.13));
 vec3 dusk=mix(vec3(.040,.040,.085),vec3(.215,.085,.125),smoothstep(.05,.5,value));
 dusk+=vec3(.12,.19,.29)*direct*smoothstep(.12,.55,value)*(.35+.65*max(0.,light));
 c=dusk+c*(warm*.95+.10*warm.r);
}
`;
const falls=`
{
 vec3 shine;vec3 warm=nFlames(world,vec3(0.,.5,.86),vec3(0.,1.,0.),time,0.,shine);
 gl_FragColor.rgb=mix(vec3(.035,.085,.125),vec3(.30,.44,.55),lace)+warm*(.18+.5*lace)+energy*.42*exp(-length(world-spell)*1.32);
}
`;
const develop=`
void main(){
 vec2 v=tex*2.-1.;
 vec4 ink=texture2D(picture,tex);
 vec3 c=ink.rgb;
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  float z=texture2D(sceneDepth,tex).r,sum=0.,a=grit*6.283;
  for(int i=0;i<10;i++){
   float r=max(1.5,unitPixels*mix(.03,.30,(float(i)+.5)/10.));
   vec2 o=vec2(cos(a),sin(a))*r*pixel;a+=2.39996;
   vec2 dz=(vec2(z)-vec2(texture2D(sceneDepth,tex+o).r,texture2D(sceneDepth,tex-o).r))*depthRange;
   float s=r/unitPixels;vec2 open=dz*inversesqrt(dz*dz+s*s);
   sum+=max(0.,dot(open,1.-smoothstep(vec2(.35),vec2(.95),abs(dz)))-.12);
  }
  c*=1.-min(.62,sum*.105)*smoothstep(0.,.25,ink.a);
 }
 c=developLens(c,ink.rgb);
 // Halation. Flames bleed a red-orange ring into the dark around them.
 vec3 g1=textureLod(picture,tex,2.6).rgb,g2=textureLod(picture,tex,4.6).rgb,g3=textureLod(picture,tex,6.4).rgb;
 c+=max(g1-.62,0.)*.30+max(g2-.42,0.)*vec3(.42,.30,.22)+max(g3-.22,0.)*vec3(.44,.24,.13);
 c=1.-exp(-c*1.55);
 c=mix(vec3(dot(c,vec3(.27,.6,.13))),c,1.10);
 c=mix(c,c*c*(3.-2.*c),.22);
 c*=1.-.30*smoothstep(.4,1.8,dot(v,v));
 c+=vec3(.010,.014,.026)+(grit-.5)*.014;
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}`;

export const vigil=()=>({
 id:'vigil',air:[.008,.016,.032],sun:[-.30,.80,-.86],library,paint,water,willow,falls,develop,
 drift:`gl_FragColor.rgb*=vec3(.42,.36,.46);`,
 stand(art,shared){
  const group=new Group();art.hidden.add(group);
  const wax=new Forge(),fire=new Forge(),r=rng(4112),fixed=[];
  const candle=(p,h,w)=>{
   wax.lathe(p,[[0,w*1.25],[h*.1,w],[h,w*.92],[h+.006,w*.5]],'e6d4a8',0,8);
   fire.lathe(shift(p,0,h+.012),[[0,.010],[.022,.021],[.050,.013],[.085,.001]],k=>['ff8a1c','ffd873','fff0b8'][k],GLOW,6);
  };
  for(const [tile,x,z,n,w] of votives){
   const at=shift(point(tile),x,.0,z);
   for(let i=0;i<n;i++)candle(arc(at,i*2.4,.045*Math.sqrt(i)*1.25),r(.05,.17),r(.020,.030));
   fixed.push([...shift(at,0,.34,.10),w*1.7]);
  }
  // Paper lamps let go upstream, one for each house that kept the watch.
  const boats=drifting.map(([x,z],i)=>{
   const m=new Forge(),k=i<4?1:.8;
   m.lathe(zero,[[-.03,.10*k],[.035,.19*k],[.045,.17*k]],'4a2a1c',WOOD,8);
   m.lathe([0,.045*k,0],[[0,.10*k],[.10*k,.135*k],[.22*k,.10*k]],'f08a2a',GLOW,6);
   m.lathe([0,.265*k,0],[[0,.105*k],[.02,.11*k],[.05,.03]],'8a5a2a',METAL,6);
   const mesh=m.bake(group,art.paint,[x,0,z]);mesh.userData.stand=false;return mesh;
  });
  wax.bake(group,art.paint);const flames=fire.bake(group,art.paint);
  const u={...art.u,...shared};
  const flood=new Mesh(new PlaneGeometry(110,110),new ShaderMaterial({uniforms:u,vertexShader:`
   varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`uniform sampler2D grain,mirror;uniform vec2 viewport;uniform vec3 eye;uniform float clockTime;varying vec3 world;
   ${NOISE}${library}
   void main(){
    vec2 q=world.xz;float t=clockTime;vec2 flow=vec2(.014,-.056);
    vec3 a=texture2D(grain,q*vec2(.116,.175)+flow*t).rgb,b=texture2D(grain,q*vec2(.281,.705)-flow*t*1.58+a.r*.093).rgb;
    float wash=a.r*.54+b.g*.46,line=sin(q.y*32.+q.x*4.+a.g*24.+b.r*6.3-t*1.13);
    float chop=(a.g-.5)*.8+(b.g-.5)*.38+.211*line;
    vec2 uv=gl_FragCoord.xy/viewport,d=vec2(.033*(b.r-.5)+.003*line,.036*chop);
    vec4 seen=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+d,.002,.998));
    gl_FragColor=vec4(nAway(nWater(q,eye,seen,wash,line,chop,t),q,t),0.);
   }`}));
  flood.rotation.x=-Math.PI/2;flood.userData.stand=true;flood.renderOrder=-3;group.add(flood);
  const out=shared.lamps.value;
  return {group,tick({disc,shore}){
   const t=art.u.clockTime.value,sea=art.u.sea.value;
   flood.position.y=sea-.012;
   if(shore)shore.position.y=.60+sea;
   const lit=art.u.beacon.value;
   const list=[[hearth[0],hearth[1]+.30,hearth[2],.30+5.2*lit],[-.67,3.44,-5.42,1.5],[5.95,3.44,-2.5,1.5]];
   if(disc?.visible){
    const e=art.u.eye.value,p=disc.position;
    list.push([p.x+e.x*.62,p.y+.16,p.z+e.z*.62,1.25]);
   }else list.push([0,0,0,0]);
   list.push(...fixed);
   boats.forEach((b,i)=>{
    const [x,z]=drifting[i];
    b.position.set(x+.28*Math.sin(t*.11+i*2.1),sea+.012*Math.sin(t*1.3+i),z+.24*Math.cos(t*.09+i));
    b.rotation.y=t*.05+i;
    if(list.length<count)list.push([b.position.x,sea+.18,b.position.z,.34]);
   });
   out.fill(0);list.forEach((l,i)=>out.set(l,i*4));
   flames.scale.y=1;
  }};
 }
});
