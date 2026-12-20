// The outer pinions rake back as the wrist rises. The travelling folds are
// carried by real joints so that the trailing edge can pass behind the wrist
// in a side view without slipping off the wing.
import {group,shift,clamp,sin,lerp,front,SCALE,ENAMEL,HORN,METAL} from '../../shrine/forge.mjs';
import {piece,cabochon,vane,sweep,sides,ink,plum,lapis,azure,king,water,
 cyan,mist,ochre,copper,gold,leaf,ruby,pearl,maroon} from './volnya-gold.mjs';

const tips=[
 [3.631,1.409,-.229],[3.491,.699,-.097],[3.355,.138,.025],[3.122,-.407,.126],
 [2.83,-.862,.16],[2.442,-1.23,.145],[2.049,-1.434,.063],[1.621,-1.524,-.093],
 [1.207,-1.618,-.183],[.744,-1.671,-.29],[.289,-1.649,-.383]
];

function shoulder(m,s){
 const p=(x,y,z,r,h)=>[s*x,y,z,r,h];
 sweep(m,[p(-.18,0,0,.37),p(.331,.213,-.021,.39),p(.788,.212,-.119,.36),
  p(1.377,.108,-.181,.244),p(1.709,.259,-.233,.19)],(j,i)=>i%3?lapis:king,SCALE,10,front);
 for(let i=0;i<8;i++){
  const t=i/7;
  const a=[s*(.093+1.323*t),.148+.044*sin(i),-.076*t];
  vane(m,a,shift(a,s*(.291+.649*t),-.721-.293*t,-.776),[s*.044,.247,.954],.248,
   {base:ink,mid:i%2?lapis:water,tip:i%2?king:azure,split:true,bend:[s*.247,-.055,.282],rim:i%2?copper:false});
 }
 for(let i=0;i<6;i++){
  const t=i/5,a=[s*(.128+1.174*t),.214+.12*sin(2.824*t),.249-.302*t];
  vane(m,a,shift(a,s*(.489+.114*t),-.698+.044*sin(i),-.274),[s*.195,.288,.9],.216,
   {mid:i%2?'9a3519':maroon,tip:i%2?copper:gold,base:plum,shaft:i%2?leaf:false,
    bend:[s*.276,-.033,.305],rim:gold});
 }
 for(let i=0;i<5;i++){
  const a=[s*(.161+.243*i),.334+.09*sin(i),.317-.092*i];
  vane(m,a,shift(a,s*.42,-.42,-.238),[s*.236,.496,.87],.17,
   {mid:king,tip:cyan,base:lapis,rim:gold,bend:[s*.142,.089,.294],jewel:lapis});
 }
}

function arm(m,s){
 const q=(x,y,z,r)=>[s*x,y,z,r];
 sweep(m,[q(-.088,-.04,.034,.193),q(.136,.293,-.035,.176),q(.237,.531,-.04,.132),
  q(.378,.741,-.052,.128),q(.624,.935,.068,.181)],(j,i)=>i%3?ochre:copper,SCALE,9,front);
 for(let i=0;i<5;i++){
  const k=i/4,p=[s*(.123+.344*k),.186+.699*k,.09];
  vane(m,p,shift(p,s*(.655+.3*k),-.769+.236*k,-.121),[s*.175,.102,1],.205,
   {base:plum,mid:lapis,tip:i%2?king:azure,shaft:gold,rim:copper,bend:[s*.257,-.038,.171]});
  vane(m,shift(p,0,.01,.095),shift(p,s*.492,-.214,.073),[s*.2,.04,.983],.15,
   {base:ochre,mid:copper,tip:leaf,rim:gold,bend:[s*.096,-.216,.143]});
 }
 const claw=[q(.568,.827,.088,.087),q(.45,1.086,.1,.078),q(.552,1.264,.132,.034),q(.728,1.34,.118,.007)];
 sweep(m,claw,j=>j===1?ochre:j===2?gold:pearl,HORN,7,front);
 cabochon(m,[.608*s,.941,.243],[s*.165,.355,.92],.153,.212,ruby);
}

function flight(m,s,first,last){
 for(let i=first;i<last;i++){
  const t=i/10,tip=tips[i];
  const a=[s*(.969-.932*t),.263-.693*t,.031-.18*t];
  const b=[s*tip[0],tip[1],tip[2]];
  const n=[s*.064,.372-.223*t,.968];
  // Long cut feathers show a reversed indigo underside and an ocellus
  // with an icy centre. The narrower silk vanes join the hand and elbow.
  const bend=i?[s*(.773+.449*t),.546-.943*t,-.083+.093*t]:[s*.3,.013,.162];
  vane(m,a,b,n,.337-.114*t,{base:ink,mid:i%2?'212688':lapis,tip:i%2?'13648b':'1665ac',
   shaft:gold,rim:i%3===0?leaf:copper,bend,split:i!==0,flare:i%3!==1,mat:ENAMEL});
  const p=shift(a,.099*s,.073,.065);
  const c=shift(lerp(a,b,.763),.321*s,.132-.383*t,.147);
  vane(m,p,c,n,.246-.113*t,{base:plum,mid:i%2?azure:king,tip:i%3===0?leaf:cyan,
   bend:[s*.302,.448-.535*t,.067],shaft:i%2?leaf:false,rim:i%2?copper:false,jewel:i%2?water:false});
  if(i===0){
   // The leading pinion is a beaten gold nib. Its upper face is meant
   // to survive the steep view down from the tactical camera.
   vane(m,[s*1.173,.391,.181],b,n,.141,{base:maroon,mid:copper,tip:leaf,rim:leaf,
    bend:[s*.384,-.176,.19],shaft:leaf,jewel:lapis,mat:METAL});
   vane(m,[s*2.39,.682,.209],b,n,.075,{base:water,mid:cyan,tip:mist,rim:leaf,
    bend:[s*.246,-.064,.09],flare:true});
  }
 }
}

