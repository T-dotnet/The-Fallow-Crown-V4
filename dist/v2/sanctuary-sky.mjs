import * as T from '../shrine/vendor/three.module.min.js';
import {sin,cos,PI,clamp,smooth} from '../shrine/forge.mjs';

// Gilded sky on a far plane. It never cuts through the arches on a camera turn.
const vert=`
 varying vec2 corner;
 void main(){
  corner=position.xy;
  gl_Position=vec4(position.xy*2.,.9999,1.);
 }`;
const skySource=(glaze='')=>`
 ${glaze?'uniform sampler2D gouache;':''}
 uniform sampler2D grain;
 uniform vec4 framing;
 uniform float clock;
 uniform float waterline;
 uniform vec3 horizon;
 varying vec2 corner;

 // Foil over gesso. Lay the squares in slightly bowed rows, then use the
 // same paper grain and hairline scratches as the gilt on the battlefield.
 void main(){
  vec2 p=corner*framing.xy+framing.zw;
  float h=p.y-waterline;
  float x=p.x*6.2831853;
  vec4 leaf=texture2D(grain,p*vec2(4.,1.74));
  vec4 under=texture2D(grain,p*vec2(1.,.43));
  float bark=under.r-.5;
  vec2 s=p*vec2(202.,84.)+vec2(.49*sin(9.*h),.67*cos(4.*x+1.6*h));
  s+=vec2(.28,.53)*bark+.055*(leaf.rg-.5);
  vec2 row=floor(s);
  float tint=texture2D(grain,(mod(row,vec2(202.,84.))+.5)/256.,-5.).b-.5;
  vec2 joint=abs(fract(s)-.5);
  float line=smoothstep(.38,.5,max(joint.x,joint.y));
  float sharp=1.-smoothstep(.27,.8,max(fwidth(s.x),fwidth(s.y)));
  float textureLight=.18*bark+.124*(leaf.r-.5)+.111*(leaf.g-.5)+.16*(leaf.a-.5);
  textureLight+=sharp*(.09*tint-.063*line+.02);
  float shine=.54+.22*cos(2.*x-1.7*h)+.19*sin(3.*x+.8*h)+.05*sin(9.*x+3.*h);
  vec3 gold=mix(vec3(.705,.355,.103),vec3(.989,.748,.307),shine*.83+.095);
  gold+=textureLight*vec3(1.,.94,.63);
  // Fine concentric incisions, like the punched halos of the Queen.
  vec2 radial=vec2(fract(p.x+.03)-.5,(h-.16)*.427);
  float r=length(radial);
  float rings=min(abs(r-.305),min(abs(r-.311),abs(r-.462)));
  gold+=vec3(.111,.101,.079)*(1.-smoothstep(.0005,.0008+fwidth(r),rings));
  float shade=smoothstep(.34,1.18,h);
  gold=mix(gold,vec3(.184,.124,.112)+.39*gold,.79*shade);
  // The water and the vault pass through the same colour at the bank.
  // Long horizontal strokes drift under a still, engraved upper sky.
  vec2 drift=p*vec2(1.,3.1)+vec2(clock*.0014,0.);
  vec4 cloud=texture2D(grain,drift);
  float v=h+.055*(cloud.r-.5)+.017*sin(3.*x+.114*clock)+.006*cos(9.*x);
  vec3 fog=mix(horizon*.81,vec3(.934,.795,.53),smoothstep(.0,.137,v));
  fog+=.053*(cloud.g-.5)+.076*(cloud.r-.5);
  vec3 c=mix(fog,gold,smoothstep(.067,.262,v+.046*bark));
  float bend=h-.179-.02*sin(x*3.+.4)-.009*cos(8.*x);
  float thread=abs(bend)-.002;
  c+=vec3(.128,.105,.062)*(1.-smoothstep(.0,.005,thread))*smoothstep(.19,.67,cloud.r);
  vec2 flecks=p*vec2(17.,8.);
  vec2 index=floor(flecks);index.x=mod(index.x,17.);
  float seed=sin(dot(index,vec2(4.341,13.119)));
  vec2 center=vec2(.5)+vec2(seed,cos(seed*29.31))*.305;
  vec2 z=abs(fract(flecks)-center);
  float pulse=.83+.16*sin(clock*.93+seed*77.);
  float star=1.-smoothstep(.056,.093,(z.x+z.y*.76+12.*min(z.x,z.y))*1.2);
  c+=vec3(.29,.31,.24)*star*pulse*smoothstep(.145,.363,h);
  gl_FragColor=vec4(c,0.);
  ${glaze}
 }`;

export function skyFrame(view,aspect,sea=0){
 const {yaw,pitch,span,look:[x,y,z]}=view;
 const across=x*cos(yaw)-z*sin(yaw);
 const far=7.64+x*sin(yaw)+z*cos(yaw);
 const bank=far*sin(pitch)-(y-sea)*cos(pitch);
 const height=span/aspect;
 // At tactical scale a band of mist lands at the far terrace and a thin
 // field of leaf sits over the water. Follow the eye in the water shader.
 const scale=clamp(5.89+.081*(span-16.55)+.165*Math.max(0,height-10),4.4,9.3);
 // A tall viewport includes the whole roof. Extend the gold leaf
 // into the empty band above it, without scaling the individual arches.
 const tall=smooth(11,30,height)*smooth(1.02,.52,aspect);
 const vertical=scale*(1.+.301*tall);
 const width=scale*(2.444-.748*tall);
 const u=.47-yaw/PI+across*.023;
 const v=.395-.111*tall-bank/vertical;
 return [span/width,height/vertical,u,v];
}
export async function skyline(art){
 if(art.diorama)return ()=>{};
 const frame=new T.Vector4();
 const mat=new T.ShaderMaterial({
  uniforms:{grain:art.u.grain,horizon:art.u.horizon,waterline:{value:0},framing:{value:frame},clock:art.u.clockTime,
   ...(art.u.gouache?{gouache:art.u.gouache}:{})},
  vertexShader:vert,fragmentShader:skySource(art.illumination?.sky),depthWrite:false,depthTest:false
 });
 const horizon=new T.Mesh(new T.PlaneGeometry(1,1),mat);
 horizon.name='The far river';
 horizon.frustumCulled=false;horizon.renderOrder=-10;
 art.hidden.add(horizon);
 return view=>{
  const size=art.u.viewport.value;
  const sea=art.u.sea.value,aspect=size.x/size.y;
  frame.set(...skyFrame(view,aspect,sea));
  const tall=smooth(11,30,view.span/aspect)*smooth(1.02,.52,aspect);
  mat.uniforms.waterline.value=.395-.111*tall;
 };
}
