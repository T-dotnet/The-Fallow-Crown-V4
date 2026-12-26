import * as T from '../../shrine/vendor/three.module.min.js';
import {group,shift,arc,lerp,mix,smooth,rng,zero,PI,TAU,sin,cos,ivory,brass,gold,gilt} from '../../shrine/forge.mjs';
import {cut,quill} from '../../prologue/lesson-tools.mjs';
import {spillway} from '../../prologue/sluice-house.mjs';
import {gear,brassKey} from '../../prologue/sluice-metal.mjs';
import {traveller} from './travellers.mjs';
import {mountains} from './panorama.mjs';

const ink='16213a',oak='743a22',dark='361b1b',red='8b2017',blue='224e62';
const sides=[-1,1];

function vault(m,p,r,h){
 const c=shift(p,0,h);
 for(const s of sides){
  const q=shift(p,s*r,0);
  m.lathe(q,[[0,.164],[.153,.171],[.222,.134],[.303,.114],[h-.229,.096],[h-.146,.14],[h-.102,.128],[h,.187]],
   i=>[ink,gold,brass,ivory,brass,blue,gilt][i],0,14);
  for(let j=0;j<6;j++){
   const a=j*TAU/6;
   m.rod(arc(q,a,.113,.255),arc(q,a,.106,h-.187),.007,.009,brass,0,5);
  }
 }
 for(const [k,col] of [[-.078,gold],[-.049,'704724'],[.027,gilt],[.076,red],[.149,gold]]){
  const points=Array.from({length:37},(_,j)=>shift(c,(r+k)*cos(j*PI/36),(r+k)*sin(j*PI/36)));
  m.tube(points,k<0?.033:.049,col,0,8);
 }
 for(let i=0;i<24;i++){
  const a=i*PI/24;
  m.oval(shift(c,(r+.078)*cos(a),(r+.078)*sin(a),.052),[.022,.022,.014],gilt,0,8,4);
 }
}
function chapel(scene,late,clinic=false){
 const r=rng(7032);
 cut(scene,m=>{
  for(let i=-18;i<=18;i++){
   m.box([i*.176,-.03,0],[.173,.059,9],i%2?'522928':'603528');
   if(i%4===0)m.box([i*.176,.004,0],[.011,.005,8.8],gold);
  }
  m.box([0,.372,-2.72],[8,.733,.314],dark);
  m.box([0,.743,-2.677],[8,.071,.39],brass);
  for(let j=-2;j<=2;j++)vault(m,[j*1.698,0,-2.52],.852,2.071);
  for(const s of sides){
   const d=s*2.05;
   m.box([d,2.28,-2.92],[2.32,3.09,.19],late?'2b3646':'603a2a');
   m.box([d,2.1,-2.329],[.804,2.711,.037],clinic?blue:red);
   const g=(x,y,z=0)=>[d+x,y,-2.3+z];
   for(const b of sides)m.rod(g(.365*b,.753),g(.365*b,3.439),.022,.022,gilt,0,6);
   m.ring(g(0,1.612),.238,.249,gilt,0,28,'xy');
   for(let i=0;i<14;i++){
    const at=(i,r)=>g(r*sin(i*TAU/14),1.612+r*cos(i*TAU/14));
    m.tri(at(i-.32,.082),at(i,.205),at(i+.32,.082),gold);
   }
   m.oval(g(0,1.612,.017),[.078,.078,.022],gilt,0,10,5);
   for(let j=0;j<5;j++){
    const q=[s*2.275,0,-2.22+.935*j];
    m.lathe(q,[[0,.209],[.16,.207],[.26,.151],[2.759,.13],[2.822,.175],[2.923,.258],[3.84,.236]],i=>i%2?gold:ink,0,12);
   }
  }
  for(let j=0;j<13;j++){
   const y=2.98+j*.165;
   m.box([0,y,-2.733],[7,.171,.193],j%2?dark:oak);
  }
  for(let j=0;j<8;j++){
   const a=j*PI/8;
   m.rod([0,2.069,-2.646],[.809*cos(a),2.069+.809*sin(a),-2.646],.012,.01,brass,0,7);
  }
  for(let j=-2;j<=2;j++){
   for(let i=0;i<2;i++){
    const x=j*.312,y=.777+i*.633;
    m.rod([x,y,-2.613],[x,y+.64,-2.613],.015,.015,brass,0,6);
    for(const s of sides)m.rod([x,y,-2.613],[x+s*.312,y+.626,-2.613],.008,.008,gold,0,5);
   }
  }
  for(let i=0;i<17;i++){
   const x=r(-.832,.831),h=r(.16,.663),z=-2.428;
   m.lathe([x,.789,z],[[0,.042],[.051,.046],[.075,.024],[h,.026],[h+.011,.012]],j=>j<2?gold:'ffe4a5',0,8);
   m.oval([x,.827+h,z],[.019,.045,.018],'ffb539',0,6,4);
  }
 },.145,.63);
 const mountainside=mountains(scene,[0,-2,0],18);
 mountainside.material.emissive.set(late?0x152540:0x3c2623);
 const lamps=[];
 for(const s of sides){
  const lamp=new T.PointLight(0xffa247,1.83,3.047);
  lamp.position.set(s*.956,1.319,-.533);
  scene.add(lamp);lamps.push(lamp);
 }
 if(late){
  const moon=new T.DirectionalLight(0x8cb3ff,1.7);
  moon.position.set(-1.2,4,-4.9);scene.add(moon);
 }
 return t=>lamps.forEach((lamp,i)=>lamp.intensity=1.942+.18*sin(17*t+i)+.126*cos(8*t-4*i));
}
function desk(scene){
 cut(scene,m=>{
  m.box([0,.769,-.372],[2.461,.241,1.331],dark);
  m.box([0,.874,-.372],[2.566,.053,1.451],brass);
  for(let i=0;i<12;i++){
   m.box([0,.923,.302-i*.121],[2.572,.049,.118],i%3?'804121':'76302a');
  }
  for(const s of sides){
   for(const q of sides){
    m.lathe([s*1.093,0,-.404+q*.511],[[0,.087],[.141,.105],[.194,.076],[.661,.094],[.73,.114]],
     j=>j%2?brass:oak,0,10);
   }
   const x=s*1.057,z=-.722;
   m.lathe([x,.947,z],[[0,.114],[.048,.123],[.061,.074],[.198,.031],[.247,.072],[.302,.058],[.357,.098],[.393,.105]],
    j=>j%2?brass:gold,0,16);
   m.lathe([x,1.321,z],[[0,.054],[.222,.051],[.271,.054],[.274,.033]],ivory,0,12);
   m.oval([x,1.658,z],[.047,.098,.045],'ffbb53',0,9,5);
  }
  for(let j=0;j<4;j++){
   const p=[.81,.979+.074*j,-.044+.03*cos(j)];
   m.box(p,[.391,.067,.302],j%2?blue:red);
   m.box(shift(p,0,0,.011),[.377,.051,.297],ivory);
   m.box(shift(p,.191,0,.014),[.022,.074,.341],j%2?blue:red);
  }
 },.12,.693);
}

