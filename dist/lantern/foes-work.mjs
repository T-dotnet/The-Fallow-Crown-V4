// Small-scale chased metal, mineral cuts and fittings. A whole rigid
// part, from its lining to its last rivet, goes into one draw.
import {Vector3,FrontSide,ShaderMaterial} from '../shrine/vendor/three.module.min.js';
import {Forge,TAU,sin,cos,group,zero,up,front,add,sub,mul,unit,cross,dot,shift,lerp,
 tint,blend,gold,gilt,brass,ENAMEL,METAL,GLOW} from '../shrine/forge.mjs';

export const sides=[-1,1],night='0a1731',cream='fff1c4',bronze='ba592c',ice='c9faff',spark='68fcff';
export const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const wire=(m,path,r=.005,c=gilt,tag=METAL,n=5)=>m.tube(path,r,c,tag,n);
export const eye=(m,p,r,c,tag=ENAMEL)=>m.oval(p,[r,r,.83*r],c,tag,7,4);
// A raised, almond-shaped lid sinks into the side of the skull. The
// brow tilts towards the temple. Keep the catchlight on the sunward side
// of both pupils, even when the head turns far enough to show one eye.
export function creatureEye(m,p,s,r,turn,colour,trim,wide=false){
 const a=sin(turn),b=cos(turn);
 const point=(u,v,d)=>shift(p,s*r*(b*u+a*d),r*(v+.17*u),r*(b*d-a*u));
 const ring=(w,h,depth,taper=0)=>line(14,t=>{
  const u=cos(t*TAU),v=sin(t*TAU);
  return point(u*w,v*h*(1-taper*Math.abs(u)),depth-.19*u*u*w*w);
 }).slice(1);
 const rim=ring(1.13,.77,-.32,.37),lid=ring(1,.69,.19,.4),sclera=ring(.82,.48,.29,.45);
 const iris=ring(.453,.428,.381),core=ring(.36,.343,.434);
 const pupil=wide?ring(.316,.124,.496):ring(.142,.31,.496);
 m.fan(rim,night,ENAMEL,point(0,0,-.69));
 m.join(rim,lid,i=>i<7?trim:night,ENAMEL);
 m.join(lid,sclera,night,ENAMEL);
 m.join(sclera,iris,i=>i<7?tint(colour,.33):colour,ENAMEL);
 m.join(iris,core,i=>i%2?colour:blend(colour,trim,.4),GLOW);
 m.join(core,pupil,i=>i<7?colour:blend(colour,cream,.74),GLOW);
 m.fan(pupil,night,ENAMEL,point(0,0,.543));
 const x=-s*.136;
 m.quad(point(x-.102,.149,.565),point(x,.274,.565),point(x+.094,.17,.565),point(x,.07,.565),cream,GLOW);
}
const down=new Vector3(0,-1,0),aim=new Vector3();
// Mesh coordinates point down from the pin, with the origin fixed at a
// shoulder or hip. Both endpoints remain tied to their sockets.
export function link(o,a,b,length){
 aim.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 o.position.set(...a);
 o.scale.y=aim.length()/length;
 o.quaternion.setFromUnitVectors(down,aim.normalize());
}
export function hinge(a,b,l,r,guide){
 const d=sub(b,a),span=Math.hypot(...d),axis=unit(d);
 const t=(l*l-r*r+span*span)/(2*span);
 const side=unit(sub(guide,mul(axis,dot(axis,guide))));
 return add(add(a,mul(axis,t)),mul(side,Math.sqrt(Math.max(0,l*l-t*t))));
}
export function figure(art,name){
 const root=group(art.actors),base=group(root);
 root.name=name;base.name='Balance';
 function part(parent,name,p,build,mat=art.paint){
  const m=new Forge();
  build(m);
  const mesh=m.bake(parent,mat,p);mesh.name=name;
  return mesh;
 }
 function socket(o,p=zero){
  const v=new Vector3();
  return ()=>o.localToWorld(v.set(...p)).toArray();
 }
 return {root,base,part,socket};
}
// Lacquer's enamel already writes the relief mask (0.66) into alpha.
// Read it as transmission on the wolf's outer pelt. Only its front wall
// blends, leaving eyes, spine, teeth and the far limbs sharp underneath.
export function frost(paint){
 const flags={side:FrontSide,transparent:true,depthWrite:false};
 if(paint?.isShaderMaterial){
  const {vertexShader,fragmentShader,uniforms,defines}=paint;
  return new ShaderMaterial({vertexShader,fragmentShader,uniforms,defines,...flags});
 }
 return paint?.clone?Object.assign(paint.clone(),flags,{opacity:.66}):paint;
}
export function enamel(m,path,apex,c,trim=gold,tag=ENAMEL){
 const edge=path.map(p=>lerp(p,apex,.19));
 m.join(path,edge,trim,METAL);
 m.fan(edge,c,tag,apex);
}
export function stud(m,p,w,h,c,light=false){
 const P=(x,y,z=0)=>shift(p,w*x,h*y,w*z);
 enamel(m,[P(0,1),P(-1,0),P(0,-1),P(1,0)],P(0,.03,.55),c,gilt,light?GLOW:ENAMEL);
}
// A rough foot, a polished waist and a differently coloured terminating
// pyramid. The bands run radially, even on the oblique side crystals.
export function crystal(m,a,b,r,col,seed=0,glint=false){
 const axis=unit(sub(b,a)),x=unit(cross(axis,Math.abs(axis[1])>.91?front:up)),y=cross(axis,x);
 const n=6,P=(t,i,radius)=>{
  const f=i*TAU/n+seed;
  return add(lerp(a,b,t),add(mul(x,sin(f)*r*radius),mul(y,cos(f)*r*radius)));
 };
 const cut=(t,radius)=>Array.from({length:n},(_,i)=>P(t+.025*sin(3.18*i+seed),i,radius));
 const [foot,main,tip]=col,base=cut(0,.81),rim=cut(.21,1),cap=cut(.766,.854);
 m.fan(base,foot,ENAMEL);
 m.join(base,rim,i=>i%2?foot:blend(foot,main,.36),ENAMEL);
 for(let i=0;i<n;i++){
  const j=(i+1)%n,lift=.5+.36*cos(seed+i*1.7);
  const dark=tint(main,.43+lift*.59),light=blend(main,tip,.18+lift*.51);
  m.tri(rim[i],cap[j],cap[i],light,ENAMEL);
  m.tri(rim[i],rim[j],cap[j],dark,ENAMEL);
  m.tri(cap[i],cap[j],b,i%3?light:tip,glint&&i===3?GLOW:ENAMEL);
  if(i%2===0)m.tri(cap[i],lerp(cap[i],cap[j],.113),lerp(cap[i],rim[i],.84),tip,ENAMEL);
 }
}
// A bent, full-backed leaf. The two unequal webs and raised rib also
// form the cutting edge of the duelist's barb and the bird's ice vanes.
export function vane(m,a,b,w,normal,col,curve=zero,rib=false,tag=ENAMEL){
 const d=unit(sub(b,a)),x=unit(cross(d,normal)),z=cross(x,d);
 const q=(t,u,v)=>add(add(lerp(a,b,t),mul(curve,sin(Math.PI*t))),add(mul(x,w*u),mul(z,w*v)));
 const row=(t,r)=>[q(t,-r*.84,0),q(t,0,r*.37),q(t,r,0),q(t,0,-r*.23)];
 const crossSections=[row(0,.15),row(.264,.874),row(.523,1),row(.787,.565)];
 const [base,mid,tip]=col;
 m.fan(crossSections[0],base,tag);
 for(let i=0;i<4;i++){
  const f=[1,.78,.55,.669][i],j=(i+1)%4;
  for(let k=0;k<3;k++){
   const L=crossSections[k],R=crossSections[k+1];
   m.quad(L[i],L[j],R[j],R[i],tint(k===0?base:k===1?mid:blend(mid,tip,.4),f),tag);
  }
  m.tri(crossSections[3][i],crossSections[3][j],b,tint(tip,f),tag);
 }
 if(rib){
  wire(m,[...crossSections.map(L=>L[1]),b],[.002,.005,.004,.003,.0008],rib===true?gilt:rib,METAL,4);
  for(const t of [.26,.45,.54]){
   m.tri(q(t,0,.39),q(t+.153,.778,.14),q(t+.047,0,.398),tip,tag);
  }
 }
}
export function seal(m,p,r,c,n=8,light=false){
 const point=(a,k,d)=>shift(p,r*sin(a)*k,r*cos(a)*k,d*r);
 const rim=(k,d)=>line(16,t=>point(TAU*t,k,d)).slice(1);
 m.join(rim(.984,-.31),rim(1,-.059),brass,METAL);
 m.join(rim(1,-.059),rim(.853,.021),gilt,METAL);
 m.fan(rim(.86,.018),night,ENAMEL,point(0,0,.12));
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  m.tri(point(a-.457,.326,.117),point(a,i%2?.62:.861,.076),
   point(a+.457,.326,.117),i%2?gold:gilt,METAL);
 }
 stud(m,shift(p,0,0,r*.15),r*.364,r*.485,c,light);
}
