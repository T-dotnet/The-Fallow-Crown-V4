import {PI,TAU,zero,arc,shift,cos,sin,tint,blend,METAL,WOOD,GLAZE,STONE,CLOTH,brass,
 gilt,gold,ink,ivory} from '../shrine/forge.mjs';
import {strut,oak,stamp,star,cord,lantern,pennon} from '../shrine/road-craft.mjs';
import {both,marine,ridge,aperture,russet,band} from '../shrine/winter-trim.mjs';
import {crossKey,icon} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,archway,lamp,silk,wheel,gate} from './land-craft.mjs';

export function skiff(ctx,p,yaw,scale,cloth='872619'){
 const {r,k,landmark,updates,art}=ctx;
 const boat=landmark('Ferry',p,2.26*scale,1.28*scale,1.021*scale,m=>{
  stamp(m,zero,0,scale,t=>{
   const pos=(i,s,h=0)=>{
    const x=i/6;
    return [x*(1.322-.336*h),.31-h+.251*x*x,s*(.45-.186*h)*(1.013-x*x)];
   };
   for(const s of both){
    for(let i=-6;i<6;i++){
     for(let j=0;j<3;j++){
      const y=j*.165;
      t.quad(pos(i,s,y),pos(i+1,s,y),pos(i+1,s,y+.163),pos(i,s,y+.163),j?r.pick(oak):k.lacquer,j?WOOD:GLAZE);
     }
     strut(t,pos(i,s),pos(i+1,s),.034,gold);
    }
    const tip=pos(6*s,s);
    t.rod(tip,shift(tip,s*.076,.214),.049,.038,brass,METAL);
    t.oval(shift(tip,s*.076,.217),[.065,.061,.065],gilt,METAL,7,3);
   }
   for(let j=-2;j<=2;j++)t.box([.412*j,.222,0],[.198,.062,.822-.103*Math.abs(j)],r.pick(oak),WOOD);
   t.quad([-.528,.259,-.265],[.112,.259,-.265],[.112,.27,.282],[-.528,.273,.283],cloth,CLOTH);
   for(let j=-2;j<=2;j++){
    const q=[j*.116-.223,.273,.285];
    t.quad(q,shift(q,.102),shift(q,.108,-.13,.082),shift(q,0,-.145,.084),j%2?gold:cloth,CLOTH);
   }
   lantern(t,[.811,.267,0],.869);
   strut(t,[.081,.57,-.724],[-.921,.142,.699],.027,'976443',WOOD);
   t.rod([-.921,.142,.699],[-1.151,.019,.987],.063,.097,'b16a35',WOOD,5);
  });
 });
 boat.rotation.y=yaw;
 updates.push((t,s,v,still)=>{
  boat.rotation.x=still?0:.042*sin(1.814*t+p[0]);
  boat.position.y=art.u.sea.value+(still?0:.039*sin(t*2+p[0]));
 });
 return boat;
}

