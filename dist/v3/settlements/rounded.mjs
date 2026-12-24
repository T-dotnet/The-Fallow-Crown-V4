// A carving bench for small figures: the same profiles as the plain Forge,
// turned twice as finely with smooth shading. Phones keep the plain count.
import {Forge,TAU,sin,cos,add,sub,mul,unit,cross,up,front} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';

const {max,abs,hypot}=Math;

export class Rounded extends Forge{
 constructor(){super();this.fine=mobileDisplay()?1:2}
 // Colours and returned rings keep the numbering of the coarser profile.
 lathe(p,profile,c,m=0,n=12,yaw=0,smoothness=0,warp=null,cap=true){
  const k=this.fine;
  const paint=typeof c==='function'?(j,i)=>c(j,Math.floor(i/k)):c;
  return super.lathe(p,profile,paint,m,n*k,yaw,max(smoothness,.86),warp,cap)
   .map(row=>row.filter((_,i)=>i%k===0));
 }
 oval(p,s,c,m=0,n=9,h=5,round=.44,warp=null){super.oval(p,s,c,m,n,h*this.fine,round,warp)}
 rod(a,b,r,s,c,m=0,n=7,capped=true){
  if(!r||!s)return super.rod(a,b,r,s,c,m,n*this.fine,capped);
  n*=this.fine;
  const dir=unit(sub(b,a)),x=unit(cross(abs(dir[1])<.94?up:front,dir)),y=cross(dir,x);
  const out=Array.from({length:n},(_,i)=>add(mul(x,sin(TAU*i/n)),mul(y,cos(TAU*i/n))));
  const A=out.map(v=>add(a,mul(v,r))),B=out.map(v=>add(b,mul(v,s)));
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   this.quad(B[i],B[j],A[j],A[i],c,m,[out[i],out[j],out[j],out[i]]);
  }
  if(capped){this.fan(A,c,m,a);this.fan(B.reverse(),c,m,b)}
 }
}
// Draw into a spare bench, then lay the work in at the given proportions.
export function reshape(m,[x,y,z],draw){
 const spare=new m.constructor();
 draw(spare);
 for(let i=0;i<spare.pos.length;i+=3){
  m.pos.push(spare.pos[i]*x,spare.pos[i+1]*y,spare.pos[i+2]*z);
  const n=[spare.norm[i]/x,spare.norm[i+1]/y,spare.norm[i+2]/z],long=hypot(...n)||1;
  m.norm.push(n[0]/long,n[1]/long,n[2]/long);
 }
 for(const key of ['tone','tags','uv'])for(const v of spare[key])m[key].push(v);
}
