// The phoenix's wings, refeathered. The skeleton, folding and flapping are the
// game's own; the covering is laid as a real wing is, in shingled tiers from
// small scales on the leading edge down to the long flight quills.
import {Vector3,Quaternion,Euler} from '../../../shrine/vendor/three.module.min.js';
import {Forge,group,shift,PI,cos,sin,mix,smooth,clamp,FUR,METAL,GLOW} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {plume} from './phoenix-plume.mjs';
import {piece,sweep,cabochon,foil,sides,mantle,fire,sun,night,gold,light,brass} from '../../../lantern/phoenix-gold.mjs';

const upper=.916,lower=1.104,dorsal=[0,1,0],few=mobileDisplay()?.62:1;
// Longer in proportion than the game's bird: she should look able to fly.
const breadth=1.26;
const count=n=>Math.max(4,Math.round(n*few));
const jitter=(i,j)=>{const x=Math.sin(i*12.99+j*78.23)*43758.5;return x-Math.floor(x)-.5};
const coal={base:'6c1228',mid:'8a192b',tip:'321531'};
const ember={base:'7d1226',mid:'d62a16',tip:'ff8a1e'};
const amber={base:'b5201a',mid:'ff6a14',tip:'ffc744'};

// Tiers: start and reach behind the edge, lift off the arm, breadth, colours.
const tiers=[
 {n:13,z:-.10,reach:.98,h:.50,w:.112,tones:[mantle,ember],shaft:3},
 {n:13,z:.00,reach:.70,h:.70,w:.104,tones:[ember,fire],shaft:3},
 {n:14,z:.09,reach:.47,h:.84,w:.090,tones:[fire,amber],shaft:4},
 {n:15,z:.17,reach:.31,h:.86,w:.072,tones:[amber,sun],shaft:0},
 {n:16,z:.235,reach:.21,h:.66,w:.056,tones:[sun,amber],shaft:0}
];
function bone(m,shaft,arm){
 const r=arm?.225:.165;
 const profile=[[-.10,0,-.03,.62],[.12,.012,-.03,1],[.42,.026,-.03,.88],[.75,.024,-.01,.80],[1,0,0,.70],[1.10,-.012,.012,.45]];
 sweep(m,profile.map(([t,y,z,k])=>[t*shaft,y,z,k*r,k*r*1.36]),(j,i)=>i<5?'7d1325':'b9211b',FUR,12,dorsal);
 // Long secondaries, dark at the tips so the tiers above read against them.
 const long=count(arm?11:13);
 for(let i=0;i<long;i++){
  const t=(i+.2)/long,v=sin(t*PI),lift=jitter(i,arm?1:2)*.03;
  plume(m,[shaft*t,.012,-.06],[shaft*t+.17+(arm?-.10:.23)*t,-.15+.07*v+lift,(arm?-1.52-.30*t:-1.74-.28*t)+.10*jitter(i,3)],.150,dorsal,
   {...(i%4===2?night:i%2?coal:mantle),bend:[.04,.05+.05*v,-.08],twist:-.09,detail:1,shaft:true,seed:i});
 }
 for(const s of sides){
  for(const [k,row] of tiers.entries()){
   const n=count(row.n);
   for(let i=0;i<n;i++){
    const t=(i+(k%2)*.5+.1)/n,j=jitter(i,k*7+(s>0?1:0)+(arm?3:0)),grow=1+.16*t+.10*j;
    const root=[shaft*t,s*r*row.h*(1.02-.18*t),row.z*(arm?1:.86)];
    const tip=[root[0]+.10+.10*t+.04*j,root[1]*.62+s*(.052+.012*j)-.02,root[2]-row.reach*grow*(arm?1:1.10)];
    plume(m,root,tip,row.w*(1+.12*j),[0,s,.10+.12*k],{...row.tones[(i+k)%2],detail:k<2&&few===1&&i%3===0?1:0,
     shaft:row.shaft?i%row.shaft===0:false,bend:[-.02,s*(.045+.012*k),.01],twist:-.10*s+.06*j,seed:i+k*17});
   }
  }
 }
 // Scales wrap the leading edge, with one gold cord under them.
 const n=count(17);
 for(let i=0;i<n;i++){
  const t=i/n,p=[t*shaft,.012+.03*sin(t*PI),r*1.30*(1-.22*t)];
  plume(m,p,shift(p,.17,.03+.03*jitter(i,9),-.075),.052,[0,.42,.90],{...(i%2?sun:amber),seed:i,bend:[0,.02,.03]});
  plume(m,shift(p,.03,-.07,-.02),shift(p,.20,-.11,-.09),.050,[0,-.52,.85],{...ember,seed:i+5,bend:[0,-.02,.025]});
 }
 if(arm){
  const p=[.20,.030,.325];
  cabochon(m,p,[0,.06,1],.105,.116);
  for(const s of sides)foil(m,shift(p,.038,s*.076),shift(p,.40,s*.095,-.055),.046,[0,0,1],gold);
 }
}

