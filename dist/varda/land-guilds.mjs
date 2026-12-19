// Repoussé, clerestories and the vaulted workrooms just above the water.
// Everything is struck into the host's geometry, including the shutters.
import {PI,TAU,arc,zero,METAL,GLAZE,GLOW,brass,gilt,gold,ink} from '../shrine/forge.mjs';
import {stamp,strut,ray} from '../shrine/road-craft.mjs';

export function rosette(m,p,r,enamel,n=8){
 const at=(a,d,h=0)=>ray(p,r*d,a,r*h);
 m.rod(at(0,0,-.121),p,r*1.05,r,brass,METAL,n*2);
 m.ring(at(0,0,.012),r*.87,r,gilt,METAL,n*2,'xy');
 for(let i=0;i<n;i++){
  const a=i*TAU/n,q=at(a,.562,.25);
  for(const s of [-1,1]){
   const edge=at(a+s*PI/n,.521,.033),tone=s<0?gold:gilt;
   m.tri(at(a,.141),edge,q,tone,METAL);
   m.tri(q,edge,at(a,.911,.013),tone,METAL);
  }
 }
 m.rod(p,at(0,0,.226),r*.285,r*.21,enamel,GLAZE,8);
}

// A concave neck below the spire and projecting ribs give these little
// lantern towers a legible outline even at the wide tactical angle.
export function lanternRoof(m,p,size,colours){
 stamp(m,p,0,size,t=>{
  t.lathe(zero,[[0,.47],[.092,.54],[.15,.531],[.19,.431],[.64,.431],[.708,.538],[.771,.546]],
   j=>[brass,gilt,gold,ink,gilt,brass][j],METAL,12,PI/12);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   t.box(arc(zero,a,.421,.406),[.129,.347,.024],i%3?'ffb245':'ffdb7b',GLOW,a);
   strut(t,arc(zero,a+.26,.44,.151),arc(zero,a+.26,.44,.651),.023,gold,METAL,4);
  }
  const rows=t.lathe(zero,[[.75,.501],[.817,.601],[.901,.563],[1.107,.344],
   [1.285,.213],[1.452,.137],[1.546,.071]],(j,i)=>j?colours[i%colours.length]:gold,GLAZE,16);
  for(let i=0;i<16;i+=2)t.tube(rows.map(row=>row[i]),.023,gilt,METAL,4);
  t.oval([0,1.566,0],[.102,.116,.102],gold,METAL,7,3);
  t.rod([0,1.647,0],[0,1.948,0],.057,0,gilt,METAL,6);
 });
}

export function waterWindows(m,[x,y,z],n,width,height,frame){
 const step=width/n,r=step*.298,h=height-r;
 for(let i=0;i<n;i++){
  const at=(a,b,d=0)=>[x+(i-(n-1)*.5)*step+a,y+b,z+d];
  const cap=at(0,h);
  m.quad(at(-r,0),at(r,0),at(r,h),at(-r,h),ink,GLAZE);
  for(let j=0;j<9;j++){
   const a=j*PI/9,b=a+.337;
   m.tri(cap,ray(cap,r,a),ray(cap,r,b+.013),ink,GLAZE);
   m.quad(ray(cap,r,a,.036),ray(cap,r*1.429,a,.051),
    ray(cap,r*1.429,b,.051),ray(cap,r,b,.036),j===4?gilt:frame,j===4?METAL:GLAZE);
  }
  m.ring(at(0,h,.049),r*.929,r*1.064,gold,METAL,12,'xy',0,PI);
  for(const s of [-1,1]){
   m.box(at(s*r*1.181,h/2,.016),[r*.407,h,.083],frame,GLAZE);
   m.box(at(s*r*1.18,h,.038),[r*.58,.068,.114],gilt,METAL);
   const a=s*r*.327,b=s*r*.64;
   m.quad(at(a,.06*h,.011),at(b,.06*h,.011),at(b,h,.011),at(a,h+.117*r,.011),i%2?'e17328':'ffa744',GLOW);
  }
  for(const j of [0,.78])m.box(at(0,h*j,.035),[2.048*r,.042,.025],brass,METAL);
 }
}
