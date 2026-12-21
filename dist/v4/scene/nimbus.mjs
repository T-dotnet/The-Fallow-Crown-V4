import {ShaderMaterial,DoubleSide} from '../../shrine/vendor/three.module.min.js';
import {Forge,TAU,cos,sin} from '../../shrine/forge.mjs';

const vertexShader=`
 attribute vec3 pigment;
 varying vec3 leaf;
 varying vec2 pos;
 void main(){
  pos=position.xy;
  leaf=pigment;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const fragmentShader=`
 uniform sampler2D grain;
 uniform float clockTime;
 varying vec3 leaf;
 varying vec2 pos;
 void main(){
  vec3 sheet=texture2D(grain,pos*2.).rgb;
  float light=sin(pos.x*14.-pos.y*5.+clockTime*.39);
  float bloom=.91+.094*light+.167*(sheet.r-.5)+.161*(sheet.g-.5);
  gl_FragColor=vec4(leaf*bloom+.059*smoothstep(.65,.96,light),0.);
 }
`;

const gilt='ffca57',ivory='ffe7a4',ink='511d2c',red='af3021';
export function nimbus({hidden,u}){
 const accent=red;
 const f=new Forge();
 const ring=(a,b,z,c)=>f.ring([0,0,z],a,b,c,0,64,'xy');
 ring(.082,.314,0,ink);
 ring(.084,.306,.002,gilt);
 ring(.087,.289,.003,accent);
 ring(.09,.27,.004,'df9034');
 ring(.095,.245,.005,gilt);
 ring(.152,.157,.006,ivory);
 ring(.239,.248,.006,ink);
 ring(.253,.262,.006,ivory);
 for(let i=0;i<32;i++){
  const a=i*TAU/32;
  const at=(r,k=0,z=.007)=>[r*cos(a+k),r*sin(a+k),z];
  f.tri(at(.234,-.055),at(.16),at(.234,.038),i%2?ivory:'d79230');
  f.quad(at(.274,-.034),at(.287),at(.274,.034),at(.262),ivory);
  if(i%4)continue;
  // Points pressed out from the rim, with contrasting enamel reverses.
  const peak=i%8===0?.381:.329;
  f.tri(at(.286,-.079),at(peak),at(.286),ivory);
  f.tri(at(.286),at(peak),at(.286,.079),'cc7326');
 }
 const disc=f.bake(hidden,new ShaderMaterial({
  uniforms:{grain:u.grain,clockTime:u.clockTime},vertexShader,fragmentShader,side:DoubleSide
 }));
 disc.name='Active turn';
 disc.visible=false;
 disc.scale.setScalar(.92);
 return disc;
}
