import * as T from '../shrine/vendor/three.module.min.js';
import {rng} from '../shrine/forge.mjs';

// Hand-mixed pigment values in the model are display colours. As with the
// battle painters, write to the shared sRGB backbuffer without a second LUT.
const noise=`
float hash(vec2 p){
 vec3 r=fract(p.xyx*vec3(.1137,.1535,.0971));
 r+=dot(r,r.yzx+21.47);
 return fract((r.x+r.y)*r.z);
}
float wash(vec2 p){
 vec2 i=floor(p),k=fract(p);
 k*=k*(3.-2.*k);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),k.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),k.x),k.y);
}
`;

export function lacquer(uniforms){
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 paint,world,local,N;
 varying float tag;
 void main(){
  paint=pigment;tag=surface;
  vec4 v=modelMatrix*vec4(position,1.);
  world=v.xyz;local=position;
  N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*v;
 }`,fragmentShader:`
 uniform float flood,time;
 varying vec3 paint,world,local,N;
 varying float tag;
 ${noise}
 void main(){
  vec3 v=normalize(cameraPosition-world),n=normalize(N);
  n*=dot(n,v)<0.?-1.:1.;
  vec3 l=normalize(vec3(-.56,.78,.61));
  float linen=max(0.,dot(n,l)),edge=pow(max(0.,1.-abs(dot(n,v))),3.);
  vec2 paper=local.xy+vec2(.82,.68)*local.z;
  float vein=wash(paper*11.5),stipple=wash(paper*73.);
  float grain=wash(paper*vec2(106.,7.));
  bool metal=abs(tag-1.)<.5||tag>14.5;
  bool glaze=abs(tag-13.)<.5;
  bool wood=abs(tag-7.)<.5;
  vec3 c=paint*(.46+.51*linen+.067*n.y);
  c*=.807+.177*vein+.166*stipple;
  if(wood)c*=.79+.31*grain;
  vec3 r=reflect(-v,n);
  float spec=max(0.,dot(normalize(l+v),n));
  if(metal||glaze){
   float stripe=pow(.5+.5*sin(r.x*9.+r.y*6.+.3),6.);
   float shine=pow(spec,23.)*.49+pow(spec,95.)*.69;
   c+=vec3(1.,.83,.46)*shine;
   if(metal){
    c+=paint*(.217*stripe+.161*grain);
    c+=vec3(.37,.24,.13)*edge;
    c+=vec3(.10,.15,.17)*pow(max(0.,dot(r,normalize(vec3(.67,.31,-.53)))),6.);
    // Narrow moving reflection of a candle on the entering key.
    float wick=max(0.,1.-abs(world.z+.44*world.y+time*1.42-8.05)*2.85);
    c+=vec3(.318,.206,.118)*wick*wick*smoothstep(.39,.88,world.z);
   }else c+=vec3(.12,.18,.20)*(stripe*.55+edge);
  }else if(wood)c+=.14*paint*pow(spec,8.);
  else c*=.836+.23*vein+.086*stipple;
  float dist=distance(vec3(abs(world.x),world.yz),vec3(1.445,1.84,.537));
  float ember=1./(1.+18.*dist*dist);
  float x=abs(world.x);
  float wax=distance(world,world.x<0.?vec3(-5.19,1.43,1.422):vec3(5.266,1.338,.482));
  float glimmer=.968+.021*sin(time*7.)+.011*cos(time*13.);
  c+=vec3(1.,.428,.086)*glimmer*(ember+1./(1.+3.61*wax*wax))*(1.-.69*flood);
  c*=mix(vec3(1.071,.979,.881),vec3(1.),flood);
  // Roof overhangs and the four carved jambs occlude the fill light.
  float arch=x<1.83?2.838:2.113;
  float shade=1.-smoothstep(0.,.421,abs(world.y-arch+.092));
  float corner=max(1.-smoothstep(.088,.693,abs(x-1.445)),1.-smoothstep(.088,.69,abs(x-3.662)));
  c*=1.-(.287*shade+.243*corner)*(1.-smoothstep(-.093,.242,world.z));
  c*=.61+.39*smoothstep(-.12,.82,world.y);
  c*=.61+.39*smoothstep(-.51,.19,world.z);
  c+=vec3(.025,.133,.151)*flood*max(0.,1.-world.y*.8)*smoothstep(-.492,.054,world.y);
  c*=mix(vec3(1.),vec3(.71,.85,.99),flood);
  c+=vec3(.008,.017,.036);
  if(abs(tag-3.)<.5)c=paint*vec3(1.16,1.08,1.);
  if(world.y<-.59){
   float distToBox=max(x-4.57,abs(world.z-.58)-2.99);
   float light=4./(4.+wax*wax);
   float timber=wash(world.xz*vec2(7.5,.47)+.721*vein);
   c=(.21+light)*vec3(.366,.163,.077)*(.75+.46*timber+.11*grain);
   c*=.18+.82*smoothstep(0.,.622,distToBox);
   c*=1.-.76*flood;
  }
  float fog=smoothstep(4.75,11.5,length(world));
  gl_FragColor=vec4(mix(c,vec3(.033,.048,.082),fog),1.);
 }`});
}

export function torrent(uniforms){
 const geometry=new T.PlaneGeometry(1,1,92,104);
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
 uniform float time,flood,front;
 varying vec3 point;
 varying float crest,flow;
 void main(){
  // Bias the tessellation toward the mouth of the central channel.
  float u=uv.x*2.-1.;
  float x=u*(2.079+2.141*u*u),z=uv.y*6.69-1.34+.195*sin(3.14159*uv.y)*uv.y;
  float w=.865+.065*z+.32*smoothstep(2.18,2.7,z)+1.8*smoothstep(3.,5.,z);
  float wave=front-z+.102*sin(6.*x+time*2.1)+.045*cos(10.*x-time);
  float inside=1.-smoothstep(.77*w,1.15*w,abs(x));
  flow=flood*inside*smoothstep(-.32,.41,wave);
  crest=inside*flood*(1.-smoothstep(.014,.71,abs(wave-.07)));
  float a=sin(12.*z-time*9.+4.*x)*sin(x*10.+time*.72)+.561*cos(13.*x-4.*z+time*5.);
  float h=.025+a*.004+flow*(.397+.037*a)+crest*(.271+.12*z+.034*a);
  h+=flow*.052*cos(x*11.+time-z)*sin(6.*z-time*5.);
  point=vec3(x,h,z);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`,fragmentShader:`
 varying vec3 point;
 varying float crest,flow;
 uniform float time,flood;
 ${noise}
 void main(){
  if(point.z>3.39&&flow+crest<.052)discard;
  // Long, broken horizontal brush marks reflect the grille, glass and
  // warm lamps. The reflection stretches toward the viewer as we orbit.
  vec2 slope=normalize(cameraPosition-point).xz;
  vec2 p=point.xz*vec2(2.5,6.2);
  float swell=wash(p-vec2(.233,.73)*time);
  float ripple=wash(p*vec2(2.2,3.6)+vec2(swell*2.5,swell*4.-1.51*time));
  float ripple2=wash(p*vec2(4.4,7.8)+ripple*1.338+time*.89);
  float comb=.61*swell+.34*ripple+.22*ripple2;
  float streak=smoothstep(.697,.974,comb);
  float x=abs(point.x-(point.z-.3)*slope.x*.54+.69*(comb-.6));
  float lantern=1.-smoothstep(.045,.242,abs(x-1.45));
  float dark=1.-smoothstep(.12,.39,abs(x-1.45));
  vec3 c=mix(vec3(.016,.083,.129),vec3(.07,.318,.387),comb);
  c*=1.-.41*dark;
  c+=vec3(.97,.612,.251)*lantern*smoothstep(.224,.918,ripple);
  c+=vec3(.36,.181,.06)*lantern;
  c+=vec3(.411,.522,.55)*streak;
  c+=vec3(.048,.115,.125)*ripple2;
  c*=.49+.51*smoothstep(-.072,.872,point.z);
  if(crest+flow>.001){
   // Project the painted froth down the *face* of the wave. Sampling
   // only xz here stretches the pattern to long streaks on the last beat.
   vec2 q=vec2(point.x,point.z*.77-point.y*1.07)*5.94-vec2(.084,5.7)*time;
   float eddy=wash(q)+.31*wash(q*2.64-.87*time);
   float surf=wash(q*3.17+vec2(1.71,-2.01)*eddy);
   float lace=wash(q*9.71+eddy*3.9+surf*1.89);
   float foam=surf*.56+eddy*.43+.277*lace;
   float cell=1.-smoothstep(.022,.135,abs(lace+surf*.43-.702));
   float lip=smoothstep(.255,.89,crest);
   vec3 body=mix(vec3(.012,.078,.152),vec3(.066,.576,.611),smoothstep(.29,1.12,foam));
   body+=vec3(.121,.211,.201)*cell*lip;
   float white=smoothstep(.798,1.11,foam+.094*lip+.096*cell);
   vec3 rapids=mix(body,vec3(.897,.971,.909),white*(.51+.45*lip));
   c=mix(c,rapids,smoothstep(.017,.86,crest+.76*flow));
  }
  gl_FragColor=vec4(c,1.);
 }`});
 const mesh=new T.Mesh(geometry,material);
 mesh.frustumCulled=false;
 return mesh;
}

