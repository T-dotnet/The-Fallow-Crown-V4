// The royal millsmiths worked in fire-gilt iron over red bole. The wheel
// repeats the wheat device cast into the gate. Its hub is a bronze falcon.
import {Forge,PI,TAU,sin,cos,mix,lerp,shift,zero,
 gold,gilt,brass,METAL,GLOW,WOOD} from './forge.mjs';
import {night,lapis,ice,iron,black,vermilion,russet,pale,bronze,sides,radial,
 chase,jewel,garland,wheat,disc,hoop,cog,bolt} from './thresher-craft.mjs';

import {ENAMEL,STEEL} from './materials.mjs';

// The Harvest seal lands on the high facet as the wheel turns.
export const crestJewel=[0,.478,.794];

export function vane(m,i){
 const a=TAU*i/12,d=TAU/24,r=(dr,h,z=0)=>radial(zero,a+dr*d,h,z);
 const red=i%2===0;
 // The drum breaks at four scarf joints, taking intact segments of the rim
 // with it. Tapered blades catch different amounts of light along the twist.
 hoop(m,zero,1.61,1.88,.34,bronze,6,a-d,a+d);
 hoop(m,[0,0,.043],1.636,1.849,.07,gold,6,a-d,a+d);
 hoop(m,[0,0,.076],1.674,1.809,.06,lapis,6,a-d,a+d);
 for(let j=-1;j<=1;j++){
  const p=r(j*.61,1.742,.074);
  jewel(m,p,.041,.045,j?'fdaa32':pale,.041,j?METAL:GLOW);
 }
 for(let j=0;j<3;j++){
  const u=j*2/3-.856,v=u+.368;
  m.panel([r(u,1.84),r(u+.014,1.96),r(v-.014,1.96),r(v,1.84)],brass,METAL,.25,bronze);
 }
 // Concave copper scoop. A lip folds forward around each open slot.
 const edge=(u,k)=>{
  const radius=.49+1.172*u;
  return r(-.31+.47*u+k*(.46+.263*sin(PI*u)),radius,.064+.21*(1-u)+.119*k);
 };
 let last;
 for(let j=0;j<=6;j++){
  const u=j/6,row=[-1,-.82,-.16,.83,1].map(k=>edge(u,k));
  if(last)m.join(last,row,k=>[gilt,red?'882812':night,red?'bc3919':lapis,gold][k],ENAMEL,false);
  last=row;
 }
 m.tube(Array.from({length:7},(_,j)=>edge(j/6,1)),.039,gilt,METAL,5);
 m.tube(Array.from({length:7},(_,j)=>edge(j/6,-1)),.03,brass,METAL,5);
 const blade=[r(-.47,.72,.262),r(-.32,1.32,.196),r(.09,1.58,.153),r(.39,1.27,.231),r(.149,.78,.307)];
 chase(m,blade,red?'f1ad32':'ba6c20',.062,gilt);
 m.tube([r(-.112,.55,.336),r(-.022,1.2,.292),r(.088,1.58,.218)],.022,pale,METAL,4);
 // The long alternating points turn the silhouette into a sun.
 const ray=[r(-.284,1.83,.069),r(-.261,1.984,.06),r(.006,red?2.283:2.156,.027),r(.271,1.979,.059),r(.295,1.83,.061)];
 m.panel(ray,gold,METAL,.11,brass);chase(m,ray,gilt,.065,pale);
 bolt(m,r(0,1.984,.1),.061,red?vermilion:lapis);
}
// A single turned casting replaces the drum and its two overlapping hoops.
// The back cap stays on the head when the four sections of the wheel fall.
function bearing(m){
 const rings=[[.79,-.345],[.823,-.3],[.823,.021],[.78,.085],[.758,.109],
  [.726,.112],[.668,.112],[.645,.125],[.6,.114],[.55,.04]].map(([r,z])=>
   Array.from({length:30},(_,i)=>radial(zero,i*TAU/30,r,z)));
 m.fan(rings[0],bronze,METAL);
 for(const [i,c] of [brass,bronze,gold,gilt,gold,vermilion,pale,gold,bronze].entries())
  m.join(rings[i],rings[i+1],c,i===5?ENAMEL:METAL);
 m.fan(rings.at(-1),black,STEEL);
 for(let i=0;i<24;i++){
  const p=radial(zero,i*TAU/24,.697,.114);
  const rim=Array.from({length:6},(_,j)=>radial(p,j*PI/3,.029));
  m.fan(rim,i%2?gold:gilt,METAL,shift(p,0,0,.026));
 }
}

