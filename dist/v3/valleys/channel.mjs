import {PI,TAU,shift,sin,cos,METAL,WOOD,ENAMEL,CLOTH,GLAZE} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,oak,sides,at,bar,row,cord,diamond,flower,gable,pier,lamp,sway} from './gilding.mjs';

const snow='d2e8f4',ice='87cdd8',iron='263045';
// A bent plank construction, high at both ends. The tiller is missing,
// the ribs and the line still lead back to the old mooring stone.
function longboat(m){
 const P=(u,s,j)=>{
  const t=u*2-1;
  return [1.507*t*(1+j*.064),.021+j*.126+(.27+.076*j)*t**4,
   s*(.199+.073*j)*(.06+.94*(1-t*t))];
 };
 for(const s of sides){
  const planks=['47241a','6a3822',blue];
  for(let i=0;i<3;i++)m.join(row(16,t=>P(t,s,i)),row(16,t=>P(t,s,i+1)),planks[i],WOOD,false);
  m.tube(row(16,t=>P(t,s,3)),.033,gold,METAL,5);
  for(let j=1;j<8;j++){
   const u=j/8;
   m.tube([P(u,0,0),P(u,s*.887,.12),P(u,s*.908,2.88)],.031,oak,WOOD,5);
   const p=P(u,s,2.49);
   m.oval(p,[.027,.023,.024],pale,METAL,6,3);
  }
 }
 for(const u of [.25,.5,.75])m.box(P(u,0,2.62),[.176,.062,Math.abs(P(u,1,2.64)[2])*1.964],oak,WOOD);
 m.join(row(16,t=>P(t,-1,.27)),row(16,t=>P(t,1,.27)),snow,0,false);
 const p=P(1,0,3);
 m.tube([shift(p,-.348,-.353),p,shift(p,.107,.194),shift(p,.023,.28),shift(p,-.09,.286)],
  [.083,.071,.05,.044,.017],bronze,METAL,7);
 lamp(m,[-.817,.481,.024],.73);
}
function rosette(m,p,r){
 for(let j=0;j<6;j++){
  const a=TAU*j/6;
  const P=(x,y,z=0)=>shift(p,r*(x*cos(a)+y*sin(a)),r*(y*cos(a)-x*sin(a)),r*z);
  bar(m,P(0,.097),P(0,.804),r*.034,gold);
  for(const s of sides){
   for(const y of [.44,.647])bar(m,P(0,y),P(s*.164,y+.158),r*.029,pale);
   m.tri(P(0,.972),P(s*.088,.791),P(0,.577,.05),s>0?ice:snow,GLAZE);
  }
 }
 flower(m,shift(p,0,0,.063),.29*r,6,teal);
}
export function weir({piece,court,r,small}){
 const bridge=court.props?.find(p=>p.mesh.name==='The high weir')?.mesh;
 piece('Glass Weir · frost tracery',[-.898,2.493,-6.483],0,(m,joint)=>{
  for(let i=-13;i<=13;i++){
   const a=i*.067,q=[sin(a)*2.192,cos(a)*2.192,.38];
   m.box(q,[.065,.08,.066],i%3?blue:gold,ENAMEL);
   const k=[sin(a)*1.843,cos(a)*1.843,.272];
   const tip=shift(k,r(-.029,.026),-r(.133,.407),.034);
   m.rod(k,tip,r(.027,.057),0,r.pick([ice,snow,'76aecb']),GLAZE,5);
  }
  bar(m,[0,2.183,0],[0,2.526,0],.062,gold);
  rosette(m,[0,2.481,.067],.679);
  for(const s of sides){
   const p=[s*.869,1.614,.251];
   joint('Icicle chain '+s,p,b=>{
    bar(b,[0,0,0],[0,-.238,0],.01,gold);
    b.oval([0,-.292,0],[.062,.113,.062],ice,ENAMEL,8,4);
    b.rod([0,-.363,0],[0,-.498,0],.047,0,pale,METAL,6);
   },sway(s));
  }
 },{anchor:bridge});
 piece('Grandfather’s mooring',[-6.615,.196,6.657],-.183,m=>{
  longboat(m);
  const x=-1.569;
  m.lathe([x,0,-.523],[[-.567,.496],[.207,.486],[.269,.473],[.349,.391],[.698,.354],[.732,.379],[.791,.342]],
   j=>['4a6486',gold,'355675','547597',ice,snow][j],0,8);
  const o=[x,.487,-.139];
  const hoop=row(20,t=>shift(o,.193*sin(t*TAU),.183*cos(t*TAU),.069));
  m.tube(hoop,.033,gold,METAL,6);
  bar(m,shift(o,0,.168,-.112),shift(o,0,.168,.093),.058,bronze);
  cord(m,shift(o,.085,-.156,.098),[-1.28,.555,.102],.111,.022,'deac6a');
  for(const s of sides){
   const centre=[s*.782,-.011,.499*s];
   m.lathe(centre,[[-.374,.649,.433],[.043,.721,.425],[.107,.66,.393]],j=>j?snow:ice,GLAZE,small?6:9,.42);
  }
 },{scale:.821});
}

