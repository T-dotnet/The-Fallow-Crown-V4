// The locksmith's work is modelled in the front plane. +Z comes out
// towards Mara. The length of the key runs along Z, its bow can turn on Z.
import {Forge,PI,TAU,sin,cos,shift,tint,zero,METAL,STEEL,ENAMEL,WOOD} from '../shrine/forge.mjs';

export const gold='d5933d',light='ffdb81',edge='fff1b3',bronze='854225',ink='11192d',blue='163856',pool='1d837c',ruby='b32616';
export const sides=[-1,1],row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const wire=(m,path,w,c=gold,n=5)=>m.tube(path,w,c,METAL,n);
const radial=(v,a,r,h)=>shift(v,r*cos(a),r*sin(a),h);
const circle=(p,r,h,n)=>Array.from({length:n},(_,i)=>radial(p,i*TAU/n,r,h));

// A rounded rolled rim with a warm fillet along its edge. No flat decals.
export function rim(m,p,ri,ro,d,n=32,c=gold){
 const w=Math.min(.26*(ro-ri),.36*d);
 let last=circle(p,ri,-d,n);
 for(const [r,z,col] of [[ri,-w,bronze],[ri+w,0,light],[ro-w,0,c],[ro,-w,edge],[ro,-d,bronze],[ri,-d,bronze]]){
  const next=circle(p,r,z,n);
  m.join(last,next,col,METAL);
  last=next;
 }
}
export function gem(m,p,r,c=pool,n=8){
 const layer=(k,h)=>circle(p,r*k,r*h,n);
 m.join(layer(1,-.09),layer(.97,.23),bronze,METAL);
 m.join(layer(.97,.23),layer(.78,.26),light,METAL);
 m.join(layer(.78,.26),layer(.53,.61),i=>tint(c,i%2?1.21:.8),ENAMEL);
 m.fan(layer(.53,.61),c,ENAMEL,shift(p,0,0,.71*r));
}

export function lily(m,p,c=gold,mat=METAL){
 // Embossed spearhead. Each face catches the lamp in turn.
 const foot=p(0,0,0),peak=p(0,.48,1),tip=p(0,1,0);
 for(const s of sides){
  const path=[foot,p(s*.83,.23,0),p(s,.43,0),p(s*.7,.7,0),tip];
  for(let j=0;j<4;j++)m.tri(path[j],path[j+1],peak,tint(c,(s>0?1:.76)+.035*j),mat);
 }
}

// A double-sided trefoil. Open holes, rolled edges and a faceted red
// cut stone are recognisable from the side as well as from overhead.
function bow(m){
 const center=[1.853,0,0];
 const eyes=[[2.071,0,.28],[1.788,.222,.235],[1.788,-.222,.235]];
 for(let j=0;j<eyes.length;j++){
  const [x,y,r]=eyes[j],base=[x,y,0];
  const width=.085,z=j?.044:.052;
  rim(m,shift(base,0,0,z),r-width,r,z*2,32);
  // Chase both faces with little cells of sea-glass and garnet.
  for(const s of sides){
   for(let i=0;i<18;i++){
    const a=i*TAU/18;
    const p=(b,l,d)=>radial(base,a+b*.055,r-width*.5+l*.023,(z+d)*s);
    const path=[p(-1,0,.001),p(0,1,.001),p(1,0,.001),p(0,-1,.001)];
    m.fan(path,i%3?bronze:pool,i%3?METAL:ENAMEL,p(0,0,.008));
   }
   if(s<0)m.ring(shift(base,0,0,-z),r-width,r,gold,METAL,32,'xy');
  }
 }
 for(const s of sides){
  const rivet=shift(center,0,0,.054*s);
  const petal=new Forge();
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   lily(petal,(x,y,z)=>radial(zero,a+x*.113,.064+y*(j%2?.091:.125),.006+z*.024),j%2?gold:light);
  }
  rim(petal,[0,0,.023],.072,.096,.034,20);
  gem(petal,[0,0,.029],.073,ruby);
  m.stamp(petal,rivet,s<0?PI:0);
  const stem=row(10,t=>[1.382+.49*t,.187*s*sin(t*PI*.86),0]);
  wire(m,stem,.027,gold,7);
  wire(m,stem.map(a=>shift(a,0,0,s*.026)),.008,light,4);
 }
 m.rod(shift(center,0,0,-.061),shift(center,0,0,.061),.128,.128,bronze,METAL,16);
 m.rod([1.391,0,0],center,.067,.032,gold,METAL,12);
 for(const s of sides)gem(m,[2.336,0,.052*s],.041,pool);
}

