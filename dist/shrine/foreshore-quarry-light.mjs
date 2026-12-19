import * as T from './vendor/three.module.min.js';
import {rng,sin,cos,TAU} from './forge.mjs';

// Mineral seams, made once with signed strokes in a repeating tile. The
// ochre inclusions and the small shadow on one lip are mipmapped together.
function calcite(){
 const n=384,r=rng(628815),data=new Uint8Array(4*n*n);
 const dab=(x,y,k,h)=>{
  const o=4*(((Math.round(y)+4*n)%n)*n+(Math.round(x)+4*n)%n);
  data[o]=Math.max(data[o],k*255);
  data[o+1]=Math.max(data[o+1],h*255);
 };
 function vein(x,y,a,len,w,depth=0){
  const count=Math.ceil(len/8);
  let u=a;
  for(let i=0;i<count;i++){
   u+=r(-.63,.63)+(a-u)*.341;
   const q=sin(u),p=cos(u),d=Math.ceil(r(5,13));
   const width=w*(1-.5*i/count)*r(.44,1);
   if(depth<2&&r()<.206)vein(x,y,u+(r()<.5?1:-1)*r(.51,1.31),len*r(.17,.56),w*.61,depth+1);
   for(let j=0;j<d;j++){
    x+=p;y+=q;
    dab(x,y,width,0);
    dab(x-q,y+p,0,width);
   }
  }
 }
 for(let i=0;i<32;i++)vein(r(0,n),r(0,n),r(0,TAU),r(31,157),r(.3,1));
 const map=new T.DataTexture(data,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}

// Same vertex program, painted atlas, light matrix, mirror and finishing
// pass as the battles. The quarry needs the softer light of a white cliff
// opposite it. This bounce is fixed in world space even as the lens turns.
const surface=`
uniform sampler2D grain,atlas,shadowInk,seams;
uniform vec3 sun,eye,flame,spell,energy,horizon;
uniform float clockTime,sea,bias,beacon,reflection;
varying vec3 world,norm,col,brush;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
float pos(float v){return clamp(v,0.,1.);}
float shadow(vec3 coord,float n){
 vec3 d=coord*.5+.5;
 if(any(greaterThan(abs(d.xy-.5),vec2(.5))))return 1.;
 float test=d.z-.00036-(1.-n)*.00086;
 vec2 k=vec2(1.05,.46)*bias;
 float s=step(test,texture2D(shadowInk,d.xy+k).r)+step(test,texture2D(shadowInk,d.xy-k).r)
  +step(test,texture2D(shadowInk,d.xy+vec2(-k.y,k.x)).r)+step(test,texture2D(shadowInk,d.xy-vec2(-k.y,k.x)).r);
 return mix(s*.25,1.,smoothstep(.48,.50,max(abs(d.x-.5),abs(d.y-.5))));
}
vec3 pigment(vec2 cell,vec2 uv){
 vec2 t=fract(uv*.5)*2.-1.;
 vec2 q=(cell+.976-abs(t)*.952)/vec2(3.,2.);
 vec2 r=sign(t)*vec2(-.952/3.,.952/2.);
 return textureGrad(atlas,vec2(q.x,1.-q.y),dFdx(uv)*r,dFdy(uv)*r).rgb;
}
vec3 lamp(vec3 n,vec3 p,vec3 power){
 vec3 q=p-world;
 float d=dot(q,q);
 return power*(.29+.76*pos(dot(n,q*inversesqrt(d+.0001))))/(1.+1.68*d);
}
void main(){
 if(reflection>.5&&world.y<sea-.015)discard;
 vec3 n=normalize(norm);
 if(dot(n,eye)<0.)n=-n;
 float fres=1.-pos(dot(n,eye));
 float ndl=pos(dot(n,sun)),sunlit=shadow(sunCoord.xyz,ndl);
 vec3 rim=normalize(vec3(.818,.696,-.419));
 vec3 bounce=normalize(vec3(.34,.79,.57));
 float bounceLight=pos(dot(n,bounce));
 float indirect=pos(dot(n,rim));
 vec2 uv=brush.xy;
 vec4 wash=texture2D(grain,uv*.59+vec2(.064,.12));
 float broad=wash.r-.5,tooth=wash.g-.5,fleck=wash.b-.5,edge=wash.a-.5;
 float key=(.081*smoothstep(-.06,.139,ndl+tooth*.153)+.919*ndl)*sunlit;
 float up=pos(n.y);
 vec3 light=vec3(.418,.436,.527)+vec3(.099,.094,.084)*up
  +vec3(.89,.661,.419)*key+vec3(.33,.282,.213)*bounceLight+vec3(.164,.176,.239)*indirect;
 float gloss=pos(dot(n,normalize(sun+eye)));
 float relief=.81;
 vec3 c;
 if(abs(mode-13.)<.25||abs(mode-12.)<.25){
  bool marble=mode>12.5;
  float cool=1.-smoothstep(-.39,.38,n.y+.31*bounceLight+.305*key);
  vec2 q=uv*(marble?vec2(1.179,.969):vec2(.739,.589))+.018*broad;
  vec3 slate=pigment(vec2(2.,1.),q*.553+col.rg*.301);
  float calc=dot(slate,vec3(.26,.65,.09))-.38;
  vec2 chips=texture2D(seams,q*.842).rg;
  float d=.213*broad+.321*tooth+.096*fleck+.569*calc+.472*edge;
  if(!marble)d+=.238*tooth+.114*broad+.505*calc+.691*edge;
  vec3 clay=col*(1.+d);
  float cloud=smoothstep(.625,.85,wash.r+.24*tooth);
  clay=mix(clay,clay*vec3(.82,.719,.65),.571*cloud);
  // A worn surface reflects white and picks up cool violet in the cuts.
  vec3 bounceColor=mix(vec3(.181,.166,.151),vec3(.064,.067,.095),cool);
  c=clay*(light+bounceColor);
  c+=vec3(.108,.105,.115)*up;
  c*=1.-.118*cool;
  c-=max(c-.67,0.)*.747;
  c=mix(c,vec3(.429,.241,.15),chips.x*.738);
  c+=vec3(.311,.286,.259)*chips.y+vec3(.118,.054,.009)*smoothstep(.64,.82,chips.x);
  if(!marble){
   float ochre=smoothstep(.486,.61,wash.g+.139*tooth+.113*tooth);
   float flint=smoothstep(.59,.769,wash.r+.427*wash.g-.089*tooth);
   c+=vec3(.039,.015,-.016)*ochre-vec3(.132,.129,.117)*flint;
   c-=vec3(.215,.164,.125)*smoothstep(.068,.44,chips.r-.197*flint);
  }
  float wet=1.-smoothstep(.018,.878,world.y-sea+tooth*.22);
  vec3 bank=c*vec3(.237,.554,.662)+vec3(.016,.106,.112);
  float caustic=sin(world.z*5.+world.x*4.+world.y*16.+2.14*tooth-clockTime*2.036);
  c=mix(c,bank+vec3(.028,.171,.194)*smoothstep(.519,.971,caustic)*wet,wet);
  c+=vec3(.134,.211,.204)*pow(gloss,12.)*.441;
  relief=1.;
 }else if(mode<.5||abs(mode-7.)<.25){
  bool wood=mode>6.;
  vec3 tile=pigment(wood?vec2(2.,0.):vec2(1.,0.),uv*(wood?vec2(1.489,.481):vec2(.677,.626))+.018*broad+col.rg*1.666);
  float d=dot(tile,vec3(.32,.54,.14))-.287;
  c=col*(.938+d*1.18+.354*tooth+.249*broad+.13*fleck+.66*edge)*light;
  c*=wood?.96:.862;
  c-=max(c-.648,0.)*.716;
  c*=.682+.318*smoothstep(.0,.32,world.y-sea+tooth*.24);
 }else if(mode<1.5){
  float gleam=pow(gloss,36.)*sunlit+.414*pow(pos(dot(n,normalize(eye+rim))),27.);
  float strip=sin(dot(n,vec3(6.,3.,4.))+.84*tooth)*.5+.5;
  float buff=smoothstep(.79,.971,strip)*.172+up*.112;
  float warm=smoothstep(.21,.57,col.r-col.b);
  vec3 base=mix(col,vec3(.402,.208,.079),smoothstep(.173,.38,-tooth-.292*broad-.389*edge)*warm*.622);
  c=base*(light+.124)*(.913+buff+.522*tooth+.242*fleck+.37*broad+.752*edge);
  c+=vec3(1.,.802,.478)*(.461*gleam+.097*pow(strip,10.)+.111*fres*fres);
  c+=vec3(.302,.107,.005)*warm*(.231+.289*sunlit);
  c+=vec3(1.,.871,.504)*smoothstep(.216,.326,tooth+.24*fleck+.41*edge)*(.17+.441*sunlit);
  c-=max(c-.86,0.)*.731;
  relief=.646;
 }else if(mode<2.5){
  c=col*(light+.058)*(1.+tooth*.291+.19*broad);
 }else if(mode<3.5){
  c=col*(1.138+.065*sin(clockTime*5.+world.x*4.));
  relief=0.;
 }else if(abs(mode-11.)<.25){
  float crests=sin(dot(world.xz,vec2(4.122,1.682))-clockTime*2.114);
  c=col*(.672+.164*crests+.21*tooth+.08*sunlit+.155*max(0.,cos(world.z*11.+clockTime*5.)));
  relief=.07;
 }else if(abs(mode-10.)<.25){
  c=col*(light+vec3(.143,.141,.129))*(.921+.183*tooth+.15*fres+.096*broad);
  c+=vec3(.16,.095,.064)*pow(gloss,12.);
  relief=.636;
 }else if(abs(mode-14.)<.25){
  vec4 q=texture2D(grain,uv*.87+vec2(.0,clockTime*.022));
  vec2 cracks=texture2D(seams,uv*.713).rg;
  c=col*(.631+.129*up+.121*bounceLight+.287*q.g+.18*tooth);
  c+=vec3(.129,.326,.421)*(.106+.39*fres+.281*sin(q.x*4.+world.z*1.78-clockTime*1.46));
  c+=vec3(.64,.931,1.)*(cracks.x+.61*cracks.y+.24*pow(gloss,12.));
  relief=.34;
 }else if(abs(mode-16.)<.25){
  if(dot(world.xz,eye.xz)>-6.82*length(eye.xz))discard;
  vec2 slope=vec2(dot(world.xz,vec2(.513,-.617))-.296*world.y,world.y);
  vec4 flint=texture2D(grain,slope*vec2(1.354,.487)+vec2(.043,.047)*tooth);
  float chip=smoothstep(.314,.74,flint.r+.48*tooth+.217*fres);
  c=col*(.687+.164*up+.103*key+.154*bounceLight+.194*tooth+.143*broad);
  c+=mix(vec3(-.059,-.04,-.029),vec3(.118,.122,.11),chip);
  c=mix(c,vec3(.308,.386,.477),.331);
  c+=vec3(.273,.216,.139)*smoothstep(.62,.752,flint.a+.219*up+.132*key);
  relief=.6;
 }else if(abs(mode-17.)<.25){
  c=col*(.977+.208*bounceLight+.581*fres*fres);
  c+=vec3(.72,.993,1.)*pow(gloss,31.);
  relief=.07;
 }else{
  c=col*(light+.071)*(1.+.281*tooth+.161*fleck+.188*broad+.326*edge);
  if(abs(mode-15.)<.25)c+=vec3(.161,.144,.171)*pow(gloss,16.);
 }
 c+=vec3(.958,.746,.414)*pow(fres,3.)*sunlit*(.048+.428*key);
 c+=lamp(n,flame,vec3(.566,.279,.075)*beacon)+lamp(n,spell,energy);
 float remote=length(world.xz);
 float mist=smoothstep(8.7,22.,remote)*.367+smoothstep(20.,36.,remote)*.528;
 vec3 air=mix(vec3(.754,.753,.751),vec3(.367,.529,.656),smoothstep(2.,16.,world.y));
 gl_FragColor=vec4(mix(c,air,mist),reflection>.5?1.:relief);
}
`;
export function quarryPaint(art){
 if(!art.paint?.vertexShader)return art.paint;
 return new T.ShaderMaterial({vertexShader:art.paint.vertexShader,fragmentShader:surface,
  uniforms:{...art.u,seams:{value:calcite()}},side:T.DoubleSide});
}
