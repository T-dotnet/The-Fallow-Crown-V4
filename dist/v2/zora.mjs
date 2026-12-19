// The guiding swallow on Zora's map flags is repeated in the flare of her
// shoulder guards and the split tail that binds the spike to the ice hook.
import {PI,TAU,cos,sin,shift,lerp,METAL,STEEL,BROCADE,LEATHER,FUR,ENAMEL} from '../shrine/forge.mjs';
import {mobileDisplay} from '../shrine/resolution.mjs';
import {direct,engrave,sides,line} from './glassfen/foes-craft.mjs';
import {frame,leaf,rays,stone,gold,silver,garnet,crystal} from '../v3/glassfen/regalia-craft.mjs';

const dressed=new WeakSet();
const wing=['0b1c31','103248','1e606f','88b9be'];
const sea=['0e3848','09656b','3db4ac','baf6e1'];
const snow=['283944','798184','cebda7','f5e2bc'];

// Above the socket, a second bevel turns the hook inward to grip the ice.
// It follows the existing iron spine. Keep the business end of the pike
// and the long sliding area of the shaft clear for close-range thrusts.
function bill(m,small){
 const spine=[
  [[-.003,1.195],[-.016,1.139]],
  [[-.077,1.16],[-.06,1.111]],
  [[-.124,1.121],[-.092,1.083]],
  [[-.144,1.064],[-.102,1.043]],
  [[-.129,1.006],[-.097,1.012]],
  [[-.081,.968],[-.079,.975]]
 ];
 const n=spine.length-1;
 for(const s of sides){
  const rows=spine.map(([[x,y],[x2,y2]],i)=>{
   const p=[x,y,0],q=[x2,y2,0];
   const at=(t,h)=>shift(lerp(p,q,t),0,0,s*h*(1-.78*(i/n)**3));
   return [p,at(.128,.009),at(.349,.024),at(.596,.021),q];
  });
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   const a=rows[j],b=rows[j+1];
   const c=[silver[3],silver[1],wing[2],silver[2]][k];
   m.quad(a[k],a[k+1],b[k+1],b[k],c,k===2?ENAMEL:STEEL);
  }
  m.tube(rows.map(r=>r[2]),[.004,.004,.004,.003,.002,.0006],gold[2],METAL,small?3:5);
  const P=(x,y,z=0)=>[x,y,z*s];
  const foot=P(.004,1.054,.024),point=P(.001,1.283,.006);
  const ridge=P(.016,1.132,.033);
  for(const d of sides){
   const edge=P(.005+.033*d,1.129,.018);
   m.tri(foot,edge,ridge,sea[d<0?0:1],ENAMEL);
   m.tri(ridge,edge,point,sea[d<0?1:2],ENAMEL);
   m.tube([foot,edge,point],[.0029,.0032,.001],gold[2],METAL,small?3:5);
  }
  m.tube([foot,ridge,point],[.003,.004,.001],silver[3],STEEL,small?3:5);
  // Cross-grained brass eyelids hold a garnet on each cheek.
  const eye=frame(P(.008,1.128,.034),[0,.056,s]);
  rays(m,eye,.031,8);
  stone(m,small,eye,.018,garnet);
 }
}

