import * as T from './vendor/three.module.min.js';
import {Forge,group,gilt,gold,brass,ivory,red,METAL,GLOW,WOOD,GLAZE,CLOTH,MOSAIC,PI,TAU,
 arc,shift,tint,lerp,mix,clamp,sin,cos,smooth,rng,zero} from './forge.mjs';
import {crown,star,ray,oak} from './road-craft.mjs';
import {glove} from './vestments.mjs';

const both=[-1,1],wine='911b12',lapis='112842',turquoise='25cbd3',vellum='ead4a2';

// The sealed figure goes down with the stone. One small, intact roundel
// comes back up where Mara is standing, its rim still shedding water.
function votive(art){
 const icon=group(art.actors),m=new Forge(),r=rng(8704);
 const p=(a,d,z=0)=>[cos(a)*d,sin(a)*d,z];
 const tile=(a,d)=>p(a,d,.093-.092*d*d+r(-.001,.001));
 const uv=([x,y])=>[.5+.622*x,.564+.622*y];
 for(let j=0;j<21;j++){
  const n=8+j*4,inner=j*.033+.0005,outer=inner+.0328;
  for(let i=0;i<n;i++){
   const a=TAU*(i+(j%2)*.5)/n,b=a+TAU/n-.00073;
   const corners=[tile(a,inner),tile(a,outer),tile(b,outer),tile(b,inner)];
   m.quad(...corners,gold,MOSAIC,null,corners.map(uv));
  }
 }
 m.rod([0,0,-.153],[0,0,-.016],.678,.81,'61341e',METAL,72);
 m.ring([0,0,-.006],0,.83,brass,METAL,80,'xy');
 for(const [d,z,w,c] of [[.701,.051,.009,gilt],[.713,.046,.006,gold],[.776,.047,.015,brass],[.81,.03,.021,gold]]){
  m.tube(Array.from({length:97},(_,i)=>p(i*TAU/96,d,z)),w,c,METAL);
 }
 m.ring([0,0,.011],.707,.8,lapis,GLAZE,96,'xy');
 for(let i=0;i<32;i++){
  const a=i*TAU/32;
  star(m,p(a,.747,.045),.039,i%4?gilt:gold,8);
  m.oval(p(a+.094,.744,.04),[.019,.019,.016],i%2?wine:turquoise,GLAZE,7,3);
  if(i%4===0){
   const q=p(a,.811,.037);
   m.oval(q,[.046,.046,.035],gold,METAL,10,5);
   m.oval(shift(q,0,0,.019),[.032,.032,.031],i%8?wine:'287a7d',GLAZE,8,4);
  }
 }
 for(const s of both){
  const q=[s*.157,-.212,.1];
  m.rod(q,shift(q,0,.095),.013,.002,'213b60',GLAZE);
  m.oval(q,[.015,.021,.015],turquoise,GLAZE,7,4);
  m.oval(shift(q,-.006,.008,.012),[.004,.008,.008],ivory,GLOW,5,3);
 }
 m.bake(icon,art.paint);
 const wheels=[0,1].map(j=>{
  const a=new Forge();
  for(let i=0;i<32;i++){
   const angle=i*TAU/32;
   const point=(k,radius)=>p(angle+k,radius,-.108-j*.063);
   const length=i%2?.992:1.101+j*.087;
   a.quad(point(-.053,.844),point(0,.702),point(.053,.844),point(0,length),j?brass:gold,METAL);
   a.tri(point(0,.857),point(.053,.844),point(0,length),gilt,METAL);
   a.oval(point(0,length+.036),[.015,.015,.013],gilt,GLOW,6,3);
  }
  a.ring([0,0,-.08],1.082,1.091,gold,METAL,89,'xy');
  return a.bake(icon,art.paint);
 });
 const dew=new Forge();
 for(let i=0;i<37;i++){
  const q=ray(zero,i*.001+.022,i*2.16);
  dew.rod(q,shift(q,0,r(.018,.087)),r(.003,.011),.001,i%3?turquoise:gilt,GLOW,4);
 }
 const drops=both.map(s=>dew.bake(icon,art.paint,[s*.39,-.74,.01]));
 return (shot,t,time)=>{
  const progress=shot.relic==='ascend'?smooth(.013,.78,t):shot.relic==='sink'?1-smooth(.133,.852,t):shot.relic==='icon'?1:0;
  icon.visible=progress>.045;
  const centre=[0,-.954+2.555*progress+.018*sin(time*1.443),.927];
  icon.position.set(...centre);icon.rotation.set(-.084+.044*sin(time),.117*cos(.811*time),.031*sin(time));
  for(let i=0;i<2;i++){
   wheels[i].rotation.z=both[i]*.067*time;
   wheels[i].scale.setScalar(.43+.57*smooth(.031,.96,progress));
   const phase=(time*.923+i*.38)%1;
   drops[i].position.y=-.749-.924*phase*phase;
   drops[i].scale.y=.4+phase*2.4;
   drops[i].visible=progress<1||shot.relic==='ascend';
  }
  return {icon:centre};
 };
}

