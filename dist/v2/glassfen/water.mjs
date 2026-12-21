import {reflectedLight} from '../../shrine/stonework.mjs';
import * as T from '../../shrine/vendor/three.module.min.js';
import {clamp,smooth,mix} from '../../shrine/forge.mjs';
import {cells,cell,seaLevels} from './board.mjs';

// The tide may be held by the rune. Always interpolate from the actual
// previous level, including low → low and an early return from mid-tide.
export function level(state,clip,reduce=false){
 const prev=seaLevels[state?.tide]??seaLevels[0];
 const e=clip?.event;
 if(e?.kind!=='tide')return prev;
 const next=seaLevels[e.tide]??prev;
 if(reduce)return next;
 const p=clamp(clip.progress);
 const onset=next===seaLevels[2]?smooth(.014,.56,p):
  prev===seaLevels[2]?smooth(.44,.996,p):smooth(.038,.939,p);
 return mix(prev,next,onset);
}

// A compact survey of the real tile edges keeps the tide-line attached to
// the asymmetrical board through every orbit. The two gaps stay dynamic.
function shoreline(){
 const n=192,m=144,shore=new Uint8Array(n*m);
 const dry=cells.filter(c=>c.kind!=='water'&&c.glyph!=='=');
 for(const tile of dry){
  const ix=Math.round((tile.x+8)*12),iz=Math.round((tile.z+6)*12);
  for(let i=ix-15;i<ix+15;i++)for(let j=iz-15;j<iz+15;j++){
   const dx=Math.max(0,Math.abs(i+.5-ix)-5.73),dz=Math.max(0,Math.abs(j+.5-iz)-5.73);
   const id=j*n+i;
   shore[id]=Math.max(shore[id],Math.round(255*Math.max(0,1-Math.sqrt(dx*dx+dz*dz)/9)));
  }
 }
 const map=new T.DataTexture(shore,n,m,T.RedFormat);
 map.magFilter=map.minFilter=T.LinearFilter;
 map.needsUpdate=true;
 return map;
}

