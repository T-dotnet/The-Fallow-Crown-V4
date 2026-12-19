// The hoist and the quarry both bind a living eye inside a machine.
// One hangs in an open cage, the other crouches on three articulated claws.
import {PI,TAU,sin,cos,arc,zero,shift,lerp,tint,ENAMEL,METAL,STEEL,GLOW,
 brass,gilt,gold} from '../shrine/forge.mjs';
import {figure,sides,night,spark,cream,bronze,wire,line,crystal,enamel,stud,eye,vane} from './foes-work.mjs';

const purple=['451563','9447c8','ffbffa'],coal='25172f',amber='ff8624',teal='078597',red='aa2113';
function iris(m,coil){
 const c=coil?spark:purple[2],field=coil?bronze:purple[0];
 m.oval(zero,[.169,.167,.154],field,ENAMEL,16,8);
 for(const s of sides){
  const p=[s*.165,0,0];
  m.rod(p,[s*.254,0,0],.041,.031,gold,METAL,9);
  eye(m,p,.067,brass,METAL);
 }
 // Six subtly tilted iris vanes, a dark pupil and a needle of light.
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  const P=(r,u,z)=>[r*sin(a+u),r*cos(a+u),z];
  enamel(m,[P(.065,0,.181),P(.152,.186,.123),P(.178,.524,.101),P(.089,.525,.17)],
   P(.116,.273,.175),i%2?gold:field,gilt,METAL);
 }
 m.oval([0,0,.161],[.092,.092,.053],c,GLOW,12,6);
 m.oval([0,0,.214],[.028,.071,.012],night,ENAMEL,8,5);
 eye(m,[.014,.024,.227],.017,cream,GLOW);
 for(const [r,d] of [[.169,.089],[.108,.176],[.077,.199]]){
  wire(m,line(20,t=>[r*sin(TAU*t),r*cos(TAU*t),d]),.007,gilt);
 }
}
function lens(r,parent,coil){
 const orb=r.part(parent,'Eye of the prison',zero,m=>iris(m,coil));
 const lid=sides.map(s=>r.part(orb,s===1?'Crown lid':'Lower lid',zero,m=>{
  const P=(u,t)=>[.13*u,s*.114*t,.203-.026*u*u-.012*t*t];
  const edge=[P(-1,0),P(-.65,.8),P(0,1.21),P(.65,.8),P(1,0),P(0,.17)];
  enamel(m,edge,P(0,.77),coil?red:purple[0],gold);
  for(let i=-1;i<=1;i++)wire(m,[P(i*.45,.39),P(i*.53,.937)],.005,gilt);
 }));
 r.contact=r.socket(orb,[0,0,.234]);
 return ({t,push,guard,wind,hit,fall})=>{
  orb.rotation.set(.088*sin(t*1.3)*(1-fall)-.186*hit+.59*fall,.152*sin(t*1.6)*(1-push)*(1-fall),.141*wind);
  sides.forEach((s,i)=>lid[i].rotation.x=-s*(.25+.162*push-.149*guard-.393*fall));
 };
}
function cage(m,r,n){
 const p=(a,k,z)=>[r*k*sin(a),r*k*cos(a),z];
 const loop=(size,d)=>line(32,t=>p(TAU*t,size,d));
 for(const k of [.906,1]){
  wire(m,loop(k,.018),.009,gilt);
  wire(m,loop(k,-.018),.007,gold);
 }
 m.join(loop(.91,0),loop(1,0),i=>i%3?purple[0]:gold,ENAMEL,false);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  enamel(m,[p(a,.842,.024),p(a+.071,.986,.024),p(a,1.173,.023),p(a-.071,.988,.024)],
   p(a,.976,.063),i%2?teal:purple[1],gilt);
  if(i%2===0)m.rod(p(a,.92,-.036),p(a,.92,.038),.012,.013,bronze,METAL,7);
 }
}
function sentinel(art){
 const r=figure(art,'The fault watcher'),{part,base}=r;
 const chamber=part(base,'Pendant counterweights',zero,m=>{
  for(const s of sides){
   const pole=[0,.318*s,0];
   crystal(m,pole,[0,.673*s,0],.113,purple,s,true);
   for(const h of [.318,.379,.417]){
    wire(m,line(16,t=>arc(zero,t*TAU,.118,s*h)),.01,gold);
   }
   for(let i=0;i<4;i++){
    const p=arc(zero,i*PI/2,.091,s*.315);
    crystal(m,p,shift(p,.076*sin(i*PI/2),s*.188,.076*cos(i*PI/2)),.042,purple,i);
   }
  }
  // The pins cross the inner ring at opposite poles.
  for(const s of sides)m.rod([0,.162*s,0],[0,.334*s,0],.028,.036,brass,METAL,8);
 });
 const pupil=lens(r,chamber,false);
 const outer=part(chamber,'Sign of the meridian',zero,m=>cage(m,.336,14));
 const inner=part(chamber,'Sign of the azimuth',zero,m=>cage(m,.246,10));
 const motes=sides.map(s=>part(chamber,'Suspended splinter',zero,m=>{
  crystal(m,[0,-.211,0],[0,.172,0],.081,purple,s,true);
  for(const h of [-.121,.047])
   wire(m,line(10,t=>arc(zero,t*TAU,.084,h)),.009,gold);
  for(const v of sides)vane(m,[0,0,0],[v*s*.061,.239,-.068],.044,[0,0,1],purple,[s*v*.067,.014,.045],true);
 }));
 r.pose=state=>{
  const {t,move,wind,push,hit,fall,guard}=state;
  chamber.position.set(0,.773+.067*sin(t*2.4)*(1-fall)-.482*fall+.106*wind,.12*push-.061*hit);
  const f=1-fall;
  chamber.rotation.set(.229*move-.084*wind-.146*hit+1.445*fall,.059*cos(t)*f,.045*sin(t*2.3)*f+.304*fall);
  outer.rotation.set(.16*sin(t)*f-.349*guard,.376*sin(.75*t)*f+.681*wind,-.563*push-.351*hit);
  inner.rotation.set(.684+.324*cos(t*.914)*f-.631*wind-.446*guard,-.537*sin(t)*f+.745*push,.467*wind);
  sides.forEach((s,i)=>{
   motes[i].position.set(s*(.452+.064*wind-.149*guard-.159*fall),.099*cos(t*2.46+i*PI)*f,-.081+.331*push-.126*fall);
   motes[i].rotation.set(.226*sin(t)*f+.752*push,-s*.39,s*(.307+.43*fall-.391*wind));
  });
  pupil(state);
 };
 return r;
}
function coilBase(m){
 m.lathe(zero,[[.051,.228],[.071,.252],[.143,.257],[.201,.21],[.227,.185],[.243,.166]],
  (j,i)=>j===1?i%2?red:coal:j===3?gilt:bronze,METAL,16);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  wire(m,[arc(zero,a,.26,.077),arc(zero,a,.26,.167),arc(zero,a,.203,.217)],.009,gilt);
 }
 for(const r of [.107,.197])wire(m,line(24,t=>arc(zero,t*TAU,r,.236)),.011,bronze);
}
function coil(art){
 const r=figure(art,'The wire deacon'),{base,part}=r;
 const foot=part(base,'Plinth',zero,coilBase);
 const feet=[0,1,2].map(i=>part(foot,'Articulated claw',zero,m=>{
  const q=[[0,.14,.192],[0,.279,.283],[0,.174,.399],[0,.037,.431]];
  wire(m,q,[.054,.081,.057,.044],bronze,METAL,8);
  for(let j=1;j<3;j++)m.rod(shift(q[j],-.071),shift(q[j],.071),.056,.056,gold,METAL,10);
  wire(m,q.map(p=>shift(p,0,.044,.019)),.011,coal);
  wire(m,q.map(p=>shift(p,0,.054,.021)),.005,spark,GLOW);
  m.lathe([0,0,.432],[[0,.069],[.065,.062],[.096,.042]],coal,STEEL,8);
 }));
 const bellows=part(foot,'Arc bellows',[0,.22,0],m=>{
  m.rod(zero,[0,.525,0],.076,.069,night,ENAMEL,12);
  for(let i=0;i<7;i++){
   const h=i*.067;
   m.lathe([0,h,0],[[0,.112],[.025,.143],[.051,.094]],i?bronze:gold,METAL,12);
   wire(m,line(14,t=>arc(zero,t*TAU,.139,h+.021)),.012,i%3?gold:spark,i%3?METAL:GLOW);
  }
  for(let i=0;i<3;i++){
   const a=TAU*i/3;
   wire(m,line(48,t=>arc(zero,a+t*TAU*1.58,.167,t*.488)),.021,bronze,METAL,6);
   wire(m,line(48,t=>arc(zero,a+t*TAU*1.58,.185,t*.488)),.005,gilt);
  }
 });
 const pivot=part(foot,'Galvanic bearing',zero,m=>{
  m.lathe([0,-.16,0],[[-.072,.18],[-.043,.246],[.002,.258],[.037,.193]],j=>j%2?bronze:gold,METAL,14);
  for(const s of sides){
   const q=[[s*.176,-.159,0],[s*.227,-.092,-.067],[s*.247,.145,-.041],[s*.233,.191,.063]];
   wire(m,q,.043,bronze,METAL,9);
   m.rod([s*.178,0,0],[s*.262,0,0],.067,.065,gilt,METAL,10);
   m.oval([s*.262,0,0],[.024,.046,.046],red,ENAMEL,8,4);
   for(let i=0;i<5;i++){
    const p=[s*(.241-.011*i),.191+.063*i,.056+.011*i];
    m.lathe(p,[[-.033,.044],[-.016,.078],[.006,.081],[.033,.039]],j=>j===1?gold:bronze,METAL,10);
   }
   eye(m,[s*.192,.528,.095],.076,gold,METAL);
   eye(m,[s*.187,.552,.13],.042,spark,GLOW);
  }
 });
 const pupil=lens(r,pivot,true);
 const arcJet=part(pivot,'Corona',zero,m=>{
  const bolt=[[-.186,.559,.137],[-.081,.601,.135],[-.033,.558,.132],[.008,.657,.119],
   [.041,.55,.137],[.096,.582,.112],[.188,.556,.136]];
  wire(m,bolt,.013,spark,GLOW,4);
  wire(m,bolt.map(p=>shift(p,0,-.009,.006)),.006,cream,GLOW,4);
 });
 r.pose=state=>{
  const {t,move,wind,push,hit,guard,fall,reduce}=state;
  const lift=.045*(1+sin(9*t))*move;
  foot.position.y=lift;
  feet.forEach((o,j)=>o.rotation.set(-lift*1.84+.032*move*sin(9*t+j*2),TAU*j/3,.042*wind));
  const flex=1+.065*sin(t*3)*(1-fall)-.195*wind+.105*push-.163*guard-.731*fall;
  bellows.scale.y=flex;
  pivot.position.set(0,.411+.476*flex,.041*push-.072*hit);
  pivot.rotation.set(.021*cos(3*t)*(1-fall)-.149*wind+.166*push+.25*hit+1.36*fall,
   .423*sin(1.579*t)*(1-push)*(1-fall),.214*hit+.294*fall);
  arcJet.visible=fall<.32;
  arcJet.scale.y=1+(reduce?0:.042*sin(t*14.33)*(1-fall))+.072*wind-.024*push;
  pupil(state);
 };
 return r;
}
export const engine=(art,turret)=>turret?coil(art):sentinel(art);
