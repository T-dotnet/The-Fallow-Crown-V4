import {PI,arc,shift,zero,sin,cos,lerp,tint,METAL,GLAZE,WOOD,LEAF,CLOTH,GLOW,ivory,gold,
 gilt,brass,ink} from '../shrine/forge.mjs';
import {strut,star,stamp,ray,lantern,pennon,oak,crag} from '../shrine/road-craft.mjs';
import {both,marine,ridge,cupola,rime,aperture,jade,russet} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,gate,shrine,silk,lamp} from './land-craft.mjs';
import {skiff} from './land-water.mjs';

function orangeTree(m,r,p,k=1){
 stamp(m,p,0,k,t=>{
  t.lathe(zero,[[0,.151],[.118,.18],[.319,.25],[.373,.256],[.386,.24]],j=>j===2?gold:'983e21',GLAZE,10);
  const spine=[[0,.356,0],[-.093,.639,0],[.013,.922,-.032],[-.048,1.141,-.011]];
  t.tube(spine,[.065,.052,.038,.018],r.pick(oak),WOOD,7);
  for(let j=0;j<8;j++){
   const a=j*2.4,q=arc(spine[2],a,r(.125,.344),r(-.052,.474));
   t.rod(spine[1],q,.028,.012,'614221',WOOD,4);
   for(let i=0;i<14;i++){
    const theta=a+i*2.4;
    const u=arc(q,theta,.081,r(-.062,.089)),w=.069;
    const mid=arc(u,theta,.098,.052),tip=arc(u,theta,.22,r(-.067,.121));
    const c=r.pick(['166548','344f28','256133','667b32','448156','225e48']);
    for(const s of both)t.quad(u,arc(mid,theta+s*PI/2,w,-.022),tip,mid,s<0?c:tint(c,1.183),LEAF);
   }
   const fruit=arc(q,a,.147,-.112);
   t.oval(fruit,[.086,.091,.086],r.pick(['f97417','f98212','da4c0a']),GLAZE,8,4);
   t.oval(shift(fruit,0,.073),[.029,.014,.029],brass,LEAF,5,2);
  }
 });
}
function glasshouse(ctx,p,yaw){
 const {r,k,landmark}=ctx;
 const iron='175854',pane=['326b7c','579ba1','36687d','7fbbc9','296e7a','397783'];
 const house=landmark('Royal orangery',p,3.953,1.98,3.838,m=>{
  pier(m,r,k,zero,3.932,2.09,1.018);
  m.box([0,1.762,-.822],[3.719,1.472,.144],iron,GLAZE);
  for(const s of both){
   m.box([0,2.398,s*.894],[3.864,.087,.128],iron,METAL);
   m.box([0,2.461,s*.894],[3.914,.062,.157],gilt,METAL);
  }
  // Barrel vault, six glass bays with lead cames. The central two
  // windows are open, revealing the winter citrus under the roof.
  const path=(i,j)=>[-1.823+.6076*i,2.446+.999*sin(PI*j/12),.932*cos(PI*j/12)];
  for(let i=0;i<=6;i++){
   const x=path(i,0)[0];
   const pts=Array.from({length:13},(_,j)=>path(i,j));
   m.tube(pts,.041,iron,METAL,6);
   strut(m,[x,1.018,.932],pts[0],.038,gold);
   strut(m,[x,1.018,-.932],pts[12],.039,iron,METAL);
   if(i===6)break;
   for(let j=0;j<12;j++){
    const a=path(i,j),b=path(i+1,j),c=path(i+1,j+1),d=path(i,j+1);
    m.quad(a,b,c,d,r.pick(pane),GLAZE);
    strut(m,a,b,.017,brass);
    if((i+j)%2)strut(m,b,d,.009,ivory,GLAZE,3);
    if(j===1||j===9){
     const f=r(.087,.537);
     m.quad(shift(a,0,.019),shift(b,0,.019),shift(lerp(b,c,f),0,.019),shift(lerp(a,d,.44),0,.019),r.pick(rime));
    }
   }
   if(i===2||i===3)continue;
   for(let j=0;j<3;j++){
    const a=[x,1.027+j*.452,.932],b=shift(a,.601),c=shift(b,0,.445),d=shift(a,0,.445);
    m.quad(a,b,c,d,r.pick(pane),GLAZE);
    strut(m,a,c,.011,gold);
    strut(m,b,d,.012,iron);
    strut(m,c,d,.013,brass);
   }
  }
  strut(m,[-1.966,3.47,0],[1.966,3.47,0],.057,gold);
  for(const s of both){
   const q=[s*1.802,3.47,0];
   m.rod(q,shift(q,0,.346),.071,0,gold,METAL);
   m.box([s*1.842,1.671,0],[.072,1.29,1.744],r.pick(pane),GLAZE);
   for(let j=0;j<12;j++)m.tri([s*1.824,2.446,0],path(s===1?6:0,j),path(s===1?6:0,j+1),r.pick(pane),GLAZE);
  }
  orangeTree(m,r,[0,1.027,.669],1.249);
  lantern(m,[.767,1.053,1.018],.731);
 });
 house.rotation.y=yaw;
}
export function glass(ctx){
 const {k,r,board,make,landmark,mechanism,base:m}=ctx;
 const gateId=board.goal;
 gate(ctx,gateId,[.477,0,-6.041],{w:1.61,h:1.489,ice:true});
 for(const s of both){
  glasshouse(ctx,[s*4.391,0,-5.482],-s*.251);
  landmark('Orchard',[s*7.312,0,.191],1.186,1.496,2.695,t=>{
   pier(t,r,k,zero,1.179,1.49,.794);
   orangeTree(t,r,[0,.794,0],1.289);
  });
  const id=board.goals[s<0?0:1],p=shift(board.point(id),s*.233,0,-.236);
  m.lathe(p,[[0,.193],[.076,.17],[.116,.088],[.325,.061],[.403,.117]],j=>j%2?gold:k.lacquer,METAL,8);
  const mirror=make('Burning mirror · '+id,shift(p,0,.572),t=>{
   t.rod([0,0,-.067],zero,.228,.267,brass,METAL,20);
   for(let j=0;j<16;j++){
    t.tri([0,0,.003],ray(zero,.233,j*PI/8,.003),ray(zero,.233,(j+1)*PI/8,.003),
     r.pick(['a2e4eb','78b3c7','d1f1ee','bfdee8']),GLAZE);
   }
   t.ring([0,0,.01],.232,.267,gilt,METAL,24,'xy');
   for(let j=0;j<8;j++)t.oval(ray(zero,.269,j*PI/4,.007),[.024,.024,.019],gold,METAL,6,3);
   star(t,[0,0,.016],.114,'fff5bc',8,'xy',GLOW);
   star(t,[0,0,-.076],.186,gold,8);
  });
  mechanism(id,a=>mirror.rotation.y=-s*(.316+a*1.706));
  for(let j=0;j<4;j++){
   const p=[s*(.82+.778*j),0,-6.925];
   const shard=make('Dam floe',p,t=>{
    for(let i=0;i<6;i++){
     const h=r(1.423,4.253);
     t.lathe([r(-.657,.665),0,r(-.263,.366)],[[0,.511],[h*.638,.354,.382,s*.116],[h,.026,.039,s*.36]],
      (n,i)=>r.pick(['4a91a3','6795ad','6eacbf','aecfd3','adaece']),GLAZE,5,.111);
    }
   });
   mechanism(gateId,a=>{shard.rotation.z=-s*a*(.397+.191*j);shard.position.y=-a*a*4.19});
  }
 }
 for(let j=0;j<26;j++){
  const x=r(-7.4,7.4),z=r(2.301,5.55);
  if(Math.abs(x)<4.237)continue;
  crag(m,r,[x,r(.213,.458),z],r(.422,1.134),r(.316,.763),.541,r.pick(rime));
 }
}

