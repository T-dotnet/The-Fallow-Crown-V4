import {PI,sin,cos,shift,add,mix,FUR,GLOW,ENAMEL,METAL,LEATHER,gold,gilt} from '../../shrine/forge.mjs';
import {joint,batch,lock,spine,hoop,line,pair,white,chalk,fawn,slate,dark,steel,iris,indigo,
 rich,light,jewel,edge} from './iney-craft.mjs';

const ink='0a1323',velvet='334058',peony='874849',rosewood='874533';
function skull(m){
 // The bridge of the nose drops between the orbits. Flat planes at
 // its sides taper into the separate pad and cleft of the upper lip.
 spine(m,[
  [-.588,.147,.207,.09],[-.482,.334,.409,.093],[-.306,.468,.551,.076],
  [-.045,.526,.611,.054],[.176,.497,.58,.051],[.326,.433,.464,.018],
  [.491,.378,.359,-.054],[.669,.31,.294,-.143],[.849,.272,.246,-.228],
  [1.046,.243,.217,-.317],[1.194,.244,.191,-.374],[1.278,.196,.137,-.371]
 ],(i,j)=>j>6&&j<13?i>6?'c7dbdf':white:i<7?'c2d6d9':chalk,20,.604);
 for(const s of pair){
  m.oval([s*.336,-.133,.158],[.196,.297,.291],white,FUR,11,7,.586);
  for(let i=0;i<6;i++){
   const k=i/5;
   const p=[s*(.426+.069*sin(k*PI)),.126-.361*k,.256-.242*k];
   lock(m,p,shift(p,s*(.184-.104*k),-.275-.021*i,-.058-.081*k),
    .099,[s*.835,-.087,.51],white,fawn,chalk);
  }
  // Indigo tear groove, narrowing towards the soft skin of the muzzle.
  m.tube([[s*.464,.092,.331],[s*.407,-.002,.426],[s*.322,-.072,.596],
   [s*.276,-.124,.776],[s*.251,-.188,.901]],[.071,.067,.041,.016,.005],slate,FUR,7);
  m.tube([[s*.425,.052,.408],[s*.288,.002,.633],[s*.233,-.082,.816]],
   [.037,.026,.004],chalk,FUR,7);
  m.tube([[s*.458,.264,.293],[s*.367,.263,.421],[s*.213,.266,.491]],
   [.073,.057,.021],chalk,FUR,7);
  m.oval([s*.126,-.399,1.139],[.152,.152,.19],chalk,FUR,13,7,.481);
  for(let i=0;i<3;i++)m.oval([s*(.141+.035*i),-.402+.031*i,1.297-.035*i],
   [.012,.017,.013],slate,FUR,5,3);
 }
 // Nose leather. The rim of each nostril is raised over a dark hollow.
 spine(m,[[1.166,.216,.127,-.303],[1.251,.239,.132,-.326],
  [1.34,.211,.106,-.347],[1.399,.143,.072,-.367],[1.405,.062,.047,-.371]],
  (i,j)=>j<4||j>12?ink:velvet,16,.516,LEATHER);
 for(const s of pair){
  const at=(u,v,w=0)=>[s*(.136+.089*u),-.329+.048*v+.037*u,1.365-.057*u+.003*v+w];
  const loop=hoop(15,a=>at(cos(a),sin(a),.014));
  m.fan(loop,ink,LEATHER,at(.06,.094,.023));
  m.tube(line(8,u=>loop[u*8]),.011,slate,LEATHER,5);
  m.tube([at(-.52,.47,.031),at(-.066,.926,.029),at(.49,.85,.025)],
   [.005,.012,.003],fawn,ENAMEL,5);
 }
 m.tube([[0,-.353,1.411],[0,-.422,1.385],[0,-.539,1.267]],[.014,.016,.006],ink,LEATHER,5);
 m.tube([[-.109,-.227,1.289],[0,-.225,1.293],[.059,-.239,1.317]],
  [.007,.018,.005],steel,ENAMEL,5);
}

function jawbone(m){
 spine(m,[
  [-.119,.191,.116,-.053],[.103,.302,.173,-.062],[.367,.298,.16,-.065],
  [.65,.244,.149,-.093],[.838,.233,.133,-.125],[.957,.164,.073,-.147]
 ],(i,j)=>j>4&&j<11?ink:chalk,14,.418);
 m.oval([0,.031,.467],[.257,.086,.454],peony,LEATHER,12,6);
 m.oval([0,-.037,.713],[.194,.056,.196],'c37273',LEATHER,11,6);
 for(const s of pair)m.tube([[s*.291,.011,.352],[s*.232,-.034,.671],[s*.199,-.035,.868],[s*.119,-.031,.936],[0,-.029,.962]],
  [.014,.026,.023,.013,.012],dark,LEATHER,6);
 for(let i=-2;i<=2;i++){
  const p=[i*.081,-.122,.224];
  lock(m,p,[i*.071,-.423,.092],.047,[0,0,.92],white,fawn,chalk);
 }
}

