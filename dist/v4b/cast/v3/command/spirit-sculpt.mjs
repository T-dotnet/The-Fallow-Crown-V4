// Smooth sculpting for the weather spirits. A body is one surface: its limbs,
// neck and haunches are soft-unioned in a distance field and meshed once. Fur,
// feathers and horns are swept along curves. Both write into a court Forge.
import {add,sub,mul,lerp,cross,unit,dot,hypot,clamp,sin,cos,TAU,rgb,GLOW,ENAMEL} from '../../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../../shrine/resolution.mjs';

const {min,max,sqrt,abs,floor,ceil,round}=Math;
// Phones build the same sculptures from a coarser grain. A caller may set
// m.light itself; otherwise the device decides, on the first cut.
export const grain=m=>(m.light??=mobileDisplay())?1.9:1;
// A sculpture has tens of thousands of corners: write them without spreading.
export function emit(m,p,n,c,kind){
 m.pos.push(p[0],p[1],p[2]);m.norm.push(n[0],n[1],n[2]);m.tone.push(c[0],c[1],c[2]);
 m.tags.push(kind);m.uv.push(0,0);
}

// The primitives. Each knows the box outside which it cannot matter.
export function ball(at,r,k=.012){
 return {k,lo:at.map(v=>v-r),hi:at.map(v=>v+r),d:(x,y,z)=>hypot(x-at[0],y-at[1],z-at[2])-r};
}
export function egg(at,r,k=.012){
 return {k,lo:at.map((v,i)=>v-r[i]),hi:at.map((v,i)=>v+r[i]),d:(x,y,z)=>{
  const u=(x-at[0])/r[0],v=(y-at[1])/r[1],w=(z-at[2])/r[2];
  const a=hypot(u,v,w),b=hypot(u/r[0],v/r[1],w/r[2]);
  return b?a*(a-1)/b:-min(...r);
 }};
}
// A capsule with a different radius at either end.
export function bone(a,b,r,s,k=.012){
 const ab=sub(b,a),long=dot(ab,ab);
 return {k,lo:a.map((v,i)=>min(v-r,b[i]-s)),hi:a.map((v,i)=>max(v+r,b[i]+s)),d:(x,y,z)=>{
  const t=clamp(((x-a[0])*ab[0]+(y-a[1])*ab[1]+(z-a[2])*ab[2])/long);
  return hypot(x-a[0]-ab[0]*t,y-a[1]-ab[1]*t,z-a[2]-ab[2]*t)-(r+(s-r)*t);
 }};
}

// A hollow pressed into whatever has been joined so far.
export const carve=shape=>({...shape,cut:true});
// Smooth 0..1 variation, so paint drifts across a surface instead of
// changing from one face to the next.
export function mottle(x,y,z){
 const at=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-floor(v)};
 const i=floor(x),j=floor(y),k=floor(z),f=[x-i,y-j,z-k].map(v=>v*v*(3-2*v));
 let out=0;
 for(let c=0;c<8;c++)out+=at(i+(c&1),j+(c>>1&1),k+(c>>2&1))*
  (c&1?f[0]:1-f[0])*(c&2?f[1]:1-f[1])*(c&4?f[2]:1-f[2]);
 return out;
}

