// Harrow Keep in stone and timber. The survey decides where every wall
// stands. This file only dresses it, so the scenery cannot block a tile.
import {TAU,PI,zero,shift,smooth,mix,sin,tint,STONE,METAL,GLAZE,GLOW,WOOD,CLOTH,gilt} from '../shrine/forge.mjs';
import {arch,pennon,chain,crag,strut,star,local} from '../shrine/road-craft.mjs';
import {banks,firepot} from '../lantern/land-tools.mjs';
import {incline} from '../lantern/land-road.mjs';
import {makeLand} from '../lantern/land.mjs';

const look={
 kind:'firebird',act:'Harrow Keep',dusk:.24,mist:.022,horizon:'55525f',sunrise:'e0a674',sky:'4a5a80',deep:'10283c',shoal:'2c6a72',
 stone:['7e858e','8a9099','747b85','939aa3','828993'],wall:['5b626d','666d78','515863','717883'],
 lacquer:'56606e',leaf:'c9d2dc',glow:'ffb84a',metal:'8a6a3c',skyDistance:20,flame:[0,1.9,3.5]
};
const red='9a1f22',oak=['5d3a26','6e462c','4d3022'],slate=['3d4660','47506c','343c54'],tiles=['7a3a2c','8a4634','6b3227'];
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
// Plain ground, one quiet colour for each part of the castle. GLAZE keeps
// the gold leaf that STONE takes in the smaller halls off these floors.
const grounds={bank:['59624c','5f6851','535c47'],camp:['6b6047','72674d'],yard:['5f646a','656a70','5a5f65'],
 walk:['868c94','8d939b'],keep:['7a7f8c','818693'],tower:['8f949f','969ba6'],pass:['585c62','5e6268']};
const ground=t=>t.row>=17?t.level>1?'camp':'bank':t.level<3?'pass':t.level===3?'yard':t.level===5?'walk':t.level===7?'keep':'tower';

