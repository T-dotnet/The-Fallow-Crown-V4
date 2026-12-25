// Harrow Keep in stone and timber. The survey decides where every wall
// stands. This file only dresses it, so the scenery cannot block a tile.
import {TAU,PI,zero,shift,smooth,mix,sin,STONE,METAL,GLAZE,GLOW,WOOD,gilt} from '../shrine/forge.mjs';
import {arch,pennon,chain,strut,star,local} from '../shrine/road-craft.mjs';
import {banks,firepot} from '../lantern/land-tools.mjs';
import {makeLand} from '../lantern/land.mjs';

const look={
 kind:'firebird',act:'Harrow Keep',dusk:.3,mist:.03,horizon:'5a4a5c',sunrise:'f0a060',sky:'4a5a80',deep:'10283c',shoal:'2c6a72',
 stone:['a89c88','b8aa92','988e80','c2b498','a39682'],wall:['5f5a5c','6c6562','545157','746a62'],
 lacquer:'8c1f22',leaf:'ffd989',glow:'ffb84a',metal:'8a6a3c',skyDistance:20,flame:[0,1.9,3.5]
};
const oak=['5d3a26','6e462c','4d3022'],slate=['3d4660','47506c','343c54'];
const sides=[[1,0],[-1,0],[0,1],[0,-1]];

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
    m.box(P(x,.4,.44),[.38,.05,.19],k.wall[3],STONE,a);
   }
   // Slits and lit windows break up the tall faces below.
   if(drop<4||(t.col+t.row)%2)continue;
   const lit=t.level>=7&&(t.col+2*t.row)%3===0;
   m.box(P(0,-.95,.53),[.24,.62,.05],k.wall[2],STONE,a);
   m.box(P(0,-.95,.56),[.1,.46,.03],lit?k.glow:'171a24',lit?GLOW:STONE,a);
  }
 }
}
function timber({board:b,base:m,r,k}){
 for(const id of b.bridges){
  const p=b.point(id),east=id[0]<'I';
  for(let i=-2;i<=2;i++)m.box(shift(p,east?i*.2:0,-.05,east?0:i*.2),east?[.17,.09,.94]:[.94,.09,.17],r.pick(oak),WOOD);
  if(east)continue;
  for(const s of [-1,1])strut(m,shift(p,s*.45,-.02,-.5),shift(p,s*.45,-.02,.5),.045,k.metal);
 }
 // The drawbridge hangs from the gate towers.
 for(const [id,s] of [['M17',-1],['N17',1]])chain(m,shift(b.point(id),s*.47,0,.3),[s*1.3,2.45,3.1],.07);
 // The siege tower straddles its own ramp and carries the boarding bridge.
 const [x,,z]=b.point('T17'),top=b.point('T17')[1];
 for(const dx of [-.56,.56]){
  for(const dz of [-1.4,.4]){m.box([x+dx,top*.5+.35,z+dz],[.13,top+.7,.13],r.pick(oak),WOOD)}
  for(const y of [.55,1.25,top+.6])m.box([x+dx,y,z-.5],[.1,.1,1.95],r.pick(oak),WOOD);
  strut(m,[x+dx,.2,z-1.4],[x+dx,top,z+.4],.05,oak[1],WOOD);
  strut(m,[x+dx,.2,z+.4],[x+dx,top,z-1.4],.05,oak[2],WOOD);
 }
}
function towers({landmark,board:b,r,k}){
 // The great spire rises behind the keep, clear of every tile.
 landmark('Harrow Keep · great spire',[0,-.1,-12.45],m=>{
  m.lathe(zero,[[0,1.62],[.5,1.45],[7.2,1.3],[7.5,1.62],[8,1.62]],i=>i>1?k.wall[3]:k.wall[i%2],STONE,14);
  for(let j=1;j<7;j++)m.ring([0,j*1.05,0],1.36,1.48,k.stone[j%5],STONE,14);
  for(let i=0;i<14;i++){const a=i*TAU/14;m.box([1.52*sin(a),8.18,1.52*Math.cos(a)],[.36,.38,.2],r.pick(k.stone),STONE,a)}
  m.lathe([0,8,0],[[0,1.38],[.2,1.45],[3.9,.05],[4.1,.01]],i=>slate[i%3],GLAZE,14);
  for(const y of [4.4,6.3])m.box([0,y,1.38],[.34,.8,.1],k.glow,GLOW);
  m.rod([0,11.9,0],[0,12.8,0],.04,.02,gilt,METAL,6);star(m,[0,12.8,0],.3,gilt,8);
 });
 for(const s of [-1,1])landmark('Harrow Keep · turret '+s,[s*5.3,-.1,-11.5],m=>{
  m.lathe(zero,[[0,.95],[4.6,.78],[4.85,1],[5.2,1]],i=>k.wall[i%4],STONE,10);
  m.lathe([0,5.2,0],[[0,.98],[2.3,.02]],slate[1],GLAZE,10);
  m.box([0,3.9,.84],[.22,.55,.08],k.glow,GLOW);
  m.rod([0,7.4,0],[0,7.9,0],.03,.015,gilt,METAL,5);
 });
 // Banners at the back corner of each gate and corner tower.
 for(const [id,s] of [['J13',-1],['Q13',1],['B4',-1],['Y4',1],['J1',-1],['Q1',1]]){
  const p=b.point(id);
  if(p)landmark('Harrow Keep · banner '+id,shift(p,s*.36,0,-.36),m=>pennon(m,r,zero,1.7,0,k.lacquer));
 }
}
function courtyard({landmark,make,board:b,base:m,r,k,updates}){
 const y=b.point('L10')[1];
 // A well fills the hole in the middle of the yard.
 m.box([0,y*.5-.1,-1],[2,y+.06,2],k.wall[0],STONE);
 landmark('Harrow Keep · well',[0,y,-1],m=>{
  m.lathe(zero,[[0,.82],[.42,.78],[.5,.86],[.58,.84],[.58,.6],[.2,.58]],i=>k.stone[i%5],STONE,12);
  m.lathe([0,.3,0],[[0,.6],[.02,.02]],'2f8a96',GLAZE,12);
  for(const s of [-1,1])m.box([s*.68,.95,0],[.1,1.1,.1],oak[0],WOOD);
  m.rod([-.7,1.3,0],[.7,1.3,0],.06,.06,oak[1],WOOD,7);chain(m,[0,1.3,0],[0,.5,0],.04);
  for(const s of [-1,1])m.quad([-.9,1.5,s*.52],[.9,1.5,s*.52],[.9,1.9,0],[-.9,1.9,0],slate[s>0?1:0],GLAZE);
 });
 for(const id of ['L13','O13','L14','O14'])if(b.cell(id))firepot(m,shift(b.point(id),id[0]==='L'?.36:-.36,0,-.36),.55);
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
 return makeLand(art,board,{...look,workshop:async()=>({landscape(ctx){
  battlements(ctx);timber(ctx);towers(ctx);courtyard(ctx);banks(ctx);
 }})});
}
