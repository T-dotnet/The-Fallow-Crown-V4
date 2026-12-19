import {PI,sin,shift,lerp,zero,METAL,WOOD,GLAZE,CLOTH,LEAF,gold,brass,gilt,ivory,ink} from '../shrine/forge.mjs';
import {lantern,cord,strut,stamp,pennon,oak,pillar} from '../shrine/road-craft.mjs';
import {both,marine,ridge,russet,cupola,jade,aperture} from '../shrine/winter-trim.mjs';
import {icon,crossKey,arcade} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,archway,gate,shrine,silk,lamp} from './land-craft.mjs';

function garland(m,r,a,b,sag){
 cord(m,a,b,.015,sag,gold);
 const q=t=>shift(lerp(a,b,t),0,-sag*sin(PI*t));
 const n=15;
 for(let i=0;i<n;i++){
  const left=q((i+.08)/n),right=q((i+.92)/n),mid=q((i+.5)/n);
  const tip=shift(mid,.068,-r(.159,.318),.081);
  m.tri(left,right,tip,r.pick(['bd2410','c39029','f7d683','a32218','225354']),CLOTH);
  m.tri(lerp(left,tip,.39),lerp(right,tip,.39),shift(lerp(mid,tip,.631),0,0,.006),gilt,METAL);
 }
}
function booth(ctx,p,yaw,colour){
 const {r,k}=ctx;
 const obj=ctx.landmark('Goldsmith’s table',p,2.39,1.38,2.83,m=>{
  pier(m,r,k,zero,2.513,1.48,1.051);
  m.box([0,1.334,.022],[1.96,.555,.751],'7e361e',WOOD);
  m.box([0,1.624,.06],[2.042,.066,.836],k.lacquer,CLOTH);
  for(let j=-4;j<=4;j++){
   const x=j*.198;
   m.ring([x,1.665,r(.141,.322)],.021,.079,gilt,METAL,12);
   m.box([x,1.369,.417],[.078,.406,.021],j%2?gold:'c53414',METAL);
  }
  for(const s of both){
   strut(m,[s*.918,.995,-.459],[s*.918,2.831,-.459],.041,brass);
   strut(m,[s*.918,1.565,.481],[s*.918,2.421,.481],.036,gold);
   lantern(m,[s*.782,1.657,.182],.702);
  }
  silk(m,r,[0,2.805,-.482],2.243,1.116,.479,colour,'f6c06d');
 });
 obj.rotation.y=yaw;
}
export function feast(ctx){
 const {r,k,board,base:m,landmark}=ctx;
 const plaza=[0,0,-6.114];
 landmark('Feast of Rain · the public portrait',plaza,5.91,2.11,4.23,t=>{
  pier(t,r,k,zero,5.878,2.212,1.239);
  for(const s of both){
   pennon(t,r,[s*2.609,1.237,.81],1.964,.122*s,'a42916');
   pillar(t,r,[s*1.375,1.235,.208],1.608,.123,k.stone);
   arcade(t,r,[s*1.909,1.242,.952],1.25,.438,5);
   lantern(t,[s*1.382,2.857,.215],.967);
   garland(t,r,[s*2.586,3.149,.794],[s*.86,3.747,.436],.362);
  }
  t.box([0,2.54,-.012],[2.019,2.615,.257],'1b383d',GLAZE);
  for(const s of both)t.box([s*.982,2.54,.117],[.099,2.72,.077],gold,METAL);
  icon(t,[0,1.353,.177],1.649);
  for(let i=0;i<13;i++){
   const x=(i-6)*.167;
   const q=[x,3.894-.157*Math.abs(x),.113];
   t.rod(q,shift(q,x*.071,i%2?.196:.322),.068,.005,gilt,METAL,5);
  }
 });
 for(const s of both){
  const tile=board.goals[s<0?0:1];
  gate(ctx,tile,[s*6.916,0,-2.156],{yaw:-s*.79});
  const anchor=shift(board.point(tile),s*.292,0,-.267);
  m.box(shift(anchor,0,.128),[.182,.256,.126],k.lacquer,GLAZE);
  m.box(shift(anchor,0,.253),[.199,.032,.151],gold,METAL);
  const key=ctx.make('Square key · '+tile,shift(anchor,0,.263),b=>{
   strut(b,zero,[0,.134,0],.026,gilt);
   b.ring([0,.198,0],.059,.097,gilt,METAL,14,'xy');
   b.box([.056,.052,0],[.083,.059,.044],gold,METAL);
  });
  ctx.mechanism(tile,a=>key.rotation.z=s*(.23-1.56*a));
  booth(ctx,[s*4.322,0,-4.933],-.286*s,s<0?'c53517':'275655');
  lamp(ctx,[s*5.942,0,2.138],.883,.935);
  lamp(ctx,[s*2.427,0,4.43],.623,.77);
  // Small gilded dolphins at the rim of the basin pour into the rain pool.
  const p=[s*1.396,.487,-1.885];
  m.lathe(p,[[-.42,.13],[.034,.128],[.276,.089],[.364,.178]],j=>j===1?ivory:gold,METAL,8);
  m.oval(shift(p,0,.398),[.135,.14,.129],gold,METAL,9,4);
  m.tube(Array.from({length:16},(_,i)=>shift(p,-s*.282*i/15,.411-.839*(i/15)**2,.093+i*.037)),
   .021,'bfe4df',GLAZE,5);
 }
}
function book(m,p,w){
 stamp(m,p,0,w,t=>{
  for(const s of both){
   const pos=(x,z,y=0)=>[s*x,.023+.086*sin(PI*x)-.109*z+y,z];
   t.quad(pos(0,-.315),pos(.5,-.315),pos(.5,.315),pos(0,.315),'812719',CLOTH);
   for(let i=0;i<10;i++){
    const a=i*.046,b=a+.046;
    t.quad(pos(a,-.288,.018),pos(b,-.288,.018),pos(b,.288,.018),pos(a,.288,.018),ivory,CLOTH);
   }
   for(let j=-3;j<=3;j++)strut(t,pos(.072,j*.062,.021),pos(j===3?.319:.391,j*.062,.021),.009,j===-3?'972113':ink,GLAZE,3);
  }
 });
}
export function witness(ctx){
 const {r,k,board,base:m,landmark,make,updates}=ctx;
 const hall=landmark('The eighteen houses',[0,0,-6.101],8.112,2.114,4.757,t=>{
  pier(t,r,k,zero,8.191,2.148,2.069);
  for(let i=-2;i<=2;i++){
   const q=[1.441*i,2.069,.416];
   archway(t,r,k,q,.474,1.381,.48);
   const col=i%2===0?'294163':'7e221d';
   t.box(shift(q,0,.646,-.261),[1.446,1.305,.104],col,GLAZE);
   if(!i)icon(t,shift(q,0,.076,-.19),.814);
   else{
    t.ring(shift(q,0,.706,-.183),.265,.291,gold,METAL,16,'xy');
    crossKey(t,shift(q,0,.706,-.176),.318);
   }
  }
  t.box([0,3.623,.132],[7.796,.119,1.683],r.pick(k.stone));
  ridge(t,r,[0,3.691,.11],8.042,1.923,.501,marine,false);
  for(const s of both){
   pillar(t,r,[s*3.675,2.063,.683],1.684,.122,k.stone);
   pennon(t,r,[s*3.753,2.43,.739],1.955,-s*.08);
  }
 });
 for(let j=0;j<3;j++){
  const lights=make('Names '+(6*j+1)+'–'+(6*j+6),zero,t=>{
   for(let i=0;i<6;i++)lantern(t,[(j*6+i-8.5)*.36,2.069,.882],.586,true,k.lacquer);
  },hall);
  updates.push((time,s)=>lights.visible=(s.readings??0)>j);
 }
 const p=shift(board.point(board.goal),0,0,-.356);
 m.lathe(p,[[0,.173],[.069,.171],[.157,.098],[.404,.074],[.475,.205]],(j,i)=>j===2?i%2?gold:brass:k.lacquer,METAL,8);
 m.box(shift(p,0,.473),[.617,.037,.376],brass,METAL);
 book(m,shift(p,0,.493),.582);
 for(const s of both){
  const q=[s*5.64,0,-3.937];
  landmark('Chancery of petitions',q,1.916,1.807,3.852,t=>{
   pier(t,r,k,zero,1.946,1.93,1.17);
   shrine(t,r,k,[0,1.158,0],.886,russet,false);
  });
  lamp(ctx,[s*5.816,0,.738],.949);
  lamp(ctx,[s*2.365,0,4.211],.844);
 }
}

