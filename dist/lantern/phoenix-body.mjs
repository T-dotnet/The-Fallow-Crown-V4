import {group,TAU,sin,cos,clamp,mix,unit,shift,lerp,tint,FUR,GLOW,METAL} from '../shrine/forge.mjs';
import {piece,cabochon,foil,sides,mantle,fire,sun,night,sea,light,gold,brass,lapis} from './phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';
import {streamerTrain} from './phoenix-train.mjs';

const breast=[
 [-.99,.209,.319,0,-.21],[-.802,.508,.56,0,-.185],[-.54,.714,.807,0,-.108],
 [-.227,.812,.916,0,-.061],[.143,.847,.93,0,.016],[.422,.777,.835,0,.102],
 [.656,.653,.715,0,.176],[.841,.466,.533,0,.268],[.947,.325,.354,0,.366]
];
const cape=[
 [-.318,.481,.454,0,-.061],[-.087,.457,.464,0,.078],[.136,.406,.451,0,.109],
 [.364,.322,.369,0,.043],[.614,.272,.293,0,-.019],[.831,.247,.273,0,-.027],
 [1.049,.254,.281,0,.072],[1.218,.283,.267,0,.239],[1.369,.229,.219,0,.374]
];
// Shingled contour feathers follow the varying cross sections of the
// keel and neck. Their tips stand clear of the tier immediately below.
function pelt(m,profile,rows,neck){
 const loc=(row,a,pad)=>{
  const [y,rx,rz,dx=0,dz=0]=profile[row];
  return [(rx+pad)*sin(a)+dx,y,(rz+pad)*cos(a)+dz];
 };
 m.lathe([0,0,0],profile,(j,i)=>tint(neck?'c62213':'831328',.793+.126*sin(1.157*i+2.42*j)),FUR,18,0,.72);
 for(const [row,count,width] of rows){
  for(let i=0;i<count;i++){
   const a=(i+(row%2)*.5)*TAU/count;
   const v=cos(a),s=sin(a),n=unit([s,.063,v]);
   const from=loc(row,a,.038),to=loc(row-2,a+.081*s,neck?.101:.144);
   to[1]-=.073+.049*sin(31*i+row)+.063*v;
   const wing=neck?v>-.35?(v>.67?sun:fire):mantle:v>.28?(v>.69&&row>3?sun:fire):row<5?night:mantle;
   plume(m,from,to,width,n,{...wing,detail:v>.32&&row%2===0?1:0,shaft:i%3!==1||v>.351,seed:i+row,
    bend:[(neck?.061:.104)*s,-.017,(neck?.063:.102)*v],twist:.131*s});
  }
 }
}

function breastplate(m){
 pelt(m,breast,[[2,12,.178],[3,14,.203],[4,15,.215],[5,16,.206],[6,16,.194],[7,15,.178]],false);
 // The pectoral chain drops to an enamel sun over the breastbone.
 const at=(a,h=0,f=0)=>[(.858+f)*sin(a),.531-.379*cos(a)+h,.127+(1.057+f)*cos(a)];
 for(const [h,r,c] of [[-.059,.026,brass],[0,.069,lapis],[.057,.027,gold],[-.058,.017,light]])
  m.tube(Array.from({length:29},(_,i)=>at((i-14)*.104,h,.01)),r,c,METAL,7);
 for(const s of sides)for(let i=1;i<7;i++){
  const t=s*(.191*i+.124);
  const a=at(t,-.043,.048),b=at(t,-.257+.035*i,.086);
  const n=[sin(t),0,cos(t)];
  foil(m,a,b,.064,n,gold);
  if(i<5)cabochon(m,at(t,-.011,.073),n,.053,.065,i%2?'f46711':'0ec0ae');
 }
 const emblem=[0,.072,1.263];
 const ray=(a,r,z)=>shift(emblem,r*sin(a),r*cos(a),z);
 for(let i=0;i<14;i++){
  const t=TAU*i/14;
  foil(m,ray(t,.088,-.019),ray(t,i%2?.211:.277,-.031),.054,[0,0,1],i%2?gold:light);
 }
 cabochon(m,emblem,[0,.072,1],.162,.184,'116771');
 cabochon(m,shift(emblem,0,0,.064),[0,0,1],.056,.086,'82ffe1',GLOW);
 for(const s of sides)for(let i=0;i<3;i++){
  const a=at(s*(.116+.156*i),-.197,.023);
  const b=shift(a,s*(.033+.046*i),-.441+.053*i,-.094);
  plume(m,a,b,.099,[.173*s,0,.985],{...night,shaft:true,seed:i,bend:[0,0,.067]});
 }
}

