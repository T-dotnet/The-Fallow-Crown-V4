// The seventh tooth is still intact. Pierced leaves on the outer crown
// admit daylight, with a working shutter pair underneath for the breach.
import {group,shift,zero,PI,TAU,cos,sin,smooth,METAL,STEEL,ENAMEL,GLOW} from '../shrine/forge.mjs';
import {both,ear,grain,wheel,ray,row,leaf,saffron,bronze,lapis,iron,night,edge,brass,
 pale,garnet,verdigris,ice,cast,stone,bolt,relief,wheelwork,blade,lantern,rim} from './crown-work.mjs';

function threshold(m){
 for(const s of both){
  const at=(x,y,z=-.093)=>[s*x,y,z];
  // The spillway crew needs the centre 1.41 by 1.74 clear to release
  // the water. Even the deep rim of the wheel passes over this opening.
  for(const x of [1.031,1.853]){
   m.lathe(at(x,0,-.281),[[.001,.307],[.092,.304],[.189,.272],[.214,.298],[.319,.219],
    [1.763,.184],[1.837,.241],[1.928,.236],[2.162,.162],[3.046,.117]],
    j=>[iron,bronze,leaf,brass,iron,brass,saffron,bronze,iron][j],METAL,10);
   m.rod(at(x,.267,-.06),at(x,1.747,-.074),.069,.049,edge,STEEL,6);
   m.rod(at(x,.638,-.064),at(x,1.701,-.079),.081,.079,brass,METAL,8);
   m.rod(at(x,.627,-.064),at(x,.733,-.064),.093,.097,leaf,METAL,8);
  }
  const buttress=[at(.81,.259,-.31),at(1.338,.101,-.31),at(1.941,.303,-.31),
   at(1.879,2.736,-.31),at(.984,2.637,-.31)];
  relief(m,buttress,at(1.481,1.287,-.181),lapis,ENAMEL,.163);
  ear(m,at(1.433,.337),at(1.43,1.471),1.22,5,leaf);
  lantern(m,at(.983,1.78,.066),.194);
  for(let j=0;j<3;j++){
   const x=1.159+j*.127;
   m.tube([at(x,.018,-.198),at(x,.809,-.181),at(x+.113,1.826,-.147),at(1.618+j*.153,2.583,-.074)],
    [.047,.063,.086,.103],j===1?iron:bronze,STEEL,7);
  }
 }
}

function sluice(m,s){
 const at=(x,y,z=-.083)=>[s*x,y,z];
 const sheet=[at(0,.039),at(.811,.039),at(.811,1.749),at(.492,2.01),at(0,2.122)];
 relief(m,sheet,at(.366,.978,.068),lapis,ENAMEL,.18,saffron,.924);
 // Each half of the keyway is cut into its own moving door.
 for(let i=0;i<5;i++){
  const y=.142+i*.357;
  m.rod(at(.044,y,.013),at(.781,y,.019),.039,.043,iron,STEEL,6);
  for(const x of [.168,.577,.716])bolt(m,at(x,y,.065),.033);
 }
 const leafPath=[at(.039,.199,.078),at(.442,.231,.067),at(.174,.958,.094),
  ...row(12,t=>at(.394*sin(t*2.759+.202),1.268-.371*cos(t*2.759+.202),.073))];
 relief(m,leafPath,at(.102,1.132,.178),night,STEEL,.039,leaf,.76);
 ear(m,at(.581,.303,.068),at(.573,1.572,.094),1.102,5);
}

function prong(m,i){
 const a=PI/2+i*.348;
 const t=i===0?2.844:i%2?2.369:2.616;
 const p=(x,y,z=0)=>ray(zero,y,a+x,z);
 const outside=[p(-.17,1.729),p(-.153,2.03),p(-.064,t-.27),p(0,t),
  p(.064,t-.27),p(.153,2.03),p(.17,1.729)];
 const inside=[p(-.13,1.758,.066),p(-.117,2,.066),p(-.035,t-.285,.066),p(0,t-.174,.066),
  p(.035,t-.285,.066),p(.117,2,.066),p(.13,1.758,.066)];
 const back=outside.map(q=>shift(q,0,0,-.19));
 m.join(back,outside,bronze,METAL);
 m.join(outside,inside,j=>j<3?leaf:saffron,METAL);
 m.join(inside,back,iron,STEEL);
 // A deliberately openwork silhouette with a single long grain of glass.
 const axisA=p(0,1.882,.074),axisB=p(0,t-.184,.069);
 grain(m,axisA,axisB,i%2?.068:.101,i%2?verdigris:lapis,ENAMEL);
 grain(m,p(0,1.877,.126),p(0,t-.257,.135),i%2?.021:.033,leaf,METAL);
 for(const s of both){
  const root=p(.088*s,1.971,.094),tip=p(.071*s,t-.231,.091);
  m.tube([root,p(.097*s,2.107,.098),tip],[.018,.021,.002],saffron,METAL,5);
 }
 stone(m,p(0,1.928,.164),.079,.114,i%2?garnet:'13b8bf');
}

