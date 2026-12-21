// The dry dock is higher than the old landing. The two slewing cranes
// share a receiving platform, with a separate berth for each cargo.
import {PI,zero,shift,sin,cos,mix,smooth,rng,lerp,METAL,WOOD,GLAZE,CLOTH,BROCADE,
 gold,gilt,ivory,brass} from '../shrine/forge.mjs';
import {strut,oak,cord,lantern,star} from '../shrine/road-craft.mjs';
import {both,band,plaque} from '../shrine/winter-trim.mjs';
import {pier,wheel} from './land-craft.mjs';
import {cask} from './land-estuary.mjs';

// The storm took one of the customs cutters. Its red sail, brass eyes
// and shallow draught survive in the broken ribs east of the dry dock.
function wreck({landmark}){
 const r=rng(73992);
 landmark('The stranded cutter',[7.918,0,-.531],3.179,5.62,3.829,m=>{
  const rib=(i,j,s)=>{
   const u=i/7,w=j/4;
   return [.36*u+s*(.116+.756*Math.sqrt(w)*(1-u*u)),.094+.38*u*u+.889*w+s*.317*w,u*(1.976+.347*w)];
  };
  for(let i=-7;i<=7;i++)for(const s of both){
   const count=s===1||Math.abs(i)>4?4:Math.ceil(r(.476,2.84));
   m.tube(Array.from({length:count+1},(_,j)=>rib(i,j,s)),.052,r.pick(oak),WOOD,5);
   if(i===7)continue;
   for(let j=0;j<count;j++)
    m.quad(rib(i,j,s),rib(i+1,j,s),rib(i+1,j+1,s),rib(i,j+1,s),j===3?'9f291d':r.pick(oak),j===3?GLAZE:WOOD);
   if(count===4)strut(m,rib(i,4,s),rib(i+1,4,s),.041,gold);
   if(count<4)strut(m,rib(i,count-1,s),shift(rib(i,count,s),-.121,.085),.031,oak[2],WOOD);
  }
  for(const s of both){
   strut(m,rib(7,0,s),rib(7,4,s),.058,gold);
   m.oval(rib(6,3,s),[.109,.124,.137],gilt,METAL,7,4);
  }
  const mast=[.608,3.562,-.31],foot=[-.06,.093,-.41];
  m.rod(foot,mast,.084,.048,oak[2],WOOD,7);
  for(const s of both)cord(m,mast,rib(s*6,4,1),.017,.183);
  const spar=shift(mast,0,-.277);
  const a=shift(spar,-1.548,-.419),b=shift(spar,.611,.127);
  strut(m,a,b,.054,gold,METAL,6);
  const sail=(i,j)=>shift(lerp(a,b,i/12),j*.162,-j*(1.513-.623*i/12),.313*sin(PI*j)+j*.311+.053*sin(i*2*j));
  for(let i=0;i<12;i++){
   const n=[6,7,7,6,5,3,3,2,4,6,7,7][i];
   for(let j=0;j<n;j++)m.quad(sail(i,j/7),sail(i+1,j/7),sail(i+1,(j+1)/7),sail(i,(j+1)/7),
    j===1||i===1||i===10?gold:i%2?'98261a':'711f1c',CLOTH);
   if(i!==11)m.tri(sail(i,n/7),sail(i+1,n/7),sail(i+.471,(n+r(.38,1.67))/7),'912319',CLOTH);
  }
  cord(m,a,rib(6,3,-1),.012,.362);
 });
}

