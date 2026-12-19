// The glass inlay is part of the battlefield. One dynamic mesh for the entire court.
import * as T from '../shrine/vendor/three.module.min.js';
import {cell,cells} from './board.mjs';
import {targets,path,danger} from './rules.mjs';
const offset=[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]];
const vertexShader=`
 varying vec2 v;
 varying vec3 pigment;
 varying vec3 sigil;
 varying vec3 compass;
 uniform float clock;
 attribute vec3 tone;
 attribute vec4 marks;
 void main(){
  v=uv;pigment=tone;sigil=marks.xyz;
  compass=vec3(sin(marks.w),cos(marks.w),.5+.5*sin(clock*2.7));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragmentShader=`
 varying vec2 v;
 varying vec3 pigment;
 varying vec3 sigil;
 varying vec3 compass;
 uniform float density;
 const vec3 bronze=vec3(.183,.109,.068);
 const vec3 ink=vec3(.027,.088,.101);
 const vec3 gold=vec3(1.,.773,.317);
 const vec3 leaf=vec3(1.,.923,.642);
 const vec3 wine=vec3(.353,.052,.054);
 const vec3 red=vec3(.877,.148,.073);
 vec4 layer=vec4(0.);

 // Composite fine, opaque details only where the stone is engraved.
 void lay(vec3 colour,float a){
  layer=mix(layer,vec4(colour,1.),clamp(a,0.,1.));
 }
 float cut(float distance,float width,float aa){
  float w=max(aa*.535,.002);
  return (1.-smoothstep(max(0.,width-w),width+w,abs(distance)))*min(1.,width/w);
 }

 void main(){
  vec2 q=abs(v);
  float large=max(q.x,q.y),small=min(q.x,q.y);
  float edge=max(large,(q.x+q.y+.147)*.5);
  float aa=clamp(fwidth(edge),.003,.168);
  float pixel=clamp(max(fwidth(v.x),fwidth(v.y)),.004,.219);
  float tiny=smoothstep(.058,.155,pixel);
  float compact=smoothstep(.061,.115,pixel*density);
  float hint=sigil.x;
  bool lit=hint>.5,hero=hint>2.5&&hint<3.5,focus=hint>3.5;
  bool warning=sigil.y>.5,route=sigil.z>.5;
  float throb=compass.z;

  // The unlit grid is a hairline seam. The walkable edge carries a jade
  // thread, a thin gold inner lip, and one raised lozenge at each corner.
  float rail=edge-.916;
  float inset=abs(q.x-.824)+abs(q.y-.824);
  if(lit){
   float width=max(.021,.403*aa);
   if(route||focus||hero)width+=.009;
   float lip=rail+.059;
   lay(ink,.747*cut(rail,width+.025,aa));
   lay(pigment,.982*cut(rail,width,aa));
   lay(gold,.763*cut(lip,.011+.082*aa,aa));
   float ridge=1.-smoothstep(.049,.179,abs(rail));
   lay(pigment,.116*ridge);
   if(!warning){
    lay(bronze,.936*cut(inset,.102,aa));
    lay(leaf,.987*cut(inset,.065,aa));
   }
  }else{
   lay(ink,.313*cut(rail,.016+.092*aa,aa));
   lay(leaf,.347*cut(rail+.027,.009+.06*aa,aa));
  }

  // Join the incoming and outgoing bearings. A brass line outlined in
  // indigo keeps the turn legible around a figure or a floating HP tag.
  vec2 forward=compass.xy;
  vec2 course=vec2(dot(v,forward),dot(v,vec2(forward.y,-forward.x)));
  vec2 advance=sigil.z>1.5?vec2(course.y*(sigil.z<2.5?1.:-1.),course.x):course;
  if(route){
   float incoming=max(abs(course.y),course.x);
   float outgoing=max(abs(advance.y),-advance.x);
   float stripe=focus?incoming:min(incoming,outgoing);
   float width=.021+.046*compact;
   float feather=clamp(fwidth(stripe),.005,.168);
   lay(ink,.97*cut(stripe,width+.033+.019*compact,feather));
   lay(leaf,.961*cut(stripe,width,feather));
   // Keep the outline exposed if the destination label covers the centre.
   lay(ink,.852*compact*cut(rail,.107,aa));
   lay(focus?leaf:gold,.981*compact*cut(rail,.044,aa));
  }

  // Warnings have their own inner brackets. The centre X remains legible
  // over both water and gold. On a route, move it behind the path chevron.
  if(warning){
   float corner=lit?.742:.848;
   float hook=max(large,(q.x+q.y+.158)*.5)-corner;
   float reach=.302+.057*tiny;
   float ends=smoothstep(corner-reach-aa,corner-reach+aa,small);
   float width=max(.037,.529*aa);
   lay(wine,.958*ends*cut(hook,width+.026,aa));
   lay(red,.981*ends*cut(hook,width,aa));
   lay(leaf,.779*ends*cut(hook+.048,.009+.067*aa,aa));
   vec2 local=route?course+vec2(.309,0.):v;
   vec2 x=abs(local);
   float radius=max(x.x,x.y);
   float size=route?.159+.039*tiny:.218+.056*tiny;
   float d=(x.x-x.y)*.7071;
   float brim=clamp(fwidth(d),.007,.173);
   float end=1.-smoothstep(size-.026,size+.018+.42*pixel,radius);
   float bevel=max(.023+.009*tiny,brim*.419);
   lay(leaf,.853*end*cut(d,bevel+.038,brim));
   lay(wine,.98*end*cut(d,bevel+.018,brim));
   lay(red,.988*end*cut(d,bevel,brim));
   if(!route)lay(gold,.904*cut(x.x+x.y,.049,pixel));
  }

  // The acting unit stands in a ring. The destination has a separate
  // broken halo and four cardinal points, visible even on a threatened tile.
  if(hero||focus){
   float radius=length(v);
   float band=radius-(focus?.647:.568);
   float width=clamp(fwidth(radius),.006,.167);
   float split=focus?smoothstep(.062,.164,abs(q.x-q.y)):1.;
   lay(bronze,split*cut(band,.052+.195*width,width));
   lay(gold,split*cut(band,.027+.143*width,width));
   lay(leaf,split*(.59+.33*throb)*cut(band+.029,.012+.08*width,width));
   if(focus){
    float point=abs(large-.692)+.869*small;
    lay(ink,cut(point,.173,aa));
    lay(leaf,cut(point,.129,aa));
    lay(gold,cut(point,.072,aa));
   }
  }
  if(route){
   float y=abs(advance.y);
   float chevron=advance.x+.817*y-.381-.026*throb;
   float w=clamp(fwidth(chevron),.007,.207);
   float end=1.-smoothstep(.313,.398+.11*compact,y);
   lay(ink,end*cut(chevron,.126+.131*w+.059*compact,w));
   lay(gold,end*cut(chevron,.081+.09*w+.037*compact,w));
   lay(leaf,end*cut(chevron-.021,.039+.07*w+.018*compact,w));
  }
  gl_FragColor=layer;
 }`;

export function inlay(art){
 const g=new T.BufferGeometry(),n=cells.length*6;
 const attr=(name,size)=>{const a=new T.BufferAttribute(new Float32Array(n*size),size);g.setAttribute(name,a);a.setUsage(T.DynamicDrawUsage);return a};
 const pos=attr('position',3),coord=attr('uv',2),tone=attr('tone',3),marks=attr('marks',4);
 const density={value:1};
 const mat=new T.ShaderMaterial({uniforms:{clock:art.u.clockTime,density},transparent:true,side:T.DoubleSide,
  depthWrite:false,premultipliedAlpha:true,forceSinglePass:true,vertexShader,fragmentShader});
 const mesh=new T.Mesh(g,mat);
 mesh.name='Choir · tactical inlay';
 mesh.frustumCulled=false;mesh.renderOrder=10;art.hidden.add(mesh);
 const jewel=[1,.72,.16],hot=[.966,.323,.119],silk=[.399,.927,.871],frost=[.198,.587,.974],jade=[.026,.627,.489],paper=[.83,.72,.49];
 return function update(s,mode,to,playing,clean){
  mesh.visible=!(clean||playing);if(!mesh.visible)return;
  density.value=Math.min(2.1,globalThis.devicePixelRatio||1);
  const dangerZones=danger(s),current=s.units.find(a=>a.id===s.active);
  const route=to&&mode==='move'?path(s,to):[],moves=new Set(mode?targets(s,mode):[]);
  const color=mode==='move'?jade:['storm','frost'].includes(mode)?frost:mode==='rally'?silk:['ring','repair'].includes(mode)?jewel:hot;
  const sea=art.u.sea.value;
  let i=0;
  for(const a of cells){
   const self=current?.at===a.id,dest=moves.has(a.id),trail=route.indexOf(a.id),tip=to===a.id;
   // Show a ghost outline at the span's true pick position during repairs.
   if(s.broken.includes(a.id)&&!(mode==='repair'&&dest))continue;
   const bell=a.kind==='bell'&&!s.bells.includes(a.id);
   const pig=self||bell?jewel:trail>0?silk:dest?color:paper;
   const tag=self?3:tip?4:trail>0?2:dest||bell?1:0;
   let angle=0,bearing=0;
   if(trail>0){
    const prev=cell(route[trail-1]),next=cell(route[trail+1])||a;
    const dx=a.x-prev.x,dz=a.z-prev.z;
    angle=Math.atan2(dx,dz);
    const turn=(next.x-a.x)*dz-(next.z-a.z)*dx;
    bearing=turn>0?2:turn<0?3:1;
   }
   for(const [x,z] of offset){
    const slant=a.kind==='bridge'?-z*.232:a.kind==='ramp'||a.kind==='stair'?-z*.145:0;
    pos.setXYZ(i,a.x+x*.5,Math.max(a.y+slant,sea)+.047,a.z+z*.5);
    coord.setXY(i,x,z);tone.setXYZ(i,...pig);marks.setXYZW(i,tag,+!!dangerZones[a.id],bearing,angle);
    i++;
   }
  }
  for(const a of [pos,coord,tone,marks])a.needsUpdate=true;
  g.setDrawRange(0,i);
 };
}