function cog(m,p,w,count){
 const P=(a,r,z=0)=>shift(p,r*w*sin(a),r*w*cos(a),z);
 for(const d of sides){
  m.ring(shift(p,0,0,d*.044),.686*w,.797*w,bronze,METAL,count*2,'xy');
  m.ring(shift(p,0,0,d*.047),.731*w,.77*w,pale,METAL,count*2,'xy');
 }
 for(const r of [.693,.793]){
  const hoop=d=>row(count*2,t=>P(t*TAU,r,d*.044));
  m.join(hoop(-1),hoop(1),gold,METAL,false);
 }
 for(let i=0;i<count;i++){
  const a=i*TAU/count;
  at(m,P(a,.836),1,b=>b.box([0,0,0],[PI*w*.821/count,.179*w,.088],i%2?gold:bronze,METAL),0,0,-a);
  if(i%2===0)bar(m,p,P(a,.752),.043*w,gold);
 }
 flower(m,shift(p,0,0,.07),.246*w,8,red);
}

export function mill({piece,court,r}){
 const paper=court.props?.find(p=>p.mesh.name==='Paper mill')?.mesh;
 piece('Red Mill · the paper rollers',[0,0,-6.031],0,(m,joint)=>{
  for(const s of sides){
   bar(m,[s*.627,1.766,.019],[s*.627,4.264,.019],.08,oak,WOOD,7);
   m.box([s*.626,3.737,.024],[.227,.76,.283],red,ENAMEL);
   for(const y of [2.431,3.439,4.068])m.box([s*.626,y,.023],[.269,.083,.32],gold,METAL);
  }
  m.box([0,4.19,.02],[1.839,.161,.388],bronze,WOOD);
  gable(m,[0,4.192,.173],.953,.462,red);
  for(const i of [0,1])bar(m,[-.799,3.092+i*.769,.113],[.812,3.092+i*.769,.113],.092,gold,METAL,9);
  for(const i of [0,1,2]){
   const x=(i-1)*.321;
   const page=t=>[x,3.926-1.026*t,.181+.129*sin(PI*t)+.059*cos(1.31*t+i)];
   m.join(row(8,t=>shift(page(t),-.138)),row(8,t=>shift(page(t),.138)),'edc687',CLOTH,false);
   for(let j=0;j<8;j++){
    const p=shift(page(j*.104+.127),-.095,0,.013);
    bar(m,p,shift(p,r(.099,.197)),.009,j?ink:red,GLAZE,4);
   }
  }
  for(const d of sides)joint('Finishing gear '+d,[d*.808,3.255,.345],b=>cog(b,[0,0,0],.392,12),
   (o,t,still,state)=>{o.rotation.z=still||state.braked?0:t*.826*d});
 },{anchor:paper});
 // The incoming codices are still intact on the snowy bank. Strips
 // of their leaves are caught around the axle at the far end.
 piece('Sacks for the physician',[-6.679,0,6.833],-.17,m=>{
  pier(m,[0,.716,0],1.907,1.401,snow);
  for(const [x,z,c] of [[-.488,.282,red],[.161,.271,blue],[.642,-.302,red],[-.373,-.308,red]]){
   const p=[x,.72,z];
   m.lathe(p,[[0,.211],[.074,.301],[.384,.267],[.489,.117],[.52,.059],[.651,.11]],
    (j,i)=>j===3?red:i%2?'c3a475':'e4c487',CLOTH,10);
   m.box(shift(p,0,.251,.293),[.128,.128,.012],c,CLOTH);
   diamond(m,shift(p,0,.25,.302),.041,.059,gold);
  }
  m.box([-.467,.23,.652],[.728,.073,.118],gold,METAL);
  bar(m,[-.719,.663,.406],[.397,1.619,-.374],.022,bronze);
  for(let j=0;j<3;j++)m.box([.664,.759+.073*j,.28],[.329,.072,.44],j%2?red:snow,CLOTH,.165*j);
 });
}
export {cog};
