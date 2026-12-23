// The model stands in an oiled walnut tray on a workbench. These replace
// the enamel case and the painted star chart for this page only.
import {ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {glassfen} from '../scene/profile.mjs';
import {noise} from './matter.mjs';
const grain=`
vec3 plank(vec2 p,float scale){
 float ring=mNoise(vec3(p.x*.55,p.y*5.2,1.))*5.+p.y*2.3;
 float line=.5+.5*sin(ring*6.2831+2.*mNoise(vec3(p.x*1.2,p.y*9.,4.)));
 float pore=smoothstep(.62,.86,mNoise(vec3(p.x*5.5,p.y*112.,8.)));
 vec3 c=mix(vec3(.050,.024,.012),vec3(.155,.078,.036),.28+.55*line*mNoise(vec3(p*vec2(.8,3.),6.))+.25*mNoise(vec3(p*vec2(2.,17.),2.)));
 return c*(1.-.45*pore*scale);
}
`;
export function base(art){
 // The basin hangs from the crossing's own group, below art.hidden.
 const all=[];art.stage.traverse(o=>{if(o.isMesh)all.push(o)});
 const find=text=>all.filter(o=>o.name.includes(text));
 const [table]=find('Indigo table'),[tray]=find('Lacquer and gold leaf');
 if(!table||!tray)throw Error('Diorama: missing display case');
 // Four painted islets were part of the star chart, not the fen.
 const islands=find('Outer shore');
 const {centre,size,chamfer}=glassfen;
 const ground={value:[...centre,...size]},cut={value:chamfer};
 table.material=new ShaderMaterial({
  uniforms:{ground,chamfer:cut},
  vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:noise+grain+`
   varying vec2 p;uniform vec4 ground;uniform float chamfer;
   float tray(vec2 q){vec2 e=abs(q-ground.xy)-ground.zw-.15;return max(max(e.x,e.y),.7071*(e.x+e.y+chamfer));}
   void main(){
    vec2 q=mat2(.956,.292,-.292,.956)*p;
    float board=floor(q.y/2.35),edge=abs(fract(q.y/2.35)-.5)*2.35;
    vec3 c=plank(vec2(q.x*.42+board*7.3,q.y*.42+board*3.1),1.)*(.78+.34*mHash(vec3(board,2.,5.)));
    c*=mix(.18,1.,smoothstep(.0,.022,1.175-edge));
    float d=tray(p),thrown=tray(p-vec2(.62,-.32));
    float lamp=exp(-dot(p-vec2(-3.,1.),p-vec2(-3.,1.))*.0062);
    float shadow=mix(.24,1.,smoothstep(-.25,1.0,thrown))*mix(.40,1.,smoothstep(0.,.75,d));
    vec3 lin=c*(vec3(2.15,1.78,1.36)*lamp*shadow+vec3(.10,.115,.135)*mix(.45,1.,smoothstep(0.,1.6,d)));
    lin+=vec3(.040,.033,.025)*lamp*shadow*mNoise(vec3(q*vec2(1.,3.),3.));
    gl_FragColor=vec4(mDevelop(lin),0.);
   }`
 });
 tray.material=new ShaderMaterial({
  side:DoubleSide,uniforms:{sun:art.u.sun,eye:art.u.eye},
  vertexShader:`attribute float surface;attribute vec3 pigment;varying vec3 w,n;varying float kind;
   void main(){kind=surface;w=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:noise+grain+`
   varying vec3 w,n;varying float kind;uniform vec3 sun,eye;
   void main(){
    vec3 N=normalize(n);if(dot(N,eye)<0.)N=-N;
    vec2 t=normalize(vec2(N.z,-N.x)+vec2(1.e-5,0.));
    float along=abs(N.y)>.9?w.x:dot(w.xz,t);
    vec3 c=plank(vec2(along*.8,(w.y+w.z*.18+w.x*.11)*1.7),1.)*1.15;
    // One slim brass lip where the pool meets the case.
    bool brass=kind<1.5&&w.y>.255;
    if(brass)c=mix(vec3(.22,.125,.042),vec3(.47,.30,.105),mNoise(w*vec3(14.,30.,14.)));
    float light=max(dot(N,sun),0.);
    vec3 H=normalize(sun+eye);
    vec3 lin=c*(vec3(2.5,2.02,1.43)*light+mix(vec3(.16,.13,.10),vec3(.42,.49,.60),.5+.5*N.y));
    lin+=(brass?c*4.:vec3(.30,.27,.22))*pow(max(dot(N,H),0.),brass?26.:44.)*light*(brass?1.:.35);
    lin*=mix(.34,1.,smoothstep(-.64,-.32,w.y));
    gl_FragColor=vec4(mDevelop(lin),.4);
   }`
 });
 for(const o of islands)o.visible=false;
}