function pigeon(m,p,yaw,scale){
 stamp(m,p,yaw,scale,t=>{
  t.oval([0,0,0],[.094,.113,.187],'d7d8cd',CLOTH,7,4);
  t.oval([0,.119,.091],[.063,.068,.067],ivory,CLOTH,8,4);
  t.rod([0,.131,.141],[0,.111,.216],.026,0,gold,METAL,5);
  for(const s of both){
   t.oval([s*.044,.137,.128],[.012,.012,.012],ink,GLAZE,5,3);
   t.tri([s*.101,.031,.119],[s*.054,-.044,.031],[s*.072,-.069,-.162],'a1a8be',LEAF);
  }
 });
}
export function courier(ctx){
 const {r,k,landmark,updates,mechanism,make,board}=ctx;
 for(const s of both){
  const tile=board.goals[s<0?0:1],level=board.cell(tile).y;
  const q=s<0?[-4.32,0,-3.973]:[4.466,0,-4.944];
  const tower=landmark('Dovecote · '+tile,q,2.253,1.766,level+2.971,m=>{
   pier(m,r,k,zero,2.273,1.806,level);
   m.box([0,level+.82,0],[1.673,1.644,1.323],ivory);
   for(const n of both){
    strut(m,[n*.801,level,.651],[n*.801,level+1.661,.651],.086,brass,WOOD);
    m.box([0,level+.831+n*.389,.72],[1.692,.061,.31],oak[0],WOOD);
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
    const p=[i*.433,level+.461+j*.759,.681];
    aperture(m,r,p,.279,.389,ink,k.stone);
    if(r()<.69)pigeon(m,shift(p,0,.111,.174),r(-.83,.83),.78);
   }
   ridge(m,r,[0,level+1.676,0],2.224,1.733,.579,russet,false);
   cupola(m,r,[0,level+2.208,0],.331,jade);
  });
  const bird=make('Courier pigeon',[0,level+.3,.961],m=>pigeon(m,zero,.44,1.163),tower);
  updates.push(time=>bird.rotation.y=sin(time*1.852)*.163);
  mechanism(tile,(k,t)=>bird.position.y=level+.272+k*(.872+sin(t*1.9)*.084));
  const p=board.point(tile);
  const packet=make('Sealed packet',shift(p,.257,.027,-.228),m=>{
   m.box(zero,[.317,.051,.218],ivory,CLOTH);
   m.box([0,.029,0],[.033,.007,.219],'88291a',CLOTH);
   m.ring([0,.034,0],0,.045,'c93419',GLAZE,8);
  });
  mechanism(tile,k=>packet.visible=s<0?k<.51:k>.51);
 }
 const roofs=[[-1.206,0,-5.26,2.629],[1.389,0,-6.138,3.511],[-6.884,0,-.294,1.607],[6.565,0,.26,1.862],
  [3.977,0,4.695,.583],[-2.903,0,4.349,.61]];
 for(const [x,y,z,h] of roofs)landmark('Eaves',[x,y,z],2.148,1.721,h+.72,m=>{
  pier(m,r,k,zero,1.912,1.464,h);
  ridge(m,r,[0,h,0],2.326,1.918,.593,r.pick([jade,russet,marine]),false);
  if(h>1.9)for(const s of both)aperture(m,r,[s*.417,h-1.129,.712],.363,.751);
 });
}
