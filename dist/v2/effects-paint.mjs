// Two reusable streams, one for opaque enamels and one for light. Every
// vertex is in board space, depth-tested against the live scene. No textures,
// particles integrated over time or separate render surface are necessary.
import * as T from '../shrine/vendor/three.module.min.js';
import {spellLight,radiance} from '../shrine/spell-light.mjs';
import {add,sub,mul,lerp,up,side,front,cross,unit,clamp,sin,cos,TAU} from '../shrine/forge.mjs';

export const gilt=[1,.59,.11],foil=[1,.86,.43],paper=[1,.97,.76],pearl=[.86,.99,1],
 ice=[.08,.76,1],lapis=[.09,.34,1],sea=[.01,.92,.79],jade=[.08,.91,.46],
 scarlet=[1,.07,.012],flame=[1,.32,.021],wine=[.48,.018,.012],stone=[.11,.22,.33];

const vertexShader=`
 attribute vec4 pigment;
 varying vec4 tint;
 varying vec2 coord;
 void main(){
  tint=pigment;coord=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragmentShader=light=>`
 varying vec4 tint;
 varying vec2 coord;
 ${light?radiance:''}
 void main(){
  ${light?'gl_FragColor=radiance(tint,coord);':'float a=max(0.,1.-dot(coord,coord));gl_FragColor=vec4(tint.rgb,tint.a*a*a);'}
 }`;

function stream(parent,light,size){
 const geometry=new T.BufferGeometry();
 function attribute(name,stride){
  const a=new T.BufferAttribute(new Float32Array(stride*size),stride);
  a.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute(name,a);
  return a;
 }
 const position=attribute('position',3),tint=attribute('pigment',4),uv=attribute('uv',2);
 const material=new T.ShaderMaterial({vertexShader,fragmentShader:fragmentShader(light),side:T.DoubleSide,
  blending:light?T.AdditiveBlending:T.NormalBlending,transparent:true,depthWrite:false,forceSinglePass:true});
 const mesh=new T.Mesh(geometry,material);
 mesh.name=light?'Choir · gilded light':'Choir · enamel';
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=light?32:31;
 parent.add(mesh);
 let n=0;
 function vertex(p,c,a,x=0,y=0){
  position.setXYZ(n,p[0],p[1],p[2]);
  tint.setXYZW(n,c[0],c[1],c[2],clamp(a));uv.setXY(n,x,y);n++;
 }
 function tri(a,b,c,tone,opacity=1){
  if(opacity<=.002||n+3>size)return;
  vertex(a,tone,opacity);vertex(b,tone,opacity);vertex(c,tone,opacity);
 }
 function facet(a,b,c,base,edge,tip,opacity){
  if(opacity<=.002||n+3>size)return;
  vertex(a,base,opacity);vertex(b,edge,opacity);vertex(c,tip,opacity);
 }
 function quad(a,b,c,d,tone,head=1,tail=head,soft=0){
  if(Math.max(head,tail)<=.002||n+6>size)return;
  vertex(a,tone,head,-soft);vertex(b,tone,head,soft);vertex(c,tone,tail,soft);
  vertex(a,tone,head,-soft);vertex(c,tone,tail,soft);vertex(d,tone,tail,-soft);
 }
 function spot(p,right,high,tone,alpha){
  if(alpha<=.002||n+6>size)return;
  const a=sub(sub(p,right),high),b=sub(add(p,right),high),c=add(add(p,right),high),d=add(sub(p,right),high);
  vertex(a,tone,alpha,-1,-1);vertex(b,tone,alpha,1,-1);vertex(c,tone,alpha,1,1);
  vertex(a,tone,alpha,-1,-1);vertex(c,tone,alpha,1,1);vertex(d,tone,alpha,-1,1);
 }
 function finish(){
  geometry.setDrawRange(0,n);mesh.visible=n>0;
  if(n)for(const a of [position,tint,uv]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true;
  }
 }
 return {tri,facet,quad,spot,mesh,finish,clear(){n=0},get vertices(){return n}};
}

export function paintBox(art){
 const ink=stream(art.hidden,false,8190),light=stream(art.hidden,true,24576);
 let right=side,high=up,eye=front;
 function begin(view){
  ink.clear();light.clear();
  right=[cos(view.yaw),0,-sin(view.yaw)];
  eye=[sin(view.yaw)*cos(view.pitch),sin(view.pitch),cos(view.yaw)*cos(view.pitch)];
  high=cross(eye,right);
 }
 function finish(){ink.finish();light.finish()}
 // Use the visible silhouette of a rod as its facing normal. Even a bolt
 // aimed directly at the camera keeps a finite, non-flipping cross-section.
 function line(a,b,width,tone,alpha=1,end=alpha,soft=0,pen=light){
  if(width<=0||Math.max(alpha,end)<.002)return;
  const axis=cross(sub(b,a),eye);
  const span=mul(Math.hypot(...axis)<.00001?right:unit(axis),width);
  pen.quad(sub(a,span),add(a,span),add(b,span),sub(b,span),tone,alpha,end,soft);
 }
 function glow(p,r,tone,a=1,h=r){
  light.spot(p,mul(right,r),mul(high,h),tone,a);
 }
 function gleam(p,r,tone,a,angle=0){
  if(a<.002)return;
  glow(p,r*.75,tone,.37*a);
  const x=add(mul(right,cos(angle)),mul(high,sin(angle)));
  const y=cross(eye,x);
  for(const k of [-1,1]){
   const h=mul(y,k*r),w=mul(x,k*r*.74);
   light.tri(sub(p,mul(x,r*.108)),add(p,h),add(p,mul(x,r*.108)),tone,a);
   light.tri(sub(p,mul(y,r*.073)),add(p,w),add(p,mul(y,r*.073)),tone,a);
  }
  glow(p,.16*r,paper,a);
 }
 function ring(p,r,width,tone,a,n=40,x=side,y=front,phase=0,sweep=TAU){
  if(a<=.002||r<.003||width<=0)return;
  const at=t=>add(mul(x,cos(t)),mul(y,sin(t)));
  let dir=at(phase);
  for(let i=1;i<=n;i++){
   const to=at(phase+sweep*i/n);
   light.quad(add(p,mul(dir,r-width)),add(p,mul(dir,r+width)),add(p,mul(to,r+width)),add(p,mul(to,r-width)),tone,a);
   dir=to;
  }
 }
 function medallion(p,r,tone,a,angle=0,x=side,y=front,count=8){
  if(a<=.01||r<.015)return;
  const at=(theta,d)=>add(p,add(mul(x,r*d*cos(theta)),mul(y,r*d*sin(theta))));
  ring(p,r*.94,.009,tone,a*.8,count*5,x,y);
  ring(p,r*.82,.005,gilt,.87*a,count*5,x,y);
  ring(p,r*.53,.008,foil,.77*a,count,x,y,angle);
  for(let i=0;i<count;i++){
   const b=angle+i*TAU/count;
   const tip=at(b,i%2?1:1.13),root=at(b,.49);
   const l=at(b-.72/count,.8),h=at(b+.72/count,.8);
   light.tri(root,l,tip,tone,.66*a);light.tri(root,h,tip,foil,.86*a);
   line(at(b-.7/count,.46),at(b+1.5/count,.19),.006,tone,.83*a,.24*a);
  }
 }
 // The rose cuts are 3D gemstones. Alternate bright facets share a crisp
 // silhouette with an indigo or vermilion shaded half.
 function gem(base,tip,radius,shade,tone,alpha,phase=0){
  if(alpha<.005||radius<.001)return;
  const axis=unit(sub(tip,base));
  const x=unit(cross(axis,Math.abs(axis[1])<.92?up:side)),z=cross(x,axis);
  const center=lerp(base,tip,.36);
  const edge=a=>add(center,add(mul(x,radius*cos(a)),mul(z,radius*sin(a))));
  let prev=edge(phase);
  for(let i=1;i<=4;i++){
   const next=edge(phase+TAU*i/4);
   ink.tri(prev,next,base,shade,.9*alpha);
   ink.tri(prev,next,tip,i%2?shade:tone,.95*alpha);
   if(i%2)line(prev,tip,Math.min(.008,radius*.14),tone,.78*alpha,.38*alpha);
   prev=next;
  }
 }
 function illuminate(p,tone,amount,hit=0){
  spellLight(art.u,p,tone,amount);
  art.u.hit.value=hit;
 }
 return {begin,finish,ink,light,line,glow,gleam,ring,medallion,gem,illuminate,
  get x(){return right},get y(){return high},get eye(){return eye}};
}
