import {PI,TAU,arc,shift,sin,cos,lerp,METAL,WOOD,ENAMEL,CLOTH} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,sides,at,bar,row,diamond,flower,gable,cupola,pier,pendant,sway} from './gilding.mjs';
import {bird} from './flight.mjs';
import {cog} from './channel.mjs';

// Each of the secretary birds has a fan of nine eyes. The paperwork
// and the rent roll were filed apart, one gilt eye for each household.
function peacock(m,joint,s){
 const c=s<0?'a21c15':'124b78';
 const centre=[0,.423,-.105];
 for(let i=-4;i<=4;i++){
  const a=i*.298;
  const P=(u,y,z=0)=>shift(centre,u*cos(a)+y*sin(a),y*cos(a)-u*sin(a),.141*y+z);
  const reach=1.419-.073*Math.abs(i);
  for(const d of sides){
   const root=P(0,.068),outer=P(d*.156,reach*.817),tip=P(0,reach);
   m.tri(root,outer,tip,d<0?'135559':'167679',ENAMEL);
   m.tri(outer,tip,P(d*.184,.852*reach),gold,METAL);
   bar(m,root,outer,.012,bronze);
  }
  bar(m,P(0,.273,.026),P(0,reach,.026),.019,gold);
  const eye=P(0,reach*.819,.037);
  m.oval(eye,[.108,.109,.029],pale,METAL,9,3);
  m.oval(shift(eye,0,0,.03),[.082,.085,.023],c,ENAMEL,9,3);
  m.oval(shift(eye,0,0,.05),[.034,.046,.017],gold,METAL,6,3);
 }
 for(const d of sides){
  bar(m,[d*.105,.036,.159],[d*.091,.501,.168],.03,gold);
  m.oval([d*.113,.477,.183],[.12,.256,.148],teal,ENAMEL,9,5);
  for(let j=0;j<4;j++){
   const p=[d*(.105+.029*j),.371+j*.053,.29];
   m.tri(p,shift(p,d*.04,.087),shift(p,d*.097,-.116,.016),gold,METAL);
  }
 }
 m.oval([0,.559,.221],[.177,.317,.177],blue,ENAMEL,11,7);
 flower(m,[0,.51,.387],.14,6,c);
 joint('Enamel bird · '+(s<0?'west':'east'),[0,.742,.229],b=>{
  b.tube([[0,0,0],[.025*s,.153,.033],[-.056*s,.32,.053],[-.118*s,.373,.107]],
   [.137,.081,.063,.071],blue,ENAMEL,8);
  const p=[-.133*s,.391,.139];
  b.oval(p,[.119,.096,.117],blue,ENAMEL,9,5);
  b.rod(shift(p,-.066*s,0,.067),shift(p,-.212*s,-.041,.173),.051,0,pale,METAL,6);
  b.oval(shift(p,0,.026,.103),[.026,.028,.025],gold,METAL,7,3);
  for(let i=-1;i<=1;i++){
   const tip=shift(p,i*.071,.212-.028*Math.abs(i),-.037);
   bar(b,p,tip,.01,pale);
   b.oval(tip,[.032,.053,.027],teal,ENAMEL,6,3);
  }
 },(o,t,still,state)=>{
  const read=state.bells.includes(s<0?'C3':'M3');
  o.rotation.y=s*(read?.534:-.18)+(still?0:.146*sin(1.256*t+s));
 });
}
export function letter({piece,court}){
 bird(piece,'The last dispatch',[8.363,4.883,-3.37],.807,1.35,true);
 for(const s of sides){
  const archive=court.props?.find(p=>p.mesh.name==='Pay cabinet'&&p.p[0]*s>0)?.mesh;
  piece('Dispatch bird · '+(s<0?'rent roll':'water orders'),[s*5.132,3.257,-5.487],-.064*s,(m,joint)=>{
   m.lathe([0,0,0],[[-.243,.432],[.046,.39],[.126,.31],[.209,.481]],j=>[teal,bronze,gold][j],ENAMEL,12);
   for(const side of sides){
    const p=[side*1.424,-.309,.047];
    cupola(m,p,.243,teal,10,false);
    bar(m,shift(p,0,.068),[0,.124,.038],.028,gold);
   }
   peacock(m,joint,s);
  },{anchor:archive});
 }
 const palace=court.props?.find(p=>p.mesh.name==='The paymaster’s court')?.mesh;
 piece('The paymaster’s court · three gables',[0,4.104,-5.647],0,(m,joint)=>{
  for(let i=-1;i<=1;i++){
   const x=i*.949;
   gable(m,[x,0,.061],.511,i?.502:.722,i?teal:red);
  }
  for(const s of sides){
   const p=[s*1.847,.014,.026];
   bar(m,p,shift(p,0,0,.248),.029,gold);
   joint('Cabinet lamp '+s,shift(p,0,0,.244),b=>at(b,[0,0,0],.72,pendant),sway(s));
  }
 },{anchor:palace});
}

