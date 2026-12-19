// Workshop patterns shared by the field trades and the two night orders.
// All measurements are local to the original socket. The likeness and hair
// have a smaller scale than the collar and are dressed independently.
import {PI,TAU,sin,cos,zero,shift,blend,tint,unit,cross,add,mul,up,
 METAL,BROCADE,ENAMEL,STEEL,LEATHER,FUR,gold,gilt,brass} from './forge.mjs';
import {courses} from './gilding.mjs';

export const both=[-1,1],paper='fff0cc',red='ba241e',hide='663620';
export const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const wire=(m,path,r=.003,c=gold,tag=METAL,n=4)=>m.tube(path,r,c,tag,n);
export const loop=(m,path,r,c,tag,n)=>wire(m,[...path,path[0]],r,c,tag,n);
export const strip=(m,n,p,c,tag=BROCADE)=>m.join(row(n,t=>p(t,-1)),row(n,t=>p(t,1)),c,tag,false);
const dye=(base,shade,trim,field,gem,edge=gold,bright=gilt)=>({base,shade,trim,field,gem,edge,bright});
export const guildDyes={
 ranger:dye('265437','102b27','60331e','55974b','ffb82c','ba7b35','fee499'),
 censer:dye('b22215','641321','441526','ed4b13','ffe052','e49824','fff2ad'),
 scribe:dye('6492a7','273c5c','143658','e8ce9a','64f2ff','9fcddd','f1ffff'),
 mender:dye('ebdcb9','b58457','275f62','fff3d9','9bead3','b77839','ffe39c'),
 lancer:dye('a9662b','523223','6e1921','ecaa33','f63618','f8bd46','fff7a6'),
 corsair:dye('163862','102140','12635e','1f9986','87ffd1','dca042','ffdd8b'),
 mason:dye('566270','213042','503127','97502d','ff9e26','bb7634','ffc953'),
 dancer:dye('542057','231331','a5215b','ab427b','f282bb','de9240','ffe692'),
 stargazer:dye('142358','0d112f','39245d','2f5398','94edff','e9ae47','fff0a2')
};

// A local setting for beads, trailing coins and the hinged shoulder badges.
export function plane(p,n){
 const outward=unit(n),right=unit(cross(up,outward)),above=cross(outward,right);
 return (x=0,y=0,z=0)=>add(p,add(mul(right,x),add(mul(above,y),mul(outward,z))));
}
export function jewel(m,P,r,c,metal=gold,stretch=1,n=8){
 const circle=(f,h)=>Array.from({length:n},(_,i)=>P(r*f*sin(i*TAU/n),stretch*r*f*cos(i*TAU/n),r*h));
 const rim=circle(1,.026),glass=circle(.72,.214);
 m.join(circle(.98,-.33),rim,brass,METAL);
 m.join(rim,glass,i=>i>n/2?metal:tint(metal,1.19),METAL);
 const top=P(-.105*r,.073*r*stretch,.565*r);
 for(let i=0;i<n;i++)m.tri(glass[i],glass[(i+1)%n],top,i===n-1?paper:tint(c,i<n/2?.73:1.09),ENAMEL);
}
export const stud=(m,p,r,c,metal,stretch,n)=>jewel(m,plane(p,[0,0,1]),r,c,metal,stretch,n);

export function star(m,P,r,count=8,c=gilt,tag=METAL){
 for(let i=0;i<count;i++){
  const ray=(a,f,h=0)=>P(r*f*sin(TAU*(i+a)/count),r*f*cos(TAU*(i+a)/count),h*r);
  const tip=ray(0,i%2?.648:1),fold=ray(0,.327,.178),root=ray(0,.043);
  for(const k of both){
   const edge=ray(.499*k,.286);
   m.tri(edge,tip,fold,k<0?c:tint(c,.72),tag);
   m.tri(fold,root,edge,k<0?c:tint(c,.6),tag);
  }
 }
}

// The split return runs down the back as well. A hooked edge can turn
// through the light without exposing an open sheet from the reverse angle.
export function leaf(m,P,c,edge=gold,n=5,tag=ENAMEL){
 const rows=row(n,t=>{
  const w=.027+.973*sin(PI*t)**.712;
  return [P(t,-w,0),P(t,-w*.73,w*.46),P(t,0,w),P(t,w*.75,w*.46),P(t,w,0),P(t,0,-.47*w)];
 });
 for(let i=1;i<rows.length;i++)for(let j=0;j<6;j++){
  const a=rows[i-1],b=rows[i],k=(j+1)%6,lip=j===0||j===3;
  const face=lip?edge:c;
  m.quad(a[j],a[k],b[k],b[j],tint(face,[1.04,.74,1.134,.79,.64,.87][j]),lip?METAL:tag);
 }
}