// An open, recurved wing on the back of the hook shields the thumb when
// she shortens the haft. The small red ties below it mark the safe path.
function vane(m,small){
 for(let j=0;j<3;j++){
  const at=(t,v,h)=>[
   .001+t*(.114-j*.031)+.019*sin(PI*t)-.015*v,
   1.015+t*(.141-.041*j)-.04*sin(PI*t)+.023*v,
   -.003+.014*h-.006*j
  ];
  leaf(m,small,at,[silver,sea,gold][j],j===0?silver:gold,7,true);
 }
 for(const s of sides){
  const crest=frame([.019,1.007,s*.034],[.31,0,s]);
  rays(m,crest,.048,10);
  stone(m,small,crest,.024,crystal,gold,1.19);
  // Fine wire is kept off the grip, entirely above the last wrap.
  if(!small){
   for(let j=0;j<4;j++){
    const angle=j*PI/4;
    const p=(t,h)=>[s*.025*sin(angle+t),.898+.067*h,s*.025*cos(angle+t)];
    m.quad(p(0,0),p(.25,.5),p(0,1),p(-.25,.5),gold[2],METAL);
   }
  }
  const q=(t,v,h=0)=>{
   const bow=sin(PI*t);
   return [
    s*(.017+.069*t+.043*bow+v*(.012+.008*t)),
    .933-(s<0?.208:.286)*t+.013*bow-.011*v,
    -.018-.088*t-.016*sin(t*TAU+.37)+h+.006*v
   ];
  };
  const stripe=(v,h)=>line(small?6:11,t=>q(t,v,h));
  const mid=stripe(.02,.0055);
  m.join(stripe(-1,0),mid,'ae1d14',BROCADE,false);
  m.join(mid,stripe(1,0),'ee4424',BROCADE,false);
  m.join(stripe(-.94,-.0006),stripe(-.741,.002),gold[2],METAL,false);
  if(!small){
   for(let j=0;j<5;j++){
    const u=.288+.121*j;
    m.quad(q(u,.04,.006),q(u+.043,.473,.006),q(u+.088,.021,.007),q(u+.043,-.47,.006),gold[2],METAL);
   }
  }
  for(const d of sides)m.tri(q(1,d),q(1,0,.0055),q(1.166,d),d>0?'b82616':'ec3b18',BROCADE);
 }
}

// Two ranks of feathers sweep back from a common leading edge. The longest
// quills are on the free arm. Keep the working shoulder low beside the hook.
function swallow(m,s,small){
 const span=s<0?1:.846;
 const root=[s*.089,.017,.062];
 const Q=(u,v,z=0)=>[
  s*(.033+.063*u+.018*sin(PI*u)+.009*z),
  .041-.094*u+.012*z,
  .111*v*(.74+.26*sin(PI*u))
 ];
 const rows=[0,.264,.496,.884,1].map((u,i)=>line(small?7:12,t=>{
  const v=2*t-1,p=Q(u,v,1-v*v);
  return shift(p,-s*.058*v*v,.006*cos(6*v+i*.372)-.021*v*v);
 }));
 for(let j=1;j<rows.length;j++){
  const trim=j===4;
  m.join(rows[j-1],rows[j],i=>trim?gold[1+i%2]:wing[1+i%2],trim?METAL:ENAMEL,false);
 }
 for(let i=0;i<5;i++){
  const reach=1-.067*i;
  const shape=(u,v,h)=>{
   const wind=sin(PI*u);
   return [
    s*(.083+.061*wind+(.099-i*.011)*span*u-.004*i+.012*h+.012*v),
    .014-.011*i+(.082-.038*i)*span*u+.015*wind+.029*v,
    .062-(.261+.017*(s<0))*span*reach*u+.009*v-.004*h
   ];
  };
  leaf(m,small,shape,[gold,wing,sea,wing,sea][i],gold,8,true);
 }
 // Short pale coverts sweep across the front over the darker flights.
 for(let i=0;i<4;i++){
  const arc=(u,v,h)=>[
   s*(.047+.076*sin(1.93*u)+.008*h-.016*v),
   .035-(.084+.026*i)*u+.013*sin(PI*u)+.015*v,
   .083-.025*i+(.033-.031*i)*u+.018*v
  ];
  leaf(m,small,arc,[sea,wing,sea,wing][i],i===0?gold:silver,6);
 }
 const boss=frame(root,[s*.746,.587,.713]);
 rays(m,boss,.051,10);
 stone(m,small,boss,.03,garnet,gold,1.1);
}

function iceCuff(m,s,small){
 // A flat guard wraps only the outside of the arm. The two prongs of
 // the swallow tail part well before the wrist bends around the pole.
 for(let i=-1;i<=1;i++){
  const vane=(u,v,h)=>{
   const a=.486*i+.358*v+.862-.336*u;
   const r=.054-.011*u+.012*sin(PI*u)+.007*h;
   return [s*r*sin(a),-.013-(.126-.015*Math.abs(i))*u-.009*i,(r+.005)*cos(a)];
  };
  leaf(m,small,vane,i?wing:sea,i?silver:gold,6);
 }
 const collar=(u,h,d=0)=>{
  const a=-.617+2.994*u;
  return [s*(.058+d)*sin(a),h,(.063+d)*cos(a)];
 };
 const strip=(h,d)=>line(small?7:11,t=>collar(t,h,d));
 m.join(strip(-.033,.002),strip(-.023,.006),gold[2],METAL,false);
 m.join(strip(-.023,.006),strip(-.008,0),wing[1],LEATHER,false);
 if(!small)for(let j=1;j<=5;j++)m.rod(collar(j/6,-.017,.001),collar(j/6,-.017,.008),.004,.003,gold[2],METAL,5);
}