// The crystal sits on the sloping cheek. Its twelve shutter blades echo
// the wheel vanes. The ring, pupil and reflection share the head's joint.
function falconEye(m,side){
 const point=(u,v,d)=>[side*(.298+.88*u+.475*d),.024+v,.673-.475*u+.88*d-.42*u*u];
 const loop=fn=>Array.from({length:24},(_,i)=>fn(cos(i*PI/12),sin(i*PI/12)));
 const circle=(r,d)=>loop((x,y)=>point(x*r,y*r,d));
 const slit=(r,d)=>loop((x,y)=>{
  const u=(x<0?.227:.324)*x;
  return point(u*r,(u*.306+y*(y>0?.099:.127)*(1-.41*x*x))*r,d);
 });
 const plate=slit(1.42,-.095),edge=slit(1.25,.017),lip=slit(1.128,.047),lid=slit(1.038,.049);
 m.join(plate,edge,night,STEEL);
 m.join(edge,lip,i=>i<12?gold:'ad5822',METAL);
 m.join(lip,lid,i=>i<12?gilt:pale,METAL);
 const shade=slit(.952,.029),rim=circle(.108,.037);
 m.join(lid,shade,black,STEEL);
 m.join(shade,rim,i=>i<12?'06152c':'103451',ENAMEL);
 const glass=circle(.097,.055),iris=circle(.083,.064),pupil=circle(.047,.069);
 m.join(rim,glass,i=>i%2?gold:gilt,METAL);
 m.join(glass,iris,'076785',ENAMEL);
 m.join(iris,pupil,i=>i%2?'24cfea':'91ffff',GLOW);
 for(let i=0;i<24;i+=2){
  const tip=lerp(iris[i],iris[i+1],.73);
  m.tri(pupil[i],pupil[i+1],shift(tip,0,0,.004),'ecffdb',GLOW);
 }
 m.fan(pupil,'040a1b',ENAMEL,point(0,0,.078));
 // Both crystals reflect the same patch of cold sky.
 const glint=(u,v,r)=>m.quad(point(u-r,v,.079),point(u,v+r,.081),
  point(u+r,v,.079),point(u,v-r,.081),'f9ffff',GLOW);
 glint(-side*.031,.018,.016);
 glint(-side*.051,.027,.006);
 // The lip overhangs the crystal and dips down against the bill.
 const visor=(a,b)=>loop((x,y)=>{
  const u=(x<0?.223:.324)*x;
  return point(u,.352*u+a*y*(1-.37*x*x),.049+b*(.25+.75*y));
 }).slice(0,13);
 const fold=visor(.082,.041),lash=visor(.061,.034);
 m.join(lid.slice(0,13),fold,gilt,METAL,false);
 m.join(fold,lash,night,ENAMEL,false);
}