// A cable between the headstocks is taut. The warning rope below
// it has been severed at the eastern bell. Its loose end is unravelled
// into separate strands under the arrow's red flights.
export function rope({piece,court,r}){
 const bridge=court.props?.find(p=>p.mesh.name==='The bell rope')?.mesh;
 piece('The warning line',[0,0,-6.671],0,(m,joint)=>{
  const A=[-2.309,4.557,.265],B=[2.977,5.298,.287];
  const P=(t,dy=0)=>shift(lerp(A,B,t),0,dy-1.026*sin(PI*t),.133*sin(PI*t));
  m.tube(row(34,t=>P(t)),.033,bronze,WOOD,6);
  m.tube(row(34,t=>P(t,.057)),.011,pale,METAL,4);
  for(let i=0;i<11;i++){
   const t=(i+1)/12,p=P(t);
   bar(m,shift(p,0,-.074),shift(p,0,.088),.037,gold);
   joint('Wind ribbon '+i,p,b=>{
    const c=i%2?red:blue,h=.291+i%3*.101;
    const F=(x,t)=>[x+.071*sin(t*PI),-t*h,.034*cos(t*5)+.013*x];
    for(let j=0;j<5;j++){
     const a=j/5,z=(j+1)/5;
     b.quad(F(-.103,a),F(.097,a),F(.095,z),F(-.107,z),j===3?gold:c,CLOTH);
    }
    b.tri(F(-.105,1),F(.095,1),F(.032,1.31),c,CLOTH);
    diamond(b,F(0,.329).map((v,i)=>i===2?v+.018:v),.041,.071,pale);
   },(o,t,still)=>{
    const a=still?0:.161*sin(t*1.924+i*.621)+.09*sin(.546*t+i*.937);
    o.rotation.set(.19+a,-.1+.36*a,.117-a);
   });
  }
  for(const s of sides){
   const p=s<0?A:B;
   bar(m,shift(p,0,0,-.092),shift(p,0,0,.299),.061,bronze);
   flower(m,shift(p,0,0,.302),.163,8,red);
  }
  const end=shift(B,.192,.017,.19);
  const path=[end,shift(end,-.237,-.263,.084),shift(end,-.218,-.551,.104),shift(end,-.416,-.863,.133)];
  m.tube(path,.041,'c3914e',WOOD,6);
  for(let i=0;i<7;i++){
   const a=path.at(-1),q=shift(a,r(-.254,.096),r(-.296,-.143),r(-.094,.109));
   bar(m,a,q,.011,i%3?gold:pale,WOOD,4);
  }
 },{anchor:bridge,pad:.096});
 for(const s of sides){
  const tower=court.props?.find(q=>q.mesh.name==='Western bell post'&&q.p[0]*s>0)?.mesh;
  const p=s<0?[-3.113,4.811,-6.684]:[3.746,5.571,-6.684];
  piece('Bell post · '+(s<0?'west':'east'),p,0,m=>{
   for(const d of sides){
    for(const z of [-.701,.701]){
     const q=[d*.806,0,z];
     m.lathe(q,[[0,.163],[.077,.166],[.101,.089],[.29,.069]],i=>[ink,gold,blue][i],ENAMEL,8);
     cupola(m,shift(q,0,.29),.149,red,10,false);
    }
    const a=[d*.81,-.231,.923],b=shift(a,0,-1.218);
    m.box(lerp(a,b,.5),[.339,1.22,.079],red,CLOTH);
    flower(m,shift(a,0,-.27,.064),.141,6,blue);
    for(let i=0;i<4;i++){
     const x=i*.08-.121;
     m.tri(shift(b,x-.044),shift(b,x+.044),shift(b,x,-.227),i%2?pale:gold,METAL);
    }
   }
   gable(m,[0,0,.946],.692,.499,blue);
  },{anchor:tower});
 }
}

