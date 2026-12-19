// Metalwork is stamped into the head batch. The broad face of a stone
// catches reflected light, the reverse is set into its original mounting.
import {Forge,PI,TAU,sin,cos,shift,lerp,tint,blend,zero,METAL,CLOTH,GLAZE,
 gold,gilt,brass,ivory} from './forge.mjs';

const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const wire=(m,points,r,c=gold,mat=METAL,n=4)=>m.tube(points,r,c,mat,n);

// A small cabochon with a raised bezel and folded, alternating petals.
// The same jeweller cuts the river glass, carnelian and green jasper.
export function setting(m,p,r,colour,yaw=0,petals=8){
 const t=new Forge();
 const at=(j,d,z=0)=>[d*cos(j*TAU/petals),d*sin(j*TAU/petals),z];
 t.rod([0,0,-.29],zero,.674,.778,brass,METAL,12);
 t.ring([0,0,.014],.49,.814,gold,METAL,16,'xy');
 for(let i=0;i<petals;i++){
  const a=at(i-.41,.627,.011),b=at(i+.41,.627,.011);
  const tip=at(i,i%2?.917:1.126,.074),centre=at(i,.639,.241);
  t.tri(a,centre,tip,gold,METAL);t.tri(centre,b,tip,gilt,METAL);
 }
 t.rod([0,0,.019],[0,0,.245],.597,.547,brass,METAL,12,false);
 t.ring([0,0,.249],.428,.575,gilt,METAL,16,'xy');
 const top=[0,0,.504];
 for(let j=0;j<8;j++){
  const a=TAU*j/8,b=TAU*(j+1)/8;
  const edge=t=>[cos(t)*.447,sin(t)*.447,.238];
  t.tri(edge(a),edge(b),top,tint(colour,.916+.277*sin(a-.732)),GLAZE);
 }
 t.tri([-.251,.132,.366],[-.088,.094,.461],[-.103,.279,.381],ivory,GLAZE);
 m.stamp(t,p,yaw,r);
}

// Every vane is cupped round a quill. Short clefts break the outer
// contour while the inner fibres keep a continuous rib down the centre.
export function feather(m,base,d,h,bend,wide,palette){
 const P=(u,s)=>{
  const w=Math.pow(Math.max(0,sin(PI*u)),.81)*wide;
  return shift(base,u*d+w*s,u*h-w*s*.36,u*bend-.028*sin(PI*u)+w*(.48-.4*Math.abs(s)));
 };
 const n=23;
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const a=i/n,b=(i+1)/n;
  const cleft=i>1&&i<n-1&&(i+s)%5===0;
  const notch=cleft?.54:1;
  const edge=(t,w)=>P(t+.042*sin(PI*t),s*w);
  const c=tint(palette[s<0?0:1],.88+.105*cos(i*2.6+s));
  if(i===0)m.tri(P(0,0),edge(b,1),P(b,0),c,CLOTH);
  else if(i===n-1)m.tri(P(a,0),edge(a,1),P(1,0),c,CLOTH);
  else{
   m.quad(P(a,0),P(a,s*.482),P(b,s*.482),P(b,0),tint(c,.91),CLOTH);
   m.quad(P(a,s*.482),edge(a,notch),edge(b,1),P(b,s*.482),c,CLOTH);
   if(i%3===1)m.tri(shift(P(a,0),0,0,.00034),shift(edge(a,notch),0,0,.00032),
    shift(P(a+.009,s*.451),0,0,.00051),blend(c,ivory,.529),CLOTH);
  }
 }
 wire(m,row(24,t=>P(t,0)),row(24,t=>.0021-.00197*t),gilt,METAL,5);
}

// Leaves emerge from the raised piping of Ivo's turned-up brim.
export function hatband(m,rim){
 const edge=(a,k)=>{
  const q=lerp(rim(a,2),rim(a,3),k);
  return shift(q,.001*sin(a),.0007,.001*cos(a));
 };
 wire(m,row(56,t=>edge(t*TAU,.851)),.0018,'985125');
 for(let i=0;i<28;i++){
  const a=TAU*i/28;
  const base=edge(a-.099,.21),top=edge(a+.088,.682),mid=edge(a,.478);
  const peak=shift(mid,.0018*sin(a),.0025,.0018*cos(a));
  const left=edge(a-.036,.732),right=edge(a+.037,.142);
  m.tri(base,left,peak,gold,METAL);
  m.tri(left,top,peak,i%2?gilt:'cda34b',METAL);
  m.tri(base,peak,right,'936026',METAL);
  m.tri(peak,top,right,'ba903c',METAL);
 }
}

export function waveComb(m,f){
 const P=(x,y,z)=>f(x,y,z);
 const curve=row(19,t=>P(.084+.034*sin(PI*t),.151+.026*sin(PI*t),.08-.181*t));
 wire(m,curve,.0042,'b77930',METAL,6);
 for(let i=0;i<3;i++){
  const a=curve[3+i*5],tip=P(.124+i*.018,.256-i*.018,.021-i*.041);
  const edge=shift(lerp(a,tip,.49),0,0,.009);
  const ridge=shift(lerp(a,tip,.66),0,.003,.0025);
  m.tri(a,edge,ridge,'137391',GLAZE);
  m.tri(edge,tip,ridge,'a6eaeb',GLAZE);
  wire(m,[a,ridge,tip],[.0027,.0017,.0007],gilt);
 }
}

export function pendant(m,f,s,colour){
 const pos=f(.108,.105,.032);
 const drop=f(.122,.044,.061);
 wire(m,[pos,f(.117,.083,.048),drop],.0016,gilt);
 setting(m,pos,.011,colour,s*.784,6);
 const outline=row(18,t=>{
  const a=t*TAU,r=.013*(1-.42*cos(a));
  return shift(drop,r*sin(a),.021*cos(a),.0011);
 });
 wire(m,outline,.0017,gilt);
 const gem=shift(drop,0,-.009,.003);
 m.lathe(gem,[[-.008,.002],[-.002,.007],[.004,.006],[.019,.001]],
  (j,i)=>i%3?colour:'1688a6',GLAZE,7);
 m.oval(shift(drop,0,-.026),[.0038,.0049,.0039],ivory,METAL,6,3);
}

export function edgeStitch(m,sweep){
 // A single scalloped hem follows the inside turn of Zora's cowl.
 const line=t=>shift(sweep(t,.056),0,0,.0019);
 wire(m,row(48,t=>shift(sweep(t,.074),0,0,.0016)),.0018,gold);
 for(let j=0;j<24;j++){
  const a=(j+.5)/24,p=line(a);
  const l=line(a-.015),r=line(a+.015);
  const top=shift(sweep(a,.008),0,0,.0013);
  const ridge=shift(p,.002*sin(PI*(a-.5)),.0019,.0016);
  m.tri(l,top,ridge,gilt,METAL);
  m.tri(top,r,ridge,'c5792b',METAL);
 }
}
