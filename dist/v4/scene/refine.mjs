import {BufferGeometry,Float32BufferAttribute,Uint8BufferAttribute} from '../../shrine/vendor/three.module.min.js';
import {FACE,SKIN,GLAZE,ENAMEL} from '../../shrine/forge.mjs';

// Curved subdivision for the finished miniatures. Every triangle becomes a
// cubic patch that bows out to meet the surrounding surface, so a ten sided
// greave turns round without a second model. Pigment, UVs and surface tags
// are interpolated, which keeps the paint exactly where it was.
//
// Edges sharper than the crease angle stay hard. Their curve is shared by
// both neighbours, so splitting the normals never opens a crack.
const keepNormals=new Set([FACE,SKIN,GLAZE]);

export function refineGeometry(source,{level=2,crease=47,gem=18,range}={}){
 const {position,normal,pigment,surface,uv}=source.attributes;
 const index=source.index,corners=index?index.count:position.count;
 const vertex=i=>index?index.getX(i):i;
 const ids=new Map(),px=[],tri=[],from=[];
 const weld=i=>{
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const key=Math.round(x*5e4)+'_'+Math.round(y*5e4)+'_'+Math.round(z*5e4);
  let id=ids.get(key);
  if(id===undefined){id=px.length/3;ids.set(key,id);px.push(x,y,z)}
  return id;
 };
 // A costume can retire part of the original mesh (a crest or a rest
 // bowstring). Leave those corners out of the weld and the new surface.
 const start=range?.start??0,end=Math.min(corners,start+(range?.count??Infinity));
 for(let i=start;i+2<end;i+=3){
  const v=[vertex(i),vertex(i+1),vertex(i+2)],[a,b,c]=v.map(weld);
  if(a===b||b===c||c===a)continue;
  tri.push(a,b,c);from.push(...v);
 }
 const count=tri.length/3,face=new Float64Array(count*3),area=new Float64Array(count);
 const around=Array.from({length:px.length/3},()=>[]);
 for(let f=0;f<count;f++){
  const [a,b,c]=[0,1,2].map(k=>tri[f*3+k]*3);
  const ux=px[b]-px[a],uy=px[b+1]-px[a+1],uz=px[b+2]-px[a+2];
  const vx=px[c]-px[a],vy=px[c+1]-px[a+1],vz=px[c+2]-px[a+2];
  const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],l=Math.hypot(...n)||1;
  for(let k=0;k<3;k++){face[f*3+k]=n[k]/l;around[tri[f*3+k]].push(f)}
  area[f]=l;
 }
 const tag=f=>surface.getX(from[f*3])%128;
 const hard=Math.cos(crease*Math.PI/180),cut=Math.cos(gem*Math.PI/180);
 const limit=(f,g)=>tag(f)===ENAMEL||tag(g)===ENAMEL?cut:hard;
 const facing=(f,g)=>face[f*3]*face[g*3]+face[f*3+1]*face[g*3+1]+face[f*3+2]*face[g*3+2];
 const norm=new Float64Array(count*9);
 for(let f=0;f<count;f++)for(let k=0;k<3;k++){
  let x=0,y=0,z=0;
  for(const g of around[tri[f*3+k]])if(g===f||facing(f,g)>limit(f,g)){
   x+=face[g*3]*area[g];y+=face[g*3+1]*area[g];z+=face[g*3+2]*area[g];
  }
  const l=Math.hypot(x,y,z)||1,o=f*9+k*3;
  norm[o]=x/l;norm[o+1]=y/l;norm[o+2]=z/l;
 }
 // Gather both sides of each welded edge.
 const size=px.length/3,edges=new Map();
 for(let f=0;f<count;f++)for(let k=0;k<3;k++){
  const a=tri[f*3+k],b=tri[f*3+(k+1)%3],lo=Math.min(a,b),hi=Math.max(a,b),key=lo*size+hi;
  let e=edges.get(key);if(!e)edges.set(key,e={lo,hi,f:[],q:null,sharp:true});
  e.f.push(f);
 }
 const rim=new Map();
 for(const e of edges.values()){
  e.sharp=e.f.length!==2||facing(e.f[0],e.f[1])<=limit(e.f[0],e.f[1]);
  if(e.sharp)for(const [a,b] of [[e.lo,e.hi],[e.hi,e.lo]]){
   if(!rim.has(a))rim.set(a,[]);
   rim.get(a).push(b);
  }
 }
 const P=i=>[px[i*3],px[i*3+1],px[i*3+2]];
 const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],length=a=>Math.hypot(...a)||1e-9;
 const inner=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 // Follow a gently turning border. Real corners remain corners.
 function along(a,b){
  const A=P(a),d=minus(P(b),A),l=length(d),next=rim.get(a)||[];
  if(next.length===2){
   const back=minus(A,P(next[0]===b?next[1]:next[0])),m=length(back);
   if(inner(d,back)/(l*m)>.64){
    const t=d.map((v,k)=>v/l+back[k]/m),s=length(t);
    return A.map((v,k)=>v+t[k]/s*l/3);
   }
  }
  return A.map((v,k)=>v+d[k]/3);
 }
 function curved(a,b,e){
  const A=P(a),d=minus(P(b),A),n=[0,0,0];
  for(const f of e.f)for(let k=0;k<3;k++)if(tri[f*3+k]===a)for(let j=0;j<3;j++)n[j]+=norm[f*9+k*3+j];
  const l=length(n);for(let j=0;j<3;j++)n[j]/=l;
  const span=length(d),w=Math.max(-.6*span,Math.min(.6*span,inner(d,n)));
  return A.map((v,k)=>v+(d[k]-w*n[k])/3);
 }
 function controls(a,b){
  const lo=Math.min(a,b),hi=Math.max(a,b),e=edges.get(lo*size+hi);
  if(!e.q)e.q=e.sharp?[along(lo,hi),along(hi,lo)]:[curved(lo,hi,e),curved(hi,lo,e)];
  return a===lo?e.q:[e.q[1],e.q[0]];
 }
 const total=count*level*level*3;
 const out={position:new Float32Array(total*3),normal:new Float32Array(total*3),pigment:new Float32Array(total*3),surface:new Uint8Array(total),uv:new Float32Array(total*2)};
 let at=0;
 for(let f=0;f<count;f++){
  const ids=[0,1,2].map(k=>tri[f*3+k]),src=[0,1,2].map(k=>from[f*3+k]),[A,B,C]=ids.map(P);
  const mode=surface.getX(src[0]);
  const N=src.map((i,k)=>{
   const own=[normal.getX(i),normal.getY(i),normal.getZ(i)],o=f*9+k*3;
   if(keepNormals.has(mode%128))return own;
   const n=[norm[o],norm[o+1],norm[o+2]];
   return inner(n,own)<0?n.map(v=>-v):n;
  });
  const tone=src.map(i=>[pigment.getX(i),pigment.getY(i),pigment.getZ(i)]),sheet=src.map(i=>[uv.getX(i),uv.getY(i)]);
  let q;
  if(level>1){
   const [ab,ba]=controls(ids[0],ids[1]),[bc,cb]=controls(ids[1],ids[2]),[ca,ac]=controls(ids[2],ids[0]);
   const mid=A.map((v,k)=>{
    const e=(ab[k]+ba[k]+bc[k]+cb[k]+ca[k]+ac[k])/6;
    return e+(e-(v+B[k]+C[k])/3)/2;
   });
   q={ab,ba,bc,cb,ca,ac,mid};
  }
  const put=(i,j)=>{
   const v=i/level,w=j/level,u=1-v-w;
   for(let k=0;k<3;k++){
    out.position[at*3+k]=q?A[k]*u*u*u+B[k]*v*v*v+C[k]*w*w*w+
     3*(q.ab[k]*u*u*v+q.ba[k]*u*v*v+q.bc[k]*v*v*w+q.cb[k]*v*w*w+q.ca[k]*w*w*u+q.ac[k]*w*u*u)+6*q.mid[k]*u*v*w:
     A[k]*u+B[k]*v+C[k]*w;
    out.pigment[at*3+k]=tone[0][k]*u+tone[1][k]*v+tone[2][k]*w;
   }
   const n=[0,1,2].map(k=>N[0][k]*u+N[1][k]*v+N[2][k]*w),l=length(n);
   for(let k=0;k<3;k++)out.normal[at*3+k]=n[k]/l;
   for(let k=0;k<2;k++)out.uv[at*2+k]=sheet[0][k]*u+sheet[1][k]*v+sheet[2][k]*w;
   out.surface[at++]=mode;
  };
  for(let i=0;i<level;i++)for(let j=0;j<level-i;j++){
   put(i,j);put(i+1,j);put(i,j+1);
   if(i+j<level-1){put(i+1,j);put(i+1,j+1);put(i,j+1)}
  }
 }
 const g=new BufferGeometry();
 for(const [name,width] of [['position',3],['normal',3],['pigment',3],['surface',1],['uv',2]])
  g.setAttribute(name,name==='surface'?new Uint8BufferAttribute(out[name],1):new Float32BufferAttribute(out[name],width));
 g.computeBoundingSphere();
 return g;
}