function stocks({landmark,k}){
 const r=rng(32871);
 landmark('Pitch shed',[-7.627,0,-1.374],2.982,4.873,3.348,m=>{
  pier(m,r,k,zero,2.594,4.144,.428);
  for(let i=0;i<13;i++)m.box([0,.492,i*.298-1.8],[2.719,.139,.283],r.pick(oak),WOOD);
  for(const s of both){
   for(const z of [-1.716,.577]){
    const x=s*1.184;
    strut(m,[x,.55,z],[x,2.446,z],.082,oak[0],WOOD,6);
    strut(m,[x,.967,z],[x-s*.624,2.297,z],.049,oak[2],WOOD,5);
   }
   for(let j=0;j<12;j++){
    const x=(j-5.5)*.231;
    m.quad([x-.114,2.39,-.583+s*1.43],[x+.114,2.39,-.583+s*1.43],
     [x+.114,2.964,-.583],[x-.114,2.964,-.583],j%3===0?'224f56':k.lacquer,GLAZE);
   }
   strut(m,[-1.408,2.39,-.583+s*1.43],[1.408,2.39,-.583+s*1.43],.052,gold);
  }
  strut(m,[-1.417,2.967,-.583],[1.417,2.967,-.583],.055,gilt);
  for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
   const p=[(j-i*.5)*.316,1.51-i*.269,-1.631];
   const q=shift(p,0,0,1.791+r(-.121,.153));
   m.rod(p,q,.15,.144,r.pick(oak),WOOD,8);
   m.rod(q,shift(q,0,0,.018),.116,.111,'c69356',WOOD,7);
  }
  for(let i=-1;i<2;i++)cask(m,r,[i*.624,.561,r(.772,1.421)],r(.224,.293),i===0);
  lantern(m,[-.911,1.819,.539],.892,true,k.lacquer);
  // An anchor waiting for a new stock. The chain alternates edge-on
  // and face-on links between two tarred piles on the low breakwater.
  const ring=[.336,2.137,.911];
  strut(m,shift(ring,0,.265),ring,.019,brass);
  m.ring(ring,.085,.126,gilt,METAL,15,'xy');
  strut(m,ring,shift(ring,0,-.747),.049,brass);
  for(const s of both){
   const point=shift(ring,s*.35,-.481);
   m.tube([shift(ring,0,-.747),shift(ring,.239*s,-.66),point],.039,brass,METAL,5);
   m.tri(shift(point,s*.038,.112),shift(point,-.124*s,-.046),shift(point,.052*s,-.089),gilt,METAL);
  }
  for(const x of [-1.19,1.19]){
   m.rod([x,-.174,2.058],[x,1.072,2.058],.107,.088,oak[0],WOOD,8);
   m.rod([x,.974,2.058],[x,1.012,2.058],.104,.105,gold,METAL,8);
  }
  for(let i=0;i<21;i++){
   const p=[(i-10)*.111,.938-.211*sin(PI*i/20),2.058];
   m.ring(p,.044,.068,i%2?gold:brass,METAL,8,i%2?'xy':'xz');
  }
 });
}

// The watch bell and pennant share a traveller on the mast. Each landing
// raises it one notch. The bell mouth clears the first load at rest.
function watchBell(m){
 m.box([0,0,-.177],[.127,.166,.492],oak[1],WOOD);
 m.box([0,0,-.327],[.277,.079,.117],gold,METAL);
 m.ring([0,-.117,0],.072,.109,gilt,METAL,13,'xy');
 m.lathe(zero,[[-.861,.357],[-.824,.402],[-.776,.394],[-.734,.334],
  [-.627,.281],[-.574,.272],[-.375,.239],[-.313,.262],[-.243,.193],[-.194,.079]],
  j=>[brass,gilt,gold,brass,gilt,'b36729',gold,brass,gilt][j],METAL,20,0,.31);
 m.lathe(zero,[[-.763,.343],[-.714,.326],[-.672,.306]],j=>j?gilt:'145653',GLAZE,20);
 m.rod([0,-.851,0],[0,-.941,0],.043,.037,brass,METAL,6);
 m.oval([0,-.947,0],[.087,.098,.087],gold,METAL,9,5);
 star(m,[0,-.477,.269],.125,gilt,8);
 for(const s of both){
  m.rod([s*.104,0,-.327],[s*.104,-.712,-.327],.024,.024,gold,METAL,5);
  m.box([s*.104,-.715,-.327],[.067,.592,.045],'174e51',BROCADE);
 }
}