export function band(m,d,high=0,angle=0){
 const Q=(a,h,r=0)=>[(.116+r)*sin(a),.179+high+.017*(1-cos(a))+angle*sin(a)+h,(.129+r)*cos(a)-.014];
 const ring=h=>row(28,t=>Q(TAU*t,h));
 m.join(ring(-.018),ring(.018),d.trim,BROCADE,false);
 for(const h of [-.017,.017])wire(m,ring(h),.004,d.bright);
 for(let i=-4;i<=4;i++){
  const a=i*.337,p=(k,h,r)=>Q(a+k,h,r);
  m.quad(p(0,-.012,.003),p(-.103,0,.003),p(0,.012,.003),p(.103,0,.003),i%2?d.edge:d.bright,METAL);
 }
 return Q;
}
export function roll(m,d,r,h,tilt,c=d.trim){
 const skin=[[h-.033,r*.94,r*.76],[h-.021,r,r*.84],[h+.013,r*.98,r*.839],[h+.03,r*.83,r*.7]];
 courses(m,zero,skin,[d.edge,c,blend(c,d.bright,.21)],[METAL,BROCADE,BROCADE],22,0,.6,
  (q,a)=>shift(q,0,tilt*sin(a)-.046*cos(a)+.01*sin(3*a+.5)));
}

export function strap(m,s,c=hide,tag=LEATHER,width=.022){
 const at=(t,u=0,h=0)=>{
  const radius=.168-.046*t+.026*sin(PI*t);
  const a=s*(.991-2.03*t)+width*u/.156;
  return [radius*sin(a),.36-.287*t-s*width*.71*u,(.134+.024*sin(PI*t)-.018*t)*cos(a)+h];
 };
 strip(m,17,at,c,tag);
 for(const k of both)wire(m,row(17,t=>at(t,k,.002)),.0025,gold);
 return at;
}

// A short pile of shearling. Each lock has an irregular edge and a pale
// plane on its lit side. Every point belongs to the same rigid garment.
export function fur(m,P,n,base='bcc5c6'){
 const upper=row(n,t=>P(t,0)),lower=row(n,t=>P(t,1));
 m.join(upper,lower,base,FUR,false);
 for(let i=0;i<n;i++){
  const q=(t,y,d)=>P((i+t)/n,y,d);
  const tip=q(.46+.23*sin(i*3),1.09+.23*cos(i*2),.58);
  const ridge=q(.473,.483,1.13),top=q(.49,-.14,.26);
  for(const k of both){
   const side=q(.5+k*.637,.388,.41);
   m.tri(top,side,ridge,tint(base,k>0?1.11:.863),FUR);
   m.tri(side,tip,ridge,tint(base,k>0?.988:.76),FUR);
  }
  m.tri(q(.2,.54,.918),q(.49,.44,1.17),q(.712,1.21+.143*sin(i),1.02),tint(base,1.14),FUR);
 }
}
export function pelt(m,base){
 fur(m,(t,u,h=0)=>{
  const a=t*TAU,w=.126+.052*u+.019*h;
  return [w*sin(a),.432-.08*u+.011*sin(4*a)-.046*cos(a),(.857*w)*cos(a)];
 },40,base);
}
export function spaulder(m,s,d,r=.088,tag=STEEL,layers=1){
 const x=s*.016;
 for(let i=layers-1;i>=0;i--){
  const y=-i*.043,q=r+i*.009;
  courses(m,[x,y,0],[[-.055,q,q+.011],[-.043,q+.005,q+.016],[-.038,q+.003,q+.015],
   [.012,q,q+.009],[.046,q*.766,q*.846],[.067,q*.35,q*.473]],
   [d.edge,d.bright,i?d.shade:d.base,i?d.field:d.base,d.trim],[METAL,METAL,tag,tag,tag],
   14,0,.462,(v,a)=>shift(v,0,-s*.026*sin(a)));
 }
}
export function coin(m,P,r,d){
 const n=8,circle=h=>Array.from({length:n},(_,i)=>P(r*sin(i*TAU/n),r*cos(i*TAU/n),h*r));
 const front=circle(.13),back=circle(-.13);
 m.join(back,front,d.edge,METAL);
 m.fan(back,d.edge,METAL,P(0,0,-.165*r));
 for(let i=0;i<n;i++)m.tri(front[i],front[(i+1)%n],P(0,0,.204*r),i>4?d.bright:d.edge,METAL);
 m.quad(P(0,-r*.64,r*.243),P(r*.39,0,r*.243),P(0,r*.64,r*.243),P(-r*.39,0,r*.243),d.trim,ENAMEL);
}
