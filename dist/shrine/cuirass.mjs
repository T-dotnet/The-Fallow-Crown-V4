// Mara's road armour. The lily on the shield opens into three leaves on
// the tabard, while the plated wrists and greaves carry its closed bud.
import {PI,sin,cos,lerp,shift,zero,gold,gilt,brass,ivory,METAL,CLOTH} from './forge.mjs';
import {STEEL,LEATHER,BROCADE,ENAMEL} from './materials.mjs';
import {facet,jewel} from './crown-work.mjs';

const both=[-1,1],wine='8f241d',rust='b63e21',russet='8d4324',
 navy='13263c',sky='364f6a',clay='62301e',night='0e1e32',honey='e6ad58',
 leather='50211a',ink='152331',jade='17646e';
const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n));
const band=(m,curve,n,color,mat=METAL)=>
 m.join(row(n,t=>curve(t,-1)),row(n,t=>curve(t,1)),color,mat,false);

// The lower lip follows the actual facets of each scale. A restrained
// midrib replaces the impression of one uninterrupted flat blue plate.
export function scaleRelief(m,p,k,inner,high,angle){
 const skirt=k>1;
 const glint=(a,b,c,color)=>{
  const edge=t=>lerp(inner[a],inner[b],t);
  const lift=q=>shift(q,.0008*sin(angle),0,.0008*cos(angle));
  m.tri(lift(edge(.079)),lift(edge(.9)),lift(lerp(edge(.22),high,c)),color,STEEL);
 };
 for(const d of both){
  glint(4,4+d,.228,skirt?'526f86':'405570');
  if(skirt)glint(4+d,4+2*d,.21,sky);
 }
 if(k%2===0) {
  const size=skirt?.22:.18;
  facet(m,p(0,-.232+size,.165),p(size,-.238,.146),p(0,-.398,.139),p(-size,-.238,.146),
    p(0,-.238,.173),honey,brass,'754123');
 }
}

export function belt(m){
 m.lathe(zero,[[.008,.158,.121],[.022,.162,.126],[.068,.153,.12],[.083,.148,.118]],
   i=>[leather,'69341f',clay][i],LEATHER,22,0,.24);
 for(const [h,x,z] of [[.013,.16,.124],[.073,.155,.122]])
  m.lathe(zero,[[h,x,z],[h+.003,x+.001,z+.001],[h+.006,x,z]],j=>j?brass:gold,METAL,22,0,0,null,false);
 const point=(a,y,d=0)=>[(.159+d)*sin(a),y,(.126+d)*cos(a)];
 for(const s of both){
  for(const a of [.533,1.128,2,2.77]){
   const p=(u,v,k=0)=>point((u+a)*s,.045+v,k);
   m.quad(p(-.061,-.036,.003),p(.061,-.036,.003),p(.061,.036,.003),p(-.061,.036,.003),brass,METAL);
   m.quad(p(-.037,-.036,.004),p(.037,-.036,.004),p(.037,.036,.004),p(-.037,.036,.004),gold,METAL);
   for(const v of [-.023,.022])m.quad(p(0,v-.005,.005),p(.033,v,.006),p(0,v+.005,.005),p(-.033,v,.006),ink,ENAMEL);
  }
  for(let i=0;i<5;i++){
   const a=s*(.366+i*.14);
   m.quad(point(a-.023,.045,.003),point(a,.052,.003),point(a+.023,.045,.003),point(a,.039,.003),night,LEATHER);
  }
 }
 const rim=(k,h)=>[[-.035,.035],[.035,.035],[.049,.021],[.049,-.021],[.035,-.035],[-.035,-.035],[-.049,-.021],[-.049,.021]]
   .map(([x,y])=>[x*k,.046+y*k,h]);
 m.join(rim(1,.123),rim(1,.143),brass,METAL);
 m.join(rim(1,.143),rim(.89,.15),gold,METAL);
 m.join(rim(.89,.15),rim(.79,.15),gilt,METAL);
 m.fan(rim(.79,.15),night,ENAMEL,[0,.046,.151]);
 for(const s of both) {
  const p=(x,y)=>[x*s,.046+y,.152];
  facet(m,p(.01,0),p(.024,.009),p(.038,0),p(.024,-.009),[.024*s,.046,.156]);
 }
 jewel(m,[0,.046,.15],.018,.024,.009,true);
}

// The tabard is cut on the hip rig. Its seams move with the blue tassets
// even while Mara twists her upper body to push off the shield.
export function tabard(m){
 const P=(u,t,h=0)=>{
  const tail=Math.max(0,4*t-3);
  return [u*(.054+.017*t)*(1-.885*tail),.009-.264*t,
          .135+.082*t+.011*sin(t*PI)-.004*u*u*(1-tail)+h];
 };
 const sections=[-1,-.923,-.85,-.793,-.61,0,.61,.793,.85,.923,1];
 const dyes=[brass,wine,gold,'dbc18f',ivory,ivory,'dbc18f',gold,wine,brass];
 for(let j=0;j<sections.length-1;j++){
  const a=sections[j],b=sections[j+1];
  band(m,(t,d)=>P(d<0?a:b,t),8,dyes[j],j===1||j===8?CLOTH:j<3||j>6?METAL:BROCADE);
 }
 const edge=[...row(8,t=>P(1,t)),...row(8,t=>P(-1,1-t))];
 m.tube(edge,.0032,gold,METAL,4);
 // The inner pennant and the reed share an outline with the mantle clasp.
 const D=(u,v,h=0)=>P(.68*u,.109+.694*v,.003+h);
 const sides=(s,k)=>[D(s*.56*k,0),D(s*.925*k,.083),D(s*.875*k,.745),D(0,1)];
 for(const s of both){
  const outside=sides(s,1),inside=sides(s,.847).map(p=>shift(p,0,0,.001));
  for(let i=0;i<2;i++)m.quad(outside[i],outside[i+1],inside[i+1],inside[i],honey,METAL);
  m.tri(outside[2],outside[3],inside[2],gold,METAL);
  m.fan([...inside,D(0,0)],s<0?wine:'a73121',BROCADE,D(.33*s,.4,.0016));
 }
 const S=(u,v)=>D(u,v,.0033);
 m.quad(S(0,.084),S(.057,.576),S(0,.871),S(-.057,.576),gilt,METAL);
 for(const d of both)for(let i=0;i<3;i++){
  const y=.335+.175*i,w=[.48,.634,.531][i]*d;
  facet(m,S(0,y),S(.32*d,y-.089),S(w,y-.158),S(.43*d,y-.029),
          D(.279*d,y-.052,.005),gilt,gold,brass);
 }
 facet(m,S(0,.054),S(.215,.154),S(0,.273),S(-.215,.154),D(0,.152,.006));
 for(const u of [-.565,.565])for(let i=0;i<9;i++){
  const y=.184+.068*i;
  m.quad(P(u,y,.003),P(u+.053,y,.003),P(u+.053,y+.026,.003),P(u,y+.026,.003),rust,CLOTH);
 }
}

