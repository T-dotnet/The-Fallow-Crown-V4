// Harrow Keep, a river kremlin in brick, whitewash, timber and gold leaf. The survey decides where every wall
// stands. This file only dresses it, so the scenery cannot block a tile.
import {TAU,PI,rng,zero,arc,shift,smooth,mix,sin,tint,STONE,METAL,GLAZE,GLOW,WOOD,CLOTH,gilt} from '../shrine/forge.mjs';
import {arch,pennon,chain,crag,strut,star,local,stamp} from '../shrine/road-craft.mjs';
import {banks,firepot} from '../lantern/land-tools.mjs';
import {incline} from '../lantern/land-road.mjs';
import {makeLand} from '../lantern/land.mjs';
import {cliff,buttress} from './cliffs.mjs';
import {grove} from './trees.mjs';
import {onion as gilded,casement,mosaic} from '../v3/settlements/goldsmith.mjs';

const look={
 kind:'firebird',act:'Harrow Keep',dusk:.24,mist:.022,horizon:'55525f',sunrise:'e0a674',sky:'4a5a80',deep:'10283c',shoal:'2c6a72',
 stone:['7e858e','8a9099','747b85','939aa3','828993'],wall:['5b626d','666d78','515863','717883'],
 lacquer:'56606e',leaf:'c9d2dc',glow:'ffb84a',metal:'8a6a3c',skyDistance:20,flame:[0,1.9,3.5]
};
// Brick outside, limewash inside. The church carries the gold.
export const brick=['6e2f27','75362c','662a24','7a3b30'],trim=['b9bec8','c3c8d2','aeb4bf','c3c8d2'],lime=['b4bac5','bdc3ce','a9b0bc','c4cad4'],domes=['2d4f8e','2f7a5b','2d4f8e','2f7a5b'],tent=['2f6a55','367560','295d4b'];
export const red='9a1f22',oak=['5d3a26','6e462c','4d3022'],slate=['3d4660','47506c','343c54'],tiles=['7a3a2c','8a4634','6b3227'];
const rock=['5a5450','655e58','4e4945','6c655d'],plaster=['a39a82','aba28a','999079'];
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
// Plain ground, one quiet colour for each part of the castle. GLAZE keeps
// the gold leaf that STONE takes in the smaller halls off these floors.
const grounds={bank:['59624c','5f6851','535c47'],camp:['6b6047','72674d'],engine:oak,breach:['6a665f','615d57'],gate:['585c62','5e6268'],
 yard:['68655c','6e6b61','625f57'],terrace:['7b7a74','84837c'],court:['5c674e','626d53','566149'],steps:['878d95','8f959d'],gate2:['6f747c','777c84'],
 walk:['868c94','8d939b'],tower:['8f949f','969ba6'],keep:['7a7f8c','818693'],hall:['8a8f9c','9196a2'],great:['999ead','a1a6b4'],
 raft:oak,garden:['5c674e','626d53','566149'],porch:['8a8f9c','9196a2'],belfry:['8f949f','969ba6'],cells:tiles,shrine:['7b7a74','84837c'],
 shore:['8a7f68','958a72','7e745f'],ledge:['6d8243','778c4a','647a3e'],crown:['648040','6e8a47','5a763b'],
 stable:['7d6a42','87734a','74623c'],smithy:tiles,barracks:tiles,chapel:tent};
const rocky=['shore','ledge','crown'],grassy=['bank','court','garden','ledge','crown'];
const roofs=['cells','raft','stable','smithy','barracks','chapel','engine'];
const cobbled=['yard','gate','gate2','terrace'];

