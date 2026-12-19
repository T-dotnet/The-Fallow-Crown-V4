// The dry dock is higher than the old landing. The two slewing cranes
// share a receiving platform, with a separate berth for each cargo.
import {PI,zero,shift,sin,cos,mix,smooth,METAL,WOOD,GLAZE,CLOTH,BROCADE,
 gold,gilt,ivory,brass} from '../shrine/forge.mjs';
import {strut,oak,cord,lantern,star} from '../shrine/road-craft.mjs';
import {both,band,plaque} from '../shrine/winter-trim.mjs';
import {pier,wheel} from './land-craft.mjs';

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
  strut(m,[0,deck,-.267],[0,deck+2.456,-.267],.064,oak[3],WOOD,7);
 });
 const flag=make('Shipwright’s pennant',[0,deck+1.197,-.224],m=>{
  for(let i=0;i<10;i++){
   const p=(u,h)=>[u*1.238,-h*(.553-u*.183)+.052*sin(u*5),.092*sin(u*8)+u*.157];
   const a=i/10,b=(i+1)/10;
   m.quad(p(a,0),p(b,0),p(b,1),p(a,1),i===9?'d18a31':'a62615',BROCADE);
  }
  star(m,[.307,-.215,.171],.149,gilt,7);
 },hull);
 updates.push((time,s,v,still,clip)=>{
  const secured=s.bells??s.done??[],event=clip?.event;
  let count=secured.length;
  if(!still&&event?.order==='beacon')count+=smooth(.712,.967,clip.progress)-Number(secured.includes(event.to));
  flag.position.y=deck+1.197+Math.min(2,count)*.603;
  flag.rotation.y=.057*sin(2.031*time);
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
 const high=foot+3.105,park=-s*(PI/2+.119);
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
 const deck=ctx.board.cell('E1').y+.093;
 const hull=ship(ctx,deck),loads=ctx.board.goals.map((id,i)=>cargo(ctx,i));
 crane(ctx,-1,hull,deck,loads.slice(0,2));
 crane(ctx,1,hull,deck,loads.slice(2));
}
