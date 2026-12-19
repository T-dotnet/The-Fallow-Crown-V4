// Cold air over the mill race. Snow, sparks, candlelight and kitchen smoke
// share one depth-tested batch. Time is supplied by the world clock so the
// reduced-motion version can hold a single still without stepping a sim.
import * as T from './vendor/three.module.min.js';
import {rng,shift,rgb} from './forge.mjs';

export function winterEvening(art,parent,lights,smoke,hearth){
 const random=rng(618785),positions=[],corners=[],paint=[],data=[];
 function mark(p,id,size,color,strength,phase=random(0,1)){
  const c=rgb(color);
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   positions.push(...p);corners.push(x,y);paint.push(...c);data.push(id,size,phase,strength);
  }
 }
 for(const p of lights){
  const k=p[3]??1,at=p.slice(0,3);
  mark(at,0,.822*k,'ff9128',.673);
  mark(at,0,.367*k,'ffc857',.675);
  if(p[2]>2.77||p[0]===0){
   mark([p[0],.025,Math.max(3.21,p[2])],1,1.169,'ffae34',.708);
  }
 }
 for(const [j,p] of smoke.entries()){
  const n=j===0?18:12;
  for(let i=0;i<n;i++)mark(p,2,random(.317,.531)*(j===0?1:.71),j?'c7d3dd':'ffe4bd',j?.583:.634,(i+random(.03,.94))/n);
 }
 for(let i=0;i<588;i++){
  const p=[random(-10.68,9.34),random(5.14,8.85),random(-6.19,7.57)];
  const close=p[2]>3;
  const w=close?random(.017,.041):random(.011,.026);
  mark(p,3,w,i%3?'e8f5fb':'c4d6ef',random(.57,.987));
 }
 mark(hearth,0,1.573,'f96e11',.868);
 mark(shift(hearth,0,.012),0,.973,'ffbe36',.673);
 for(let i=0;i<38;i++)mark(shift(hearth,random(-.606,.61),-.247,.12),4,random(.011,.024),'ffe286',.853);
 for(let j=0;j<21;j++)mark([random(-8.164,7.13),random(.193,1.48),random(-6.65,-4.96)],5,random(.766,2.093),'adbde1',.314);
 const geo=new T.BufferGeometry();
 for(const [key,values,width] of [['position',positions,3],['corner',corners,2],['tone',paint,3],['mark',data,4]]){
  geo.setAttribute(key,new T.Float32BufferAttribute(values,width));
 }
 const seconds={value:0};
 const mat=new T.ShaderMaterial({
  uniforms:{seconds,grain:art.u?.grain??{value:null}},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec2 corner;
   attribute vec3 tone;
   attribute vec4 mark;
   uniform float seconds;
   varying vec4 pigment,kind;
   varying float drift;
   void main(){
    float t=seconds,id=mark.x,r=mark.y,s=mark.z,a=mark.w;
    float phase=s*6.283;
    vec3 p=position;
    vec2 size=corner*r;
    pigment=vec4(tone,0.)*a;kind=vec4(corner,id,phase);
    drift=0.;
    if(id<.5){
     size*=.994+.036*cos(t*4.8+phase)+.022*sin(t*9.237+phase*1.617);
     p.y+=.023*sin(t*4.8+phase);
    }else if(id<1.5){
     vec2 forward=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]));
     p.xz+=r*(vec2(-forward.y,forward.x)*corner.x*.611+forward*(corner.y+1.)*1.366);
     size=vec2(0.);
    }else if(id<2.5){
     float f=fract(s+t*.147);
     p+=vec3(.127*sin(f*11.24-t*.471)*f-.061*sin(2.17*t+f*7.9)*f+.934*f*f,
       2.277*f,.221*f*cos(f*8.46+t*.37));
     size*=.343+1.314*f;
     pigment=vec4(mix(tone,vec3(.753,.796,.875),f),1.)*a*smoothstep(.0,.117,f)*(1.-smoothstep(.121,1.,f));
     drift=f;
    }else if(id<3.5){
     float f=fract(s+t*(.078+1.433*r));
     float y=phase+t*(.98+2.318*r);
     p+=vec3(1.256*f+.223*sin(y)+.325*sin(1.221*y),-f*(p.y+.211),.37*cos(y*.727));
     pigment=vec4(tone,.748)*a*smoothstep(.003,.084,f)*(1.-smoothstep(.895,1.,f));
     size=mat2(cos(y),sin(y),-sin(y),cos(y))*(size*vec2(.673+.269*cos(y),1.));
    }else if(id<4.5){
     float f=fract(s+t*(.632+r*6.411));
     p+=vec3(.061*sin(f*13.+phase)+.071*f,(.64+r*13.97)*f,-.21*f);
     size*=vec2(1.,1.723);
     pigment*=smoothstep(.01,.128,f)*(1.-smoothstep(.376,.961,f));
    }else{
     p.x+=.299*sin(t*.17+phase);size.y*=.283;
     pigment=vec4(tone,.904)*a;
    }
    vec4 clip=viewMatrix*vec4(p,1.);
    clip.xy+=size;
    gl_Position=projectionMatrix*clip;
   }`,
  fragmentShader:`
   uniform sampler2D grain;
   uniform float seconds;
   varying vec4 pigment,kind;
   varying float drift;
   void main(){
    float id=kind.z,phase=kind.w,t=seconds;
    vec2 k=kind.xy;
    float d=max(0.,1.-length(k));
    vec4 c=pigment;
    if(id<.5)c*=d*d*d;
    else if(id<1.5){
     float wave=sin(k.y*49.+t*2.801+k.x*1.759)+.418*sin(k.y*141.-t*3.86+phase);
     float line=exp(-abs(k.x+.152*wave)*4.556)*smoothstep(.48,1.277,wave);
     c*=line*max(0.,1.-k.y*k.y);
    }else if(id<2.5||id>4.5){
     vec2 uv=.193*k+vec2(.143*phase-.036*t,drift-.063*t);
     vec3 dust=texture2D(grain,uv).rgb;
     float cloud=smoothstep(.157,.803,dust.g*.723+dust.r*.277);
     c*=d*d*(.319+.984*cloud);
    }else{
     float f=abs(k.x)+abs(k.y);
     c*=1.-smoothstep(.291,1.072,f);
    }
    gl_FragColor=c;
   }`
 });
 const mesh=new T.Mesh(geo,mat);
 mesh.name='Flour dust, river lights and first snow';mesh.renderOrder=5;mesh.frustumCulled=false;
 parent.add(mesh);
 return t=>{seconds.value=t};
}
