// Water with a bottom. The tide, wakes, spells and reflections stay the
// game's own; this gives each crossing its own depth, bed and colour.
import {DataTexture,RGBAFormat,UnsignedByteType,LinearFilter,Vector4} from '../../../shrine/vendor/three.module.min.js';
import {rgb} from '../../../shrine/forge.mjs';
import {noise} from '../matter.mjs';
import {scan} from '../scans.mjs';
const linear=c=>rgb(c).map(v=>v**2.2),vec=v=>'vec3('+v.map(n=>(+n).toFixed(4)).join()+')';

// Height of the bed below, and how close the nearest bank is.
export function survey(land,{centre:[cx,cz],size:[sx,sz]}){
 const W=256,H=212,data=new Uint8Array(W*H*4),x0=cx-sx,z0=cz-sz,floor=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)floor[j*W+i]=land.floor(x0+(i+.5)/W*2*sx,z0+(j+.5)/H*2*sz);
 const reach=Math.round(.55*W/(2*sx));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  // A soft distance to the shore, for foam and the lighter shallows.
  let near=0;
  for(let b=-reach;b<=reach;b+=2)for(let a=-reach;a<=reach;a+=2){
   const u=i+a,v=j+b;if(u<0||v<0||u>=W||v>=H)continue;
   if(floor[v*W+u]>.02)near=Math.max(near,1-Math.hypot(a,b)/reach);
  }
  const q=(j*W+i)*4;data[q]=255*Math.max(0,Math.min(1,(floor[j*W+i]+.4)/1.2));data[q+1]=255*near;data[q+3]=255;
 }
 const map=new DataTexture(data,W,H,RGBAFormat,UnsignedByteType);map.minFilter=map.magFilter=LinearFilter;map.needsUpdate=true;
 return {map,frame:new Vector4(x0,z0,1/(2*sx),1/(2*sz))};
}
export function flood(material,scans,theme,{map,frame}){
 const {water,light,layers}=theme,n=v=>(+v).toFixed(3);
 material.uniforms={...material.uniforms,...scans,bedMap:{value:map},bedFrame:{value:frame}};
 delete material.uniforms.glsl;
 let s=material.fragmentShader.replace('if(toBank<0.)discard;','');
 // The Sunken Choir's older water has its own ripple, a bell's ring and a
 // tide that rolls in over the court. Keep all three; its case has corners.
 const bore=s.includes('float bore=')&&s.includes('float brass=');
 if(bore)s=s.replace('if(horizonDistance>7.64)discard;','');
 const end=s.lastIndexOf('gl_FragColor='),stop=s.indexOf(';',end)+1;
 if(end<0||!s.includes('shadowCoord'))throw Error('Diorama: missing water output');
 s=s.slice(0,end)+`
 {
  vec4 bed_=texture2D(bedMap,(p.xz-bedFrame.xy)*bedFrame.zw);
  float depth=sea-(bed_.r*1.2-.4),near=bed_.g;
  vec2 q=p.xz;
  vec2 w1=q*2.3+vec2(.11,-.17)*t,w2=q*5.7+vec2(-.16,.10)*t,w3=q*15.+vec2(.21,-.33)*t;
  float e=.045;
  #define MW(d) (.55*mNoise(vec3(w1+(d)*2.3,t*.17))+.29*mNoise(vec3(w2+(d)*5.7,t*.24))+.12*mNoise(vec3(w3+(d)*15.,t*.4)))
  float wv=MW(vec2(0.));
  vec2 slope=vec2(MW(vec2(e,0.))-wv,MW(vec2(0.,e))-wv)/e*${n(water.chop??.034)};
  // Ripples finer than a pixel would only shred the reflections.
  slope*=mix(1.,.30,smoothstep(.013,.034,length(fwidth(q))));
  slope+=.05*vec2(rip(q+vec2(.03,0.),wake)-rip(q-vec2(.03,0.),wake),rip(q+vec2(0.,.03),wake)-rip(q-vec2(0.,.03),wake));
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  float shade_=step(shadowCoord.z-.0004,texture2D(shadowInk,shadowCoord.xy).r);
  shade_=mix(shade_,1.,smoothstep(.453,.5,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5))));
  float deepness=smoothstep(.01,${n(water.fall??.19)},depth+.05*(wv-.5));
  vec2 floorAt=q*.72+slope*.55-eye.xz*.035*deepness;
  vec3 stones=pow(texture(scanColour,vec3(floorAt,S_SHORE)).rgb,vec3(2.2));
  float lum=dot(stones,vec3(.33))/${n(water.bed??.1)};
  vec3 bed=mix(${vec(linear(water.shoal))}*(.35+.65*lum),${vec(linear(water.deep))}*(.72+.28*lum),deepness);
  bed*=mix(.55,1.15,shade_);
  float net=1.-abs(mNoise(vec3(q*7.+slope*4.,t*.42))-.5)*2.;
  bed+=${vec(light.sun)}*${n(water.caustic??.045)}*pow(net,9.)*shade_*(1.-deepness);
  vec2 su=clamp(vec2(uv.x,1.-uv.y)+N.xz*vec2(.42,.55),.002,.998);
  vec4 mir=texture2D(mirror,su);
  vec3 image=pow(max(mir.rgb,vec3(0.)),vec3(2.2)),R=reflect(-eye,N);
  vec3 heaven=mix(${vec(linear(water.haze))},${vec(linear(water.sky))},smoothstep(.05,.75,R.y));
  image=mix(heaven,image,smoothstep(.05,.8,mir.a));
  float F=clamp(.10+1.25*pow(1.-clamp(dot(eye,N),0.,1.),3.2),.10,.76);
  float cat_=smoothstep(.42,.70,mFbm(vec3(q*.55+vec2(.05,-.03)*t,t*.04)));
  F=clamp(F*mix(.75,1.55,cat_),0.,.8);
  vec3 lin=mix(bed,image,F);
  vec3 H=normalize(normalize(vec3(-.84,1.,.43))+eye);
  lin+=${vec(light.sun)}*pow(max(dot(N,H),0.),420.)*shade_*${n(water.glint??1.6)};
  float ring_=rip(q,wake);
  float bubbles=mNoise(vec3(q*26.+slope*3.,t*1.1))*.6+mNoise(vec3(q*61.,t*1.7))*.4;
  float lap=near*near*(.55+.45*sin(near*17.-t*1.3+5.*wv));
  float white=clamp(${n(water.foam??.5)}*smoothstep(.45,1.,lap)+.6*ring_,0.,1.);
  white*=smoothstep(.40,.74,bubbles+.36*white);
  lin=mix(lin,${vec(linear(water.froth??'dfe6e0'))}*mix(.42,1.,shade_),white*.8);
  ${water.heat?`{
   // Clay-red water over a bed that is still being fired.
   float crack_=abs(mNoise(vec3(q*2.1+slope,3.)+.8*mNoise(vec3(q*1.1,1.)))-.5),vein=(1.-smoothstep(.0,.05,crack_))*smoothstep(.45,.75,mFbm(vec3(q*.8,t*.03)));
   lin+=vec3(1.9,.34,.03)*vein*${n(water.heat)}*(.7+.3*sin(t*.9+q.x*2.))*(1.-.5*F);}`:''}
  vec3 real=mDevelop(lin*${n(light.exposure*(water.exposure??1))});
  real+=energy*.40*exp(-1.41*length(q-spell.xz));
  ${bore?'real+=.55*brass*vec3(1.,.72,.24);white=max(white,.8*bore*smoothstep(.3,.6,bubbles));real=mix(real,vec3(.86,.92,.92),.8*bore*smoothstep(.3,.6,bubbles));':''}
  float opacity=mix(${n(water.clear??.40)},.97,smoothstep(0.,${n((water.fall??.19)*.8)},depth+.04*(wv-.5)));
  opacity=max(opacity,max(white*.9,F));
  gl_FragColor=vec4(real,opacity);
 }`+s.slice(stop);
 const main=s.lastIndexOf('void main(){');
 material.fragmentShader=s.slice(0,main)+noise+(scans.glsl??scan)+'uniform sampler2D bedMap;uniform vec4 bedFrame;\n'+(bore?'float rip(vec2 v,vec2 o){return ripples(length(v-o),clockTime);}\n':'')+s.slice(main);
 material.transparent=true;material.needsUpdate=true;
}
