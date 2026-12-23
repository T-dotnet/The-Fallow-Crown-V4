// The model stands in an oiled walnut tray. The painted sea around it, its
// small islands and the cranes stay as the game draws them.
import {ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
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
 const [tray]=find('Lacquer and gold leaf');
 if(!tray)throw Error('Diorama: missing display case');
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
}
