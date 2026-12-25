import {PI,sin,cos,zero,front,up,group,shift,add,sub,mul,lerp,rgb,clamp,FUR,METAL,ENAMEL,BROCADE,GLOW} from '../../../../shrine/forge.mjs';
import {piece,path,polar,jewel,blade,ridge,rivet,chain,halo,sides,brass,gold,leaf,red,lapis,
 peacock,turquoise,sun} from '../../../../v3/heroic/kamen-craft.mjs';
import {night,black,coal,iron,flint,slate,burgundy,cinnabar,copper,amber,biscuit,yolk,blue,
 wheat,tress as plume} from './hunger-craft.mjs';
import {field,egg,mottle,grain} from '../command/spirit-sculpt.mjs';

export const breast=[0,1.354,-.032];
export const scruff=[0,3.312,-1.828];

function coat([x,y,z],[,ny]){
 const stroke=mottle(x*4,y*4,z*1.4),wash=mottle(x*.9+5,y*.9,z*.9);
 let c=lerp(rgb(night),rgb(iron),clamp(wash*1.6-.25));
 c=lerp(c,rgb(flint),clamp(ny*.8+stroke-.85));
 return lerp(c,rgb(slate),clamp((stroke-.64)*2.6)*.6);
}
function hide(m){
 // Hips, saddle, the deep ribcage of a running wolf and a high nape, all
 // one rounded body under the raked locks.
 const f=field([-1.62,.66,-4.72],[1.62,4.1,.42],.15*grain(m));
 f.join(...[[-4.3,2.19,.52,.56],[-4.0,2.18,.95,.92],[-3.6,2.17,1.11,1.03],[-3.07,2.28,1.1,.98],
  [-2.42,2.21,1.29,1.21],[-1.73,2.19,1.43,1.4],[-1.26,2.19,1.33,1.37],[-.77,2.25,1.02,1.2],
  [-.52,2.29,.72,.98]].map(([z,y,w,h],i)=>egg([0,y,z],[w,h,.48],i?.22:0)));
 f.join(egg([0,3.05,-1.5],[1.16,.95,1.1],.3));
 f.skin(m,coat,FUR);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // The head drops below the nape in the closing bite. Rake the fur
  // backwards over that exposed crest in alternating dark and silver locks.
  for(let i=0;i<11;i++){
   const k=i/10;
   plume(m,p(.032+.714*k,4.369-.263*k,-.223-.462*k),
    p(.149+1.153*k,4.998-.603*k+.127*sin(i*3.961),-2.067+.236*cos(i*2.761)),
    .206,.177,i%2?coal:iron,i%3?flint:slate,.056*s,up);
   if(i%3===0)plume(m,p(.134+.696*k,4.473-.271*k,-.409-.449*k),
    p(.108+1.074*k,5.079-.586*k,-1.876+.263*cos(i*2.761)),
    .045,.058,brass,gold,.031*s,up,METAL);
  }
  for(let i=0;i<15;i++){
   const k=i/14,a=p(.096+.711*k,3.458-.236*k,-1.823-.141*k);
   const b=p(.588+1.431*k,4.52-2.612*k+.233*cos(3.296*i),-3.316-.284*sin(i*1.423));
   plume(m,a,b,.3,.3,i%3?coal:iron,i%2?flint:slate,.142*s,up);
  }
  for(let i=0;i<19;i++){
   const k=i/18;
   const a=p(.957+.231*sin(k*PI),2.849-.722*k,-1.917-1.719*k);
   const b=p(1.619+.188*cos(2.369*i),1.417-.394*sin(i*.713),-2.629-1.493*k);
   plume(m,a,b,.25,.2,i%3?black:coal,i%2?flint:iron,.093*s,[s,0,0]);
  }
  for(let i=0;i<13;i++){
   const k=i/12;
   const a=p(.467+.697*k,3.064+.269*cos(i*4.237),-.494-.44*k);
   const b=p(.466+1.815*k,1.249+.677*k+.218*sin(i*3.47),-.137-.682*k);
   plume(m,a,b,.235,.23,i%3===0?flint:coal,i%3?slate:iron,-.212*s);
  }
  const cords=path(9,t=>p(.22+1.297*t,1.633+.68*t+.12*sin(PI*t),-.14-.299*t*t));
  m.tube(cords,.172,burgundy,BROCADE,7);
  for(const d of sides)m.tube(cords.map(q=>shift(q,d*.064,-s*d*.101,.094)),.039,gold,METAL,5);
  for(const i of [1,3,5,7]){
   const A=shift(cords[i],0,0,.192);
   jewel(m,A,.08,.096,i===3?turquoise:gold,i===3?GLOW:METAL,6);
  }
  chain(m,p(1.603,2.617,-.653),p(.292,1.764,.024),.586,13,.08);
  chain(m,p(1.582,2.357,-.517),p(.531,1.349,.171),.619,14,.077);
  // An embroidered saddlecloth rippling along the flanks, visible from
  // behind in the sidestep and from above in the leap.
  const row=(t,d)=>p(.317+1.166*t,3.268-1.485*t*t,-2.974-.751*d-.088*sin(t*PI));
  for(let i=0;i<6;i++){
   const a=i/6,b=(i+1)/6;
   m.quad(row(a,0),row(b,0),row(b,1),row(a,1),i%2?burgundy:red,BROCADE);
   const A=shift(row((a+b)*.5,.51),.056*s,.031);
   m.rod(A,shift(A,.039*s,.062),.102,.031,leaf,METAL,5);
  }
  for(const t of [.017,.161,.918,1.013])m.tube(path(8,u=>shift(row(u,t),.021*s,.039)),.036,leaf,METAL,5);
 }
 for(let i=-5;i<=5;i++){
  const k=i/5;
  plume(m,[k*.729,1.874,-.534],[k*.898,.041+.586*Math.abs(k)+.146*cos(i*3.314),-.283-.143*k*k],
   .211,.261,i%2?black:iron,i%2?flint:slate,.097*k);
 }
}

