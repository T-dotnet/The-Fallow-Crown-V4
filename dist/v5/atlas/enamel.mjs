// Opaque, two-sided, vertex-painted relief. The hatching is in model
// space so the pigment stays on the carving while the camera travels.
import {ShaderMaterial,DoubleSide,Vector3,Vector4,Matrix4} from '../../shrine/vendor/three.module.min.js';
const engraving=`
 float grain(vec2 p) {
  vec3 k=fract(vec3(p.xyx)*vec3(.1093,.1191,.0973));
  k+=dot(k,k.yzx+31.32);
  return fract((k.x+k.y)*k.z);
 }
 float noiseOf(vec2 p) {
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(grain(i),grain(i+vec2(1,0)),u.x),
   mix(grain(i+vec2(0,1)),grain(i+1.),u.x),u.y);
 }
 float rule(float d,float w) {
  return 1.-smoothstep(w,w+max(.001,fwidth(d)),abs(d));
 }
`;
// This pass is cached for the whole district. It is shared by moving
// water and dry land so each tree casts a shadow into the same harbour.
const shadows=`
 uniform mat4 sun;
 uniform sampler2D reliefDepth;
 uniform float pixel;
 float occlusion(vec3 p,float slope){
  vec3 hit=(sun*vec4(p,1.)).xyz*.5+.5;
  float limit=max(abs(hit.x-.5),abs(hit.y-.5));
  if(limit>.49)return 1.;
  float z=hit.z-.00025-pixel*1.3*(1.-slope);
  float shade=0.;
  for(int i=0;i<5;i++){
   vec2 offset=vec2(cos(2.4*float(i)),sin(2.4*float(i)))*sqrt(float(i))*.61*pixel;
   shade+=smoothstep(-.00011,.00011,texture2D(reliefDepth,hit.xy+offset).x-z);
  }
  return .2*shade;
 }
`;
export function paints(){
 const seconds={value:0},marks={value:Array.from({length:12},()=>new Vector4(0,0,0,0))};
 const sun={value:new Matrix4()},reliefDepth={value:null},pixel={value:0};
 const lighting={sun,reliefDepth,pixel};
 const tide={value:new Vector3(.055,.243,.288)};
 const surface=new ShaderMaterial({side:DoubleSide,uniforms:{seconds,...lighting},
  vertexShader:`
   attribute vec3 pigment;
   attribute float surface;
   varying vec3 N,C,P;
   varying float kind;
   void main(){
    C=pigment;kind=surface;
    N=normalize(mat3(modelMatrix)*normal);
    P=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   uniform float seconds;
   varying vec3 N,C,P;
   varying float kind;
   ${engraving}
   ${shadows}
   void main(){
    vec3 eye=vec3(0.,.62099,.78382);
    vec3 n=normalize(N);
    if(dot(n,eye)<0.)n=-n;
    vec3 ray=normalize(vec3(-.78,1.,.51));
    vec3 glint=normalize(eye+ray);
    float t=max(dot(ray,n),0.);
    float shadow=occlusion(P,t);
    float gilt=1.-step(.5,abs(kind-1.));
    float flame=1.-step(.5,abs(kind-3.));
    float angle=max(0.,dot(glint,n));
    float lip=1.-smoothstep(.033,.21,abs(dot(eye,n)));
    vec2 st=vec2(P.x+.41*P.y,P.z-.91*P.y);
    float grainOf=grain(floor(st*173.));
    float pigment=.74+.203*noiseOf(19.*st)+.163*grainOf+.126*noiseOf(st*4.2);
    float brush=sin(164.*st.x+38.*st.y+6.*noiseOf(st*8.));
    float wash=1.-smoothstep(.01,.038,length(fwidth(st)));
    vec3 shade=mix(vec3(.45,.52,.69),vec3(1.236,1.086,.918),t);
    vec3 c=C*shade*(pigment+.063*brush*wash);
    c+=vec3(.041,.034,.029)*max(n.y,0.);
    c+=vec3(.27,.173,.062)*(pow(angle,12.)+pow(angle,44.)*.87)*gilt;
    c*=mix(vec3(.486,.541,.672),vec3(1.),shadow);
    c+=vec3(.047,.113,.155)*pow(max(0.,dot(n,normalize(vec3(.94,.23,-.25)))),3.);
    c*=mix(.65,1.,smoothstep(-.34,.03,P.y));
    c*=1.-.34*lip;
    c=mix(c,C*vec3(1.33,1.142,.91)+vec3(.19,.124,.032)*(.8+.16*sin(seconds*4.+14.*P.x)),flame);
    gl_FragColor=vec4(c,1.);
   }`});
 const sea=new ShaderMaterial({uniforms:{seconds,tide,marks,...lighting},vertexShader:`
  varying vec3 P;
  void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:`
   uniform vec3 tide;
   uniform float seconds;
   uniform vec4 marks[12];
   varying vec3 P;
   ${engraving}
   ${shadows}
   void main(){
    vec2 q=P.xz;
    float t=seconds*.19;
    float ripples=noiseOf(q*vec2(1.7,9.)+vec2(-t,t));
    float veins=noiseOf(q*.87);
    float d=noiseOf(q*.45+vec2(t*.12,-t*.22));
    float fibres=grain(floor(q*142.));
    vec3 c=tide*(.543+.49*d+.19*veins+.158*ripples);
    c*=.51+.49*occlusion(P,.72);
    float wave=sin(13.*q.y+6.*veins+1.42*ripples+.63*sin(6.*q.x)+t);
    float spec=rule(wave,.026);
    vec3 metal=vec3(.86,.59,.228);
    c+=spec*(.036+.37*pow(veins,4.))*mix(vec3(.13,.6,.64),metal,d);
    float eddy=noiseOf(q*vec2(.79,1.29)+vec2(.051*t,-.074*t));
    float curl=rule(fract(eddy*6.1+.06*ripples)-.5,.01);
    c+=mix(vec3(.13,.34,.37),metal,.73)*curl*smoothstep(.43,.87,d)*.356;
    float shiver=fract(q.y*5.+.49*ripples+.16*q.x+.12*t);
    c+=vec3(.28,.47,.48)*rule(shiver-.5,.024)*smoothstep(.59,.97,ripples);
    for(int i=0;i<12;i++){
     vec4 mark=marks[i];
     if(mark.z>0.){
      vec2 p=(q-mark.xy)/mark.z;
      float l=length(p*vec2(.89,1.07));
      c*=.41+.59*smoothstep(.86,1.69,l);
      float wake=rule(l-.95-.087*ripples-.19*veins,.012)+.48*rule(l-1.206-.08*ripples,.007);
      c+=wake*.23*vec3(.5,.95,.88);
      float mirror=smoothstep(.72,1.1,p.y)*(1.-smoothstep(1.,3.14,p.y));
      c+=metal*mirror*exp(-abs(p.x+.27*ripples-.12)*3.9)*pow(ripples,3.)*.89;
      if(mark.w>0.)c+=.097*exp(-2.*abs(l-1.213))*metal;
     }
    }
    vec2 e=abs(q)-vec2(8.81,7.4);
    float outland=smoothstep(0.,.53,max(e.x,e.y));
    c=mix(c,vec3(.027,.068,.109)+vec3(.034,.066,.078)*veins,outland);
    float s=length(q*vec2(.75,1.));
    c+=metal*.17*rule(fract(s*1.17)-.48,.002)*outland;
    c*=.909+.184*fibres;
    gl_FragColor=vec4(c,1.);
   }`});
 const colours={river:[.041,.185,.226],winter:[.124,.24,.361],city:[.069,.247,.251],ward:[.145,.133,.219],dam:[.059,.18,.286]};
 function chart({region,points},selected){
  tide.value.set(...colours[region]);
  marks.value.forEach((v,i)=>{
   const p=points[i];
   if(p)v.set(p.pos[0],p.pos[2],p.size,p.id===selected?1:0);
   else v.set(0,0,0,0);
  });
 }
 return {sea,surface,seconds,chart,lighting};
}
