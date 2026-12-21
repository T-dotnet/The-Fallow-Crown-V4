// Two weighed pans. Dask brings the rolls for the hospital, but no book
// for the quarry. Each of his broken shields tips one balance on the bridge.
import {PI,zero,sin,cos,shift,arc,lerp,clamp,smooth,STONE,GLAZE,METAL,
 WOOD,CLOTH,FOAM,gold,gilt,brass} from '../shrine/forge.mjs';
import {both,ochre,jewel,ear,wheel} from '../shrine/foreshore-granary-relief.mjs';
import {strut,lantern,cord,oak} from '../shrine/road-craft.mjs';
import {arcade,dome,medallion,cascade} from './finale-craft.mjs';

const wine='871d28',lapis='1c2c51',ivory='edd2a8';
const ashlar=['706171','938481','796a6a','b09b8d','91847a'];
function bridge(ctx){
 const {base:m,r,k}=ctx;
 for(const s of both){
  // Three open vaults through the width of the granary road. Their soffits
  // are bricked as well as their facades, for the view down through the hole.
  for(let i=-1;i<=1;i++){
   const z=i*2;
   arcade(m,r,[s*2.482,.073,z],2.012,1.165,.859,s*PI/2,ashlar,gilt,wine);
   for(const x of [.81,1.379])m.box([x*s,.963,z],[.131,.109,2.05],r.pick(oak),WOOD);
  }
  for(let j=-3;j<=3;j+=2){
   m.box([s*.759,.711,j],[1.529,.511,.302],k.wall[1]);
   const p=[s*2.413,0,j];
   m.lathe(p,[[-.13,.341],[.35,.287],[.418,.316],[.454,.232],[1.136,.228],[1.222,.279],[1.331,.296]],
    i=>[k.wall[0],k.wall[1],brass,r.pick(ashlar),gold,k.stone[0]][i],STONE,8,PI/8);
  }
  if(s<0)for(let i=-3;i<=2;i++){
   const z=i+.5;
   for(let j=-1;j<2;j++)if(i!==-1||j!==0){
    m.box([j,.916,z],[.957,.161,.97],r.pick(k.wall));
    for(const f of both)strut(m,[j+f*.445,.847,z-.482],[j-f*.445,.849,z+.48],.061,brass,WOOD);
   }
  }
  for(const z of [-2.5,2.5]){
   const x=2.71*s;
   m.box([x,.56,z],[.584,1.32,.981],k.wall[2]);
   m.box([x,1.124,z],[.732,.172,1.021],r.pick(ashlar));
   m.box([x,1.242,z],[.677,.072,.966],lapis,GLAZE);
   m.box([x,1.269,z],[.457,.066,.458],r.pick(ashlar),STONE,PI*.25);
   m.lathe([x,1.291,z],[[0,.129],[.038,.166],[.099,.107],[.149,.129]],gold,METAL,6);
  }
 }
 // The two passing bays have separate cantilevered braces.
 for(const [s,z,len] of [[-1,1.5,2],[-1,.5,1],[1,-.5,1],[1,.5,1]]){
  for(const d of both){
   const p=[s*2.16,.16,z+d*.322],q=[s*(len+2.384),1.334,z+d*.322];
   strut(m,p,q,.116,k.wall[0],STONE,7);
   strut(m,shift(p,.04*s,.063),shift(q,.04*s,.063),.036,gold);
   m.box([s*(len*.5+2.462),1.279,z+d*.322],[len+.09,.153,.112],r.pick(ashlar));
  }
 }
 // Dusk lamps and a wet bronze braid along the open edge.
 for(const s of both){
  for(const row of [3,5,6,7,8,9,10,12]){
   const side=ctx.board.cells.filter(t=>t.row===row-1),tile=s<0?side[0]:side.at(-1);
   const p=shift(tile.p,s*.408,.007),high=row===3||row===6||row===10;
   const h=high?.451:.177;
   for(const d of both){
    const a=shift(p,0,0,d*.419);
    strut(m,a,shift(a,0,h),.056,brass);
    m.rod(shift(a,0,h-.046),shift(a,0,h+.071),.081,.02,gilt,METAL,5);
   }
   cord(m,shift(p,0,h,-.45),shift(p,0,h,.45),.023,.106,ivory,WOOD);
   if(high){
    m.box(shift(p,0,.166),[.234,.361,.214],r.pick(ashlar));
    lantern(m,shift(p,0,.349),.95,true,wine);
   }
  }
 }
}