export function brassKey(m){
 // Tapered end and three actual wards. Their profile matches the mouth
 // cut in the lock. The shank is fluted above the last ward.
 const shaft=new Forge();
 shaft.lathe(zero,[[-.125,.013],[-.103,.053],[.532,.053],[.556,.069],[.634,.069],
  [.678,.055],[1.244,.055],[1.27,.074],[1.42,.074],[1.46,.043]],
  j=>[light,bronze,light,gold,light,gold,light,gold,bronze][j],METAL,16,0,.54);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  wire(shaft,row(9,t=>[.055*sin(a+1.94*t),.677+t*.567,.055*cos(a+1.94*t)]),.005,i%2?light:bronze,4);
 }
 for(const [h,r] of [[.527,.069],[.57,.078],[.622,.082],[1.273,.085],[1.337,.097],[1.403,.094]]){
  shaft.lathe([0,h,0],[[-.023,.72*r],[-.014,r],[.014,r],[.023,.72*r]],
   j=>[bronze,gold,light][j],METAL,14,0,.25,null,false);
 }
 m.stamp(shaft,zero,0,1,PI*.5);
 for(const [z,y,w,h] of [[.26,.079,.414,.096],[.081,.147,.076,.084],[.21,.163,.069,.118],[.365,.168,.105,.13],[.44,.138,.045,.072]]){
  m.box([0,y,z],[.077,h,w],gold,METAL);
  for(const s of sides)m.box([s*.04,y,z],[.006,h*.69,w*.72],light,METAL);
 }
 const head=new Forge();
 bow(head);
 m.stamp(head,zero,-PI*.5);
}

export function gear(m,r,teeth,lock=false){
 const d=r*.23;
 // Pinions have alternating angled flanks and a recessed lapis field.
 const p=(a,k,z)=>radial(zero,a,k*r,z);
 const list=[];
 // Tooth height follows pitch, not wheel diameter. Leave clearance
 // between the large wheel's tips and the root of the eight-tooth pinion.
 for(let j=0;j<teeth;j++)for(const [u,h] of [[-.45,-.017],[-.28,-.017],[-.18,.014],[.18,.014],[.28,-.017]]){
  list.push(radial(zero,(j+u)*TAU/teeth,r+h,0));
 }
 const back=list.map(q=>shift(q,0,0,-d));
 m.join(list,back,i=>i%5===2?light:bronze,METAL);
 m.fan(list,gold,METAL);
 rim(m,[0,0,.015],r*.747,Math.min(r*.867,r-.019),d*.5,teeth*2);
 m.fan(circle(zero,r*.748,.008,teeth*2),blue,ENAMEL);
 if(lock){
  for(let j=0;j<12;j++){
   const a=j*TAU/12;
   lily(m,(x,y,z)=>p(a+x*.133,.456+y*.26,.01+.017*z),j%2?gold:light);
  }
  rim(m,[0,0,.033],.101,.164,.041,28);
  m.rod([0,0,.009],[0,0,.027],.104,.104,ink,STEEL,20);
  m.box([0,.146,.04],[.095,.218,.025],ink,STEEL);
  for(const s of sides)m.box([.05*s,.166,.052],[.011,.186,.016],light,METAL);
  m.box([0,.256,.052],[.111,.014,.016],light,METAL);
 }else{
  for(let j=0;j<6;j++)m.rod(p(j*TAU/6,.24,.019),p(j*TAU/6,.8,.019),r*.084,r*.065,light,METAL,5);
  gem(m,[0,0,.026],r*.33,pool);
 }
}

