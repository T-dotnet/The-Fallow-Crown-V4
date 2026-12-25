import {PI,TAU,arc,shift,sin,lerp,METAL,GLOW,WOOD,ENAMEL,CLOTH,GLAZE} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,oak,sides,at,bar,row,cord,diamond,flower,gable,cupola,pier,boards,lamp,pendant,sway} from './gilding.mjs';
import {bird} from './flight.mjs';

// The central water chapel spans the race. Its breast is open, so the
// flags on either side still show against the gold from a low camera.
export function raceChapel({piece,small}){
 piece('Alder Ford · chapel over the race',[-.95,2.915,-4.046],0,(m,joint)=>{
  for(const s of sides){
   for(const z of [-.21,.224]){
    const p=[s*.57,0,z];
    m.lathe(p,[[-.079,.115],[.105,.13],[.187,.098],[.24,.076],[.899,.066],[.958,.113],[1.061,.12]],
     j=>[oak,gold,bronze,red,pale,blue][j],ENAMEL,8);
    for(const y of [.271,.833])m.lathe(p,[[y,.086],[y+.044,.09]],gold,METAL,8);
   }
   for(let i=0;i<5;i++){
    const x=s*(.158+i*.136),z=.407-.14*i;
    bar(m,[s*.562,.956,z],[0,1.22,z],.05,bronze,WOOD);
    m.box([x,.093,.233],[.127,.053,.063],i%2?teal:red,GLAZE);
   }
  }
  m.box([0,1.047,0],[1.552,.146,.792],oak,WOOD);
  m.box([0,1.13,0],[1.611,.052,.826],gold,METAL);
  for(const d of sides)gable(m,[0,1.078,d*.371],.774,.58,d>0?teal:blue);
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.177;
   m.box([x,1.033,.412],[.153,.125,.043],ink,ENAMEL);
   diamond(m,[x,1.034,.444],.062,.047,gold);
  }
  cupola(m,[0,1.337,0],.397,blue,small?12:18);
  for(const s of sides)cupola(m,[.608*s,1.151,0],.163,'ac3820',10,false);
  joint('The toll bell',[0,1.006,.067],b=>{
   bar(b,[0,0,0],[0,-.309,0],.031,bronze);
   b.lathe([0,0,0],[[-.714,.267],[-.65,.268],[-.6,.214],[-.342,.156],[-.289,.079],[-.258,.057]],
    j=>[gold,bronze,'ba7228',gold,pale][j],METAL,16,0,.26,null,false);
   b.oval([0,-.74,0],[.059,.089,.059],bronze,METAL,7,3);
   for(let j=0;j<12;j++){
    const a=TAU*j/12;
    b.tri(arc([0,-.647,0],a-.18,.259),arc([0,-.647,0],a+.18,.259),arc([0,-.477,0],a,.197),j%2?ink:pale,GLAZE);
   }
  },sway(.4));
 });
}
export function ford({piece,small}){
 const ford=[5.836,4.317,-1.547];
 bird(piece,'Ford swift',ford,.636,.769);
 if(!small)bird(piece,'Yearling',shift(ford,.309,-.167,.464),.506,-.236);
 raceChapel({piece,small});
 // The orders lie on a little customs table under a gilded hanging sign.
 piece('Crown customs · sealed orders',[5.59,0,1.107],-.64,(m,joint)=>{
  boards(m,[0,.675,0],1.43,1.081);
  const post=[.391,.53,-.214];
  m.lathe(post,[[0,.127],[.716,.094],[.829,.149],[.909,.127],[1.875,.079],[1.964,.116],[2.13,.061]],
   j=>[oak,bronze,gold,oak,bronze,pale][j],WOOD,8);
  bar(m,[.62,2.311,-.194],[-.648,2.305,-.194],.064,oak,WOOD);
  bar(m,[.39,1.693,-.18],[-.13,2.309,-.18],.043,bronze);
  cupola(m,[.391,2.469,-.214],.153,red,10,false);
  joint('The Crown’s tariff',[-.335,2.284,-.183],b=>{
   for(const s of sides)bar(b,[s*.213,0,0],[s*.213,-.49,0],.015,gold);
   b.box([0,-.691,0],[.62,.64,.082],ink,ENAMEL);
   gable(b,[0,-.382,0],.35,.233,red);
   for(const s of sides)b.box([s*.303,-.68,.041],[.029,.656,.049],gold,METAL);
   flower(b,[0,-.695,.047],.269,6,red);
   for(let j=-2;j<=2;j++)b.rod([.131*j,-.979,0],[.131*j,-1.221+.058*Math.abs(j),0],.061,.007,j%2?red:gold,CLOTH,5);
  },sway(2.78));
  m.box([-.05,.812,.125],[.772,.234,.506],oak,WOOD);
  for(let j=0;j<3;j++){
   const p=[-.114,.964+j*.054,.136];
   m.box(p,[.529,.041,.333],'f5d992',CLOTH,-.213+j*.098);
   bar(m,shift(p,.216,0,-.187),shift(p,.216,0,.172),.044,'d6b37b',CLOTH);
  }
  m.box([-.145,1.114,.137],[.075,.012,.371],red,CLOTH);
  m.oval([-.146,1.139,.211],[.077,.033,.077],red,ENAMEL,9,3);
  lamp(m,[.445,.802,.236],.77);
 });
}