// The falcon's malar stripe runs down the cheek in blue enamel. Each
// gilded pinion has a raised quill and catches a separate strip of light.
function plumes(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const feather=(root,tip,width,bend,col,edge)=>{
  const rows=[0,.27,.58,.81,1].map((t,i)=>{
   const [x,y,z]=lerp(root,tip,t);
   const w=width*[.21,.84,1,.59,.022][i],h=4*t*(1-t);
   const q=(a,d)=>p(x+a*w,y+bend*h+a*w*.29,z+h*.051-.47*a*w+d*w);
   return [q(-1,-.1),q(-.81,.044),q(-.08,.34),q(.09,.34),q(.84,.038),q(1,-.13)];
  });
  for(let j=1;j<rows.length;j++)for(let i=0;i<5;i++){
   const a=rows[j-1],b=rows[j];
   m.quad(a[i],a[i+1],b[i+1],b[i],i%2?col:i===2?edge:gold,i%2?ENAMEL:METAL);
  }
  for(const j of [0,5]){
   const rim=rows.map(row=>row[j]);
   m.join(rim,rim.map(a=>shift(a,0,0,-.072)),bronze,METAL,false);
  }
 };
 feather([.473,.061,.541],[.888,-.387,.188],.181,.02,lapis,gilt);
 feather([.401,-.019,.61],[.719,-.544,.259],.146,.015,vermilion,pale);
 feather([.304,-.063,.628],[.494,-.688,.374],.157,-.006,'c56822',gilt);
 feather([.236,-.046,.679],[.303,-.584,.479],.104,.006,night,ice);
}

// A deep return under the hooked tip leaves room for the hinged mandible
// and a dark cutting edge behind it. The two nares follow the curved cere.
function bill(m){
 const contour=[[-.597,.009,1.011,1.029],[-.534,.048,1.055,1.118],
  [-.452,.085,1.069,1.188],[-.374,.111,1.049,1.222],[-.301,.138,.97,1.218],
  [-.244,.163,.816,1.197],[-.21,.183,.574,1.176],[-.164,.205,.511,1.13],
  [-.104,.197,.515,1.047],[-.041,.164,.568,.971],[.027,.108,.636,.871],[.088,.028,.695,.791]];
 m.lathe(zero,contour.map(([y,w,a,b])=>[y,w,(b-a)/2,0,(a+b)/2]),(j,i)=>{
  const k=Math.min(i,19-i);
  if(j<3)return k===0?'496883':black;
  return k===0?pale:k<3?'efad4b':k<6?gold:brass;
 },METAL,20,0,.57);
 for(const s of sides){
  const nare=(r,d)=>Array.from({length:12},(_,i)=>{
   const h=sin(i*PI/6),w=cos(i*PI/6);
   const a=1.018+.285*w*r,y=-.114+(.025*h-.019*w)*r;
   const j=contour.findIndex(row=>row[0]>=y)-1;
   const t=(y-contour[j][0])/(contour[j+1][0]-contour[j][0]);
   const v=k=>mix(contour[j][k],contour[j+1][k],t);
   return [s*(v(1)+d)*sin(a),y,mix(v(2),v(3),.5)+(d+(v(3)-v(2))*.5)*cos(a)];
  });
  const rim=nare(1,.009),lip=nare(.75,.024),hole=nare(.58,.01);
  m.join(rim,lip,gilt,METAL);m.join(lip,hole,bronze,METAL);m.fan(hole,black,STEEL);
 }
}