function ear(m,s){
 // Spear-shaped pinna with a deep, warm hollow, shaded white outside,
 // and a lit fringe of fine down along the near edge.
 const boundary=[[0,0],[.151,.211],[.346,.347],[.597,.382],[.863,.362],
  [.779,.203],[.664,.022],[.475,-.096],[.274,-.122],[.072,-.097]];
 const p=(u,v,z)=>[s*u,v+u*.285,z-.18*u-.037*sin(v*6.8)];
 const root=[.316,.11];
 const loop=(scale,d)=>boundary.map(([x,y])=>p(mix(root[0],x,scale),mix(root[1],y,scale),d));
 m.fan(loop(1,-.027),fawn,FUR,p(.4,.089,-.151));
 m.join(loop(1,-.027),loop(.942,.042),white,FUR);
 m.join(loop(.942,.042),loop(.791,.075),chalk,FUR);
 m.join(loop(.791,.075),loop(.627,.032),slate,FUR);
 m.fan(loop(.633,.035),rosewood,LEATHER,p(.354,.061,-.076));
 for(let i=0;i<7;i++){
  const u=i/7;
  lock(m,p(.114+.393*u,-.02-.02*sin(u*PI),.063),
   p(.289+.244*u,.137+.083*u,.021),.031,[0,.02,1],white,fawn,chalk);
 }
 m.tube([p(.188,.026,.056),p(.356,.077,.037),p(.67,.272,.023)],[.016,.014,.003],
  'd88a64',FUR,5);
}

function eye(parent,paint,s){
 const socket=joint(parent,(s<0?'left':'right')+' orbit',[s*.384,.063,.361]);
 socket.rotation.set(-.062,s*.746,s*.171,'YXZ');
 const ellipse=(w,h,z)=>hoop(20,a=>[w*cos(a),h*sin(a)*(.79+.21*Math.abs(sin(a))),z-.041*cos(a)**2]);
 batch(socket,paint,'lashes',m=>{
  m.fan(ellipse(.231,.151,.02),slate,FUR,[0,0,.037]);
  m.join(ellipse(.236,.164,.016),ellipse(.168,.103,.057),i=>i<10?dark:fawn,FUR);
  for(let i=0;i<5;i++){
   const p=[s*(.091+.023*i),.125-.015*i,.051];
   m.tri(p,shift(p,.018*s,-.023),shift(p,s*(.047+.012*i),.082-.008*i,.014),dark,FUR);
  }
  m.tube([[s*.184,.128,.044],[s*.051,.182,.047],[-s*.089,.157,.046],[-s*.156,.119,.021]],
   [.014,.033,.021,.004],chalk,FUR,6);
 });
 return batch(socket,paint,'amber iris',m=>{
  m.fan(ellipse(.182,.111,.063),ink,ENAMEL,[0,0,.079]);
  m.oval([-s*.029,0,.081],[.102,.088,.025],'c7640d',ENAMEL,16,6,.83);
  m.ring([-s*.029,0,.104],.067,.084,'ffa319',GLOW,21,'xy');
  m.oval([-.025*s,.014,.11],[.066,.045,.016],ink,LEATHER,12,6);
  m.oval([-.054,.049,.137],[.024,.027,.014],iceWhite,GLOW,8,4);
  m.oval([.022,-.043,.135],[.008,.011,.005],light,GLOW,6,3);
 });
}
const iceWhite='c9ffff';

function brow(m){
 const centre=[0,.374,.489];
 const points=[[-.236,.091,-.084],[0,.292,-.14],[.236,.091,-.084],
  [.125,-.038,.017],[0,-.241,.077],[-.125,-.038,.017]].map(p=>add(p,centre));
 m.panel(points,indigo,ENAMEL,.059,rich);
 m.tube([...points,points[0]],.02,gold,METAL,6);
 for(const s of pair){
  const path=[
   [s*.068,.273,.553],[s*.239,.281,.484],[s*.381,.329,.394],
   [s*.438,.434,.212],[s*.492,.419,.042],[s*.444,.318,-.232]
  ];
  m.tube(path,[.034,.048,.045,.047,.034,.027],rich,METAL,8);
  m.tube(path.map(p=>shift(p,0,.027,.025)),.018,gilt,METAL,6);
  for(let i=1;i<4;i++){
   m.oval(shift(path[i],0,.031,.031),[.04,.043,.039],gilt,METAL,7,4);
  }
 }
 jewel(m,shift(centre,0,.014,.043),.127,.211);
 for(let i=0;i<4;i++)m.oval([0,.111-i*.042,.643+i*.048],
  [.021-i*.003,.025-i*.003,.011],i?gold:gilt,METAL,7,3);
}

export function visage(throat,paint){
 const head=joint(throat,'head',[0,2.045,.611]);
 batch(head,paint,'ivory mask',skull);
 batch(head,paint,'diadem',brow);
 const jaw=batch(head,paint,'lower jaw',jawbone,[0,-.378,.354]);
 const tongue=joint(jaw,'breath',[0,-.043,.978]);
 const ears=pair.map(s=>batch(head,paint,(s<0?'left':'right')+' ear',m=>ear(m,s),[s*.362,.329,-.17]));
 const eyes=pair.map(s=>eye(head,paint,s));
 return {head,tongue,pose(t,{still,cry,hit,fall,pitch,roll,yaw}){
  const live=still?0:1;
  head.rotation.set(pitch,yaw,roll,'YXZ');
  const blink=Math.max(0,1-Math.abs(((t+1.451)%4.761)-2.38)*12)*live;
  for(let i=0;i<2;i++){
   eyes[i].scale.y=Math.max(.026,1-Math.max(blink,.761*hit,fall));
   const phase=2.103*t+4.136*i;
   const flick=live*Math.max(0,sin(.941*t+1.147*i))**13;
   ears[i].rotation.y=pair[i]*(.201+.111*live*sin(phase)+.49*cry+.34*flick);
   ears[i].rotation.z=pair[i]*(-.092+.127*flick+.036*live*sin(phase)+.121*cry-.47*fall);
  }
  jaw.rotation.x=.011+.284*cry+.049*hit;
 }};
}