export const axle=1.356;
export function lockCase(m){
 // The entire bridge across the gate stays still as the red panel
 // withdraws behind it. There is clearance under the lowest tooth.
 m.box([0,axle,.081],[2.83,.371,.372],ink,STEEL);
 for(const s of sides){
  m.box([0,axle+s*.18,.278],[2.92,.067,.081],gold,METAL);
  m.box([0,axle+s*.177,.319],[2.87,.021,.018],light,METAL);
  for(const j of [-1,1]){
   const x=s*(1.083+.103*j);
   m.box([x,axle,.281],[.037,.325,.034],bronze,METAL);
   for(let i=-1;i<=1;i++)gem(m,[x,axle+i*.109,.303],.031,i?light:ruby,6);
  }
 }
 for(const [x,r] of [[0,.416],[-.758,.248],[.758,.248]]){
  m.rod([x,axle,.16],[x,axle,.341],r,r,ink,STEEL,28);
  rim(m,[x,axle,.339],r-.037,r+.018,.117,28,bronze);
 }
}

export function gate(m){
 // The sliding part is lacquered wood reinforced with a brass lower shoe.
 m.box([0,.648,-.226],[2.046,1.294,.111],'49131b',WOOD);
 for(let j=-5;j<=5;j++){
  const x=j*.182;
  m.box([x,.65,-.139],[.176,1.286,.092],j%2?'991922':'b1211e',WOOD);
  m.box([x-.083,.65,-.089],[.009,1.28,.012],'de4124',WOOD);
  const crest=(u,v,d)=>[x+u*.052,.214+.643*v,-.087+.013*d];
  lily(m,crest,'77151c',WOOD);
  for(const y of [.167,.885])gem(m,[x,y,-.023],.026,gold,6);
 }
 for(const [h,w,c] of [[.042,.076,bronze],[.093,.039,light],[.164,.091,gold],[.888,.092,bronze],[.943,.024,light]]){
  m.box([0,h,-.067],[2.04,w,.085],c,METAL);
 }
 for(const s of sides){
  const x=.812*s;
  m.box([x,.65,-.05],[.081,1.29,.061],gold,METAL);
  for(let j=0;j<7;j++){
   const y=.246+.145*j;
   m.box([x,y,-.013],[.089,.044,.021],bronze,METAL);
   wire(m,[[x-.023,y,-.012],[x-.019,y+.094,-.012],[x,y+.122,-.011],[x+.019,y+.094,-.012],[x+.023,y,-.012]],.007,light,4);
  }
  for(let j=2;j<4;j++){
   const p=(u,v,d)=>[s*(.048+.159*j+.079*u),.315+.352*v-.041*j,-.084+.024*d];
   lily(m,p,gold);
  }
 }
 // Mara Venn's maker's mark, set low enough to disappear only after
 // the last syllable. The two legs of the M form the sides of the V.
 const badge=[[-.277,.528],[-.193,.676],[0,.733],[.193,.676],[.277,.528],[.178,.391],[0,.323],[-.178,.391]];
 const p=(x,y)=>[x,y,-.044];
 const plate=badge.map(([x,y])=>[x,y,-.063]);
 m.panel(plate,blue,ENAMEL,.036,bronze);
 wire(m,[...plate,plate[0]],.013,gold);
 wire(m,[p(-.156,.467),p(-.098,.626),p(0,.481),p(.098,.626),p(.156,.467)],.017,light,6);
 wire(m,[p(-.149,.576),p(0,.394),p(.149,.576)],.012,gold,6);
 for(const s of sides)gem(m,[s*.198,.533,-.058],.026,pool);
 gem(m,[0,.65,-.058],.027,ruby);
}