function diadem(m){
 // A half-circle of massive dark steel supports seven hinged lancets.
 const curve=(r,z)=>row(48,t=>ray(zero,r,-.624+t*(PI+1.248),z));
 const a=curve(2.059,-.121),b=curve(1.742,-.121),c=curve(2.059,-.369),d=curve(1.742,-.369);
 for(const [l,r,col] of [[a,b,lapis],[b,d,bronze],[d,c,iron],[c,a,brass]])m.join(l,r,col,METAL,false);
 for(const r of [1.768,2.039])m.tube(curve(r,-.087),.032,leaf,METAL,6);
 for(let i=-3;i<=3;i++)prong(m,i);
 for(const s of both){
  const q=(a,r,z=0)=>ray(zero,r,PI/2+s*a,z);
  for(let i=0;i<4;i++)grain(m,q(1.277+.203*i,1.871),q(1.432+i*.204,2.132),.093,saffron);
  m.tube(row(16,t=>q(1.246+.897*t,1.889,.076)),.031,saffron,METAL,5);
 }
}

function lock(m){
 // A double bow, the same shape as the key held before the commander.
 // The coloured wheel revolves behind this stationary emblem.
 wheel(m,[0,0,.047],.706,.207,night,STEEL,40);
 rim(m,[0,0,.089],.681,.068,.039,saffron);
 rim(m,[0,0,.067],.581,.042,.019,lapis);
 for(const s of both){
  rim(m,[s*.168,.237,.161],.191,.069,.084,leaf,24);
  grain(m,[s*.281,-.371,.132],[s*.473,.068,.168],.087,brass);
  grain(m,[s*.381,.04,.134],[s*.262,-.117,.178],.048,leaf);
 }
 rim(m,[0,.073,.187],.121,.051,.061,brass,20);
 m.rod([0,.007,.139],[0,-.428,.139],.077,.063,saffron,METAL,9);
 m.box([.115,-.356,.139],[.198,.099,.092],leaf,METAL);
 for(const x of [.079,.188])m.box([x,-.298,.139],[.051,.117,.087],saffron,METAL);
 stone(m,[0,.117,.212],.077,.099,ice,GLOW);
}

function zodiac(m){
 wheelwork(m,zero,1.553,28,lapis);
 const p=(r,a,z=0)=>ray(zero,r,a,z);
 rim(m,[0,0,.117],1.074,.209,.098,lapis,48,ENAMEL);
 for(const r of [.883,1.064])m.ring([0,0,.127],r-.024,r,leaf,METAL,56,'xy');
 for(let i=0;i<28;i++){
  const a=i*TAU/28;
  stone(m,p(.975,a,.132),.061,.071,i%2?garnet:ice,i%2?ENAMEL:GLOW,6);
  const q=(u,r)=>p(r,a+u,.053);
  if(i%2)continue;
  m.tri(q(0,.726),q(-.057,1.24),q(.057,1.24),iron,STEEL);
  m.tri(q(0,1.56),q(-.066,1.379),q(.066,1.379),brass,METAL);
  m.tri(q(0,1.516),q(-.028,1.391),q(.028,1.391),leaf,METAL);
 }
}

// A locking dog lifts clear of the rotating register on the last strike.
function dog(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 blade(m,zero,p(.472,.864,.049),.173,s*.039,lapis);
 m.rod(p(.094,.095,0),p(.291,.564,.013),.073,.056,iron,STEEL,7);
 wheel(m,[0,0,.121],.176,.182,brass,METAL,14);
 stone(m,[0,0,.127],.124,.126,garnet);
}
export function gate(root,paint){
 cast(root,paint,'Spillway piers',threshold);
 const doors=both.map(s=>cast(root,paint,s<0?'West gate':'East gate',m=>sluice(m,s)));
 const crown=group(root,[0,3.472,-.177]);
 crown.name='Seven-point crown';
 cast(crown,paint,'Pierced aureole',diadem);
 const ring=cast(crown,paint,'Twenty-eight teeth',zodiac,[0,0,.059]);
 cast(crown,paint,'The seventh key',lock,[0,0,.271]);
 const strike=cast(crown,paint,'Key warning',m=>{
  rim(m,zero,.743,.054,.011,ice,36,GLOW);
  for(let i=0;i<14;i++){
   const q=a=>ray(zero,.701,(a+i)*TAU/14);
   m.tri(q(-.216),ray(zero,1.013,i*TAU/14),q(.216),pale,GLOW);
  }
 },[0,0,.319]);
 const dogs=both.map(s=>cast(root,paint,'Locking dog',m=>dog(m,s),[s*.858,1.861,.111]));
 return (t,k)=>{
  const release=smooth(.12,.72,k.breach);
  const spent=Math.max(k.loss,k.breach);
  for(let i=0;i<2;i++){
   const s=both[i];
   doors[i].position.x=s*release*.912;
   doors[i].position.y=-.026*release;
   dogs[i].rotation.z=-s*(.621+.193*k.wind-.316*k.fire+.928*release);
   dogs[i].position.x=s*(.858+.236*release);
   dogs[i].position.y=1.861-.402*release;
  }
  crown.rotation.x=-.041*k.wind+.052*k.fire-.117*k.hit-.67*spent;
  crown.rotation.z=.014*sin(t*.871)*(1-spent)+.04*k.side*k.hit+.098*spent;
  crown.position.y=3.472-.194*k.fire-.381*spent;
  ring.rotation.z=(.375*sin(t*.31)+.671*k.wind-.522*k.fire)*(1-spent)+2.63*release;
  strike.visible=k.side===0&&k.wind+k.fire>.062&&spent<.2;
  strike.scale.setScalar(.882+.138*k.wind+.309*k.fire);
  strike.rotation.z=-t*.328;
 };
}