export function triangles(root){
 let n=0;
 root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.pigment)n+=(o.geometry.index||o.geometry.attributes.position).count/3});
 return n;
}

// Spend the detail where an outline shows it. The head already carries half
// of the original model, while the boots and greaves had almost none.
export function refineFigure(actor,{head=1,hair=2,cloth=2,body=3,limbs=3,legs=limbs,hands=2,arms=2}={}){
 const fit=(mesh,options)=>{
  if(!mesh?.isMesh||!mesh.geometry.attributes.pigment)return;
  const old=mesh.geometry;
  mesh.geometry=refineGeometry(old,options);
  old.dispose();
 };
 const own=(joint,options,skip=[])=>{for(const o of [...joint.children])if(!skip.includes(o))fit(o,options)};
 own(actor.neck,{level:head,crease:60});
 for(const mesh of actor.neck.children)for(const o of mesh.children)fit(o,{level:hair,crease:62});
 own(actor.torso,{level:body},[actor.cape,...actor.tails]);
 own(actor.rig,{level:body});
 fit(actor.cape,{level:cloth,crease:70});
 for(const tail of actor.tails)fit(tail,{level:4,crease:75});
 for(const {thigh,shin,foot} of actor.legs)for(const joint of [thigh,shin,foot])own(joint,{level:legs});
 for(const {shoulder,elbow,hand} of actor.arms){
  own(shoulder,{level:limbs});own(elbow,{level:limbs});
  own(hand,{level:hands},[actor.sword,actor.guard]);
 }
 fit(actor.sword,{level:arms,crease:24});
 if(actor.guard){fit(actor.guard,{level:arms,crease:24});own(actor.guard,{level:arms})}
 return actor;
}
