import {PI,TAU,sin,cos,shift,arc,lerp,tint,zero,METAL,WOOD,STONE,CLOTH,GLAZE,GLOW,LEAF,gilt,gold,brass,ivory} from '../../shrine/forge.mjs';
import {strut,local,star,arch,ray,oak,slab,lantern,cord,crag} from '../../shrine/road-craft.mjs';
import {both} from '../../shrine/winter-trim.mjs';
import {cypress} from '../../shrine/winter-wilds.mjs';
import {piece,scarlet,azure} from './waterside.mjs';
import {chalk,shade,navy,bark,warm,row} from './goldsmith.mjs';

// A molten-red rowan in Chalk Hollow, a copper-yellow one at the ferry.
// The leaves hang in sprays all the way around the three lifted boughs.
function rowan(m,r,p,k,evening){
 const colors=evening?['b62a14','c14a1e','ffad29','f06d10','8a1512']:['ae1314','db2f12','9b120e','df4417','ed701a'];
 const P=(x,y,z=0)=>shift(p,x*k,y*k,z*k);
 m.tube([p,P(.083,.32),P(-.072,.79),P(.019,1.129),P(.073,1.52)],[.105,.109,.083,.061,.034].map(v=>k*v),bark,WOOD,6);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,ex=.56*sin(a),ez=.41*cos(a),ey=r(1.379,1.759);
  const mid=P(ex*.694,ey,ez*.772),tip=P(ex,ey-.196,ez);
  m.tube([P(-.062,.843),P(.016,1.199),mid,tip],[.047,.042,.024,.011].map(v=>v*k),oak[2],WOOD,5);
  for(let j=0;j<3;j++){
   const h=r(.481,.982)*k,col=r.pick(colors);
   const from=shift(mid,r(-.087,.093)*k,.039*k,r(-.078,.077)*k);
   const to=shift(tip,r(-.212,.194)*k,-h,r(-.173,.236)*k);
   const at=t=>shift(lerp(from,to,t),ex*.291*k*sin(PI*t),.091*k*sin(TAU*t),ez*.41*k*sin(PI*t));
   m.tube(row(6,at),k*.013,oak[0],WOOD,3);
   for(let q=0;q<12;q++){
    const u=q/12,left=q%2===0?-1:1;
    const A=at(u),end=shift(A,.083*left*k,-.186*k,.051*k);
    const B=lerp(A,end,.47),rib=shift(B,0,0,.033*k);
    for(const s of both){
     const edge=shift(B,.048*k*s,.03*k*s*left);
     m.quad(A,edge,end,rib,s>0?tint(col,1.184):r.pick(colors),LEAF);
    }
   }
  }
 }
}

// The towered ward lies at a different scale behind the harbour. The
// luminous windows sit on separate masonry drums, above a fortified wall.
function littleDome(m,p,k,hue){
 const profile=[[0,.706],[.142,.907],[.463,1.011],[.746,.922],[1.058,.44],[1.391,.044]];
 m.lathe(p,profile.map(([h,w])=>[h*k,w*k]),(j,i)=>i%3?hue:gilt,hue===gold?METAL:GLAZE,10,0,.382);
 const tip=shift(p,0,k*1.394);
 strut(m,tip,shift(tip,0,k*.73),.016,gilt,METAL,4);
 strut(m,shift(tip,-.219*k,.48*k),shift(tip,.219*k,.48*k),.014,gilt,METAL,4);
}
function bastion(m,r,p,k,h,blue){
 const P=local(p);
 m.lathe(p,[[0,k],[.076,k*1.071],[h-.063,k*.881],[h,k*1.024]],j=>j===1?r.pick(chalk):gold,STONE,8,PI/8);
 for(let i=-1;i<=1;i++)m.box(P(i*.446*k,.697*h,k*(i?.736:.86)),[.165*k,.297*h,.046],warm,GLOW);
 m.box(P(0,.587*h,k*.89),[k*.246,.498*h,.039],navy,GLAZE);
 littleDome(m,P(0,h),k*(blue?.89:1.04),blue?azure:gold);
}

