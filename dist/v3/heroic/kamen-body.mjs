// The King's mantle is the quarry itself. Tiny glowing furnaces and
// crenellations on the pauldrons give scale to the cliffs over his ribs.
import {PI,TAU,sin,cos,zero,arc,shift,lerp,tint,Forge,ENAMEL,STEEL,BROCADE,GLOW,METAL} from '../../shrine/forge.mjs';
import {piece,path,polar,halo,jewel,blade,ridge,rivet,fissure,chain,sides,iron,basalt,
 slate,ash,brass,gold,leaf,bone,bole,red,lapis,peacock,turquoise,coal,flame,sun,spark} from './kamen-craft.mjs';

function furnace(m,s){
 const p=(x,y,z)=>[x*s,y,z];
 m.lathe(zero,[[-.64,.71,.712],[-.452,1.119,.996],[-.175,1.25,1.194],[.254,1.15,1.109],
  [.593,.874,.843],[.667,.539,.613]],(j,i)=>j<2?basalt:i%3?'384157':slate,STEEL,14);
 // Scales of the lower fringe.
 for(let i=0;i<13;i++){
  const a=i*TAU/13;
  const at=(d,r,y)=>[sin(a+d)*r,y,cos(a+d)*r*.901];
  const points=[at(0,1.24,.036),at(-.263,1.212,-.193),at(-.199,1.222,-.489),
   at(0,1.356,-.838),at(.199,1.222,-.489),at(.263,1.212,-.193)];
  const centre=at(0,1.422,-.287);
  m.join(points,points.map(q=>lerp(q,centre,.193)),gold,METAL);
  m.fan(points.map(q=>lerp(q,centre,.193)),i%2?lapis:peacock,ENAMEL,centre);
  m.rod(at(0,1.343,-.37),at(0,1.448,-.253),.119,.054,leaf,METAL,5);
 }
 m.lathe(zero,[[-.188,1.254,1.188],[-.117,1.287,1.225],[.013,1.262,1.193],[.105,1.217,1.178]],
  j=>[brass,gold,leaf][j],METAL,16);
 m.lathe(zero,[[.079,1.163,1.141],[.218,1.256,1.174],[.433,1.137,1.123],[.618,.977,.894]],
  (j,i)=>j===1?(i%2?red:bole):lapis,BROCADE,16);
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  const start=[1.257*sin(a),.214,1.188*cos(a)],end=[.981*sin(a),.634,.911*cos(a)];
  m.rod(start,end,.049,.028,i%2?gold:leaf,METAL,5);
 }
 // The smoking chimney is the King's broken basalt, bound in brass.
 for(let i=0;i<7;i++){
  const a=i*TAU/7,q=arc([s*.096,.564,0],a,.617);
  const h=.173+.119*(1-cos(a))+.084*sin(4.21*i+s);
  m.lathe(q,[[-.152,.299],[.081,.309],[h,.264,sin(a)*.024+.237,.07*sin(a),.068*cos(a)]],
   (j,k)=>j===0?iron:k%3?slate:basalt,STEEL,6,i);
  m.lathe(q,[[.023,.307],[.078,.313],[.112,.294]],j=>j?leaf:brass,METAL,6,i);
 }
 const hearth=p(.088,.633,-.101);
 m.lathe(hearth,[[-.052,.459],[.086,.57],[.199,.566],[.24,.461]],j=>j===1?gold:brass,METAL,12);
 m.lathe(hearth,[[.237,.417],[.262,.406],[.293,.33]],flame,GLOW,12);
 for(let i=0;i<7;i++){
  const a=i*TAU/7,r=arc(hearth,a,.234,.241);
  m.rod(r,shift(r,s*.088,.078+.174*(.5+.5*cos(i*2.589)),.073*cos(a)),.154,0,i%3?flame:sun,GLOW,5);
 }
 const seal=p(.17,.067,1.241);
 halo(m,seal,.442,.106,.176,leaf,METAL,16);
 jewel(m,shift(seal,0,0,.033),.34,.34,lapis,ENAMEL,12);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  blade(m,polar(seal,a,.063,.193),polar(seal,a,i%2?.294:.359,.166),.055,.046,gold,METAL,leaf);
 }
 jewel(m,shift(seal,0,0,.246),.104,.104,turquoise,GLOW,6);
}