// A hooked leading edge rises out of the wrist. Tiered quills turn back
// from the second finger and spiral down into the inner flight feathers.
const pennons=[
 [2.671,.594,.312,.113],[2.913,.51,-.109,.145],[2.854,.414,-.577,.177],[2.807,.309,-1.017,.194],
 [2.588,.177,-1.413,.206],[2.391,.072,-1.764,.214],[2.053,-.034,-2.071,.227],
 [1.762,-.091,-2.286,.224],[1.433,-.129,-2.369,.222],[1.091,-.165,-2.367,.221],
 [.748,-.172,-2.234,.223],[.438,-.158,-2.121,.202]
];
const lengths=[.667,.789,.697,.866,.783,.977,.91,.961,.808,.883,.951,.726];
export function primaryTip(i,broken=false){
 const [x,y,z]=pennons[i],k=broken?lengths[i]:1;
 return [x*k,y-.47*(1-k),z*k];
}
function flights(m,broken=false){
 for(let i=pennons.length-1;i>=0;i--){
  const w=pennons[i][3],k=i/(pennons.length-1);
  const p=[.505*(1-k),.057-.103*k,.029-.204*k];
  const eye=i>1&&i<10&&(!broken||lengths[i]>.843);
  const burn=i<2||i>9;
  const color=broken?{base:'6d1927',mid:'512039',tip:i%3?'191329':'d12d14'}:burn?{base:'691538',mid:'af1b21',tip:'ff6819'}:night;
  plume(m,p,primaryTip(i,broken),w,dorsal,{...color,
   detail:2,eye,shaft:broken?'a33e20':true,twist:.244-.262*k,bend:[-.118*k,-.077+.126*k,.099-.138*k],seed:i});
 }
 // Burning quills fill the gaps between the eyed ones, a little shorter.
 for(let i=0;i<pennons.length-1;i++){
  const a=primaryTip(i,broken),b=primaryTip(i+1,broken),k=(i+.5)/(pennons.length-1),short=.80+.07*jitter(i,4);
  const p=[.505*(1-k),.030-.103*k,.029-.204*k],q=a.map((v,j)=>((v+b[j])*.5)*short+p[j]*(1-short));q[1]-=.05;
  plume(m,p,q,.112,dorsal,{...(broken?{base:'5a1624',mid:'7d2a1a',tip:'2a1a22'}:i%2?ember:amber),detail:1,shaft:i%2===0,
   twist:.2-.24*k,bend:[-.10*k,-.07+.11*k,.08-.11*k],seed:i+31});
 }
}
function hand(m){
 sweep(m,[[-.13,.01,.016,.118,.124],[.19,.039,.088,.181,.19],[.51,.066,.077,.145,.151],
  [.89,.093,.058,.081,.104],[1.2,.113,.074,.023,.026]],'ae2221',FUR,10,dorsal);
 // The rear of the wrist faces forward when the remiges are folded.
 // Bury the hinge under an enamel boss and a cuff of short pinions.
 const cap=[-.146,.012,.019];
 cabochon(m,cap,[-1,0,0],.114,.117,'147b80');
 for(let i=0;i<8;i++){
  const a=PI*i/4,c=cos(a),s=sin(a);
  plume(m,shift(cap,.018,.081*c,.081*s),shift(cap,.174,.266*c,.256*s),.076,
   [-.66,.746*c,.746*s],{...fire,shaft:true,seed:i,bend:[-.059,.012*c,.012*s]});
 }
 for(const s of sides){
  const n=[0,s,0];
  for(let i=0;i<11;i++){
   const [x,y,z]=pennons[i],w=.128;
   plume(m,[.086+.22*(1-i/10),.052+.086*s,-.042],[x*.575,(y+.053)*.394+.074+s*.189,z*.579],w,n,
    {...(i%3?mantle:fire),shaft:true,detail:1,bend:[-.086,s*.086,.071],seed:i});
  }
  for(const [k,[reach,w,h,tones]] of [[1.22,.105,.150,[ember,fire]],[.92,.098,.176,[fire,amber]],[.64,.080,.200,[amber,sun]],[.42,.060,.215,[sun,amber]]].entries()){
   const n=count(11);
   for(let i=0;i<n;i++){
    const u=(i+(k%2)*.5)/n,ang=PI*(.02+.58*u),j=jitter(i,k+11);
    const p=[.08+.05*cos(ang),.066+h*s*.92,.08-.05*sin(ang)];
    plume(m,p,[reach*(1+.07*j)*cos(ang)+.16,.080+(h+.06)*s,.14-reach*.93*(1+.07*j)*sin(ang)],w,[0,s,0],
     {...tones[i%2],shaft:k<2&&i%3===0,seed:i+k*13,bend:[-.02,.07*s,.03]});
   }
  }
  const center=[.243,.047+.296*s,-.09];
  for(let i=0;i<9;i++){
   const ang=2*PI*i/9;
   const p=shift(center,.099*cos(ang),0,.098*sin(ang));
   foil(m,p,shift(p,.237*cos(ang),-.021*s,.225*sin(ang)),.048,n,i%2?gold:light);
  }
  cabochon(m,center,n,.107,.114);
 }
 // Alula. The thumb separates from the other digits when air spills
 // around the wrist, leaving a very distinct notch against the sky.
 for(let i=0;i<3;i++){
  plume(m,[.027,.103,.069],[.512+i*.336,.286-.037*i,.6-.102*i],.116,[0,.62,.79],
   {...sun,detail:1,shaft:true,bend:[-.066,.043,.058],seed:i});
 }
 m.tube([[.01,.033,.191],[.293,.057,.274],[.616,.1,.21],[.949,.103,.161]],[.041,.048,.03,.008],brass,METAL,6,true);
 m.tube([[.027,.053,.224],[.293,.071,.307],[.594,.114,.241],[.911,.111,.184]],[.022,.024,.016,.004],light,GLOW,4);
}