function ruff(m){
 pelt(m,cape,[[2,13,.162],[3,13,.145],[4,12,.132],[5,11,.109],[6,11,.098],[7,12,.106],[8,12,.106]],true);
 for(const s of sides)for(let i=0;i<6;i++){
  const k=i/5;
  const p=[s*(.193+.142*k),1.162-.947*k,.296-.225*k];
  const b=[s*(.365+.181*k),.602-.792*k,-.401-.175*k];
  plume(m,p,b,.092,[.832*s,.088,.549],{...(i%2?fire:sun),detail:1,shaft:true,seed:i,bend:[.07*s,-.04,.033]});
 }
}

function train(m){
 for(let i=0;i<6;i++){
  const k=i/5,p=[.02+.39*k,.031-.144*k,-.011-.056*k];
  const b=[.16+1.134*k,-.213*k,-3.305+1.302*k**1.57];
  plume(m,p,b,.213+.022*k,[.139,1,0],{...(i%2?night:mantle),detail:2,shaft:true,eye:i===1||i===3||i===5,
   seed:i,bend:[.071+.245*k,.28-.062*k,-.09*k],twist:.116*k});
  const c=[.151+.934*k,.107-.107*k,-2.174+.843*k**1.46];
  plume(m,shift(p,0,.174),c,.226,[0,1,0],{...(i%2?fire:mantle),detail:1,shaft:true,
   seed:i,bend:[.122,.265,-.073]});
 }
 for(let i=0;i<5;i++)plume(m,[.087*i,.259,-.074],[.154*i+.22,.117-i*.027,-1.247+i*.099],.162,[0,1,0],
  {...(i%2?fire:sun),shaft:true,bend:[.061,.165,.02],seed:i});
}
export function body(parent,neck,paint){
 piece(parent,paint,'Heart of the gate',breastplate).scale.set(.82,1,.907);
 piece(neck,paint,'Fire ruff',ruff);
 const tail=group(parent,[0,-.386,-.767]);
 tail.name='Tail';
 const streamers=streamerTrain(tail,paint);
 const west=piece(tail,paint,'Left train',train),east=west.clone();tail.add(east);
 east.name='Right train';west.scale.x=-.856;east.scale.x=.856;
 const axis=piece(tail,paint,'Golden streamer',m=>{
  for(let i=0;i<3;i++)plume(m,[0,.368-.161*i,-.144],[0,.21-.123*i,-1.309-i*1.185],.196,[0,1,0],{
   ...(i===2?sea:i?fire:sun),detail:2,eye:i===2,shaft:true,bend:[0,.383-.087*i,0],seed:i});
 });
 return (t,state,pitch)=>{
  const {flight,dive,spread,fall,cry,cycle,beat}=state;
  const splay=clamp(spread*.55+flight*.45-.642*dive+.2*cry);
  const sway=sin(1.31*t)*.056+flight*beat*.139*sin(cycle-1.1);
  tail.rotation.set(-pitch+mix(-.418,-.109,flight)+.215*fall+.061*cry+sway*.641,sway*.627,.14*sway,'YXZ');
  tail.scale.set(.81+.209*splay,1,.736+.277*flight+.021*spread-.146*fall);
  west.rotation.y=splay*.203;east.rotation.y=-splay*.203;
  axis.scale.z=1+.157*flight+.015*sin(t*1.274);
  axis.rotation.x=.031*sin(t*1.174)-.056*flight*beat*cos(cycle);
  streamers(t,state);
 };
}
