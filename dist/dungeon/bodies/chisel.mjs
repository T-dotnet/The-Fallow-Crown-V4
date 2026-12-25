// A finer chisel for the dungeon's figures. It takes the same strokes as the
// workshop's Forge, but bends limbs along curves, rounds their surfaces and
// lays a warm light and a cool shadow into the pigment of every piece.
import {Forge,TAU,PI,sin,cos,add,sub,mul,unit,cross,lerp,dot,up,front,normal,rgb,shift,GLOW,CLOTH,HORN,STEEL,METAL,ENAMEL} from '../../shrine/forge.mjs';
import {figure as plain} from '../../lantern/foes-work.mjs';

const spline=(a,b,c,d,t)=>[0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t));
export function curve(path,n){
 const out=[],last=path.length-1;
 for(let i=0;i<last;i++)for(let j=0;j<n;j++)out.push(spline(path[Math.max(0,i-1)],path[i],path[i+1],path[Math.min(last,i+2)],j/n));
 out.push(path[last]);return out;
}
export class Chisel extends Forge{
 // Limbs, horns and tails are drawn through their points, never as sticks.
 tube(path,width,c,m=0,n=6,closed=false){
  const r=i=>typeof width==='number'?width:width[Math.min(width.length-1,i)];
  const thick=Math.max(...path.map((_,i)=>r(i))),fine=m===GLOW||thick<.02;
  const k=path.length>12?1:path.length>6?thick<.045?1:2:thick<.012?2:fine||thick<.045?3:4,pts=k>1?curve(path,k):path;
  const w=pts.map((_,i)=>{const u=i/k,j=Math.min(path.length-1,Math.floor(u));return r(j)+(r(Math.min(path.length-1,j+1))-r(j))*(u-j)});
  const sides=thick<.02?4:fine?5:thick>.07?11:thick>.045?8:6;
  let x=null,row=null,ns=null;
  pts.forEach((p,i)=>{
   const v=unit(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)]));
   const y=unit(cross(v,x||(Math.abs(v[1])<.9?up:front)));x=unit(cross(y,v));
   const dirs=Array.from({length:sides},(_,j)=>add(mul(x,sin(TAU*j/sides)),mul(y,cos(TAU*j/sides))));
   const next=dirs.map(d=>add(p,mul(d,w[i])));
   if(row)for(let j=0;j<sides;j++){const q=(j+1)%sides;this.quad(next[j],next[q],row[q],row[j],c,m,[dirs[j],dirs[q],ns[q],ns[j]])}
   if(closed&&i===0)this.fan(next,c,m,p);
   row=next;ns=dirs;
  });
  if(closed)this.fan(row.reverse(),c,m,pts.at(-1));
 }
 rod(a,b,r,s,c,m=0,n=7,capped=true){
  const big=Math.max(r,s);
  if(m===GLOW||big<.022||!r||!s)return super.rod(a,b,r,s,c,m,big>.06?Math.max(n,10):n,capped);
  n=Math.max(n,big>.07?14:10);
  const d=unit(sub(b,a)),x=unit(cross(Math.abs(d[1])<.94?up:front,d)),y=cross(d,x);
  const ds=Array.from({length:n},(_,i)=>add(mul(x,sin(TAU*i/n)),mul(y,cos(TAU*i/n))));
  const A=ds.map(v=>add(a,mul(v,r))),B=ds.map(v=>add(b,mul(v,s)));
  for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(B[i],B[j],A[j],A[i],c,m,[ds[i],ds[j],ds[j],ds[i]])}
  if(capped){this.fan(A.slice(),c,m,a);this.fan(B.slice().reverse(),c,m,b)}
 }
 oval(p,s,c,m=0,n=9,h=5,round=.9,warp=null){
  const big=Math.max(...s);
  if(big>.15){n=Math.max(n,m===CLOTH?13:16);h=Math.max(h,m===CLOTH?7:10)}
  else if(big>.08){n=11;h=7}else if(big>.045){n=9;h=6}else if(big>.022){n=7;h=5}else{n=5;h=3}
  super.lathe(p,Array.from({length:h+1},(_,i)=>{const a=(i/h-.5)*3.11;return [sin(a)*s[1],cos(a)*s[0],cos(a)*s[2]]}),c,m,n,0,round,warp);
 }
 // Cloth and flesh are resampled between their rings. Metal keeps its steps.
 lathe(p,profile,c,m=0,n=12,yaw=0,soft=0,warp=null,cap=true){
  if((m===CLOTH||m===HORN)&&soft>0&&!warp&&profile.length>2){
   const full=profile.map(([y,rx,rz=rx,dx=0,dz=0])=>[y,rx,rz,dx,dz]),fine=[];
   for(let i=0;i<full.length-1;i++)for(let k=0;k<3;k++){const q=j=>full[Math.max(0,Math.min(full.length-1,j))],t=k/3;
    fine.push([0,1,2,3,4].map(a=>{const v=.5*(2*q(i)[a]+(q(i+1)[a]-q(i-1)[a])*t+(2*q(i-1)[a]-5*q(i)[a]+4*q(i+1)[a]-q(i+2)[a])*t*t+(3*q(i)[a]-q(i-1)[a]-3*q(i+1)[a]+q(i+2)[a])*t*t*t);return a===1||a===2?Math.max(.002,v):v}))}
   fine.push(full.at(-1));
   const old=c;return super.lathe(p,fine,typeof old==='function'?(j,i)=>old(Math.floor(j/3),i):old,m,Math.max(n,20),yaw,.92,null,cap);
  }
  return super.lathe(p,profile,c,m,n,yaw,m===METAL||m===STEEL||m===ENAMEL?Math.max(soft,.35):soft,warp,cap);
 }
}
// Shade a finished piece. Undersides cool and deepen, crowns catch warmth.
// Glowing parts keep their colour.
function grade(m){
 let lo=Infinity,hi=-Infinity;
 for(let i=1;i<m.pos.length;i+=3){lo=Math.min(lo,m.pos[i]);hi=Math.max(hi,m.pos[i])}
 const span=Math.max(.08,hi-lo);
 for(let i=0;i<m.tags.length;i++){
  if(m.tags[i]===GLOW)continue;
  const j=i*3,u=(m.pos[j+1]-lo)/span,ny=m.norm[j+1];
  const grain=.035*sin(m.pos[j]*61+m.pos[j+2]*47)*cos(m.pos[j+1]*53);
  const light=.74+.23*u+.15*ny+grain,cool=Math.max(0,-ny)*.5+(1-u)*.32;
  const tone=[m.tone[j],m.tone[j+1],m.tone[j+2]],mean=(tone[0]+tone[1]+tone[2])/3;
  const rich=1.16,tint=[1.05-.17*cool,1-.08*cool,.94+.24*cool];
  for(let k=0;k<3;k++)m.tone[j+k]=Math.max(0,Math.min(1,(mean+(tone[k]-mean)*rich)*light*tint[k]));
 }
}
export function figure(art,name){
 const r=plain(art,name);
 r.part=(parent,title,p,build,mat=art.paint)=>{
  const m=new Chisel();build(m);grade(m);
  const mesh=m.bake(parent,mat,p);mesh.name=title;return mesh;
 };
 return r;
}