function ship(ctx,deck){
 const {r,landmark,make,updates}=ctx;
 const hull=landmark('Half-built keel',[0,0,-6.114],7.418,3.276,deck+2.562,m=>{
  const rib=(i,j,s)=>{
   const u=i/7,h=j/5;
   return [u*(3.111+.364*h),deck+.075+.676*u*u+h*1.157,-.43+s*(.091+(1-u*u)*1.072*Math.sqrt(h))];
  };
  // Sawhorses, strakes and a continuous gilt gunwale. Leave the near
  // planks incomplete to expose the bent kneebrace of each ship rib.
  for(const x of [-2.88,-1.44,0,1.44,2.88]){
   for(const s of both)strut(m,[x,-.172,.106+s*1.084],[x,deck+.056,-.43],.127,oak[0],WOOD,6);
   strut(m,[x,deck-.027,-1.361],[x,deck-.027,1.411],.103,brass,WOOD,6);
  }
  for(let i=-7;i<=7;i++){
   strut(m,[i*.44,deck-.087,-.421],rib(i,0,1),.095,oak[2],WOOD);
   for(const s of both){
    m.tube(Array.from({length:6},(_,j)=>rib(i,j,s)),.062,r.pick(oak),WOOD,5);
    if(i===7)continue;
    const count=s<0?5:Math.abs(i)<3?1:Math.abs(i)<5?3:4;
    for(let j=0;j<count;j++)m.quad(rib(i,j,s),rib(i+1,j,s),rib(i+1,j+1,s),rib(i,j+1,s),r.pick(oak),WOOD);
    strut(m,rib(i,5,s),rib(i+1,5,s),.062,gold,METAL,6);
    if(s===1){
     strut(m,rib(i,4,s),rib(i+1,4,s),.037,'1c4760',GLAZE);
     m.oval(rib(i,5,s),[.096,.093,.079],gilt,METAL,7,3);
    }
   }
  }
  for(const s of both){
   const p=rib(s*7,5,1);
   m.tube([p,shift(p,.132*s,.221),shift(p,.079*s,.392),shift(p,-.139*s,.447),shift(p,-.19*s,.281)],
    [.108,.097,.074,.054,.011],gold,METAL,7);
   strut(m,[s*3.117,-.231,1.064],[s*3.117,deck+.469,1.064],.094,oak[3],WOOD);
   lantern(m,[s*3.117,deck+.469,1.064],.878);
  }
  for(let j=0;j<6;j++)m.box([0,deck-.077,.766+j*.148],[6.426,.153,.141],r.pick(oak),WOOD);
  m.box([0,deck-.071,1.596],[6.484,.161,.05],brass,METAL);
  for(let i=-2;i<=2;i++){
   const x=i*1.526;
   strut(m,[x,-.181,1.389],[x,deck,1.389],.102,oak[3],WOOD);
   for(const s of both)strut(m,[x,deck-.832,1.398],[x+s*.661,deck-.072,1.398],.063,oak[1],WOOD);
   plaque(m,[x,deck-.156,1.634],.143,'1d4857',8);
  }
  strut(m,[0,deck,.998],[0,deck+2.456,.998],.064,oak[3],WOOD,7);
  for(const s of both){
   strut(m,[s*.427,deck,.998],[0,deck+.721,.998],.042,oak[1],WOOD);
   cord(m,[0,deck+2.42,.998],[s*1.46,deck+.113,.67],.012,.039);
  }
  m.oval([0,deck+2.465,.998],[.084,.091,.084],gilt,METAL,7,4);
 });
 const flag=make('Shipwright’s pennant',[0,deck+1.197,1.368],m=>{
  watchBell(m);
  for(let i=0;i<10;i++){
   const p=(u,h)=>[u*1.238,-h*(.508-u*.183)+.052*sin(u*5),-.355+.092*sin(u*8)+u*.157];
   const a=i/10,b=(i+1)/10;
   m.quad(p(a,0),p(b,0),p(b,1),p(a,1),i===9?'d18a31':'a62615',BROCADE);
  }
  star(m,[.499,-.175,-.254],.119,gilt,7);
 },hull);
 updates.push((time,s,v,still,clip)=>{
  const secured=s.bells??s.done??[],event=clip?.event;
  let count=secured.length,swing=0;
  if(!still&&event?.order==='beacon'){
   const t=smooth(.704,.997,clip.progress);
   count+=t-Number(secured.includes(event.to));
   swing=.413*sin(3*PI*t)*sin(PI*t);
  }
  flag.position.y=deck+1.197+Math.min(2,count)*.603;
  flag.rotation.y=.043*sin(2.031*time);
  flag.rotation.z=swing;
 });
 return hull;
}

