import {ShaderMaterial,PlaneGeometry,Mesh,DoubleSide,AdditiveBlending,Vector3} from './vendor/three.module.min.js';
import {Forge,rng,shift} from './forge.mjs';

const rainVertex=`
attribute float surface;
attribute vec3 pigment;
varying vec3 tint;
varying vec2 tc;
varying float strength;
uniform float time;
uniform vec3 eye;
void main(){
 float layer=surface;
 float speed=7.632+4.751*layer;
 float age=fract(position.y-.081*time*speed);
 float wind=.351+.072*sin(.46*time+position.y);
 float y=age*12.281;
 vec3 p=vec3(position.x+wind*(y-4.732),y,position.z);
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 float l=.137+.728*layer;
 float q=(uv.y-.5)*l;
 p+=vec3(q*wind,q,q*.039);
 p+=right*(uv.x-.5)*(.011+.021*layer);
 float distanceToFront=dot(p.xz,eye.xz);
 float area=smoothstep(.096,.713,length(p.xz)*.114);
 strength=(.073+.064*layer+.249*area)*(1.-smoothstep(8.,11.,distanceToFront));
 strength*=smoothstep(.0,.097,age)*(1.-smoothstep(.891,1.,age));
 tc=uv;tint=pigment;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const rainFragment=`
varying vec3 tint;
varying vec2 tc;
varying float strength;
void main(){
 float edge=1.-abs(2.*tc.x-1.);
 float mark=smoothstep(.02,.171,tc.y)*(1.-smoothstep(.461,1.,tc.y));
 gl_FragColor=vec4(tint,edge*strength*mark);
}`;
function rain(ctx,time){
 const r=rng(41133),batch=new Forge();
 for(let i=0;i<4281;i++){
  const p=[r(-14.76,14.76),r(),r(-14.72,10.76)];
  const gold=i%10===0,ink=gold?r.pick(['d89936','ffd674','ffd27a']):r.pick(['9bcdff','96acc2','63778c','e2f5ff']);
  const l=gold?r(.647,1):r(.091,.844);
  batch.quad(p,p,p,p,ink,l,null,[[0,0],[1,0],[1,1],[0,1]]);
 }
 const mat=new ShaderMaterial({vertexShader:rainVertex,fragmentShader:rainFragment,
  uniforms:{time,eye:ctx.art.u.eye},transparent:true,side:DoubleSide,depthWrite:false,forceSinglePass:true,blending:AdditiveBlending});
 const drops=batch.bake(ctx.backdrop,mat);
 drops.name='Feast rain';drops.renderOrder=9;drops.frustumCulled=false;
}
const wetVertex=`
varying vec3 world;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
`;
const wetFragment=`
uniform sampler2D grain;
uniform vec3 eye;
uniform float time;
uniform vec3 lights[BEACONS];
varying vec3 world;
void main(){
 vec2 p=world.xz,dir=normalize(eye.xz+vec2(.0001)),right=vec2(dir.y,-dir.x);
 vec2 q=vec2(dot(p,right),dot(p,dir));
 vec4 a=texture2D(grain,p*vec2(.16,.18));
 vec4 b=texture2D(grain,p*vec2(.29,.92)+.106*a.r);
 vec4 d=texture2D(grain,p*.583);
 float pools=smoothstep(.261,.713,a.r-.11*(b.g-.5));
 float streak=sin(q.y*73.26+17.1*b.r+3.09*d.g+time*.403);
 float daub=.5*(b.r-.5)+.57*(b.g-.5)+.64*(d.g-.5)+.062*streak;
 float warm=0.;
 for(int i=0;i<BEACONS;i++){
  vec2 rel=p-lights[i].xz;
  float crosscut=dot(rel,right)+.097*sin(13.*q.y+8.*d.r)+.219*(d.r-.5);
  float forward=dot(rel,dir);
  float thick=1./(1.+crosscut*crosscut*17.);
  float stretch=smoothstep(-.531,.321,forward)*(1.-smoothstep(.33,4.,forward));
  warm+=stretch*thick*lights[i].y;
 }
 float gleam=smoothstep(.441,.767,.37+daub+.26*b.r+.19*warm);
 float speck=1.-smoothstep(.071,.207,abs(streak+.28-.61*d.r));
 vec3 glaze=mix(vec3(.041,.107,.194),vec3(.497,.611,.723),smoothstep(.128,.732,b.r+.346*daub));
 glaze+=vec3(1.,.616,.159)*warm*(.667+gleam+.761*daub);
 glaze+=vec3(.641,.681,.83)*pools*speck*gleam;
 float opacity=clamp(.24*pools+.19*gleam+.59*warm,.038,.82);
 gl_FragColor=vec4(glaze,opacity);
}`;
function puddles(ctx,time,sources){
 const m=new Forge();
 for(const cell of ctx.board.cells){
  const q=(x,z)=>shift(cell.p,x,.004,z);
  m.quad(q(-.487,-.487),q(.487,-.487),q(.487,.487),q(-.487,.487),'b8bfd7');
 }
 const mesh=m.bake(ctx.backdrop,new ShaderMaterial({vertexShader:wetVertex,fragmentShader:wetFragment,
  defines:{BEACONS:sources.length},uniforms:{time,grain:ctx.art.u.grain,eye:ctx.art.u.eye,lights:{value:sources}},
  transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true}));
 mesh.name='Pools of rain on the slate';
 mesh.renderOrder=-2;
}
const lampVertex=`
varying vec2 tc;
void main(){
 tc=uv;
 vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
 v.xy+=position.xy;
 v.z+=.237;
 gl_Position=projectionMatrix*v;
}`;
const lampFragment=`
varying vec2 tc;
void main(){
 vec2 p=(tc-.5)*2.;
 float d=length(p);
 float hot=exp(-d*d*42.);
 float bleed=exp(-d*d*4.798);
 float r=atan(p.x,p.y);
 float tip=pow(.5+.5*cos(r*8.),7.);
 float rays=exp(-d*4.377)*tip;
 gl_FragColor=vec4(vec3(.992,.321,.036)*bleed+vec3(1.,.617,.153)*hot+vec3(1.,.863,.321)*rays,.563);
}`;
export function weather(ctx){
 const {updates,backdrop}=ctx;
 const time={value:2.4};
 rain(ctx,time);
 const sources=ctx.lights.map(light=>{
  const {obj,k}=light,v=new Vector3();
  const halo=new Mesh(new PlaneGeometry(1.877*k,1.966*k),new ShaderMaterial({
   vertexShader:lampVertex,fragmentShader:lampFragment,depthWrite:false,blending:AdditiveBlending,transparent:true}));
  halo.name='Light on the flood';
  halo.renderOrder=7;backdrop.add(halo);
  updates.push(t=>{
   halo.visible=obj.parent.visible;
   if(halo.visible){
    obj.getWorldPosition(halo.position);
    halo.position.y+=.072*k;
   }
   v.copy(halo.position);v.y=halo.visible?k:0;
  });
  return v;
 });
 puddles(ctx,time,sources);
 updates.push(t=>{time.value=t});
}