// A long vambrace wraps toward the outside of either arm. A double line
// of gold clasps the wrist. The palm and the elbow joint stay unobstructed.
export function vambrace(m,sign){
 m.oval(zero,[.059,.056,.058],'576f7f',STEEL,10,5);
 m.lathe(zero,[[-.174,.031,.032],[-.161,.04,.043],[-.152,.044,.047],[-.129,.052,.057],[-.047,.062,.066],[-.022,.062,.066]],
  i=>['47221b','532217','68351f','20354b',night][i],LEATHER,12,0,.42);
 const P=(u,t,h=0)=>{
  const angle=(.58+u*1.536)*sign,top=.024*(1-u*u);
  return [(.051+.021*t+h)*sin(angle),-.158+.104*t+top*t,(.056+.019*t+h)*cos(angle)];
 };
 const us=[-1,-.945,-.887,-.73,-.59,-.34,-.085,.085,.34,.59,.73,.887,.945,1];
 for(let i=0;i<us.length-1;i++){
  const a=us[i],b=us[i+1];
  const j=Math.min(i,us.length-2-i);
  band(m,(t,k)=>P(k<0?a:b,t),3,[brass,gold,sky,sky,navy,navy,jade][j],j===6?ENAMEL:j<2?METAL:STEEL);
 }
 for(const v of [0,.935])band(m,(t,k)=>P(2*t-1,v+.03*k,.0027),16,v?gilt:gold);
 // Turn the lower rim into the leather backing. From below, the sword
 // arm can expose the entire underside of this plate in a single swing.
 band(m,(t,k)=>P(2*t-1,k<0?-.03:-.011,k<0?.0027:-.016),16,brass);
 for(const s of both){
  band(m,(t,k)=>P(s,t,k<0?-.016:0),3,brass);
  facet(m,P(0,.11,.005),P(.316*s,.559,.005),P(.54*s,.794,.005),P(.202*s,.626,.005),
    P(.241*s,.572,.008),gold,honey,brass);
 }
 facet(m,P(0,.214,.005),P(.104,.499,.005),P(0,.854,.005),P(-.104,.499,.005),
   P(0,.487,.009),gilt,gold,'bd8035');
 for(const h of [-.164,-.153]){
  const r=h<-.16?.042:.046;
  m.lathe(zero,[[h,r-.006,r-.003],[h+.002,r,r+.004],[h+.007,r,r+.004],[h+.008,r-.002,r+.002]],
   j=>[brass,h<-.16?gold:brass,gilt][j],METAL,12,0,.37,null,false);
 }
}

export function greave(m,s){
 const P=(u,t,d=0)=>{
  const a=1.178*u+.065*s;
  return [(.058+.014*t+d)*sin(a),-.206+.124*t,(.07+.016*t+d)*cos(a)];
 };
 for(const side of both) {
  for(const [a,b,color,metal] of [[.033,.29,sky,STEEL],[.29,.694,navy,STEEL],[.694,.731,brass,METAL],
                                 [.731,.94,night,STEEL],[.94,1,honey,METAL]]){
   band(m,(t,k)=>P(side*(k===1?a:b),t),3,color,metal);
  }
  m.tri(P(.095*side,.107,.003),P(.48*side,.74,.003),P(.4*side,.45,.004),brass,METAL);
 }
 const t=(u,y,z)=>[u,.002+y,.12+z];
 facet(m,t(0,.029,0),t(.015,0,.001),t(0,-.019,0),t(-.015,0,.001),t(0,0,.004),jade,navy,night,ENAMEL);
 m.tri(t(0,.021,.005),t(.005,.001,.005),t(-.005,.001,.005),gold,METAL);
}

export function boot(m){
 m.lathe([0,0,.043],[[-.074,.061,.116],[-.061,.064,.117],[-.055,.065,.117]],
   i=>i?'9e5529':'291821',LEATHER,12,0,.38);
 m.lathe([0,0,.043],[[-.056,.065,.115],[-.028,.062,.104],[-.009,.057,.092,0,-.01],[.018,.054,.064,0,-.036]],
   i=>i===1?clay:leather,LEATHER,12,0,.52);
 m.oval([0,-.039,.111],[.057,.032,.05],navy,STEEL,10,5,.44);
 const P=(a,r)=>[sin(a)*.057,-.04+.033*cos(a),.101+r];
 for(const r of [-.018,.018])band(m,(t,k)=>P((t-.5)*2.918,r+.003*k),12,r<0?brass:gold);
}