const vertexShader=`
uniform mat4 sunMatrix;
varying vec3 world,shade;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 shade=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 gl_Position.z=max(gl_Position.z,-.999*gl_Position.w);
}`;
const fragmentShader=`
uniform float detailTier;
${reflectedLight}
uniform sampler2D shore,grain,mirror,shadowInk;
uniform vec3 horizon,energy,spell,eye;
uniform float waterTime,sea,pulse,crest,depth,beacon;
uniform vec2 viewport,wake,bridges,egret;
uniform vec3 splash,voice;
varying vec3 world,shade;
float band(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
float wave(float x,float time){
 return band(cos(27.*x-4.47*time)-1.,.232)*(1.-smoothstep(.037,.82,x));
}
float block(vec2 v,vec2 size){
 vec2 p=abs(v)-size;
 return length(max(p,0.))+min(0.,max(p.x,p.y));
}
void main(){
 vec2 q=world.xz;
 vec2 dir=eye.xz/max(length(eye.xz),.002);
 float farBank=dot(-dir,q);
 if(farBank>7.72)discard;
 float t=waterTime;
 // The current parts around an island and curls downstream of the weirs.
 vec2 flow=vec2(.014,-.056-.015*depth);
 vec3 a=texture2D(grain,q*vec2(.116,.175)+flow*t).rgb;
 vec3 b=texture2D(grain,q*vec2(.281,.705)-flow*t*1.58+a.r*.093).rgb;
 float wash=a.r*.54+b.g*.46;
 float line=sin(q.y*32.+q.x*4.+a.g*24.+b.r*6.3-t*1.13);
 float chop=(a.g-.5)*.8+(b.g-.5)*.38+.211*line;
 float edges=texture2D(shore,q/vec2(16.,12.)+.5).r;
 float stone=(1.-edges)*.75;
 vec2 crossway=q-vec2(0.,2.);
 float deck=block(crossway,vec2(2.48,.491));
 float planks=block(crossway-vec2(-1.,0.),vec2(.501,.499));
 float other=block(crossway-vec2(1.,0.),vec2(.501,.499));
 deck=max(deck,max((-planks-1.)+bridges.x,(-other-1.)+bridges.y));
 float below=1.-smoothstep(-.012,.025,deck);
 float sub=below*smoothstep(.204,.238,sea);
 float pier=length(vec2(mod(q.x,1.)-.5,abs(crossway.y)-.522))-.056;
 if(abs(q.x)>2.558)pier=9.;
 float lip=crest+(.102*sin(q.x*4.74+t*.79)+.23*(wash-.5))-q.y;
 if(below>.94&&lip<-.042)discard;
 float froth=band(lip,.241)*below;
 float shoreDist=min(stone,min(pier,deck+1.6*sub));
 float foam=1.-smoothstep(.009,.183,shoreDist+.185*(wash-.49)+.035*line);
 vec2 falls=q-vec2(1.47,-.047);
 float basin=min(length(q-vec2(-.22,-.12)),min(length(falls*vec2(.82,1.)),length(q-vec2(2.13,-.08))));
 float pressure=1.-smoothstep(.09,.569,basin+.25*(wash-.5));
 float tumble=band(sin(basin*25.+b.g*4.-3.1*t)-1.,.286);
 float wakeWave=wave(length(q-wake),t);
 vec2 perch=q-egret;
 float birds=.31*wave(length(perch),.71*t)+.21*wave(length(perch+vec2(.593,-.16)),.66*t+.32);
 float k=splash.z;
 float impact=band(length(q-splash.xy)-k*.924,.105)*sin(k*3.141592);
 float chime=band(length(q-voice.xy)-voice.z*6.92,.201)*sin(voice.z*3.141592);
 float glint=smoothstep(.249,.476,chop+.26*(b.b-.42)+.046*pressure);
 vec2 d=vec2(.033*(b.r-.5)+.003*line,.036*chop+.013*(impact+wakeWave+chime));
 vec2 uv=gl_FragCoord.xy/viewport;
 vec4 bounce=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+d*(1.+pressure),.002,.998));
 float lit=step(shade.z-.0005,texture2D(shadowInk,shade.xy).r);
 lit=mix(lit,1.,smoothstep(.425,.49,max(abs(shade.x-.5),abs(shade.y-.5))));
 vec3 teal=vec3(.018,.19,.220);
 vec3 pool=mix(vec3(.011,.072,.126),vec3(.067,.486,.46),smoothstep(.154,.984,wash+.263*chop));
 pool=mix(pool,teal,.25*(1.-lit));
 float caustic=abs(sin(t*.9+q.y*16.+a.r*13.+q.x*2.9)+.65*cos(q.x*11.+b.g*4.7-t*.61));
 pool+=vec3(.058,.142,.127)*(glint+.34*band(caustic,.123));
 vec3 blue=mix(vec3(.013,.054,.093),vec3(.038,.253,.259),a.r*.79+wash*.27+.15*line);
 float channel=smoothstep(5.5,15.,length(q)+chop);
 vec3 c=mix(pool,blue,channel);
 c*=.802+.198*lit;
 vec3 reflected=bounce.rgb*vec3(.89,.961,.95)+vec3(.041,.085,.092);
 c=mix(c,reflected,smoothstep(.033,.91,bounce.a)*(.47+.087*line-.126*pressure));
 // Vertical passages of gold use the same noise as the cobalt wash.
 float bank=dot(q,vec2(dir.y,-dir.x));
 float streak=pow(max(0.,cos(bank*1.69+.14*q.y+.27*line)),8.);
 float leaf=smoothstep(.45,.720,b.b+.163*wash)*glint;
 float gilt=leaf*(.37+.52*streak+.14*lit)+channel*streak*(.149+.274*glint);
 // A narrow wake of gold catches the amber fire on the east landing.
 // The reflected path follows the eye through a full orbit.
 vec2 lamp=q-vec2(5.36,2.35);
 float across=dot(lamp,vec2(dir.y,-dir.x));
 float along=dot(lamp,dir);
 float lantern=band(across+.189*line+.761*(a.r-.5),.69+.057*abs(along))*
  smoothstep(.44,1.52,along)*(1.-smoothstep(2.84,8.35,along));
 float spark=smoothstep(.448,.554,.6*b.g+.4*a.g+.162*line);
 float gold=gilt+lantern*(.258+1.68*spark)*(.401+.66*beacon);
 if(detailTier>0.){
  // Follow the millrace. Leave the foot of the falls, tidal warnings,
  // sunken mosaic and the distant band of gold untouched.
  float water=(1.-smoothstep(4.91,6.88,farBank))*(1.-pressure)*(1.-below);
  float warmth=smoothstep(.29,.84,.63*streak+lantern);
  c=waterGlaze(c,q,vec2(a.g,b.r),chop,bounce.a,lit,water,warmth,t);
  gold/=1.+water*min(detailTier,1.)*.24*gold;
 }
 c+=vec3(1.,.566,.113)*gold;
 // The incised sun on a drowned arch shows between strokes of reflected sky.
 vec2 shrine=(q-vec2(2.72,4.24))+d*2.7;
 float rr=length(shrine);
 if(rr<1.17){
  float angle=atan(shrine.y,shrine.x);
  float tile=band(rr-.86,.055)+band(rr-.985,.019)+band(rr-.34,.024);
  float crown=band(rr-.574-.196*cos(angle*8.),.039);
  c=mix(c,vec3(.837,.517,.146),min(1.,crown+tile)*spark*.48*(.62+.31*line));
 }
 vec3 lace=mix(vec3(.247,.599,.658),vec3(.87,.981,.956),clamp(wash+.28*line,.0,1.));
 float milk=clamp(foam*(.36+.316*wash)+.53*froth+pressure*(.47+.46*tumble)+.39*wakeWave+birds+impact,0.,1.);
 c=mix(c,lace,milk);
 c+=vec3(.72,.613,.222)*chime+energy*.46*exp(-1.41*length(q-spell.xz))*(1.+chop);
 c+=vec3(.035,.076,.084)*pulse*band(crossway.y,.68);
 c=mix(c,horizon*.81,smoothstep(5.64,7.64,farBank)*.96);
 gl_FragColor=vec4(c,(1.-sub*.524*(1.-.7*milk))*(1.-smoothstep(6.98,7.72,farBank)));
}`;