// Each bead follows a short ballistic arc above the crest. The clock
// determines its entire path, including birth, so a seek needs no replay.
export function spray(uniforms){
 const geometry=new T.BufferGeometry();
 const data=new Float32Array(420*3);
 const rand=rng(42791);
 for(let i=0;i<data.length;i++)data[i]=rand();
 geometry.setAttribute('position',new T.BufferAttribute(data,3));
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time,flood,front;
   varying float strength;
   void main(){
    float age=fract(time*(1.599+.8*position.z)+position.y*9.);
    float w=.744+.065*front+.32*smoothstep(2.18,2.7,front)+1.8*smoothstep(3.,5.,front);
    float x=w*(2.*position.x-1.)*(.971+.222*age);
    float z=front+(.11+.29*position.z)*age-.151+.101*sin(6.*x+2.1*time);
    float h=.371+.12*front+4.*age*(1.-age)*(.225+.382*position.z);
    vec4 p=projectionMatrix*viewMatrix*vec4(x,flood*h,z,1.);
    strength=flood*min(age,1.-age)*1.91*smoothstep(.272,1.22,p.w);
    gl_Position=p;
    gl_PointSize=clamp((5.+10.*position.y)/max(.51,p.w),1.,11.);
   }`,
  fragmentShader:`
   varying float strength;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.83,.974,.938,(1.-smoothstep(.08,.48,r))*strength);
   }`});
 const drops=new T.Points(geometry,material);
 drops.frustumCulled=false;
 return drops;
}