export function dye(ctx){
 const {r,k,board,landmark,make,mechanism,base:m}=ctx;
 const pigments=['ac2418','322b93','d78517'];
 for(const [index,id] of board.goals.entries()){
  const p=shift(board.point(id),index===0?-.208:.202,0,-.24),colour=pigments[index];
  m.lathe(p,[[0,.181],[.1,.208],[.324,.217],[.378,.205]],(j,i)=>i%2?'71432e':r.pick(oak),WOOD,16,0,0,null,false);
  for(const y of [.069,.286,.366])band(m,shift(p,0,y),.219,.031,brass,12);
  m.ring(shift(p,0,.381),0,.202,colour,GLAZE,18);
  for(let j=0;j<5;j++){
   const p0=arc(p,j*1.433,.127,.382);
   m.ring(p0,.015,.024,tint(colour,1.646),GLAZE,8);
  }
  const lid=make('Vat cover · '+id,shift(p,0,.404,-.20),t=>{
   t.lathe([0,0,.198],[[0,.215],[.034,.214],[.048,.181]],j=>j?gold:'764529',WOOD,12);
   t.ring([0,.054,.198],.094,.18,colour,GLAZE,16);
   t.box([0,.077,.198],[.16,.056,.039],brass,METAL);
  });
  mechanism(id,open=>lid.rotation.x=-1.681*(1-open));
 }
 for(const [x,z,h,pigment,yaw] of [[-4.09,-4.924,1.245,0,.139],[.221,-5.641,.576,1,-.027],[4.549,-6.071,1.044,2,-.245],
   [-8.335,-2.842,.685,2,.938],[8.291,-1.169,.773,1,-1.035]]){
  const row=landmark('The long silk frames',[x,0,z],3.692,1.221,h+2.773,t=>{
   pier(t,r,k,zero,3.699,1.319,h);
   for(const s of both){
    strut(t,[s*1.673,h,0],[s*1.673,h+2.442,0],.061,'954121',WOOD,8);
    lantern(t,[s*1.673,h+2.39,0],.736);
   }
   strut(t,[-1.727,h+2.201,0],[1.727,h+2.201,0],.039,gold);
   t.box([0,h+1.104,-.371],[3.423,2.244,.497],r.pick(k.wall));
   ridge(t,r,[0,h+2.246,-.312],3.728,1.284,.535,pigment===0?russet:marine,false);
   for(let j=-1;j<=1;j++){
    const col=pigments[(pigment+j+3)%3];
    silk(t,r,[j*1.011,h+2.193,.036],.911,r(.22,.464),r(1.071,1.663),col,blend(col,ivory,.151));
    t.lathe([j*1.011,h,.268],[[0,.152],[.168,.219],[.304,.111],[.347,.137]],n=>n===2?gold:col,GLAZE,9);
   }
  });
  row.rotation.y=yaw;
 }
 for(const s of both)lamp(ctx,[s*5.916,0,2.891],.712);
 skiff(ctx,[-2.041,0,4.704],-.217,.869,'373474');
 skiff(ctx,[6.139,0,4.917],.496,1.059,'8a371e');
}
function valve(ctx,id,p,offset,scale=1){
 const {k,base:m,make,mechanism}=ctx;
 const q=shift(p,offset,.403*scale,-.265);
 m.box(shift(q,0,-.249*scale,-.095),[.226*scale,.553*scale,.18],k.lacquer,GLAZE);
 strut(m,shift(q,0,0,-.322),q,.086*scale,gold,METAL,9);
 const handle=make('Spillway wheel · '+id,q,t=>wheel(t,zero,.247*scale));
 mechanism(id,a=>handle.rotation.z=TAU*.819*a);
}
export function cistern(ctx){
 const {r,k,board,landmark,base:m,mechanism,make}=ctx;
 // The buried arcade turns in three directions. Narrow shafts light the
 // water between the arches and leave the roof cut away above the party.
 const row=(p,n,a)=>{
  const side=Math.abs(a)>.32;
  const vault=landmark('Cistern vaults',p,side?1.328:n*1.847,side?n*1.847:1.328,4.432,t=>{
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*1.849;
    pier(t,r,k,[x,0,0],1.868,1.311,.596);
    archway(t,r,k,[x,.596,0],.736,3.248,.932);
    t.box([x,4.069,0],[1.891,.268,1.105],r.pick(k.wall));
    t.box([x,4.21,0],[1.852,.107,1.26],k.lacquer,GLAZE);
    t.box([x,4.268,0],[1.864,.023,1.267],gold,METAL);
    for(let j=-2;j<=2;j++){
     t.box([x+j*.37,4.297,0],[.356,.046,1.19],r.pick(k.wall));
     t.box([x+j*.37,4.325,0],[.177,.016,.177],j%2?gold:k.lacquer,METAL,PI*.25);
    }
    if(i%2){
     t.box([x,2.098,-.471],[1.54,3.085,.026],ink,GLAZE);
     icon(t,[x,1.242,-.447],1.163);
    }else{
     strut(t,[x,3.925,0],[x,2.868,0],.017,brass);
     lantern(t,[x,2.281,0],1.146);
    }
   }
  });
  vault.rotation.y=a;
 };
 row([0,0,-6.091],7,0);
 for(const s of both){
  row([s*7.138,0,-.694],5,-s*PI/2);
  // The sluice runs around the outside of the walking stone. Its water
  // jets vanish when the corresponding brass wheel has been turned.
  const id=board.goals[s<0?0:1],p=board.point(id);
  valve(ctx,id,p,s*.186,1.077);
  const pipe=[s*6.257,.693,-.501];
  pier(m,r,k,[s*6.811,0,-.501],.664,.547,.71);
  m.lathe([s*6.811,.683,-.501],[[0,.227],[.176,.251],[.26,.212],[2.476,.19],[2.52,.247],[2.669,.229]],
   j=>j%2?gold:k.wall[2],STONE,8);
  lantern(m,[s*6.811,3.36,-.5],.756);
  const path=[[-1.169,2.668],[-.507,2.559],[-.261,2.334],[-.208,.451],[-.089,.217],[.229,.216]];
  m.tube(path.map(([x,y])=>shift(pipe,-s*x,y)),.133,brass,METAL,9);
  for(const y of [.537,.986,1.914])band(m,shift(pipe,s*.208,y),.163,.087,gold,9);
  const jet=make('Spillway · '+id,shift(pipe,-s*.229,.216),t=>{
   for(let i=0;i<8;i++){
    const a=i*TAU/8;
    const pts=Array.from({length:9},(_,j)=>[s*(.09*sin(a)-j*.027),.08*cos(a)-.018*j*j,.077*sin(a)]);
    t.tube(pts,.029,i%2?'8ac4bb':'5fa4ae',GLAZE,4);
   }
  });
  mechanism(id,a=>jet.scale.setScalar(1-a*.999));
  lamp(ctx,[s*5.235,0,3.724],1.134,.961);
 }
 const p=board.point(board.goal);
 valve(ctx,board.goal,p,0,1.136);
 const shutter=make('Outlet grate',[0,.071,-1.928],t=>{
  for(let x=-3;x<=3;x++)strut(t,[x*.112,0,0],[x*.112,1.091,0],.025,brass,METAL,5);
  for(const y of [.14,.957])t.box([0,y,0],[.822,.046,.082],gold,METAL);
 });
 mechanism(board.goal,a=>shutter.position.y=.071-a*1.25);
}
function crane(ctx,x,z,h){
 const {r,k,landmark}=ctx,s=x<0?1:-1;
 landmark('Keel crane',[x,0,z],2.32,1.254,h+3.094,t=>{
  pier(t,r,k,zero,1.39,1.092,h);
  const peak=[0,h+2.771,0],tip=[s*1.952,h+2.363,0];
  for(const n of both){
   strut(t,[n*.283,h,0],peak,.107,r.pick(oak),WOOD,7);
   strut(t,[n*.362,h,.052],[0,h+1.127,.021],.061,brass);
  }
  strut(t,[0,h+.714,0],tip,.113,r.pick(oak),WOOD,7);
  strut(t,[0,h+1.402,0],tip,.066,gold);
  for(const n of both)cord(t,shift(peak,0,0,n*.058),shift(tip,0,0,n*.055),.018,.058);
  wheel(t,[0,h+.842,.211],.462,10);
  wheel(t,shift(tip,0,0,.098),.181);
  const q=shift(tip,0,-1.418);
  strut(t,tip,q,.016,brass);
  t.tube([q,shift(q,0,-.197),shift(q,-.057,-.231),shift(q,-.104,-.176)],.028,gold,METAL,5);
  lantern(t,peak,.742);
 });
}
export function salvage(ctx){
 const {r,k,board,landmark,make,mechanism}=ctx;
 crane(ctx,-4.425,-3.775,1.151);
 crane(ctx,5.104,-4.756,.69);
 const hull=landmark('Half-built keel',[.292,0,-5.572],6.964,2.152,2.31,m=>{
  const rib=(i,j,s)=>{
   const u=i/7,h=j/5;
   return [u*(3.107+.35*h),.429+.738*u*u+h*1.093,s*(.091+(1-u*u)*1.061*Math.sqrt(h))];
  };
  strut(m,[-3.301,.476,0],[3.301,.476,0],.111,oak[0],WOOD,8);
  for(let i=-7;i<=7;i++){
   for(const s of both){
    const points=Array.from({length:6},(_,j)=>rib(i,j,s));
    m.tube(points,.062,r.pick(oak),WOOD,5);
    if(i===7)continue;
    for(let j=0;j<(s<0?5:r()<.51?1:3);j++){
     m.quad(rib(i,j,s),rib(i+1,j,s),rib(i+1,j+1,s),rib(i,j+1,s),r.pick(oak),WOOD);
    }
   }
   if(i%2===0)strut(m,[i*.436,0,0],rib(i,0,1),.091,brass,WOOD);
  }
 });
 hull.rotation.y=-.069;
 for(const [index,id] of board.goals.entries()){
  const p=shift(board.point(id),-.199,.018,-.247);
  const load=make(board.cell(id).name,p,m=>{
   if(index===0){
    m.lathe(zero,[[0,.217],[.061,.207],[.127,.151],[.277,.122],[.327,.076]],j=>j===1?brass:gold,METAL,13);
    m.ring([0,.344,0],.036,.063,gilt,METAL,12,'xy');
   }else{
    const paper=index===1;
    m.box([0,.109,0],[.432,.218,.34],paper?ivory:r.pick(oak),paper?CLOTH:WOOD);
    for(const s of both)m.box([s*.139,.112,0],[.046,.234,.352],paper?'8c2317':gold,METAL);
    m.box([0,.106,.182],[.086,.088,.031],brass,METAL);
   }
  });
  mechanism(id,a=>{
   load.position.y=p[1]+a*a*2.84;
   load.scale.setScalar(Math.max(.001,1-a**7));load.visible=a<1;
  });
 }
 skiff(ctx,[6.328,0,4.476],.436,1.208);
 skiff(ctx,[-6.243,0,3.743],-.661,.889);
}
function scale(m){
 const centre=[0,1.113,0];
 strut(m,zero,centre,.042,gold);
 strut(m,shift(centre,-.718,.046),shift(centre,.718,-.046),.037,gold);
 star(m,[0,1.147,.047],.249,gilt,8);
 for(const s of both){
  const q=shift(centre,s*.616,-.046*s);
  const dish=shift(q,0,-.478);
  for(let j=0;j<3;j++)strut(m,q,arc(dish,j*TAU/3,.199),.009,gilt,METAL,3);
  m.lathe(dish,[[-.082,.089],[-.012,.211],[.014,.224]],j=>j?gold:brass,METAL,10);
 }
}
export function toll(ctx){
 const {r,k,board,landmark}=ctx;
 landmark('Customs House',[3.712,0,-4.871],4.124,2.039,4.34,m=>{
  pier(m,r,k,zero,4.208,2.013,1.263);
  m.box([0,2.281,0],[3.921,2.021,1.431],k.stone[0]);
  m.box([0,2.586,.719],[3.912,.24,.026],k.lacquer,GLAZE);
  for(let j=-2;j<=2;j++)aperture(m,r,[j*.708,1.351,.74],.454,1.116);
  for(let j=-2;j<=2;j++)crossKey(m,[j*.708,2.611,.758],.103);
  ridge(m,r,[0,3.291,0],4.253,1.959,.796,russet,false);
  for(const s of both)pennon(m,r,[s*1.83,1.249,.83],1.986,-s*.151,k.lacquer);
 });
 gate(ctx,board.goal,[6.966,0,-1.313],{yaw:-1.125});
 valve(ctx,board.goal,board.point(board.goal),.216,.79);
 landmark('The boat scales',[-3.031,0,-3.611],2.447,1.261,2.307,m=>{
  pier(m,r,k,zero,2.401,1.29,.464);
  m.box([0,.771,0],[2.133,.643,.714],k.lacquer,GLAZE);
  m.box([0,1.111,0],[2.219,.091,.819],gold,METAL);
  stamp(m,[0,1.179,0],0,1,scale);
 });
 for(const s of both){
  lamp(ctx,[s*5.344,0,2.421],.922);
  lamp(ctx,[s*1.771,0,-2.949],1.36);
 }
 skiff(ctx,[.154,0,-4.151],1.191,.982);
 skiff(ctx,[.046,0,3.59],-1.224,1.041);
}