// A flashback to the warning bell on Candle Row. The shaft continues on
// into the timber. The severed line has its own fall and the clapper swings
// clear of the bell. The little brass chips leave the near side of the lip.
function warning(art){
 const p=[0,2.54,.86],frame=group(art.actors,p),m=new Forge(),r=rng(814);
 for(const side of both){
  const x=side*.778;
  m.box([x,.11,-.071],[.228,3.54,.323],'624022',WOOD);
  for(const height of [-.23,.56,1.295]){
   m.box([x,height,-.071],[.255,.076,.353],brass,METAL);
   for(const z of [-1,1])m.box([x,height+.042*z,-.071],[.263,.007,.356],gold,METAL);
  }
  for(const j of [-1,1])m.rod([x+j*.075,-.217,.09],[x+j*.075,-.217,.13],.016,.013,gilt,METAL);
 }
 m.box([0,1.416,-.086],[2.43,.234,.254],'583527',WOOD);
 m.ring([0,1.105,0],.123,.17,brass,METAL,24,'xy');
 m.bake(frame,art.paint);
 const bell=new Forge();
 bell.lathe(zero,[[.281,.584],[.298,.608],[.372,.599],[.392,.543],[.493,.442],[.584,.382],[.847,.326],[.937,.305],[.984,.21],[1.014,.133]],
  i=>[gold,brass,gilt,gold,brass,'a76c2a','835127',gold,brass][i],METAL,42,0,.48,null,false);
 bell.lathe(zero,[[.282,.583],[.277,.537],[.373,.499],[.735,.283]],'51301b',METAL,38,0,0,null,false);
 for(const [h,d] of [[.319,.607],[.493,.442],[.859,.327]])bell.lathe(zero,[[h,d+.014],[h+.024,d+.011]],gilt,METAL,42,0,.35,null,false);
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  bell.quad(arc(zero,a-.084,.419,.567),arc(zero,a,.35,.807),arc(zero,a+.084,.419,.567),arc(zero,a,.461,.511),i%3?gold:lapis,METAL);
  if(!(i%3))bell.oval(arc(zero,a,.424,.583),[.031,.057,.032],wine,GLAZE,7,4);
 }
 const bronze=bell.bake(frame,art.paint);
 const clapper=new Forge();
 clapper.rod([0,.118,0],[0,.849,0],.055,.046,brass,METAL);
 clapper.oval([0,.135,0],[.117,.102,.116],gold,METAL,11,6);
 clapper.bake(bronze,art.paint);
 const cable=(length,sign)=>{
  const b=new Forge();
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   const path=Array.from({length:Math.ceil(length*96)+1},(_,j)=>{
    const y=Math.min(length,j/96);
    return arc(zero,a+y*46,.017,y*sign);
   });
   b.tube(path,.016,i%2?'986234':'e0bb71',CLOTH,5);
   b.rod(path[0],[r(-.045,.045),-sign*r(.019,.065),r(-.03,.03)],.008,.001,ivory,CLOTH,4);
  }
  return b.bake(frame,art.paint);
 };
 const loose=cable(1.622,-1),fixed=cable(.14,1),dart=new Forge();
 dart.rod([-1.116,0,0],[-.086,0,0],.017,.015,'b38453',WOOD);
 dart.rod([-.123,0,0],zero,.046,0,'adc1bb',METAL,5);
 for(let j=0;j<3;j++){
  const plume=new Forge();
  plume.quad([-1.097,0,0],[-1.126,.076,0],[-.916,.061,0],[-.831,0,0],j?wine:ivory,CLOTH);
  dart.stamp(plume,zero,0,1,j*TAU/3);
 }
 for(let i=0;i<4;i++)dart.rod([-.22+i*.021,0,0],[-.207+i*.021,0,0],.017,.017,gold,METAL);
 const shaft=dart.bake(frame,art.paint);
 const shards=Array.from({length:14},(_,i)=>{
  const chip=new Forge();
  chip.panel([[0,.03,0],[.026,.015,.009],[.034,-.043,.011],[-.021,-.011,0]],i%4?gold:gilt,METAL,.013);
  return {piece:chip.bake(frame,art.paint),v:[r(-1.9,-.21),r(.3,1.32),r(1,2.12)]};
 });
 return (shot,t)=>{
  frame.visible=shot.relic==='warning';
  if(!frame.visible)return;
  const age=Math.max(0,t-.454),fall=age*3.48;
  const x=Math.min(.778,(t-.454)*8.55);
  shaft.position.set(x,x*.127+.016*sin(fall*91)*Math.exp(-fall*5),.016);
  shaft.rotation.z=.127+.057*sin(fall*86)*Math.exp(-fall*4);
  loose.position.set(.13*sin(fall*3),-3.1*fall*fall,.13*fall);
  loose.rotation.z=.4*fall;
  fixed.rotation.z=.344*sin(fall*9.15)*Math.exp(-fall*1.8);
  bronze.rotation.z=.091*sin(fall*10.88)*Math.exp(-fall*1.64);
  for(const [i,{piece,v}] of shards.entries()){
   const dt=Math.max(0,fall-.232);
   piece.visible=dt>0&&dt<1.46;
   piece.position.set(.69+v[0]*dt,.159+v[1]*dt-dt*dt,v[2]*dt);
   piece.rotation.set(16*dt+2*i,9*dt+i,11*dt);
  }
  return {rope:p};
 };
}
// Pen strokes in the plane of the right-hand folio. The two people have
// different hands. Ivo's capitals are a bow, Mara rules her last stroke.
const cursive=[
 [[0,7],[4,9],[7,8],[4,8],[2,1],[-1,0],[4,1],[7,4],[8,1],[10,1],[13,5],[12,3],[15,4],[13,2],[13,0],[16,1],[17,4],[15,4],[16,2],[20,3],
 [20,-1],[24,4],[29,10],[28,5],[28,0],[30,1],[27,3],[23,3],[30,3],[35,5],[33,4],[34,1],[31,0],[34,1],[37,6],[39,10],[39,7],[35,0],[39,4],[40,4],[39,0],[42,1],[48,3],[41,2],[26,-1],[15,-2]],
 [[0,0],[2,8],[4,3],[9,9],[7,0],[12,4],[10,5],[8,1],[10,1],[12,4],[11,1],[13,2],[15,5],[14,1],[16,4],[18,4],[21,4],[19,5],[17,1],[19,1],[21,4],[20,1],[23,2],
 [25,8],[22,9],[26,8],[27,0],[32,9],[30,5],[31,2],[35,4],[33,5],[31,2],[33,1],[37,4],[36,1],[40,5],[39,1],[43,4],[42,1],[46,5],[45,1],[48,2],[45,0],[23,-2],[12,-2]]
];
function signatures(art,desk){
 const strokes=cursive.map((path,i)=>{
  const curve=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(.071+.0088*x,.0101,.036+.126*i-y*.0086)));
  const points=curve.getSpacedPoints(325);
  const blade=new Forge();
  blade.tube(points.map(a=>a.toArray()),points.map((a,j)=>.0013+.00095*(1+sin(j*.369))),i?'331e1e':'18212c',GLAZE,4);
  const mesh=blade.bake(desk,art.paint);
  return {curve,mesh};
 });
 const nib=new Forge(),pen=group(desk);
 nib.rod(zero,[0,.034,0],.0006,.0081,'714127',METAL);
 nib.rod([0,.034,0],[0,.285,0],.0088,.0059,'c5a268',WOOD);
 for(const h of [.043,.055,.174,.181])nib.rod([0,h,0],[0,h+.006,0],.0098,.0098,gold,METAL);
 const shaft=s=>[.038*s*s,.17+.366*s,-.073*s*s];
 for(const sign of both){
  for(let i=0;i<38;i++){
   const k=i/38,q=shaft(k);
   const length=(1-k)*.008+.053*Math.pow(sin(PI*k),.52);
   nib.tri(q,shift(q,.022*sign*length,.012),
    shift(q,length*sign,.048*(1-k)+.006,-.013),i%4?sign<0?'d9d3b6':'fbedd3':'988461',CLOTH);
  }
 }
 nib.tube(Array.from({length:25},(_,j)=>shaft(j/24)),.0031,ivory,CLOTH,5);
 nib.bake(pen,art.paint);
 const grip=new Forge();
 glove(grip,1);
 grip.rod([.004,-.007,0],[.161,.033,.074],.04,.063,'483628',CLOTH);
 for(let i=0;i<3;i++){
  const p=[.073+.008*i,.009+.003*i,.034+.004*i];
  grip.rod(p,shift(p,.007,.002,.003),.059,.059,i===1?lapis:gilt,METAL);
 }
 grip.rod([.152,.032,.073],[1.516,.328,.853],.074,.192,lapis,CLOTH,12);
 for(let i=0;i<5;i++){
  const q=[.179+.014*i,.038+.003*i,.088+.008*i];
  const width=.078+.0016*i;
  grip.rod(q,shift(q,.014,.003,.008),width,width+.0016,[gold,wine,brass,wine,gilt][i],METAL,12);
 }
 const hand=grip.bake(pen,art.paint,[.031,.109,0]);
 return (shot,t)=>{
  pen.visible=shot.relic==='sign';
  if(!pen.visible)return strokes.forEach(({mesh})=>mesh.visible=false);
  const line=t<.473?0:1;
  const phase=line?(t-.473)/.399:(t-.042)/.367;
  const u=clamp(phase),lift=Math.max(0,-phase,phase-1);
  for(const [i,{mesh}] of strokes.entries()){
   mesh.visible=line>=i;
   mesh.geometry.setDrawRange(0,24*Math.floor((i===line?u:1)*325));
  }
  pen.position.copy(strokes[line].curve.getPointAt(u));
  pen.rotation.set(.33+.053*cos(u*21),-.272+sin(u*19)*.047,-.52+sin(u*13)*.11);
  hand.rotation.set(-.37,.17,.55);
  if(!line&&u===1){
   pen.position.lerp(strokes[1].curve.getPoint(0),smooth(.409,.473,t));
   pen.position.y+=.084*sin(PI*clamp((t-.409)/.064));
  }else if(line&&u===1){
   const away=smooth(.872,1,t);
   pen.position.x+=away*1.12;pen.position.y+=away*.235;
  }else pen.position.y+=lift*.69;
 };
}