function salvagedDoor(m){
 // A child's height cuts survive on the edge of a household door lashed
 // to two logs. The pale exposed timber and nailheads follow its bevel.
 for(const s of sides){
  const z=s*.372;
  bar(m,[-1.07,-.016,z],[1.04,-.016,z],.138,oak,WOOD,9);
  for(const x of [-1.079,1.054])m.rod([x,-.016,z],[x+.013,-.016,z],.11,.11,'ad7941',WOOD,8);
 }
 for(let i=-2;i<=2;i++)m.box([0,.107,i*.173],[1.794,.108,.169],i%2?'9a4c29':'a45631',WOOD);
 for(const s of sides){
  m.box([s*.79,.171,0],[.111,.079,.886],teal,ENAMEL);
  m.box([0,.171,s*.409],[1.786,.079,.068],teal,ENAMEL);
  for(const a of [-.3,.3])m.box([s*.787,.222,a],[.043,.023,.043],pale,METAL,.453);
  for(let i=0;i<3;i++){
   const x=s*.86+i*.039;
   m.tube([[x,.23,.463],[x,.229,-.432],[x,.067,-.513],[x,-.143,-.456]],.013,gold,WOOD,5);
  }
 }
 for(const x of [-.531,-.347,-.269,-.091,.045,.147])m.box([x,.218,.396],[.027,.007,.063],pale,WOOD);
 m.ring([.144,.184,.236],.054,.078,gold,METAL,12);
 m.oval([.147,.204,.172],[.033,.028,.034],bronze,METAL,8,3);
 m.oval([.47,.286,-.078],[.224,.134,.192],red,CLOTH,10,5);
 for(const s of sides)m.tube([[.46,.232,s*.188-.079],[.464,.43,-.078],[.464,.238,-.078-.182*s]],.016,gold,WOOD,4);
 lamp(m,[-.638,.296,-.154],.769);
}

export function ferry({piece,small}){
 piece('Three Lanterns · chapel of the boatmen',[5.594,0,-3.536],-.487,(m,joint)=>{
  pier(m,[0,1.047,0],1.472,1.37);
  m.box([0,1.119,0],[1.64,.173,1.494],blue,ENAMEL);
  for(const z of [-.442,.462])for(const x of [-.487,.487]){
   m.lathe([x,1.167,z],[[0,.14],[.18,.167],[.23,.113],[.31,.09],[1.17,.075],[1.27,.13],[1.38,.14]],
    j=>[oak,gold,pale,red,gold,bronze][j],ENAMEL,8);
   for(const y of [1.525,2.281])m.lathe([x,y,z],[[0,.108],[.047,.096]],gold,METAL,8);
  }
  for(const s of sides){
   const z=.627*s;
   m.box([0,2.472,z],[1.469,.148,.137],ink,ENAMEL);
   bar(m,[-.762,2.418,z+.078],[.762,2.418,z+.078],.027,pale);
   for(let j=-4;j<=4;j++)diamond(m,[.152*j,2.49,z+.073],.061,.047,gold);
   gable(m,[0,2.548,z],.752,.581,s>0?blue:ink);
  }
  m.lathe([0,2.573,0],[[0,.761],[.076,.856],[.139,.88],[.269,.459],[.36,.448]],
   j=>[teal,gold,blue,bronze][j],ENAMEL,8,PI/8);
  cupola(m,[0,2.904,0],.617,'b96026',small?14:20);
  joint('Shrine light',[0,2.566,.076],b=>at(b,[0,0,0],1.631,pendant),sway(1.71));
  for(let i=0;i<6;i++)m.box([0,1.128-.204*i,.78+i*.143],[1.06,.181,.227],'7b715a');
 });
 piece('The door from Candle Row',[2.637,0,5.987],.179,salvagedDoor,{ride:true,scale:.88});
 // A chain of small, shielded pilot lights leads into open water.
 piece('The safe channel',[-3.012,0,5.817],.221,(m,joint)=>{
  const left=[-.914,.835,-.03],right=[.642,.712,.118];
  for(const p of [left,right]){
   m.rod([p[0],-.19,p[2]],p,.077,.055,oak,WOOD,8);
   for(let j=0;j<3;j++)m.rod(shift(p,0,-.128+j*.041),shift(p,0,-.088+j*.041),.068,.068,j===1?red:gold,CLOTH);
   lamp(m,shift(p,0,.084),.67);
  }
  cord(m,left,right,.228,.018,bronze);
  for(const i of [1,2,3]){
   const t=i*.25,p=shift(lerp(left,right,t),0,-.912*t*(1-t));
   joint('Signal knot '+i,p,b=>at(b,[0,0,0],.276,pendant),sway(i));
  }
 });
}