function papers(scene){
 cut(scene,m=>{
  m.box([-.092,.954,-.257],[1.344,.008,.949],'f6d389');
  const stroke=(x,z,w,h,c)=>m.box([x,.963,z],[w,.003,h],c);
  for(const s of sides){
   stroke(-.092+s*.62,-.257,.009,.863,brass);
   stroke(-.092,-.256+s*.43,1.247,.007,brass);
   for(let i=0;i<12;i++)stroke(.283,-.567+i*.019,.227-i%3*.04,.004,ink);
  }
  for(let j=0;j<9;j++){
   const x=-.459+.085*j;
   stroke(x,-.076,.006,.352,blue);
   stroke(x-.044,-.076,.08,.016,j%2?brass:ink);
   if(j%2)m.ring([x,.967,-.254],.079,.086,ink,0,16,'xz',PI*-.5+PI,PI*1.5);
  }
  for(const [x,z,r] of [[-.365,-.478,.115],[-.121,-.427,.099],[.334,-.091,.124]]){
   m.ring([x,.965,z],r-.006,r,red,0,32);
   for(let j=0;j<6;j++)m.rod([x,.966,z],arc([x,.966,z],TAU*j/6,r),.002,.002,ink,0,4);
  }
  m.lathe([.497,.947,.118],[[0,.076],[.094,.081],[.136,.041],[.153,.043]],j=>j===1?brass:ink,0,10);
 },.028,.812);
}
function model(scene,p,scale){
 const base=group(scene,p);
 base.scale.setScalar(scale);
 cut(base,m=>spillway(m,false),.165,.609);
 const wheel=cut(base,m=>gear(m,.338,24,true),.32,.437);
 wheel.position.set(0,1.356,.446);
 const key=cut(base,brassKey,.44,.34);
 key.position.set(0,1.356,.52);
 return (angle,withdraw)=>{
  key.position.z=.51+withdraw;key.rotation.z=wheel.rotation.z=angle;
  return key.localToWorld(new T.Vector3(1.934,.072,.02));
 };
}

