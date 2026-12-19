import {PI,TAU,arc,shift,sin,cos,lerp,METAL,WOOD,ENAMEL,CLOTH,GLAZE,FUR,SKIN,LEAF} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,oak,sides,at,bar,row,flower,gable,cupola,pier,boards,lamp,sway} from './gilding.mjs';

// Little round loaves, each scored by hand across its still-hot crown.
export function bread(m,p,k=1){
 m.oval(p,[.159*k,.091*k,.117*k],'c16623',0,10,5);
 for(let i=-1;i<=1;i++){
  const q=shift(p,i*k*.069,k*(.09-.012*Math.abs(i)));
  m.tube([shift(q,-.024*k,-.021*k,-.069*k),q,shift(q,.022*k,-.021*k,.068*k)],.009*k,'f8d78d',0,4);
 }
}

// A baker in a sheepskin coat. The long apron and two flat mittens
// distinguish these workers from the armoured company on the squares.
export function baker(m,coat){
 const fleece='e2c29a',apron='ddcaa9',skin='cf8557',p=[0,0,0];
 for(const d of sides){
  m.oval([d*.122,.069,.056],[.085,.067,.135],oak,WOOD,8,4);
  m.rod([d*.126,.048,0],[d*.091,.401,0],.068,.084,ink,CLOTH,7);
 }
 m.lathe(p,[[.134,.256,.196],[.19,.256,.197],[.483,.173,.155],[.58,.193,.181],
  [.792,.224,.165],[.891,.105,.112]],j=>j===0?fleece:coat,CLOTH,12,0,.37);
 const belt=[[.469,.191,.17],[.521,.184,.174]];
 m.lathe(p,belt,bronze,WOOD,12);
 for(let i=0;i<6;i++){
  const A=(u,j)=>[(u-3)*(.051-.011*j),.212+.469*j,.191+.015*cos(u*3.1)+.003*j];
  m.quad(A(i,0),A(i+1,0),A(i+1,1),A(i,1),apron,CLOTH);
 }
 for(const s of sides){
  const elbow=[s*.246,.565,.107],wrist=[s*.197,.606,.281];
  m.tube([[s*.151,.773,0],elbow,wrist],[.107,.097,.076],coat,CLOTH,8);
  bar(m,lerp(elbow,wrist,.673),wrist,.081,fleece,FUR,8);
  m.oval(wrist,[.071,.074,.081],skin,SKIN,8,4);
 }
 m.lathe([0,.66,.23],[[0,.203,.141],[.034,.23,.175],[.059,.234,.171]],oak,WOOD,10);
 for(let j=0;j<2;j++)bread(m,[j*.217-.106,.763,.24],.721);
 m.oval([0,.978,-.023],[.171,.189,.161],coat,CLOTH,10,6);
 m.oval([0,.965,.078],[.129,.151,.105],skin,SKIN,10,7);
 m.oval([0,.944,.176],[.026,.03,.021],skin,SKIN,7,3);
 for(const d of sides){
  m.oval([d*.05,.977,.174],[.015,.009,.009],'261317',GLAZE,6,3);
  bar(m,[d*.021,.999,.174],[d*.076,1.005,.161],.009,oak,WOOD);
 }
 m.lathe([0,1.034,0],[[0,.172,.181],[.068,.183,.186],[.133,.135,.141],[.193,.046,.054]],j=>j===0?fleece:coat,FUR,11,0,.58);
 m.lathe([0,.838,0],[[-.047,.17],[.014,.196],[.054,.151]],fleece,FUR,11,0,.62);
}

function sheaf(m,p,h,r,n=13){
 for(let j=0;j<n;j++){
  const a=TAU*.618*j,d=r(.054,.128)*h,k=h*r(.692,1.077);
  const mid=arc(p,a,d*.527,h*.326),ear=arc(p,a,d*1.193,k*.752);
  const tip=arc(p,a,d*1.473,k);
  m.tube([arc(p,a,d),mid,ear],.015*h,j%2?'b37723':'db9b34',LEAF,3);
  m.rod(ear,tip,.027*h,.016*h,j%3?gold:pale,LEAF,5,false);
  for(const s of sides){
   const b=arc(ear,a+s*.941,d*.264,.091*h);
   m.tri(ear,b,tip,j%2?'c67723':'edb132',LEAF);
  }
  bar(m,tip,arc(tip,a,.016*h,.057*h),.0044*h,gold,LEAF,3);
 }
 m.lathe(p,[[.286*h,.084*h],[.363*h,.086*h]],red,CLOTH,10);
}

