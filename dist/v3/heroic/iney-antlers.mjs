import {TAU,sin,cos,shift,add,sub,mul,lerp,unit,cross,front,up,zero,smooth,rng,GLOW,HORN,GLAZE,
 ENAMEL,METAL,gold,gilt} from '../../shrine/forge.mjs';
import {joint,batch,rose,bell,sleeve,hoop,line,pair,slate,iris,lapis,rich,red,edge,ice,cyan} from './iney-craft.mjs';

const tones=['176b9f','1094b3','51cdd3','b8f5fb','409cca','114879','082f51','0a6792','73bddb'];
// The cross-section twists with the beam. Split the larger ice faces
// diagonally. A silver thread follows the actual high edge of each tine.
function branch(m,points,widths,main=false){
 const rows=[],faces=9;
 for(let i=0;i<points.length-1;i++){
  const p=points[i],w=widths[i];
  const d=unit(sub(points[i+1],points[Math.max(0,i-1)]));
  const across=unit(cross(front,d)),toward=unit(cross(d,across));
  const angle=.29+.158*sin(1.11*i+p[2]);
  const contour=hoop(faces,(a,k)=>{
   const f=w*(k===2?1.18:k===5?.77:1);
   return add(p,add(mul(across,cos(a+angle)*f),mul(toward,sin(a+angle)*f*.866)));
  });
  rows.push(contour);
 }
 m.fan(rows[0],lapis,HORN,points[0]);
 for(let i=0;i<rows.length;i++){
  const a=rows[i],b=rows[i+1];
  for(let j=0;j<faces;j++){
   const k=(j+1)%faces,col=tones[j];
   if(!b){m.tri(a[j],a[k],points.at(-1),j<4?ice:col,j<3?GLOW:GLAZE);continue}
   m.tri(a[j],a[k],b[j],col,j===2?GLOW:GLAZE);
   m.tri(a[k],b[j],b[k],j===2?cyan:j===1?'69dcf4':tones[(j+(i%3===0?1:0))%faces],j===1?GLOW:GLAZE);
  }
  if(b&&main){
   m.rod(a[1],b[1],widths[i]*.139,widths[i+1]*.135,rich,METAL,5,false);
   m.rod(a[3],b[3],widths[i]*.107,widths[i+1]*.104,gilt,METAL,5,false);
  }
 }
}

// Layers of rising branches. Each secondary tine starts inside a cut
// of the main beam. The silhouettes use the sky as their negative space.
const beams=[
 [[.432,.753,-.19,.176],[.604,.984,-.249,.188],[.919,1.123,-.385,.201],[1.271,1.192,-.524,.219],
  [1.681,1.237,-.487,.207],[2.102,1.399,-.346,.194],[2.538,1.757,-.193,.174],
  [2.858,2.211,-.216,.143],[3.068,2.743,-.268,.091],[3.159,3.257,-.22,.066],[3.102,3.723,-.16]],
 [[.601,.958,-.249,.111],[.519,1.321,.014,.078],[.282,1.641,.226,.041],[.257,1.918,.314]],
 [[.894,1.126,-.362,.136],[1.067,1.627,-.565,.129],[1.105,2.164,-.728,.094],
  [.911,2.678,-.708,.067],[.941,3.213,-.566]],
 [[1.111,2.058,-.683,.079],[1.398,2.39,-.627,.061],[1.439,2.824,-.557]],
 [[.956,2.526,-.7,.046],[.644,2.717,-.81,.031],[.477,2.991,-.827]],
 [[1.426,1.216,-.502,.161],[1.804,1.728,-.686,.144],[1.977,2.291,-.857,.119],
  [1.833,2.811,-.892,.108],[1.887,3.293,-.776,.084],[2.024,3.687,-.738,.049],[1.932,4.157,-.59]],
 [[1.85,2.78,-.878,.089],[1.631,3.089,-.73,.064],[1.386,3.273,-.603,.041],[1.343,3.622,-.563]],
 [[1.882,3.237,-.769,.067],[2.206,3.465,-.836,.051],[2.391,3.896,-.869]],
 [[2.159,1.433,-.344,.109],[2.406,2.068,.068,.084],[2.332,2.62,.324,.054],[2.473,3.071,.39]],
 [[2.342,2.507,.271,.063],[2.502,2.744,.438,.037],[2.649,2.937,.517]],
 [[2.527,1.753,-.171,.113],[3.014,1.726,-.117,.106],[3.509,1.916,.061,.092],
  [3.986,2.233,.178,.057],[4.269,2.67,.132]],
 [[3.52,1.93,.079,.075],[3.699,2.349,.121,.043],[3.621,2.633,.279]],
 [[2.989,2.548,-.265,.088],[3.542,2.83,-.264,.079],[3.775,3.178,-.174,.048],[3.821,3.656,-.118]],
 [[3.591,2.916,-.23,.049],[3.899,3.055,-.117,.034],[4.156,3.363,-.069]],
 [[3.131,3.099,-.22,.061],[2.875,3.363,-.239,.04],[2.793,3.677,-.344]]
];
const socket=[.442,.773,-.205];
const tip=(s,p)=>[s*(p[0]-socket[0]),p[1]-socket[1],p[2]-socket[2]];

