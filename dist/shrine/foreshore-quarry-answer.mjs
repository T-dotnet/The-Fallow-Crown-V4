// Tovin and Petar share the dock with Little Hen. The mallet is a rigid
// tool. The elbow is solved from the known grip on every sampled frame.
import * as T from './vendor/three.module.min.js';
import {group,PI,TAU,sin,cos,max,shift,add,sub,mul,lerp,smooth,blend,brass,gold,gilt,METAL,WOOD,CLOTH,
 LEATHER,STEEL,BROCADE,SKIN,zero,arc,cross,unit,up} from './forge.mjs';
import {forge,sides,copper,stud,jewel} from './foreshore-quarry-craft.mjs';
import {edging} from './companion-weave.mjs';
import {petarHead} from './petar.mjs';
import {finishNeck} from './speaker-carving.mjs';
import {recruit} from './companions.mjs';
import {animate} from './motion.mjs';

const skin='b1653f',linen='d7c5a1',sleeve='9e8161',boot='543124',
 coat='563328',belt='39221b',apron='87492e',red='a32b1b';
function legs(m){
 for(const s of sides){
  const pos=[s*.117,.065,.111*s];
  const a=[s*.073,.539,0],k=shift(pos,0,.223,.031);
  m.rod(a,k,.093,.076,coat,CLOTH,12);
  m.rod(k,pos,.073,.052,boot,LEATHER,14);
  m.oval(k,[.076,.071,.089],coat,CLOTH,12,7,.68);
  m.oval(shift(pos,0,-.009,.033),[.067,.061,.123],boot,LEATHER,15,7,.61);
  m.lathe(shift(pos,0,-.069,.029),[[.006,.068,.119],[.02,.068,.127],[.031,.066,.123]],belt,LEATHER,16);
  for(let i=0;i<4;i++)m.lathe(pos,[[.027+i*.037,.066],[.044+i*.037,.073]],sleeve,CLOTH,14,0,.51,null,false);
 }
 m.lathe(zero,[[.314,.182,.182],[.326,.184,.181],[.364,.18,.173],[.516,.167,.153],[.551,.157,.141]],
  j=>j===0?belt:apron,LEATHER,24,0,.7,(q,a)=>shift(q,0,.01*sin(3*a),.007*sin(6*a)));
}
function jacket(m){
 m.lathe(zero,[[-.081,.142,.117],[.049,.149,.124],[.143,.133,.119],
  [.269,.192,.141],[.334,.184,.111],[.365,.074,.068],[.375,.054,.05]],linen,CLOTH,24,0,.65);
 // The apron curves back under each arm and is cut low over the shirt.
 m.lathe(zero,[[.014,.166,.148],[.049,.169,.151],[.146,.167,.153],[.227,.183,.156],
  [.278,.187,.153],[.29,.19,.156]],(j,i)=>j===4?belt:i<5||i>26?apron:coat,LEATHER,32,0,.77,
  (q,a)=>shift(q,0,-.161*(1-smooth(.45,1,cos(a)))*smooth(.08,.27,q[1]),.003*sin(a*8)));
 m.lathe(zero,[[.007,.174,.159],[.014,.18,.163],[.067,.179,.162],[.075,.174,.159]],
  j=>j===1?belt:boot,LEATHER,24,0,.5);
 m.box([0,.042,.163],[.083,.054,.02],gold,METAL);
 m.box([0,.042,.175],[.065,.038,.009],belt,LEATHER);
 m.box([.017,.041,.18],[.055,.009,.008],brass,METAL);
 jewel(m,[-.011,.041,.18],.008,.009,gilt);
 for(const s of sides){
  const at=(x,y,z)=>[x*s,y,z];
  const strap=[at(.068,.216,.145),at(.091,.282,.137),at(.108,.331,.108),
   at(.115,.372,.058),at(.114,.377,.012),at(.12,.348,-.067),at(.121,.256,-.111),at(.105,.156,-.121)];
  m.tube(strap,[.016,.016,.017,.021,.022,.021,.019,.016],boot,LEATHER,8);
  m.tube(strap.map(q=>shift(q,0,.011,.014)),.0016,'df9e59',CLOTH,5);
  stud(m,at(.078,.255,.159),.01,gold,9);
  stud(m,at(.072,.234,.161),.006,brass,8);
  for(let i=0;i<5;i++){
   const a=s*(i*.199+.38);
   stud(m,[.181*sin(a),.04,.164*cos(a)],.0048,gold,7);
  }
  for(let i=0;i<15;i++){
   const h=i*.008;
   m.rod(at(.08,.09+h,.135),at(.081,.095+h,.136),.0014,.0012,'d6955e',CLOTH,4,false);
  }
  // Two brass dividers and the scored arc on the chest of the apron.
  m.rod(at(.004,.228,.159),at(.036,.134,.159),.005,.0027,'d39554',METAL,6);
 }
 stud(m,[0,.228,.158],.011,gold,12);stud(m,[0,.228,.164],.005,gilt);
 const arcLine=Array.from({length:15},(_,i)=>{
  const t=(i/14-.5)*1.32;
  return [.08*sin(t),.228-.08*cos(t),.163-.006*sin(t)**2];
 });
 m.tube(arcLine,.0028,'d89753',METAL,5);
 // The throat stays with the torso as Petar nods into the counter-shot.
 m.lathe(zero,[[.334,.068,.063],[.359,.061,.058],[.38,.052,.051],[.397,.046,.046],
  [.41,.044,.042],[.423,.043,.04],[.438,.046,.039],[.455,.048,.039],[.483,.031,.028]],
  skin,SKIN,26,0,.92,([x,y,z],a)=>{
   const front=cos(a),side=sin(a),rise=smooth(.361,.443,y);
   const tendon=Math.exp(-(((front-.97+rise*.88)/.19)**2))*smooth(.354,.386,y)*(1-smooth(.439,.478,y));
   const throat=smooth(.61,.98,front)*smooth(.36,.393,y)*(1-smooth(.39,.421,y));
   return [x+.0042*side*tendon,y+.006*(1-front)*rise,z+.0042*front*tendon+.004*throat-.008*rise];
  });
 const start=m.tags.length;
 m.lathe([0,.345,0],[[0,.106,.101],[.008,.115,.104],[.028,.116,.097],[.031,.109,.094],
   [.036,.107,.099],[.051,.078,.079],[.055,.061,.067]],j=>['702114',red,'ce8a4c','69211b','ba3620',red][j],BROCADE,32,0,.54,
  (q,a)=>shift(q,0,.009*sin(2*a)-.02*cos(a),.012*cos(a)));
 edging(m,start+32*6,32,1,8);
}
function club(m){
 m.rod([0,-.168,0],[0,.486,0],.024,.021,coat,WOOD,14);
 for(const h of [-.141,.249,.341,.466])m.rod([0,h,0],[0,h+.029,0],.03,.026,copper,METAL,12);
 for(let i=-5;i<8;i++){
  const h=i*.017;
  m.lathe(zero,[[h,.025],[h+.003,.027],[h+.015,.026]],i%2?boot:belt,LEATHER,12,0,.53,
   (q,a)=>shift(q,0,.006*sin(a)),false);
 }
 // Forged, chamfered head. Both impact faces and the worn copper straps
 // share the rigid transform used by Little Hen's strike calculation.
 m.lathe([0,.417,0],[[-.144,.071],[-.124,.092],[-.116,.097],[-.095,.099],[0,.091],[.095,.099],
   [.116,.097],[.124,.092],[.144,.071]],j=>j===0||j===7?'b7aca0':j===1||j===6?'827362':'526071',
   STEEL,12,PI/12,.23,([x,y,z])=>[x,-z,y]);
 for(const s of sides){
  const base=[0,.417,0];
  const warp=([x,y,z])=>[x,-z,y*s];
  m.lathe(base,[[.041,.097],[.046,.101],[.072,.103],[.078,.097]],
   j=>j===1?copper:gold,METAL,12,PI/12,.19,warp,false);
  for(let i=0;i<6;i++){
   const a=TAU*i/6;
   m.oval([.099*sin(a),.417+.099*cos(a),.059*s],[.007,.007,.007],brass,METAL,6,3);
  }
 }
 fistShape(m,true);
}
function fistShape(m,holding=false){
 m.oval([.014,0,-.02],[.036,.051,.027],skin,SKIN,13,7,.76);
 // His free hand rests closed. The same hand replaces the tool when
 // he stands against the door, where the wrist is seen from above.
 if(!holding){
  m.oval([0,0,.004],[.035,.046,.032],skin,SKIN,11,6,.86);
  m.oval([-.014,.04,0],[.03,.013,.024],'c37749',SKIN,12,6,.84);
 }
 for(let i=0;i<4;i++){
  const h=(i-1.5)*.023,d=i===0?.9:1;
  // Four smooth cross sections curl around the leather grip. Its radius
  // stays inside each finger, leaving shallow creases between the digits.
  const rings=Array.from({length:16},(_,j)=>[j,.014-.003*j/15-.004*smooth(12,15,j)]);
  m.lathe(zero,rings,j=>j===5||j===9?'ce845a':i%2?'b97147':'bb7649',SKIN,9,0,.88,
   ([x,,z],a,k,j)=>{
    const t=-.61+j*(.293+.005*i),radius=.0365+.0027*cos(4.4*t)+z;
    return [radius*cos(t),h+.85*x*d+.0021*cos(t),radius*sin(t)];
   });
  m.oval([.025,h,.024],[.011,.009,.012],i%2?'cc8958':'c68457',SKIN,8,4,.86);
  m.rod([-.018,h-.006,.039],[-.02,h+.006,.04],.0011,.0005,'f4c38d',SKIN,5,false);
 }
 m.tube([[.027,.023,-.026],[.018,.041,-.028],[-.012,.045,-.025],[-.038,.033,-.006],[-.038,.019,.019]],
  [.019,.017,.014,.013,.01],skin,SKIN,10);
 m.oval([-.037,.022,.017],[.012,.011,.011],skin,SKIN,9,5,.88);
 m.oval([-.044,.021,.016],[.006,.008,.007],'dd996a',SKIN,8,4,.78);
}
function upper(m){
 m.lathe(zero,[[-.039,.021],[-.023,.053],[.006,.074],[.062,.081],[.121,.076],[.15,.066],
   [.164,.072],[.172,.065],[.178,.075],[.205,.078],[.224,.073],[.235,.06]],
  j=>j===5||j===6?sleeve:linen,CLOTH,18,0,.75,(q,a)=>shift(q,.005*sin(4*a),.006*sin(3*a)));
 const first=m.tags.length;
 m.lathe(zero,[[.179,.078],[.183,.08],[.205,.081],[.21,.078]],j=>j===1?red:coat,CLOTH,20,0,.48,null,false);
 edging(m,first+20*6,20,1,5);
}
function lower(m){
 const arm=m.tags.length;
 m.lathe(zero,[[-.035,.029],[-.023,.047],[.008,.06],[.037,.063],[.077,.064],[.114,.058],
   [.145,.05],[.211,.035],[.236,.039]],skin,SKIN,20,0,.89,
  (q,a)=>shift(q,.006*sin(a*2)*sin(q[1]*14),0,.005*sin(a*3)*sin(q[1]*12)));
 for(let i=arm*3;i<m.pos.length;i+=3){
  const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
  const wash=smooth(-.015,.077,y)*(1-.84*smooth(.092,.149,y));
  const colour=blend('8c432b','ce8555',wash*(.73+.25*sin(49*x+23*y+41*z)));
  for(let j=0;j<3;j++)m.tone[i+j]=colour[j];
 }
 m.lathe(zero,[[.13,.061],[.137,.061],[.168,.052],[.178,.05]],j=>j===1?boot:belt,LEATHER,16,0,.43);
 m.lathe(zero,[[.184,.05],[.197,.048]],red,CLOTH,16);
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  m.oval(arc([0,.192,0],a,.049),[.008,.01,.009],i>2?red:linen,CLOTH,7,4,.61);
 }
}
function arm(root,paint,s){
 const upperArm=forge(root,paint,'Work shirt',upper),lowerArm=forge(root,paint,'Seven knots',lower);
 const axis=new T.Vector3(...up);
 const direct=(o,a,b)=>{
  const d=sub(b,a);
  o.position.set(...a);
  o.quaternion.setFromUnitVectors(axis,new T.Vector3(...unit(d)));
  o.scale.y=Math.hypot(...d)/.235;
 };
 return (a,b)=>{
  const dir=unit(sub(b,a)),run=Math.hypot(...sub(b,a))*.5;
  const h=Math.sqrt(max(0,.235**2-run*run));
  const e=unit(cross(cross(dir,[s*.481,-1,-.083]),dir));
  const p=add(lerp(a,b,.5),mul(e,h));
  direct(upperArm,a,p);direct(lowerArm,p,b);
 };
}
function quarryFigure(petar,paint){
 const body=forge(petar,paint,'Mason · apron',jacket,[0,.517,0]);
 finishNeck(body,'petar',.423);
 const head=petarHead(body,paint);
 const mallet=forge(petar,paint,'Petar · stone hammer',club);
 const left=arm(petar,paint,-1),right=arm(petar,paint,1);
 const fist=forge(petar,paint,'Stonecutter · chalk',fistShape);
 return {body,head,mallet,fist,place(){
  const joint=s=>new T.Vector3(.169*s,.329,0).applyQuaternion(body.quaternion).add(body.position).toArray();
  left(joint(-1),fist.position.toArray());right(joint(1),mallet.position.toArray());
 }};
}
export function answer(art,parent,point,paint,figure=quarryFigure){
 const base=shift(point,-1.561,-.791,.034);
 const petar=group(parent,base);petar.rotation.y=PI/2;petar.name='Petar';

 // Both men wear the same braided binding. Reuse its shader and thread
 // atlas, including its close-up texture tier, across these two costumes.
 const tovin=recruit('guard',{...art,actors:parent});
 paint=tovin.cape.material||paint;
 forge(petar,paint,'Mason · working shoes',legs);
 const {body,head,mallet,fist,place}=figure(petar,paint);

 tovin.root.position.set(...shift(point,.921,-.791,-.18));tovin.root.rotation.y=-1.263;
 tovin.root.scale.setScalar(.878);
 // Little Hen's bronze rim is hanging on the chain now.
 tovin.guard.visible=false;tovin.sword.visible=false;
 function tick(time,reduce,active,t,line){
  const now=reduce?2.4:time,b=sin(now*1.711);
  const k=active&&!reduce?1:0;
  const lift=k*smooth(.018,.241,t)*(1-smooth(.25,.462,t));
  const swing=k*smooth(.237,.463,t)*(1-smooth(.477,.839,t));
  const step=k*smooth(.186,.436,t)*(1-smooth(.493,.898,t));
  const recoil=k*smooth(.461,.543,t)*(1-smooth(.598,.821,t));
  body.rotation.x=.047+.147*step-.145*lift+.008*b;
  body.rotation.y=.138-.237*swing+.266*lift;
  head.rotation.x=.145-.171*lift+.061*step-.018*b;
  head.rotation.y=-body.rotation.y-.303+.027*sin(now);
  const grip=[.066-.083*swing,.814+.261*lift+.066*swing+.019*b*(1-k),.217+.214*swing-.086*recoil];
  const other=[-.237,.637+.086*lift+.116*step,.289+.051*lift-.084*step];
  mallet.position.set(...grip);mallet.rotation.x=.472-.908*lift+1.314*swing-.477*recoil;
  fist.position.set(...other);fist.rotation.set(.615,-.414,.233);
  place(now,reduce,active,line,t);
  if(figure!==quarryFigure&&!tovin.root.visible)return;
  animate(tovin,now);
  tovin.torso.rotation.x+=.057*(1-step)-.093*step;
  tovin.neck.rotation.y-=.318-.125*step;
  tovin.neck.rotation.x+=.139+.083*step;
  const arm=tovin.arms[1];
  arm.shoulder.rotation.x-=.491+.551*step;
 }
 petar.ready=head.material?.userData?.ready;
 return {petar,tovin,mallet,tick,ready:Promise.all([petar.ready,tovin.ready])};
}