export function scales({piece,court,r}){
 const hall=court.props?.find(p=>p.mesh.name==='House of measures')?.mesh;
 piece('The winter scales · twin harvests',[0,4.608,-6.14],0,(m,joint)=>{
  for(const s of sides){
   const base=[s*1.725,-.476,0];
   m.lathe(base,[[0,.176],[.087,.177],[.152,.118],[.244,.11],[.321,.163]],gold,METAL,10);
   sheaf(m,shift(base,0,.304),.735,r);
   for(let j=0;j<6;j++){
    const u=j/6;
    const A=[s*(1.71*u),.094-.534*u,.907];
    const B=[s*(1.71*u+.16),.054-.534*u,.907];
    m.tri(A,B,shift(A,s*.091,-.204,.008),j%2?red:blue,ENAMEL);
    bar(m,B,shift(A,s*.091,-.204,.008),.013,pale);
   }
  }
  m.lathe([0,0,0],[[0,.239],[.32,.19],[.441,.127],[.705,.055]],bronze,METAL,9);
  joint('The baker’s weather vane',[0,.521,0],b=>{
   flower(b,[0,0,0],.342,12,red);
   bar(b,[-.918,-.043,0],[.818,-.043,0],.031,gold);
   for(const s of sides)b.tri([-.937,-.043,0],[-.659,-.043+s*.104,0],[-.697,-.043,.061],pale,METAL);
   for(let j=0;j<3;j++)for(const d of sides){
    const p=[.493+j*.127,-.043,0];
    b.tri(p,shift(p,.16,d*.162),shift(p,.16),j%2?blue:gold,METAL);
   }
  },(o,t,still)=>{o.rotation.y=still?0:.189*sin(t*.71)-.073*sin(t*1.63)});
 },{anchor:hall,pad:.147});
 piece('Warm bread on the north road',[8.122,0,4.887],-.921,(m,joint)=>{
  pier(m,[0,.613,0],2.08,1.491,'dce1db');
  at(m,[.357,.607,.041],1.103,b=>baker(b,red),-.372);
  m.box([-.438,.817,.151],[.803,.411,.813],oak,WOOD);
  m.box([-.438,1.041,.149],[.887,.061,.868],blue,ENAMEL);
  for(let i=0;i<6;i++)bread(m,[-.629+(i%2)*.345,1.125,-.137+.257*Math.floor(i/2)],.936);
  for(const s of sides)m.box([-.424+s*.289,.856,.569],[.069,.388,.043],bronze,METAL);
  lamp(m,[-.924,.713,-.41],.871);
  // The kiosk is frozen into a mass of broken floes. A striped canvas
  // folds down over the baker's bench and catches a little snow.
  for(let i=0;i<5;i++){
   const q=arc([0,.091,0],.711+i*1.163,i%2?.91:1.04);
   m.lathe(q,[[-.223,.614,.46],[.078,.579,.413],[.153,.531,.388]],
    j=>j?'cde3ed':'6988a3',GLAZE,7,i*.573);
  }
  const top=[.79,2.088,-.469];
  bar(m,[.79,.596,-.469],top,.048,oak,WOOD);
  bar(m,top,[-.072,2.086,-.469],.043,gold);
  bar(m,[-.891,.616,-.47],[-.891,2.038,-.47],.044,oak,WOOD);
  bar(m,[-.891,2.019,-.47],top,.045,oak,WOOD);
  const canopy=(u,v)=>[1.998*u-1,2.181-.206*v+.071*sin(PI*v),-.69+1.123*v];
  for(let j=0;j<9;j++){
   const u=j/9,v=(j+1)/9,c=j%2?'f2ddb0':red;
   m.join(row(4,t=>canopy(u,t)),row(4,t=>canopy(v,t)),c,CLOTH,false);
   m.tri(canopy(u,1),canopy(v,1),shift(canopy((u+v)*.5,1),0,-.153,.017),c,CLOTH);
   bar(m,canopy(u,1),canopy(v,1),.015,gold);
  }
  joint('Bread token',[.055,2.086,-.47],b=>{
   bar(b,[0,0,0],[0,-.224,0],.011,gold);
   flower(b,[0,-.352,0],.172,6,teal);
  },sway(.222));
 });
}