function eddies(ctx){
 const {r,board,make,updates}=ctx;
 const wake=make('Eddies at the cutwaters',zero,m=>{
  for(const s of both)for(const z of [-3,-1,1,3]){
   const p=[s*2.439,0,z];
   for(let j=0;j<5;j++){
    const a=PI*.5*s-.933+r(-.252,.213),w=.293+j*.088;
    const point=(t,h)=>arc(p,a+t*2.114,w+h+.041*sin(17*t+z),.017*sin(11*t));
    for(let i=0;i<8;i++){
     const u=i/8,v=(i+1)/8;
     if(r()>.81)continue;
     m.quad(point(u,.008),point(v,.014),point(v,r(.028,.07)),point(u,.046),
      r.pick(['77b4ba','5b909c','bcdbdb','d5e5e2']),FOAM);
    }
   }
  }
 });
 updates.push((t,s)=>{
  wake.position.y=(board.seaLevels[s.tide]??.032)+.042+.022*sin(t*1.693);
  wake.scale.x=1+.017*sin(2*t);
 });
}

function tower(m,r){
 m.box([0,2.051,-.323],[1.782,4.594,1.172],lapis);
 for(let i=0;i<10;i++){
  const y=.21+.426*i;
  for(const s of both)m.box([s*.757,y,.18],[.409,.421,.43],r.pick(ashlar));
  if(i%3===0)m.box([0,y+.189,.076],[1.943,.063,.686],brass,METAL);
 }
 for(const s of both){
  strut(m,[s*.438,.562,.319],[s*.438,4.32,.319],.069,gold,METAL,7);
  m.rod([s*.438,3.878,.32],[s*.438,4.164,.32],.075,.149,gilt,METAL,7);
 }
 m.box([0,4.352,-.118],[2.021,.154,1.509],r.pick(ashlar));
 m.box([0,4.468,-.112],[2.039,.061,1.601],gold,METAL);
 dome(m,r,[0,4.472,-.146],.816,1.083,'b2631f');
 medallion(m,[0,3.547,.446],.511,wine);
 const q=(x,y,z=.451)=>[x,y,z];
 for(const s of both){
  const a=q(0,1.23),b=q(s*.483,1.472),c=q(s*.483,3.091),d=q(0,3.083);
  m.quad(a,b,c,d,wine,CLOTH);
  strut(m,a,b,.026,gold);strut(m,b,c,.019,gold);
  ear(m,q(.034*s,1.512,.472),q(.306*s,2.87,.481),.75,4,gilt);
 }
}
function pan(m,k){
 const at=(x,y)=>[x,y,0];
 m.lathe(zero,[[-1.292,.088],[-1.154,.336],[-1.061,.4],[-1.012,.432],[-.964,.429]],
  j=>[brass,gold,wine,gilt][j],METAL,12);
 for(const s of both){
  strut(m,at(0,-.027),at(.376*s,-1.033),.016,gold);
  m.rod(at(.366*s,-1.068),at(.366*s,-.91),.034,.011,gilt,METAL,5);
 }
 if(k>0){
  // The full pan contains seed corn. The other holds a tied paper roll.
  m.lathe(zero,[[-.958,.372],[-.832,.262],[-.748,.073]],(j,i)=>ochre[(j+i)%ochre.length],GLAZE,11);
  for(let j=0;j<7;j++)m.rod(arc(zero,j*.882,.11,-.82),arc(zero,j*.882,.161,-.738),.03,.013,gilt,METAL,5);
 }else{
  const a=at(-.213,-.912),b=at(.213,-.831);
  m.rod(a,b,.101,.101,ivory,CLOTH,10);
  m.rod(lerp(a,b,.422),lerp(a,b,.544),.114,.114,wine,CLOTH,9);
 }
}
function balance(ctx,s){
 const {r,landmark,make,updates}=ctx,id=s<0?'left':'right';
 const pier=landmark('Keeper’s balance · '+id,[4.322*s,0,-7.91],m=>tower(m,r));
 const beam=make('Steelyard · '+id,[0,4.356,.721],m=>{
  for(const d of both){
   const a=[0,.021,0],b=[d*1.402,0,0],c=[d*1.241,.263,0];
   m.tri(a,b,c,lapis,GLAZE);
   strut(m,a,b,.064,gilt,METAL,7);
   strut(m,a,c,.034,gold);
   m.tube([c,shift(c,d*.147,.046),shift(b,d*.044,.135),b],.034,gold,METAL,5);
   jewel(m,shift(c,0,.027,.043),.114,.172,gilt);
  }
  wheel(m,[0,0,.14],.224,.62,brass,METAL,16);
  m.ring([0,0,.145],.124,.207,gilt,METAL,16,'xy');
  jewel(m,[0,0,.15],.121,.139,'f35227');
 },pier);
 for(const d of both){
  const basket=make('Weighing pan',[1.372*d,0,.045],m=>pan(m,s*d),beam);
  updates.push((t,state)=>{
   const guard=state.units?.find(a=>a.id===id);
   const strength=guard?clamp(guard.hp/(guard.max||1)):1;
   const angle=s*(.112+.366*(1-strength))+.024*sin(2*t+s);
   beam.rotation.z=angle;
   basket.rotation.z=-angle+.031*sin(1.54*t+d);
  });
 }
 // The storehouse empties into the strait behind the bridge.
 cascade(ctx,pier,[[[0,1.25,.359],1.19,.69,.871,'267d93',s*.94]]);
}