function citadel(m,r){
 for(let i=0;i<18;i++){
  const x=i*.718+.737;
  const h=.418+1.287*Math.exp(-.044*(x-5.523)**2)+r(-.146,.092);
  const z=-9.439+.019*(x-5)**2;
  crag(m,r,[x,h,z],1.583,2.763,h+.221,r.pick(['15324a','19243a','2c3546','182e41']));
  if(i%2===0)cypress(m,r,[x-.41,h-.296,z+.643],r(.678,1.089));
  if(i>2&&i<13){
   const elevation=h+r(.034,.256);
   const tall=i===6||i===7;
   bastion(m,r,[x,elevation,z-.169],tall?.353:r(.128,.249),tall?1.342:r(.526,1.058),i%4===0);
   if(i%2===0)bastion(m,r,[x-.369,elevation-.301,z+.185],.172,.811,true);
  }
  const b=h*.772;
  m.box([x,b,z+.806],[.751,.549,.454],r.pick(chalk));
  m.box([x,b+.264,z+.807],[.741,.074,.491],blueRoof,GLAZE);
  for(let j=0;j<5;j++){
   const p=[x+(j-2)*.132,b+.301,z+1.027];
   m.box(p,[.072,.124,.092],ivory);
   m.box(shift(p,0,-.249,.021),[.031,.066,.013],j%3?warm:navy,j%3?GLOW:GLAZE);
  }
  if(i%3===0)bastion(m,r,[x,b-.31,z+1.003],.201,.803,i%2);
 }
 // Low arches step down into the moonlit channel.
 for(let j=0;j<11;j++){
  const x=-6.637+j*.981,z=-6.391-j*.143;
  const y=.37+.199*sin(j*PI/10);
  arch(m,r,[x,y,z],.41,.532,0,PI,.481,shade,STONE,9);
  for(const s of both)m.box([x+s*.46,y*.5,z-.232],[.134,y+.03,.49],r.pick(shade));
  m.box([x,y+.532,z-.234],[1.021,.067,.541],bark,WOOD);
  m.box([x,y+.597,z+.044],[1.023,.031,.061],gold,METAL);
  for(const s of both){
   const a=[x+.344*s,y+.584,z];
   strut(m,a,shift(a,0,.156),.019,brass);
   m.oval(shift(a,0,.196),[.033,.061,.037],warm,GLOW,5,3);
  }
 }
 for(const s of both){
  let last;
  for(let i=0;i<6;i++){
   const x=s*(2.536+i*1.22),y=.62+r(.04,.211),z=-5.981+i*.211;
   const q=[x,y,z];
   if(last)cord(m,last,q,.014,.261,gold,METAL);
   m.rod([x,-.197,z],q,.062,.047,bark,WOOD,6);
   lantern(m,q,.316,true);
   last=q;
  }
 }
}
const blueRoof='173555';
function mills(m,r){
 for(let j=0;j<6;j++){
  const x=-3.982-j*1.392,z=-6.412+.411*j;
  const y=1.003+r(-.054,.191),h=r(1.106,1.77);
  m.box([x,y-.091,z],[1.763,.173,2.38],r.pick(oak),WOOD);
  for(let k=0;k<4;k++){
   const a=[x+.409*k-.623,-.153,z+1.094],b=shift(a,0,y+.282);
   m.rod(a,b,.061,.061,bark,WOOD,6);
   strut(m,shift(a,0,.438),shift(b,.348,-.149),.039,oak[1],WOOD,5);
  }
  const q=[x,y,z];
  m.lathe(q,[[0,.698],[h,.698]],(a,b)=>b%2?'7a4726':'562c1d',WOOD,12);
  for(const y of [.161,h-.18])m.lathe(shift(q,0,y),[[0,.716],[.052,.716]],gold,METAL,12,0,0,null,false);
  for(let i=-2;i<=2;i++){
   const a=.43*i;
   m.box(arc(q,a,.69,h*.57),[.167,.321,.046],i%3?warm:navy,i%3?GLOW:GLAZE,a);
  }
  m.lathe(shift(q,0,h),[[0,.815],[.106,.812],[.698,.151],[.761,.072]],
   (a,b)=>a===0||b%5===0?gold:blueRoof,GLAZE,16);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   strut(m,arc(q,a,.816,h+.101),arc(q,a,.121,h+.733),.017,gold);
  }
 }
}
function harbour(art,r,ticks,model){
 const ward=piece(art.solids,art.paint,'The ward and the eleven arches',m=>citadel(m,r));
 const docks=piece(art.solids,art.paint,'Mill docks on piles',m=>{
  mills(m,r);
  for(const s of both){
   const x=s*9.163;
   crag(m,r,[x,1.076,-.251],1.814,4.771,1.337,shade[0]);
   rowan(m,r,[x,1.007,-.837],1.996,true);
   for(let i=0;i<3;i++)cypress(m,r,[s*(5.448+i*.295),.873,-1.839-.451*i],r(2.506,3.911));
  }
  rowan(m,r,[5.414,.854,-1.419],1.512,true);
 });
 if(model){ward.scale.set(.79,1,.88);docks.scale.x=.96}
 // Penning a ferry on the far reach: two individual red sails, each
 // moving at its own rate and carrying the light of a single stern lamp.
 for(const s of both){
  const boat=piece(art.actors,art.paint,'Harbour tender',m=>{
   m.lathe(zero,[[-.081,.409,.084],[.104,.521,.179],[.143,.533,.189]],j=>j?gold:oak[0],WOOD,10);
   strut(m,zero,[0,.796,0],.014,brass);
   m.panel([[0,.693,0],[-.354,.262,0],[.036,.244,0]],scarlet,CLOTH,.016);
   star(m,[-.094,.352,.032],.074,gilt,4);
   lantern(m,[.394,.135,0],.304,true);
  });
  ticks.push(t=>{
   boat.position.set(s*(1.463+1.267*sin(.091*t+s)),.029*sin(t*1.371+s),-4.378+s*.291);
   boat.rotation.z=.064*sin(t*1.583+s);
  });
 }
}