function lancet(m,s,x,y,w,h,z){
 const P=(u,v,d=0)=>tip(s,[x+u*w,y+v*h,z+d]);
 for(const d of pair){
  const rail=[P(d,0),P(d,.51),P(d*.919,.721),P(d*.61,.904),P(0,1.041)];
  m.tube(rail,.029,gold,METAL,6);
  m.tube([P(d*.885,0,.022),P(d*.82,.54,.022),P(d*.61,.737,.022),P(0,.914,.022)],
   .015,gilt,METAL,5);
  m.tri(P(d,.15),P(d,.566),P(d*.657,.357),lapis,GLAZE);
  m.rod(P(d*.866,0),P(d*.866,.319),.052,.014,rich,METAL,6);
 }
 const p=P(0,.493,.012);
 m.ring(p,.204*w,.54*w,lapis,GLAZE,16,'xy');
 rose(m,shift(p,0,0,.017),w*.575,7);
 m.rod(P(0,.95),P(0,.659),.014,.016,gilt,METAL,5);
 m.rod(P(0,.298),P(0,.052),.017,.041,rich,METAL,5);
}

function cathedral(m,s){
 const r=rng(s<0?4433:6617);
 for(let i=0;i<beams.length;i++){
  const curve=beams[i];
  const points=curve.map((p,j)=>{
   const base=tip(s,p);
   return !j||i===0?base:shift(base,r(-.032,.032),r(-.033,.033),r(-.067,.067));
  });
  branch(m,points,curve.map(p=>p[3]||0),i===0||i===5);
 }
 const p=(x,y,z)=>tip(s,[x,y,z]);
 // Enamel lancets hang between the icy forks.
 lancet(m,s,1.443,1.279,.339,.926,-.413);
 lancet(m,s,2.614,1.968,.199,.604,-.019);
 for(const [x,y,z,axis,r,w] of [
  [.652,.979,-.257,[.803*s,.472,-.262],.206,.174],
  [1.226,1.199,-.512,[.943*s,.169,-.056],.235,.169],
  [2.049,1.373,-.362,[.733*s,.465,.26],.21,.198],
  [2.823,2.151,-.204,[.462*s,.938,-.048],.157,.143],
  [1.902,2.578,-.874,[-.212*s,.87,.027],.123,.111]
 ])sleeve(m,p(x,y,z),axis,r,w);
 const seal=p(2.093,1.451,-.159);
 m.oval(seal,[.261,.251,.086],rich,METAL,16,5);
 rose(m,shift(seal,0,0,.069),.251,10);
 // Two garlands wrap around the lower beams. The chains arc downward
 // between fixings. Their chimes sit on independent gimbals.
 for(const [a,b,sag] of [
  [[.772,1.037,-.162],[2.11,1.352,-.121],.306],
  [[2.11,1.352,-.171],[3.503,1.927,.133],.252],
  [[2.521,1.764,.031],[3.971,2.229,.223],.37]
 ]){
  const thread=line(14,u=>shift(lerp(tip(s,a),tip(s,b),u),0,-sag*4*u*(1-u),.021));
  m.tube(thread,.013,gold,METAL,5);
  for(let i=1;i<14;i++){
   const q=thread[i];
   m.oval(q,[.024,.032,.024],i%4?gilt:red,i%4?METAL:ENAMEL,5,3);
  }
 }
 // The icicles follow gravity, breaking up the broad lower arc.
 for(let i=0;i<13;i++){
  const u=r(),P=u<.5?p(1.121+u*1.17,1.12,-.419):p(3.022+1.178*(u-.5),1.713+.277*(u-.5),.03);
  const a=r(.117,.347);
  m.rod(P,shift(P,0,-a),.03,0,i%3?cyan:ice,i%3?GLAZE:GLOW,5);
 }
}

