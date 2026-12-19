import {additions} from './glassfen-grid.mjs';
import {expandedNodes as nodes} from './glassfen-engine.mjs';
export const mark = {
 camp:[-5.3,3.8],start:[-4.45,2.1],plank1:[-2.95,1.67],plank2:[-1.10,1.68],
 plank3:[.90,1.68],plank4:[2.78,1.67],reeds:[4.25,1.78],beacon:[5.58,2.60],
 stairs:[-5.12,.08],west:[-4.68,-1.82],crest:[-2.8,-3.02],lookout:[-.55,-3.08],ledge:[1.65,-2.97],steps:[3.48,-1.28],
 hollow:[-4.92,-3.22],cairn:[-2.67,-4.05],crown:[.18,-4.10],alcove:[3.60,-2.62]
};
const isBoard=id=>nodes[id]?.kind==='plank';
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
 const tuft=(u,v,a,b)=>{
  const d=((x-u)/a)**2+((z-v)/b)**2;
  return 1-ease((d-.07)/.98);
 };
 // Low camp, intermediate stone shelf, and two visibly different summit
 // levels. Localised slopes keep the existing bridge and flood line intact.
 const topography=.90*tuft(-2.70,-4.02,1.32,1.06)+1.52*tuft(.21,-4.04,1.42,1.06)+
  .37*tuft(3.20,-2.62,1.04,.93)-.25*tuft(-4.92,-3.22,.67,.67);
 return -.24+land+mound*.53+topography;
}
export function location(id) {
 const [x,z]=mark[id]??additions[id].xz;return [x,isBoard(id)?boardY:height(x,z)+.065,z];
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
 tri(a,b,c,col,mat=0,opacity=1,normals=null,colours=null){
  const n=unit(cross(sub(b,a),sub(c,a)));
  for(const [i,p] of [a,b,c].entries())this.data.push(...p,...(normals?.[i]??n),...(colours?.[i]??col),mat,opacity);
 }
 smoothBlob(center,sz,col,mat=2,seed=1,quality=8){
  const [rx,ry,rz]=sz;let rings=[];
  for(let k=0;k<=quality;k++){
   const v=k/quality*Math.PI;
   rings.push(Array.from({length:quality+3},(_,j)=>{
    const a=j/(quality+3)*Math.PI*2;
    const u=[Math.cos(a)*Math.sin(v),Math.cos(v),Math.sin(a)*Math.sin(v)];
    const variation=1 + .047*Math.sin(a*3+seed)*Math.sin(v*4+seed);
    return {p:add(center,[u[0]*rx*variation,u[1]*ry*.53*variation,u[2]*rz*variation]),
     n:unit([u[0]/rx,u[1]/(ry*.53),u[2]/rz])};
   }));
  }
  const f=(a,b,c,k,j)=>this.tri(a.p,b.p,c.p,shade(col,.94+.06*hash(seed+k,j)),mat,1,[a.n,b.n,c.n]);
  for(let k=0;k<quality;k++)for(let j=0;j<quality+3;j++){
    const l=(j+1)%(quality+3),a=rings[k][j],b=rings[k][l],c=rings[k+1][l],d=rings[k+1][j];
    if(k>0)f(a,b,c,k,j);
    if(k+1<quality)f(a,c,d,k,j);
  }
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
 // Irregular flat-topped fieldstone. Split strata catch light without a brick silhouette.
 slab(p,sz,c,yaw,seed,mat=2){
  const n=7,co=Math.cos(yaw),si=Math.sin(yaw),[rx,ry,rz]=sz;
  const ring=(y,r)=>Array.from({length:n},(_,i)=>{
   const a=(i+.13*hash(seed,i))/n*Math.PI*2,k=r*(.86+.25*hash(seed+34,i));
   const x=Math.cos(a)*rx*k,z=Math.sin(a)*rz*k;
   return add(p,[x*co+z*si,y+(.5-hash(seed+69,i))*ry*.36,z*co-x*si]);
  });
  const a=ring(-ry*.60,.79),b=ring(-ry*.18,1),d=ring(ry*.28,.95),e=ring(ry*.53,.75);
  for(let i=0;i<n;i++){
   const j=(i+1)%n,vein=.96+.13*hash(seed+5,i);
   this.quad(a[i],b[i],b[j],a[j],shade(c,.74*vein),mat);
   this.quad(b[i],d[i],d[j],b[j],shade(c,.88*vein),mat);
   this.quad(d[i],e[i],e[j],d[j],shade(c,vein),mat);
   this.tri(add(p,[0,ry*.5,0]),e[j],e[i],shade(c,1.05),mat);
  }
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
const lilac=color('b3888d'), darkSoil=color('383732'), foam=color('8fb7af'), pond=color('354f52');
const trees=[[-2.1,-3.76,1.06],[-.65,-3.93,.74],[-5.65,-2.54,.68],[2.5,-3.87,.56],[5.3,-1.88,.5],[-5.65,3,.44],
 [-4.25,-3.80,.54],[3.58,-3.54,.45],[5.52,3.54,.43],
 [-5.47,-3.18,.87],[-4.81,-3.90,.63],[-5.66,-3.83,.56],[-5.39,-2.04,.61],
 [4.23,-3.39,.76],[4.53,-2.75,.65],[4.87,-.87,.59],[-5.39,2.59,.52],[-5.84,3.47,.65]];
const rippleColor=color('71a6a7');

const extent=(x,z)=>1+.037*Math.sin(x*2.7+z*2.6)+.041*Math.cos(z*4.2-x*1.6)-Math.pow(Math.abs(x)/6.7,3.08)-Math.pow(Math.abs(z)/4.85,2.77);
const rim=(x,z)=>extent(x,z)>0;
const groundNormal=([x,_,z])=>unit([height(x-.04,z)-height(x+.04,z),.08,height(x,z-.04)-height(x,z+.04)]);
const P=(x,z)=>[x,height(x,z),z];
const trail=(x,z)=>Object.keys(mark).some(k=>!isBoard(k)&&Math.hypot(mark[k][0]-x,mark[k][1]-z)<.55);
export function createWorld(weather='Clear',storybook=false){
 const grass=storybook?color('7a7741'):color('69704a'),moss=storybook?color('4c6542'):color('4e6147');
 const sand=storybook?color('b29a6f'):color('927553'),stone=storybook?color('626c73'):color('757580');
 const wall=storybook?color('4b5864'):color('575163'),wood=storybook?color('695144'):color('71523f');
 const reed=storybook?color('bf9b57'):color('ad875b');
 const leaves=storybook?['b48a3d','d9b056','88652f','c29a49','8c8247'].map(color):['667753','8b915f','55684c','9c8b52','718462'].map(color);
 const m=new Mesh(),step=.255,xi=56,zi=42,x0=-7.14,z0=-5.355;
 const yWater=waterline(weather),waterColor=color(weather==='Storm'?'2e4a5b':storybook?'325d7f':'304e59');
 const clip=(tri,above)=>{
  const keep=p=>above?p[1]>=yWater:p[1]<yWater,pts=[];
  for(let i=0;i<tri.length;i++){
   const a=tri[i],b=tri[(i+1)%tri.length],aIn=keep(a),bIn=keep(b);
   if(aIn)pts.push(a);
   if(aIn!==bIn)pts.push(lerp(a,b,(yWater-a[1])/(b[1]-a[1])));
  }
  return above?pts:pts.map(([x,_,z])=>[x,yWater,z]);
 };
 const sage=color(storybook?'b3a452':'86956a'),ochre=color(storybook?'d7a544':'b79760'),
  violet=color(storybook?'525f69':'686078'),spruce=color(storybook?'4a6549':'395951');
 const silt=color(storybook?'4c7694':'497670'),deep=color(storybook?'2f4d72':'2d465f'),reflection=color(storybook?'8eacc3':'9e9c79');
 // Broad pigment pools bind props, banks and cliff strata into the same
 // palette. These are vertex washes, continuous across triangle edges.
 const contact=[];
 if(storybook)for(let i=0;i<82;i++){
   const x=mix(-5.65,5.75,hash(i,50)),z=mix(-.72,.91,hash(i,59));
   if(!rim(x,z)||trail(x,z)||height(x,z)<yWater+.11||(i%3===1&&hash(i,56)<.56))continue;
   const w=.10+.24*hash(i,53);
   contact.push([x+w*.31,z+w*.15,w*2.6,w*1.72]);
 }
 const anchored=(x,z)=>{
   let shade=0;
   for(const [u,v,w,h] of contact){
     if(Math.abs(x-u)>w||Math.abs(z-v)>h)continue;
     const t=((x-u)/w)**2+((z-v)/h)**2;
     shade=Math.max(shade,ease(1-t)*.33);
   }
   return 1-shade;
 };
 const pigment=(p,col,mat)=>{
  const [x,y,z]=p;
  const wash=ease(.52+.28*Math.sin(x*1.04+z*.91)+.19*Math.sin(z*1.88-x*.47));
  const dapples=ease(.46+.31*Math.sin(x*4.3+z*2.35)+.21*Math.cos(z*5.7-x*2.6));
  if(mat===1){
   const depth=ease((yWater-height(x,z))*2.35),light=ease((1.5-x)/7)*ease(.5+.41*Math.sin(x*.48+z*.91));
   return lerp(lerp(col,lerp(silt,deep,depth),.69),reflection,light*.18);
  }
  if(mat===2)return shade(lerp(lerp(col,violet,(1-wash)*.29),ochre,dapples*wash*.20),anchored(x,z));
  const gold=ease(.50+.23*Math.sin(x*.38-z*1.28)-.13*Math.cos(z*3.1+x*.72));
  const tone=lerp(spruce,lerp(sage,ochre,gold*.59),wash);
  return shade(lerp(col,tone,.27+dapples*.16),anchored(x,z));
 };
 const terrain=(tri,col,mat)=>{
  for(const [above,fill,type] of [[true,col,mat],[false,waterColor,1]]){
   const ps=clip(tri,above);
   for(let i=1;i+1<ps.length;i++){
    const corners=[ps[0],ps[i],ps[i+1]];
    m.tri(...corners,fill,type,1,above?corners.map(groundNormal):null,corners.map(p=>pigment(p,fill,type)));
   }
  }
 };
 const vertex=(i,j)=>P(x0+i*step+(hash(i,j+143)-.5)*.11,z0+j*step+(hash(j+144,i)-.5)*.11);
 const outline=(corners)=>{
   const ps=[],edges=[];
   for(let i=0;i<corners.length;i++){
    const a=corners[i],b=corners[(i+1)%corners.length],u=extent(a[0],a[2]),v=extent(b[0],b[2]);
    if(u>=0)ps.push(a);
    if((u>=0)!==(v>=0)){
      const p=lerp(a,b,u/(u-v));ps.push(p);edges.push(p);
    }
   }
   return {ps,edges};
 };
 function strata(from,to,i,j){
   const damp=p=>[p[0],Math.max(p[1],yWater),p[2]],
    floor=p=>[p[0]*.967,-.75+.055*Math.sin(p[0]*7+p[2]*8),p[2]*.970];
   const cut=(p,n)=>{const a=lerp(damp(p),floor(p),n/4);a[1]+=.024*Math.sin(p[0]*9+p[2]*8+n*4.3);return a;};
   for(let k=0;k<4;k++)m.quad(cut(from,k),cut(to,k),cut(to,k+1),cut(from,k+1),shade(wall,1.08-k*.10+(k%2?.13:0)+.10*hash(i,j+k)),2);
 }
 for(let j=0;j<zi;j++)for(let i=0;i<xi;i++){
  const x=x0+i*step,z=z0+j*step, a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
  const sl= Math.max(a[1],b[1],c[1],d[1])-Math.min(a[1],b[1],c[1],d[1]);
  const blend=clamp(.45+.28*Math.sin(x*1.3+z*.8)+.22*Math.cos(z*2.7-x*.5));
  const stoneMix=clamp(sl*3-.31);
  const ground=a[1]<yWater+.12?lerp(sand,moss,.32):trail(x,z)?lerp(sand,grass,.48):lerp(grass,moss,blend);
  const c0=lerp(ground,lerp(stone,wall,.30),stoneMix);
  const fine=.052*Math.sin(x*11+Math.sin(z*9))+ .028*Math.cos(z*23+x*10);
  const glaze=.17*ease(.51+.25*Math.sin(x*.77+z*1.52)+.18*Math.cos(z*2.3-x*.62));
  const paint=stoneMix>.45?lerp(c0,color('806e7a'),glaze*.80):lerp(c0,color('b39a69'),glaze);
  const shadow=trees.reduce((v,[tx,tz,sz])=>{
    const d=Math.hypot((x-tx-.5*sz)/(1.11*sz),(z-tz-.48*sz)/(.71*sz));
    return Math.max(v,.28*(1-ease(d)));
  },0);
  const sunset=ease((-x+4.4)/12)*.18;
  const co=shade(lerp(paint,sand,sunset),.998+.034*hash(i,j)+fine*.56-shadow);
  for(const face of [[a,d,c],[a,c,b]]){
    const {ps,edges}=outline(face);
    for(let n=1;n+1<ps.length;n++)terrain([ps[0],ps[n],ps[n+1]],co,stoneMix>.45?2:0);
    if(edges.length===2)strata(edges[0],edges[1],i,j);
  }
 }
 for(let i=0;i<24;i++){
  const x=mix(-3.95,3.95,(i+.5)/24),z=1.68+Math.sin(i*.48)*.055;
  m.box([x,boardY-.064,z],[.32,.128,.86+.13*hash(i,8)],shade(wood,1.05+.36*hash(i,5)),6,(hash(i,4)-.5)*.11);
  if(i%4===0)for(const dz of [-.49,.49]){
    m.beam([x,-.21,z+dz],[x,boardY+.25,z+dz],.063,.052,wood,2,5);
    m.beam([x,boardY+.136,z+dz],[x,boardY+.175,z+dz],.067,.067,sand,2,6);
    if(i>0){
      const x0=mix(-3.95,3.95,(i-3.5)/24),z0=1.68+Math.sin((i-4)*.48)*.055+dz;
      const a=[x0,boardY+.193,z0],b=[(x+x0)/2,boardY+.133,(z0+z+dz)/2],c=[x,boardY+.193,z+dz];
      m.beam(a,b,.012,.013,sand,2,4);m.beam(b,c,.013,.012,sand,2,4);
    }
  }
  for(let k=0;k<5;k++){
    const u=x+(hash(i,k+42)-.5)*.24,v=z+(hash(k+19,i)-.5)*.57;
    const ln=.06+hash(i,k+14)*.21;
    m.tri([u-.004,boardY+.003,v],[u+.005,boardY+.003,v],[u+.009,boardY+.003,v+ln],shade(wood,.60+.35*hash(i,k)),2);
  }
 }
 const path=Object.keys(mark).filter(k=>!isBoard(k));
 const stonepath=(a,b)=>{
  const [x,z]=mark[a],[X,Z]=mark[b],distance=Math.hypot(x-X,z-Z),steps=Math.ceil(distance/.31),rot=Math.atan2(Z-z,X-x);
  for(let i=0;i<steps;i++){
   const f=(i+.52)/steps,x1=mix(x,X,f),z1=mix(z,Z,f),h=height(x1,z1);
   if(h>.11){
    const slope=Math.abs(height(x1+.17*Math.cos(rot),z1+.17*Math.sin(rot))-height(x1-.17*Math.cos(rot),z1-.17*Math.sin(rot)));
    if(slope>.13)m.slab([x1,h-.010,z1],[distance/steps*.65,.16,.22+hash(i,x)*.1],shade(stone,.89+.18*hash(i,z)),rot+(hash(x,i)-.5)*.27,i+Math.abs(x*13+z*19));
    else for(let j=0;j<3;j++){
      const dx=(hash(i+x,j)-.5)*.46,dz=(hash(i+z,j+7)-.5)*.38;
      m.slab([x1+dx,height(x1+dx,z1+dz)-.018,z1+dz],[.08+hash(i,j)*.07,.062,.07+hash(j,i)*.05],shade(stone,.98+.11*hash(i,j)),rot+j*.7,i+j);
    }
   }
  }
 };
 for(const a of path)for(const b of nodes[a].to)if(path.includes(b)&&a<b)stonepath(a,b);
 // An exposed piece of slate is built from offset beds, not a scaled sphere.
 // The ledges have a lit cleavage edge, a dark recess, and patchy moss on
 // their upper faces. Pitch and outline are picked continuously per stone.
 const blueSlate=color('575d70'),edgeInk=color('a09a9a'),lichen=color('939a73'),deepMoss=color('566650');
 // Flecks sit against the actual rock triangles, never on a horizontal
 // plane above a slope. Sparse clusters read as lichen rather than paint confetti.
 function lichenBloom(a,b,c,seed,green){
   const normal=unit(cross(sub(b,a),sub(c,a)));
   if(normal[1]<-.1)return;
   const ink=green?[color('495a3e'),color('7f8e57'),color('a5aa70')]:
      [color('646c61'),color('a5a17e'),color('bcad84')];
   const centerU=.24+.34*hash(seed,8101),centerV=.19+.20*hash(seed,8102);
   const p=(u,v)=>add(add(a,add(scale(sub(b,a),u),scale(sub(c,a),v))),scale(normal,.0035));
   for(let j=0;j<7;j++){
     let u=centerU+(hash(seed,j+8111)-.5)*.51,v=centerV+(hash(seed,j+8118)-.5)*.47;
     const r=.026+.055*hash(seed,j+8123),q=r*(.61+hash(seed,j+8131)*.55);
     if(u<r||v<q||u+v+r+q>.98)continue;
     const inkTone=ink[j===0?0:1+j%2],alpha=j===0?.73:.51+.22*hash(seed,j+8141);
     m.quad(p(u-r,v),p(u-r*.17,v-q),p(u+r,v+q*.17),p(u+r*.13,v+q),inkTone,4,alpha);
   }
 }
 function slateOutcrop(center,dimensions,seed){
   const [rx,ry,rz]=dimensions,N=8;
   const theta=hash(seed,704)*Math.PI*2,cs=Math.cos(theta),sn=Math.sin(theta);
   const dip=.13+(hash(seed,711)-.5)*.34, broken=(hash(seed,714)-.50)*.29;
   const profile=[[-.56,.84,.82],[-.27,.99,.96],[-.22,1.00,1.01],[-.16,.96,.85],
     [.05,.96,.97],[.12,.98,1.05],[.16,.92,.89],[.34,.83,1.02],[.46,.63,1.07]];
   const rings=profile.map(([level,rad],k)=>Array.from({length:N},(_,j)=>{
     const ang=(j+(hash(seed,j+725)-.5)*.44)/N*6.283;
     const r=(rad+broken*Math.cos(ang+k*.88)*k/9)*(.66+.51*hash(seed+33,j)),u=Math.cos(ang)*rx*r,v=Math.sin(ang)*rz*r;
     const p=add(center,[u*cs-v*sn+(k/8-.5)*rx*.26,ry*(level+(hash(seed,j+36)-.5)*.26+(Math.cos(ang+k*.61)*broken*.49))+u*dip,u*sn+v*cs]);
     // On falling grades the base follows the ground instead of exposing
     // a ring in midair. Only the bottom is buried; bedding above stays level.
     if(k===0)p[1]=Math.min(p[1],height(p[0],p[2])-.035);
     return p;
   }));
   const tint=lerp(lerp(blueSlate,color('766675'),hash(seed,763)*.63),stone,.12+hash(seed,735)*.53);
   const mantle=(j,k)=>ease((hash(seed*.83,j+10)*.88+hash(seed,k+31)*.17-.38)*2.1)*ease((k-2)/6);
   const ink=(j,k)=>lerp(shade(tint,profile[k][2]*(.82+.24*hash(seed,j+61))),k>4?lichen:deepMoss,mantle(j,k)*(.34+hash(seed,762)*.32));
   for(let k=0;k<rings.length-1;k++)for(let j=0;j<N;j++){
     const n=(j+1)%N, a=rings[k][j],b=rings[k][n],c=rings[k+1][n],d=rings[k+1][j];
     const colours=[ink(j,k),ink(n,k),ink(n,k+1),ink(j,k+1)];
     const normal=unit(cross(sub(c,a),sub(b,a)));
     const smoothed=p=>unit(lerp(normal,unit([(p[0]-center[0])/rx,Math.max(-.18,(p[1]-center[1])/ry*.55),(p[2]-center[2])/rz]),.37));
     m.tri(a,c,b,tint,2,1,storybook?[a,c,b].map(smoothed):null,[colours[0],colours[2],colours[1]]);
     m.tri(a,d,c,tint,2,1,storybook?[a,d,c].map(smoothed):null,[colours[0],colours[3],colours[2]]);
     if(k>3&&hash(seed+j*17,k+1245)>.84)
       lichenBloom(a,d,c,seed*29+k*8+j,k>5&&hash(seed,j+52)>.43);
     if((k===1||k===4)&&hash(seed+k,j+51)>.48){
       const A=lerp(d,c,.18),B=lerp(d,c,.85),C=lerp(A,a,.42);
       const q=scale(unit(cross(sub(d,a),sub(c,a))),.004);
       m.tri(add(A,q),add(B,q),add(C,q),edgeInk,4,.45);
     }
   }
   const top=rings.at(-1),crest=add(center,[rx*.09,ry*.47,rz*.08]),cap=lerp(tint,deepMoss,.31+hash(seed,761)*.41);
   for(let j=0;j<N;j++){
     const n=(j+1)%N;m.tri(crest,top[n],top[j],cap,2,1,null,[cap,ink(n,8),ink(j,8)]);
     if(hash(seed,j+8806)>.43)lichenBloom(crest,top[n],top[j],seed*18+j,true);
   }
 }
 for(let i=0;i<860;i++){
  const x=mix(-6.48,6.48,hash(i,33)),z=mix(-4.65,4.65,hash(i,34)),h=height(x,z);
  if(!rim(x,z)||trail(x,z)|| (Math.abs(z-1.68)<.65&&Math.abs(x)<4.03))continue;
  const r=hash(i,35);
  if(h<yWater-.045&&r<.61){
   const p=[x,yWater+.003,z],length=.06+.30*hash(i,90),w=.005+.011*hash(i,91),k=.15+.36*hash(i,92);
   const shift=.033*Math.sin(x*6+z*11);
   m.quad([x-length,p[1],z],[x-.025,p[1],z-w],[x+length,p[1],z+shift],[x+.045,p[1],z+w],lerp(pond,rippleColor,k),4,.72);
   if(r<.055 && weather!=='Storm'&&height(x,z)>yWater-.32){
    const R=.05+.061*hash(i,91);
    m.disk([x,yWater+.009,z],R,moss,4,.86);
    m.tri([x,yWater+.011,z],[x+R,yWater+.011,z+.018],[x+R*.8,yWater+.011,z-.022],pond,4,.94);
   }
   continue;
  }
  if(h>.16 && (r<.25|| h>1.8&&r>.87)){
   const size=.08+.21*hash(i,38);
   if(size>.166)slateOutcrop([x,h-.014,z],[size,size*(.50+hash(i,41)*.43),size*.86],i);
   else m.rock([x,h-.028,z],[size,size*.52,size*.84],shade(blueSlate,.97+.29*hash(i,39)),2,i);
  } else if(h>-.07&&r<.83){
   const cluster=.39*Math.sin(x*2.7+z*1.1)+.26*Math.cos(z*3.1-x*1.6);
   if(cluster<-.34&&h>yWater+.28)continue;
   const reeds=h<yWater+.34,muted=reeds?reed:i%13===0?lilac:leaves[i%leaves.length];
   for(let j=0;j<(reeds?5:3);j++){
    const angle=(j*.61+hash(i,j+17))*6.28,dx=Math.cos(angle),dz=Math.sin(angle);
    const s=.07+(reeds?.44:.25)*hash(i,j+13);
    const px=x+dx*.045,pz=z+dz*.045,p=[px,height(px,pz)+.015,pz];
    const bend=[p[0]+dx*s*.17,p[1]+s*.67,p[2]+dz*s*.17];
    const tip=[p[0]+dx*s*.61,p[1]+s,p[2]+dz*s*.61];
    const width=.005+s*.029,perp=[-dz*width,0,dx*width];
    const col=shade(muted,.86+.27*hash(i,j+6));
    m.quad(sub(p,perp),add(p,perp),add(bend,scale(perp,.52)),sub(bend,scale(perp,.52)),col,3);
    m.tri(sub(bend,scale(perp,.52)),add(bend,scale(perp,.52)),tip,shade(col,1.15),3);
    if(reeds&&j===0&&i%3===0)m.smoothBlob(tip,[.013,.065,.016],shade(wood,1.22),3,i,3);
   }
  }
 }
 // Small, intermittent brush marks carry the moss texture across terrain triangles.
 for(let i=0;i<1900;i++){
   const x=mix(-6.48,6.48,hash(i,118)),z=mix(-4.65,4.65,hash(i,119)),h=height(x,z);
   if(!rim(x,z)||h<yWater+.055||(Math.abs(z-1.68)<.53&&Math.abs(x)<4.03))continue;
   const scuff=trail(x,z),dx=.014+.047*hash(i,110),dz=.016+.045*hash(i,112);
   const p=(a,b)=>[a,height(a,b)+.020,b],c=scuff?sand:hash(i,138)<.32?darkSoil:leaves[i%leaves.length];
   m.tri(p(x-dx,z),p(x+dx,z-dz*.7),p(x+dx*.6,z+dz),c,4,scuff?.52:.28);
 }
 // Visible wash at the wet edge. It follows the actual height field and
 // refrains from drawing over the path or raised bridge.
 for(let i=0;i<420;i++){
  const x=mix(-6.48,6.48,hash(i,1201)),z=mix(-4.65,4.65,hash(i,1202)),h=height(x,z);
  if(!rim(x,z)||Math.abs(h-yWater)>.111|| (Math.abs(z-1.68)<.49&&Math.abs(x)<4.03))continue;
  const dx=.034+.124*hash(i,1204),dz=(hash(i,1205)-.5)*.11;
  const c=lerp(pond,foam,.31+.39*hash(i,1206));
  const A=[x-dx,yWater+.028,z-dz*.7],B=[x,yWater+.025,z+dz*.4],C=[x+dx,yWater+.019,z+dz];
  m.tri(A,B,C,c,4,.37);
 }
 // Tapered bristle strokes sit directly on the height field or water plane.
 // Large, sparse marks stay legible at planning zoom instead of reading as noise.
 for(let i=0;i<470;i++){
   const x=mix(-6.40,6.40,hash(i,1421)),z=mix(-4.65,4.65,hash(i,1422)),h=height(x,z);
   const water=h<yWater-.09;
   if(!rim(x,z)||trail(x,z)||(Math.abs(z-1.68)<.57&&Math.abs(x)<4.03)||(!water&&h<yWater+.06))continue;
   const bank=water?Math.min(1,(yWater-h)*2):0;
   const len=water?.12+hash(i,1428)*.46:.055+hash(i,1428)*.16;
   const angle=water?.04+.17*Math.sin(z*2.3+x*.7):-1.10+.56*Math.sin(x*1.4+z*.61);
   const Q=(u,v)=>{
     const X=x+Math.cos(angle)*u-Math.sin(angle)*v,Z=z+Math.sin(angle)*u+Math.cos(angle)*v;
     return [X,water?yWater+.018:height(X,Z)+.024,Z];
   };
   const c=water?lerp(pond,i%4===0?color('dec79c'):foam,.26+.36*(1-bank)):
     lerp(leaves[i%leaves.length],i%3===0?ochre:sage,.47);
   const w=.009+hash(i,1431)*(water?.022:.033);
   const q=[Q(-len,0),Q(-len*.48,-w),Q(len*.20,-w*.70),Q(len,w*.24),Q(len*.31,w),Q(-len*.34,w*.67)];
   if(q.some(([a,,b])=>!rim(a,b)||(water?height(a,b)>yWater-.018:height(a,b)<yWater+.028)))continue;
   for(let j=1;j<5;j++)m.tri(q[0],q[j],q[j+1],c,4,water?.38:.31);
 }
 // Fallen copper leaves and lime moss flecks on raised ground. Each brush
 // mark is projected onto the slope, so they don't form a floating layer.
 for(const [tx,tz,sz] of trees){
  for(let i=0;i<28;i++){
   const a=hash(i+3,tx+1304)*6.283,r=(.22+hash(i+4,tz+1305)*.79)*sz;
   const x=tx+Math.cos(a)*r,z=tz+Math.sin(a)*r;
   if(!rim(x,z)||height(x,z)<yWater+.045||trail(x,z))continue;
   const l=.029+.050*hash(i,1309),side=.014+hash(i,1311)*.025,x1=Math.cos(a)*l,z1=Math.sin(a)*l;
   const Q=(u,v)=>[u,height(u,v)+.031,v];
   const p=Q(x-x1,z-z1),q=Q(x+x1,z+z1),m1=Q(x+z1*side/l,z-x1*side/l),m2=Q(x-z1*side/l,z+x1*side/l);
   const c=shade(i%4===0?reed:i%3===0?lilac:leaves[i%leaves.length],.98+.29*hash(tx,i));
   m.tri(p,m1,q,c,3);m.tri(p,q,m2,shade(c,1.12),3);
  }
 }
 // Fractured cliff strata and tall vegetation occupy the spaces between routes.
 for(let i=0;i<82;i++){
  const x=mix(-5.65,5.75,hash(i,50)),z=mix(-.72,.91,hash(i,59));
  if(!rim(x,z)||trail(x,z))continue;
  const v=.10+.24*hash(i,53),h=height(x,z);
  if(h<yWater+.11)continue;
  if(i%3===1&&hash(i,56)<.56)continue;
  const lift=.30+.42*hash(i,55);
  slateOutcrop([x,h+lift*.05,z],[v*(1.16+hash(i,57)*.51),lift,v*.94],i+865);
  if(i%4===0){
    const dx=(hash(i,59)-.5)*v*1.52;
    slateOutcrop([x+dx,h-.05,z+v*.78],[v*.62,lift*.53,v*.50],i+987);
  }
 }
 // A branch is one curved, tapering mesh. Connected rings avoid the
 // corrugated seams of individual cones, and carry a bark/moss vertex wash.
 function bough(points,radii,tone,seed,sides=8){
   const rings=points.map((p,i)=>{
     const axis=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]));
     const side=unit(cross(axis,Math.abs(axis[1])>.90?[0,0,1]:[0,1,0])),up=cross(side,axis);
     return Array.from({length:sides},(_,j)=>{
       const a=j/sides*Math.PI*2+.04*i, wobble=.82+.29*hash(seed,j+426),r=radii[i]*wobble;
       const n=add(scale(side,Math.cos(a)),scale(up,Math.sin(a)));
       return {p:add(p,scale(n,r)),n,c:lerp(shade(tone,.69+.45*hash(seed,j+350)),deepMoss,
         (i===0?.52:i===1?.26:0)*hash(seed,j+682))};
     });
   });
   const tri=(a,b,c)=>m.tri(a.p,b.p,c.p,tone,6,1,[a.n,b.n,c.n],[a.c,b.c,c.c]);
   for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
     const k=(j+1)%sides,A=rings[i][k],B=rings[i][j],C=rings[i+1][j],D=rings[i+1][k];
     tri(A,B,C);tri(A,C,D);
   }
 }
 // The old ferryman's willow is the silhouette of the map. Carve a bent
 // trunk with visible forked boughs and fine hanging leaves rather than spheres.
 function willow(x,z,size){
  const y=height(x,z)-.06;
  const w=(dx,dy,dz)=>[x+dx*size,y+dy*size,z+dz*size];
  const bark=color('655142'),woodlight=color('9d7657');
  const trunk=[w(0,0,0),w(-.19,.47,.02),w(-.27,.91,-.07),w(-.03,1.31,-.15),w(.23,1.55,-.24)];
  const thick=[.25,.21,.17,.13,.081];
  bough(trunk,thick.map(r=>r*size),bark,x*90,14);
  for(let i=1;i<trunk.length;i++){
   for(let j=0;j<12;j++){
    const a=j/12*6.28+i*.065, t=hash(i,j+802), rs=thick[i-1]*size;
    const h=(.12+t*.28),q=lerp(trunk[i-1],trunk[i],h),v=lerp(trunk[i-1],trunk[i],h+.40);
    const s=lerp([rs,0,0],[thick[i]*size,0,0],h)[0],r=lerp([rs,0,0],[thick[i]*size,0,0],h+.40)[0];
    const c=j%3===0?woodlight:shade(bark,.69);
    m.beam(add(q,[Math.cos(a)*s,0,Math.sin(a)*s]),add(v,[Math.cos(a+.05)*r,0,Math.sin(a+.05)*r]),.006*size,.002*size,c,2,4);
   }
  }
  for(let j=0;j<10;j++){
   const a=j/10*Math.PI*2,r=(.56+.39*hash(j,801))*size;
   const ex=x+Math.cos(a)*r,ez=z+Math.sin(a)*r;
   const root=[ex,height(ex,ez)-.015,ez],pivot=lerp(trunk[0],root,.46);
   pivot[1]=Math.max(pivot[1],height(pivot[0],pivot[2])+.055);
   m.beam(add(trunk[0],[0,.19*size,0]),pivot,.11*size,.058*size,bark,6,7);
   m.beam(pivot,root,.055*size,.009*size,shade(bark,1.09),6,7);
  }
  for(let k=0;k<8;k++){
   const a=k/8*6.28,spread=.56+.47*hash(k,841);
   const elbow=w(Math.cos(a)*spread*.69,1.50+.33*hash(k,842),Math.sin(a)*spread*.56);
   const tip=w(Math.cos(a)*spread*1.35,1.68+.46*hash(k,844),Math.sin(a)*spread*.88);
   const hub=trunk[k%3===0?2:3];
   bough([hub,add(lerp(hub,elbow,.48),[0,.12*size,0]),elbow,tip],
    [.090,.066,.048,.011].map(r=>r*size),lerp(bark,woodlight,.19),k+93,9);
   for(let j=0;j<8;j++){
    const a0=(j*.78+.23*k),p=lerp(elbow,tip,.18+j*.108);
    p[0]+=Math.cos(a0)*.18*size;p[2]+=Math.sin(a0)*.19*size;
    const length=(.30+.68*hash(k,j+901))*size,offset=Math.cos(a0)*length*.16;
    const m1=add(p,[offset*.41,-length*.36,length*.075]),e=add(p,[offset,-length,length*.14]);
    const ink=shade(leaves[(k+j)%leaves.length],1.05+.24*hash(j,k+912));
    m.beam(p,m1,.009*size,.006*size,ink,3,4);m.beam(m1,e,.006*size,.0025*size,ink,3,4);
    for(let n=0;n<7;n++){
     const t=(n+.2)/7,base=t<.36?lerp(p,m1,t/.36):lerp(m1,e,(t-.36)/.64);
     const side=n%2?1:-1,l=(.055+.064*hash(j+n,k+943))*size*(1-t*.57);
     const dx=Math.cos(a0+n*.33)*side*l,dz=Math.sin(a0+n*.33)*side*l;
     const a1=add(base,[dx*.74,-l*.39,dz*.43]),b1=add(base,[dx,-l*1.01,dz]),c1=add(base,[dx*.31,-l*.75,dz*.87]);
     m.quad(base,a1,b1,c1,shade(ink,.89+.18*hash(n,j)),3);
    }
   }
  }
 }
 // Build broad, irregular foil-like sprays, with dark undersides and broken
 // lit tips. Silhouette and paint agree rather than leaf print on round balls.
 function leafSpray(core,angle,len,width,drop,ink,seed){
   const dx=Math.cos(angle),dz=Math.sin(angle);
   const p=(u,v,h)=>add(core,[dx*u-dz*v,h,dz*u+dx*v]);
   const ridge=p(len*.27,0,len*.11),bend=p(len*.58,0,-drop*.28);
   const neck=p(len*.83,0,-drop*.69),tip=p(len,-width*.04,-drop);
   const a=p(len*.29,-width*.75,-drop*.11),b=p(len*.26,width*.79,-drop*.13);
   const c=p(len*.60,-width*.83,-drop*.31),d=p(len*.58,width*.92,-drop*.41);
   const e=p(len*.83,-width*.44,-drop*.72),f=p(len*.85,width*.39,-drop*.77);
   const glint=lerp(shade(ink,1.14),color('b1a266'),.19+hash(seed,1511)*.17);
   const shadeInk=lerp(shade(ink,.76),color('49614a'),.31);
   const normal=unit([.27,1,.20]);
   const facets=(tri,paint)=>m.tri(...tri,ink,3,1,[normal,normal,normal],paint);
   facets([core,a,ridge],[shadeInk,ink,glint]);facets([core,ridge,b],[shadeInk,glint,ink]);
   facets([a,c,ridge],[ink,shadeInk,glint]);facets([ridge,c,bend],[glint,shadeInk,ink]);
   facets([ridge,bend,b],[glint,ink,ink]);facets([bend,d,b],[ink,glint,ink]);
   facets([c,e,bend],[shadeInk,ink,ink]);facets([bend,e,neck],[ink,ink,glint]);
   facets([bend,neck,d],[ink,glint,glint]);facets([neck,f,d],[glint,ink,glint]);
   facets([e,tip,neck],[ink,glint,glint]);facets([neck,tip,f],[glint,glint,ink]);
 }
 for(const [x,z,s] of trees){
  if(s>1){willow(x,z,s*1.17);continue;}
  const bendX=(hash(x,z+7)-.5)*.49,bendZ=(hash(z,x+9)-.5)*.42,lean=hash(x+83,z);
  const tall=storybook?1.18+lean*.37:1;
  const y=height(x,z)-.06,a=[x,y,z],b=[x+(.12+bendX)*s,y+.91*s*tall,z+(.07+bendZ)*s],
   c=[x+(-.10+bendX*1.7)*s,y+(1.40+lean*.18)*s*tall,z+bendZ*1.35*s];
  const sweep=add(lerp(a,b,.48),[-.08*s,.015*s,.026*s]);
  bough([a,sweep,b,c],[.153,.108,.077,.032].map(r=>r*s),wood,x+z,10);
  for(let j=0;j<8;j++){
    const a0=j/8*6.28,dx=Math.cos(a0)*s,dz=Math.sin(a0)*s;
    const glint=j%3===0;
    m.beam(add(a,[dx*.129,.031*s,dz*.129]),add(b,[dx*.089,-.035*s,dz*.089]),.005*s,.002*s,shade(wood,glint?1.38:.76),2,3);
  }
  for(let j=0;j<7;j++){
    const angle=j/7*6.28,spread=(.36+.44*hash(j,x))*s;
    const root=[x+Math.cos(angle)*spread*.69,y+.035*s,z+Math.sin(angle)*spread*.69];
    root[1]=height(root[0],root[2])-.012;
    const hump=lerp(a,root,.62);hump[1]=Math.max(hump[1],height(hump[0],hump[2])+.047*s);
    bough([add(a,[0,.15*s,0]),hump,root],[.078,.035,.005].map(r=>r*s),wood,j+x,6);
  }
  for(let j=0;j<12;j++){
   const angle=(j+(hash(j,z+43)-.5)*.86)/12*6.28+lean*2,spread=(.38+.66*hash(j,x))*s;
   const top=[c[0]+Math.cos(angle)*spread,c[1]+(.04+.40*hash(j,z))*s,c[2]+Math.sin(angle)*spread*.79];
   const bend=add(lerp(j%2?b:c,top,.64),[0,.13*s,0]);
   bough([j%2?b:c,bend,top],[.047,.031,.009].map(r=>r*s),wood,j+z,6);
   for(const side of [-1,1]){
    const phi=angle+side*(.57+hash(j+side,x)*.39),fork=lerp(bend,top,.48);
    const branchTip=add(fork,[Math.cos(phi)*s*.23,.08*s,Math.sin(phi)*s*.23]);
    bough([fork,branchTip],[.016*s,.003*s],wood,j+phi,5);
    leafSpray(branchTip,phi,.26*s,.066*s,.23*s,shade(leaves[j%leaves.length],.88),j+side);
   }
   const foliage=lerp(leaves[j%leaves.length],j%4===0?ochre:j%4===1?spruce:sage,.37);
   for(let n=0;n<12;n++){
    const theta=angle+(n-5)*.51+hash(j,n+61)*.50;
    const spread=(.02+.14*hash(n,j+72))*s;
    const base=add(top,[Math.cos(theta)*spread,(hash(j,n+88)-.5)*.33*s,Math.sin(theta)*spread]);
    const length=(.15+.22*hash(n,j+81))*s;
    const tone=lerp(lerp(foliage,leaves[(j+n)%leaves.length],.37),n%3===0?spruce:sage,.27);
    leafSpray(base,theta,length,(.059+.052*hash(j,n+91))*s,(.09+.35*hash(n,j+95))*s,tone,j*11+n);
   }
  }
 }
 if(storybook){
  for(let i=0;i<20;i++){
   const x=mix(-5.65,5.63,hash(i,3116)),z=mix(-4.38,-3.95,hash(i,3118));
   if(!rim(x,z)||trail(x,z))continue;
   const h=height(x,z),r=.030+.031*hash(i,3120),rise=.92+.97*hash(i,3122);
   const p=[x,h-.04,z],q=add(p,[.094*hash(i,3131),rise,0]);
   bough([p,lerp(p,q,.50),q],[r,r*.83,r*.28],lerp(wood,stone,.27),i+1700,7);
   for(let j=0;j<4;j++){
    const angle=j*1.67+hash(i,j+3160),u=lerp(p,q,.71+j*.09);
    const v=add(u,[.25*Math.cos(angle),.19,.25*Math.sin(angle)]);
    bough([u,v],[r*.44,r*.075],wood,i+j,5);
    for(let n=0;n<3;n++)leafSpray(v,angle+n*.71,.18,.056,.112,leaves[(i+j+n)%leaves.length],i*13+j+n);
   }
  }
 }
 // The sheltered alcove has a U-shaped wall, open to the path.
 for(const [i,[ox,oz,w,d,h]] of [
  [-.44,-.13,.37,.31,.76],[-.26,-.44,.37,.34,.97],[.12,-.49,.38,.32,1.07],
  [.43,-.33,.36,.33,.72],[.48,.02,.28,.37,.46]
 ].entries()){
  const x=mark.alcove[0]+ox,z=mark.alcove[1]+oz,y=height(x,z);
  for(let k=0;k<3;k++){
   const sy=h/3,taper=1-k*.13;
   slateOutcrop([x+(hash(i,k)-.5)*.11,y+sy*(k+.39),z],[w*taper,sy*1.28,d*taper],810+i*19+k);
  }
 }
 for(const id of ['cairn','crown']){
  const [x,z]=mark[id],px=x+(id==='cairn'?-.28:.30),pz=z-.20,y=height(px,pz);
  for(let i=0;i<5;i++){
   const sz=.19-i*.025;
   m.slab([px+i*.015,y+i*.101+.03,pz+i*.009],[sz,.11,sz*.78],shade(stone,1.18-i*.045),i*.25,i+19);
  }
 }
 for(const [x,z,hh] of [[1,-3.72,.92],[1.83,-3.8,.89],[2.93,-3.43,.57],[-3.61,-2.99,.53]]){
  const y=height(x,z);
  for(let j=0;j<Math.ceil(hh/.22);j++)m.slab([x+(hash(x,j)-.5)*.048,y+j*.21+.10,z],[.20,.236,.152],shade(stone,.84+.19*hash(j,x)),j*.2,j+x*10);
 }
 let px=1,pz=-3.75, py=Math.max(height(px,pz),height(1.83,pz))+.87;
 m.box([1.37,py,pz],[1.18,.19,.32],stone,2,.07);
 for(let i=0;i<7;i++){
  const r=i/6*Math.PI, x=1.42+.45*Math.cos(r), y=py+.25*Math.sin(r)-.095;
  m.box([x,y,pz+.014],[.16,.19,.323],shade(stone,.87+.27*hash(i,107)),2);
 }
 for(let i=0;i<22;i++){
  const x=mix(-5.25,4.88,hash(i,132)),z=mix(-3.98,-1.62,hash(i,135));
  if(trail(x,z))continue;
  const y=height(x,z)+.02;
  m.rock([x,y,z],[.12,.11,.11],shade(darkSoil,.93+.3*hash(i,173)),2,i+92);
  for(let j=0;j<4;j++){
    let p=[x+(hash(i,j)-.5)*.26,y,z+(hash(j+125,i)-.5)*.26];let bloom=add(p,[.027,.1+.08*hash(j,i+165),0]);
    m.beam(p,bloom,.009,.006,moss,3,3);m.rock(bloom,[.033,.036,.034],i%4?lilac:foam,3,i+j);
  }
 }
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