function cargo(ctx,index){
 const {board,make,r}=ctx,id=board.goals[index];
 // E2 has a stair on its rear edge. Keep the folio beside the west rail.
 const p=shift(board.point(id),index===1?-.254:-.218,.018,index===1?.043:-.211);
 const mesh=make(board.cell(id).name,p,m=>{
  if(index===0){
   m.lathe(zero,[[0,.213],[.051,.222],[.119,.166],[.281,.116],[.322,.063]],j=>j===1?brass:gold,METAL,16);
   band(m,[0,.055,0],.208,.019,gilt,16);
   star(m,[0,.177,.16],.089,gilt,6);
  }else{
   const paper=index===1;
   m.box([0,.109,0],[.414,.218,.321],paper?ivory:r.pick(oak),paper?CLOTH:WOOD);
   for(const s of both)m.box([s*.139,.112,0],[.046,.234,.342],paper?'8c2317':gold,METAL);
   m.box([0,.106,.179],[.086,.088,.031],brass,METAL);
   if(paper)plaque(m,[0,.145,.169],.06,'a11510',6);
   else m.box([0,.194,0],[.421,.023,.329],brass,METAL);
  }
  const height=index===0?.358:.269;
  m.ring([0,height,0],.038,.063,gilt,METAL,12,'xy');
 });
 return {id,mesh,p,eye:index===0?.391:.302};
}

