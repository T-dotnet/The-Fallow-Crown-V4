import {group,PI,mix,smooth,cos,sin,shift,tint,METAL,FUR,HORN,SCALE} from '../shrine/forge.mjs';
import {sides,piece,sweep,cabochon,mantle,fire,night,gold,light,brass} from './phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';

// The large upper leg is feathered to the hock. A long, plated
// tarsometatarsus and four opposable toes carry the weight below it.
function thigh(m){
 m.lathe([0,0,0],[[-.746,.099,.114],[-.594,.182,.204],[-.398,.269,.31],
  [-.219,.296,.337],[.064,.265,.289],[.197,.143,.151]],'7e1726',FUR,12,0,.72);
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  const a=2*PI*(i+.5*j)/9,c=cos(a),s=sin(a);
  const p=[s*(.214+j*.043),-.237+j*.185,c*(.331+j*.015)];
  const b=[s*(.206+.083*j),-.752+.176*j+.03*c,c*(.254+.073*j)];
  plume(m,p,b,.119,[s,0,c],{...(c<-.28?night:j?fire:mantle),shaft:c>-.15,seed:i,bend:[s*.074,0,c*.076]});
 }
}

function shin(m){
 m.lathe([0,0,0],[[-.515,.059,.072],[-.445,.096,.101],[-.36,.083,.088],
  [-.289,.09,.087],[-.118,.097,.1],[-.023,.128,.119],[.06,.112,.093]],
  (j,i)=>i%3?'b5671b':'da7e21',SCALE,10,0,.25);
 for(let i=0;i<6;i++){
  const y=-.384+.061*i,z=.081+.005*i;
  sweep(m,[[-.065,y+.031,z*.594,.021],[0,y,z,.019],[.071,y+.031,z*.604,.021]],i%2?gold:light,METAL,5,[0,1,0]);
 }
 m.lathe([0,-.11,0],[[-.081,.106],[-.064,.122],[-.046,.117],[.016,.119],[.031,.135],[.049,.124]],
  j=>[brass,light,'126473',gold,light][j],METAL,12);
 cabochon(m,[0,-.127,.12],[0,0,1],.049,.071,'dd3311');
}

function digit(m,theta,d){
 const s=sin(theta),c=cos(theta);
 const row=(t,y,w,r=w)=>[s*d*t,y,c*d*t,w,r];
 const front=theta<2;
 sweep(m,[row(.01,-.048,.074),row(.234,-.079,.08),row(.43,-.086,.068),row(.555,-.072,.071),
  row(.66,-.075,.061),row(.771,-.055,.072),row(.812,-.052,.06)],
  (j,i)=>i===3||i===4?'87431b':j%2?'de791b':'c05b19',SCALE,8,[c,0,-s]);
 for(const t of [.31,.51,.713]){
  const point=row(t,-.011,.021).slice(0,3);
  const across=k=>shift(point,k*c,-.038,-k*s);
  m.tube([across(-.066),point,across(.066)],[.009,.018,.011],light,METAL,5);
 }
 const h=front?1:.937;
 sweep(m,[row(.746,-.038,.062),row(.816,-.012,.059),row(.889,-.018,.05),
  row(.964,-.056,.038),row(1,-.107,.026),row(1.009,-.149,.014),row(.989,-.189*h,.0014)],
  (j,i)=>tint(j>=6?'5b231a':j===5?brass:j===4?gold:light,.802+.213*sin(i)),HORN,8,[c,0,-s]);
}
function foot(m){
 m.oval([0,-.044,.023],[.147,.111,.188],'aa541c',SCALE,11,6,.66);
 digit(m,3.3,.472);
}
function talons(m){
 digit(m,-.518,.625);
 digit(m,-.016,.754);
 digit(m,.505,.62);
}
export function feet(root,paint){
 const parts=[];
 for(const s of sides){
  const pivot=group(root);pivot.scale.x=s;
  const leg=[thigh,shin,foot,talons].map((build,i)=>{
   const node=s<0?piece(pivot,paint,build.name,build):parts[0].leg[i].clone();
   if(s>0)pivot.add(node);
   node.name=(s<0?'Left ':'Right ')+build.name;
   return node;
  });
  parts.push({s,leg});
 }
 return (t,{flight,dive,fall,cycle,beat})=>{
  for(const {s,leg} of parts){
   const [upper,lower,palm,claws]=leg;
   const rake=smooth(.552,.917,dive+.035*s)*flight;
   const tucked=flight-rake;
   const step=.068*s*tucked*beat*sin(cycle-.712);
   const swing=.241+.627*tucked-1.129*rake+step;
   const bend=-.448+2.523*tucked-.439*rake+step;
   const lift=.278*sin(PI*flight);
   upper.scale.set(.847,1,.911);
   upper.position.set(.414+.143*rake,1.309+.156*flight+lift-.232*fall,-.04-.264*tucked+.339*rake);
   upper.rotation.x=swing;
   lower.position.copy(upper.position);
   lower.position.y-=.713*cos(swing)-.072*fall;
   lower.position.z-=.713*sin(swing)+.132*fall;
   lower.rotation.x=bend;
   // Fit the resting hock to the ground once, without dividing by the
   // live angle as the shank passes through horizontal on the upstroke.
   const length=mix((1.309-.16*fall-.713*cos(.241)-.1895)/cos(.448),.472,flight);
   lower.scale.y=length/.472;
   palm.position.copy(lower.position);
   palm.position.y-=length*cos(bend);
   palm.position.z-=length*sin(bend);
   palm.rotation.x=-.65*tucked+.341*rake;
   claws.position.copy(palm.position);
   claws.rotation.x=2.39*smooth(.31,.96,tucked)+.458*rake;
   claws.scale.x=1-.38*tucked+.31*rake;
  }
 };
}