function rook(m){
 const coal='1a2433';
 m.oval([0,.119,0],[.099,.123,.192],coal,0,8,5);
 m.oval([0,.237,.119],[.089,.091,.094],coal,0,9,5);
 for(const d of sides){
  m.oval([d*.068,.251,.161],[.013,.018,.014],'e2bd72',GLAZE,6,3);
  m.rod([d*.039,.098,0],[d*.057,.001,.038],.017,.009,bronze,METAL,5);
  for(let i=0;i<4;i++){
   const h=i*.029;
   m.tri([d*.081,.17+h*.44,.054],[d*.105,.078+h,-.013],[d*(.108-i*.018),.066+h,-.294+h],i%2?'1c3e55':'1e2736',GLAZE);
  }
 }
 m.rod([0,.238,.188],[0,.224,.332],.036,0,bronze,METAL,6);
 m.rod([0,.122,-.082],[0,.086,-.369],.068,.012,ink,0,7);
}
export function furrow({piece,r,small}){
 // Reed and rag on a crossed measuring staff. A black rook has called
 // the bluff. The cut marks climb the very post Mara mentions.
 piece('The sixth harvest · survey staff',[-1.412,0,-6.623],-.117,(m,joint)=>{
  bar(m,[0,0,0],[0,4.304,0],.108,oak,WOOD,8);
  for(let j=0;j<6;j++)m.box([0,2.965+j*.152,.101],[.165,.046,.037],pale,METAL);
  m.tube([[-1.109,3.682,.12],[-.668,3.758,-.019],[.11,3.787,-.077],[1.126,3.947,.009]],.063,oak,WOOD);
  for(const s of sides){
   const arm=[s*.937,3.814+s*.112,0];
   const p=[s*.19,3.799,-.053],q=shift(arm,0,-.119);
   m.tube([p,lerp(p,q,.533),q],[.179,.122,.152],red,CLOTH,8);
   for(let i=0;i<11;i++)m.rod(arc(q,.571*i,.066),shift(q,s*r(.163,.358),r(-.109,.115),r(-.156,.136)),.019,.005,gold,LEAF,4);
   m.lathe(arm,[[-.081,.089],[.061,.097]],pale,CLOTH,8);
  }
  m.lathe([0,3.521,-.056],[[-.577,.357,.251],[-.479,.395,.262],[-.096,.228,.196],[.18,.334,.181],[.269,.161]],j=>j===0?gold:blue,CLOTH,10);
  m.oval([0,4.04,0],[.233,.268,.238],'e4b058',CLOTH,12,6);
  for(const s of sides)m.oval([s*.086,4.056,.212],[.027,.043,.018],ink,GLAZE,6,3);
  m.rod([0,4.018,.197],[.052,3.978,.334],.037,0,bronze,WOOD,6);
  for(let j=0;j<3;j++)m.lathe([0,4.189+j*.072,0],[[0,.428-j*.137],[.067,.387-j*.139]],j===1?red:gold,WOOD,13);
  bar(m,[0,4.215,0],[.124,4.471,0],.031,gold);
  joint('One unworried rook',[.937,3.987,.05],b=>at(b,[0,0,0],1.204,rook,-1.05),(o,t,still)=>{o.rotation.x=still?0:.2*Math.pow(Math.max(0,sin(2.07*t)),6)});
  for(const s of sides)joint('Loose sleeve '+s,[s*.798,3.739+s*.118,.085],b=>{
   for(let j=0;j<4;j++){
    const p=[.053*j,0,0],q=shift(p,s*r(.057,.237),r(-1.019,-.521),r(-.092,.131));
    b.tri(p,shift(p,.066),q,j===3?pale:red,CLOTH);
   }
  },sway(s));
 });
 piece('Sheaves beside the burn',[8.352,0,4.686],-.924,m=>{
  boards(m,[0,.533,0],2.329,1.28);
  for(let j=0;j<10;j++){
   const p=[-.849+.414*(j%5),.568,j<5?-.307:.233];
   sheaf(m,p,r(1.079,1.481)*(j<5?1:.734),r,small?8:13);
  }
  const p=[-.739,.697,.546];
  bar(m,p,shift(p,1.57,.14),.054,oak,WOOD);
  for(const x of [0,.45,1.24,1.608])bar(m,shift(p,x,-.163),shift(p,x,.56),.043,bronze);
 },{scale:.798});
}

