// The temple armourers use the same three leaves and eight-point star on
// every plate. Keep the thin bevels physically raised so they catch the sun.
import {Forge,METAL,CLOTH,GLAZE,TAU,sin,cos,shift,lerp,zero} from '../shrine/forge.mjs';

export const ink='13101e', iron='283044', steel='59647a', bone='f0dbaf',
 gold='de9b36', leaf='ffd788', brass='825122', dark='18223a', blue='193f76',
 glass='245795', sea='63d1e4', red='ba261a', fire='ff6030', wine='761520',
 soot='281823', hide='462827';
export const sides=[-1,1];
export const rod=(m,a,b,r,c=gold,n=6)=>m.rod(a,b,r,r,c,METAL,n);
export const wire=(m,path,r,c=gold,n=5)=>m.tube(path,r,c,METAL,n);
export const loop=(m,path,r,c=gold,n=5)=>wire(m,[...path,path[0]],r,c,n);
export const disc=(m,p,r,c=gold,d=.006,n=12)=>m.rod(p,shift(p,0,0,d),r,r*.94,c,METAL,n);
export function jewel(m,p,w,h=w,c=leaf,d=.008,mat=METAL){
 const points=[shift(p,-w),shift(p,0,-h),shift(p,w),shift(p,0,h)];
 m.fan(points,c,mat,shift(p,0,0,d));
}
export function stud(m,p,r,c=gold){
 const a=[shift(p,-r),shift(p,0,-r),shift(p,r),shift(p,0,r)];
 m.fan(a,c,METAL,shift(p,0,0,r));m.fan(a.reverse(),c,METAL,shift(p,0,0,-r));
}
export function star(m,p,r,c=gold){
 for(let i=0;i<8;i++){
  const t=TAU*i/8,d=r*(i%2?.61:1);
  m.quad(p,shift(p,d*.2*cos(t-.65),d*.2*sin(t-.65)),
   shift(p,d*cos(t),d*sin(t),.002),shift(p,d*.2*cos(t+.65),d*.2*sin(t+.65)),c,METAL);
 }
}
export function rosette(m,p,r,eye=sea){
 disc(m,p,r,brass,.012,12);
 disc(m,shift(p,0,0,.011),r*.92,blue,.006,12);
 m.ring(shift(p,0,0,.018),r*.77,r,leaf,METAL,14,'xy');
 star(m,shift(p,0,0,.019),r*.94);
 jewel(m,shift(p,0,0,.024),r*.22,r*.35,eye,r*.16,GLAZE);
}
export function raised(m,path,inner,edge=gold,depth=.009,mat=METAL){
 const center=path.reduce((p,a)=>p.map((v,i)=>v+a[i]/path.length),[0,0,0]);
 const inset=path.map(p=>shift(lerp(p,center,.14),0,0,.002));
 m.join(path,inset,edge,METAL);
 m.fan(inset,inner,mat,shift(center,0,0,depth));
}
export function fringe(m,a,b,n,r=.006,c=leaf){
 for(let k=1;k<=n;k++)stud(m,lerp(a,b,(k-.5)/n),r,c);
}
export function build(parent,art,fn,name,p=zero){
 const m=new Forge();
 fn(m);
 const result=m.bake(parent,art.paint,p);result.name=name;
 return result;
}
export function bell(m,p,r){
 m.lathe(p,[[-r*1.26,r],[-r*1.15,r*1.02],[-r*.67,r*.78],[r*.3,r*.61],[r*.56,r*.23]],i=>[gold,leaf,brass,gold][i],METAL,8);
 m.oval(shift(p,0,-r*1.26),[r*.29,r*.46,r*.29],iron,METAL,6,3,.18);
}
export function hand(m,side,archer){
 const leather=archer?hide:iron;
 m.oval(zero,[.067,.084,.06],leather,archer?CLOTH:METAL,8,5,.39);
 for(let i=0;i<4;i++){
  const y=.046-.032*i;
  const x=.033*side;
  m.rod([x,y,.04],[side*-.03,y,.066],.021,.014,archer?hide:steel,archer?CLOTH:METAL,6);
  stud(m,[x,y,.059],.011,gold);
 }
 m.rod([side*-.036,.056,-.014],[side*-.059,.018,.072],.029,.025,archer?hide:brass,METAL,6);
}
export function boot(m,archer){
 const s=archer?hide:iron;
 const z=-.01;
 m.lathe(zero,[[-.093,.099,.206,0,.081],[-.069,.106,.209,0,.081],[-.025,.092,.183,0,.073],[.057,.091,.11,0,z],[.091,.081,.099,0,z]],
  i=>i===0?ink:i===1&&!archer?brass:s,archer?CLOTH:METAL,10,0,.25);
 for(let i=0;i<3;i++){
  const y=.043-i*.026;
  const z=.101+.061*i;
  const pts=Array.from({length:7},(_,k)=>{
   const a=(k/6-.5)*2.87;
   return [.091*sin(a)*(1-i*.11),y-.069*(1-cos(a)),z];
  });
  const a=pts.map(p=>shift(p,0,.003,-.029)),b=pts.map(p=>shift(p,0,-.013,.018));
  m.join(a,b,archer?hide:steel,archer?CLOTH:METAL,false);
  wire(m,pts,.007,i===2?leaf:gold);
 }
 for(const s of sides)stud(m,[s*.088,.015,-.018],.02);
}
export function greave(m,archer){
 const c=archer?hide:steel;
 m.lathe(zero,[[-.381,.089,.092],[-.36,.1,.103],[-.339,.089,.09],
  [-.168,.114,.122,0,-.02],[-.067,.11,.128],[-.043,.11,.124],[0,.085,.09]],
  i=>[brass,gold,c,c,brass,iron][i],archer?CLOTH:METAL,10,0,.34);
 const crest=[[0,.075,.132],[-.092,-.005,.087],[-.062,-.094,.12],[0,-.145,.128],[.062,-.094,.12],[.092,-.005,.087]];
 raised(m,crest,archer?red:blue,gold,.058);
 jewel(m,[0,-.011,.168],.036,.058,gold);
 const ridge=[[0,-.065,.149],[0,-.218,.121],[0,-.343,.098]];
 wire(m,ridge,.011,archer?brass:gold);
 for(const side of sides){
  wire(m,[[side*.069,-.101,.106],[side*.034,-.25,.092],[side*.041,-.342,.091]],.006,brass);
  stud(m,[side*.063,-.012,.133],.012,leaf);
 }
}
export function thigh(m,archer){
 m.lathe(zero,[[-.43,.094,.1],[-.36,.103,.112],[-.33,.115,.118],[-.12,.131,.15],[0,.112,.123]],
  i=>i===1?brass:archer?soot:iron,archer?CLOTH:METAL,10,0,.35);
 for(let i=0;i<3;i++){
  const y=-.12-i*.066;
  const b=.144-i*.009;
  m.lathe(zero,[[y-.092,b,b+.005],[y-.077,b,b+.006],[y,b-.007,b]],
   j=>j===0?gold:archer?wine:blue,archer?CLOTH:METAL,10,0,.25,null,false);
  jewel(m,[0,y-.037,b+.005],.014,.028,leaf);
 }
}
export function sleeve(m,side,archer){
 m.oval([0,-.16,0],[.094,.204,.099],archer?red:iron,archer?CLOTH:METAL,10,6,.22);
 m.lathe(zero,[[-.291,.092],[-.269,.107],[-.246,.092],[-.135,.112]],i=>[brass,gold,archer?wine:steel][i],METAL,10,0,.21);
 // The shell flares over the bicep and trails back toward the mantle.
 const profile=[[-.194,.153,.143],[-.176,.158,.146],[-.114,.144,.146],[-.103,.162,.151],[-.082,.159,.158],[.025,.172,.181],[.104,.124,.145],[.148,.06,.114]];
 const warp=([x,y,z])=>[x+side*.022,y+(archer?.0:1)*(.35*side*x-.22*z),z];
 m.lathe(zero,profile,i=>[brass,archer?wine:iron,gold,leaf,archer?red:blue,steel,gold][i],METAL,10,0,.12,warp);
 const trim=[[-.119,-.029,.116],[0,-.112,.162],[.128,-.021,.114]];
 wire(m,trim,.012,leaf);
 jewel(m,[0,.008,.176],.049,.077,gold);
 jewel(m,[0,.011,.183],.018,.034,archer?red:blue);
 for(const p of trim)stud(m,p,.014,gold);
}
export function cuff(m,side,archer){
 m.oval([0,0,0],[.101,.098,.098],iron,METAL,8,4,.28);
 m.lathe(zero,[[-.304,.073],[-.28,.082],[-.251,.08],[-.238,.075],[-.095,.108],[-.07,.116],[-.053,.105],[-.04,.086]],
  i=>[ink,gold,brass,archer?hide:steel,gold,brass,iron][i],METAL,10,0,.27);
 for(let j=0;j<4;j++){
  const a=Math.PI*j/2,s=sin(a),c=cos(a);
  rod(m,[s*.11,-.099,c*.11],[s*.077,-.243,c*.077],.008,leaf);
 }
}