function winnow(ctx){
 // Wind curls the kernels through three offset gusts, clear of the road.
 const {r,make,updates}=ctx;
 const span=ctx.art.diorama?6.24:10;
 for(let j=0;j<3;j++){
  const flurry=make('Threshing wind · '+j,zero,m=>{
   for(let i=0;i<68;i++){
    const p=[r(-2.44,2.44),r(-.45,.816),r(-1.31,1.43)],a=r(-.8,.131);
    const end=shift(p,r(.056,.146),a*.12,.018),q=lerp(p,end,.529);
    const c=r.pick(ochre);
    m.tri(p,shift(q,.003,.018),end,c,METAL);
    m.tri(p,shift(q,0,-.021,.017),end,i%3?gilt:c,METAL);
   }
  });
  updates.push((t,state,v,still)=>{
   const phase=(t*.157+j/3)%1;
   flurry.visible=!still;
   flurry.position.set(span-2*span*phase,1.677+2.118*phase+.31*sin(t*2+j),-4.54+7.204*phase);
   flurry.rotation.x=.34*sin(t*1.38+j);flurry.rotation.z=.19*cos(t*2.76+j);
   flurry.scale.setScalar(smooth(0,.157,phase)*smooth(1,.843,phase));
  });
 }
}
export function landscape(ctx){
 const {base:m,r,landmark}=ctx;
 bridge(ctx);
 eddies(ctx);
 for(const s of both){
  balance(ctx,s);
  // Lean-to storerooms under a steep tiled roof. A broken pulley crane
  // and a gallery on the far bank carry the eye upstream.
  landmark('The granary bank',[s*6.273,0,-5.143],t=>{
   for(let i=0;i<(ctx.art.diorama?1:3);i++){
    const x=s*i*1.553,y=2.58-.413*i,z=-.419*i;
    t.box([x,y*.5-.16,z-.71],[1.565,y+.32,1.431],r.pick(ashlar));
    arcade(t,r,[x,.44,z+.142],1.482,1.144,.164,0,ashlar,gold,wine);
    t.box([x,.74,z+.033],[1.183,1.482,.06],lapis,GLAZE);
    t.box([x,1.747,z+.094],[1.418,.114,.204],r.pick(ashlar));
    for(let j=-2;j<=2;j++)strut(t,[x+.178*j,.151,z+.099],[x+.178*j,1.233,z+.099],.023,brass);
    t.box([x,y+.021,z-.71],[1.602,.125,1.653],gilt,METAL);
    // A chased ridge and two ribs over the slate and garnet tiles.
    const ridge=[x,y+.871,z+.138];
    strut(t,ridge,shift(ridge,0,0,-1.696),.041,gold);
    const crest=[x,y+.334,z+.186];
    medallion(t,crest,.203,lapis);
    for(const d of both){
     strut(t,[x+d*.824,y+.101,z+.188],shift(ridge,0,0,.044),.036,gold);
     for(const dz of [-.48,-1.084])strut(t,[x+d*.833,y+.149,z+.175+dz],
      shift(ridge,0,.024,dz),.031,brass);
     for(let j=0;j<4;j++){
      const edge=k=>[x+d*(.89-.22*k),y+.077+k*.196,z+.153];
      const a=edge(j),b=edge(j+1);
      t.quad(a,b,shift(b,0,0,-1.687),shift(a,0,0,-1.687),j%2?'4e2433':wine,GLAZE);
      t.tri(a,b,[x,y+.079,z+.154],r.pick(ashlar));
     }
    }
   }
   const p=[-.461*s,2.426,.061],q=[-1.48*s,3.734,.363];
   strut(t,p,q,.092,oak[1],WOOD,6);
   strut(t,p,shift(p,0,1.689),.098,oak[2],WOOD);
   cord(t,shift(p,0,1.686),q,.024,.113,brass);
   strut(t,q,shift(q,0,-.981),.026,gold);
   lantern(t,shift(q,0,-1.38),.836,true,wine);
  });
  // Sacks lash the ends of each turnout. Low enough to see the hero
  // standing directly behind them even at the shallow landscape angle.
  for(let i=0;i<3;i++){
   const q=[s*(2.874+i*.218),1.623,s<0?1.89:-.92];
   m.lathe(q,[[0,.092],[.138,.121],[.266,.087],[.308,.034],[.373,.062]],'c49158',CLOTH,7,0,.31);
   strut(m,shift(q,0,.307),shift(q,0,.343),.045,wine,CLOTH);
  }
 }
 winnow(ctx);
}
