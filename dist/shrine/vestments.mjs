// Mara's field kit. Straps, enamel and cloth follow the curved shells underneath.
import {PI,TAU,sin,cos,add,sub,mul,lerp,shift,spin,tint,blend,clamp,smooth,zero,METAL,CLOTH,WOOD,SKIN,gold,gilt,brass,ivory,ink} from './forge.mjs';
const leather='592918',earth='743623',indigo='192c42',agate='128891';
function cabochon(m,center,r,glass=agate) {
 const P=(x,y,z=0)=>shift(center,x*r,y*r,z*r);
 const ring=(radius,d)=>Array.from({length:16},(_,i)=>P(cos(i*PI/8)*radius,sin(i*PI/8)*radius,d));
 m.join(ring(1,0),ring(.92,.15),gold,METAL);
 m.join(ring(.92,.15),ring(.78,.15),gilt,METAL);
 m.fan(ring(.78,.15),indigo,METAL,P(0,0,.26));
 for(let i=0;i<8;i++){
  const t=i*PI/4,v=(t,h,z)=>P(sin(t)*h,cos(t)*h,z);
  m.tri(v(t-.29,.29,.27),v(t+.29,.29,.27),v(t,i%2?.54:.81,.17),gold,METAL);
 }
 m.oval(P(0,0,.28),[r*.29,r*.31,r*.21],glass,METAL,9,5,.31);
}
function strip(m,n,at,c,tag=CLOTH){
 for(let i=0;i<n;i++)m.quad(at(i/n,-1),at(i/n,1),at((i+1)/n,1),at((i+1)/n,-1),c,tag);
}
export function mantle(m){
 // Padded stand collar and three folds wrapped on the bias. Keep the chin clear.
 m.lathe(zero,[[.354,.129,.111],[.416,.111,.11],[.438,.066,.075]],'a41509',CLOTH,18);
 for(let i=0;i<3;i++){
  const h=.34+i*.028;
  const R=.155-i*.026;
  const P=(p,a)=>shift(p,.008*cos(a*3+i),.016*sin(a*2+.87*i)-.028*cos(a)-.016*sin(a+i*.76),.008*sin(3*a+i));
  m.lathe(zero,[[h,R*.93,.104-i*.007],[h+.013,R+.007,.134-i*.015],[h+.034,R,.133-i*.014],[h+.056,R-.028,.098-i*.008]],j=>[['8c140d','b61d0d','952010'],['a8190f','d9210c','b31c09'],['be2616','eb3016','de2811']][i][j],CLOTH,24,0,.68,P);
 }
 // The travelling mantle hangs over the shield shoulder and across the sternum.
 const shawl=(u,v)=>{
  const t=-2.2+3.01*u+.07*v,s=Math.sin(PI*u);
  const x=.182+.06*(1-u)*v+.025*v,z=.117+.045*v-.054*smooth(.87,1,u);
  return [x*sin(t),.393-.031*s-.028*cos(t*3)-v*(.038+.091*s*s)-.033*smooth(.85,1,u)+.018*v*cos(7*t),z*cos(t)+.018+.008*sin(t*4+v*3)];
 };
 for(let i=0;i<7;i++){
  strip(m,34,(u,k)=>shawl(u,(i+.5+k*.5)/7),[ivory,'d9b677','f2d89e','dfc288','eac888','ddae66',brass][i],i===6?METAL:CLOTH);
 }
 for(let i=0;i<9;i++){
  const x=i*.071+.32;
  const p=(u,v)=>shift(shawl(x+u,v),0,0,.002);
  m.quad(p(-.024,.68),p(0,.52),p(.024,.68),p(0,.82),gold,METAL);
 }
 const sash=(u,k)=>{
  const t=.94-1.85*u+.126*k,h=.35-.302*u+.012*k;
  const x=.158+.041*Math.sin(PI*(1-u)*.74),z=.126+.052*Math.sin(PI*(1-u)*.82);
  return [x*sin(t),h,z*cos(t)];
 };
 strip(m,18,sash,earth);
 for(const d of [-1,1])strip(m,18,(u,k)=>shift(sash(u,d*.85+k*.069),0,0,.0013),gold,METAL);
 for(let i=0;i<4;i++)cabochon(m,shift(sash(.18+i*.207,0),0,0,.002),.0085,brass);
 cabochon(m,[.117,.321,.14],.042);
 cabochon(m,[-.138,.32,.151],.029,'ba3415');
 // Hip satchel, snap and belt keepers.
 for(const s of [-1,1])m.box([s*.081,.046,.106],[.019,.085,.014],brass,METAL,.57*s);
 m.lathe([.159,.006,.02],[[-.082,.04,.056],[-.066,.061,.079],[.01,.058,.071],[.041,.033,.062]],earth,CLOTH,10);
 m.lathe([.159,.008,.024],[[-.039,.06,.073],[-.028,.065,.079],[.017,.06,.076],[.049,.021,.051]],i=>i===0?brass:leather,CLOTH,10);
 m.oval([.169,-.009,.101],[.012,.013,.009],gold,METAL);
}
export function pauldron(m,s){
 const shield=s<0,q=shield?1.06:.93;
 // Overlapping rolled lames and a shallow upper cop, cut back toward the armpit.
 for(let j=0;j<3;j++){
  const y=-.102+j*.048,r=.095-.006*j;
  const levels=[[-.032,r,r+.012],[-.026,r+.003,r+.014],[-.018,r,r+.012],[.018,r-.003,r+.008],[.041,r-.019,r-.009]];
  m.lathe([s*.022,y,0],levels,i=>[brass,gold,j===0?'233449':indigo,'364760'][i],METAL,16,0,.48,(v,a)=>[v[0]*q,v[1]-.016*s*sin(a)+.045*Math.max(0,-s*sin(a)),v[2]*q]);
  for(let i=-1;i<=1;i++){
   const t=i*.81+s*PI/2;
   m.oval([s*.022+q*r*sin(t),y-.021-s*.016*sin(t),q*(r+.013)*cos(t)],[.005,.005,.005],gilt,METAL,5,3);
  }
 }
 m.lathe([s*.021,.014,0],[[-.023,.098,.105],[-.018,.1,.107],[-.01,.096,.104],[.024,.088,.096],[.059,.063,.071],[.069,.029,.031]],i=>[brass,gold,'293b52','314558',brass][i],METAL,18,0,.65,(v,a)=>[q*v[0],v[1]-.028*s*sin(a),q*v[2]]);
 for(let i=-3;i<=3;i++){
  const t=i*.37+PI*.5*s;
  const p=(d,u,r)=>[s*.021+q*r*sin(t+d),.014-.028*s*sin(t+d)+u,q*(r+.009)*cos(t+d)];
  m.quad(p(-.11,.02,.093),p(0,.053,.073),p(.11,.02,.093),p(0,0,.097),i%2?brass:gold,METAL);
 }
}
export function glove(m,s){
 m.oval([0,0,0],[.048,.06,.042],leather,CLOTH,10,5);
 for(let i=0;i<4;i++){
  const y=.035-.022*i;
  const path=[[s*.015,y,-.036],[s*.038,y,-.01],[s*.034,y,.023],[s*.012,y,.033],[-s*.016,y,.028]];
  m.tube(path,[.015,.014,.013,.011,.01],i%2?'77432c':'683320',CLOTH,7);
  m.tube(path.slice(0,3),[.017,.016,.014],i===0?brass:'657280',METAL,6);
 }
 m.tube([[-s*.031,.035,-.028],[-s*.04,.036,.009],[-s*.016,.02,.033],[-s*.002,.002,.032]],[.018,.018,.016,.011],earth,CLOTH,7);
}
export function scarf(m,index){
 const P=(t,k)=>{
  const v=t*(1-(.03+.072*(1-Math.abs(k)))*t*t);
  const c=Math.sin(v*6.7+.9*index);
  const h=(.034+.016*c+.017*v)*(1-.32*smooth(.78,1,t));
  return [-.057-.204*v-.162*v*sin(5.2*v+index)+h*k*sin(v*8+index),.411+.054*c-.096*v+.074*v*sin(v*6.8+1.6)-index*(.044+.119*v)+k*h*cos(v*5.2+index*.93),-.063-v*(index?.82:1.04)+.02*c*k];
 };
 for(let i=0;i<6;i++)strip(m,26,(u,v)=>P(u,(i+.5+v*.5)/3-1),['922013','b01e0f','d02511','e92d12','c6230b','ff421b'][i],CLOTH);
 strip(m,26,(u,v)=>shift(P(u,-.869+.04*v),0,-.0009),gold,METAL);
}
export function surcoat(m){
 const P=(t,k)=>{
  const u=t*2-1;
  return [.14*u+k*(.186*u-.079)+.034*sin(4*t+k*2)*k,.391-.783*k+.059*k*Math.cos(t*PI*3.4)+.036*k*u,-.091-.317*k*k-.125*k+.041*u*u+.035*sin(t*29+k*1.7)*(k+.31)];
 };
 for(let i=0;i<36;i++)for(let j=0;j<26;j++){
  const u=i/36,k=j/26;
  const mat=i===0||i===35||j===25||j===23;
  const c=mat?(j===25?gold:'be8c47'):j===24?'86341b':i%9<=2?'d4b989':ivory;
  m.quad(P(u,k),P(u+1/36,k),P(u+1/36,k+1/26),P(u,k+1/26),c,mat?METAL:CLOTH);
 }
 for(let i=1;i<12;i++){
  const p=(x,y)=>shift(P((i+x)/12,(22+y)/26),0,0,-.004);
  m.quad(p(-.35,0),p(0,-1),p(.35,0),p(0,1),brass,METAL);
 }
 // Embroidered three-bud branch, visible from rear tactical angles.
 const reed=(x,y)=>shift(P(.5+.22*x,.58-y*.4),0,0,-.005);
 m.tube(Array.from({length:12},(_,i)=>reed(0,i/11)),.006,brass,METAL,4);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const y=.21*i;
  m.quad(reed(0,y),reed(s*.17,y+.138),reed(s*(.75-i*.08),y+.24),reed(s*.44,y+.08),'bd7533',METAL);
 }
 m.quad(reed(0,.68),reed(.21,.89),reed(0,1.14),reed(-.21,.89),gold,METAL);
}