// Each vane follows the quill's curved rachis. The gilded edge has
// separate highlights above and below the fold, like a chased nib.
function feather(m,s){
 const spine=t=>[s*(.261*t+.822*t*t),2.047+t*2.311,.018+.17*sin(PI*t)];
 const width=t=>.371*Math.pow(Math.sin(PI*t),.77);
 const line=row(19,spine);
 m.tube(line,line.map((q,j)=>.061-.0026*j),gold,METAL,6,true);
 for(const d of sides)for(let i=1;i<18;i++){
  const t=i/19,u=(i+.94)/19;
  const outer=(f,w)=>shift(spine(f),s*d*width(f)*w,width(f)*(.67-.37*d),-.117*w);
  const a=spine(t),b=spine(u),c=outer(u,.95),e=outer(t,i%5?.963:.744);
  const edge=lerp(a,e,.875);
  m.quad(a,b,c,e,i%3?d>0?'16858c':'24579f':blue,ENAMEL);
  m.tri(e,shift(edge,0,0,.024),c,i%2?gold:pale,METAL);
  m.tri(a,shift(e,0,.017,.016),shift(e,0,.042,.016),gold,METAL);
 }
}

export function archive({piece,r,small}){
 for(const s of sides){
  piece(s<0?'Archive · roll of rents':'Archive · ferry log',[s*3.823,0,-4.36],-s*.316,m=>{
   pier(m,[0,1.467,0],1.162,1.106,'acb9bd');
   m.lathe([0,1.476,0],[[0,.581],[.084,.571],[.213,.449],[.626,.433],[.681,.396],[.759,.214],[.856,.267],[.953,.264]],
    (j,i)=>[gold,blue,i%2?ink:teal,gold,blue,bronze,pale][j],ENAMEL,12);
   feather(m,s);
   // Nine gilded doors per bank, one for each of the eighteen houses.
   for(let j=0;j<9;j++){
    const x=(j%3-1)*.321,y=1.008-.358*Math.floor(j/3);
    m.box([x,y,.533],[.268,.294,.083],ink,ENAMEL);
    m.ring([x,y+.032,.589],.088,.114,gold,METAL,8,'xy',0,PI);
    m.box([x,y,.58],[.071,.135,.026],j%4?'f1a643':'92cbcc',GLOW);
   }
  });
 }
 piece('The drowned folios',[4.831,0,2.972],-.373,(m,joint)=>{
  pier(m,[0,.515,0],1.81,1.15,'bad2d5');
  for(let i=0;i<6;i++){
   const p=[r(-.167,.013),.587+.121*i,0];
   at(m,p,1,b=>{
    b.box([0,0,0],[.887,.103,.681],'dcbf87');
    for(const d of sides)b.box([0,d*.055,0],[.927,.022,.713],i%2?blue:red,CLOTH);
    bar(b,[-.454,0,.34],[.453,0,.34],.059,i%2?blue:red,CLOTH,8);
    for(const x of [-.347,.337])bar(b,[x-.02,0,.342],[x+.017,0,.342],.068,gold);
   },r(-.273,.282));
  }
  for(const s of sides){
   const a=[-.041,1.279,0];
   m.quad(shift(a,0,0,-.31),shift(a,s*.371,.119,-.31),shift(a,s*.371,.119,.31),shift(a,0,0,.31),'fff1ca',CLOTH);
  }
  joint('The loose leaf',[-.041,1.282,0],b=>{
   const P=(u,v)=>[u*.33,.062*sin(u*PI),v];
   for(let j=0;j<7;j++){
    const u=j/7,v=(j+1)/7;
    b.quad(P(u,-.28),P(v,-.28),P(v,.273),P(u,.273),'fcf0ce',CLOTH);
    if(!small&&j>0)for(let k=-4;k<=4;k++)
     bar(b,shift(P(u,k*.041),0,.005),shift(P(v,k*.041),0,.005),.006,k===-4?red:ink,GLAZE,3);
   }
  },(o,t,calm)=>{o.rotation.z=calm?.779:1.415+.926*sin(t*1.67)});
  lamp(m,[.631,.659,.126],.938,blue);
 },{pad:.123,scale:.868});
}