function paving(ctx){
 const {board:b,base:m,r,k}=ctx;
 for(const t of b.cells){
  if(t.kind==='bridge')continue;
  const {p,x,y,z}=t,kind=ground(t),tone=r.pick(grounds[kind]);
  m.box([x,y*.5-.12,z],[.99,y+.04,.99],k.wall[0],STONE);
  if(kind==='yard'||kind==='pass'){
   // Four worn setts to a square.
   for(const u of [-1,1])for(const v of [-1,1])m.box(shift(p,u*.248,-.05,v*.248),[.484,.1,.484],tint(tone,r(.95,1.05)),GLAZE);
  }else m.box(shift(p,0,-.05),[kind==='bank'?1:.982,.1,kind==='bank'?1:.982],tone,GLAZE);
  if(kind==='bank')for(let i=0;i<3;i++){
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
   const a=Math.atan2(dx,dz),P=local(p,a);
   if(next&&b.stair(t.id,next.id)){incline({...ctx,k:{...k,lacquer:'4c535e'}},P,a,y-next.y,false);continue}
   face(ctx,t,P,a,h,!next);
  }
 }
}
// Coursed blocks, with windows and pilasters where a wall faces a yard.
function face({base:m,r,k},t,P,a,h,outer){
 if(t.row>=17){m.box(P(0,-h*.5-.03,.49),[1,h-.02,.05],'4a4436',STONE,a);return}
 m.box(P(0,-.13,.51),[1,.09,.08],k.stone[3],STONE,a);
 const rows=Math.max(1,Math.round((h-.17)/.32)),rise=(h-.17)/rows;
 for(let j=0;j<rows;j++){
  const n=j%2?2:3;
  for(let i=0;i<n;i++)m.box(P((i+.5)/n-.5,-.17-rise*(j+.5),.495),[1/n-.012,rise-.014,.05+r(0,.014)],r.pick(k.wall),STONE,a);
 }
 if(outer&&h>1.5){
  // The foot of the wall spreads into the moat. Every other square has a pier.
  m.box(P(0,-h+.22,.56),[1,.44,.16],k.wall[2],STONE,a);
  if((t.col+t.row)%2){
   m.box(P(0,-h*.5-.12,.6),[.3,h-.3,.22],r.pick(k.wall),STONE,a);
   m.box(P(0,-.32,.6),[.36,.09,.28],k.stone[3],STONE,a);
  }else if(h>1.9){
   m.box(P(0,-.95,.53),[.26,.7,.06],k.wall[2],STONE,a);
   m.box(P(0,-.95,.565),[.1,.5,.03],t.level>=7?k.glow:'171a24',t.level>=7?GLOW:STONE,a);
  }
 }else if(!outer&&h>.6&&h<.9&&t.level>=5){
  for(const s of [-.5,.5])m.box(P(s,-h*.5-.05,.54),[.12,h-.1,.1],k.stone[1],STONE,a);
  m.box(P(0,-.46,.53),[.3,.38,.05],k.wall[2],STONE,a);
  m.rod(P(0,-.29,.52),P(0,-.29,.565),.1,.1,k.glow,GLOW,10);
  m.box(P(0,-.42,.545),[.2,.26,.04],k.glow,GLOW,a);
  m.box(P(0,-.42,.57),[.025,.34,.02],k.wall[2],STONE,a);
 }
}
// Battlements stand on the open edge of each wall, tower and roof.
function battlements({board:b,base:m,r,k}){
 for(const t of b.cells){
  if(t.level<5||t.kind==='bridge')continue;
  for(const [dx,dz] of sides){
   const next=b.cell(b.near(t.id,dx,dz)),drop=t.level-(next?.level??0);
   if(next&&(t.links.includes(next.id)||next.kind==='bridge'||drop<(t.level>5?1:3)))continue;
   const a=Math.atan2(dx,dz),P=local(t.p,a);
   m.box(P(0,.06,.44),[1,.12,.13],r.pick(k.wall),STONE,a);
   for(const x of [-.32,.32]){
    m.box(P(x,.24,.44),[.34,.28,.15],r.pick(k.stone),STONE,a);
    m.box(P(x,.4,.44),[.38,.05,.19],k.stone[3],STONE,a);
   }
  }
 }
}
// A round tower built against the wall. The drum stays. The storey above it
// and the roof lift away whenever they would cover a square.
function roundTower({make,landmark,r,k},name,[x,z],w,top,rise,roof=2.2){
 make(name+' · drum',[x,-.12,z],m=>{
  m.lathe(zero,[[0,w*1.28],[.5,w*1.08],[top,w],[top+.02,w*1.16],[top+.3,w*1.16],[top+.3,0]],i=>i===3?k.stone[3]:k.wall[i%4],STONE,14);
  for(let j=1;j<top/.5;j++)m.ring([0,j*.5,0],w*1.01,w*1.07,k.wall[j%4],STONE,14);
  for(let i=0;i<8;i++){const a=i*TAU/8;m.box([w*1.06*sin(a),top+.42,w*1.06*Math.cos(a)],[.3,.26,.16],r.pick(k.stone),STONE,a)}
 });
 landmark(name+' · upper storey',[x,top+.1,z],m=>{
  m.lathe(zero,[[0,w*.86],[rise,w*.8],[rise+.12,w*1.08],[rise+.42,w*1.08]],i=>k.wall[(i+1)%4],STONE,14);
  for(let i=0;i<6;i++){const a=i*TAU/6;m.box([w*.84*sin(a),rise*.6,w*.84*Math.cos(a)],[.17,.46,.06],i%2?k.glow:'171a24',i%2?GLOW:STONE,a)}
  m.lathe([0,rise+.4,0],[[0,w*1.24],[.14,w*1.16],[roof,.03],[roof+.06,.01]],i=>slate[i%3],GLAZE,14);
  m.rod([0,rise+.4+roof,0],[0,rise+.95+roof,0],.03,.015,gilt,METAL,5);
  m.quad([0,rise+.9+roof,0],[.5,rise+.82+roof,.05],[.5,rise+.62+roof,.05],[0,rise+.55+roof,0],red,CLOTH);
 });
}
function towers(ctx){
 const {landmark,board:b,r,k}=ctx;
 for(const s of [-1,1]){
  roundTower(ctx,'Rear tower '+s,[s*12.75,-8.3],1.05,3.6,2.1,2.7);
  roundTower(ctx,'Wall tower '+s,[s*12.8,-2.9],.84,2.1,1.6);
  roundTower(ctx,'Yard tower '+s,[s*12.8,.6],.84,2.1,1.6);
  roundTower(ctx,'Front tower '+s,[s*12.7,4.65],1,2.9,1.7,2.4);
  roundTower(ctx,'Gate bastion '+s,[s*2.6,4.72],.66,2.9,1.2,1.9);
  roundTower(ctx,'Keep turret '+s,[s*5.4,-11.65],.85,4.2,2.6,2.5);
  roundTower(ctx,'Great turret '+s,[s*2.5,-11.75],.62,5.2,2.4,2.2);
 }
 // The great spire rises behind the keep, clear of every tile.
 landmark('Harrow Keep · great spire',[0,-.1,-12.75],m=>{
  m.lathe(zero,[[0,1.72],[.6,1.5],[8.4,1.34],[8.7,1.7],[9.3,1.7]],i=>k.wall[i%4],STONE,16);
  for(let j=1;j<16;j++)m.ring([0,j*.52,0],1.38,1.52,k.wall[j%4],STONE,16);
  for(let i=0;i<14;i++){const a=i*TAU/14;m.box([1.6*sin(a),9.48,1.6*Math.cos(a)],[.36,.4,.2],r.pick(k.stone),STONE,a)}
  m.lathe([0,9.2,0],[[0,1.42],[.2,1.5],[4,.05],[4.2,.01]],i=>slate[i%3],GLAZE,16);
  for(const y of [5.9,7.5])m.box([0,y,1.4],[.34,.8,.1],k.glow,GLOW);
  m.rod([0,13.2,0],[0,14,0],.04,.02,gilt,METAL,6);star(m,[0,14,0],.3,gilt,8);
 });
 for(const [id,s] of [['J13',-1],['Q13',1],['B4',-1],['Y4',1],['J1',-1],['Q1',1]]){
  const p=b.point(id);
  landmark('Harrow Keep · banner '+id,shift(p,s*.36,0,-.36),m=>pennon(m,r,zero,1.7,0,red));
 }
}
function timber({board:b,base:m,r,k}){
 for(const id of b.bridges){
  const p=b.point(id),east=id[0]<'I';
  for(let i=-2;i<=2;i++)m.box(shift(p,east?i*.2:0,-.05,east?0:i*.2),east?[.17,.09,.94]:[.94,.09,.17],r.pick(oak),GLAZE);
  if(!east)for(const s of [-1,1])strut(m,shift(p,s*.45,-.02,-.5),shift(p,s*.45,-.02,.5),.045,k.metal);
 }
 // The drawbridge hangs from the gate towers. Its doors stand open.
 for(const s of [-1,1]){
  chain(m,[s*.97,b.point('M17')[1],5.8],[s*1.25,2.35,4.1],.07);
  m.box([s*.95,1.2,3.6],[.08,1.5,.75],oak[1],WOOD);
  for(const y of [.8,1.6])m.box([s*.9,y,3.6],[.04,.08,.75],k.metal,METAL);
  // Long banners on both gate towers.
  m.box([s*1.75,1.75,4.12],[.42,1.35,.03],red,CLOTH);star(m,[s*1.75,1.9,4.15],.15,gilt,8);
 }
 // The siege tower straddles its own ramp and carries the boarding bridge.
 const [x,top,z]=b.point('T17');
 for(const dx of [-.56,.56]){
  for(const dz of [-1.4,.4])m.box([x+dx,top*.5+.35,z+dz],[.13,top+.7,.13],r.pick(oak),WOOD);
  for(const y of [.55,1.25,top+.6])m.box([x+dx,y,z-.5],[.1,.1,1.95],r.pick(oak),WOOD);
  strut(m,[x+dx,.2,z-1.4],[x+dx,top,z+.4],.05,oak[1],WOOD);
  strut(m,[x+dx,.2,z+.4],[x+dx,top,z-1.4],.05,oak[2],WOOD);
 }
}
function courtyard({make,board:b,base:m,r,k,updates}){
 const y=b.point('L10')[1];
 // A well fills the hole in the middle of the yard.
 m.box([0,y*.5-.1,-1],[2,y+.1,2],k.wall[1],STONE);
 make('Harrow Keep · well',[0,y,-1],m=>{
  m.lathe(zero,[[0,.82],[.42,.78],[.5,.86],[.58,.84],[.58,.6],[.2,.58]],i=>k.stone[i%5],STONE,12);
  m.lathe([0,.3,0],[[0,.6],[.02,.02]],'2f8a96',GLAZE,12);
  for(const s of [-1,1])m.box([s*.68,.8,0],[.1,.9,.1],oak[0],WOOD);
  m.rod([-.7,1.1,0],[.7,1.1,0],.06,.06,oak[1],WOOD,7);chain(m,[0,1.1,0],[0,.5,0],.04);
 });
 // Workshops lean on the side walls: a stable to the west, a smithy east.
 for(const s of [-1,1])make(s<0?'Harrow Keep · stable':'Harrow Keep · smithy',[s*9.5,y,0],m=>{
  m.box([0,-y*.5,0],[.99,y,2.99],k.wall[1],STONE);
  m.box([s*.4,.38,0],[.16,.76,2.94],k.wall[3],STONE);
  for(const z of [-1.4,-.47,.47,1.4])m.box([-s*.42,.24,z],[.1,.48,.1],oak[0],WOOD);
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){
   const u=-.56+j*.36,v=-1.5+i*3/9,h=.46+j*.13;
   m.quad([s*u,h,v],[s*u,h,v+.32],[s*(u+.39),h+.14,v+.32],[s*(u+.39),h+.14,v],r.pick(tiles),GLAZE);
  }
  if(s<0)for(const z of [-.9,0,.9])m.box([0,.13,z],[.5,.26,.5],'a88a4a',GLAZE);
  else{m.box([.05,.17,-.8],[.5,.34,.5],k.wall[0],STONE);m.box([.05,.36,-.8],[.34,.06,.34],k.glow,GLOW);m.box([-.05,.15,.5],[.4,.3,.22],'3a3f49',METAL)}
 });
 for(const id of ['L13','O13'])firepot(m,shift(b.point(id),id[0]==='L'?.36:-.36,0,-.36),.55);
 // The barred door at the back of the roof opens for whoever has the key.
 const p=b.point(b.goal);
 make('Barred door',shift(p,0,0,-.43),m=>{
  for(const s of [-1,1])m.box([s*.46,.82,0],[.15,1.64,.18],k.wall[1],STONE);
  arch(m,r,[0,1.5,0],.38,.55,0,PI,.2,k.stone,STONE,9);star(m,[0,2.12,.03],.15,gilt,8);
 });
 const leaf=make('Door leaf',shift(p,-.37,0,-.43),m=>{
  m.box([.37,.76,0],[.74,1.5,.09],oak[1],WOOD);
  for(const h of [.3,.76,1.2])m.box([.37,h,.055],[.74,.07,.03],k.metal,METAL);
  m.ring([.6,.74,.08],.05,.09,gilt,METAL,12,'xy');
 });
 updates.push((t,s,v,still,clip)=>{
  const from=+s.bells.includes(b.goal),to=+(clip?.event?.frame||s).bells.includes(b.goal);
  leaf.rotation.y=-1.75*(from===to?to:mix(from,to,smooth(.2,.7,clip?.progress??1)));
 });
}
export function buildLand(art,board){
 return makeLand(art,board,{...look,paving,workshop:async()=>({landscape(ctx){
  battlements(ctx);timber(ctx);towers(ctx);courtyard(ctx);banks(ctx);
 }})});
}