// The boom rotates about Y and the trolley travels along local +Z.
// A single sample gives the cable length and the position of the load.
// No incremental rotations, physics timers or cached previous frame.
function crane(ctx,s,ship,deck,loads){
 const {r,k,landmark,make,updates,board}=ctx;
 const foot=board.cell(s<0?'C2':'K2').y+.148;
 const high=foot+2.85,park=-s*(PI/2+.119);
 const base=[s*3.416,0,-4.951],pivot=[s*2.85,high,.503],x=base[0]+pivot[0],z=base[2]+pivot[2];
 const tower=landmark('Keel crane',base,7.795,1.772,high+1.217,m=>{
  pier(m,r,k,[pivot[0],0,pivot[2]],1.489,1.416,foot);
  for(const u of both)for(const v of both){
   const a=shift(pivot,u*.516,foot-high,v*.469);
   strut(m,a,shift(pivot,u*.113,0,v*.113),.099,r.pick(oak),WOOD,7);
   strut(m,a,shift(pivot,-u*.299,-1.202,v*.286),.044,brass,METAL,4);
  }
  for(const y of [-2.611,-1.228,-.392])m.box(shift(pivot,0,y),[.97,.133,.979],oak[0],WOOD);
  m.rod(shift(pivot,0,-.257),pivot,.391,.375,gold,METAL,15);
 });
 const drum=make('Treadwheel · '+s,shift(pivot,0,-1.674,.54),m=>wheel(m,zero,.697,12),tower);
 const boom=make('Slewing jib · '+s,pivot,m=>{
  for(const n of both){
   const pt=(z,y)=>[n*.109,y,z];
   strut(m,pt(-1.024,0),pt(6.115,0),.078,oak[2],WOOD,6);
   strut(m,pt(-.96,.614),pt(6.104,.328),.064,gold,METAL,6);
   for(let i=0;i<14;i++){
    const z=i*.498-.94;
    const top=u=>.614-.286*(u+.96)/7.064;
    strut(m,pt(z,i%2?top(z):0),pt(z+.498,i%2?0:top(z+.498)),.039,oak[1],WOOD,5);
   }
   cord(m,pt(0,1.024),pt(5.994,.339),.015,.058,gilt);
  }
  strut(m,zero,[0,1.144,0],.082,brass);
  m.box([0,.042,-.824],[.614,.837,.634],k.lacquer,GLAZE);
  for(const y of [-.286,.32])m.box([0,y,-.824],[.671,.065,.662],gold,METAL);
  lantern(m,[0,.39,5.94],.741,true,k.lacquer);
 },tower);
 const trolley=make('Travelling pulley · '+s,zero,m=>{
  m.box(zero,[.471,.238,.369],brass,METAL);
  m.rod([-.292,0,0],[.292,0,0],.164,.164,gold,METAL,10);
 },boom);
 const cable=make('Hoist cable · '+s,zero,m=>{
  for(const n of both)strut(m,[n*.071,0,0],[n*.071,-1,0],.014,'d7b179',WOOD,5);
 },trolley);
 const hook=make('Hoist hook · '+s,zero,m=>{
  m.rod([0,0,0],[0,-.098,0],.101,.066,brass,METAL,9);
  m.tube([[0,-.085,0],[0,-.174,0],[.064,-.205,0],[.108,-.151,0]],.026,gilt,METAL,6);
 },trolley);
 for(const load of loads){
  const dock=load===loads[1]?5.217:4.101;
  load.berth=[x+dock*sin(park),deck+.011,z+dock*cos(park)];
  load.reach=Math.hypot(load.p[0]-x,load.p[2]-z);
  load.turn=Math.atan2(load.p[0]-x,load.p[2]-z);
  load.dock=dock;
 }
 updates.push((time,state,view,still,clip)=>{
  const event=clip?.event,secured=state.bells??state.done??[];
  let heading=park,radius=2.42,line=.856;
  for(const load of loads){
   const {p,mesh,id,reach,turn,eye,dock,berth}=load;
   const action=!still&&event?.to===id&&event.order==='beacon';
   const a=action?clip.progress:+secured.includes(id);
   mesh.position.fromArray(a<.5?p:berth);
   mesh.visible=a<.5||ship.visible;
   if(!action)continue;
   const approach=smooth(.01,.227,a),lower=smooth(.197,.348,a),lift=smooth(.361,.537,a);
   const swing=smooth(.542,.749,a),land=smooth(.755,.865,a),back=smooth(.886,.998,a);
   heading=mix(park,turn,approach*(1-swing));
   radius=mix(mix(mix(2.42,reach,approach),dock,swing),2.42,back);
   const safe=Math.min(high-.384,deck+2.012);
   const y=mix(mix(mix(high-.856-.19,p[1]+eye,lower),safe,lift),berth[1]+eye,land);
   line=mix(high-y-.19,.856,back);
   if(a>=.348&&a<.886){
    mesh.position.set(x+sin(heading)*radius,y-eye,z+cos(heading)*radius);
    mesh.visible=tower.visible||a<.473;
   }
  }
  boom.rotation.y=heading;
  trolley.position.z=radius;cable.scale.y=line;hook.position.y=-line;
  drum.rotation.z=s*((line-.856)*3.63+(radius-2.42)*.93);
 });
}

export function shipyard(ctx){
 if(!ctx.art.diorama){
  wreck(ctx);
  stocks(ctx);
 }
 const deck=ctx.board.cell('E1').y+.093;
 const hull=ship(ctx,deck),loads=ctx.board.goals.map((id,i)=>cargo(ctx,i));
 crane(ctx,-1,hull,deck,loads.slice(0,2));
 crane(ctx,1,hull,deck,loads.slice(2));
}
