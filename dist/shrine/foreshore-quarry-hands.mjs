// The stone hands are built in a local right-handed frame. The axis from
// wrist to knuckles is +X and the thumb lies on the upper side. Mirroring
// this whole articulated frame gives the opposed hand on the other pier.
import {group,TAU,sin,cos,rng,shift,smooth,mix,tint,brass,gold,gilt,METAL,zero} from './forge.mjs';
import {sides,forge,carve,leaf,MARBLE,ENAMEL,bone,dust,alabaster,slate,copper,umber,teal} from './foreshore-quarry-craft.mjs';

const marble=['e8dacf','e9d9c8','ebdcd0','ead4bf','e6d8cb','edddc5','ebd9c4'];
const axial=([x,y,z])=>[y,x,z];

function sleeve(m){
 // One bell-shaped hanging fold wraps around the free bearing. The gold
 // needlework follows the actual surface near the edge of the sleeve.
 const r=rng(6184);
 const hem=(v,a,h=0)=>{
  const up=cos(a),front=sin(a),wave=sin(9*a-.3*v);
  const fall=(1-up)**2*.592;
  const x=mix(-1.618,.898,v)+.189*up+.161*front-.44*fall+.066*wave;
  const y=up*(1.015+.211*v)-fall*(.902+.172*v)-.312*(1-v);
  const z=front*(1.042+.106*v)+.074*wave;
  const w=h+.064*wave;
  return [x,y+w*up,z+w*front];
 };
 const n=42;
 const ring=(v,h)=>Array.from({length:n},(_,i)=>hem(v,TAU*i/n,h));
 const sections=[[0,-.091],[.094,-.093],[.241,.136],[.359,.166],[.449,.061],[.486,.07],
  [.516,.061],[.747,.067],[.778,.073],[.826,.096],[.893,.099],[.937,.137],[1,.133]];
 for(let i=1;i<sections.length;i++){
  const c=[null,bone,dust,alabaster,dust,gold,bone,bone,copper,gold,alabaster,gold,gilt][i];
  const metal=[5,8,9,11,12].includes(i);
  m.join(ring(...sections[i-1]),ring(...sections[i]),j=>tint(c,r(.91,1.05)),metal?METAL:MARBLE);
 }
 const shade=ring(.953,-.119);
 m.join(ring(1,.133),shade,'ad815a',MARBLE);
 m.join(shade,ring(.244,-.294),'8b7669',MARBLE);
 m.fan(ring(.244,-.294),slate,MARBLE);
 m.fan(ring(0,-.091),dust,MARBLE);
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  const u=(x,y)=>hem(.634+x,a+y,.149);
  for(const s of sides){
   leaf(m,u(0,0),u(.107*s,0),.052,gold,copper);
   leaf(m,u(0,0),u(0,.131*s),.052,gilt,brass);
  }
  m.oval(u(0,0),[.073,.067,.067],gold,METAL,5,3);
  const p=hem(.867,a,.111);
  m.oval(p,[.047,.042,.044],i%2?teal:umber,ENAMEL,5,3);
 }
 // The sleeve is continuous with the upper arm hidden inside the wing.
 carve(m,[[-2.466,-2.719,-.817,.679],[-1.972,-.864,-.568,.913],
  [-1.579,.102,-.198,.791],[-1.154,-.148,-.091,.581]],bone,MARBLE,12,8);
}
function forearm(m){
 const r=rng(4719);
 m.lathe(zero,[[-.279,.604,.649],[.169,.651,.68],[.684,.613,.62],[1.179,.494,.542],
  [1.579,.451,.509],[2.109,.387,.421],[2.456,.321,.396],[2.726,.302,.303]],
  (j,i)=>r.pick(marble),MARBLE,18,.21,.103,axial);
 for(const [x,w,h] of [[.648,.673,.472],[1.489,.505,.031],[1.552,.497,.056],[2.181,.419,.252],[2.476,.367,.043]]){
  m.lathe(zero,[[x,w*.948],[x+.017,w*1.024],[x+.047,w*1.048],[x+h,w*1.048],[x+h+.035,w*.977]],
   (j,i)=>j===2&&h>.19?i%2?'d4beaf':'e0cba6':j===1?gilt:gold,METAL,18,0,.227,axial);
  if(h>.11)for(let i=0;i<12;i++){
   const a=TAU*i/12;
   const p=(u,v)=>[x+h*u,cos(a+v)*w*1.049,sin(a+v)*w*1.049];
   m.quad(p(.159,0),p(.551,-.156),p(.871,0),p(.551,.156),gold,METAL);
   const stud=[x+h*.457,cos(a)*w*1.096,sin(a)*w*1.096];
   m.rod(p(.457,0),stud,.027,.023,brass,METAL,5);
   m.oval(stud,[.022,.022,.022],i%2?teal:umber,ENAMEL,5,3);
  }
 }
 for(const s of sides){
  const u=1.655+.212*s;
  m.tube([[u,.322,.345],[u+.098,.198,.408],[u-.129,.099,.441],[u+.103,-.187,.421]],
   [.007,.014,.009,.006],gold,METAL,4);
 }
}
function palm(m){
 m.lathe(zero,[[-.16,.283,.264],[.018,.344,.289],[.29,.419,.272],[.496,.503,.261],
   [.7,.497,.228],[.873,.434,.209],[.971,.278,.169]],
  (j,i)=>marble[(j*31+i)%marble.length],MARBLE,16,.21,.236,
  ([x,y,z])=>[y-.156*smooth(.643,.947,y)*smooth(.13,.41,-x),x,z+.074*(x*x-.1)]);
 // Thenar and hypothenar eminences, with two incised creases between.
 carve(m,[[.079,.127,.148,.154,.107],[.248,.166,.212,.211,.116],
  [.473,.288,.192,.172,.143],[.571,.375,.148,.129,.125]],alabaster,MARBLE,10,7);
 carve(m,[[.13,-.126,.153,.127,.068],[.41,-.236,.176,.149,.081],[.676,-.349,.134,.101,.063]],
  bone,MARBLE,8,5);
 m.tube([[.16,.031,.257],[.291,-.017,.274],[.441,.012,.279],[.562,.094,.282],[.651,.219,.248]],
  [.004,.011,.008,.01,.004],dust,MARBLE,4);
 m.tube([[.49,-.327,.213],[.646,-.171,.249],[.721,.052,.247],[.736,.288,.221]],
  [.006,.009,.011,.003],dust,MARBLE,4);
}
const fingers=[
 // base point, length, thickness, spread, natural curl
 [[.351,.328,.109],.951,.161,.616,-.13],
 [[.817,.335,.027],1.031,.134,.171,-.098],
 [[.886,.112,.021],1.119,.133,.038,-.135],
 [[.843,-.111,.016],1.003,.126,-.081,-.184],
 [[.747,-.341,.021],.818,.108,-.249,-.222],
];
function digit(m,i){
 const [,length,r]=fingers[i];
 const curl=i===0?.146:i*.051;
 const b=t=>smooth(.286,1,t)*curl;
 const p=t=>[t*length,0,b(t)];
 const span=[[0,.926],[.167,1],[.344,.907],[.421,.971],[.471,.938],
  [.548,.854],[.679,.888],[.747,.81],[.874,.766],[.958,.669],[1,.166]];
 m.lathe(zero,span.map(([t,h])=>[t*length,r*h,r*h*.928]),(j,k)=>marble[j%7],
  MARBLE,9,0,.322,([x,y,z])=>[y,x,z+b(y/length)]);
 for(const u of [.444,.729]){
  const y=u<.6?.873:.755;
  const v=(f,h)=>shift(p(u+f),0,h*r,Math.sqrt(Math.max(0,y*y-h*h))*r);
  m.tube([v(.007,-.722),v(0,-.218),v(-.009,.218),v(0,.731)],r*.067,'aa9079',MARBLE,4);
 }
 // Nail bed faces away from the open palm.
 const q=t=>shift(p(t),0,0,-r*.68);
 m.oval(q(.878),[length*.091,r*.56,r*.166],'ede0d2',MARBLE,8,3,.196,
   ([x,y,z])=>[x,y,z+.224*x]);
}
function buildArm(parent,paint,s){
 const mirror=group(parent);mirror.scale.x=s;
 const sh=group(mirror,s<0?[5.197,6.057,.412]:[5.331,5.827,-.216]);
 const angle=s<0?-1.425:-.788;
 sh.rotation.set(0,angle,-.203,'YXZ');
 forge(sh,paint,'Sleeve · fluted limestone',sleeve);
 const elbow=group(sh);
 forge(elbow,paint,'Gilded vambrace',forearm);
 const wrist=group(elbow,[2.583,0,0]);
 forge(wrist,paint,'Offering hand',palm);
 wrist.scale.setScalar(s<0?1.09:1.168);
 const knuckles=fingers.map(([p],i)=>forge(wrist,paint,'Digit '+(i+1),m=>digit(m,i),p));
 return (time,reduce,state)=>{
  const t=state.progress||0,act=state.action;
  const rest=reduce||state.result?0:.012*sin(.82*time+.76*s);
  const press=act==='boss'&&!reduce?smooth(.103,.437,t)*(1-smooth(.517,.918,t)):0;
  const wait=act==='win'?smooth(.226,.788,t):state.result==='win'?1:0;
  const lift=act==='boss'&&!reduce?smooth(.037,.21,t)*(1-smooth(.221,.42,t)):0;
  elbow.rotation.set(rest,.121*press,rest-.19*press+.132*lift-.04*wait,'YXZ');
  wrist.rotation.set((s<0?-.226:-.479)+.181*lift-.367*press,s<0?-1.028:.159,(s<0?-.427:-.203)-.168*press+.171*wait,'YXZ');
  for(const [i,d] of knuckles.entries()){
   const [,,,fan,bend]=fingers[i];
   const flex=i===0?.271:.544+i*.044;
   d.rotation.set(i===0?.31:0,bend+rest*1.91+lift*.095-flex*press*s+wait*.084,fan*(1+.281*lift-.729*press),'ZYX');
  }
 };
}
export function arms(parent,paint){
 const hands=sides.map(s=>buildArm(parent,paint,s));
 return (time,reduce,state)=>hands.forEach(hand=>hand(time,reduce,state));
}