export function water(art){
 if(!art.water?.material)return {tick(){},dispose(){}};
 const mesh=art.water,original={geometry:mesh.geometry,material:mesh.material,renderOrder:mesh.renderOrder};
 const map=shoreline();
 const U=value=>({value});
 const u={...art.u,shore:U(map),waterTime:U(0),crest:U(8),pulse:U(0),depth:U(0),
  splash:U(new T.Vector3()),voice:U(new T.Vector3()),bridges:U(new T.Vector2()),egret:U(new T.Vector2(-1.73,3.98))};
 u.bridgeSplash=u.splash;
 const geometry=art.illumination?.basin(art)??new T.PlaneGeometry(126,126,24,24);
 const material=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,transparent:true,depthWrite:true});
 mesh.material=material;mesh.geometry=geometry;mesh.renderOrder=-2;
 function tick(time,reduce,state,clip){
  const e=clip?.event,k=reduce?+(clip?.progress>=.5):clamp(clip?.progress??0),sea=art.u.sea.value;
  u.waterTime.value=time;
  u.depth.value=clamp((sea-.032)/.244);
  u.pulse.value=0;u.crest.value=8;
  if(!reduce&&e?.kind==='tide'){
   u.pulse.value=Math.sin(k*Math.PI);
   if(e.tide===2)u.crest.value=mix(1.178,2.994,smooth(.238,.904,k));
   else if(state?.tide===2)u.crest.value=mix(2.994,1.174,smooth(.093,.75,k));
  }
  const action=id=>{
   if(e?.to===id&&e.kind==='break')return smooth(.184,.586,k);
   if(e?.to===id&&e.kind==='repair')return 1-smooth(.294,.777,k);
   return state?.broken?.includes(id)?1:0;
  };
  u.bridges.value.set(action('E6'),action('G6'));
  const splash=u.splash.value,voice=u.voice.value;
  splash.set(-20,-20,0);voice.set(-20,-20,0);
  const c=cell(e?.to);
  if(!c||reduce)return;
  if(e.kind==='break'||e.kind==='repair')splash.set(c.x,c.z,clamp((k-.164)/.824));
  if(e.kind==='ring')voice.set(c.x,c.z,clamp((k-.13)/.87));
 }
 function dispose(){
  if(mesh.material===material)Object.assign(mesh,original);
  geometry.dispose();map.dispose();material.dispose();
 }
 return {mesh,tick,dispose};
}
