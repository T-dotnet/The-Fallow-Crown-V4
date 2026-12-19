// The glass inlay is part of the battlefield. One dynamic mesh for the entire court.
import * as T from '../shrine/vendor/three.module.min.js';
import {cell,cells,point} from './board.mjs';
import {targets,path,danger} from './rules.mjs';
const offset=[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]];
export function inlay(art){
 const g=new T.BufferGeometry(),n=cells.length*6;
 const attr=(name,size)=>{const a=new T.BufferAttribute(new Float32Array(n*size),size);g.setAttribute(name,a);a.setUsage(T.DynamicDrawUsage);return a};
 const pos=attr('position',3),coord=attr('uv',2),tone=attr('tone',3),marks=attr('marks',4);
 const mat=new T.ShaderMaterial({uniforms:{clock:art.u.clockTime},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`
  varying vec2 v; varying vec3 pigment; varying vec4 sigil;
  attribute vec3 tone; attribute vec4 marks;
  void main(){v=uv;pigment=tone;sigil=marks;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 v; varying vec3 pigment; varying vec4 sigil;
 uniform float clock;
 void main(){
  vec2 q=abs(v); float sq=max(q.x,q.y), r=length(v);
  float aa=clamp(fwidth(sq),.005,.06);
  float edge=max(sq,(q.x+q.y+.084)*.5);
  float mask=1.-smoothstep(.97-aa,.97+aa,edge);
  float border=smoothstep(.907-aa,.925+aa,edge);
  float inlay=1.-smoothstep(.006,.026+aa,abs(edge-.779));
  float diamond=1.-smoothstep(.078,.106+aa,abs(q.x-.826)+abs(q.y-.826));
  float ring=1.-smoothstep(.02,.044+aa,abs(r-.78));
  float pulse=.5+.5*sin(clock*3.1);
  float hint=sigil.x;
  vec3 c=pigment;
  float a=.09*border+.10*diamond;
  if(hint>.5)a=.146+.145*sq+.64*border+diamond+.18*inlay*step(.61,min(q.x,q.y));
  if(hint>1.5)a+=.13*inlay+.10+.14*pulse;
  if(hint>2.5)a+=ring;
  if(sigil.y>.5){
   float outside=step(.51,sq);
   float mark=(1.-smoothstep(.027,.047+aa,abs(q.x-q.y)))*(1.-smoothstep(.27,.44,sq));
   float rim=hint>.5?inlay:border;
   float coverage=clamp(.65+rim+mark+diamond-.57*step(.5,hint),0.,1.);
   c=mix(c,mix(vec3(1.,.04,.008),vec3(1.,.29,.035),mark),coverage);
   a=max(a,.18+.12*sq+.77*rim+.29*outside*inlay+.78*mark+.5*diamond);
  }
  if(sigil.z>.5){
   float x=dot(v,vec2(sin(sigil.w),cos(sigil.w)));
   float y=abs(dot(v,vec2(cos(sigil.w),-sin(sigil.w))));
   float arrow=(1.-smoothstep(.15,.16+aa,abs(x-.345+y*.82-.06*sin(clock*3.))))*(1.-smoothstep(.43,.48,y));
   c=mix(c,vec3(.69,1.,.95),arrow);a+=arrow;
  }
  gl_FragColor=vec4(c,mask*min(1.,a));
 }`});
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=10;art.hidden.add(mesh);
 const jewel=[1,.72,.16],hot=[1,.19,.037],silk=[.19,.972,1],frost=[.3,.57,1],aqua=[.035,.856,.81],paper=[.83,.72,.49];
 return function update(s,mode,to,playing,clean){
  mesh.visible=!(clean||playing);if(!mesh.visible)return;
  const dangerZones=danger(s),current=s.units.find(a=>a.id===s.active);
  const route=to&&mode==='move'?path(s,to):[],moves=new Set(mode?targets(s,mode):[]);
  const color=mode==='move'?aqua:['storm','frost'].includes(mode)?frost:mode==='rally'?silk:['ring','repair'].includes(mode)?jewel:hot;
  const sea=art.u.sea.value;
  let i=0;
  for(const a of cells){
   if(s.broken.includes(a.id))continue;
   const self=current?.at===a.id,dest=moves.has(a.id),trail=route.indexOf(a.id),tip=to===a.id;
   const bell=a.kind==='bell'&&!s.bells.includes(a.id);
   const pig=self||bell?jewel:trail>0?silk:dest?color:paper;
   const tag=self?3:tip||trail>0?2:dest||bell?1:0;
   let angle=0;
   if(trail>0){const prev=cell(route[trail-1]);angle=Math.atan2(a.x-prev.x,a.z-prev.z)}
   for(const [x,z] of offset){
    const slant=a.kind==='bridge'?-z*.232:a.kind==='ramp'||a.kind==='stair'?-z*.145:0;
    pos.setXYZ(i,a.x+x*.5,Math.max(a.y+slant,sea)+.047,a.z+z*.5);
    coord.setXY(i,x,z);tone.setXYZ(i,...pig);marks.setXYZW(i,tag,+!!dangerZones[a.id],+(trail>0),angle);
    i++;
   }
  }
  for(const a of [pos,coord,tone,marks])a.needsUpdate=true;
  g.setDrawRange(0,i);
 };
}
