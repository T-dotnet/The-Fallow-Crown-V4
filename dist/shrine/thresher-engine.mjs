// The royal millsmiths worked in fire-gilt iron over red bole. The wheel
// repeats the wheat device cast into the gate. Its hub is a bronze falcon.
import {Forge,PI,TAU,sin,cos,lerp,shift,zero,
 gold,gilt,brass,METAL,GLOW,WOOD} from './forge.mjs';
import {night,lapis,ice,iron,black,vermilion,russet,pale,bronze,sides,radial,
 chase,jewel,garland,wheat,disc,hoop,cog,bolt} from './thresher-craft.mjs';

import {ENAMEL,STEEL} from './materials.mjs';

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
export function falcon(m){
 // Cheek vanes are broad overlapping hammered plates. There is no human
 // portrait behind the mask.
 const p=[0,0,.035];
 disc(m,p,.823,.38,bronze,METAL,32);
 hoop(m,[0,0,.113],.616,.783,.114,gold,40);
 hoop(m,[0,0,.124],.673,.723,.049,vermilion,36);
 for(let i=0;i<24;i++)bolt(m,radial(p,i*TAU/24,.696,.108),.031);
 m.lathe([0,0,.18],[[-.61,.26,.23,0,-.076],[-.35,.526,.463],[-.087,.612,.493],[.205,.578,.48],[.52,.397,.318],[.631,.107,.194]],'6e3c18',METAL,22,0,.68);
 for(const side of sides){
  const v=(x,y,z)=>[x*side,y,z],plate=(points,c,thickness=.077)=>{
   const shape=points.map(a=>v(...a));m.panel(shape,bronze,METAL,.086);
   chase(m,shape,c,thickness,gold,c===black?STEEL:c===vermilion?ENAMEL:METAL);
  };
  for(let i=0;i<4;i++){
   const k=i*.063;
   plate([[.249,-.147-k,.55],[.59,-.099-k,.4],[.833-i*.136,-.402-k*1.83,.284],[.481-i*.06,-.32-k*1.26,.45]],i%2?gold:brass,.036);
  }
  plate([[.055,.084,.631],[.492,.318,.435],[.61,.163,.437],[.405,-.094,.515],[.14,-.138,.645]],black,.037);
  const slit=[[.112,.024,.712],[.385,.106,.581],[.499,.132,.557],[.358,-.006,.594],[.183,-.062,.686]].map(a=>v(...a));
  m.fan(slit,'69dfff',GLOW,v(.244,.032,.673));
  jewel(m,v(.244,.035,.689),.035,.059,pale,.023,GLOW);
  plate([[.006,.477,.548],[.279,.56,.446],[.878,.659,.21],[.627,.219,.456],[.108,.049,.714],[.004,.146,.771]],gold);
  m.tube([v(.051,.092,.786),v(.294,.169,.672),v(.575,.256,.564),v(.889,.653,.258)],[.053,.052,.044,.008],gilt,METAL,7);
  plate([[.052,.41,.573],[.267,.648,.396],[.456,.768,.272],[.429,.46,.474],[.194,.266,.611]],vermilion,.028);
  plate([[.128,-.121,.694],[.399,-.072,.601],[.613,.102,.492],[.496,-.177,.563],[.233,-.344,.593]],'c98629',.035);
  m.tube([v(.16,-.095,.74),v(.298,-.064,.7),v(.592,.137,.546)],[.023,.024,.011],pale,METAL,5);
  for(let i=0;i<3;i++)garland(m,v(.196+.082*i,.255+.045*i,.739-.057*i),v(.365+.126*i,.421+.073*i,.622-.071*i),.037,gilt);
 }
 // Crown and culmen are separate folded, polished surfaces.
 chase(m,[[0,.902,.273],[.209,.482,.552],[.116,.124,.789],[0,.03,.815],[-.116,.124,.789],[-.209,.482,.552]],gold,.089,pale);
 jewel(m,[0,.462,.726],.091,.173,'be240e',.053,ENAMEL);
 m.lathe([0,0,.69],[[-.575,.016,.028,0,.296],[-.47,.087,.095,0,.267],[-.303,.166,.196,0,.196],
  [-.193,.218,.221,0,.121],[-.105,.206,.229,0,.083],[.044,.117,.13,0,.042],[.1,.043,.036,0,.071]],
  (j,i)=>i===0||i===11?gilt:i<3?'eaa738':i<7?brass:gold,METAL,12,0,.37);
 for(const side of sides)m.oval([side*.146,-.147,.914],[.037,.028,.023],black,STEEL,6,3);
}
export function mandible(m){
 m.lathe(zero,[[-.215,.063,.071,0,.236],[-.136,.126,.17,0,.18],[-.04,.138,.222,0,.118],[0,.109,.177,0,.094]],gold,METAL,10,0,.53);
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