export function field(lo,hi,cell){
 const n=[0,1,2].map(i=>ceil((hi[i]-lo[i])/cell)+1);
 const [nx,ny,nz]=n,value=new Float32Array(nx*ny*nz).fill(1);
 const step=[1,nx,nx*ny];
 const at=(x,y,z)=>x+nx*(y+ny*z);
 function join(...shapes){
  for(const {k,d,lo:a,hi:b,cut} of shapes){
   const from=a.map((v,i)=>max(0,floor((v-k-2*cell-lo[i])/cell)));
   const to=b.map((v,i)=>min(n[i]-1,ceil((v+k+2*cell-lo[i])/cell)));
   for(let z=from[2];z<=to[2];z++)for(let y=from[1];y<=to[1];y++)for(let x=from[0];x<=to[0];x++){
    const i=at(x,y,z),old=value[i],near=d(lo[0]+x*cell,lo[1]+y*cell,lo[2]+z*cell);
    const h=k?max(k-abs(old-near),0)/k:0;
    const rim=cut&&k?max(k-abs(old+near),0)/k:0;
     value[i]=cut?max(old,-near)+rim*rim*k*.25:min(old,near)-h*h*k*.25;
   }
  }
 }
 // Trilinear reads, of the distance and of its slope.
 const top=value.length-1;
 function blend(p,near,far){
  let x=(p[0]-lo[0])/cell,y=(p[1]-lo[1])/cell,z=(p[2]-lo[2])/cell;
  x=x<0?0:x>nx-1.001?nx-1.001:x;y=y<0?0:y>ny-1.001?ny-1.001:y;z=z<0?0:z>nz-1.001?nz-1.001:z;
  const i=x|0,j=y|0,k=z|0,u=x-i,v=y-j,w=z-k;
  let out=0;
  for(let c=0;c<8;c++){
   const q=i+(c&1)+nx*(j+(c>>1&1)+ny*(k+(c>>2&1)));
   const a=q+near,b=q-far;
   out+=(far?value[a>top?top:a]-value[b<0?0:b]:value[q])*(c&1?u:1-u)*(c&2?v:1-v)*(c&4?w:1-w);
  }
  return out;
 }
 const sample=p=>blend(p,0,0);
 const slope=p=>unit([blend(p,1,1),blend(p,nx,nx),blend(p,nx*ny,nx*ny)]);
 // Walk in from outside until the ray meets the skin.
 function cast(from,toward,reach=.4){
  const dir=unit(toward);
  let p=from;
  for(let t=0;t<reach;t+=cell*.5){
   p=add(from,mul(dir,t));
   if(sample(p)<=0)return {p,n:slope(p)};
  }
  return null;
 }
 // Surface nets: one vertex in every cell the skin crosses, one quad across
 // every grid edge whose ends disagree.
 function skin(m,colour,mat){
  const ids=new Int32Array(value.length).fill(-1),verts=[];
  const corners=Array.from({length:8},(_,j)=>[j&1,j>>1&1,j>>2&1]);
  const edges=[];
  for(let a=0;a<8;a++)for(let axis=0;axis<3;axis++)if(!(a>>axis&1))edges.push([a,a|1<<axis]);
  const d=new Float32Array(8);
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
   const i=at(x,y,z);
   let inside=0;
   for(let j=0;j<8;j++){d[j]=value[i+(j&1)+nx*(j>>1&1)+nx*ny*(j>>2&1)];if(d[j]<0)inside++}
   if(!inside||inside===8)continue;
   const sum=[0,0,0];
   let hits=0;
   for(const [a,b] of edges){
    if(d[a]<0===d[b]<0)continue;
    const t=d[a]/(d[a]-d[b]);
    for(let k=0;k<3;k++)sum[k]+=corners[a][k]+(corners[b][k]-corners[a][k])*t;
    hits++;
   }
   const p=[x,y,z].map((v,k)=>lo[k]+(v+sum[k]/hits)*cell),normal=slope(p);
   ids[i]=verts.length;
   verts.push({p,n:normal,c:rgb(colour(p,normal))});
  }
  const put=v=>emit(m,v.p,v.n,v.c,mat);
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const i=at(x,y,z);
   for(let axis=0;axis<3;axis++){
    const here=value[i]<0;
    if(here===value[i+step[axis]]<0)continue;
    const u=step[(axis+1)%3],v=step[(axis+2)%3];
    const q=[i-u-v,i-v,i,i-u].map(c=>verts[ids[c]]);
    if(q.some(c=>!c))continue;
    if(!here)q.reverse();
    for(const j of [0,1,2,0,2,3])put(q[j]);
   }
  }
  return verts;
 }
 return {join,sample,cast,skin};
}