function hand(m,s){
 const path=[[s*-.083,-.009,.007,.176],[s*.314,.182,.008,.15],[s*.815,.382,.018,.128],
  [s*1.399,.462,.01,.092],[s*1.997,.476,.016,.063],[s*2.613,.721,-.091,.028],[s*3.411,1.137,-.124,.004]];
 sweep(m,path,j=>j<4?copper:leaf,METAL,9,front);
 for(let i=0;i<9;i++){
  const k=i/8,p=[s*(.017+1.042*k),.027+.414*k,.185];
  const q=shift(p,s*(.484+1.421*k),-.957+.996*k,.047-.173*k);
  vane(m,p,q,[s*.126,.366,.908],.195+.012*sin(i),{base:lapis,mid:i%2?water:azure,
   tip:i%2?king:cyan,shaft:gold,bend:[s*.405,.162,.137],split:true,rim:gold});
 }
 for(let i=0;i<6;i++){
  const k=i/5,p=[s*(.029+1.308*k),.071+.39*k,.285-.11*k];
  vane(m,p,shift(p,s*(.479+.58*k),-.482+.562*k,-.053),[s*.063,.438,.918],.147,
   {base:maroon,mid:copper,tip:leaf,shaft:i%3===2?false:gold,bend:[s*.123,.273,.167],rim:gold});
 }
 // Three small crested talons over the carpals.
 for(let i=0;i<3;i++){
  const p=[s*(.27+.294*i),.154+.102*i,-.023];
  vane(m,p,shift(p,s*(.382+.066*i),.594-.06*i,-.273),[s*.114,.272,.951],.093,
   {base:ochre,mid:gold,tip:mist,bend:[s*-.087,.086,.084],flare:true,rim:leaf});
 }
}

export function wings(parent,paint){
 const hands=sides.map(s=>{
  const id=s<0?'West':'East',shoulderJoint=group(parent),elbow=group(shoulderJoint,[s*1.663,.237,-.226]);
  const wrist=group(elbow,[s*.607,.921,.062]);
  shoulderJoint.name=id+' mantle';elbow.name=id+' elbow';wrist.name=id+' wrist';
  piece(shoulderJoint,paint,id+' scapulars',m=>shoulder(m,s));
  piece(elbow,paint,id+' copper vambrace',m=>arm(m,s));
  piece(wrist,paint,id+' curved hand',m=>hand(m,s));
  const primaries=[[0,3],[3,7],[7,11]].map(([start,end],i)=>
   piece(wrist,paint,id+' flight '+(i+1),m=>flight(m,s,start,end)));
  const tip=[primaries[0],[s*tips[0][0],tips[0][1],tips[0][2]]];
  return {s,shoulderJoint,elbow,wrist,primaries,tip};
 });
 function move({time:t,charge,cry,hit,fall,beat,phase,spread,bank,westStep,eastStep}){
  // Change the stroke, not the elapsed clock. Multiplying a long battle's
  // entire duration by a changing speed would replay hundreds of beats
  // in the short transition to the enraged phase.
  const cycle=t*1.533+.337*phase;
  for(const {s,shoulderJoint,elbow,wrist,primaries} of hands){
   const beat0=beat*sin(cycle+.134*s),beat1=beat*sin(cycle-.638+.134*s),beat2=beat*sin(cycle-1.126+.134*s);
   const lift=(.085+.009*phase)*beat0+.107*charge-.161*cry+.079*hit+s*bank+.198*(s===-1?westStep:eastStep);
   const fold=clamp(1-spread+.23*hit+.942*fall);
   shoulderJoint.position.set(.338+.029*beat0+.095*s,1.522+.073*beat0-.173*hit-.964*fall,-.633+.247*cry);
   shoulderJoint.rotation.set(.122*beat0-.168*charge+.265*fall,s*(.056+.32*fold+.093*charge),s*(lift-.299*fold),'YZX');
   elbow.rotation.set(.102*beat1-.273*hit,s*(-.076+.335*fold),s*(.049*beat1+.282*fold-.089*charge),'ZXY');
   wrist.rotation.set(.073*beat2+.06*cry,s*(.049*beat1+.305*fold),s*(.062*beat2+.11*charge-.148*cry-.719*fold),'ZYX');
   for(const [i,p] of primaries.entries()){
    p.rotation.set(beat*.07*sin(cycle-1.32-.271*i)+.092*charge,s*(.093*fold-.065*cry),
     s*((.013+.011*i)*beat2+.214*fold*i-.034*i*charge-.063*cry));
   }
  }
 }
 return {move,hands};
}