// Two independent feed screws stand over the old channel, low enough to
// leave the Thresher's own joints and animated strike arcs in silhouette.
export function thresh({piece,r}){
 for(const s of sides){
  const p=s<0?[-8.569,0,4.428]:[7.912,0,3.925];
  const scale=s<0?.709:.838,yaw=s<0?-.091:-.738;
  piece('Breakwater '+s,p,yaw,m=>{
   for(let j=0;j<(s<0?7:5);j++){
    const x=s<0?1.126+.436*j:-.86+.183*j;
    const z=s<0?-.156-.373*Math.min(j,4):-.798-.249*j;
    const k=j===(s<0?6:4)?.51:.74;
    const q=[x,r(.154,.419),z];
    m.lathe(q,[[-1,k,.73*k],[-.178,k*1.03,k*.84],[-.006,k*.84,k*.707],
     [.056,k*.811,k*.717],[.093,k*.687,k*.631]],i=>['283448','45445a','8d9eba','e0e2ec'][i],0,7,r(-.48,.44));
   }
  },{scale});
  piece('The imperial granary · '+(s<0?'inlet':'outlet'),p,yaw,(m,joint)=>{
   pier(m,[0,.772,0],2.273,1.476,'c9d6d7');
   // The axle drives two intake pipes through the snow. The ground
   // below each hopper reaches the original granary's outer breakwater.
   for(const side of sides){
    const x=side*.593;
    const intake=[[x,.816,-.142],[x,.844,.652],[x,.746,.861],[x,.544,.947],[x,-.185,.947]];
    m.tube(intake,.106,bronze,METAL,9);
    for(const z of [.264,.58])bar(m,[x,.841,z],[x,.841,z+.058],.132,gold,METAL,9);
    for(const y of [.232,.507])bar(m,[x,y,.947],[x,y+.069,.947],.144,gold,METAL,9);
   }
   flower(m,[0,.38,.691],.245,8,teal);
   for(const d of sides){
    const p=[.746*d,.769,-.07];
    bar(m,p,shift(p,0,1.689),.077,bronze,WOOD,7);
    for(const h of [.107,.991,1.584])m.box(shift(p,0,h),[.227,.169,.261],gold,METAL);
   }
   bar(m,[-.924,1.431,-.079],[.93,1.431,-.079],.091,ink,ENAMEL);
   m.box([0,2.411,-.026],[1.916,.148,.576],red,ENAMEL);
   for(const i of [-1,0,1]){
    const p=[.459*i,2.487,-.023];
    m.lathe(p,[[0,.077],[.32,.238],[.379,.238],[.439,.219],[.377,.19],[.138,.102]],
     (j,k)=>j===1?gold:j<3?k%2?blue:ink:bronze,ENAMEL,8,PI/8);
    for(let j=0;j<16;j++){
     const q=arc(p,r(0,TAU),r(.02,.142),r(.354,.417));
     m.oval(q,[.044,.021,.029],j%2?'cea24f':'f1ce7b',0,5,3);
    }
   }
   joint('Countershaft '+s,[0,1.431,-.093],b=>{
    bar(b,[-.674,0,0],[.673,0,0],.369,ink,ENAMEL,14);
    for(let j=0;j<4;j++){
     const P=(t,k)=>[-.663+1.323*t,k*cos(3.47*t+j*PI/2),k*sin(3.47*t+j*PI/2)];
     b.join(row(21,t=>P(t,.34)),row(21,t=>P(t,.516)),gold,METAL,false);
     b.tube(row(21,t=>P(t,.516)),.022,pale,METAL,5);
    }
   },(o,t,still,state)=>{o.rotation.x=still||state.result==='win'?0:s*t*.947});
   for(const d of sides){
    const p=[.751*d,1.803,.182];
    const axis=shift(p,0,0,-.306);
    bar(m,p,axis,.037,bronze);
    joint('Hopper gear '+d,p,b=>cog(b,[0,0,0],.377,14),
     (o,t,still,state)=>{o.rotation.z=still||state.result==='win'?0:-s*d*t*.739});
   }
  },{scale});
 }
}
