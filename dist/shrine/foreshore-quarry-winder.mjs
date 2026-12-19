// The high wheel at Lantern Gate. The seven gold caps ride on a ratchet
// with forty-two stops. A single bronze pawl stays fixed to the stone.
// Every stroke advances one notch and drops another tooth into shade.
import * as T from './vendor/three.module.min.js';
import {Forge,group,PI,TAU,shift,lerp,clamp,smooth,brass,gold,gilt,METAL,zero} from './forge.mjs';
import {sides,forge,radial,disc,halo,leaf,star,jewel,stud,ENAMEL,pewter,copper,umber,yellow,
 sapphire,wine} from './foreshore-quarry-craft.mjs';

const iron='473638',gesso='f8eaca';
const pitch=TAU/42;
export const toothAngle=i=>i*.361-.291;
function wheel(m){
 // Set lapis and vermilion into dark bronze under the openwork foliage.
 halo(m,[0,0,-.153],2.002,4.145,.696,'755032',80);
 halo(m,[0,0,-.025],2.917,4.044,.21,'912712',80);
 halo(m,zero,3.124,4.006,.082,sapphire,80);
 halo(m,[0,0,.074],3.887,4.217,.171,gold,96);
 for(const [r,w] of [[3.074,.039],[3.843,.027],[3.917,.036],[4.163,.044]])
  halo(m,[0,0,.12],r,r+w,.074,gilt,96);
 const n=28;
 for(let i=0;i<n;i++){
  const a=i*TAU/n,k=PI/n;
  const p=(u,r,z=.057)=>radial(zero,a+u*k,r,z);
  for(const s of sides){
   const b=[p(.03*s,3.11),p(.44*s,3.319),p(.741*s,3.737),p(.387*s,3.743),p(.061*s,3.594)];
   m.fan(b,wine,ENAMEL);
   m.tube(b,.014,gold,METAL,4);
   leaf(m,p(.15*s,3.25,.076),p(.68*s,3.694,.076),.059,yellow,copper);
   leaf(m,p(.56*s,3.413,.083),p(.948*s,3.648,.082),.042,gilt,gold);
   leaf(m,p(.068*s,3.349,.084),p(.281*s,3.562,.083),.051,gold,brass);
  }
  leaf(m,p(0,3.156,.069),p(0,3.741,.074),.06,gilt,gold);
  jewel(m,p(0,3.741,.066),.064,.094,wine);
  for(const s of [-.5,.5]){
   const q=p(s,4.052,.083);
   star(m,q,.09,brass,copper,6);
   jewel(m,q,.029,.045,i%2?gilt:wine);
   m.panel([p(s-.044,4.193,-.014),p(s+.044,4.193,-.014),p(s+.056,4.316,-.014),p(s-.056,4.316,-.014)],brass,METAL,.194,copper);
  }
 }
 // The back drum hides the mortises in the locks of hair. A second
 // sun motif, with seven spokes, is visible between the two wings.
 const drum=new Forge();
 disc(drum,zero,2.964,1.083,'503731',METAL,64);
 halo(drum,[0,0,.041],2.837,3.126,1.089,brass,56);
 halo(drum,[0,0,-.224],3.094,3.787,.811,copper,56);
 halo(drum,[0,0,-.476],3.737,4.033,.531,brass,56);
 halo(drum,[0,0,.043],1.036,2.901,.091,sapphire,56);
 for(const [r,w] of [[1.018,.081],[1.317,.026],[2.537,.036],[2.774,.071],[2.944,.086]])
  halo(drum,[0,0,.087],r,r+w,.081,gold,56);
 for(let i=0;i<14;i++){
  const a=TAU*i/14,P=(u,r,z=.133)=>radial(zero,a+u,r,z);
  if(i%2===0){
   drum.panel([P(-.111,.817),P(-.085,2.769),P(.085,2.769),P(.111,.817)],iron,METAL,.096);
   drum.panel([P(-.028,.867,.164),P(-.012,2.697,.164),P(.012,2.697,.164),P(.028,.867,.164)],gold,METAL,.041);
   for(const r of [1.209,2.641])stud(drum,P(0,r,.182),.071,gilt);
  }else{
   drum.panel([P(0,1.398),P(-.196,1.936),P(0,2.451),P(.196,1.936)],wine,ENAMEL,.078,brass);
   star(drum,P(0,1.953,.166),.389,gilt,gold,8);
   stud(drum,P(0,1.953,.21),.074,brass);
  }
  for(const s of sides){
   leaf(drum,P(.143*s,1.356),P(.217*s,2.461),.091,gold,copper);
   const p=P(.117*s,3.376,-.169);
   stud(drum,p,.083,iron);
   stud(drum,shift(p,0,0,.032),.046,gilt);
  }
 }
 disc(drum,[0,0,.271],1.114,.311,brass,METAL,32);
 halo(drum,[0,0,.329],.894,1.129,.151,gold,42);
 disc(drum,[0,0,.317],.913,.169,'893621',ENAMEL,28);
 star(drum,[0,0,.353],.854,gilt,gold,14);
 disc(drum,[0,0,.512],.371,.277,brass,METAL,14);
 drum.oval([0,0,.462],[.288,.288,.188],gold,METAL,14,6);
 for(let i=0;i<14;i++)stud(drum,radial(zero,i*TAU/14,.997,.357),.052,i%2?brass:iron);
 m.stamp(drum,[0,0,-1.797],PI);
}
function ratchet(m){
 halo(m,[0,0,.246],2.611,3.128,.33,iron,84);
 halo(m,[0,0,.291],2.766,2.946,.069,'94704c',84);
 for(const [x,w] of [[2.613,.059],[2.758,.034],[2.917,.031],[3.062,.067]])
  halo(m,[0,0,.331],x,x+w,.076,x>2.9?gold:copper,84);
 for(let i=0;i<42;i++){
  const a=i*pitch,p=(f,d,z=.354)=>radial(zero,a+pitch*f,d,z);
  m.panel([p(-.41,2.626),p(.411,2.625),p(.447,2.325),p(.313,2.299),p(-.412,2.515)],iron,METAL,.291,umber);
  m.panel([p(-.396,2.627,.367),p(.411,2.625,.367),p(.447,2.518,.367)],brass,METAL,.03);
  stud(m,p(0,2.834,.299),.053,iron);
  if(i%2!==0)continue;
  m.panel([p(-.258,2.479,.43),p(.258,2.479,.43),p(.274,3.112,.43),p(-.274,3.112,.43)],copper,METAL,.227,umber);
  for(const r of [2.59,2.986]){
   stud(m,p(0,r,.431),.071,iron,8);
   stud(m,p(0,r,.467),.045,gilt,6);
  }
 }
}
function tooth(m){
 // The back-cut side of each cap meets the pin squarely. The leading
 // facet ramps almost to the point. A white triangle is set into its face.
 const outline=[[-.424,.011,.021],[.419,.011,.021],[.221,1.128,.024]];
 const v=(x,y,z)=>[x,y+3.095,z+.359];
 const q=outline.map(([x,y,z])=>v(x,y,z));
 const back=q.map(p=>shift(p,0,0,-.348));
 const rim=[v(-.399,.043,.124),v(.389,.043,.124),v(.213,1.096,.125)];
 m.join(back,q,umber,METAL);m.fan(back,brass,METAL);
 m.join(q,rim,gilt,METAL);
 const centre=v(.039,.314,.236);
 for(let i=0;i<3;i++)m.tri(rim[i],rim[(i+1)%3],centre,[gold,yellow,'ffc548'][i],METAL);
 const inset=[v(-.221,.151,.236),v(.23,.151,.236),v(.133,.684,.195)];
 m.panel(inset,umber,METAL,.093);
 const f=t=>inset.map(p=>shift(lerp(p,v(.041,.311,.239),t),0,0,.025));
 m.join(inset,f(.083),gilt,METAL);
 m.join(f(.083),f(.327),gesso,ENAMEL);
 m.join(f(.327),f(.372),copper,METAL);
 m.fan(f(.372),sapphire,ENAMEL);
 const chip=v(.047,.298,.268);
 star(m,chip,.062,gilt,copper,6);
 for(const s of sides)stud(m,v(s*.313,.086,.181),.037,gilt);
 jewel(m,v(.18,.869,.164),.035,.059,gilt);
}
function pawl(m){
 m.box([0,0,-.266],[.394,.593,.831],iron,METAL);
 m.panel([[-.146,-.113,.091],[-.014,-.174,.091],[.741,-.39,.091],[.97,-.08,.091],
  [.874,.059,.091],[.41,.148,.091],[.018,.166,.091]],pewter,METAL,.304,iron);
 m.tube([[-.071,-.063,.127],[.397,-.132,.127],[.73,-.227,.127],[.842,-.062,.127]],.028,gold,METAL,6);
 disc(m,[0,0,.201],.202,.184,brass);
 stud(m,[0,0,.217],.11,gilt);
}
export function winder(parent,paint){
 const motor=group(parent,[.14,4.441,-.069]);
 const rim=forge(motor,paint,'Royal spillway · gilded enamel',wheel);
 const axle=group(motor);
 forge(axle,paint,'Forty-two catches',ratchet);
 const paw=forge(motor,paint,'Pawl',pawl,[1.669,.082,.48]);
 const batch=new Forge();tooth(batch);
 const cap=batch.geometry(),teeth=[];
 for(let i=0;i<7;i++){
  const t=new T.Mesh(cap,paint);
  t.name='Ratchet tooth '+(i+1);t.rotation.z=-toothAngle(i);
  axle.add(t);teeth.push(t);
 }
 return function tick(time,reduce,state){
  const t=state.progress||0,act=state.action;
  const end=state.result==='win'||act==='win';
  const seventh=state.turn>=7;
  const hit=act==='boss'||act==='loss'&&seventh;
  const index=state.result==='loss'&&seventh&&!hit?7:clamp((state.turn||1)-1,0,6);
  const step=hit?smooth(.128,.542,t):0;
  const catchAt=hit?smooth(.466,.558,t)*(1-smooth(.557,.873,t)):0;
  const impulse=reduce?0:catchAt*Math.sin((t-.495)*57.15)*.024;
  const stop=act==='win'?1-smooth(.451,.774,t):0;
  const rotation=(index+step)*pitch;
  axle.rotation.z=-rotation+impulse;
  rim.rotation.z=-.5*rotation+impulse*.451;
  paw.rotation.z=-.17+(reduce?0:.257*smooth(.116,.433,t)*(1-smooth(.444,.527,t))*Number(hit)+impulse*2.7);
  for(const [i,p] of teeth.entries()){
   const n=6-i,advanced=clamp(index+step-n);
   const a=toothAngle(i);
   const back=advanced*.188+(end?.097*(1-stop):0);
   p.position.set(...radial(zero,a,-back,-.066*advanced));
  }
  return index+step;
 };
}