export function falcon(m){
 bearing(m);
 m.lathe([0,0,.18],[[-.61,.26,.23,0,-.076],[-.35,.526,.463],[-.087,.612,.493],
  [.205,.578,.48],[.52,.397,.318],[.631,.107,.194]],'502513',METAL,20,0,.68);
 for(const side of sides){
  const v=(x,y,z)=>[x*side,y,z],plate=(points,c,depth=.055)=>{
   const shape=points.map(a=>v(...a));
   m.panel(shape,bronze,METAL,.085);
   chase(m,shape,c,depth,gold,c===gold?METAL:ENAMEL);
  };
  plumes(m,side);
  falconEye(m,side);
  // The brow sweeps up from the bridge to the tip of the crown.
  plate([[.005,.431,.569],[.349,.501,.49],[.926,.643,.193],
   [.623,.214,.458],[.345,.16,.655],[.118,.077,.787],[.008,.116,.808]],gold);
  plate([[.077,.386,.592],[.256,.652,.408],[.453,.781,.216],
   [.433,.46,.491],[.214,.272,.631]],vermilion,.046);
  plate([[.163,.205,.766],[.441,.286,.661],[.816,.546,.331],
   [.587,.252,.56],[.304,.182,.697]],lapis,.035);
  m.tube([v(.057,.079,.816),v(.222,.143,.778),v(.399,.179,.682),
   v(.59,.206,.557),v(.709,.359,.414),v(.925,.645,.197)],
   [.029,.038,.039,.028,.022,.005],gilt,METAL,6);
  for(let i=0;i<3;i++)garland(m,v(.245+.086*i,.246+.037*i,.758-.051*i),
   v(.363+.106*i,.331+.063*i,.692-.081*i),.024,gilt);
 }
 const crest=[[0,.902,.273],[.209,.482,.552],[.116,.124,.789],[0,.03,.815],
  [-.116,.124,.789],[-.209,.482,.552]];
 m.panel(crest,bronze,METAL,.081);
 chase(m,crest,gold,.089,pale);
 // Sink a rubied bezel into the sloping ridge, even in profile.
 const diamond=(w,h,z)=>[[-w,0],[0,-h],[w,0],[0,h]].map(([x,y])=>[x,.462+y,z-y*.663]);
 const foot=diamond(.111,.193,.598),rim=diamond(.101,.18,.691),gem=diamond(.086,.157,.708);
 m.join(foot,rim,brass,METAL);
 m.join(rim,gem,gilt,METAL);
 m.fan(gem,'c72410',ENAMEL,crestJewel);
 bill(m);
}
export function mandible(m){
 m.lathe(zero,[[-.245,.032,.054,0,.396],[-.196,.092,.183,0,.287],
  [-.107,.126,.243,0,.235],[-.043,.154,.269,0,.201],[-.013,.16,.267,0,.186],
  [.012,.133,.232,0,.162]],j=>[bronze,gold,brass,gilt,black][j],METAL,14,0,.53);
}

