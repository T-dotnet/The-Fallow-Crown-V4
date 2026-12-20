// Volnya's regalia. Raised enamel islands and paired foils are lit by the
// same moving key as the other armour on the board, including its reflection.
import {add,sub,mul,lerp,shift,cross,unit,front,PI,TAU,sin,cos,tint,blend,
 ENAMEL,METAL,GLOW} from '../../shrine/forge.mjs';
import {piece,cabochon,foil,sweep,basis} from '../../lantern/phoenix-gold.mjs';

export {piece,cabochon,foil,sweep,basis};
export const sides=[-1,1],ink='0b0c28',plum='42164d',lapis='142a70',azure='235ac6',
 king='147fc1',cyan='25c8d1',water='0b777c',mist='a8fff4',ice='46daff',
 ochre='873421',copper='df622d',gold='ffb436',leaf='ffe397',ruby='dc1926',
 pearl='ffefd0',bone='bf8652',maroon='7b1828';

export function bezier(a,b,c,t){
 const u=1-t;
 return add(add(mul(a,u*u),mul(b,2*u*t)),mul(c,t*t));
}

// A convex, cambered leaf. The turned-up rib catches the light separately
// from the curved shadow fold. A split notch gives the longer vanes an edge.
export function vane(m,a,b,n,w,{bend=[0,0,0],base=lapis,mid=azure,tip=cyan,
 rim=gold,shaft=false,jewel=false,split=false,mat=ENAMEL,flare=false}={}){
 const q=add(lerp(a,b,.5),bend),h=unit(n);
 const pt=(t,x=0,r=.28)=>{
  const d=unit(sub(lerp(q,b,t),lerp(a,q,t)));
  const side=unit(cross(d,h)),out=cross(side,d);
  return add(bezier(a,q,b,t),add(mul(side,w*x),mul(out,w*r)));
 };
 const outline=split?[[0,.221],[.219,.78],[.458,1],[.642,.82],[.603,.49],[.693,.739],[.847,.394],[1,.005]]:
  [[0,.22],[.297,.913],[.483,1],[.762,.615],[1,.005]];
 let prev;
 for(const [j,[t,width]] of outline.entries()){
  const p=pt(t,0,.331*width),r=pt(t,width,0),l=pt(t,-width,.04*width);
  if(prev){
   const shade=t<.51?blend(base,mid,t*1.94):blend(mid,tip,(t-.51)*2);
   const surf=flare&&j===outline.length-1?GLOW:mat;
   m.quad(prev.p,p,r,prev.r,shade,surf);
   m.quad(prev.l,l,p,prev.p,tint(shade,.742),surf);
   if(rim){
    const c=j===1?ochre:j===outline.length-1?leaf:rim;
    const inset=pt(t,.856*width,.083*width);
    m.quad(prev.r,r,inset,prev.inset,c,METAL);
   }
  }
  prev={p,r,l,inset:pt(t,.856*width,.083*width)};
 }
 if(shaft){
  const path=outline.map(([t,width])=>pt(t,0,.345*width));
  m.tube(path,outline.map(([t])=>w*(.071-.062*t)),shaft===true?gold:shaft,METAL,4);
 }
 if(jewel){
  foil(m,pt(.321,0,.346),pt(.779,0,.265),w*.54,h,leaf);
  foil(m,pt(.371,0,.396),pt(.713,0,.328),w*.37,h,jewel,ENAMEL);
  foil(m,pt(.483,0,.485),pt(.662,0,.392),w*.157,h,ice,GLOW);
 }
}

// A lancet arch chased in alternating red and yellow gold. Curling wire
// roots grow from the same foot as the raised spine of each crown point.
export function lancet(m,p,n,w,h,stone=cyan,mat=ENAMEL){
 const at=basis(n),q=(x,y,z=0)=>at(p,x*w,y*h,z*w);
 for(const s of sides){
  const arch=[[0,.001],[s*.721,.03],[s,.181],[s*.949,.382],[s*.626,.588],[s*.374,.728],[0,1]];
  const path=arch.map(([x,y])=>q(x,y));
  for(let i=1;i<path.length;i++){
   const a=arch[i-1][1],b=arch[i][1];
   m.quad(q(0,a,.18*(1-a)),path[i-1],path[i],q(0,b,.18*(1-b)),i%2?plum:lapis,ENAMEL);
  }
  m.tube(path,[.121,.146,.11,.14,.12,.068,.018].map(x=>x*w),s===1?gold:leaf,METAL,5);
  const coil=[[.043,.12],[.455,.14],[.693,.266],[.645,.388],[.471,.447],[.368,.395],[.46,.337]];
  m.tube(coil.map(([x,y])=>q(s*x,y,.154)),w*.052,gold,METAL,4);
 }
 foil(m,q(0,.387,.218),q(0,.863,.096),w*.321,n,gold);
 cabochon(m,q(0,.284,.19),n,w*.411,h*.191,stone,mat);
}

// Hand-set tesserae break the large circular surfaces up into readable
// alternating stations, with light at every fourth cardinal tooth.
export function dial(m,p,r,n=32,major=true){
 const at=(a,d,z=0)=>shift(p,sin(a)*d*r,cos(a)*d*r,z*r);
 const radius=major?.922:.87;
 for(const [d,w,c] of [[radius,.021,copper],[1,.016,leaf]]){
  m.tube(Array.from({length:2*n+1},(_,i)=>at(PI*i/n,d)),w*r,c,METAL,5);
 }
 for(let i=0;i<n;i++){
  const t=TAU*i/n,s=PI/n;
  const center=at(t,(radius+1)*.5);
  m.quad(at(t-s,radius),at(t+s,radius),at(t+s,1),at(t-s,1),i%4?lapis:maroon,ENAMEL);
  if(i%4){
   foil(m,at(t-.82*s,.961,.003),at(t+.82*s,.961,.006),r*.026,front,i%2?gold:ice,i%2?METAL:GLOW);
  }else{
   foil(m,at(t,radius-.026,.006),at(t,major?1.138:1.074,.008),r*.038,front,leaf);
   m.rod(center,shift(center,0,0,.031*r),.036*r,.023*r,i%8?cyan:pearl,GLOW,6);
  }
 }
}
