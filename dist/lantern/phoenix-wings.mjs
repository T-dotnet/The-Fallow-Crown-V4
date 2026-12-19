import {Vector3} from '../shrine/vendor/three.module.min.js';
import {Forge,group,shift,PI,cos,sin,mix,smooth,clamp,FUR,METAL,GLOW} from '../shrine/forge.mjs';
import {plume} from './phoenix-plume.mjs';
import {piece,sweep,cabochon,foil,sides,mantle,fire,sun,night,gold,light,brass} from './phoenix-gold.mjs';

const upper=.916,lower=1.104;
const dorsal=[0,1,0];
const coal={base:'6c1228',mid:'8a192b',tip:'321531'};

// Each remex grows out of the leading edge. The broad secondaries at
// the elbow stay close together, the long outer primaries part like fingers.
function bone(m,shaft,arm){
 const r=arm?.296:.21;
 const profile=[[-.12,0,-.07,.58],[.098,.021,-.061,1],[.42,.057,-.062,.899],[.75,.047,-.023,.812],[1,0,0,.681],[1.115,-.023,.018,.42]];
 sweep(m,profile.map(([t,y,z,k])=>[t*shaft,y,z,k*r,k*r*1.31]),(j,i)=>i<5?'7d1325':'b9211b',FUR,11,dorsal);
 const edge=profile.slice(1,-1).map(([t,y,z,k])=>[t*shaft,y,z+k*r*1.236]);
 m.tube(edge,[.046,.041,.033,.023],gold,METAL,6,true);
 for(let i=0;i<6;i++){
  const t=(i+.17)/6,v=sin(t*PI),root=[shaft*t,.018,-.047];
  const tip=[shaft*t+.221+(arm?-.132:.204)*t,-.18+.098*v,arm?-1.475-.323*t:-1.707-.297*t];
  plume(m,root,tip,.202+.023*v,dorsal,{...((i+1)%3?coal:night),bend:[.049,.029+.054*v,-.086],twist:-.089,detail:1,shaft:true,seed:i});
 }
 for(const s of sides){
  const N=[0,s,0];
  for(let i=0;i<7;i++){
   const t=(i+.022)/7,reach=(arm?1.182+.245*t:1.41+.137*t);
   const h=s*r*(.72+.12*cos(PI*t));
   plume(m,[shaft*t,h,-.02],[shaft*t+.236+.094*t,h*.77-.103,-reach],.194,N,
    {...(i%2?fire:mantle),detail:1,shaft:true,bend:[-.076,s*.058,.025],seed:i});
  }
  for(let i=0;i<6;i++){
   const u=(i+.085)/6,h=r*s*(1.02-.24*u),p=[shaft*u,h+.048,.078];
   plume(m,p,shift(p,.284,h*-.048,-.93-.094*u),.185,N,
    {...(i%3?fire:sun),shaft:true,bend:[-.062,.075*s,0],twist:-.139*s,seed:i});
  }
 }
 // A short row of flame-shaped scutes follows the leading ligament.
 for(let i=0;i<7;i++){
  const t=i/7,rise=sin(t*PI);
  const point=[t*shaft,.057+.081*rise,.18+(arm?.11:.03)];
  plume(m,point,shift(point,.354,.172+.046*rise,-.226),.117,[0,.67,.74],{...sun,shaft:true,seed:i});
 }
 if(arm){
  const p=[.227,.036,.348];
  cabochon(m,p,[0,.06,1],.118,.129);
  for(const s of sides)foil(m,shift(p,.038,s*.086),shift(p,.45,s*.113,-.067),.055,[0,0,1],gold);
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
   const [x,y,z,w]=pennons[i];
   plume(m,[.086+.22*(1-i/10),.052+.086*s,-.042],[x*.575,(y+.053)*.394+.074+s*.189,z*.579],w*.966+.034,n,
    {...(i%3?mantle:fire),shaft:true,detail:1,bend:[-.086,s*.086,.071],seed:i});
  }
  for(let i=0;i<8;i++){
   const u=i/7,ang=PI*(.032+.551*u);
   const p=[.056,.071+.146*s,.077];
   plume(m,p,[1.227*cos(ang)+.203,.083+.273*s,.18-1.11*sin(ang)],.166,n,
    {...(i%3?fire:sun),shaft:true,seed:i,bend:[-.031,.097*s,.038]});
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
  const pivot=group(root);pivot.scale.x=s;
  const joints=models.map(([name,build],i)=>{
   const node=s<0?piece(pivot,paint,name,build):parts[0].joints[i].clone();
   if(s>0)pivot.add(node);
   node.name=(s<0?'Left ':'Right ')+name;
   return node;
  });
  parts.push({s,pivot,joints});
 }
 const tip=new Vector3();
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
   arm.scale.z=.603+.397*open;
   tip.set(upper,0,0).applyQuaternion(arm.quaternion);
   fore.position.copy(tip);
   fore.rotation.set(mix(-.89,pitch,open),mix(-.706,-.381,open),mix(-1.18,bank,open)-damage*.72,'XZY');
   fore.scale.z=.567+.433*open;
   tip.set(lower,0,0).applyQuaternion(fore.quaternion).add(fore.position);
   hand.position.copy(tip);fan.position.copy(tip);
   const yaw=mix(1.427,.118,open)+.182*flap*drag+.067*dive;
   const twist=mix(-.742+.144*fall,pitch+.064,open);
   const sweep=mix(1.318,bank+.321-.16*flight+.241*flap*sin(cycle-1.18),open)-damage;
   hand.rotation.set(twist,yaw,sweep,'XZY');
   fan.rotation.set(twist+.052*flap*drag,yaw+.059*flap*sin(cycle-.95),sweep+.054*flap*sin(cycle-1.32)+pulse*.71,'XZY');
   hand.scale.z=.442+.558*open;fan.scale.z=.436+.564*open;
   fan.geometry=broken?torn:intact;fan.userData.broken=broken;
  }
 };
}