export function sickle(m){
 // The blade is a continuous forged crescent, with a darker spine and a
 // narrow cold-steel edge. Serrations along the throat catch the straw.
 const tip=t=>Math.pow(Math.max(0,1-t*t),.77);
 const edge=(t,k,z=0)=>radial([0,.034,.134],2.65+4.49*t,.917+.146*t-k*.388*tip(t),z);
 let last;
 for(let i=0;i<=42;i++){
  const t=i/42,h=tip(t),row=[edge(t,0,-.029*h),edge(t,.121,.046*h),edge(t,.46,.088*h),
   edge(t,.712,.047*h),edge(t,1,-.027*h),edge(t,.713,-.096*h),edge(t,.323,-.127*h)];
  const col=[pale,'b37930','668197',ice,'dce9e9',iron,brass];
  if(last){
   // A narrow brass back and ground steel cheeks. Broken hatching at
   // the edge shows where the smith has honed out old nicks.
   for(let j=0;j<row.length;j++){
    const k=(j+1)%row.length;
    m.quad(last[j],last[k],row[k],row[j],col[j],j<2||j===6?METAL:STEEL);
   }
   if((i%3===0||i%7===0)&&i<39){
    const from=shift(lerp(last[3],last[4],.94),0,0,.004);
    const to=shift(lerp(row[3],row[4],.19+.13*(i%5)),0,0,.004);
    const middle=shift(lerp(last[3],last[4],.76),0,0,.004);
    m.tri(from,to,middle,iron,STEEL);
    m.tri(middle,to,shift(lerp(last[3],last[4],.63),0,0,.004),pale,STEEL);
   }
  }
  if(i<30&&i%2===0){
   const f=t+1/42;
   m.tri(edge(t,1),edge(f+.01,1),edge(t+.009,1.19),ice,STEEL);
   m.tri(edge(t,1),edge(f+.01,1),edge(t+.009,1.003,.036),gilt,METAL);
   bolt(m,edge(f,.277,.08),.024,gilt);
  }
  last=row;
 }
 m.tube(Array.from({length:28},(_,i)=>edge(i/30,.472,.086)),.019,gilt,METAL,5);
 m.tube(Array.from({length:28},(_,i)=>edge(i/30,.715,.052)),.009,pale,GLOW,4);
 // The long tang and drive wheel occupy the open side of the crescent.
 m.rod([.409,-.811,.106],[-.256,.412,.106],.127,.075,bronze,METAL,9);
 m.rod([.431,-.793,.193],[-.212,.412,.182],.048,.038,gilt,METAL,7);
 m.rod([-.184,-.14,.043],[-.639,-.371,.053],.139,.093,brass,METAL,9);
 m.rod([-.151,.066,.059],[-.672,.352,.059],.111,.079,gold,METAL,9);
 const p=[0,0,.252];
 cog(m,p,.41,.267,16,iron,gold);disc(m,shift(p,0,0,.022),.355,.129,lapis,ENAMEL);
 hoop(m,shift(p,0,0,.056),.243,.328,.078,gold,24);
 hoop(m,shift(p,0,0,.086),.207,.229,.043,pale,24);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  bolt(m,radial(p,a,.29,.069),.026);
  garland(m,radial(p,a,.032,.136),radial(p,a,.212,.139),.027,ice,GLOW);
 }
 jewel(m,[0,0,.429],.102,.139,'9eefff',.055,GLOW);
}
export function burner(m){
 // Burnished copper combustion chamber with cold rolled iron chimney pipes.
 const shell=[[-.803,.356,.395],[-.727,.523,.542],[-.495,.658,.589],[.007,.703,.614],
  [.471,.636,.573],[.611,.545,.474],[.669,.532,.431],[.72,.476,.422]];
 m.lathe(zero,shell,(j,i)=>j<1||j===5?gold:i%4?'863119':vermilion,ENAMEL,20,0,.46);
 for(const [y,r,d] of [[-.723,.563,.561],[-.481,.69,.604],[.446,.689,.583],[.625,.589,.5]]){
  m.lathe([0,y,0],[[-.073,r-.033,d-.021],[-.05,r,d],[.023,r,d],[.057,r-.037,d-.02]],(j)=>j===1?bronze:gold,METAL,20,0,.12,null,false);
 }
 for(let i=3;i<14;i++){
  const a=i*TAU/16;
  const path=shell.map(([y,x,z])=>[x*sin(a),y,z*cos(a)]);
  m.tube(path,.044,gold,METAL,6);
 }
 for(let i=-1;i<=1;i++){
  const h=1.167-.223*Math.abs(i),x=i*.326;
  m.lathe([x,0,-.072],[[.469,.151],[h-.228,.133],[h-.132,.183],[h-.064,.173],[h,.234],[h+.029,.218]],
   (j,k)=>j===1||j===4?gold:j===2?vermilion:k%2?iron:black,STEEL,12);
  m.ring([x,h+.034,-.072],.129,.223,gilt,METAL,16);
  m.ring([x,h+.036,-.072],0,.126,'fe580c',GLOW,16);
 }
 const p=[0,-.063,.61];
 disc(m,p,.545,.341,iron,STEEL,24);
 hoop(m,shift(p,0,0,.069),.377,.543,.224,gold,24);
 hoop(m,shift(p,0,0,.084),.395,.459,.067,russet,24);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  bolt(m,radial(p,a,.477,.069),.046);
  m.rod(radial(p,a,.381),radial(p,a,.332,.098),.033,.013,brass,METAL,5);
 }
 disc(m,shift(p,0,0,.03),.367,.062,'ef4d0f',GLOW);
 disc(m,shift(p,0,0,.039),.281,.042,'ffae15',GLOW);
 disc(m,shift(p,0,0,.063),.136,.069,'ffe17b',GLOW);
 for(const side of sides){
  const q=[side*.581,-.05,.292];
  chase(m,[shift(q,0,.443),shift(q,.146,-.041),shift(q,0,-.431),shift(q,-.159,-.041)],lapis,.088,gilt,ENAMEL);
  wheat(m,shift(q,.006,-.286,.102),.521,0,gilt,4);
 }
}
export function grate(m,side){
 for(let i=0;i<3;i++){
  const x=(i+.5)*.122,y=Math.sqrt(.362*.362-x*x);
  m.rod([side*x,y,.736],[side*x,-y,.736],.027,.027,black,STEEL,7);
  m.rod([side*x,y,.766],[side*x,-y,.766],.012,.013,gold,METAL,5);
 }
 const v=[side*.068,0,.791];
 m.rod(v,[side*.354,0,.791],.045,.049,bronze,METAL,6);
 jewel(m,v,.048,.118,gilt,.024,METAL);
}