// A smooth curve through the control points, with u from end to end.
export function curve(points){
 const last=points.length-1;
 return u=>{
  const t=clamp(u)*last,i=min(floor(t),last-1),f=t-i;
  const [a,b,c,d]=[i-1,i,i+1,i+2].map(j=>points[clamp(j,0,last)]);
  return b.map((v,k)=>.5*(2*v+(c[k]-a[k])*f+(2*a[k]-5*v+4*c[k]-d[k])*f*f+(3*v-a[k]-3*c[k]+d[k])*f*f*f));
 };
}
// Sweep an ellipse along a curve. `half` gives its two radii at u, `face`
// turns the broad side. Colour and material may vary with u and the angle.
export function sweep(m,path,half,colour,mat=ENAMEL,{seg=12,n=8,face=[0,0,1],cap=false}={}){
 if(grain(m)>1){seg=max(3,round(seg*.55));n=max(4,round(n*.65))}
 const line=typeof path==='function'?path:curve(path);
 const rows=[];
 let side=null;
 for(let j=0;j<=seg;j++){
  const u=j/seg,p=line(u),along=unit(sub(line(u+1/seg),line(u-1/seg)));
  let next=cross(side?cross(along,side):face,along);
  if(hypot(...next)<1e-5)next=cross(abs(along[1])<.9?[0,1,0]:[1,0,0],along);
  side=unit(next);
  const up=unit(cross(along,side)),[w,t]=half(u);
  rows.push(Array.from({length:n},(_,i)=>{
   const a=TAU*i/n;
   return add(p,add(mul(side,cos(a)*max(w,2e-4)),mul(up,sin(a)*max(t,2e-4))));
  }));
 }
 const normals=rows.map((row,j)=>row.map((_,i)=>unit(cross(
  sub(row[(i+1)%n],row[(i+n-1)%n]),
  sub(rows[min(j+1,seg)][i],rows[max(j-1,0)][i])))));
 const put=(j,i,c,k)=>emit(m,rows[j][i],normals[j][i],c,k);
 const pick=(v,u,a)=>typeof v==='function'?v(u,a):v;
 for(let j=0;j<seg;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,u=(j+.5)/seg,a=TAU*(i+.5)/n;
  const c=rgb(pick(colour,u,a)),kind=pick(mat,u,a);
  put(j,i,c,kind);put(j,k,c,kind);put(j+1,k,c,kind);
  put(j,i,c,kind);put(j+1,k,c,kind);put(j+1,i,c,kind);
 }
 m.fan([...rows[0]].reverse(),rgb(pick(colour,0,0)),pick(mat,0,0));
 if(cap)m.fan(rows[seg],rgb(pick(colour,1,0)),pick(mat,1,0));
}
// A limb turned from rows of [y, half width, half depth, x, z], smooth
// where a lathe would show its sides.
export function turned(m,rows,colour,mat,{seg=18,n=14}={}){
 const line=curve(rows.map(r=>[r[3]||0,r[0],r[4]||0])),half=curve(rows.map(r=>[r[1],r[2],0]));
 sweep(m,line,u=>half(u),colour,mat,{seg,n,cap:true});
}
// A leaf-shaped lock: narrow at the root, full a third of the way, a point.
export const leaf=(w,t=w*.3)=>u=>{
 const k=u<.32?.55+.45*sin(u/.32*1.5708):1-((u-.32)/.68)**1.7;
 return [w*k,t*k];
};
// Poisson-ish picks from a skin's vertices, so a pelt never clumps.
export function spread(verts,spacing,keep=()=>true){
 const cells=new Map(),out=[];
 const key=p=>p.map(v=>floor(v/spacing));
 for(const v of verts){
  if(!keep(v))continue;
  const [x,y,z]=key(v.p);
  let free=true;
  for(let dx=-1;dx<=1&&free;dx++)for(let dy=-1;dy<=1&&free;dy++)for(let dz=-1;dz<=1&&free;dz++)
   for(const o of cells.get((x+dx)+','+(y+dy)+','+(z+dz))||[])if(hypot(...sub(o.p,v.p))<spacing){free=false;break}
  if(!free)continue;
  const id=x+','+y+','+z;
  cells.set(id,[...cells.get(id)||[],v]);
  out.push(v);
 }
 return out;
}
// One lock lying on the skin, combed along `flow` with its tip just raised.
export function lock(m,{p,n},flow,length,width,colour,mat,lift=.25){
 let comb=sub(flow,mul(n,dot(flow,n)));
 if(hypot(...comb)<.15)comb=sub([0,-1,0],mul(n,-n[1]));
 comb=unit(comb);
 width*=grain(m);
 const step=(f,h)=>add(p,add(mul(comb,length*f),mul(n,h)));
 sweep(m,[step(-.08,-width*.3),step(.45,length*lift*.55),step(1,length*lift)],
  leaf(width),colour,mat,{seg:5,n:4,face:n});
}

// A domed eye set in the head: dark lid, lit iris, pupil and catch light.
export function eye(m,at,facing,w,h,iris,{pupil=[.42,.62],tilt=0,lid='121030'}={}){
 const f=unit(facing);
 let right=unit(cross([0,1,0],f)),up=unit(cross(f,right));
 [right,up]=[add(mul(right,cos(tilt)),mul(up,sin(tilt))),add(mul(up,cos(tilt)),mul(right,-sin(tilt)))];
 const depth=h*.55;
 const point=(r,a,lift=0)=>{
  const x=r*cos(a),y=r*sin(a);
  return add(at,add(add(mul(right,x*w),mul(up,y*h*(1-.18*x*x))),mul(f,depth*(1-r*r*.8)+lift)));
 };
 const paint=(r,a)=>{
  const x=r*cos(a),y=r*sin(a);
  if(hypot(x/pupil[0],y/pupil[1])<1)return ['0b0818',ENAMEL];
  if(r>.82)return [lid,ENAMEL];
  return [lerp(rgb(iris),[1,1,.86],clamp(-y*.55)),GLOW];
 };
 const small=grain(m)>1,rings=small?5:9,n=small?14:24;
 for(let j=0;j<rings;j++)for(let i=0;i<n;i++){
  const r=j/rings,s=(j+1)/rings,a=TAU*i/n,b=TAU*(i+1)/n;
  const [c,k]=paint((r+s)/2,(a+b)/2);
  const q=[[r,a],[s,a],[s,b],[r,b]].map(([r,a])=>[point(r,a),unit(add(f,mul(sub(point(r,a),at),18)))]);
  for(const v of [0,1,2,0,2,3])emit(m,q[v][0],q[v][1],rgb(c),k);
 }
 for(const [from,to,r] of [[.04,.96,h*.2],[1.08,1.92,h*.09]])
  sweep(m,u=>point(1.02,3.14159*(from+(to-from)*u),r*.4),u=>Array(2).fill(r*(.25+.75*sin(u*3.14159))),
   lid,ENAMEL,{seg:16,n:6,face:f});
 const glint=point(.42,2.1,h*.12);
 sweep(m,u=>add(glint,mul(up,(u-.5)*h*.3)),u=>Array(2).fill(h*.15*sqrt(max(0,sin(u*3.14159)))),
  'fffbe8',GLOW,{seg:6,n:8,face:f});
}
