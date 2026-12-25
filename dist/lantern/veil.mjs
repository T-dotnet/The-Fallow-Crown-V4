// Tall scenery that stays in its place. A building behind the board never
// disappears. When the camera comes round behind it, the part that hangs over
// the squares thins a little, and opens round the figures it would hide.
import {ShaderMaterial,Vector3,Vector4} from '../shrine/vendor/three.module.min.js';
import {clamp,mix} from '../shrine/forge.mjs';

const most=16;
const entry='void main(){';
const head=`
uniform vec4 veilField;uniform vec3 veilLook;uniform float veilGround;uniform vec4 veilFigures[${most}];
// How much of this point is left. Follow the view down to the ground the
// building stands on: over the board it covers squares, beside it nothing.
float veilLeft(vec3 p){
 float drop=max(0.,p.y-veilGround);
 vec2 at=abs(p.xz-eye.xz*drop/max(eye.y,.12)-veilField.xy);
 vec2 over=1.-smoothstep(veilField.zw-.45,veilField.zw+.25,at);
 float before=smoothstep(.35,1.6,dot(p-veilLook,eye));
 float hide=over.x*over.y*before*smoothstep(.15,.6,drop);
 if(hide<.005)return 1.;
 vec3 across=normalize(vec3(eye.z,0.,-eye.x)),up=cross(eye,across);
 float window=0.;
 for(int i=0;i<${most};i++){
  vec3 gap=p-veilFigures[i].xyz;
  window=max(window,veilFigures[i].w*smoothstep(.2,.7,dot(gap,eye))*(1.-smoothstep(.62,1.15,length(vec2(dot(gap,across),dot(gap,up)*.8)))));
 }
 return 1.-hide*mix(.36,.95,window);
}
`;
const cut=`
 if(reflection<.5){
  float left=veilLeft(world);
  if(left<.995&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>left)discard;
 }`;
export function veils(board){
 const look={value:new Vector3()},span=k=>{const all=board.cells.map(c=>c[k]),a=Math.min(...all),b=Math.max(...all);return [(a+b)/2,(b-a+1)/2]};
 const [x,wide]=span('x'),[z,deep]=span('z'),field={value:new Vector4(x,z,wide,deep)};
 const figures={value:Array.from({length:most},()=>new Vector4())};
 // The square nearest to a building sets the height it is measured from.
 const ground=({min:a,max:b})=>{
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2;let near=Infinity,y=0;
  for(const c of board.cells){const d=Math.hypot(c.x-x,c.z-z);if(d<near){near=d;y=c.y}}
  return y;
 };
 function drape(object,box){
  const made=new Map(),level={value:ground(box)};
  object.traverse(o=>{
   const from=o.material;
   if(!from?.isShaderMaterial||!from.fragmentShader.includes(entry)||!from.uniforms.eye||!/varying[^;]*\bworld\b/.test(from.fragmentShader))return;
   if(!made.has(from))made.set(from,new ShaderMaterial({
    vertexShader:from.vertexShader,fragmentShader:from.fragmentShader.replace(entry,()=>head+entry+cut),
    uniforms:{...from.uniforms,veilField:field,veilLook:look,veilGround:level,veilFigures:figures},defines:{...from.defines},side:from.side
   }));
   o.material=made.get(from);
  });
 }
 // A figure on the move takes its window along.
 function follow(state,view,clip){
  look.value.set(...view.look);
  const e=clip?.event,living=state.units.filter(u=>u.hp&&board.cell(u.at));
  figures.value.forEach((spot,i)=>{
   const u=living[i];if(!u)return void(spot.w=0);
   const c=board.cell(u.at);spot.set(c.x,c.y+.8,c.z,1);
   if(e?.kind!=='move'||e.actor!==u.id||!e.path?.length)return;
   const f=clamp(clip.progress)*(e.path.length-1),k=Math.floor(f),a=board.cell(e.path[k]),b=board.cell(e.path[k+1])??a;
   spot.set(mix(a.x,b.x,f-k),mix(a.y,b.y,f-k)+.8,mix(a.z,b.z,f-k),1);
  });
 }
 return {drape,follow};
}