function ward(ctx,id,p,side){
 const {r,k,landmark,make,mechanism,board}=ctx;
 const plinth=board.cell(id).y,centre=!side,w=centre?4.372:2.297;
 const building=landmark('Infirmary · '+id,p,w,1.747,plinth+3.044,m=>{
  pier(m,r,k,zero,w,1.685,plinth);
  const pos=(x,y,z=0)=>[x,plinth+y,z];
  m.box(pos(0,.862),[w-.131,1.718,1.401],r.pick(k.stone));
  m.box(pos(0,.143,.697),[w-.112,.21,.056],k.lacquer,GLAZE);
  m.box(pos(0,1.736),[w+.024,.071,1.514],gold,METAL);
  if(centre){
   for(const s of both){
    aperture(m,r,pos(s*1.519,.267,.715),.445,1.084);
    m.box(pos(s*.943,.969,.714),[.475,1.158,.064],k.lacquer,GLAZE);
    crossKey(m,pos(s*.943,1.101,.751),.227);
    for(const n of both)strut(m,pos(s*.943+n*.231,.411,.756),pos(s*.943+n*.231,1.491,.756),.016,gold);
   }
   cupola(m,r,pos(0,2.113),.763,russet);
  }else{
   for(const s of both)aperture(m,r,pos(s*.786,.358,.711),.219,.734);
  }
  aperture(m,r,pos(0,.479,.714),.747,1.073,ink);
  m.box(pos(0,.446,.794),[1.113,.167,.325],r.pick(k.stone));
  m.box(pos(0,.542,.806),[1.176,.046,.349],gold,METAL);
  ridge(m,r,pos(0,1.789),w+.149,1.646,.481,russet,false);
  for(const s of both)strut(m,pos(s*.475,.503,.982),pos(s*.475,1.625,.982),.026,gilt);
  strut(m,pos(-.614,1.61,.983),pos(.614,1.61,.983),.028,brass);
 });
 building.rotation.y=-side*.963;
 // The quay flag is visible even if the bank is cropped by a portrait
 // viewport, or the camera cuts the building away to reveal a unit.
 const pole=shift(board.point(id),side?side*.319:.321,.015,-.311);
 strut(ctx.base,pole,shift(pole,0,.651),.019,brass,METAL,6);
 ctx.base.rod(shift(pole,0,.626),shift(pole,0,.732),.043,0,gilt,METAL,6);
 const flag=make('Boat signal · '+id,pole,m=>{
  const dir=side>0?-1:1;
  const q=(u,v)=>[dir*u,-v,.031*sin(u*19.72)+v*.29];
  for(let j=0;j<6;j++){
   const x=j*.046;
   m.quad(q(x,0),q(x+.046,0),q(x+.046,.161),q(x,.161),j===0?gold:'f3f1e6',CLOTH);
  }
 });
 const sheet=make('Rescue sheet · '+id,[0,plinth+1.612,.995],m=>{
  silk(m,r,zero,.874,.151,.916,'e1e5dd','fff3db');
  crossKey(m,[0,-.468,.252],.267,'ad241a','xy',CLOTH);
 },building);
 mechanism(id,(amount,time)=>{
  flag.position.y=pole[1]+.171+.439*amount;
  flag.scale.x=.139+.861*amount;
  flag.rotation.y=-.291+.154*sin(time*3.17+p[0]);
  sheet.visible=amount>.011;
  sheet.scale.y=.061+amount*.939;
  sheet.rotation.x=.053*sin(time*3.22+p[0]);
 });
}
export function hospice(ctx){
 const {board,r,k,base:m,mechanism,landmark}=ctx;
 ward(ctx,board.goals[0],[-8.218,0,-1.427],-1);
 ward(ctx,board.goals[1],[0,0,-5.956],0);
 ward(ctx,board.goals[2],[7.808,0,-3.064],1);
 for(const s of both){
  const x=s*4.208,z=s<0?-4.782:-5.773;
  landmark('Hospital chapel',[x,0,z],1.859,1.691,3.871,t=>{
   pier(t,r,k,zero,1.885,1.864,.782);
   shrine(t,r,k,[0,.781,0],.967,s<0?marine:jade,s<0);
   pennon(t,r,[s*.798,.774,.683],1.881,-s*.344);
  });
  lamp(ctx,[s*6.714,0,1.96],.712,.882);
  lamp(ctx,[s*1.84,0,4.786],.552,.636);
 }
 for(const [i,p] of [[0,[-6.848,0,2.978]],[1,[1.114,0,4.576]],[2,[7.927,0,1.467]]]){
  const boat=skiff(ctx,p,i===1?.282:1.013,.953,'dddfd4');
  mechanism(board.goals[i],a=>{
   boat.position.x=p[0]+a*(i===0?-1.433:i===1?0:1.369);
   boat.position.z=p[2]+a*1.582;
  });
 }
 // Waterborne debris on the hospital steps.
 for(const pos of [[-3,.184,5.115],[-5.48,.317,4.398],[1.265,.239,5.464],[-7.682,.204,1.625]]){
  const yaw=r(-1,1);
  stamp(m,pos,yaw,1,t=>{
   t.box(zero,[1.018,.163,.274],r.pick(oak),WOOD);
   for(const s of both)t.box([s*.324,0,0],[.054,.181,.291],brass,METAL);
   t.box([-.113,-.067,0],[.099,.119,.559],r.pick(oak),WOOD);
  });
 }
}
