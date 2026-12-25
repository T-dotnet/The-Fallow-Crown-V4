// The hoist and the quarry both bind a living eye inside a machine.
// One hangs in an open cage, the other crouches on three articulated claws.
import {PI,TAU,sin,cos,arc,zero,shift,ENAMEL,METAL,STEEL,GLOW,
 brass,gilt,gold} from '../../../shrine/forge.mjs';
import {figure,sides,night,spark,cream,bronze,line,crystal,enamel} from '../../../lantern/foes-work.mjs';
import {lensSheet} from '../../../lantern/foes-gilding.mjs';
import {cord,tuft,spun} from './foes-sculpt.mjs';

// Smooth round stock for every wire, and a high-turned bead for each pin.
const wire=(m,path,r=.005,c=gilt,tag=METAL,n=8)=>cord(m,path,r,c,tag,n);
const eye=(m,p,r,c,tag=ENAMEL)=>m.oval(p,[r,r,.83*r],c,tag,18,12,.95);

const purple=['451563','9447c8','ffbffa'],coal='25172f',teal='078597',red='aa2113';
function iris(m,coil,sheet){
 const c=coil?spark:purple[2],field=coil?bronze:purple[0];
 m.oval(zero,[.169,.167,.154],field,ENAMEL,36,22,.96);
 for(const s of sides){
  const p=[s*.165,0,0];
  m.rod(p,[s*.254,0,0],.041,.031,gold,METAL,22);
  eye(m,p,.067,brass,METAL);
 }
 // Each shutter grows from the bearing behind the glass. Only the
 // blue dial turns clockwise, against the winding of its live wire.
 const n=coil?12:10,step=TAU/n;
 for(let i=0;i<n;i++){
  const a=i*step;
  const P=(r,u,z)=>[r*sin(a+(coil?1:-1)*u*step),r*cos(a+(coil?1:-1)*u*step),z];
  enamel(m,[P(.085,0,.16),P(.159,.146,.107),P(.184,.71,.091),P(.101,1,.167)],
   P(.133,.593,.174),i%2?gold:field,gilt,METAL);
  m.tri(P(.12,.151,.165),P(.16,.312,.13),P(.125,.411,.176),i%2?night:c,ENAMEL);
 }
 const ring=(x,y,z,slit=0)=>line(48,t=>{
  const u=cos(TAU*t),v=sin(TAU*t);
  return [x*u*(1-slit*Math.abs(v)),y*v,z];
 });
 const join=(a,b,c,mat)=>m.join(a,b,c,mat,false);
 const base=ring(.113,.114,.147),band=ring(.109,.109,.173),edge=ring(.10,.10,.182);
 join(base,band,field,METAL);
 join(band,edge,i=>i%4===0?cream:gilt,METAL);
 const glass=ring(.093,.093,.187),rise=ring(.073,.073,.205);
 join(edge,glass,night,ENAMEL);
 const rim=coil?ring(.036,.069,.212,.3):ring(.045,.045,.218);
 const core=coil?ring(.024,.064,.219,.56):ring(.037,.037,.223);
 const pupil=coil?ring(.021,.057,.223,.61):ring(.032,.032,.225);
 sheet.join(m,glass,rise,i=>i%2?field:c,ENAMEL);
 sheet.join(m,rise,rim,i=>i%2?c:cream,GLOW);
 join(rim,core,c,GLOW);
 join(core,pupil,coil?gold:purple[0],METAL);
 m.fan(pupil.slice(1),'090c21',ENAMEL,[0,0,.229]);
 const light=(x,y,r)=>m.quad([x-r,y,.231],[x,y+r,.232],[x+r,y,.231],[x,y-r,.232],cream,GLOW);
 light(-.013,.02,.012);light(-.029,.03,.004);light(.014,-.022,.003);
 // The outboard wire is kept clear of the opening at every lid angle.
 wire(m,line(48,t=>[.173*sin(TAU*t),.173*cos(TAU*t),.094]),.007,gilt);
}
function shutter(m,s,coil){
 const P=(u,v,lift=0)=>{
  const a=1-u*u;
  const k=coil?.012*cos(u*PI*2):.013*cos(u*PI*3);
  return [.136*u,s*(.006+.041*a+(.024+.066*a+k)*v),.157+.071*a-v*(.018+.023*a)+lift];
 };
 const band=(v,z)=>line(36,t=>P(2*t-1,v,z));
 const join=(a,b,c,mat)=>m.join(a,b,c,mat,false);
 join(band(0),band(.079,.003),night,ENAMEL);
 join(band(.079,.003),band(.161,.003),gilt,METAL);
 join(band(.161,.003),band(.86,.002),coil?red:purple[0],ENAMEL);
 join(band(.86,.002),band(1),coil?gold:gilt,METAL);
 join(band(1),band(1,-.037),coil?bronze:purple[1],METAL);
 for(let i=-3;i<=3;i++){
  const u=.238*i,v=i%2?.48:.245;
  enamel(m,[P(u,v,.009),P(u-.108,.758,.009),P(u,1.064,.008),P(u+.108,.758,.009)],
   P(u,.682,.018),i%2?bronze:coil?spark:purple[2],gilt);
 }
}
function lens(r,parent,coil,paint){
 const sheet=lensSheet(paint,coil);
 const orb=r.part(parent,'Eye of the prison',zero,m=>iris(m,coil,sheet),sheet.material);
 const lid=sides.map(s=>r.part(orb,s===1?'Crown lid':'Lower lid',zero,m=>shutter(m,s,coil)));
 r.contact=r.socket(orb,[0,0,.234]);
 return ({t,push,guard,wind,hit,fall})=>{
  orb.rotation.set(.088*sin(t*1.3)*(1-fall)-.186*hit+.59*fall,.152*sin(t*1.6)*(1-push)*(1-fall),.141*wind);
  sides.forEach((s,i)=>lid[i].rotation.x=-s*(.189+.141*push-.112*guard-.427*fall));
 };
}
function cage(m,r,n){
 const p=(a,k,z)=>[r*k*sin(a),r*k*cos(a),z];
 const loop=(size,d)=>line(64,t=>p(TAU*t,size,d));
 for(const k of [.906,1]){
  wire(m,loop(k,.018),.009,gilt);
  wire(m,loop(k,-.018),.007,gold);
 }
 m.join(loop(.91,0),loop(1,0),i=>i%3?purple[0]:gold,ENAMEL,false);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  enamel(m,[p(a,.842,.024),p(a+.071,.986,.024),p(a,1.173,.023),p(a-.071,.988,.024)],
   p(a,.976,.063),i%2?teal:purple[1],gilt);
  if(i%2===0)m.rod(p(a,.92,-.036),p(a,.92,.038),.012,.013,bronze,METAL,18);
 }
}
function sentinel(art){
 const r=figure(art,'The fault watcher'),{part,base}=r;
 const chamber=part(base,'Pendant counterweights',zero,m=>{
  for(const s of sides){
   const pole=[0,.318*s,0];
   crystal(m,pole,[0,.673*s,0],.113,purple,s,true);
   for(const h of [.318,.379,.417]){
    wire(m,line(32,t=>arc(zero,t*TAU,.118,s*h)),.01,gold,METAL,10);
   }
   for(let i=0;i<4;i++){
    const p=arc(zero,i*PI/2,.091,s*.315);
    crystal(m,p,shift(p,.076*sin(i*PI/2),s*.188,.076*cos(i*PI/2)),.042,purple,i);
   }
  }
  // The pins cross the inner ring at opposite poles.
  for(const s of sides)m.rod([0,.162*s,0],[0,.334*s,0],.028,.036,brass,METAL,20);
 });
 const pupil=lens(r,chamber,false,art.paint);
 const outer=part(chamber,'Sign of the meridian',zero,m=>cage(m,.336,14));
 const inner=part(chamber,'Sign of the azimuth',zero,m=>cage(m,.246,10));
 const motes=sides.map(s=>part(chamber,'Suspended splinter',zero,m=>{
  crystal(m,[0,-.211,0],[0,.172,0],.081,purple,s,true);
  for(const h of [-.121,.047])
   wire(m,line(24,t=>arc(zero,t*TAU,.084,h)),.009,gold);
  for(const v of sides){
   const tip=[v*s*.061,.239,-.068],bow=[s*v*.067,.014,.045];
   tuft(m,zero,tip,.033,[0,0,1],bow,purple[0],purple[2],ENAMEL,.22,14);
   wire(m,[zero,[tip[0]*.5+bow[0],tip[1]*.5+bow[1],tip[2]*.5+bow[2]+.008],tip],[.005,.004,.0008],gilt,METAL,6);
  }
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
 spun(m,zero,[[.051,.222],[.06,.246],[.071,.254],[.135,.257],[.143,.262],[.155,.252],[.201,.212],
  [.214,.196],[.227,.185],[.243,.166]],(j,i)=>j===2?Math.floor(i/3)%2?red:coal:j===3||j===4||j===7?gilt:bronze,METAL,48);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  wire(m,[arc(zero,a,.262,.077),arc(zero,a,.266,.125),arc(zero,a,.26,.167),arc(zero,a,.203,.217)],.009,gilt);
 }
 for(const r of [.107,.197])wire(m,line(48,t=>arc(zero,t*TAU,r,.236)),.011,bronze);
}
function coil(art){
 const r=figure(art,'The wire deacon'),{base,part}=r;
 const foot=part(base,'Plinth',zero,coilBase);
 const feet=[0,1,2].map(i=>part(foot,'Articulated claw',zero,m=>{
  const q=[[0,.14,.192],[0,.279,.283],[0,.174,.399],[0,.037,.431]];
  wire(m,q,[.054,.081,.057,.044],bronze,METAL,18);
  for(let j=1;j<3;j++){
   m.rod(shift(q[j],-.071),shift(q[j],.071),.056,.056,gold,METAL,24);
   for(const s of sides)m.oval(shift(q[j],s*.074),[.016,.03,.03],bronze,METAL,16,10,.95);
  }
  wire(m,q.map(p=>shift(p,0,.044,.019)),.011,coal);
  wire(m,q.map(p=>shift(p,0,.054,.021)),.005,spark,GLOW);
  spun(m,[0,0,.432],[[0,.069],[.012,.072],[.05,.066],[.065,.062],[.096,.042]],coal,STEEL,24);
 }));
 const bellows=part(foot,'Arc bellows',[0,.22,0],m=>{
  m.rod(zero,[0,.525,0],.076,.069,night,ENAMEL,28);
  for(let i=0;i<7;i++){
   const h=i*.067;
   spun(m,[0,h,0],[[0,.112],[.008,.128],[.018,.14],[.025,.144],[.032,.138],[.042,.114],[.051,.094]],
    i?bronze:gold,METAL,36);
   wire(m,line(36,t=>arc(zero,t*TAU,.141,h+.025)),.01,i%3?gold:spark,i%3?METAL:GLOW);
  }
  for(let i=0;i<3;i++){
   const a=TAU*i/3;
   wire(m,line(48,t=>arc(zero,a+t*TAU*1.58,.169,t*.488)),.021,bronze,METAL,10);
   wire(m,line(48,t=>arc(zero,a+t*TAU*1.58,.187,t*.488)),.005,gilt,METAL,5);
  }
 });
 const pivot=part(foot,'Galvanic bearing',zero,m=>{
  spun(m,[0,-.16,0],[[-.072,.18],[-.058,.22],[-.043,.246],[.002,.258],[.012,.25],[.037,.193]],
   j=>j%2?bronze:gold,METAL,40);
  for(const s of sides){
   const q=[[s*.176,-.159,0],[s*.227,-.092,-.067],[s*.247,.145,-.041],[s*.233,.191,.063]];
   wire(m,q,.043,bronze,METAL,16);
   m.rod([s*.178,0,0],[s*.262,0,0],.067,.065,gilt,METAL,24);
   m.oval([s*.262,0,0],[.024,.046,.046],red,ENAMEL,20,12,.95);
   for(let i=0;i<5;i++){
    const p=[s*(.241-.011*i),.191+.063*i,.056+.011*i];
    spun(m,p,[[-.033,.044],[-.024,.07],[-.016,.078],[.006,.081],[.014,.072],[.033,.039]],
     j=>j===2?gold:bronze,METAL,24);
   }
   eye(m,[s*.192,.528,.095],.076,gold,METAL);
   eye(m,[s*.187,.552,.13],.042,spark,GLOW);
  }
 });
 const pupil=lens(r,pivot,true,art.paint);
 const arcJet=part(pivot,'Corona',zero,m=>{
  const bolt=[[-.186,.559,.137],[-.081,.601,.135],[-.033,.558,.132],[.008,.657,.119],
   [.041,.55,.137],[.096,.582,.112],[.188,.556,.136]];
  wire(m,bolt,.013,spark,GLOW,7);
  wire(m,bolt.map(p=>shift(p,0,-.009,.006)),.006,cream,GLOW,6);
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