function paving(ctx){
 const {board:b,base:m,r,k}=ctx;
 for(const t of b.cells){
  if(t.kind==='bridge')continue;
  const {p,x,y,z}=t,kind=t.zone,tone=r.pick(grounds[kind]);
  if(kind!=='engine'&&kind!=='raft')m.box([x,y*.5-.12,z],[.99,y+.04,.99],rocky.includes(kind)?'4a5058':k.wall[0],rocky.includes(kind)?GLAZE:STONE);
  const start=m.tags.length;
  if(cobbled.includes(kind)){
   // Four worn setts to a square.
   for(const u of [-1,1])for(const v of [-1,1])m.box(shift(p,u*.248,-.05,v*.248),[.484,.1,.484],tint(tone,r(.95,1.05)),GLAZE);
  }else if(roofs.includes(kind)){
   // Boards, thatch or tiles laid in courses across the roof.
   for(let i=0;i<4;i++)m.box(shift(p,0,-.05,-.375+i*.25),[.99,.1+.012*(i%2),.238],tint(r.pick(grounds[kind]),r(.94,1.06)),GLAZE);
  }else m.box(shift(p,0,-.05),[grassy.includes(kind)?1:.982,.1,grassy.includes(kind)?1:.982],tone,GLAZE);
  ctx.art.hall?.pave(m,start,t);
  if(grassy.includes(kind))for(let i=0;i<3;i++){
   const q=shift(p,r(-.4,.4),.002,r(-.4,.4)),w=r(.05,.11);
   m.tri(q,shift(q,w,.004,w*.4),shift(q,w*.3,.004,-w),tint(tone,1.18),GLAZE);
  }
  if(t.kind==='lookout')m.ring(shift(p,0,.012),.3,.34,'c0a66a',METAL,20);
  if(t.kind==='rune')m.ring(shift(p,0,.012),.26,.32,'86efdd',GLOW,24);
  if(t.kind==='shelter')for(const s of [-1,1])m.box(shift(p,s*.32,.12,-.36),[.26,.24,.2],r.pick(k.wall),STONE);
  if(t.kind==='reeds')for(let i=0;i<4;i++){
   const a=i*TAU/4+.7;crag(m,r,shift(p,.36*Math.cos(a),r(.05,.13),.36*sin(a)),r(.2,.32),r(.18,.3),.2,r.pick(k.stone));
  }
  for(const [dx,dz] of sides){
   const next=b.cell(b.near(t.id,dx,dz)),low=next&&next.kind!=='bridge'?next.y:-.127,h=y-low;
   if(h<.24)continue;
   const a=Math.atan2(dx,dz),P=local(p,a),way=next&&b.stair(t.id,next.id);
   if(way&&t.level-next.level<=2){incline({...ctx,k:{...k,lacquer:'4c535e'}},P,a,h,false);continue}
   if(rocky.includes(kind))cliff(ctx,t,[dx,dz],h,!next);
   else if(kind!=='engine'&&kind!=='raft')face(ctx,t,kind,P,a,h,!next);
   if(way)ladder(ctx,P,h);
  }
 }
}
// A ladder for every climb of three levels or more.
function ladder({base:m,r},P,h){
 for(const s of [-.24,.24])m.rod(P(s,-h,.8),P(s,.3,.53),.034,.028,oak[1],WOOD,6);
 const n=Math.round(h/.2);
 for(let i=1;i<=n;i++){const u=i/(n+.6);m.rod(P(-.25,-h*(1-u),.8-.26*u),P(.25,-h*(1-u),.8-.26*u),.021,.021,r.pick(oak),WOOD,5)}
}
function courses(m,r,k,P,a,from,to){
 const rows=Math.max(1,Math.round((to-from)/.32)),rise=(to-from)/rows;
 for(let j=0;j<rows;j++){
  const n=j%2?2:3;
  for(let i=0;i<n;i++)m.box(P((i+.5)/n-.5,-from-rise*(j+.5),.495),[1/n-.012,rise-.014,.05+r(0,.014)],r.pick(k.wall),k.mat,a);
 }
}
// A row of keel-shaped gables, the crown of every Russian church wall.
export function kokoshnik(m,P,a,y,z=.56,w=.46){
 for(const x of [-.25,.25]){
  const at=(u,v)=>P(x+u*w*.5,y+v*w,z),rim=[[-1,-.35],[-1,.12],[-.72,.42],[-.3,.62],[0,.92],[.3,.62],[.72,.42],[1,.12],[1,-.35]];
  for(let i=0;i<rim.length-1;i++){m.tri(at(0,0),at(...rim[i+1]),at(...rim[i]),i%2?'c4cad4':'b9c0cb',GLAZE);m.rod(at(...rim[i]),at(...rim[i+1]),.024,.024,gilt,METAL,5)}
  m.rod(at(0,.12),P(x,y+.12*w,z+.02),.07,.07,'8d1d24',GLAZE,10);
 }
}
const window=(m,k,P,a,y,lit,w=.2,tall=.36)=>{
 m.box(P(0,y,.525),[w+.12,tall+.12,.05],k.stone[1],STONE,a);
 m.box(P(0,y,.553),[w,tall,.02],lit?k.glow:'171a24',lit?GLOW:STONE,a);
 m.box(P(0,y,.566),[.025,tall,.012],k.wall[2],STONE,a);
 m.box(P(0,y-tall*.5-.08,.56),[w+.2,.05,.12],k.stone[3],STONE,a);
};
// Natural rock at the foot, coursed stone above it, timber and plaster for
// the houses. The mix shows how tall each climb is at a glance.
function face({base:m,r,k},t,kind,P,a,h,outer){
 if(kind==='bank'||kind==='camp'){m.box(P(0,-h*.5-.03,.49),[1,h-.02,.05],'4a4436',STONE,a);return}
 if(kind==='cells'||kind==='stable'||kind==='smithy'||kind==='barracks'){
  m.box(P(0,-h*.5-.05,.495),[1,h-.1,.04],r.pick(plaster),GLAZE,a);
  m.box(P(0,-h+.12,.51),[1,.24,.07],k.wall[1],STONE,a);
  for(const x of [-.47,.47])m.box(P(x,-h*.5,.525),[.09,h,.05],oak[2],WOOD,a);
  m.box(P(0,-.1,.55),[1.02,.1,.16],oak[0],WOOD,a);m.box(P(0,-h*.55,.525),[1,.08,.05],oak[2],WOOD,a);
  if((t.col+t.row)%2)window(m,k,P,a,-.36,kind!=='stable',.24,.26);
  else strut(m,P(-.42,-h*.55,.53),P(.42,-.16,.53),.035,oak[2],WOOD);
  return;
 }
 // The stone brush is always pale, so brick takes the glaze brush.
 const mat=t.brick?GLAZE:STONE;
 k={...k,wall:t.brick?brick:lime,stone:trim,mat};
 m.box(P(0,-.13,.51),[1,.09,.08],k.stone[1],STONE,a);
 // Everything above the lower ward stands on the crag.
 const foot=t.crag&&!outer?Math.max(0,h-.95):0,wall=foot?h-foot:h;
 courses(m,r,k,P,a,.17,wall);
 if(foot)for(let j=0;j<Math.ceil(foot/.42);j++)for(const x of [-.27,.27])
  m.box(P(x+r(-.05,.05),-wall-.42*(j+.5),.5+r(0,.1)+.05*j),[.6,.46,.2],r.pick(rock),STONE,a+r(-.12,.12));
 if(kind==='terrace'||kind==='steps')return;
 if(outer&&h>1.5){
  // The foot of the wall spreads into the moat. Every other square has a pier.
  m.box(P(0,-h+.22,.56),[1,.44,.16],k.wall[2],mat,a);
  if((t.col+t.row)%2){
   m.box(P(0,-h*.5-.12,.6),[.3,h-.3,.22],r.pick(k.wall),mat,a);m.box(P(0,-.32,.6),[.36,.09,.28],k.stone[1],STONE,a);
  }else for(let y=1.05;y<h-.9;y+=1.5)window(m,k,P,a,-y,t.level>10,.09,.46);
 }else if(!outer&&wall>1&&(t.col+t.row)%2)window(m,k,P,a,-.62,['keep','hall','great','chapel'].includes(kind),kind==='great'||kind==='chapel'?.2:.16,kind==='chapel'?.6:.44);
 else if(wall>1){m.box(P(0,-wall*.5-.1,.55),[.2,wall-.2,.12],k.wall[1],mat,a);m.box(P(0,-.25,.56),[.28,.1,.18],k.stone[1],STONE,a)}
 if(kind==='chapel'||kind==='great'||kind==='hall')kokoshnik(m,P,a,-.02);
}
// Battlements stand on the open edge of each wall, tower and stone roof.
export function battlements({board:b,base:m,r,k}){
 for(const t of b.cells){
  if(t.kind==='bridge'||!['walk','tower','keep','hall','great','belfry'].includes(t.zone))continue;
  for(const [dx,dz] of sides){
   const next=b.cell(b.near(t.id,dx,dz)),drop=t.level-(next?.level??0);
   if(next&&(t.links.includes(next.id)||next.kind==='bridge'||drop<1))continue;
   const a=Math.atan2(dx,dz),P=local(t.p,a);
   const tone=t.brick?brick:lime,mat=t.brick?GLAZE:STONE;
   m.box(P(0,.06,.44),[1,.12,.13],r.pick(tone),mat,a);
   // Swallowtails, as on the walls of Moscow and Novgorod.
   for(const x of [-.32,.32]){
    m.box(P(x,.2,.44),[.32,.2,.14],r.pick(tone),mat,a);
    for(const s of [-1,1]){m.box(P(x+s*.105,.35,.44),[.11,.14,.14],r.pick(tone),mat,a);m.box(P(x+s*.105,.43,.44),[.13,.03,.17],trim[1],STONE,a)}
   }
   // Corbels carry the overhang on the towers.
   if(['tower','great'].includes(t.zone)&&drop>1)for(const x of [-.36,-.12,.12,.36])m.box(P(x,-.25,.57),[.1,.2,.14],trim[2],STONE,a);
  }
 }
}
// Eight-pointed Orthodox cross. The lowest bar rises to the viewer's left.
export function cross(m,p,h){
 const w=h*.052,bar=(y,l,tilt=0)=>m.rod(shift(p,-l*h,y*h+tilt*h,0),shift(p,l*h,y*h-tilt*h,0),w,w,gilt,METAL,6);
 m.rod(p,shift(p,0,h,0),w*1.15,w,gilt,METAL,6);bar(.86,.12);bar(.68,.29);bar(.36,.16,.07);
 m.oval(p,[h*.12,h*.12,h*.12],gilt,METAL,10,6);
}
// An onion dome on its drum. The belly is wider than the neck it stands on.
const onion=[[0,.72],[.12,.9],[.34,1.08],[.6,1.12],[.86,1.0],[1.1,.76],[1.34,.46],[1.58,.23],[1.82,.09],[2.02,.03]];
export function cupola(m,p,w,drum,c,mat=GLAZE,stars=false){
 const lit='ffc45e';
 m.lathe(p,[[0,w*.92],[.08,w*.92],[.1,w*.76],[drum-.14,w*.76],[drum-.08,w*.94],[drum,w*.94]],i=>lime[i%4],STONE,16);
 for(let i=0;i<8;i++){const a=i*TAU/8;
  m.box(arc(p,a,w*.77,drum*.5),[w*.17,drum*.56,.04],lit,GLOW,a);
  m.rod(arc(p,a+TAU/16,w*.79,.1),arc(p,a+TAU/16,w*.79,drum-.12),w*.05,w*.05,trim[1],STONE,6);
 }
 const o=shift(p,0,drum,0);
 if(mat===METAL){gilded(m,o,w);return drum+w*3.3}
 m.ring(shift(o,0,.02,0),w*.7,w*.97,gilt,METAL,18);
 // Twelve gores with raised ribs catch the light as the camera turns.
 m.lathe(o,onion.map(([y,q])=>[y*w,q*w]),(j,i)=>tint(c,i%2?1.08:.9),mat,24);
 if(stars)for(let j=1;j<4;j++)for(let i=0;i<8;i++){const [y,q]=onion[j+1],a=(i+(j%2)*.5)*TAU/8;m.oval(arc(o,a,q*w*1.005,y*w),[w*.055,w*.055,w*.055],gilt,METAL,6,4)}
 m.lathe(shift(o,0,1.9*w,0),[[0,w*.09],[.05,w*.13],[.1,w*.05]],gilt,METAL,10);
 cross(m,shift(o,0,2.02*w,0),w*1.25);
 return drum+w*3.3;
}
// A round wall tower in brick, banded with white stone.
export function drum(m,r,w,top){
 m.lathe(zero,[[0,w*1.3],[.6,w*1.08],[top-.35,w],[top-.2,w*1.16],[top,w*1.16],[top,0]],i=>brick[i%4],GLAZE,16);
 for(const y of [.64,top*.5,top-.4])m.ring([0,y,0],w*1.0,w*1.09,trim[0],STONE,16);
 for(let i=0;i<4;i++){const a=-1.2+i*.8;m.box([w*1.02*sin(a),top*.55+.3*(i%2),w*1.02*Math.cos(a)],[.22,.56,.07],trim[1],STONE,a);m.box([w*1.05*sin(a),top*.55+.3*(i%2),w*1.05*Math.cos(a)],[.1,.4,.06],'171a24',STONE,a)}
 const n=Math.round(w*8);
 for(let i=0;i<n;i++){const a=i*TAU/n,q=[w*1.06*sin(a),top+.13,w*1.06*Math.cos(a)];m.box(q,[.3,.26,.15],r.pick(brick),GLAZE,a);m.box(shift(q,0,.15),[.33,.04,.19],trim[1],STONE,a)}
}
// The open top stays. A green tent roof lifts away when it would hide a tile.
export function bastion({make,landmark,r},name,[x,z],w,top){
 make(name,[x,-.12,z],m=>drum(m,r,w,top+.12));
 landmark(name+' · tent roof',[x,top,z],m=>shatyor(m,w*.92,.75));
}
export function shatyor(m,w,open){
 for(let i=0;i<8;i++){const a=i*TAU/8;m.rod(arc(zero,a,w*.88),arc(zero,a,w*.88,open),.07,.07,trim[1],STONE,6)}
 const h=w*2.7;
 m.lathe([0,open,0],[[-.04,w*1.16],[.1,w*1.1],[h*.34,w*.7],[h*.68,w*.36],[h,.12]],(j,i)=>tent[(i+j)%3],GLAZE,8);
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;m.rod(arc([0,open,0],i*TAU/8,w*1.1,.1),arc([0,open,0],i*TAU/8,.12,h),.022,.018,gilt,METAL,5);if(i%2)m.box(arc([0,open,0],a,w*.72,h*.28),[.16,.24,.14],trim[1],STONE,a)}
 cross(m,[0,open+h,0],.7);
}
export function cathedral(m){
  m.box([0,3.9,0],[4.6,7.8,3.9],lime[1],STONE);m.box([0,.4,0],[4.9,.8,4.2],trim[2],STONE);
  for(const y of [2.6,5.2,7.7])m.box([0,y,0],[4.78,.14,4.08],trim[1],STONE);
  const r=rng(311);
  for(const s of sides){
   const a=Math.atan2(...s),deep=s[0]?2.3:1.95,wide=s[0]?3.9:4.6,P=local(zero,a);
   stamp(m,zero,a,1,f=>{
    // Round columns divide the wall. A belt of blind arches runs between them.
    for(let i=0;i<4;i++){
     const x=(i/3-.5)*(wide-.2);
     f.rod([x,.8,deep+.04],[x,7.5,deep+.04],.13,.12,trim[1],STONE,10);
     for(const y of [.86,4.42,7.5])f.lathe([x,y-.06,deep+.04],[[0,.16],[.06,.2],[.13,.15]],gilt,METAL,10);
    }
    for(let i=0;i<11;i++){
     const x=((i+.5)/11-.5)*(wide-.36),w=(wide-.36)/11;
     arch(f,r,[x,4.02,deep+.03],w*.32,w*.5,0,PI,.12,trim,STONE,7);
     f.rod([x-w*.5,3.2,deep+.06],[x-w*.5,4.02,deep+.06],.034,.034,trim[1],STONE,6);
     f.box([x,3.6,deep+.01],[w*.64,.84,.03],i%2?'27477f':'8d1d24',GLAZE);
    }
    f.box([0,3.14,deep+.04],[wide-.2,.09,.16],gilt,METAL);
    for(const x of [-1,0,1].map(u=>u*wide*.315)){
     casement(f,r,[x,5.02,deep+.04],.4,1.75);
     if(s[1]>0||x)casement(f,r,[x*1.06,1.5,deep+.04],.3,1.05,false,x!==0);
    }
    if(s[1]>0){mosaic(f,[0,2.5,deep+.12],.34);for(const x of [-1.45,1.45])mosaic(f,[x,8.12,deep+.12],.2);mosaic(f,[0,8.12,deep+.12],.2)}
   });
   for(let i=0;i<3;i++){const x=(i-1)*wide*.315;kokoshnik(m,(u,v,z)=>P(x+u,v,z),a,7.95,deep+.08,.72)}
  }
  m.box([0,8.3,0],[3.7,.9,3.1],lime[2],STONE);
  for(const s of sides){const a=Math.atan2(...s);for(const x of [-.95,0,.95])kokoshnik(m,(u,v,z)=>local(zero,a)(x+u,v,z),a,8.75,(s[0]?1.85:1.55)+.05,.5)}
  cupola(m,[0,8.7,0],1.18,1.5,gilt,METAL);
  [[-1.5,1.15],[1.5,1.15],[-1.5,-1.15],[1.5,-1.15]].forEach(([x,z],i)=>cupola(m,[x,8,z],.66,1.05,domes[i],GLAZE,true));
}
export function belltower(m){
  let y=0;
  for(const [w,h] of [[1.9,5],[1.6,2.1],[1.3,1.5]]){
   m.box([0,y+h*.5,0],[w,h,w],lime[0],STONE);m.box([0,y+h,0],[w+.22,.16,w+.22],trim[1],STONE);
   for(const s of sides){const a=Math.atan2(...s),P=local([0,y,0],a);m.box(P(0,h*.55,w*.5+.01),[w*.42,h>3?1.2:h*.6,.05],h>3?'ffc45e':'171a24',h>3?GLOW:STONE,a);
    if(h<3)m.lathe(P(0,h*.42,w*.5+.05),[[0,.2],[.06,.17],[.2,.11],[.3,.03]],gilt,METAL,10);
    kokoshnik(m,(u,v,z)=>P(u,v,z),a,h+.05,w*.5+.08,.5)}
   y+=h;
  }
  cupola(m,[0,y,0],.62,.8,gilt,METAL);
}
export function parish(m,w,h,c){
  m.lathe(zero,[[0,w*1.35],[h-.3,w*1.15],[h-.2,w*1.4],[h,w*1.4],[h,0]],i=>lime[i%4],STONE,8);
  for(let i=0;i<8;i++){const a=i*TAU/8;m.box(arc(zero,a,w*1.2,h*.72),[.2,.8,.12],i%2?'ffc45e':'171a24',i%2?GLOW:STONE,a);kokoshnik(m,(u,v,q)=>local(zero,a)(u*.8,v,q),a,h,w*1.32,.34)}
  cupola(m,[0,h,0],w,.95,c,GLAZE,true);
}
function towers(ctx){
 const {landmark,make,board:b,r}=ctx;
 for(const s of [-1,1]){
  bastion(ctx,'Gate bastion '+s,[s*2.02,5.55],.92,3.95);
  bastion(ctx,'Front bastion '+s,[s*12.05,5.5],1.1,3.95);
  bastion(ctx,'Ward bastion '+s,[s*12.35,-.2],.95,3.2);
  bastion(ctx,'Wall bastion '+s,[s*12.35,-6.4],.95,4.1);
  // Tall brick towers with tent roofs hold the two rear corners.
  landmark('Rear tower '+s,[s*11.6,-.12,-14.15],m=>{drum(m,r,1.1,6.4)});
  landmark('Rear tower roof '+s,[s*11.6,6.3,-14.15],m=>shatyor(m,1.0,.95));
 }
 // The cathedral stands behind the great tower: one gold dome over four
 // painted ones, on a white cube with three rows of gables.
 landmark('Cathedral of the River',[2,-.12,-15.2],cathedral);
 // The bell tower rises in shrinking tiers to its own dome.
 landmark('Bell tower',[-4.6,-.12,-14.5],belltower);
 // Two parish chapels fill the skyline on either side.
 for(const [x,z,w,h,c] of [[7,-14.1,.78,6.2,'2f7a5b'],[-8.2,-12.6,.72,5.4,'8d1d24']])landmark('Chapel dome '+x,[x,-.12,z],m=>parish(m,w,h,c));
 // Small gilded domes on the corners of the walls, clear of every tile.
 for(const [id,s] of [['B1',-1],['Y1',1],['J1',-1],['K17',-1],['P17',1]]){
  const p=b.point(id);
  landmark('Harrow Keep · banner '+id,shift(p,s*.36,0,-.36),m=>pennon(m,r,zero,1.6,0,red));
 }
 // An icon in a gold frame hangs on each side of the inner gate, with a lamp.
 for(const x of [-3,2])make('Gate icon '+x,[x,3.55,-2.43],m=>{
  m.box(zero,[.62,.86,.05],gilt,METAL);m.box([0,0,.03],[.48,.7,.03],'8d1d24',GLAZE);
  m.rod([0,.12,.045],[0,.12,.06],.17,.17,gilt,METAL,18);m.oval([0,.11,.07],[.075,.1,.02],'c79a6b',GLAZE,12,8);
  m.lathe([0,-.32,.05],[[0,.2],[.2,.17],[.33,.07]],'27477f',GLAZE,12);
  for(const s of [-1,1])m.tri([s*.33,.44,.02],[0,.72,.02],[0,.44,.02],s>0?gilt:'e9b84e',METAL);
  m.oval([0,-.56,.16],[.07,.06,.07],'ffb84a',GLOW,8,6);chain(m,[0,-.42,.08],[0,-.52,.16],.02);
 });
}
function timber(ctx){
 const {board:b,base:m,r,k}=ctx;
 for(const id of b.bridges){
  const p=b.point(id),east=id[0]<'I';
  for(let i=-2;i<=2;i++)m.box(shift(p,east?i*.2:0,-.05,east?0:i*.2),east?[.17,.09,.94]:[.94,.09,.17],r.pick(oak),GLAZE);
  if(!east)for(const s of [-1,1])strut(m,shift(p,s*.45,-.02,-.5),shift(p,s*.45,-.02,.5),.045,k.metal);
 }
 const y=b.point('M19')[1];
 for(const s of [-1,1])chain(m,[s*1.02,y,7.4],[s*1.25,3.1,6.2],.07);
 // Long banners hang from the great tower.
 for(const [x,top,z] of [[1,6.1,-9.42],[4,6.1,-9.42]]){m.box([x,top-.95,z],[.46,1.5,.03],red,CLOTH);star(m,[x,top-.75,z+.03],.15,gilt,8)}
 // The siege tower stands on wheels and carries the boarding bridge.
 const top=b.point('T20')[1],mid=b.point('T21')[1];
 for(const x of [6.04,8]){for(const z of [6.55,7.5])m.box([x,top*.5+.3,z],[.13,top+.7,.13],r.pick(oak),WOOD);
  for(const h of [.7,1.5,top-.2,top+.55])m.box([x,h,7.02],[.1,.1,1.05],r.pick(oak),WOOD);
  strut(m,[x,.4,6.55],[x,top-.3,7.5],.05,oak[1],WOOD);strut(m,[x,.4,7.5],[x,top-.3,6.55],.05,oak[2],WOOD);
  for(const z of [6.6,7.45])m.lathe([x,.35,z],[[-.06,.34],[.06,.34]],oak[2],WOOD,12)}
 for(const h of [.7,1.5,top-.2])m.box([7.02,h,6.56],[2,.1,.1],r.pick(oak),WOOD);
 // Wet hides cover the front.
 for(let i=0;i<4;i++)m.box([6.28+i*.49,top-.75,6.48],[.46,1.1,.04],i%2?'6b4632':'7a523b',CLOTH);
 for(const z of [7.56,8.44])for(const x of [6.06,6.94])m.box([x,mid*.5,z],[.1,mid,.1],r.pick(oak),WOOD);
 m.box([6.5,mid-.1,8],[.98,.12,.98],oak[0],WOOD);
}
function courtyard(ctx){
 const {make,board:b,base:m,r,k}=ctx,y=b.point('M14')[1];
 // A well fills the hole in the middle of the lower ward.
 m.box([-3,y*.5-.1,1.5],[2,y+.1,2],k.wall[1],STONE);
 make('Harrow Keep · well',[-3,y,1.5],m=>{
  m.lathe(zero,[[0,.82],[.42,.78],[.5,.86],[.58,.84],[.58,.6],[.2,.58]],i=>k.stone[i%5],STONE,14);
  m.lathe([0,.3,0],[[0,.6],[.02,.02]],'2f8a96',GLAZE,12);
  for(const s of [-1,1])m.box([s*.68,.8,0],[.1,.9,.1],oak[0],WOOD);
  m.rod([-.7,1.1,0],[.7,1.1,0],.06,.06,oak[1],WOOD,7);chain(m,[0,1.1,0],[0,.5,0],.04);
 });
 for(const id of ['L16','O16','K9','N9'])firepot(m,shift(b.point(id),0,0,-.36),.5);
 // Chimneys on the smithy and the barracks.
 for(const [id,h] of [['V13',.7],['U7',.8]]){const p=shift(b.point(id),.36,h*.5,-.34);m.box(p,[.3,h,.3],k.wall[1],STONE);m.box(shift(p,0,h*.5+.03),[.38,.08,.38],k.stone[3],STONE)}
 doors(ctx);
}
// The barred door of the goal, the leaves of the gate, the engines and the cages.
export function doors(ctx){
 doorWorks(ctx);
 ctx.art.hall?.fortify(ctx);
}
function doorWorks(ctx){
 const {make,board:b,r,k,updates}=ctx,{works}=b.dungeon,door=b.point(b.goal);
 make('Barred door',shift(door,0,0,-.43),m=>{
  for(const s of [-1,1])m.box([s*.46,.82,0],[.15,1.64,.18],k.wall[1],STONE);
  arch(m,r,[0,1.5,0],.38,.55,0,PI,.2,k.stone,STONE,9);cross(m,[0,2.05,.03],.6);
 });
 const leaf=make('Door leaf',shift(door,-.37,0,-.43),m=>{
  m.box([.37,.76,0],[.74,1.5,.09],oak[1],WOOD);
  for(const h of [.3,.76,1.2])m.box([.37,h,.055],[.74,.07,.03],k.metal,METAL);
  m.ring([.6,.74,.08],.05,.09,gilt,METAL,12,'xy');
 });
 updates.push((t,s,v,still,clip)=>{
  const from=+s.bells.includes(b.goal),to=+(clip?.event?.frame||s).bells.includes(b.goal);
  leaf.rotation.y=-1.75*(from===to?to:mix(from,to,smooth(.2,.7,clip?.progress??1)));
 });
 engines({make,b,k,updates});cages({make,b,k,updates,works});
 if(!works.gate.length)return;
 // The gate is two heavy leaves between the towers.
 const p=b.point(works.gate[0]),leaves=[-1,1].map(s=>make('Gate leaf '+s,[s*.99,p[1],p[2]+.1],m=>{
  m.box([-s*.49,.95,0],[.97,1.9,.14],oak[1],WOOD);
  for(let i=0;i<4;i++)m.box([-s*(.13+i*.24),.95,.075],[.21,1.86,.03],oak[i%3],WOOD);
  for(const h of [.35,.95,1.55]){m.box([-s*.49,h,.1],[.97,.1,.03],k.metal,METAL);for(let i=0;i<4;i++)m.box([-s*(.13+i*.24),h,.125],[.05,.05,.03],gilt,METAL)}
 }));
 updates.push((t,s,v,still,clip)=>{
  const shut=x=>+(!x.siege||x.siege.gate<4),a=shut(s),z=shut(clip?.event?.frame||s),q=clip?.progress??1,e=clip?.event;
  const open=1-(a===z?z:mix(a,z,smooth(.42,.8,q))),hit=e?.order==='use'&&works.gate.includes(e.to)&&a?sin(smooth(.4,.75,q)*PI*3)*.05:0;
  leaves.forEach((o,i)=>{o.rotation.y=(i?-1:1)*(1.45*open+hit)});
 });
}
// A stone thrower: a frame, a long arm with a weight, and the flying stone.
function engines({make,b,k,updates}){
 const {works}=b.dungeon;
 for(const [id,face,size] of [[works.own,PI,1.15],[works.enemy,0,.95]]){
  if(!id)continue;
  const p=b.point(id),turn=o=>{o.rotation.y=face;o.scale.setScalar(size);return o};
  turn(make('Stone thrower '+id,p,m=>{
   for(const s of [-1,1]){
    m.box([s*.34,.1,0],[.13,.16,1.15],oak[0],WOOD);strut(m,[s*.34,.12,-.42],[s*.3,1.12,0],.055,oak[1],WOOD);strut(m,[s*.34,.12,.42],[s*.3,1.12,0],.055,oak[1],WOOD);
    for(const z of [-.42,.42])m.rod([s*.4,.15,z],[s*.5,.15,z],.17,.17,oak[2],WOOD,12);
    m.box([s*.3,1.12,0],[.12,.12,.16],k.metal,METAL);
   }
   for(const z of [-.45,.45])m.box([0,.1,z],[.7,.12,.1],oak[2],WOOD);m.rod([-.36,1.12,0],[.36,1.12,0],.035,.035,k.metal,METAL,7);
  }));
  const arm=make('Throwing arm '+id,shift(p,0,1.12*size,0),m=>{
   m.rod([0,0,.5],[0,0,-1.25],.065,.035,oak[1],WOOD,7);m.box([0,-.2,.55],[.4,.42,.32],'4a4d55',STONE);m.box([0,0,.55],[.44,.05,.36],k.metal,METAL);
   m.lathe([0,-.02,-1.25],[[0,.05],[.05,.16],[.12,.18]],oak[2],WOOD,10);
  });
  arm.rotation.order='YXZ';arm.rotation.y=face;arm.scale.setScalar(size);
  const ball=make('Stone '+id,p,m=>m.oval(zero,[.19,.17,.18],'6c6f76',STONE,9,6));
  updates.push((t,s,v,still,clip)=>{
   const e=clip?.event,q=clip?.progress??1,mine=e?.shot===id,goal=mine&&b.point(e.aim);
   const swing=mine?smooth(.08,.24,q)*(1-smooth(.62,.98,q)):0;
   arm.rotation.x=-.42+1.75*swing;
   ball.visible=!!goal&&q>.18&&q<.5;
   if(ball.visible){const u=smooth(.18,.48,q)*.5+(q-.18)/.6;const n=Math.min(1,u);ball.position.set(mix(p[0],goal[0],n),mix(p[1]+2.2,goal[1]+.2,n)+3.2*sin(n*PI),mix(p[2],goal[2],n))}
  });
 }
}
// Three cages. The bars drop into the floor when a captive walks free.
function cages({make,b,k,updates,works}){
 works.cages.forEach((id,i)=>{
  const cage=make('Cage '+id,b.point(id),m=>{
   for(let j=0;j<16;j++){const e=j%4,n=j>>2,u=-.43+e*.287,q=[[u,.43],[.43,-u],[-u,-.43],[-.43,u]][n];m.rod([q[0],0,q[1]],[q[0],1.75,q[1]],.022,.022,'5b616c',METAL,6)}
   for(const h of [.05,.9,1.75])for(const [x,z,w,d] of [[0,.43,.92,.05],[0,-.43,.92,.05],[.43,0,.05,.92],[-.43,0,.05,.92]])m.box([x,h,z],[w,.06,d],k.metal,METAL);
   m.box([.2,.95,.47],[.16,.2,.05],gilt,METAL);
  });
  const held=s=>+!!s.units?.some(u=>u.side==='captive'&&u.at===id);
  updates.push((t,s,v,still,clip)=>{
   const a=held(s),z=held(clip?.event?.frame||s),shut=a===z?z:mix(a,z,smooth(.3,.75,clip?.progress??1));
   cage.visible=shut>.02;cage.scale.y=Math.max(.02,shut);
  });
 });
}
// The willow of the first battle stands on the near bank. Alders grow outside
// the wall and behind the churches.
function orchard(ctx){
 const {base:m,r}=ctx;
 const plan=[['willow',12.4,.4,9.6,1.05,2.8],['alder',-12.6,.4,9.4,1.15,.8],['alder',-13.3,.3,3.6,.95,2.4,'olive'],['alder',13.6,.3,-3.6,1,1.2],
  ['alder',-1.4,.4,-16,1.5,.3],['alder',4.9,.4,-16.2,1.5,2.2,'olive'],['alder',9.3,.4,-15.8,1.45,3.9],['alder',-7.9,.4,-15.4,1.5,5.1]];
 for(const [k,x,h,z,size] of plan)buttress(m,r,[x,z],size*(k==='willow'?1.15:.85),size*.95,h);
 grove(ctx,plan.map(([kind,x,h,z,size,yaw,hue])=>({kind,at:[x,h+.02,z],size,yaw,hue,rich:true})));
}
export function buildLand(art,board){
 const {place}=board.dungeon,{title}=board.chapter;
 if(place!=='keep')return makeLand(art,board,{...look,act:title,paving,workshop:async()=>{
  const scenes=await import('./scenes.mjs');
  return {landscape(ctx){battlements(ctx);scenes[place](ctx);doors(ctx);banks(ctx)}};
 }});
 return makeLand(art,board,{...look,paving,workshop:async()=>({landscape(ctx){
  battlements(ctx);timber(ctx);towers(ctx);courtyard(ctx);orchard(ctx);banks(ctx);
 }})});
}
