import {nodes} from './glassfen-engine.mjs';
export const mark = {
 camp:[-5.3,3.8],start:[-4.45,2.1],plank1:[-2.95,1.67],plank2:[-1.10,1.68],
 plank3:[.90,1.68],plank4:[2.78,1.67],reeds:[4.25,1.78],beacon:[5.58,2.60],
 stairs:[-5.12,.08],west:[-4.68,-1.82],crest:[-2.8,-3.02],lookout:[-.55,-3.08],ledge:[1.65,-2.97],steps:[3.48,-1.28]
};
const isBoard=id=>nodes[id].kind==='plank';
export const boardY=.44;
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export const mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
export function waterline(weather='Clear'){return weather==='Storm'?.53:weather==='Fog'?.16:.11;}
export function height(x,z){
 const head=1.04+1.6*ease((.8-z)/3.45);
 const edge=ease((z-.11*x-.37)*1.25);
 const banks=ease((Math.abs(x)-2.84)/1.82);
 const separate=ease((1.68+ .20*Math.sin(x*1.1)-z)*1.22);
 const mound=(.46+.10*Math.sin(x*1.8+z*2.35)+.12*Math.cos(x*2.7-z*.7))*(1-.38*separate);
 const upper=head*separate;
 const land=mix(upper,upper*banks+banks*.50,edge);
 return -.24+land+mound*.53;
}
export function location(id) {
 const [x,z]=mark[id];return [x,isBoard(id)?boardY:height(x,z)+.065,z];
}
export const point=(x,z)=>[x,height(x,z),z];
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s);};
export const sub=(a,b)=>a.map((x,i)=>x-b[i]);
export const add=(a,b)=>a.map((x,i)=>x+b[i]);
export const scale=(a,n)=>a.map(x=>x*n);
export const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
export const unit=a=>scale(a,1/(Math.hypot(...a)||1));
export const shade=(c,k)=>c.map(x=>clamp(x*k));
export const color=s=>s.match(/.{2}/g).map(x=>parseInt(x,16)/255);
export class Mesh {
 data=[];
 tri(a,b,c,col,mat=0,opacity=1){
  const n=unit(cross(sub(b,a),sub(c,a)));
  for(const p of [a,b,c])this.data.push(...p,...n,...col,mat,opacity);
 }
 quad(a,b,c,d,col,mat=0,opacity=1){
  this.tri(a,b,c,col,mat,opacity);this.tri(a,c,d,col,mat,opacity);
 }
 box(center,sizes,col,mat=0,yaw=0) {
  const [rx,ry,rz]=scale(sizes,.5),co=Math.cos(yaw),si=Math.sin(yaw);
  const pts=[[-rx,-ry,-rz],[rx,-ry,-rz],[rx,-ry,rz],[-rx,-ry,rz],[-rx,ry,-rz],[rx,ry,-rz],[rx,ry,rz],[-rx,ry,rz]]
   .map(([x,y,z])=>add(center,[x*co-z*si,y,x*si+z*co]));
  for(const [i,[a,b,c,d]] of [[4,7,6,5],[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].entries())
   this.quad(pts[a],pts[b],pts[c],pts[d],shade(col,i===0?1.12:i===1?.7:.86+i*.045),mat);
 }
 beam(a,b,r1,r2,col,mat=0,sides=6){
  const along=unit(sub(b,a)),right=unit(cross(along,Math.abs(along[1])>.9?[0,0,1]:[0,1,0])),side=cross(right,along);
  const ring=(p,r,i)=>add(p,add(scale(right,r*Math.cos(i/sides*Math.PI*2)),scale(side,r*Math.sin(i/sides*Math.PI*2))));
  for(let i=0;i<sides;i++){
   const j=i+1,c=shade(col,.86+(i%3)*.10);
   this.quad(ring(a,r1,j),ring(a,r1,i),ring(b,r2,i),ring(b,r2,j),c,mat);
   this.tri(b,ring(b,r2,j),ring(b,r2,i),col,mat);
  }
 }
 rock(p,size,col,mat=2,seed=1){
  const [cx,cy,cz]=p,[sx,sy,sz]=size;
  const rings=[[-.42,.83],[.00,1],[.38,.71]].map(([h,r],k)=>Array.from({length:6},(_,i)=>{
   const a=i/6*Math.PI*2+.15*(k%2)+seed*.4,v=.83+.31*hash(seed+i,k);
   return [cx+Math.cos(a)*sx*r*v,cy+h*sy+(.2*hash(i+seed,k+11)-.1)*sy,cz+Math.sin(a)*sz*r*v];
  }));
  for(let k=0;k<2;k++)for(let i=0;i<6;i++) {
   let j=(i+1)%6;this.quad(rings[k][i],rings[k+1][i],rings[k+1][j],rings[k][j],shade(col,.68+.34*hash(seed+i,k+4)),mat);
  }
  for(let i=0;i<6;i++)this.tri([cx,cy+.54*sy,cz],rings[2][(i+1)%6],rings[2][i],shade(col,.95+.16*hash(seed,i)),mat);
 }
 disk(p,r,col,mat=4,opacity=1,outer=r){
  for(let i=0;i<24;i++){
   const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;
   const v=(ang,n)=>[p[0]+Math.cos(ang)*n,p[1],p[2]+Math.sin(ang)*n];
   if(outer>r)this.quad(v(a,r),v(b,r),v(b,outer),v(a,outer),col,mat,opacity);
   else this.tri(p,v(b,r),v(a,r),col,mat,opacity);
  }
 }
}
const grass=color('82804b'), moss=color('747849'), sand=color('92805b'), stone=color('777266'), wall=color('62554b'), reed=color('a77747'), wood=color('775037'), leaves=['82714a','948457','6f7550','a28c54','626849'].map(color);

const rim=(x,z)=>Math.pow(Math.abs(x)/6.7,3.7)+Math.pow(Math.abs(z)/4.85,3.5)<1;
const P=(x,z)=>[x,height(x,z),z];
const trail=(x,z)=>Object.keys(mark).some(k=>!isBoard(k)&&Math.hypot(mark[k][0]-x,mark[k][1]-z)<.55);
export function createWorld(weather='Clear'){
 const m=new Mesh(),step=.25, used=new Set(),xi=56,zi=42,x0=-7,z0=-5.25;
 const yWater=waterline(weather),waterColor=color(weather==='Storm'?'2c5964':'365c5d');
 const clip=(tri,above)=>{
  const keep=p=>above?p[1]>=yWater:p[1]<yWater,pts=[];
  for(let i=0;i<tri.length;i++){
   const a=tri[i],b=tri[(i+1)%tri.length],aIn=keep(a),bIn=keep(b);
   if(aIn)pts.push(a);
   if(aIn!==bIn)pts.push(lerp(a,b,(yWater-a[1])/(b[1]-a[1])));
  }
  return above?pts:pts.map(([x,_,z])=>[x,yWater,z]);
 };
 const terrain=(tri,col,mat)=>{
  for(const [above,fill,type] of [[true,col,mat],[false,waterColor,1]]){
   const ps=clip(tri,above);for(let i=1;i+1<ps.length;i++)m.tri(ps[0],ps[i],ps[i+1],fill,type);
  }
 };
 const id=(x,z)=>x+','+z;
 for(let j=0;j<zi;j++)for(let i=0;i<xi;i++){
  const x=x0+i*step,z=z0+j*step;
  if(rim(x+step*.5,z+step*.5))used.add(id(i,j));
 }
 for(let j=0;j<zi;j++)for(let i=0;i<xi;i++){
  if(!used.has(id(i,j)))continue;
  const x=x0+i*step,z=z0+j*step, a=P(x,z), b=P(x+step,z),c=P(x+step,z+step),d=P(x,z+step);
  const sl= Math.max(a[1],b[1],c[1],d[1])-Math.min(a[1],b[1],c[1],d[1]);
  const blend=clamp(.45+.28*Math.sin(x*1.3+z*.8)+.22*Math.cos(z*2.7-x*.5));
  const c0=sl>.245?lerp(stone,wall,.30):a[1]<yWater+.12?lerp(sand,moss,.32):trail(x,z)?lerp(sand,grass,.48):lerp(grass,moss,blend);
  const co=shade(c0,.946+.095*hash(i,j));terrain([a,d,c],co,sl>.245?2:0);terrain([a,c,b],co,sl>.245?2:0);
  for(const [ni,nj,from,to] of [[i,j-1,b,a],[i+1,j,c,b],[i,j+1,d,c],[i-1,j,a,d]]){
    if(used.has(id(ni,nj)))continue;
    const floor=p=>[p[0]*.987,-.74+.05*Math.sin(p[0]*7+p[2]*8),p[2]*.986];
    const mid=p=>lerp(p,floor(p),.52);
    m.quad(from,to,mid(to),mid(from),shade(wall,1+.2*hash(i,j)),2);
    m.quad(mid(from),mid(to),floor(to),floor(from),shade(wall,.72+.18*hash(j,i)),2);
  }
 }
 for(let i=0;i<24;i++){
  const x=mix(-3.95,3.95,(i+.5)/24),z=1.68+Math.sin(i*.48)*.055;
  m.box([x,boardY-.064,z],[.32,.128,.86+.13*hash(i,8)],shade(wood,1.05+.47*hash(i,5)),2,(hash(i,4)-.5)*.11);
  if(i%4===0)for(const dz of [-.49,.49])m.beam([x,-.21,z+dz],[x,boardY+.22,z+dz],.066,.054,wood,2,5);
 }
 const path=Object.keys(mark).filter(k=>!isBoard(k));
 const stonepath=(a,b)=>{
  const [x,z]=mark[a],[X,Z]=mark[b],distance=Math.hypot(x-X,z-Z),steps=Math.ceil(distance/.31),rot=Math.atan2(Z-z,X-x);
  for(let i=0;i<steps;i++){
   const f=(i+.52)/steps,x1=mix(x,X,f),z1=mix(z,Z,f),h=height(x1,z1);
   if(h>.11)m.box([x1,h+.027,z1],[distance/steps*.86,.10,.41+hash(i,x)*.17],shade(stone,.91+.2*hash(i,z)),2,rot);
  }
 };
 for(const a of path)for(const b of nodes[a].to)if(path.includes(b)&&a<b)stonepath(a,b);
 for(let i=0;i<860;i++){
  const x=mix(-6.48,6.48,hash(i,33)),z=mix(-4.65,4.65,hash(i,34)),h=height(x,z);
  if(!rim(x,z)||trail(x,z)|| (Math.abs(z-1.68)<.65&&Math.abs(x)<4.03))continue;
  const r=hash(i,35);
  if(h>.16 && (r<.29|| h>1.8&&r>.82)){
   const size=.08+.21*hash(i,38);
   m.rock([x,h-.02,z],[size,size*.65,size*.8],shade(stone,.74+.38*hash(i,39)),2,i);
  } else if(h>-.07&&r<.83){
   let muted=h<.38?reed: i%19===0?color('a16868'):leaves[i%leaves.length];
   for(let j=0;j<3;j++){
    const dx=(hash(i,j+1)-.5)*.18,dz=(hash(i,j+7)-.5)*.17,s=.11+(h<.40?.33:.20)*hash(i,j+13);
    const p=[x+dx,h+.025,z+dz],t=[p[0]+dx*.9,p[1]+s,p[2]+dz*.8];
    m.tri([p[0]-.022,p[1],p[2]],t,[p[0]+.022,p[1],p[2]],shade(muted,.76+.35*hash(i,j+6)),3);
    m.tri([p[0],p[1],p[2]-.022],t,[p[0],p[1],p[2]+.022],muted,3);
   }
  }
 }
 // Fractured cliff strata and tall vegetation occupy the spaces between routes.
 for(let i=0;i<36;i++){
  const x=mix(-5.65,5.75,hash(i,50)),z=mix(-.8,1.19,hash(i,59));
  if(!rim(x,z)||trail(x,z))continue;
  const v=.12+.21*hash(i,53),h=height(x,z);
  m.rock([x,h-.12,z],[v,.27+.36*hash(i,55),v*.8],shade(wall,.9+.29*hash(i,56)),2,i);
 }
 for(const [x,z,s] of [[-2.1,-3.76,1.06],[-.65,-3.93,.74],[-5.65,-2.54,.68],[2.5,-3.87,.56],[5.3,-1.88,.5],[-5.65,3,.44]]){
  const y=height(x,z)-.06,a=[x,y,z],b=[x+.14*s,y+.91*s,z+.07*s],c=[x-.10*s,y+1.44*s,z];
  m.beam(a,b,.15*s,.093*s,wood,2);m.beam(b,c,.09*s,.045*s,wood,2);
  for(let j=0;j<9;j++){
   const angle=j/9*6.28,spread=(.36+.44*hash(j,x))*s;
   const top=[c[0]+Math.cos(angle)*spread,c[1]+(.06+.36*hash(j,z))*s,c[2]+Math.sin(angle)*spread*.72];
   m.beam(j%2?b:c,top,.046*s,.016*s,wood,2,5);
   m.rock(top,[.39*s,.60*s,.34*s],leaves[j%leaves.length],3,j+x);
   m.rock([top[0]+.12*s,top[1]-.31*s,top[2]],[.17*s,.68*s,.19*s],leaves[(j+2)%leaves.length],3,j);
  }
 }
 for(const [x,z,hh] of [[1,-3.72,.92],[1.83,-3.8,.89],[2.93,-3.43,.57],[-3.61,-2.99,.53]]){
  const y=height(x,z);
  for(let j=0;j<Math.ceil(hh/.22);j++)m.box([x+(hash(x,j)-.5)*.048,y+j*.21+.10,z],[.29,.21,.28],shade(stone,.77+.24*hash(j,x)),2);
 }
 let px=1,pz=-3.75, py=Math.max(height(px,pz),height(1.83,pz))+.87;
 m.box([1.37,py,pz],[1.18,.19,.32],stone,2,.07);
 const [bx,by,bz]=location('beacon');
 m.box([bx,by+.07,bz],[.67,.20,.63],wall,2,.13);
 m.box([bx,by+.23,bz],[.44,.18,.41],stone,2,.13);
 for(const dx of [-.15,.15])for(const dz of [-.15,.15])m.beam([bx+dx,by+.26,bz+dz],[bx+dx,by+.80,bz+dz],.027,.023,wood,2,5);
 const roof=[bx,by+.87,bz];
 m.rock(roof,[.29,.27,.25],wall,2,3);
 return m.data;
}
export const movePoint=(ids,t)=> {
 const f=clamp(t)*(ids.length-1),i=Math.min(Math.floor(f),ids.length-2);return ids.length<2?location(ids[0]):lerp(location(ids[i]),location(ids[i+1]),f-i);
};
export function dynamicWater(m,weather){
 const y=waterline(weather),co=color(weather==='Storm'?'2c5964':'365c5d');
 for(let i=0;i<22;i++)for(let j=0;j<16;j++){
  const x=(i-11)*.62,z=(j-8)*.62;
  if(!rim(x+.31,z+.31))continue;
  m.quad([x,y,z],[x,y,z+.62001],[x+.62001,y,z+.62001],[x+.62001,y,z],co,1);
 }
}