function gaiter(m,s,small){
 // Tied under the knee. Leave the ankle and leather sole entirely free.
 const wrap=(a,y,h=0)=>{
  const r=.064+y*.065+h;
  return [s*r*sin(a),y,(r+.018)*cos(a)];
 };
 const n=small?8:14;
 const row=(y,r)=>line(n,t=>wrap(t*TAU,y,r));
 m.join(row(-.074,.002),row(-.096,.006),snow[2],FUR,false);
 m.join(row(-.096,.006),row(-.122,0),snow[0],LEATHER,false);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const p=(t,y,h)=>wrap(a+t*TAU/n,y,h);
  const top=p(.5,-.078,.006),tip=p(.64,-.14+.019*cos(7*a),.003);
  const ridge=p(.54,-.104,.017);
  for(const d of sides){
   const side=p(.5+d*.62,-.092,.008);
   m.tri(top,ridge,side,snow[d<0?2:3],FUR);
   m.tri(side,ridge,tip,snow[d<0?1:2],FUR);
  }
 }
 for(const d of sides){
  const seam=t=>wrap(d*(t-.5)*4+.417,-.124-.113*t,.004+(d===1?.002:0));
  m.tube(line(small?6:12,seam),.0055,d>0?'974f26':'c07636',LEATHER,small?4:5);
 }
 const q=frame(wrap(.461,-.18,.009),[s*.47,-.043,.931]);
 stone(m,small,q,.014,crystal);
}

// Thick stitched hide over the wooden pattens. The heel stays low for a
// long step and the sole retains its original size and ground clearance.
function winterBoot(m,small){
 const n=small?12:18;
 const point=(a,j,h=0)=>{
  const [y,w,d,l]=[
   [-.054,.057,.152,.076],[-.046,.06,.163,.078],[-.036,.06,.164,.078],
   [-.015,.059,.154,.077],[.003,.057,.132,.074],[.024,.052,.079,.07]
  ][j];
  const c=cos(a);
  return [(w+h)*sin(a)*(1+.324*Math.max(0,c)),y+h,(d-l+c*(l+d+2*h))*.5];
 };
 const rows=['b27739','583026','713324','82472b','46201c'];
 for(let j=0;j<rows.length;j++){
  const hoop=k=>Array.from({length:n},(_,i)=>point(TAU*i/n,k));
  m.join(hoop(j),hoop(j+1),rows[j],LEATHER);
 }
 const contour=(u,h=0)=>{
  const a=u*1.45;
  return lerp(point(a,4,h),point(a,2,h),u*u);
 };
 m.tube(line(small?8:14,t=>contour(2*t-1,.0023)),.0038,snow[2],LEATHER,small?3:4);
 if(!small)for(let j=0;j<13;j++){
  const a=(j-6)*.138;
  m.rod(contour(a,.0051),contour(a+.064,.0051),.0019,.0019,snow[3],FUR,4,false);
 }
 for(const s of sides){
  const path=line(small?6:10,t=>{
   const a=s*(t*2.392-.938);
   return lerp(point(a,4,.003),point(a,5,.003),.963-.761*t);
  });
  m.tube(path,.0049,wing[1],LEATHER,4);
 }
}

export function dressZora(ally,art){
 if(ally?.id!=='scout'||dressed.has(ally))return ally;
 const canvas=art?.gl?.domElement;
 const small=mobileDisplay()||Math.min(canvas?.clientWidth||globalThis.innerWidth||Infinity,
  canvas?.clientHeight||globalThis.innerHeight||Infinity)<=560;
 engrave(ally.sword,m=>{bill(m,small);vane(m,small)});
 for(const {sign,shoulder,elbow} of ally.arms){
  engrave(direct(shoulder),m=>swallow(m,sign,small));
  engrave(direct(elbow),m=>iceCuff(m,sign,small));
 }
 for(const {sign,shin,foot} of ally.legs){
  engrave(direct(shin),m=>gaiter(m,sign,small));
  engrave(direct(foot),m=>winterBoot(m,small));
 }
 dressed.add(ally);
 return ally;
}
