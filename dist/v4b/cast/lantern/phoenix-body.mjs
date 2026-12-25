// The phoenix's body, remodelled: a deep keel, a slender neck and close,
// layered plumage. Joints, jewels and movement are the game's own.
import {group,PI,TAU,sin,cos,clamp,mix,unit,shift,tint,FUR,GLOW,METAL} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {piece,cabochon,foil,sides,mantle,fire,sun,night,sea,light,gold,brass,lapis} from '../../../lantern/phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';
import {streamerTrain} from './phoenix-train.mjs';

const breast=[
 [-1.42,.09,.11,0,-.10],[-1.14,.23,.27,0,-.08],[-.80,.37,.42,0,-.05],[-.42,.51,.57,0,0],
 [-.05,.62,.70,0,.04],[.28,.67,.75,0,.07],[.55,.61,.65,0,.10],[.79,.45,.48,0,.14],[.98,.32,.34,0,.18]
];
// A swan's curve: forward from the breast, back, then forward to the head.
const cape=[
 [-.34,.44,.44,0,-.02],[-.10,.37,.40,0,.10],[.16,.285,.32,0,.17],[.42,.225,.255,0,.15],[.68,.190,.215,0,.06],
 [.94,.170,.195,0,-.04],[1.20,.165,.190,0,-.06],[1.44,.180,.205,0,.04],[1.62,.205,.215,0,.20],[1.76,.175,.17,0,.36]
];
const few=mobileDisplay()?.62:1;
const jitter=(i,j)=>{const x=sin(i*12.99+j*78.23)*43758.5;return x-Math.floor(x)-.5};
const ember={base:'7d1226',mid:'d62a16',tip:'ff8a1e'},amber={base:'b5201a',mid:'ff6a14',tip:'ffc744'};
const wine={base:'3d1030',mid:'7c1630',tip:'c42a1c'};
// Shingled contour feathers. Every tier is offset by half a feather and lies
// over the one below it, small and bright on the throat, long on the flanks.
function pelt(m,profile,{tiers,from,to,size,wide,neck}){
 const at=(u,a,pad)=>{
  const f=clamp(u)*(profile.length-1),i=Math.min(profile.length-2,Math.floor(f)),k=f-i;
  const [y,rx,rz,dx,dz]=profile[i].map((v,n)=>mix(v,profile[i+1][n],k));
  return [(rx+pad)*sin(a)+dx,y,(rz+pad)*cos(a)+dz];
 };
 m.lathe([0,0,0],profile,(j,i)=>tint(neck?'c62213':'831328',.793+.126*sin(1.157*i+2.42*j)),FUR,22,0,.72);
 const rows=Math.round(tiers*(few<1?.8:1));
 for(let r=0;r<rows;r++){
  const k=r/(rows-1),u=mix(from,to,k),ring=at(u,PI/2,0)[0]+at(u,0,0)[2]-at(u,PI,0)[2]*.5;
  const n=Math.max(9,Math.round(few*TAU*ring*.62/(wide*(1.16-.38*k))));
  for(let i=0;i<n;i++){
   const a=(i+(r%2)*.5)*TAU/n,j=jitter(i,r),s=sin(a),v=cos(a);
   const long=size*(1.14-.42*k)*(1+.16*j)*(neck?1:1+.22*(1-v)*.5);
   const p=at(u,a,.018),f=clamp(u-long/(profile.at(-1)[0]-profile[0][0]));
   const q=at(f,a+.07*s+.05*j,(neck?.060:.085)+.03*j);
   if(u-f<.04)q[1]-=long*.6;
   const tone=neck?(v>.55?(i%3?sun:amber):v>-.2?(i%2?amber:fire):i%2?ember:mantle):
    k<.24?(i%3?wine:night):v>.42?(k>.58?(i%3?amber:sun):i%2?ember:fire):v>-.1?(i%2?ember:mantle):i%3?mantle:wine;
   plume(m,p,q,wide*(1.16-.38*k)*(1+.14*j),unit([s,.06+.04*j,v]),{...tone,shaft:(i+r)%4===0,detail:few===1&&v>.2&&(i+r)%5===0?1:0,
    seed:i+r*7,bend:[.045*s,-.01,.045*v],twist:.10*s+.12*j});
  }
 }
}

function breastplate(m){
 pelt(m,breast,{tiers:15,from:.10,to:.97,size:.44,wide:.098});
 // The pectoral chain drops to an enamel sun over the breastbone.
 const at=(a,h=0,f=0)=>[(.70+f)*sin(a),.60-.42*cos(a)+h,.06+(.865+f)*cos(a)];
 for(const [h,r,c] of [[-.059,.026,brass],[0,.069,lapis],[.057,.027,gold],[-.058,.017,light]])
  m.tube(Array.from({length:29},(_,i)=>at((i-14)*.104,h,.01)),r,c,METAL,7);
 for(const s of sides)for(let i=1;i<7;i++){
  const t=s*(.191*i+.124);
  const a=at(t,-.043,.048),b=at(t,-.257+.035*i,.086);
  const n=[sin(t),0,cos(t)];
  foil(m,a,b,.064,n,gold);
  if(i<5)cabochon(m,at(t,-.011,.073),n,.053,.065,i%2?'f46711':'0ec0ae');
 }
 const emblem=[0,.10,1.02];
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
 pelt(m,cape,{tiers:15,from:.16,to:.98,size:.46,wide:.058,neck:true});
 for(const s of sides)for(let i=0;i<6;i++){
  const k=i/5;
  const p=[s*(.16+.15*k),1.20-1.05*k,.02+.08*k];
  const b=[s*(.27+.21*k),.52-.80*k,-.34-.20*k];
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
 piece(parent,paint,'Heart of the gate',breastplate).scale.set(.88,1,.92);
 piece(neck,paint,'Fire ruff',ruff);
 const tail=group(parent,[0,-.92,-.24]);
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
