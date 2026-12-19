// The granary squats over an old arm of the river. Gold straps on both
// low sills lead to the two machines that can be shocked from the water.
import {Forge,PI,TAU,sin,cos,min,max,rng,shift,sub,lerp,arc,dot,tint,
 STONE,METAL,GLAZE,WOOD,CLOTH,LEAF,gold,gilt,ivory,brass} from './forge.mjs';
import {cell,point,near} from './thresher-board.mjs';
import {sides,lapis,ice,night,bronze,vermilion,wheat} from './thresher-craft.mjs';
import {local,slab,dressFace,oak} from './road-craft.mjs';
import {fortress} from './thresher-fortress.mjs';

const stone=['5a6376','625965','54536a','5c606b','616976','4d5b6b','5b5c72'];
const rock=['252e48','383749','394055','2e3751','434359','383944','5c5061'];
const rim=['c8d6e8','f0ede0','b3cde5','d7e5ef'];
const edge=[[0,1],[1,0],[0,-1],[-1,0]];
const step=(c,i)=>cell(near(c.id,...edge[(i+4)%4]));
const stair=(c,b)=>b&&b.kind!=='~'&&c.links.includes(b.id)&&b.y-c.y>.27;

// Treads meet along their mitres. The open centre remains aligned with
// the feet of the figure, including where two flights share a landing.
function flight(m,r,c,b,P,i){
 const n=b.y-c.y>.5?4:3;
 const x=(s,z)=>stair(c,step(c,i+s))?s*(z-.004):s*.482;
 for(let j=0;j<n;j++){
  const h=(b.y-c.y)*(j+1)/n,f=.163+.334*j/n,z=.163+.334*(j+1)/n;
  const a=P(x(-1,f),h,f),u=P(x(1,f),h,f),v=P(x(1,z),h,z),d=P(x(-1,z),h,z);
  m.quad(a,u,v,d,tint(r.pick(stone),1.13));
  m.quad(a,u,shift(u,0,-.021),shift(a,0,-.021),j===n-1?gold:ivory,j===n-1?METAL:STONE);
  m.quad(shift(a,0,-.021),shift(u,0,-.021),shift(u,0,-h),shift(a,0,-h),r.pick(rock));
  for(const s of sides){
   const l=x(s,f),w=x(s,z);
   m.quad(P(l,0,f),P(w,0,z),P(w,h,z),P(l,h,f),r.pick(rock));
   m.quad(P(l,h+.004,f),P(w,h+.004,z),P(w-.042*s,h+.004,z),P(l-.042*s,h+.004,f),brass,METAL);
  }
 }
}
function bridge(m,r,c,P){
 for(let i=0;i<6;i++){
  const q=P(0,.001,(i-2.5)/6);
  m.box(q,[.976,.095,.154],r.pick(oak),WOOD,r(-.007,.007));
  for(const s of sides)m.box(shift(q,.306*s,.047),[.033,.014,.033],gold,METAL,.56);
 }
 for(const s of sides){
  m.box(P(.404*s,.006),[.064,.108,.982],bronze,METAL);
  m.box(P(.408*s,.054),[.017,.014,.974],gilt,METAL);
  for(const t of sides){
   const q=P(.417*s,.073,.408*t);
   m.rod(shift(q,0,-.48),q,.067,.074,r.pick(oak),WOOD,7);
   m.rod(q,shift(q,0,.03),.078,.054,gold,METAL,7);
  }
 }
 if(c.id==='H5'){
  // A pierced roundel marks the intake. Frost here arrests the fan.
  const p=P(0,.057);
  m.ring(p,.191,.312,night,GLAZE,24);
  m.ring(P(0,.063),.268,.302,gold,METAL,24);
  for(let i=0;i<6;i++){
   const a=TAU*i/6;
   m.quad(p,arc(p,a,.252,.005),arc(p,a+.717,.238,.008),arc(p,a+.843,.145,.004),ice,METAL);
  }
 }
}
function perimeter(m,r,c,P,yaw,water){
 const h=c.y;
 const strip=(y,z,w,col,mat=METAL)=>m.quad(P(-.476,y,z-w),P(.476,y,z-w),P(.476,y,z+w),P(-.476,y,z+w),col,mat);
 strip(.01,.433,.043,night,GLAZE);
 strip(.012,.394,.009,brass);strip(.012,.469,.011,gold);
 for(let i=-2;i<=2;i++){
  const x=i*.176;
  m.quad(P(x+.069,.016,.431),P(x,.016,.401),P(x-.069,.016,.431),P(x,.016,.462),i%2?brass:gilt,METAL);
 }
 m.box(P(0,-.103,.506),[.987,.043,.049],water?gold:'8a7b71',water?METAL:STONE,yaw);
 if(water){
  for(let j=-1;j<2;j++)m.box(P(j*.274,-h*.5,.493),[.15,h-.104,.061],r.pick(rock),STONE,yaw);
  return;
 }
 const rows=Math.max(1,Math.floor(h/.284));
 for(let j=0;j<rows;j++){
  const y=-j*(h-.083)/rows-.126;
  for(let i=0;i<2;i++)slab(m,r,P((i-.5)*.49,y,.488),.484,.181+r(0,.144),h/rows+.017,r.pick(rock),yaw,.052);
 }
 // Snow accumulates on the outboard lip, with icicles at broken joints.
 let prev;
 for(let i=0;i<=7;i++){
  const x=i/7-.5,inner=.511-r(.02,.12),z=.536+r(.011,.081),down=r(.013,.113);
  const a=P(x,.019,inner),b=P(x,.041,z-.021),d=P(x,-down,z);
  if(prev){
   m.quad(prev.a,a,b,prev.b,r.pick(rim));
   m.quad(prev.b,b,d,prev.d,r.pick(rim));
  }
  if(r()<.4)m.rod(d,P(x,-r(.17,.391),z+.012),r(.014,.047),0,'9abace',GLAZE,5);
  prev={a,b,d};
 }
}
function sheaves(m,r,p){
 // Stooked grain at the edge, with loose heads trailing onto the flagstone.
 for(const s of sides){
  const base=shift(p,s*r(.241,.349),0,s*r(.13,.239));
  const k=r(.245,.39);
  for(let j=0;j<12;j++){
   const a=r(0,TAU),v=arc(base,a,r(.033,.144));
   const stem=arc(base,a,r(.01,.048),k*.41);
   const end=arc(stem,a,r(.013,.11),k*r(.58,.93));
   const c=r.pick(['e4a734','bd6717','ffc74c','e28b25']);
   m.tri(shift(v,-.017),shift(v,.017),end,c,LEAF);
   m.tri(shift(stem,-.023),shift(stem,.023),end,gilt,LEAF);
   m.rod(lerp(stem,end,.492),end,.028,.013,c,CLOTH,4,false);
   m.tri(end,shift(end,.011),shift(end,.016,.062),gilt,LEAF);
  }
  m.ring(shift(base,0,k*.46),.03,.099,vermilion,CLOTH,9);
  m.rod(shift(base,0,k*.358),shift(base,0,k*.485),.099,.088,vermilion,CLOTH,9,false);
 }
}
function spring(m,p){
 const q=shift(p,0,.013);
 m.ring(q,.23,.468,night,GLAZE,36);
 for(const d of [.185,.259,.412])m.ring(shift(q,0,.003),d,d+.018,gold,METAL,32);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  m.quad(arc(q,a,.258,.009),arc(q,a-.18,.351,.008),arc(q,a,.451,.007),arc(q,a+.18,.351,.008),i%2?ice:gilt,METAL);
 }
}

