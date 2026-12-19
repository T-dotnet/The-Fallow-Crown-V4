import {PI,sin,cos,smooth,shift,lerp,zero,STONE,METAL,WOOD,GLAZE,GLOW,CLOTH,LEAF,BROCADE,gold,brass,gilt,ivory,ink} from '../shrine/forge.mjs';
import {lantern,strut,stamp,oak,pillar,star} from '../shrine/road-craft.mjs';
import {both,marine,ridge,russet,cupola,jade,aperture,plaque} from '../shrine/winter-trim.mjs';
import {icon,crossKey,arcade} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,archway,gate,shrine,silk,lamp} from './land-craft.mjs';
import {pavilion,barge} from './land-festival.mjs';

function booth(ctx,p,yaw,colour,level){
 const {r,k}=ctx;
 const obj=ctx.landmark('Goldsmith’s table',p,2.67,2.09,level+1.96,t=>{
  pier(t,r,k,zero,2.513,1.48,level);
  stamp(t,[0,level-1.051,0],0,1,m=>{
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
   silk(m,r,[0,2.805,-.482],2.243,1.116,.479,colour,'ffe1ad');
   for(let i=-2;i<=2;i++){
    const x=.312*i,y=2.083-.101*cos(2.52*i);
    strut(m,[x,2.503,.178],[x,y,.292],.009,brass);
    plaque(m,[x,y,.292],i%2?.111:.129,i%2?'183e41':'9a2d16',8);
   }
  });
 });
 obj.rotation.y=yaw;
}
export function feast(ctx){
 const {k,board,base:m}=ctx;
 pavilion(ctx);
 barge(ctx);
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
  booth(ctx,[s*4.39,0,-5.129],-.219*s,s<0?'c53517':'951b1a',board.cell(s<0?'C2':'K2').y+.016);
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
// Each reading awakens a bank of six candles. The scroll is driven by
// the event's own progress, not elapsed wall time, so seeking a shot,
// undoing an action and drawing a reduced-motion still all agree.
function reading(state,clip,still){
 // Film reels only pass completed controls. Witness has one, the ledger.
 const e=clip?.event,count=state.readings??((state.bells??state.done)?.length?3:0);
 if(e?.order!=='witness')return count;
 const after=e.signal?.readings??count;
 if(still)return after;
 return Math.max(0,after-1)+smooth(.088,.842,clip.progress);
}
function readingDesk(ctx){
 const {board,base:m,make,updates}=ctx;
 const p=shift(board.point(board.goal),0,0,-.343);
 m.lathe(p,[[0,.173],[.069,.171],[.157,.098],[.404,.074],[.475,.205]],(j,i)=>j===2?i%2?gold:brass:ctx.k.lacquer,METAL,8);
 m.box(shift(p,0,.473),[.617,.037,.376],brass,METAL);
 book(m,shift(p,0,.493),.582);
 const page=make('A page of the rent ledger',shift(p,0,.527,.008),t=>{
  const at=(x,z,y=0)=>[x,.053*sin(PI*x/.526)-.109*z+y,z];
  for(let i=0;i<8;i++){
   const a=i*.033,b=a+.033;
   t.quad(at(a,-.157),at(a,.157),at(b,.157),at(b,-.157),ivory,CLOTH);
  }
  for(let j=0;j<6;j++){
   const z=(j-2.5)*.045;
   t.quad(at(.046,z,.015),at(.054,z+.011,.015),at(.211,z+.011,.015),at(.224,z,.015),j?'523d39':'a71e18',GLAZE);
  }
 });
 updates.push((time,s,v,still,clip)=>{
  const fraction=reading(s,clip,still)%1;
  page.visible=fraction>.01&&fraction<.99;
  page.rotation.z=PI*fraction;
 });
}

export function witness(ctx){
 const {r,k,board,landmark,make,updates}=ctx;
 const h=board.cell('G1').y+.021;
 const hall=landmark('The eighteen houses',[0,0,-6.176],8.39,2.291,h+2.799,m=>{
  pier(m,r,k,zero,8.226,2.286,h);
  // Deep loggias finish on each side of the protruding central shrine.
  // Project the red eaves over the fluted columns, leaving room for the
  // light banks beneath their carved capitals.
  for(const s of both){
   const centre=2.44*s;
   m.box([centre,h+.764,-.331],[3.183,1.528,.776],r.pick(k.stone));
   for(let i=0;i<3;i++){
    const x=s*(1.496+i*.96);
    aperture(m,r,[x,h+.036,.064],.641,1.324,i%2?'551f26':'19334e',k.stone);
    pillar(m,r,[s*(1.965+i*.96),h,.639],1.582,.108,k.stone);
    if(i!==1)crossKey(m,[x,h+.806,.126],.243);
   }
   for(const [y,rise,d,c,mat] of [[1.57,.124,1.526,k.stone[2],STONE],[1.644,.046,1.57,gold,METAL],
     [1.723,.116,1.597,ivory,STONE]])m.box([centre,h+y,.028],[3.174,rise,d],c,mat);
   for(let i=0;i<16;i++)m.box([centre+(i-7.5)*.19,h+1.715,.835],[.096,.083,.107],brass,METAL);
   ridge(m,r,[centre,h+1.778,.054],3.134,1.688,.413,russet,false);
   standard(m,s);
  }
  function standard(t,s){
   const x=s*2.457;
   strut(t,[x-.401,h+1.526,.744],[x+.401,h+1.526,.744],.028,gilt);
   const at=(i,j)=>[x+.101*(i-3),h+1.497-j*.117-(j===8?.18-.06*Math.abs(i-3):0),
    .758+.048*sin(i*1.24-j*.25)];
   for(let i=0;i<6;i++)for(let j=0;j<8;j++){
    const hem=i===0||i===5||j===7;
    t.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),hem?gilt:'96160e',hem?CLOTH:BROCADE);
   }
   crossKey(t,[x,h+1.021,.819],.233);
  }
  m.box([0,h+.919,-.197],[2.043,1.838,1.362],k.stone[3]);
  archway(m,r,k,[0,h,.681],.761,1.695,.391);
  for(const s of both)pillar(m,r,[s*1.061,h,.617],1.894,.113,k.stone);
  m.box([0,h+.673,.499],[1.513,1.349,.064],'193249',GLAZE);
  icon(m,[0,h+.122,.537],1.007);
  m.box([0,h+1.932,0],[2.384,.143,1.94],ivory);
  m.box([0,h+2.013,0],[2.427,.041,1.961],gold,METAL);
  // A triangular pediment with a hammered sun on cobalt enamel.
  for(const s of both){
   const apex=[0,h+2.604,1.001],end=[s*1.273,h+2.017,1.001];
   m.tri([0,h+2.017,1.001],end,apex,'143456',GLAZE);
   m.quad(end,apex,shift(apex,0,0,-2.056),shift(end,0,0,-2.056),'a32817');
   strut(m,end,apex,.052,gilt);
   for(let i=0;i<7;i++){
    const a=lerp(end,apex,i/7);
    strut(m,a,shift(a,0,0,-2.056),.023,'c55a32',GLAZE,4);
   }
  }
  plaque(m,[0,h+2.245,1.029],.229,'7f1d1e',12);
 });
 for(let j=0;j<3;j++){
  const lights=make('Names '+(6*j+1)+'–'+(6*j+6),[(j-1)*2.372,h,.979],m=>{
   for(let i=0;i<6;i++){
    const q=[(i-2.5)*.354,0,0];
    lantern(m,q,.782,true,k.lacquer);
    m.oval(shift(q,0,.183,.113),[.076,.103,.037],'ffe88f',GLOW,7,4);
   }
  },hall);
  updates.push((time,s,v,still,clip)=>{
   const raised=smooth(j,j+1,reading(s,clip,still));
   lights.visible=raised>.001;
   lights.scale.y=raised;
  });
 }
 readingDesk(ctx);
 for(const s of both){
  const q=[s*5.702,0,-4.117],level=board.cell(s<0?'C2':'K2').y-.156;
  landmark('Chancery of petitions',q,1.986,1.947,level+3.144,t=>{
   pier(t,r,k,zero,1.946,1.93,level);
   shrine(t,r,k,[0,level,0],.886,russet,false);
   for(let i=0;i<2;i++)strut(t,[s*(i-.5)*.57,.043,.951],[s*(i-.5)*.57,level,.951],.036,brass);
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
// The bird is free of the two loft transforms. Its flight follows the
// carrier across the bank, even during a handoff or a reversed move.
function flight(ctx,west,east){
 const {make,updates,board}=ctx;
 const bird=make('Courier pigeon',west.p,m=>{
  pigeon(m,zero,0,1.29);
  for(const s of both)for(let i=0;i<3;i++)
   m.tri([0,.021,-.141],[s*i*.049,-.04,-.361],[s*(i+1)*.047,-.031,-.34],i%2?ivory:'a5b5c1',CLOTH);
  m.ring([0,.124,.097],.068,.089,'176463',GLAZE,12);
 });
 const wings=both.map(s=>make('Pinions',[s*.053,.046,0],m=>{
  const root=[0,.011,.101],tip=[s*.556,.063,-.107],wrist=[s*.223,.16,.108];
  m.tri(root,wrist,tip,ivory,CLOTH);
  for(let i=0;i<10;i++){
   const a=lerp(root,tip,i/10),b=lerp(root,tip,(i+1)/10);
   const end=shift(a,s*(.081+i*.004),-.087,-.26+.011*i);
   const ridge=shift(lerp(a,end,.627),s*.031,.021);
   m.tri(a,ridge,end,ivory,CLOTH);
   m.tri(b,ridge,end,'9cadbf',CLOTH);
   m.tri(a,b,ridge,i%3?'e5e1cd':'bbbac2',CLOTH);
  }
 },bird));
 const x=id=>board.cell(id)?.x??0;
 const westX=x(west.tile),width=x(east.tile)-westX;
 updates.push((t,state,view,still,clip)=>{
  const e=clip?.event,bells=state.bells??state.done??[];
  const amount=tile=>e?.order==='beacon'&&e.to===tile?
   (still?1:smooth(.09,.896,clip.progress)):+bells.includes(tile);
  const flying=amount(west.tile),arrived=amount(east.tile);
  const carrier=state.units?.find(u=>u.id===state.carrier);
  let at=x(carrier?.at);
  if(!still&&e&&(e.order==='relay'||e.kind==='move'&&e.actor===state.carrier))
   at=x(e.from)+(x(e.to)-x(e.from))*smooth(.06,.92,clip.progress);
  if(e?.order==='beacon')at=x(e.to);
  const u=(.249+.494*smooth(0,width,at-westX)+.049*sin(t*1.12))*flying;
  const phase=u+(1-u)*arrived;
  const fly=sin(PI*phase),flap=sin(t*14.1);
  bird.visible=phase<.01?west.tower.visible:phase>.99?east.tower.visible:
   cos(view.yaw)>.02&&(west.tower.visible||east.tower.visible);
  bird.position.set(...lerp(west.p,east.p,phase));
  bird.position.y+=fly*(1.217+.136*sin(t*3.89));
  bird.position.z+=fly*(.584+.223*cos(t*1.12));
  bird.rotation.set(.114*fly*flap,1.474*fly+.212*sin(t*1.672),.142*fly*cos(t*1.18));
  wings.forEach((w,i)=>{
   w.rotation.z=both[i]*(-.486+fly*(.687+.806*flap));
   w.scale.x=.168+.928*fly;
  });
 });
}

function eaves(ctx,p,h,tiles){
 const {landmark,r,k}=ctx;
 landmark('Eaves',p,2.465,2.096,h+1.111,m=>{
  pier(m,r,k,zero,1.912,1.597,h);
  ridge(m,r,[0,h,0],2.326,1.918,.573,tiles,false);
  if(h>1.27){
   for(const s of both)aperture(m,r,[s*.427,h-1.229,.738],.414,.818);
   arcade(m,r,[0,h-1.367,.953],1.934,.378,7);
   m.box([0,h-1.376,.896],[2.04,.113,.408],ivory);
   m.box([0,h-.173,.786],[1.983,.109,.197],k.lacquer,GLAZE);
   for(let i=0;i<9;i++)m.box([(i-4)*.207,h-.26,.818],[.092,.134,.125],gold,METAL);
  }
  if(h>2.42){
   const a=[.674,h+.264,-.517];
   m.box(a,[.321,1.236,.31],k.stone[2]);
   m.box(shift(a,0,.601),[.415,.083,.403],gold,METAL);
   pigeon(m,shift(a,0,.765),-.377,.817);
  }
 });
}

export function courier(ctx){
 const {r,k,landmark,mechanism,make,board}=ctx,lofts=[];
 for(const s of both){
  const tile=board.goals[s<0?0:1];
  const level=board.cell(s<0?'B2':'K1').y+.018;
  const q=s<0?[-4.287,0,-4.122]:[4.454,0,-5.126];
  const tower=landmark('Dovecote · '+tile,q,2.422,2.116,level+2.885,m=>{
   pier(m,r,k,zero,2.273,1.806,level);
   m.box([0,level+.79,0],[1.673,1.582,1.323],ivory);
   for(const n of both){
    strut(m,[n*.801,level,.651],[n*.801,level+1.61,.651],.077,brass,WOOD);
    m.box([0,level+.619+n*.348,.756],[1.819,.062,.402],k.lacquer,GLAZE);
    m.box([0,level+.624+n*.348,.947],[1.839,.036,.038],gilt,METAL);
    stamp(m,[n*.837,level+.152,0],n*PI/2,1,b=>{
     aperture(b,r,zero,.617,1.126,'ffda65',k.stone);
    });
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
    const p=[i*.487,level+.291+j*.692,.667];
    aperture(m,r,p,.326,.463,ink,k.stone);
    if((i!==0||j)&&r()<.81)pigeon(m,shift(p,0,.123,.191),r(-.83,.83),.824);
   }
   for(let i=-3;i<=3;i++)m.box([i*.243,level+1.508,.683],[.121,.091,.103],brass,METAL);
   ridge(m,r,[0,level+1.598,0],2.224,1.733,.511,s<0?russet:jade,false);
   cupola(m,r,[0,level+2.056,0],.401,s<0?jade:russet);
   for(let i=0;i<4;i++)strut(m,[(i-1.5)*.5,.083,.826],[(i-1.5)*.5,level-.161,.826],.036,oak[0],WOOD,5);
  });
  lofts.push({tile,tower,p:shift(q,0,level+.458,.933)});
  const flag=make('Dispatch flag · '+tile,[s*.819,level+1.784,.03],b=>{
   strut(b,zero,[0,.784,0],.021,gold);
   b.quad([0,.751,0],[s*.511,.817,.048],[s*.468,.438,.128],[0,.416,0],'ac1f11',BROCADE);
   star(b,[s*.244,.624,.101],.127,gilt,6);
  },tower);
  mechanism(tile,a=>flag.scale.y=.148+.852*a);
  const packet=make('Sealed packet',shift(board.point(tile),.257,.027,-.228),m=>{
   m.box(zero,[.317,.051,.218],ivory,CLOTH);
   m.box([0,.029,0],[.033,.007,.219],'88291a',CLOTH);
   m.ring([0,.034,0],0,.045,'c93419',GLAZE,8);
  });
  mechanism(tile,a=>packet.visible=s<0?a<.51:a>.51);
 }
 flight(ctx,...lofts);
 const west=board.cell('B2').y,east=board.cell('K1').y;
 eaves(ctx,[-1.297,0,-5.241],west+.086,jade);
 eaves(ctx,[1.227,0,-5.722],east+.417,russet);
 eaves(ctx,[-6.884,0,-.294],1.607,marine);
 eaves(ctx,[7.083,0,.26],1.862,jade);
 eaves(ctx,[3.977,0,4.695],.629,russet);
 eaves(ctx,[-4.277,0,5.916],.401,marine);
}