function scarp(m,r,x,y,z,w,h){
 const ridge=(d,height,dx)=>Array.from({length:6},(_,i)=>[x+w*(i/5-.5)+dx+r(-.057,.057),height+r(-.041,.062),z+d+r(-.087,.083)]);
 const top=ridge(-.339,y,.184),rim=ridge(0,y-.071,0);
 const edge=ridge(.151,y-.291,-.117),foot=ridge(.021,y-h,-.27);
 for(let j=0;j<5;j++){
  m.quad(top[j],top[j+1],rim[j+1],rim[j],r.pick(chalk),STONE);
  const colour=r.pick(chalk);
  m.quad(rim[j],rim[j+1],edge[j+1],edge[j],tint(colour,1.139),STONE);
  m.tri(edge[j],edge[j+1],foot[j+1],colour,STONE);
  m.tri(foot[j+1],foot[j],edge[j],tint(colour,r(.731,1.12)),STONE);
  if(j%2)m.tri(edge[j],lerp(edge[j],foot[j],.78),shift(lerp(edge[j],foot[j],.564),.067,.107,.041),shade[0],STONE);
 }
 m.box([x-.043,y-h*.521,z-.699],[w,h*.951,1.156],r.pick(shade));
}

function gallery(m,r,p,n){
 for(let i=0;i<n;i++){
  const P=local(shift(p,i*.842)),hub=P(0,.429);
  m.box(P(0,.311,-.118),[.759,.661,.103],'603522',WOOD);
  m.rod(shift(hub,0,0,-.102),shift(hub,0,0,-.077),.355,.339,bark,WOOD,10);
  arch(m,r,P(0,.419,.018),.322,.434,0,PI,.262,chalk,STONE,8);
  for(const s of both)m.box(P(s*.389,.213),[.109,.441,.229],ivory);
  lantern(m,P(.17,.089),.367,true);
  m.box(P(0,.851),[.872,.062,.229],brass,METAL);
  if(i%2)for(let j=0;j<3;j++)m.box(P(-.161+.122*j,.066,.044),[.117,.106,.133],r.pick(chalk));
 }
}
function quarryWalls(art,r,model){
 const cliff=piece(art.solids,art.paint,'The cut face and the old chalk galleries',m=>{
  for(let i=0;i<12;i++){
   const x=-10.729+i*1.972;
   const peak=3.817+.133*x+.481*sin(x*.954)+.456*sin(3.14*i);
   for(let j=0;j<4;j++){
    const z=-8.28+j*1.567+.227*cos(i);
    const y=peak-j*.798+r(-.164,.164);
    if(y<.461)continue;
    scarp(m,r,x,y,z,2.339,Math.max(1.473,y));
    if(r()<.59)cypress(m,r,[x-.432,y-.144,z-.159],r(.428,.971));
    if((i+j)%3===0)for(let n=0;n<3;n++){
     const a=[x+.471*n-.476,y,z-.084];
     crag(m,r,a,.466,.38,.136,'648046',true);
    }
   }
  }
  gallery(m,r,[-2.943,2.791,-5.128],4);
  gallery(m,r,[3.488,3.847,-5.82],8);
  gallery(m,r,[.712,1.119,-3.527],3);
  for(const [x,y,z,k] of [[-9.723,1.023,-.497,1.972],[9.219,.921,-.137,2.169],
   [-2.897,2.188,-4.655,1.381],[5.619,2.161,-2.131,1.459],[8.429,4.792,-6.244,.881]]){
   rowan(m,r,[x,y,z],k,false);
  }
  for(const [x,z] of [[-9.273,-.13],[-5.148,-2.563],[-2.292,-1.877],[2.114,-1.691],[5.529,-2.089],[8.872,-.018]]){
   cypress(m,r,[x,.867,z],r(2.256,3.47));
  }
  // An elevated pipe brings water down the gallery steps.
  const path=[[.691,2.482,-4.31],[1.124,2.482,-4.31],[1.25,2.675,-4.31],[1.25,3.878,-4.31],[1.526,4.097,-4.31],[3.399,4.097,-4.31],[3.581,4.215,-4.31],[3.581,4.864,-4.31],[3.789,5.041,-4.31],[8.691,5.041,-4.31]];
  m.tube(path,.081,'ba5324',METAL,10);
  for(const i of [1,2,3,4,5,6,7,8]){
   const k=i===1||i===3||i===5||i===7?-1:1;
   m.rod(path[i],lerp(path[i],path[i+k],.112),.113,.113,brass,METAL,9);
  }
 });
 if(model)cliff.scale.set(.89,1,.95);
}
function crane(art,r,ticks){
 const P=local([-5.031,2.604,-4.02]);
 piece(art.solids,art.paint,'Timber lifting frame',m=>{
  scarp(m,r,-5.022,2.592,-3.319,3.743,3.061);
  for(let i=0;i<16;i++)m.box(P(.197*i-1.566,.013),[.188,.087,1.712],r.pick(oak),WOOD);
  for(const s of both){
   const beam=(a,b,w=.065)=>strut(m,P(...a),P(...b),w,oak[2],WOOD,5);
   beam([-.899,0,.443*s],[.064,2.376,.443*s],.093);
   beam([.251,0,.443*s],[.064,2.376,.443*s],.111);
   beam([-.861,0,.443*s],[1.757,2.556,.07*s],.113);
   beam([-.184,1.662,.431*s],[1.757,2.556,.07*s]);
   strut(m,P(-.911,.071,.431*s),P(-1.376,.084,.783*s),.051,gold);
   cord(m,P(-1.171,.577,.362*s),P(.052,2.392,.437*s),.026,.156,brass);
   cord(m,P(.052,2.392,.437*s),P(1.762,2.551,.077*s),.022,.126,brass);
  }
  for(const p of [P(.057,2.365),P(1.751,2.559)])m.rod(shift(p,0,0,-.469),shift(p,0,0,.469),.137,.137,gold,METAL,8);
  for(let j=0;j<6;j++)strut(m,P(-1.526+.396*j,0,.836),P(-1.526+.396*j,.498,.836),.033,bark,WOOD);
  strut(m,P(-1.526,.462,.836),P(.553,.462,.836),.049,oak[2],WOOD);
 });
 const wheel=piece(art.actors,art.paint,'The masons’ treadwheel',m=>{
  for(const s of both){
   const p=[0,0,s*.164];
   m.ring(p,.576,.713,oak[3],WOOD,28,'xy');
   m.ring(shift(p,0,0,.013),.621,.655,gilt,METAL,28,'xy');
   for(let j=0;j<12;j++){
    const a=TAU*j/12;
    strut(m,p,ray(p,.651,a),.043,oak[2],WOOD,5);
    strut(m,ray(p,.672,a),ray(p,.672,a,-.32*s),.052,gold,METAL,5);
   }
   m.rod(p,shift(p,0,0,.146*s),.156,.129,brass,METAL,12);
  }
 },P(-.584,.967,.604));
 const cargo=piece(art.actors,art.paint,'Last dressed stone of the day',m=>{
  slab(m,r,zero,.646,.471,.417,ivory,.012,.033);
  for(const s of both){
   for(const v of both)strut(m,[.278*s,-.418,v*.269],[0,.512,0],.019,brass);
   strut(m,[.278*s,-.418,.269],[.278*s,-.418,-.269],.023,brass);
  }
  m.ring([0,.516,0],.039,.078,gold,METAL,9,'xy');
 });
 const cable=piece(art.actors,art.paint,'Winch rope',m=>strut(m,[0,0,0],[0,-1,0],.016,bark,WOOD),P(1.741,2.567,.19));
 ticks.push(t=>{
  const rise=.647+.386*sin(t*.534);
  wheel.rotation.z=-rise/.267;
  cable.scale.y=1.628-rise;
  cargo.position.set(...P(1.741,2.567-cable.scale.y-.589,.19));cargo.rotation.y=.18*cos(t*.939);
 });
}
export function skyline(art,r,night,ticks,add,model=false){
 if(night)harbour(art,r,ticks,model);
 else{
  quarryWalls(art,r,model);crane(art,r,ticks);
  add('Master of the wheel',[-4.438,2.664,-3.774],.633,-.624,'wave','cap',scarlet,ivory);
  add('Above the stair',null,.549,0,'walk','cap',navy,'d79135',{route:[1.688,3.353,-4.038,()=>2.511],phase:3.379});
 }
}
