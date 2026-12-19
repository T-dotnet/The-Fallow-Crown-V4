// A dancer's coin veil and an observer's armillary. Both are open at the
// temples, preserving the Mara portrait across the three fitting rooms.
import {Forge,PI,TAU,cos,sin,shift,zero,METAL,ENAMEL,BROCADE,STEEL,gold} from './forge.mjs';
import {both,row,strip,wire,band,plane,leaf,star,jewel,coin,spaulder,roll,paper} from './vesture-craft.mjs';

function veil(m,d){
 const bandPoint=band(m,d,.019);
 // Bias the pleats away from the cheek. Only the two outer coin chains
 // drop below the brow and the central medallion sits over the forehead.
 const fold=(u,v,h=0)=>{
  const a=(u-.5)*3.717,wave=.015*cos(12*a+1.34*v)*(.43+v);
  const shape=.127+.085*v+wave+h;
  return [shape*sin(a),.233-(.228+.051*cos(a*2)-.027*sin(a*4))*v+.034*cos(a),
   -.018-(.219+.042*v+wave+h)*cos(a)-.038*v];
 };
 for(let i=0;i<32;i++){
  const edge=i===0||i===31;
  strip(m,9,(t,v)=>fold((i+.5+.5*v)/32,t),edge?d.edge:[d.base,d.shade,'77275f',d.base][i%4],edge?METAL:BROCADE);
 }
 for(const v of [.031,.89,.968])wire(m,row(40,t=>fold(t,v,.003)),.0038,v===.89?d.field:d.bright);
 for(let i=1;i<16;i++){
  const u=i/16,a=(u-.5)*3.717;
  const p=fold(u,1,.003);
  const end=shift(p,0,-.016-.011*(i%2));
  wire(m,[p,end],.0024,d.edge);
  coin(m,plane(end,[sin(a),0,-cos(a)]),i%2?.017:.012,d);
 }
 for(const s of both){
  const tip=bandPoint(s*1.29,.018,.014);
  for(let i=0;i<4;i++){
   leaf(m,(u,v,h)=>shift(tip,s*(.069+.035*i)*u+s*.009*h,
    (.133-.042*i)*u+.027*v+.027*sin(PI*u),-.147*u+.019*v),
    [d.edge,d.trim,d.field,d.base][i],d.bright,7,BROCADE);
  }
  const brooch=plane(tip,[s*.83,.14,.59]);
  star(m,brooch,.044,8);jewel(m,brooch,.024,d.gem);
  const tassel=row(10,t=>[s*(.125+.021*sin(PI*t)),.191-.172*t,.052+.019*sin(PI*t)]);
  wire(m,tassel,.0024,d.bright);
  for(let i=2;i<=10;i+=2){
   const point=plane(tassel[i],[s*.24,.06,1]);
   if(i===10)star(m,point,.033,8,d.bright);
   coin(m,point,i===10?.013:.01,d);
  }
  const fringe=t=>bandPoint(s*(.09+1.176*t),-.027*sin(PI*t),.013);
  wire(m,row(16,fringe),.0028,d.bright);
  for(let i=1;i<=4;i++)coin(m,plane(shift(fringe(i/5),0,-.012),[s*.2,0,1]),.009,d);
 }
 const moon=plane([0,.21,.126],[0,.058,1]);
 star(m,moon,.046,8);jewel(m,moon,.021,d.gem,gold,1.38);
}

function silk(m,d){
 // A folded cross-over mantle. Its coins change the rhythm of the raised
 // trim on each side, from the collarbone down to the garnet waist clasp.
 for(const s of both){
  const P=(u,v,h=0)=>{
   const x=s*(.119-.182*u+.031*v);
   return [x,.391-.272*u-.024*v,.147+.003*s-.022*u-.041*(x/.14)**2+.011*sin(PI*u)+h];
  };
  for(let i=0;i<5;i++)strip(m,14,(t,v)=>P(t,(i+.5+v*.5)*.4-1),i===4?d.edge:i===1?d.field:d.base,i===4?METAL:BROCADE);
  wire(m,row(14,t=>P(t,-1,.004)),.004,d.bright);
  for(let i=1;i<7;i++){
   const t=.12*i,p=P(t,.78,.009);
   coin(m,plane(p,[0,.099,1]),i%2?.011:.014,d);
  }
  const arc=row(16,t=>[s*(.006+.129*t),.173-.064*sin(2.93*t)-.039*t,.144-.096*t*t]);
  wire(m,arc,.003,gold);
  for(let i=1;i<15;i+=3)coin(m,plane(shift(arc[i],0,-.011),[s*.42,0,1]),.011,d);
 }
 roll(m,d,.132,.392,.031,d.trim);
 const p=plane([0,.248,.168],[0,.11,1]);
 star(m,p,.062,8,d.bright);jewel(m,p,.026,d.gem,d.edge,1.2);
}
function fan(m,s,d){
 spaulder(m,s,d,.074,BROCADE);
 for(let j=-3;j<=3;j++){
  const a=.422*j;
  const at=(u,v,h)=>{
   const t=a+.288*v-.246*u;
   const r=.05+.077*sin(u*1.95)+.015*h;
   return [s*(.019+r*cos(t)),.048-(.129-.018*Math.abs(j))*u+.023*sin(PI*u),(.018+r)*sin(t)];
  };
  leaf(m,at,j%2?d.field:d.base,d.edge,6,BROCADE);
  const p=at(.95,0,0);
  const end=shift(p,.007*s,-.023);
  wire(m,[p,end],.0021,d.edge);
  coin(m,plane(end,[s*cos(a),.12,sin(a)]),.016,d);
 }
 const pin=plane([s*.104,.049,.036],[s,.56,.41]);
 star(m,pin,.041,8,d.bright);jewel(m,pin,.019,d.gem);
}