// Absolute rotations keep the wrist's sweep independent of the elbow.
// The two links meet at the transformed bone ends, even on a broken wing.
export function wings(root,paint){
 const parts=[];
 const models=[['Humerus',m=>bone(m,upper,true)],['Ulna',m=>bone(m,lower,false)],['Wrist',hand],['Primaries',flights]];
 for(const s of sides){
  const pivot=group(root);pivot.scale.set(s*breadth,breadth,breadth);
  const joints=models.map(([name,build],i)=>{
   const node=s<0?piece(pivot,paint,name,build):parts[0].joints[i].clone();
   if(s>0)pivot.add(node);
   node.name=(s<0?'Left ':'Right ')+name;
   return node;
  });
  parts.push({s,pivot,joints});
 }
 const tip=new Vector3(),shown=new Quaternion(),face=new Euler();
 // At rest the wings stand displayed, broad side to the company: each link
 // turns about its own length first and is then raised.
 const display=(node,k,tilt,sweep,raise)=>{if(k>0)node.quaternion.slerp(shown.setFromEuler(face.set(tilt,sweep,raise,'ZXY')),k)};
 const intact=parts[0].joints[3].geometry,scorched=new Forge();
 flights(scorched,true);
 const torn=scorched.geometry();
 return (shoulder,t,{flight,spread,dive,fall,hit,phase,beat,cycle,brokenLeft,brokenRight})=>{
  for(const {s,pivot,joints} of parts){
   const [arm,fore,hand,fan]=joints;
   const broken=s<0?brokenLeft:brokenRight;
   pivot.position.copy(shoulder);pivot.position.x*=s;
   const span=clamp((spread+flight*(1-spread))*(1-.62*smooth(.08,.65,dive)+.436*smooth(.69,1,dive))*(1-fall*.82));
   pivot.rotation.z=broken?-s*(.102+.427*span)*(1-fall):0;
   const open=span*(broken?.511:1);
   const pulse=sin(t*1.42+s*.37)*.025;
   const flap=beat*flight*(1-dive*.92)*(broken?.33:1)*(1-fall);
   const swing=sin(cycle+s*.042),drag=sin(cycle-.72+s*.05);
   const damage=broken?.25+.047*sin(t*4.9):0;
   const pitch=mix(.358,.133,flight)-.119*dive+.029*phase;
   const roll=.555-.27*flight+.654*swing*flap+pulse+hit*.318;
   const bank=roll-.612+.223*flight-.092*swing*flap+.323*drag*flap+hit*.104;
   arm.rotation.set(mix(-.89,pitch,open),mix(.677,.323,open),mix(1.19,roll,open)-damage*.475,'XZY');
   const k=(1-flight)*open*(1-fall),sway=pulse*1.6+.10*hit-damage*.5;
   display(arm,k,-1.12,-.06,.62+sway);
   arm.scale.z=.603+.397*open;
   tip.set(upper,0,0).applyQuaternion(arm.quaternion);
   fore.position.copy(tip);
   fore.rotation.set(mix(-.89,pitch,open),mix(-.706,-.381,open),mix(-1.18,bank,open)-damage*.72,'XZY');
   display(fore,k,-1.18,.02,.30+sway*1.3-damage*.4);
   fore.scale.z=.567+.433*open;
   tip.set(lower,0,0).applyQuaternion(fore.quaternion).add(fore.position);
   hand.position.copy(tip);fan.position.copy(tip);
   const yaw=mix(1.427,.118,open)+.182*flap*drag+.067*dive;
   const twist=mix(-.742+.144*fall,pitch+.064,open);
   const sweep=mix(1.318,bank+.321-.16*flight+.241*flap*sin(cycle-1.18),open)-damage;
   hand.rotation.set(twist,yaw,sweep,'XZY');
   fan.rotation.set(twist+.052*flap*drag,yaw+.059*flap*sin(cycle-.95),sweep+.054*flap*sin(cycle-1.32)+pulse*.71,'XZY');
   display(hand,k,-1.20,.06,.86+sway*1.6);display(fan,k,-1.20,.06+pulse,.86+sway*1.9);
   hand.scale.z=.442+.558*open;fan.scale.z=.436+.564*open;
   fan.geometry=broken?torn:intact;fan.userData.broken=broken;
  }
 };
}