function basket(m,p,k,r,fruit=true){
 m.lathe(p,[[0,.28],[.15,.312],[.332,.359],[.371,.387],[.384,.349],[.282,.273]].map(([h,w])=>[k*h,k*w]),
  (j,i)=>j===3?gold:i%2?'9a5421':'af6e32',WOOD,14);
 for(let j=0;j<5;j++)m.lathe(p,[[k*(.024+j*.068),k*(.297+j*.015)],[k*(.046+j*.068),k*(.304+j*.015)]],
  j===3?gold:bronze,WOOD,14,0,0,null,false);
 if(fruit)for(let j=0;j<10;j++){
  const q=arc(p,j*2.39,k*(j<7?.236:.097),k*(j<7?.363:.472));
  m.oval(q,[.111*k,.099*k,.107*k],r.pick(['e52a0a','f0570d','e58b1e']),GLAZE,7,4);
  m.rod(shift(q,0,.073*k),shift(q,.012*k,.108*k),k*.039,.009*k,'436347',LEAF,4);
 }
}

export function orchard({piece,r,court}){
 const press=court.props?.find(p=>p.mesh.name==='Palace seal press')?.mesh;
 piece('The keeper’s seals',[3.715,4.233,-6.509],0,(m,joint)=>{
  gable(m,[0,.005,.813],1.569,.984,red);
  for(const s of sides){
   m.box([s*1.381,.113,0],[.191,.191,1.967],gold,METAL);
   const p=[s*1.392,.18,.27];
   cupola(m,p,.224,red,12,false);
   joint('The keeper’s chime '+s,[s*1.369,.042,.98],b=>{
    bar(b,[0,0,0],[0,-.417,0],.015,pale);
    b.oval([0,-.611,0],[.16,.183,.159],'db4b11',ENAMEL,10,6);
    b.lathe([0,-.614,0],[[-.029,.164],[.031,.163]],gold,METAL,10);
    b.rod([0,-.413,0],[0,-.511,0],.051,.114,gold,METAL,9);
   },sway(s));
  }
 },{anchor:press});
 piece('Forbidden fruit · the picker’s stair',[8.075,0,3.869],-.481,(m,joint)=>{
  boards(m,[0,.578,0],2.006,1.368);
  for(const i of [0,1,2])basket(m,[i===1?.594:-.497,.587,i===2?.335:-.326],i===0?1.146:.81,r);
  const p=[-.18,.588,.536],q=[.311,2.571,-.576];
  for(const s of sides)bar(m,shift(p,s*.231),shift(q,s*.231),.039,oak,WOOD);
  for(let i=1;i<=7;i++){
   const P=lerp(p,q,.124*i);
   bar(m,shift(P,-.25),shift(P,.25),.028,i%3?oak:gold,WOOD);
  }
  for(const s of sides)bar(m,[.326+s*.316,.579,-.624],shift(q,s*.208),.042,oak,WOOD);
  bar(m,shift(q,-.278),shift(q,.278),.037,gold);
  const tree=[.654,.361,-.614],fork=shift(tree,.079,1.357),bud=shift(tree,.129,2.471);
  m.tube([tree,fork,shift(fork,-.048,.34),bud],[.119,.081,.043,.012],oak,WOOD,7);
  for(let i=0;i<11;i++){
   const b=arc(lerp(fork,bud,r(.29,.83)),i*2.39,r(.227,.469),r(.018,.317));
   const a=lerp(fork,bud,.26+.36*(i%3));
   bar(m,a,b,.018,oak,WOOD);
   const p=shift(b,0,-.071);
   m.oval(p,[.092,.094,.091],i%3?'f64f0e':'e69218',GLAZE,7,4);
   for(const s of sides)m.tri(b,shift(b,.098*s,.119),shift(b,.264*s,.006,.034),i%2?'a6310f':'ec5d14',LEAF);
  }
  joint('The keeper’s rook',q,b=>at(b,[0,0,0],1.61,rook,-.826),
   (o,t,still)=>{o.rotation.y=still?0:.241*sin(.77*t)});
 });
}

export {basket};