export function engineer(scene){
 const glow=chapel(scene,false);
 desk(scene);
 const turn=model(scene,[.007,1.026,-.53],.155);
 const mara=traveller(scene,'mara',[-.446,0,.512],-.439);
 const parts=[[-.729,1.08,.111,.143,12],[.432,1.069,.128,.121,9],[.626,1.188,-.335,.253,20]].map(([x,y,z,r,n])=>{
  const wheel=cut(scene,m=>gear(m,r,n),.494,.342);
  wheel.position.set(x,y,z);wheel.rotation.x=-1.19;
  return wheel;
 });
 return (t,u,frame)=>{
  const raise=smooth(.16,5.284,t),push=smooth(11.56,15.968,t);
  glow(t);
  const handle=turn(.132-.821*push,.55*(1-push));
  mara.root.position.x=-.39+.173*raise;
  mara.play(t,{turn:-.079+.075*sin(.58*t),nod:.269+.073*raise,lean:.213+.116*raise,
   reachLeft:[-.129,.947,-.353]});
  const rest=new T.Vector3(-.103,.995,.192);
  mara.gripRight(rest.lerp(handle,smooth(3.6,8.969,t)));
  frame([-.194+.27*raise,1.318-.079*raise,.144-.442*raise],.26+.422*raise-.147*push,
   .07+.356*raise+.041*push,3.016-1.169*raise-.137*push,1.652-.302*raise-.126*push);
 };
}

export function exile(scene){
 const glow=chapel(scene,true);desk(scene);papers(scene);
 const turn=model(scene,[-.751,.998,-.834],.069);
 const mara=traveller(scene,'mara',[-.359,0,.548],-.322);
 const quillPen=quill(scene),pen=quillPen.root;
 pen.scale.setScalar(.357);
 const r=rng(74661),positions=[];
 for(let i=0;i<1090;i++)positions.push(r(-4.5,4.5),r(0,6),r(-11,-3.1));
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const snow=new T.Points(geometry,new T.PointsMaterial({size:.034,color:0xffecb8,depthWrite:false}));
 scene.add(snow);
 return (t,u,frame)=>{
  glow(t);turn(-.181,0);
  const lift=smooth(1,7,t),drop=smooth(8.1,12.08,t);
  const x=-.369+u*.669,z=-.078-.146*u+.032*cos(t*4.342);
  pen.position.set(x,.964+.017*Math.max(0,sin(t*3.19)),z);
  pen.rotation.set(.393+.064*sin(2.041*t),-.495,-.453+.043*cos(t*3.99));
  quillPen.feather.rotation.x=.123*cos(t*4.74);
  mara.root.position.x=-.463+.306*u;
  mara.play(t,{turn:-.33*u,nod:.283+.171*lift,lean:.187+.108*lift,
   reachLeft:[-.232,.982,-.416]});
  mara.gripRight(pen.localToWorld(new T.Vector3(0,.422,0)));
  const a=geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   const k=i*3;
   a.setXY(i,positions[k]+.416*sin(.567*t+positions[k+2]),6-(positions[k+1]+.53*t)%6);
  }
  a.needsUpdate=true;
  frame([-.209+.303*u,1.402-.423*lift,.068-.253*lift],.56+.375*lift-.288*drop,
   .181+.978*lift,3.345-1.91*lift+.322*drop,1.736-.763*lift+.139*drop);
 };
}

export function treatment(scene){
 const glow=chapel(scene,true,true);
 const mara=traveller(scene,'mara',[.206,0,.12],.847,.934);
 const ana=traveller(scene,'ana',[-.343,0,-.105],-1.341,.985);
 cut(mara.head,m=>{
  m.lathe([0,.039,.021],[[0,.148,.178],[.034,.146,.182],[.05,.147,.181]],j=>j?'eed9b1':'b59770',0,24);
  m.oval([-.124,.063,.126],[.024,.016,.021],'9b3f26',0,7,4);
 },.013,.938);
 const needle=cut(scene,m=>m.rod([-.048,0,0],[.046,0,0],.002,.005,gilt,0,6),.629,.14);
 return (t,u,frame)=>{
  glow(t);
  const finish=smooth(1.52,3.38,t),release=smooth(4.391,7.642,t),leave=smooth(7.85,11.172,t);
  mara.play(t,{turn:.089-.407*leave,nod:.175+.092*release,lean:.044});
  mara.root.updateMatrixWorld(true);
  const stitch=mara.head.localToWorld(new T.Vector3(-.129,.059,.151));
  stitch.x-=.106*finish+.207*release;stitch.y+=.035*sin(3*t)-.315*release;stitch.z+=.137*finish;
  needle.position.copy(stitch);
  needle.rotation.z=-.39+.734*finish;needle.visible=t<4.91;
  ana.play(t,{turn:.073*finish-.21*release,nod:.096+.062*finish,lean:.098*(1-release),
   reachLeft:[-.043,1.391-.439*release,-.537+.219*release]});
  ana.gripRight(stitch);
  frame([-.047,1.383-.039*leave,.012],.228-.601*u,.035+.052*u,1.923+.827*release,1.074+.512*release);
 };
}