function locket(m){
 // The rammed-grain seal is the only piece of Dask's regalia to survive
 // the change. It opens like two reaping hooks after both paws fail.
 halo(m,zero,.623,.234,.29,brass,METAL,24);
 halo(m,[0,0,.039],.589,.134,.063,lapis,ENAMEL,24);
 for(const r of [.633,.473])halo(m,[0,0,.062],r,.037,.036,leaf,METAL,24);
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  blade(m,polar(zero,a,.541,.057),polar(zero,a,i%4?.711:.829,.038),.066,.062,gold,METAL,leaf);
  rivet(m,polar(zero,a,.508,.084),.043,i%2?leaf:brass);
 }
 jewel(m,zero,.458,.454,cinnabar,ENAMEL,12);
 jewel(m,[0,0,.197],.299,.409,amber,GLOW,10);
 jewel(m,[0,0,.316],.186,.297,yolk,GLOW,8);
}

function husk(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const rim=[p(.032,-.421,.362),p(.279,-.306,.296),p(.449,-.103,.241),
  p(.419,.168,.261),p(.173,.419,.377),p(.028,.434,.412)];
 ridge(m,rim,p(.227,.061,.491),blue,ENAMEL,gold,.17,.176);
 for(let i=0;i<3;i++)blade(m,p(.063,-.301+.2*i,.441),p(.377-.026*i,-.063+.19*i,.427),.054,.05,
  gold,METAL,leaf,.063*s);
}

function mane(m,side,frontLayer){
 // One sheaf on each side curves like a wind-driven wave of grain.
 // The negative spaces between ripe ears read even in the overhead view.
 const count=frontLayer?10:13;
 for(let i=0;i<count;i++){
  const a=side*(.097+(frontLayer?i*.212:i*.169));
  const k=i/(count-1),wide=1+.092*sin(PI*k);
  const reach=3.697+.262*cos(i*2.886)-.538*k;
  const p=(r,t,z)=>[wide*r*sin(a+side*t),r*cos(a+side*t),z];
  if(frontLayer){
   const start=p(1.281,-.135,.069),tip=p(reach-.056,.036,-.104+.161*cos(i*3.789));
   m.tube([start,p(1.817,-.099,.054),p(2.418,-.018,.043),tip],[.067,.053,.041,.018],brass,METAL,5);
   wheat(m,p(1.78,-.079,.113),tip,.184+.031*cos(i*3.471),side*.097,7,true);
   const leafStart=p(1.341,-.119,.16),end=p(reach*.784,.14,.181);
   blade(m,leafStart,end,.13,.083,i%3===1?peacock:brass,METAL,leaf,.16*side);
   if(i%2===0){
    const knot=p(1.928,-.053,.237);
    jewel(m,knot,.092,.14,i%4?turquoise:red,i%4?GLOW:ENAMEL,6);
   }
  }else{
   const a0=p(.693,-.149,-.395),tip=p(reach*.931,.074,-.39+.186*sin(i*2.478));
   plume(m,a0,tip,.493,.247,iron,flint,side*.116);
   plume(m,p(1.169,-.091,-.211),p(reach*.874,.177,-.249),.288,.199,burgundy,copper,side*.097);
   blade(m,p(1.257,-.069,-.188),p(reach*.974,.136,-.224),.159,.121,
    i%2?brass:gold,METAL,leaf,side*.131);
   const x=p(1.724,-.147,-.093),y=p(reach*1.008,.123,-.257);
   m.rod(x,y,.031,.009,i%3?gold:sun,i%3?METAL:GLOW,5);
  }
 }
}

