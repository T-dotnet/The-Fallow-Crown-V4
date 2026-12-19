// Tovin and Petar share the dock with Little Hen. The mallet is a rigid
// tool. The elbow is solved from the known grip on every sampled frame.
import * as T from './vendor/three.module.min.js';
import {group,PI,TAU,sin,cos,max,rng,shift,add,sub,mul,lerp,smooth,brass,gold,gilt,METAL,WOOD,CLOTH,
 STONE,SKIN,zero,arc,cross,unit,up} from './forge.mjs';
import {forge,sides,copper} from './foreshore-quarry-craft.mjs';
import {recruit} from './companions.mjs';
import {animate} from './motion.mjs';

const skin='b97449',clay='854923',linen='ceb898',sleeve='98816a',boot='543124',
 coat='69412c',beard='3d2721',belt='39221b',apron='825038',red='a32b1b';
function petarHead(m){
 const r=rng(1134);
 m.lathe(zero,[[-.081,.068,.071],[0,.056,.061],[.053,.066,.059]],skin,SKIN,11);
 // A broad chalk-dusted nose, a broken brow and close dark curls.
 m.lathe(zero,[[.012,.052,.053,0,.043],[.072,.081,.082,0,.02],
   [.111,.089,.092,0,.006],[.151,.092,.093],[.194,.076,.084],[.224,.037,.039]],
   skin,SKIN,16,0,.41);
 for(const s of sides){
  m.oval([s*.089,.094,-.01],[.018,.032,.019],skin,SKIN,7,5);
  m.oval([s*.102,.096,-.01],[.006,.019,.012],clay,SKIN,7,4);
  m.oval([s*.101,.071,-.009],[.007,.008,.007],gold,METAL,7,4);
  m.oval([s*.049,.084,.075],[.029,.017,.018],'c18254',SKIN,7,4);
  m.oval([s*.03,.111,.094],[.021,.014,.011],'d49a6c',SKIN,7,4);
  m.oval([s*.038,.103,.096],[.021,.006,.003],belt,SKIN,8,4);
  m.oval([s*.035,.105,.099],[.005,.005,.003],gilt,SKIN,6,3);
  m.tube([[s*.013,.115,.104],[s*.036,.126,.101],[s*.064,.119,.078]],[.004,.008,.003],beard,CLOTH,5);
  m.tube([[s*.002,.064,.111],[s*.021,.063,.112],[s*.048,.046,.091]],[.004,.009,.006],beard,CLOTH,5);
 }
 const nose=[0,.077,.139];
 for(const s of sides){
  m.tri([0,.125,.095],nose,[.022*s,.068,.102],s>0?skin:'d89b6e',SKIN);
  m.tri(nose,[0,.059,.107],[.022*s,.068,.102],clay,SKIN);
 }
 m.oval([0,.076,.124],[.019,.011,.014],'e0a271',SKIN,7,4);
 m.oval([0,.051,.111],[.027,.007,.008],'612b20',CLOTH,7,4);
 m.oval([0,.048,.118],[.017,.003,.003],'c27958',SKIN,6,3);
 m.lathe([0,0,.061],[[-.018,.021,.036],[.008,.051,.056],[.033,.066,.059],[.056,.065,.044]],beard,CLOTH,11);
 for(const s of sides)for(let i=0;i<7;i++){
  const u=i/6,toe=[.061*u*s,-.013+.043*u,.107-.064*u];
  const root=[.081*u*s,.044+.043*u,.105-.079*u];
  m.tube([root,shift(lerp(root,toe,.53),.011*s,0,.013),toe],[.013,.018,.006],
   i===4?'725840':i%2?'503328':beard,CLOTH,5);
 }
 for(let i=0;i<19;i++){
  const a=TAU*i/19;
  const p=arc(zero,a,.082,.141+.056*cos(a));
  m.oval(p,[.024,.037,.029],r.pick([belt,beard,'594032']),CLOTH,6,4);
 }
 m.oval([0,.176,-.007],[.106,.084,.104],beard,CLOTH,10,6);
 m.lathe([0,0,-.013],[[.146,.092,.103],[.153,.103,.111],[.169,.1,.112],[.184,.101,.107]],
  j=>j===2?'cfb080':sleeve,CLOTH,13);
 for(let i=0;i<7;i++){
  const p=arc([0,.231,0],TAU*i/7,.042,r(-.007,.014));
  m.oval(p,[.038,.036,.034],r.pick([beard,belt]),CLOTH,6,4);
 }
}
function legs(m){
 for(const s of sides){
  const pos=[s*.117,.065,.111*s];
  const a=[s*.073,.539,0],k=shift(pos,0,.223,.031);
  m.rod(a,k,.093,.076,coat,CLOTH,9);
  m.rod(k,pos,.073,.052,boot,WOOD,8);
  m.oval(k,[.076,.071,.089],coat,CLOTH,8,5);
  m.oval(shift(pos,0,-.009,.033),[.067,.061,.123],boot,WOOD,8,5,.251);
  m.lathe(shift(pos,0,-.069,.029),[[.006,.068,.119],[.031,.066,.127]],belt,WOOD,9);
  for(let i=0;i<4;i++)m.lathe(pos,[[.027+i*.037,.066],[.041+i*.037,.073]],sleeve,CLOTH,8);
 }
 m.lathe(zero,[[.315,.17,.154],[.364,.164,.151],[.555,.151,.117]],j=>j?apron:coat,CLOTH,14);
}
function jacket(m){
 m.lathe(zero,[[-.081,.142,.117],[.049,.149,.124],[.143,.133,.119],
  [.269,.192,.141],[.334,.184,.111],[.38,.071,.08]],linen,CLOTH,16);
 m.lathe(zero,[[-.023,.166,.142],[.031,.169,.142],[.284,.173,.147],[.341,.152,.113]],
  (j,i)=>i===0||i===1||i>11?apron:j===0?boot:'664332',CLOTH,14);
 m.lathe(zero,[[.007,.174,.144],[.043,.179,.149],[.076,.174,.147]],belt,WOOD,12);
 m.box([0,.042,.153],[.076,.049,.03],gold,METAL);
 m.box([0,.042,.169],[.049,.029,.012],belt,WOOD);
 for(const s of sides){
  m.tube([[.068*s,.203,.152],[.108*s,.321,.113],[.115*s,.376,.018],[.119*s,.273,-.111]],
   [.018,.017,.024,.021],boot,WOOD,5);
  m.oval([s*.084,.251,.153],[.012,.012,.008],gilt,METAL,6,3);
 }
 m.lathe([0,.337,0],[[0,.106,.09],[.026,.127,.097],[.051,.086,.092]],red,CLOTH,12);
}
function club(m){
 m.rod([0,-.168,0],[0,.486,0],.024,.021,coat,WOOD,10);
 for(const h of [-.141,.249,.341,.466])m.rod([0,h,0],[0,h+.029,0],.03,.026,copper,METAL,9);
 m.lathe([0,.417,0],[[-.144,.071],[-.117,.106],[.009,.101],[.108,.104],[.136,.069]],
   (j,i)=>j===0||j===3?'af9d8b':'71685f',STONE,8,PI/8,.041,([x,y,z])=>[x,z,y]);
 for(const s of sides)m.rod([0,.417,.047*s],[0,.417,.082*s],.104,.107,brass,METAL,8);
 fistShape(m);
}
function fistShape(m){
 m.oval(zero,[.039,.056,.038],skin,SKIN,8,4);
 for(let i=0;i<4;i++){
  const h=(i-1.5)*.024;
  m.tube([[-.011,h,.021],[-.036,h,.011],[-.042,h,-.024],[-.019,h,-.028]],
   [.011,.014,.013,.008],i%2?'bd8154':'c18a61',SKIN,5);
 }
 m.oval([-.012,.048,-.018],[.027,.014,.022],skin,SKIN,7,4);
}
function upper(m){
 m.lathe(zero,[[0,.058],[.063,.078],[.139,.081],[.169,.059],[.192,.076],[.226,.075],[.235,.06]],
  j=>j===4?sleeve:linen,CLOTH,9);
}
function lower(m){
 m.lathe(zero,[[-.014,.042],[.037,.063],[.117,.059],[.211,.035],[.236,.039]],skin,SKIN,9);
 m.lathe(zero,[[.143,.053],[.178,.046]],coat,WOOD,9);
 m.lathe(zero,[[.184,.044],[.197,.043]],red,CLOTH,11);
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  m.oval(arc([0,.192,0],a,.042),[.008,.01,.009],i>2?red:linen,CLOTH,5,3);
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
export function answer(art,parent,point,paint){
 const base=shift(point,-1.561,-.791,.034);
 const petar=group(parent,base);petar.rotation.y=PI/2;petar.name='Petar';

 forge(petar,paint,'Mason · working shoes',legs);
 const body=forge(petar,paint,'Mason · apron',jacket,[0,.517,0]);
 const head=forge(body,paint,'Petar · stonecutter',petarHead,[0,.423,.016]);
 const mallet=forge(petar,paint,'Petar · stone hammer',club);
 const left=arm(petar,paint,-1),right=arm(petar,paint,1);
 const fist=forge(petar,paint,'Stonecutter · chalk',fistShape);
 const tovin=recruit('guard',{...art,actors:parent});
 tovin.root.position.set(...shift(point,.921,-.791,-.18));tovin.root.rotation.y=-1.263;
 tovin.root.scale.setScalar(.878);
 // Little Hen's bronze rim is hanging on the chain now.
 tovin.guard.visible=false;tovin.sword.visible=false;
 function tick(time,reduce,active,t){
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
  const joint=s=>new T.Vector3(.169*s,.329,0).applyQuaternion(body.quaternion).add(body.position).toArray();
  left(joint(-1),other);right(joint(1),grip);
  animate(tovin,now);
  tovin.torso.rotation.x+=.057*(1-step)-.093*step;
  tovin.neck.rotation.y-=.318-.125*step;
  tovin.neck.rotation.x+=.139+.083*step;
  const arm=tovin.arms[1];
  arm.shoulder.rotation.x-=.491+.551*step;
 }
 return {petar,tovin,mallet,tick};
}