export function chassis(m){
 // The flywheel rises from a threshing drum suspended between two stone
 // piers. The axle drops below the walking deck before it reaches H3.
 const deck=[0,1.989,.062];
 m.box(deck,[4.038,1.922,1.147],black,WOOD);
 m.box([0,2.768,.408],[4.377,.415,.862],bronze,METAL);
 m.box([0,2.94,.395],[4.362,.093,.822],gilt,METAL);
 for(let i=0;i<32;i++){
  const p=[-2+i*.129,2.711,.879];
  m.rod(shift(p,0,-.076),shift(p,0,.068),.035,.035,i%2?gold:brass,METAL,5);
  m.rod(shift(p,0,-.076),shift(p,0,-.167),.034,.013,ice,STEEL,5);
 }
 for(const side of sides){
  const v=(x,y,z)=>[x*side,y,z];
  const strut=v(2.232,.013,-.238);
  m.lathe(strut,[[0,.643],[.486,.697],[.632,.553],[.785,.55],[.979,.452],[2.65,.366],[3.133,.551],[3.565,.525]],
   (j,i)=>j===1||j===3||j===5?brass:i%2?iron:night,METAL,12,PI/12);
  m.rod(v(.48,4.606,-.236),v(2.136,2.401,-.209),.26,.467,brass,METAL,10);
  m.rod(v(.47,4.652,.008),v(2.127,2.536,.206),.058,.064,gold,METAL,7);
  const arch=v(2.221,3.456,.09);
  hoop(m,arch,.396,.601,.803,brass,24);
  for(let i=0;i<5;i++){
   const h=i*.174;
   m.box(v(1.93,2.789+h,.192),[.43-.063*i,.142,.791],i%2?bronze:gold,METAL);
  }
  m.box(v(2.244,1.1,.528),[.456,1.68,.22],iron,STEEL);
  for(let i=0;i<3;i++)m.rod(v(2.484,.956+i*.226,.55),v(2.484,2.791,.396),.054,.051,i%2?iron:brass,METAL,6);
 }
 disc(m,[0,4.689,-.209],1.921,.48,night,ENAMEL,32);
 disc(m,[0,4.689,.065],.621,.411,bronze,METAL,24);
 hoop(m,[0,4.689,.142],.397,.551,.173,gold,24);
 disc(m,[0,4.689,.112],.361,.268,black,STEEL,18);
 for(let i=0;i<8;i++)bolt(m,radial([0,4.689,.151],i*PI/4,.466),.051);
 // The shield on the reverse carries the same ear of grain as the bins.
 const back=new Forge();
 hoop(back,zero,1.395,1.551,.077,brass,42);
 hoop(back,zero,1.689,1.749,.072,gold,42);
 wheat(back,[0,-1.02,0],2.093,0,gold,7);
 for(let i=0;i<24;i++)bolt(back,radial(zero,i*TAU/24,1.464),.048);
 m.stamp(back,[0,4.689,-.748],PI);
 hoop(m,[0,4.689,-.148],1.644,2.037,.618,gold,48);
 hoop(m,[0,4.689,-.118],1.728,2.001,.062,lapis,48);
 for(let i=0;i<36;i++)garland(m,radial([0,4.689,-.135],i*TAU/36,.474),radial([0,4.689,-.129],i*TAU/36,1.786),.055,i%2?bronze:brass);
}
export function gear(m,r,n=16,c=gold){
 cog(m,zero,r,.122,n,brass,c);
 for(let i=0;i<6;i++)m.rod(radial(zero,i*PI/3,r*.129,-.051),radial(zero,i*PI/3,r*.837,-.051),r*.126,r*.072,c,METAL,5,false);
 disc(m,zero,.331*r,.224,iron,STEEL,12);
 bolt(m,[0,0,.02],.193*r);
}
export function drive(m){
 disc(m,[0,0,.021],.701,.309,black,STEEL,30);
 hoop(m,[0,0,.097],.59,.66,.126,gold,32);
 hoop(m,[0,0,.102],.5,.586,.133,lapis,32);
 for(let i=0;i<18;i++)bolt(m,radial(zero,i*TAU/18,.546,.116),.028);
 disc(m,[0,0,.124],.482,.094,'ad2016',ENAMEL,24);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  garland(m,radial(zero,a,.049,.19),radial(zero,a,i%2?.426:.485,.134),.065,i%2?'f97016':'ffad35',GLOW);
 }
 hoop(m,[0,0,.204],.16,.228,.135,gilt,20);
 jewel(m,[0,0,.205],.157,.217,'fef1bc',.091,GLOW);
}
export function lock(m,i){
 const a=TAU*i/3,r=(k,h,z=0)=>radial(zero,a+k,h,z);
 const shield=[r(-.033,.013),r(-1.007,.443),r(-.699,.545),r(0,.587),r(.699,.545),r(1.007,.443)];
 m.panel(shield,bronze,METAL,.062);chase(m,shield,night,.077,gold,ENAMEL);
 wheat(m,r(0,.131,.098),.408,a,i===0?gilt:i===1?ice:'ff9b4a',4);
 jewel(m,r(0,.55,.067),.05,.05,'ca3012',.032,ENAMEL);
}
export function hinge(m,r=.423){
 disc(m,zero,r,.56,bronze,METAL,16);
 hoop(m,[0,0,.057],.686*r,.958*r,.12,gold,18);
 disc(m,[0,0,.083],r*.67,.117,lapis,ENAMEL,16);
 for(let i=0;i<6;i++)bolt(m,radial(zero,i*PI/3,r*.831,.064),r*.061);
 bolt(m,[0,0,.116],r*.493,gilt);
}
export function beam(m,length,fore=false){
 // Three members carry compression independently. The lower steel piston
 // slides through its sleeve as the crank lifts.
 const p=(u,y,z)=>[length*u,y,z];
 const h=fore?.135:.229;
 for(const side of sides){
  const a=p(.015,side*h,-.069),b=p(.976,side*h,-.069);
  m.rod(a,b,.096,.086,iron,STEEL,8);
  m.rod(a,lerp(a,b,.637),.124,.142,brass,METAL,10);
  for(const u of [.049,.112,.341,.539,.623,.913]){
   m.rod(lerp(a,b,u),lerp(a,b,u+.025),.149,.148,u===.913?iron:gold,METAL,10);
  }
 }
 if(!fore){
  for(let i=0;i<6;i++){
   const u=i*.143+.027,v=u+.177;
   const a=[p(u,.276,.078),p(u+.071,.369,.081),p(v,.209,.081),p(u+.132,-.118,.086),p(u+.152,-.529+.043*i,.057),p(u+.028,-.269,.091)];
   m.panel(a,brass,METAL,.231);chase(m,a,i%2?lapis:night,.069,gold,i%2?ENAMEL:STEEL);
   garland(m,p(u+.077,.235,.179),p(u+.137,-.429+.045*i,.164),.072,gold);
   bolt(m,p(u+.083,.242,.19),.05);
  }
 }else{
  for(let i=0;i<5;i++){
   const u=.067+i*.17;
   m.rod(p(u,-h,.036),p(u+.116,h,.036),.033,.033,gold,METAL,5);
   m.rod(p(u,h,.036),p(u+.116,-h,.036),.033,.033,bronze,METAL,5);
  }
 }
}