export function antlers(head,paint){
 const horns=pair.map(s=>{
  const id=s<0?'left':'right';
  const base=[socket[0]*s,socket[1],socket[2]];
  batch(head,paint,id+' burr',m=>{
   const a=[s*.318,.37,-.148],b=[s*.366,.616,-.197],c=shift(base,0,.027,-.015);
   m.tube([a,b,c],[.184,.152,.117],slate,HORN,12,true);
   sleeve(m,b,sub(c,a),.178,.207);
   for(let j=0;j<7;j++){
    const p=shift(b,.161*sin(j*TAU/7),.02,.148*cos(j*TAU/7));
    m.rod(p,shift(p,s*.069,.142,.003),.027,.007,gilt,METAL,6);
   }
  });
  const horn=joint(head,id+' crown',base);
  batch(horn,paint,id+' cathedral of ice',m=>cathedral(m,s));
  const chimes=[
   [1.409,.877,-.163,.251,.204],[2.11,1.224,-.095,.346,.469],
   [2.863,1.407,.012,.194,.327],[3.503,1.857,.106,.251,.475]
  ].map(([x,y,z,k,ll],j)=>batch(horn,paint,id+' chime '+j,m=>{
   m.rod(zero,[0,-ll,0],.014,.014,gold,METAL,5);
   for(let i=0;i<4;i++)m.oval([0,-ll*(i+.33)/4,0],[.03,.041,.03],i%2?iris:gilt,
    i%2?ENAMEL:METAL,6,3);
   bell(m,[0,-ll,0],k,j===1?red:lapis);
  },tip(s,[x,y,z])));
  return {id,s,horn,base,chimes,seal:tip(s,[2.093,1.453,-.018]),
   tip:tip(s,[3.967,2.217,.239]),stars:[3,7,10,12,14].map(i=>tip(s,beams[i].at(-1)))};
 });
 function pose(time,{still,step,hit,sweep,bow,cry,left,right,fall,shiver}){
  for(const entry of horns){
   const {s,horn,base,chimes}=entry;
   const crack=s<0?left:right;
   horn.visible=crack<1;
   horn.position.set(base[0]+s*(.53*crack),base[1]-.792*crack**2,base[2]+.272*crack);
   horn.rotation.set(.133*crack,.204*s*crack,-s*(.413*crack+.139*shiver+.056*hit));
   horn.scale.setScalar(Math.max(.001,1-smooth(.476,.988,crack)));
   for(const [i,link] of chimes.entries()){
    const k=still?0:1;
    const pendulum=sin(time*(3.28+i*.38)+i+s*.604);
    link.rotation.set(-.714*bow+.179*cry+.123*k*pendulum,
     i*.521+.337*step,-.317*sweep+.27*shiver+.259*hit+.101*k*pendulum+s*fall*.477);
   }
  }
 }
 return {horns,pose};
}
