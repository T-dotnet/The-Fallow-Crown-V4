// The Keeper carries the old writ in his right hand and the master key
// in his left. The elbow, cuff and grasp are separate pivots, so the
// order is readable from the far end of the bridge.
import {Forge,PI,TAU,sin,cos,min,abs,smooth,shift,lerp,zero,rng,group,METAL,CLOTH,
 SKIN} from './forge.mjs';
import {ray,star,strut} from './road-craft.mjs';
import {both,bronze,saffron,leaf,wine,navy,lapis,row,wheel,jewel,sheaf} from './foreshore-granary-relief.mjs';
import {visage} from './foreshore-granary-visage.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL} from './materials.mjs';

const plum='381435',velvet='6e1221',garnet='9c1020',shadow='3b1021',
 skin='ad6039',burnish='ca8054',lining='41152c',leather='492421',steel='796354',iris='191c3b';
const pipe=(m,path,w,c=saffron,mat=METAL,n=5)=>m.tube(path,w,c,mat,n);
const bind=(m,parent,art,name,p=zero)=>{
 const out=m.bake(parent,art.paint,p);out.name=name;return out;
};
// An open book of hospital rolls, with rolled edges and three wax seals.
function charter(m){
 const P=(u,v)=>[u*.232-.061*v-.015*sin(v*4.),-.022-.519*v+.013*sin(4*u)*v,.066+.081*sin(v*3.1)+v*.102+.013*sin(6*u-3*v)];
 for(let i=0;i<14;i++)for(let j=0;j<12;j++){
  const a=i/7-1,b=a+1/7,v=j/12,w=v+1/12;
  m.quad(P(a,v),P(b,v),P(b,w),P(a,w),i%4?'f4cd91':'eac089',CLOTH);
 }
 for(const v of [0,1]){
  const a=P(-1,v),b=P(1,v);
  strut(m,a,b,v?.018:.032,'e6b778',CLOTH,11);
  for(const s of both){
   const q=s<0?a:b;
   m.rod(q,shift(q,.016*s),.029,.026,saffron,METAL,9);
  }
 }
 for(const s of both)pipe(m,row(13,t=>shift(P(.894*s,t),0,0,.005)),.0027,'966337',CLOTH,3);
 const r=rng(6138);
 for(let i=1;i<=9;i++){
  const v=i/10;
  pipe(m,row(12,t=>shift(P(t*1.692-.845,v),0,0,.006)),.0016,'9e633a',CLOTH,3);
  for(let j=0;j<10;j++){
   const h=-.798+j*.154;
   pipe(m,row(4,t=>shift(P(h+.101*t,v-.019-r(0,.026)),0,0,.006)),.0019,'693621',CLOTH,3);
  }
 }
 for(const s of [-1,0,1]){
  const q=P(s*.614,1),b=shift(q,0,-.076-.032*(1-abs(s)),.032);
  m.quad(shift(q,-.014,0,.022),shift(q,.014,0,.022),shift(b,.014),shift(b,-.014),wine,CLOTH);
  wheel(m,b,.044,.018,'bc261b',ENAMEL,12);
  m.ring(shift(b,0,0,.004),.027,.035,'f47b3a',METAL,12,'xy');
  star(m,shift(b,0,0,.006),.028,'ec5219',6);
 }
}
function key(m){
 const o=[0,-.059,.073];
 for(const d of both){
  const ring=row(18,t=>ray(shift(o,d*.068),.066,(t-.5)*TAU));
  pipe(m,ring,.018,steel,STEEL,7);
  pipe(m,ring.map(p=>shift(p,0,.004,.015)),.003,leaf,METAL,4);
 }
 pipe(m,row(18,t=>ray(shift(o,0,-.042),.044,t*TAU)),.013,bronze,METAL,6);
 m.lathe(o,[[-.427,.024],[-.387,.021],[-.359,.03],[-.348,.02],[-.153,.019],[-.143,.031],[-.125,.032],[-.113,.018],[-.079,.024]],
  j=>j%3===0?steel:j%3===1?bronze:saffron,METAL,9);
 m.box(shift(o,.047,-.374),[.086,.041,.039],steel,STEEL);
 m.box(shift(o,.087,-.337),[.033,.069,.043],steel,STEEL);
 m.box(shift(o,.043,-.348),[.022,.059,.036],saffron,METAL);
}
function hand(m,d){
 m.oval([0,.021,.001],[.082,.041,.074],skin,SKIN,11,6,.71);
 for(let i=0;i<4;i++){
  const x=d*(i-1.5)*.032;
  const end=-.051-(i===3?0:.027);
  const a=[x,.044,.012],b=[x+.009*d,.029,.069],c=[x+.005*d,-.013,.102],q=[x-.004*d,end,.091];
  pipe(m,[a,b,c,q,shift(q,0,-.007,-.014)],[.016,.018,.016,.013,.008],i%2?skin:'b66a40',SKIN,7);
  pipe(m,[shift(a,0,.013),shift(b,0,.015),shift(c,0,.005,.014)],[.003,.004,.001],burnish,SKIN,4);
  m.oval(shift(q,0,.01,.012),[.008,.011,.003],'cd8f62',SKIN,6,3,.54);
  if(i===2){
   const k=lerp(b,c,.43);
   strut(m,shift(k,0,.006,-.006),shift(k,0,-.005,.006),.021,leaf,METAL,9);
   m.oval(shift(k,0,.013,.012),[.011,.012,.007],'971326',ENAMEL,7,4,.41);
  }
 }
 pipe(m,[[-.051*d,.003,-.012],[-.087*d,-.001,.029],[-.084*d,-.028,.051],[-.062*d,-.041,.066]],[.028,.024,.021,.013],skin,SKIN,7);
}
function arm(art,torso,d){
 const upper=group(torso,[d*.263,.631,-.018]);
 const elbow=group(upper,[d*.131,-.381,.036]);
 const wrist=group(elbow,[-d*.124,d<0?.089:-.066,.409]);
 const a=new Forge(),b=new Forge(),h=new Forge(),prop=new Forge();
 a.lathe(zero,[[-.449,.081,.099,d*.122,.043],[-.376,.124,.125,d*.13,.029],[-.26,.15,.162,d*.113,.023],
  [-.171,.153,.161,d*.086],[-.075,.174,.159,d*.062],[.016,.141,.129,d*.01],[.063,.093,.083]],
  (j,i)=>j<1?shadow:i%3===0?'5a1d36':plum,BROCADE,14,0,.46);
 // A split cuff, lined with blue embroidery. The bell hangs below the wrist.
 const rim=(u,v)=>{
  const t=u*TAU,w=.104+.051*v+.011*sin(9*t+2*v);
  const p=lerp(zero,wrist.position.toArray(),v*.909);
  return shift(p,w*sin(t),w*cos(t)-.062*v*(1-cos(t)),.03*cos(t)+.024*d*sin(t));
 };
 const course=[0,.114,.327,.414,.454,.491,.906,.952,.98,1];
 for(let j=1;j<course.length;j++){
  b.join(row(32,t=>rim(t,course[j-1])),row(32,t=>rim(t,course[j])),
   i=>j===4||j===7?saffron:j===5||j===8?bronze:j===6?iris:i%3===0?lining:plum,j===4||j===7?METAL:BROCADE,false);
 }
 for(let i=0;i<10;i++){
  const P=(u,v)=>shift(rim((i+u)/10,v),.011*sin(i*TAU/10),.011*cos(i*TAU/10),.004);
  for(let j=0;j<3;j++)for(const side of both){
   const t=.537+.089*j;
   b.quad(P(.5,t),P(.5+.098*side,t+.083),P(.5+.417*side,t+.134),P(.5+.239*side,t+.041),leaf,METAL);
  }
 }
 const opening=row(32,t=>rim(t,1));
 const liningRim=opening.map(v=>shift(lerp(v,wrist.position.toArray(),.124),0,0,-.013));
 const recess=liningRim.map(v=>shift(lerp(v,wrist.position.toArray(),.418),0,0,-.056));
 b.join(opening,liningRim,saffron,METAL,false);
 b.join(liningRim,recess,i=>i%4?shadow:lining,CLOTH,false);
 b.fan(recess.slice(1),'201326',CLOTH);
 b.rod(lerp(zero,wrist.position.toArray(),.773),wrist.position.toArray(),.064,.049,skin,SKIN,10);
 hand(h,d);
 if(d<0)charter(prop);else key(prop);
 const burden=bind(prop,wrist,art,d<0?'The hospital rolls':'The master key');
 bind(a,upper,art,'Velvet sleeve');bind(b,elbow,art,'Brocaded cuff');bind(h,wrist,art,'Signet ring');
 return {upper,elbow,wrist,burden};
}
function robes(m){
 const cut=(a,v,extra=0)=>{
  const fold=.023*sin(14*a+.57*v)+.013*sin(7*a-2.36*v)+.017*sin(4*a+v);
  const w=.43-.214*v+fold*(1-.483*v)+extra;
  return [w*sin(a),.106+v*1.124+.023*cos(a*3+1)*(1-v),(.869*w-.022)*cos(a)-.028*(1-v)];
 };
 const levels=[0,.025,.054,.107,.126,.331,.56,.817,.941,1];
 for(let j=1;j<levels.length;j++){
  const ring=v=>row(84,t=>cut(t*TAU,v));
  m.join(ring(levels[j-1]),ring(levels[j]),i=>j===1||j===3||j===4?saffron:i%4===0?'53163b':plum,j===1||j===4?METAL:BROCADE,false);
 }
 // Gold thread winding the vertical panels of the dalmatic.
 for(let i=0;i<8;i++){
  const q=(x,y,h=.011)=>cut(i*TAU/8+x,y,h);
  for(const d of both){
   pipe(m,row(11,t=>q(d*.149,.069+.831*t)),.008,saffron);
   pipe(m,row(11,t=>q(d*.116,.073+.823*t)),.003,leaf);
  }
  for(let j=0;j<6;j++){
   const a=.119+.117*j;
   for(const d of both){
    m.quad(q(0,a),q(.086*d,a+.029),q(.099*d,a+.081),q(.024*d,a+.057),j%2?leaf:saffron,METAL);
    m.tri(q(.034*d,a+.059),q(.012*d,a+.088),q(.115*d,a+.102),saffron,METAL);
   }
  }
  for(let j=0;j<5;j++){
   const a=(j-2.5)*.156,P=(k,v)=>q(a+k,v,.018);
   m.quad(P(0,.077),P(.074,.042),P(.142,.077),P(.079,.111),i%2?saffron:navy,i%2?METAL:ENAMEL);
  }
 }
 for(const d of both){
  const p=[d*.194,0,d<0?.093:0];
  m.lathe(p,[[.008,.097,.171,0,.072],[.03,.102,.179,0,.071],[.075,.094,.155,0,.068],[.14,.083,.101,0,.019],[.37,.077,.081]],
   j=>j===0?'261322':j===1?'743b23':leather,LEATHER,12,d*.107,.33);
  pipe(m,row(12,t=>shift(p,.094*cos(t*PI),.063,.084+.151*sin(t*PI))),.007,bronze);
  jewel(m,shift(p,0,.081,.218),.051,.023,saffron);
 }
}
function doublet(m){
 m.lathe(zero,[[-.11,.201,.137],[.097,.232,.151],[.216,.256,.153],[.391,.279,.169],[.55,.314,.181],[.637,.306,.156],[.704,.219,.119],[.727,.122,.103]],
   (j,i)=>i%5===1?'641c2a':plum,BROCADE,26,0,.479);
 m.lathe(zero,[[.651,.092,.084],[.762,.088,.081],[.929,.079,.078,0,.012]],skin,SKIN,16,0,.72);
 const band=(a,t,d=0)=>[(.135+.017*sin(PI*t))*a,.156+.487*t,.171+.021*sin(t*2.347)-.018*a*a+d];
 for(let i=0;i<7;i++){
  const v=i/7,w=(i+1)/7;
  m.quad(band(-1,v),band(1,v),band(1,w),band(-1,w),iris,BROCADE);
 }
 for(const d of both)pipe(m,row(12,t=>band(d,t,.006)),.011,leaf);
 sheaf(m,[0,.246,.204],.291,3);
 for(let j=0;j<3;j++)pipe(m,row(24,t=>[t*.24-.12,.213+.016*j+.009*sin(t*PI*3.14+j*.519),.21]),.006,j===1?lapis:saffron);
 const radius=(a,y)=>[.139*sin(a),y-.025*cos(a)-.024,.119*cos(a)];
 for(let i=0;i<21;i++){
  const a=.076+i*.292,b=a+.292;
  m.quad(radius(a,.69),radius(b,.69),radius(b,.855),radius(a,.855),navy,BROCADE);
  for(const y of [.687,.844])strut(m,radius(a,y),radius(b,y),.006,leaf,METAL,4);
  const P=(u,v)=>shift(radius(a+.29*u,v),.004*sin(a),0,.005*cos(a));
  for(let j=0;j<3;j++)for(const d of both){
   const t=.715+j*.033;
   m.quad(P(.5,t),P(.5+d*.33,t+.01),P(.5+d*.407,t+.041),P(.5,t+.023),saffron,METAL);
  }
 }
 const belt=(a,k,w=0)=>[(.249+w)*sin(a),.011+.13*k+.028*sin(a),(.184+w)*cos(a)];
 m.join(row(32,t=>belt(TAU*t,0)),row(32,t=>belt(TAU*t,1)),leather,LEATHER,false);
 for(const x of [0,.931])pipe(m,row(36,t=>belt(TAU*t,x,.004)),.006,bronze);
 for(let j=-5;j<=5;j++)jewel(m,belt(j*.246,.5,.006),.011,.022,saffron);
 for(const d of both){
  strut(m,[d*.063,.024,.203],[d*.063,.139,.203],.009,leaf);
  strut(m,[-.063,.081+.057*d,.203],[.063,.081+.057*d,.203],.008,saffron);
 }
}
function mantle(m){
 // A continuous mantle runs from the collar, over both shoulders, into
 // a deep fluted train. Several red wefts trace each shoulder fold.
 const P=(a,v,extra=0)=>{
  const t=.786+v*.49+(.017*cos(13*a+5*v)),u=t+(TAU-2*t)*a;
  const d=.031*sin(14*u+1.43*v)+.016*sin(7*u+v*5.7);
  const w=.246+.196*(1-(1-min(v*3.84,1))**2)+.221*v*v+d+extra;
  return [w*sin(u)+.081*v*v, .716-1.664*v+.078*sin(PI*min(v*4.12,1))+.042*cos(5*u)*v+.043*sin(PI*v)*cos(u),
    w*cos(u)-.092*v-.17*v*v+.036*sin(PI*v)+.237*Math.pow(abs(2*a-1),9)*v];
 };
 const bands=[0,.009,.019,.027,.039,...row(58,t=>.047+.906*t),.961,.973,.983,.991,1];
 const heights=[0,.021,.039,.061,.092,.158,.218,.268,.333,.44,.574,.652,.748,.815,.894,.931,.951,.982,1];
 for(let i=0;i<bands.length-1;i++)for(let j=0;j<heights.length-1;j++){
  const a=bands[i],b=bands[i+1],v=heights[j],w=heights[j+1];
  const k=min(i,bands.length-2-i),rim=k===0||k===3||j===15||j===17;
  const c=rim?saffron:k<4?lining:i%4===0?'831122':i%3===1?'981f21':velvet;
  m.quad(P(a,v),P(b,v),P(b,w),P(a,w),c,rim?METAL:k<4?CLOTH:BROCADE);
 }
 for(const d of both){
  const q=(u,v)=>P(d>0?u:1-u,v,.014);
  for(let j=0;j<13;j++){
   const v=.04+.067*j;
   m.quad(q(.023,v),q(.014,v+.022),q(.026,v+.06),q(.034,v+.033),leaf,METAL);
  }
 }
}
function stole(m){
 for(const d of both){
  const P=(u,v)=>[d*(.023+.474*u),.644-.173*u*u+.064*sin(PI*u)-v*(.061+.19*u),
   .222+.022*sin(PI*u)-.122*u*u+.056*sin(PI*v*2.88)*u];
  for(let j=0;j<16;j++)for(let i=0;i<11;i++){
   const a=i/11,b=a+1/11,v=j/16,w=v+1/16;
   m.quad(P(a,v),P(b,v),P(b,w),P(a,w),j<9?velvet:j===10||j===15?saffron:j===13?wine:garnet,j===10||j===15?METAL:BROCADE);
  }
  for(let i=0;i<8;i++){
   const u=(i+.369)/8;
   const q=(x,y)=>shift(P(u+x,y),0,0,.012);
   m.quad(q(-.042,.801),q(0,.71),q(.055,.801),q(0,.912),leaf,METAL);
   const medallion=[q(-.028,.801),q(0,.752),q(.037,.801),q(0,.861)];
   m.fan(medallion.map(v=>shift(v,0,0,.002)),i%2?lapis:wine,ENAMEL,shift(q(0,.801),0,0,.009));
  }
  pipe(m,row(19,t=>P(t,.96)),.009,leaf);
 }
 const p=[0,.572,.248];
 wheel(m,p,.086,.041,bronze,METAL,26);
 m.ring(shift(p,0,0,.003),.069,.086,leaf,METAL,24,'xy');
 sheaf(m,shift(p,0,-.03,.009),.086);
}
function flutter(mesh){
 const v=mesh.geometry.attributes.position,rest=v.array.slice();
 return (t,force,down)=>{
  const a=v.array,k=t*2.337;
  for(let i=0;i<a.length;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2],s=smooth(.437,-.939,y);
   const ripple=sin(x*9.336+y*3.917+k),wind=sin(2.31*y+1.571*t)*.041+.026*ripple;
   a[i]=x+s*(wind+force*.06);
   a[i+1]=y+s*(.033*ripple+.049+down*.247+force*.103);
   a[i+2]=z-s*(.045*sin(k+y*3.22+x*3.)+.092*force)+down*s*.777;
  }
  v.needsUpdate=true;
 };
}
export function dask(art){
 const root=group(art.actors),body=group(root),torso=group(body,[0,1.077,0]),head=group(torso,[0,.856,.051]);
 root.name='Oran Dask · Keeper of Grain';
 const skirt=new Forge(),coat=new Forge(),cape=new Forge();
 robes(skirt);doublet(coat);stole(coat);mantle(cape);
 bind(skirt,body,art,'Aubergine dalmatic');bind(coat,torso,art,'The Keeper’s livery');
 const gust=flutter(bind(cape,torso,art,'Scarlet mantle'));
 const expression=visage(art,head);
 const right=arm(art,torso,-1),left=arm(art,torso,1);
 function tick(time,reduce=false,state={}){
  const p=state.progress||0,t=reduce?2.4:time;
  const boss=state.action==='boss'?p:0;
  const call=smooth(.01,.29,boss)-smooth(.359,.597,boss);
  const order=smooth(.31,.522,boss)-smooth(.711,1,boss);
  const strike=state.action==='attack'?sin(PI*p):0;
  const lost=state.action==='win'?smooth(.074,.894,p):state.result==='win'?1:0;
  const breath=.013*sin(t*2.281),shift=.021*sin(t*.967);
  torso.rotation.set(.013+breath-.099*call+.159*order-.138*strike+.569*lost,-.036+shift-.193*call+.21*order,.011+.023*call+.092*lost);
  torso.position.y=1.077+breath*.536-.068*lost;
  body.scale.y=1-.056*lost;
  head.rotation.set(.044+.019*cos(t*2.14)-.11*call+.057*order-.19*strike+.262*lost,-.291+.142*sin(t*.93)+.536*call-.177*order,-.037+.021*sin(t*.8)-.104*lost);
  right.upper.rotation.set(-.047+shift-.194*call-.126*lost,.019+.211*order,-.056-.144*order+.107*lost);
  right.elbow.rotation.x=breath+.061*order+.103*lost;
  right.wrist.rotation.set(-.034+breath-.171*lost,-.141+.031*sin(t*.33),.095+.023*sin(t*1.53)-.188*lost);
  right.burden.rotation.x=-.044+.061*sin(t*2.183)-.347*lost;
  left.upper.rotation.set(-.214-.581*call-.88*order+.067*lost,.087-.193*call+.136*order,.036+.307*call+.241*order);
  left.elbow.rotation.set(.022+breath-.806*call-.11*order+.087*lost,-.089+.319*call,-.047-.033*order);
  left.wrist.rotation.set(-.123+.859*call+.607*order-.384*lost,-.041-.21*call,-.009-.384*order);
  left.burden.position.z=.006+.009*order;
  left.burden.rotation.set(.14+.034*sin(t*1.812)-.369*order-.584*call,-.119,-.029+.093*sin(t*1.91)+.308*call);
  expression(t,boss,lost);
  gust(t,order+call*.57,lost);
 }
 tick(0);
 return {root,tick,ready:expression.ready};
}