// Intersecting graduated hoops, a tilted ecliptic and the eight compass
// stars. The front and back both carry a setting at each quarter.
function armillary(m,P,r,d,large=false){
 const n=large?48:24;
 const at=(a,k,h=0)=>P(r*k*sin(a),r*k*cos(a),r*h);
 for(const [k,w,tone] of [[.927,.019,d.bright],[.819,.013,d.edge],[.994,.009,d.edge]]){
  const ring=f=>row(n,t=>at(TAU*t,f));
  m.join(ring(k-w),ring(k+w),tone,METAL,false);
 }
 const ellipse=(u,z)=>{
  const a=TAU*u,x=.849*sin(a),y=.336*cos(a);
  return P(r*(.832*x-.554*y),r*(.554*x+.832*y),r*z);
 };
 strip(m,n,(u,v)=>ellipse(u+v*.004,v*.013),d.edge,METAL);
 wire(m,row(n,t=>ellipse(t,.011)),r*.014,d.bright);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const bar=(t,k)=>at(a+t,k,.008);
  m.quad(bar(-.014,.855),bar(.014,.855),bar(.012,.953),bar(-.012,.953),i%3?d.edge:d.bright,METAL);
 }
 const stars=large?12:8;
 for(let i=0;i<stars;i++){
  const a=TAU*i/stars,major=i%(large?3:2)===0;
  const p=at(a,.918,.021);
  const glyph=(x,y,z)=>P(.918*r*sin(a)+x,.918*r*cos(a)+y,r*.023+z);
  if(!large||i<5||i>7){
   star(m,glyph,r*(major?.188:.114),major?8:4,major?d.bright:d.edge);
   jewel(m,glyph,r*(major?.055:.036),major?d.gem:paper,d.edge);
  }
  if(large){
   m.rod(p,at(a,.821),.004,.004,gold,METAL,4,false);
   if(major)jewel(m,(x,y,z)=>P(.918*r*sin(a)+x,.918*r*cos(a)+y,-.008-z),.012,d.gem);
  }
 }
}
function witness(m,d){
 const ring=band(m,d,.008);
 const centre=[0,.127,-.221];
 armillary(m,plane(centre,[0,.112,1]),.251,d,true);
 for(const s of both){
  wire(m,[ring(1.89*s,.02),[s*.136,.182,-.136],[s*.19,.219,-.229]],.007,d.edge);
  for(let j=0;j<3;j++){
   const path=(u,v,h)=>shift(ring(s*(.23+j*.41),.008,.009),
    s*(.009+j*.031)*u+.022*v,.092*u+.024*cos(j*2.33)*u,-.069*u+.01*h);
   leaf(m,path,j===1?d.edge:d.field,d.bright,5);
  }
  const tether=ring(s*1.375,.003,.016);
  const end=shift(tether,.013*s,-.133,.002);
  wire(m,[tether,end],.0024,d.edge);
  star(m,plane(end,[s*.25,0,1]),.024,6,d.bright);
 }
 const pin=plane([0,.208,.124],[0,.12,1]);
 star(m,pin,.056,8,d.bright);jewel(m,pin,.02,d.gem,d.bright);
}
function heavens(m,d){
 const collar=(t,u)=>{
  const a=PI+(t-.5)*4.361;
  return [(.114+.105*u)*sin(a),.346+(.123-.078*cos(a))*u+.017*u*cos(7*a),(.129+.109*u)*cos(a)-.029];
 };
 for(let j=0;j<5;j++)strip(m,26,(t,v)=>collar(t,(j+.5+v*.5)/5),[d.trim,d.base,d.field,d.base,d.edge][j],j===4?METAL:BROCADE);
 for(const s of both){
  wire(m,[ [s*.128,.367,.077],[s*.077,.302,.142],[s*.033,.281,.152] ],.005,d.edge);
  for(let j=1;j<4;j++)wire(m,row(8,t=>[s*(.013+.103*t),.203-.033*j+.094*t*t,.126-.051*t*t]),.0037,d.edge);
 }
 roll(m,d,.138,.391,-.016,d.base);
 const disc=new Forge();
 disc.lathe(zero,[[-.012,.087],[0,.091],[.003,.079],[.004,.073]],i=>[d.trim,d.edge,'092344'][i],ENAMEL,24);
 m.stamp(disc,[0,.223,.148],0,1,PI*.5);
 const face=plane([0,.223,.157],[0,0,1]);
 armillary(m,face,.084,d);
 star(m,face,.049,8,d.bright);jewel(m,face,.017,d.gem,d.bright);
}
function orbit(m,s,d){
 spaulder(m,s,d,.086,STEEL,2);
 for(let j=-2;j<=2;j++){
  const a=j*.543;
  const ray=(t,v,h)=>{
   const radius=.066+.064*t+.008*h;
   return [s*(.021+radius*cos(a+.276*v)),.027+(.126-.034*Math.abs(j))*t,(radius+.007)*sin(a+.276*v)-.072*t];
  };
  leaf(m,ray,j%2?d.trim:d.field,d.bright,6);
 }
 const Q=plane([s*.11,.012,.039],[s,.561,.512]);
 star(m,Q,.067,8,d.bright);jewel(m,Q,.029,d.gem,d.edge);
}

export const nightOrders={
 dancer:{head:veil,torso:silk,shoulder:fan},
 stargazer:{head:witness,torso:heavens,shoulder:orbit}
};