function account(art){
 const desk=group(art.actors,[0,1.962,.891]),book=new Forge(),r=rng(5213);
 const route=[.288,1.976,.93];
 const inch=(x,z,w,d,c=brass,y=.006)=>book.box([x,y,z],[w,.0016,d],c,GLAZE);
 for(let i=-5;i<=5;i++){
  book.box([0,-.141,i*.206],[3.32,.153,.204],r.pick(oak),WOOD);
  for(const x of [-.874,.874])book.rod([x,-.074,i*.206],[x,-.063,i*.206],.018,.013,brass,METAL,6);
 }
 for(const s of both){
  book.box([s*.28,-.056,0],[.569,.031,.746],'51150d',CLOTH);
  for(let j=0;j<7;j++){
   book.box([s*.276,-.039+.0059*j,0],[.542,.007,.702],j===6?vellum:r.pick(['c39758','bea370','91633e']),CLOTH,r(-.007,.007));
  }
  for(const x of [.041,.511])inch(x*s,0,.0021,.637,wine);
  for(const z of [-.312,.312])inch(.276*s,z,.507,.0024,wine);
  for(const h of [-.327,-.295,.295,.327]){
   for(const x of [.029,.521])star(book,[s*x,.007,h],.016,gold,8,'xz');
  }
  for(let i=0;i<(s<0?14:4);i++){
   const z=-.243+i*.037;
   inch(s*.277,z+.011,.428,.0016,'966e51');
   for(let j=0;j<3;j++){
    const start=.076+j*.14;
    const line=Array.from({length:rngSize(r)},(_,k)=>[s*(start+k*.006),.008,z+r(-.003,.003)-.011*((k*.614)%1)]);
    book.tube(line,.0016,i%5?'52382b':wine,GLAZE,3);
   }
  }
 }
 function rngSize(rand){return Math.floor(rand(9,20))}
 for(let i=0;i<2;i++)inch(.284,.047+i*.126,.428,.0026,'93613b');
 book.rod([0,0,-.372],[0,0,.374],.012,.013,'4e2717',CLOTH);
 for(let j=0;j<10;j++)book.box([0,.012,(j-4.5)*.068],[.029,.006,.003],gold,METAL);
 const wax=[.401,.013,.253];
 book.lathe(wax,[[-.007,.046],[.003,.051],[.013,.044],[.016,.031]],wine,GLAZE,14);
 book.ring(shift(wax,0,.017),.029,.034,'df6741',GLAZE,23);
 const seal=new Forge();crown(seal,zero,.039,'ed9e54',GLAZE);
 book.stamp(seal,shift(wax,0,.018,.012),0,1,-PI/2);
 for(let i=0;i<37;i++){
  const x=r(-.698,.773),z=r(-.511,.414);
  if(Math.abs(x)<.549&&Math.abs(z)<.357)continue;
  book.oval([x,-.054,z],[.008,.007,.021],i%3?'e5ae44':'b58035',CLOTH,7,3);
 }
 const bottle=[.663,-.063,-.116];
 book.lathe(bottle,[[0,.094],[.009,.092],[.117,.079],[.147,.044],[.166,.053],[.173,.05]],
  i=>i%2?'08162c':brass,GLAZE,12);
 book.ring(shift(bottle,0,.174),.039,.054,gold,METAL,20);
 const candle=[-.402,-.067,-.478];
 book.lathe(candle,[[0,.101],[.018,.132],[.061,.052],[.133,.041],[.151,.087],[.207,.076]],gold,METAL,14);
 book.rod(shift(candle,0,.18),shift(candle,0,.398),.057,.05,ivory,CLOTH,15);
 book.rod(shift(candle,0,.392),shift(candle,0,.437),.009,.007,'491508',WOOD);
 const flame=new Forge();
 flame.oval([0,.016,0],[.023,.053,.024],'ffb329',GLOW,9,5);
 flame.rod(zero,[0,.111,0],.023,0,'ffdf86',GLOW);
 const fire=flame.bake(desk,art.paint,shift(candle,0,.431));
 book.bake(desk,art.paint);
 const write=signatures(art,desk);
 return (shot,t,time)=>{
  desk.visible=shot.relic==='page'||shot.relic==='sign';
  if(!desk.visible)return;
  fire.rotation.z=.14*sin(6.11*time);fire.scale.y=1+.096*sin(11*time);
  art.u.flame.value.set(-.396,2.351,.418);
  art.u.beacon.value=.88;
  write(shot,t);
  return {ledger:route};
 };
}
function entry(art,actor){
 const m=new Forge();
 m.box(zero,[.224,.139,.013],vellum,CLOTH);
 for(let i=0;i<5;i++)m.box([-.027,.061-.024*i,.009],[.117,.004,.002],'5d2f17',GLAZE);
 m.box([.054,0,.011],[.011,.141,.002],wine,CLOTH);
 m.rod([.057,0,.01],[.057,0,.027],.031,.027,wine,GLAZE,11);
 crown(m,[.057,-.009,.028],.031,gilt);
 const page=m.bake(actor.arms[0].hand,art.paint,[.064,.057,.006]);
 page.rotation.set(-.435,.496,-.239);
 return shot=>{page.visible=shot.relic==='slip'};
}
export function relics(art,reel,crew){
 const effects=[];
 if(reel.id==='bell-out')effects.push(votive(art));
 if(reel.battle==='thresh')effects.push(entry(art,crew.archer));
 if(reel.id==='thresh-out')effects.push(warning(art),account(art));
 return {update(shot,t,time){
  const anchors={};
  for(const effect of effects)Object.assign(anchors,effect(shot,t,time));
  return anchors;
 }};
}