function mantle(m){
 m.lathe(zero,[[-2.228,1.237,.816],[-.321,1.393,.913],[.435,1.424,1.052],[1.283,1.879,1.166],
  [2.256,2.182,1.16],[2.78,1.886,1.269],[3.16,1.18,.844],[3.427,.866,.78]],
  (j,i)=>tint(basalt,.64+.072*((i+j)%6)),STEEL,16);
 // Folds of deep vermilion brocade cut with two borders of gold.
 const folds=m.lathe([0,0,-.584],[[-2.437,2.539,1.323],[-.259,2.361,1.22],
  [1.681,2.256,1.08],[2.812,1.936,1.023],[3.227,.936,.852]],(j,i)=>i%2?bole:red,BROCADE,30,0,.1,
  ([x,y,z],a,i,j)=>[x*(i%2?1.073:1),y+(j===0?.178*cos(6*a):0),z*(i%2?1.124:1)]);
 for(const i of [1,3]){
  const path=folds[i];
  m.tube([...path,path[0]],i===1?.051:.064,gold,METAL,5);
 }
 for(let i=0;i<11;i++){
  const a=(i-5)*.291;
  const p=(w,h)=>[(1.66+w)*sin(a),h,(1.02+.5*w)*cos(a)];
  m.rod(p(-.426,-2.783),p(-.157,.648+.488*sin(i*3.47)),.293,.311,i%3?iron:slate,STEEL,6);
  m.rod(p(-.266,-.586),p(-.263,-.437),.329,.323,i%3?gold:brass,METAL,6);
 }
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  const pauldron=new Forge();
  furnace(pauldron,s);
  m.stamp(pauldron,p(2.121,2.334,.049),s*.231,1,.051,-s*.158);
  // Behind the stole, several broken ribs of light trace a fissure to the core.
  for(let i=0;i<5;i++){
   const k=i*.22,x=.482+.254*i;
   const a=p(x,2.851-.056*i,1.204-.316*k);
   const b=p(x*1.107,-.36+.356*i,1.148-.599*k);
   blade(m,a,b,.327,.282,i%2?slate:iron,STEEL,ash,.139*s);
  }
  fissure(m,[p(.515,.509,1.317),p(.78,.745,1.332),p(1.047,.688,1.248),
   p(1.136,1.01,1.264),p(1.334,1.132,1.222),p(1.667,1.088,1.163),p(1.93,1.414,1.15)],.058);
  fissure(m,[p(.977,1.877,1.396),p(1.087,1.709,1.416),p(.992,1.592,1.418),
   p(1.319,1.368,1.308),p(1.339,1.104,1.259)],.041);
  const line=path(11,t=>p(.21+1.619*t,1.875+.232*t+.806*t*t,1.37-.213*t*t));
  m.tube(line,.203,bole,BROCADE,7);
  for(const w of sides)m.tube(line.map(q=>shift(q,s*.14*w,-.127*w,.096)),.041,gold,METAL,5);
  for(let i=1;i<10;i+=2){
   jewel(m,shift(line[i],0,0,.224),.096,.113,i%3===0?turquoise:gold,i%3===0?GLOW:METAL,6);
  }
  chain(m,p(2.196,2.31,1.312),p(.972,1.648,1.491),.464,10,.093);
  chain(m,p(2.196,2.231,1.28),p(.684,1.33,1.594),.479,12,.088);
  chain(m,p(1.622,1.233,1.287),p(.537,.897,1.494),.584,10,.091);
 }
}

export const heart=[0,1.18,1.374];
function reliquary(m){
 halo(m,zero,.946,.279,.398,brass,METAL,24);
 halo(m,[0,0,.072],.912,.177,.125,lapis,ENAMEL,24);
 for(const r of [.942,.746])halo(m,[0,0,.112],r,.038,.045,leaf,METAL,24);
 for(let i=0;i<24;i++){
  const a=i*PI/12;
  rivet(m,polar(zero,a,.799,.112),.059,i%3?gold:bone);
  blade(m,polar(zero,a,.851,.103),polar(zero,a,i%3?.998:1.168,.14),.069,.059,
   gold,METAL,leaf);
 }
 jewel(m,zero,.711,.711,coal,GLOW,16);
 jewel(m,[0,0,.221],.545,.549,flame,GLOW,12);
 jewel(m,[0,0,.351],.395,.432,sun,GLOW,12);
 jewel(m,[0,0,.516],.224,.305,spark,GLOW);
}

function door(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const arc=path(9,t=>polar(zero,s*PI*t,.708,.37));
 const seam=[[0,-.718],[-.102,-.461],[.053,-.216],[-.129,.134],[.093,.393],[-.089,.53],[0,.713]]
  .map(([x,y])=>[x+s*.021,y,.64-.174*Math.abs(y)]);
 const line=[...arc,...seam];
 const center=p(.391,.027,.692);
 ridge(m,line,center,basalt,STEEL,gold,.271,.112);
 m.tube(seam,.021,flame,GLOW,5);
 for(let i=1;i<9;i++){
  blade(m,p(.281,.443*cos(i*PI/9),.684),polar(zero,i*s*PI/9,.659,.526),.079,.054,lapis,ENAMEL,gold);
 }
 jewel(m,p(.284,.041,.729),.152,.243,turquoise,GLOW);
}

export function body(parent,paint){
 const torso=piece(parent,paint,'The mountain mantle',zero,mantle);
 const core=piece(parent,paint,'The first furnace',heart,reliquary);
 const doors=sides.map(s=>piece(parent,paint,'The two seals · '+s,heart,m=>door(m,s)));
 return {torso,core,doors};
}
