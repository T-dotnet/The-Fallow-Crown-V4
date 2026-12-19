import {PI,TAU,sin,cos,cross,unit,add,mul,up,METAL,ENAMEL,STEEL} from '../../shrine/forge.mjs';

// Dark returns under the leaves keep the burnished edges legible against sky.
export const gold=['7d381a','c1782e','ffcc62','fff1a6'];
export const silver=['284266','6195bd','b9e5ed','f3ffff'];
export const garnet=['5f1124','a9221b','fa5530','ffb85b'];
export const amber=['61230c','b54c12','f39d16','fff082'];
export const sapphire=['14275e','145988','21bace','c7ffff'];
export const crystal=['163c80','1c8ab8','73eaf2','f7ffff'];

// A small tangent plane for chased metalwork. Z points away from the garment.
export function frame(p,normal){
 const n=unit(normal),u=unit(cross(up,n)),v=cross(n,u);
 return (x=0,y=0,z=0)=>add(p,add(mul(u,x),add(mul(v,y),mul(n,z))));
}

// Cut a tapering blank, then beat a central ridge into it. The same die can
// follow a bent quill or wrap around a sleeve. Keep the ridge on small screens.
export function leaf(m,small,P,colours,rim=gold,steps=6,vein=false){
 const n=small?Math.ceil(steps*.6):steps;
 const metal=rim===gold?METAL:STEEL;
 const face=colours===rim?metal:ENAMEL;
 const rows=[];
 for(let i=0;i<=n;i++){
  const u=i/n,profile=rim===silver?1-Math.abs(1-2*u):Math.pow(sin(PI*u),.68);
  const w=.017+.983*profile*(.87+.23*u);
  const at=(v,h)=>P(u,v*w,h*w);
  rows.push([at(-1,0),at(-.78,.43),at(0,1),at(.78,.43),at(1,0),
   at(.86,-.22),at(0,-.61),at(-.86,-.22),at(.119,.978)]);
 }
 for(let i=0;i<n;i++){
  const a=rows[i],b=rows[i+1];
  const strip=(j,k,col,surface)=>m.quad(a[j],a[k],b[k],b[j],col,surface);
  strip(0,1,rim[2],metal);
  strip(1,2,colours[1],face);
  strip(vein&&!small?8:2,3,colours[2],face);
  strip(3,4,rim[i===n-1?3:1],metal);
  if(small)strip(4,0,colours[1],face);
  else{
   strip(4,5,rim[2],metal);
   strip(5,6,colours[1],face);
   strip(6,7,colours[2],face);
   strip(7,0,rim[1],metal);
   if(vein)strip(2,8,rim[3],metal);
  }
 }
}

// Two steps on the bezel, a cushion-cut crown and one directional glint.
export function stone(m,small,P,r,c,rim=gold,stretch=1){
 const n=small?6:10,metal=rim===gold?METAL:STEEL;
 const ring=(k,h,t=0)=>Array.from({length:n},(_,i)=>{
  const a=(i+t)*TAU/n;
  return P(r*k*sin(a),r*k*cos(a)*stretch,r*h);
 });
 const base=ring(1,-.21),lip=ring(1,.095),seat=ring(.76,.22);
 const table=ring(.414,.55,.41);
 m.join(base,lip,i=>rim[i>n*.5?1:0],metal);
 m.join(lip,seat,i=>rim[1+Math.round(1+cos((i+1)*TAU/n))],metal);
 const top=P(-r*.08,r*.08,r*.64);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  m.tri(seat[i],seat[j],table[i],c[i%2?0:1],ENAMEL);
  m.tri(seat[j],table[j],table[i],c[(i+1)%3+1],ENAMEL);
  m.tri(table[i],table[j],top,c[i===n-2?3:i<n/2?1:2],ENAMEL);
 }
}

// Short, folded rays surrounding a central setting. Alternating the lengths
// leaves the shadow of the raised star visible from the high campaign view.
export function rays(m,P,r,n,rim=gold){
 const metal=rim===gold?METAL:STEEL;
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const point=(t,k,h)=>P(r*k*sin(a+t),r*k*cos(a+t),r*h);
  const root=point(0,.36,-.06),tip=point(0,i%2?.73:1,-.045);
  const left=point(-PI/n,.48,0),right=point(PI/n,.48,0),fold=point(0,.53,.157);
  m.tri(root,fold,left,rim[1],metal);
  m.tri(root,right,fold,rim[0],metal);
  m.tri(left,fold,tip,rim[3],metal);
  m.tri(fold,right,tip,rim[1],metal);
 }
}