function collar(m){
 for(const s of sides){
  const p=(r,a,z)=>[s*r*sin(a),r*cos(a),z];
  for(let i=0;i<15;i++){
   const a=.179+i*.154;
   plume(m,p(.937,a-.16,.297),p(2.174+.173*cos(i*3.831),a+.121,.197+.319*sin(i)),
    .274,.287,i%2?iron:black,i%3===1?slate:flint,.179*s);
   plume(m,p(.936,a,.37),p(1.957+.267*sin(i*4.241),a+.109,.622+.129*cos(i)),
    .233,.258,i%2?coal:black,i%3===1?slate:iron,.113*s);
   if(i%2===0)blade(m,p(1.237,a-.077,.583),p(2.221,a+.141,.66),.052,.057,
    gold,METAL,leaf,.051*s);
  }
 }
 // The central wheat ear rises over the empty space between his ears.
 wheat(m,[0,1.511,.061],[.041,3.986,.109],.247,.026,8,true);
 for(const s of sides)blade(m,[0,1.896,-.043],[s*.426,3.954,-.023],.149,.08,brass,METAL,leaf,.127*s);
}

function tail(m,s){
 const backbone=path(12,u=>[s*(u*1.667+1.242*u*u),1.347*u*u-1.429*sin(PI*u),-1.109*u+.771*u*u]);
 const widths=backbone.map((_,i)=>.236+.274*sin(i*PI/12));
 m.tube(backbone,widths,black,FUR,9,true);
 for(let i=0;i<11;i++){
  const at=backbone[i],end=backbone[i+1];
  for(let k=0;k<6;k++){
   const a=k*PI/3+i*.258;
   const p=(r,q)=>shift(q,.087*s,r*sin(a),r*cos(a));
   plume(m,p(widths[i]*.581,at),shift(p(widths[i]*1.419,end),s*.184,.021*i),
    .124,.09,i>8?slate:iron,i>9?biscuit:flint,.041,front);
  }
 }
 wheat(m,backbone[9],shift(backbone[12],s*.111,.547),.143,.107,5);
}

export function pelt(parent,paint){
 const torso=piece(parent,paint,'The midnight pelt',zero,hide);
 const heart=piece(parent,paint,'The grain seal',breast,locket);
 const halves=sides.map(s=>piece(parent,paint,'Harvest seal · '+s,breast,m=>husk(m,s)));
 const maneRoot=group(parent,scruff);
 const fringe=piece(maneRoot,paint,'The sheaf between his ears',zero,collar);
 const sheaves=sides.flatMap(s=>[false,true].map(inner=>piece(maneRoot,paint,
  (inner?'Illuminated wheat':'Winter wheat')+' · '+s,zero,m=>mane(m,s,inner))));
 const brush=piece(parent,paint,'The sheaf of the tail',[0,2.318,-4.127],m=>tail(m,1));
 function pose(t,{awaken=1,power=0,bite=0,open=0,collapse=0,still=false}){
  const wind=still?0:sin(t*1.516);
  const flare=.472+.528*awaken;
  maneRoot.scale.set(flare*(1+.064*power-.222*collapse),flare*(1+.014*wind-.301*collapse),1);
  maneRoot.rotation.set(.019*wind-.063-.17*bite-.617*collapse,0,.027*wind);
  for(let i=0;i<4;i++){
   const s=i<2?-1:1;
   const wave=still?0:sin(t*2.164+i*2.289);
   sheaves[i].rotation.set(.024*wave,.083*s+.031*wind,
    s*(.164*(1-awaken)+.022*wave-.037*power+.082*bite));
  }
  for(const [i,s] of sides.entries()){
   const plate=halves[i];
   plate.position.set(s*.405*open,breast[1]-.171*open,breast[2]-.07*open);
   plate.rotation.set(-.053*open,s*.814*open,s*.37*open);
  }
  brush.rotation.set(-.063*wind,wind*.277-.072*bite,.069*wind-.584*collapse);
 }
 return {torso,heart,halves,fringe,sheaves,maneRoot,brush,pose};
}