// A single compass laid across the whole court. Clip its gilt rays to each
// landing before raising them to that tile's true height.
function pavement(m,limits){
 const clip=(poly,k,z,s)=>{
  const out=[];
  let old=poly.at(-1);
  for(const p of poly){
   const keep=s*(p[k]-z)>=0;
   if(keep!==(s*(old[k]-z)>=0))out.push(lerp(old,p,(z-old[k])/(p[k]-old[k])));
   if(keep)out.push(p);
   old=p;
  }
  return out;
 };
 const draw=(shape,col,mat=METAL)=>{
  const xs=shape.map(p=>p[0]),zs=shape.map(p=>p[2]);
  const x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs);
  for(const [x,X,z,Z,y] of limits){
   if(x1<x||x0>X||z1<z||z0>Z)continue;
   const path=clip(clip(clip(clip(shape,0,x,1),0,X,-1),2,z,1),2,Z,-1);
   if(path.length>2)m.fan(path.map(v=>shift(v,0,y)),col,mat);
  }
 };
 const p=[0,.009,.19];
 const ring=(r,w,y,c,mat=METAL)=>{
  for(let i=0;i<80;i++){
   const a=TAU*i/80,b=a+TAU/80;
   draw([arc(p,a,r,y),arc(p,b,r,y),arc(p,b,r+w,y),arc(p,a,r+w,y)],c,mat);
  }
 };
 ring(2.762,.197,0,'19304a',GLAZE);
 for(const d of [2.695,2.788,2.942,4.076,4.171])ring(d,.019,.004,d>4?'886442':'bd8b45');
 for(let i=0;i<32;i++){
  const a=TAU*i/32;
  draw([arc(p,a,2.798,.006),arc(p,a+.026,2.866,.006),arc(p,a,2.941,.006),arc(p,a-.026,2.866,.006)],i%2?'986033':'d6a64b');
  const tip=arc(p,a,i%2?3.574:4.012),root=arc(p,a,3.019);
  for(const s of sides)draw([root,arc(p,a+.047*s,3.117),tip],s>0?'866041':'9c7142');
  const start=arc(p,a,i%2?1.833:.642),end=arc(p,a,2.622);
  draw([end,arc(p,a+.052,2.401),start,arc(p,a-.052,2.401)],i%2?'776453':'976e3e');
 }
}
function court(m,r,field){
 const bounds=[];
 for(const a of field){
  const p=point(a.id),P=local(p);
  if(a.kind==='~'){
   for(let i=0;i<14;i++){
    const c=r.pick([ice,lapis,'668390','4f899d','ffecaf']);
    const q=P(r(-.419,.419),r(.005,.013),r(-.424,.424));
    m.tri(q,shift(q,.071,.003,.018),shift(q,.137,0,.03),c,GLAZE);
   }
   continue;
  }
  if(a.kind==='=')bridge(m,r,a,P);
  else{
   m.box(P(0,-a.y*.5-.101),[.991,a.y+.07,.99],r.pick(rock));
   const head=m.tags.length;
   slab(m,r,p,.997,.997,.127,a.kind==='^'?r.pick(['9a8474','998274']):r.pick(stone),0,.052);
   dressFace(m,head,p);
   if(a.kind==='r')sheaves(m,r,p);
   if(a.kind==='+')spring(m,p);
   if(a.kind==='^'){
    m.ring(P(0,.01),.191,.316,night,GLAZE,12);
    m.ring(P(0,.015),.284,.324,gold,METAL,12);
    for(let i=0;i<8;i++){
     const a=i*PI/4;
     m.tri(arc(p,a-.249,.118,.023),arc(p,a,.303,.021),arc(p,a+.249,.118,.023),gilt,METAL);
    }
   }
   if(a.id==='H11'||a.id==='H10'){
    const y=.017;
    m.box(P(0,.01),[.824,.016,.989],a.id==='H10'?'841e1c':'9e251d',CLOTH);
    for(const s of sides)m.box(P(s*.368,y),[.018,.006,.985],gold,METAL);
    const seal=new Forge();wheat(seal,[0,0,0],.744,0,gold);
    m.stamp(seal,P(0,y+.004,.367),0,1,-PI/2);
   }
   for(let i=0;i<7;i++){
    const x=r(-.417,.415),z=r(-.411,.431);
    const p=P(x,.013,z);
    m.tri(p,shift(p,.018,.002,.006),shift(p,r(.019,.084),0,r(.033,.098)),r()<.21?brass:r.pick(rock),STONE);
   }
  }
  const limits=[];
  for(let i=0;i<4;i++){
   const b=step(a,i),yaw=i*PI*.5,Q=local(p,yaw);
   const higher=stair(a,b);
   limits.push(higher?.137:b&&b.kind!=='~'?.465:.362);
   if(higher)flight(m,r,a,b,Q,i);
   if(a.kind!=='='&&(!b||b.kind==='~'))perimeter(m,r,a,Q,yaw,b?.kind==='~');
  }
  if(a.kind==='.'||a.kind==='r')bounds.push([a.x-limits[3],a.x+limits[1],a.z-limits[2],a.z+limits[0],a.y]);
 }
 pavement(m,bounds);
 for(const s of sides){
  const v=(x,y,z)=>[x*s,y,z];
  // Copper lightning straps plunge vertically through the waterline.
  for(const k of sides){
   const z=.073*k;
   const path=[v(2.423,-.067,z),v(2.441,.425,z),v(2.549,.523,z),v(3.964,.523,z),v(4.091,.523,z-.123),
    v(4.091,.526,z-.486),v(4.091,.903,z-.524),v(4.091,.918,z-.874)];
   m.tube(path,.033,gold,METAL,5);
   m.tube(path.map(q=>shift(q,0,.025)),.009,ice,GLAZE,4);
  }
 }
}
export function buildBasilica(art,field){
 const r=rng(291047),m=new Forge();
 court(m,r,field);
 const floor=m.bake(art.solids,art.paint);
 floor.name='Granary · weighing court';
 const wings=fortress(art,r);
 art.u.climate.value=3;
 art.u.horizon.value.set(.047,.094,.158);
 function tick(seconds,view,reduce=false){
  const {yaw,pitch,span,look}=view;
  const forward=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  for(const {mesh,p,flutter} of wings){
   mesh.visible=dot(sub(p,look),forward)<min(1.47,.24*span);
   if(mesh.visible)flutter?.(reduce?0:seconds);
  }
 }
 return {floor,tick,wings};
}
