// Smooth modelling for the creatures of Acts IV and V, over the spirit kit:
// moulded masses, round cords, soft tufts and turned fittings.
import {TAU,sin,cos,add,sub,mul,lerp,unit,blend,rgb,gilt,METAL,FUR} from '../../../shrine/forge.mjs';
import {field,sweep,leaf,grain,emit} from '../v3/command/spirit-sculpt.mjs';

const {min,max}=Math;

// One surface from soft-joined solids. Hollows go last. The box is found
// from the solids, and phones cut it from a coarser grain.
export function mould(m,shapes,cell){
 const c=cell*grain(m),solid=shapes.filter(s=>!s.cut);
 const lo=[0,1,2].map(i=>min(...solid.map(s=>s.lo[i]))-4*c);
 const hi=[0,1,2].map(i=>max(...solid.map(s=>s.hi[i]))+4*c);
 const f=field(lo,hi,c);
 f.join(...shapes);
 return f;
}
// Press a point onto the skin along `toward`, then stand it off by `lift`.
export function onto(f,p,toward=[0,0,-1],lift=.004){
 const hit=f.cast(sub(p,mul(unit(toward),.3)),toward,.7);
 return hit?add(hit.p,mul(hit.n,lift)):p;
}
// A round, smooth wire through the control points. `r` may list a radius
// for each point.
export function cord(m,path,r=.005,colour=gilt,mat=METAL,n=8,seg=null){
 const last=path.length-1;
 const at=Array.isArray(r)?u=>{
  const t=u*(r.length-1),i=min(Math.floor(t),r.length-2);
  return r[i]+(r[i+1]-r[i])*(t-i);
 }:()=>r;
 sweep(m,path,u=>[at(u),at(u)],colour,mat,{seg:seg??min(64,max(8,last*3)),n,cap:true});
}
// A full-bodied lock or feather from a to b, broad side towards `normal`,
// its colour running from root to tip.
export function tuft(m,a,b,w,normal,bend,root,tip,mat=FUR,thick=.42,seg=9){
 sweep(m,[a,add(lerp(a,b,.5),bend),b],leaf(w,w*thick),
  u=>blend(root,tip,max(0,min(1,(u-.12)/.76))),mat,{seg,n:thick<.3?6:8,face:normal});
}
// A turned fitting: round about its axis, crisp between the rows of its
// profile [height, half width, half depth].
export function spun(m,p,rows,colour,mat=METAL,n=24){
 if(grain(m)>1)n=max(10,Math.round(n*.6));
 const corner=(j,i,edge)=>{
  const [y,x,z=x]=rows[j],a=TAU*i/n;
  const [y0,x0]=rows[edge],[y1,x1]=rows[edge+1];
  const out=unit([(y1-y0)*sin(a),x0-x1,(y1-y0)*cos(a)]);
  return [add(p,[x*sin(a),y,z*cos(a)]),out];
 };
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
  const c=rgb(typeof colour==='function'?colour(j,i):colour);
  const q=[corner(j,i,j),corner(j,i+1,j),corner(j+1,i+1,j),corner(j+1,i,j)];
  for(const v of [0,1,2,0,2,3])emit(m,q[v][0],q[v][1],c,mat);
 }
 for(const [j,face] of [[0,-1],[rows.length-1,1]]){
  const [y,x,z=x]=rows[j];
  if(x<=0)continue;
  const ring=Array.from({length:n},(_,i)=>add(p,[x*sin(TAU*i/n),y,z*cos(TAU*i/n)]));
  if(face<0)ring.reverse();
  m.fan(ring,rgb(typeof colour==='function'?colour(min(j,rows.length-2),0):colour),mat);
 }
}
