// One masonry batch for all fixed surfaces and one movable deck per timber
// square. A tiny mitred lip catches the edge light without obscuring picks.
import {TAU,PI,arc,shift,sin,tint,blend,smooth,STONE,METAL,WOOD,GLAZE,GLOW,CLOTH,LEAF,
 gold,gilt,brass,ink} from '../shrine/forge.mjs';
import {local,slab,dressFace,star,strut,oak,inlay,cord,rush} from '../shrine/road-craft.mjs';

const sides=[-1,1],edges=[[0,1],[1,0],[0,-1],[-1,0]];
function span(ctx,tile){
 const {r,base:m,board,make,updates}=ctx;
 const vertical=[0,1].some(i=>board.bridges.includes(board.near(tile.id,0,i?1:-1)))&&
  !sides.some(sign=>board.bridges.includes(board.near(tile.id,sign,0)));
 const yaw=vertical?PI/2:0,P=local(tile.p,yaw);
 const plank=make('Timber · '+tile.id,tile.p,b=>{
  for(let i=0;i<6;i++){
   const x=(i+.5)/6-.5;
   b.box([x,-.054,r(-.009,.009)],[.159,.11,r(.944,.986)],r.pick(oak),WOOD,r(-.011,.011));
   for(const s of sides)b.box([x,.004,s*.392],[.027,.009,.027],i%2?gold:brass,METAL,.25);
  }
  for(const s of sides)b.box([0,-.105,s*.314],[1,.102,.079],'493029',WOOD);
 });
 plank.rotation.y=yaw;
 for(const sign of sides){
  const nb=board.cell(board.near(tile.id,vertical?sign:0,vertical?0:sign));
  if(nb&&nb.kind!=='water')continue;
  const post=(a,h)=>P(a*.5,h,sign*.469);
  cord(m,post(-1,.172),post(1,.172),.018,.066,'d9a668');
  for(const n of sides){
   const along=board.near(tile.id,vertical?0:n,vertical?-n:0);
   if(n>0&&board.bridges.includes(along))continue;
   strut(m,post(n,-tile.y-.147),post(n,.231),.045,'674022',WOOD,6);
   strut(m,post(n,.161),post(n,.217),.058,gold,METAL,6);
   m.rod(post(n,.217),post(n,.271),.058,0,gilt,METAL,6);
  }
 }
 updates.push((time,state,view,still,clip)=>{
  const e=clip?.event;
  let depth=+(state.broken??[]).includes(tile.id);
  if(e?.to===tile.id&&!still&&['break','repair'].includes(e.kind)){
   const k=smooth(.14,.81,clip.progress);
   depth=e.kind==='break'?k:1-k;
  }
  plank.position.y=tile.y-depth*(tile.y+.33);
  plank.rotation.z=sin(PI*depth)*.28;
  plank.visible=depth<1;
 });
}

function stairs(ctx,P,a,h){
 const {base:m,k,r}=ctx,n=Math.ceil(h/.163);
 for(let j=1;j<n;j++){
  const z=.498+.468*(j-.5)/(n-1),y=-j*h/n,d=.468/(n-1);
  m.box(P(0,y-.093,z),[.893,.185,d],r.pick(k.stone),STONE,a);
  const face=P(0,y-.027,z+d*.51);
  m.box(face,[.87,.035,.013],j%2===1?k.lacquer:brass,GLAZE,a);
  m.box(P(0,y-.012,z+d*.53),[.881,.014,.013],gilt,METAL,a);
 }
 for(const s of sides){
  strut(m,P(s*.439,-.022,.472),P(s*.439,-h,.99),.064,r.pick(k.wall),STONE,5);
  strut(m,P(s*.442,.026,.472),P(s*.442,.042-h,.99),.017,gilt,METAL,5);
 }
}
// The leaded border is unbroken at a cliff and absent at every stair.
// It can be read through the gold movement overlay and from the reverse.
function border(ctx,P,a,h,exposed){
 const {base:m,r,k}=ctx;
 const band=(z,w,y,c,mat)=>m.quad(P(-.472,y,z),P(.472,y,z),P(.472,y,z+w),P(-.472,y,z+w),c,mat);
 band(.408,.07,.005,k.lacquer,GLAZE);
 band(.399,.011,.009,gold,METAL);
 band(.477,.014,.008,gilt,METAL);
 for(let j=-3;j<=3;j++){
  const x=j*.132;
  m.quad(P(x-.04,.008,.445),P(x,.008,.416),P(x+.04,.008,.445),P(x,.008,.475),j%2?k.leaf:gold,METAL);
 }
 if(!exposed)return;
 const box=(x,y,w,d,c,mat=STONE,z=.502)=>m.box(P(x,y,z),[w,d,.039],c,mat,a);
 box(0,-.12,1,.048,brass,METAL);
 box(0,-.158,1,.049,r.pick(k.stone));
 const rows=Math.max(1,Math.round((h-.136)/.269)),rise=(h-.177)/rows;
 for(let j=0;j<rows;j++){
  const pieces=j%2===0?2:3;
  for(let i=0;i<pieces;i++){
   const x=(i+.5)/pieces-.5;
   box(x,-.177-rise*(j+.5),1/pieces-.007,rise-.008,r.pick(k.wall),STONE,.49+r(-.008,.01));
  }
 }
 if(h>.84){
  box(0,-.326,.312,.286,k.lacquer,GLAZE,.531);
  const p=(x,y)=>P(x,y-.325,.553);
  m.quad(p(0,.126),p(-.143,0),p(0,-.126),p(.143,0),gold,METAL);
  m.quad(p(0,.072),p(-.082,0),p(0,-.072),p(.082,0),k.lacquer,GLAZE);
 }
}
function pavement(ctx,tile){
 const {base:m,r,k,board}=ctx,{p,kind,id,x,y,z,col,row}=tile;
 const walls=r.pick(k.wall),colour=r.pick(k.stone);
 m.box([x,y*.5-.14,z],[.989,y+.049,.989],walls);
 if(board.id==='courier'||board.id==='salvage'){
  const roof=board.id==='courier';
  for(let i=0;i<5;i++){
   const q=shift(p,(i-2)*.198,-.079);
   m.box(q,[.192,.157,.99],r.pick(k.stone),roof?GLAZE:WOOD);
   if(roof)strut(m,shift(q,.085,.074,.491),shift(q,.085,.074,-.491),.023,tint(colour,1.15),GLAZE,5);
  }
 }else if(board.id==='dye'||board.id==='toll'){
  // Staggered courses are separate dressed stones. Project the wear
  // contour from each brick centre, leaving the game square unchanged.
  for(let j=0;j<3;j++){
   const n=(j+row)%2?1:2;
   for(let i=0;i<n;i++){
    const q=shift(p,(i+.5)/n-.5,0,(j-1)/3),start=m.tags.length;
    slab(m,r,q,1/n-.008,.328,.16,blend(colour,r.pick(k.stone),.61),0,.025);
    for(let v=start;v<m.tags.length;v++)if(m.norm[v*3+1]>.999){
     m.uv[2*v]=2+n*(m.pos[3*v]-q[0]);
     m.uv[2*v+1]=2+3*(m.pos[3*v+2]-q[2]);
    }
   }
  }
 }else{
  const start=m.tags.length;
  slab(m,r,p,.993,.993,.15,colour,0,.065);
  dressFace(m,start,p);
  // Small porphyry knots sit in the corners shared by four flagstones.
  if(['feast','witness','glass'].includes(board.id)){
   for(const dx of sides)for(const dz of sides){
    const corner=(a,b)=>shift(p,dx*a,.005,dz*b);
    m.tri(corner(.347,.468),corner(.468,.347),corner(.468,.468),k.lacquer,GLAZE);
    m.tri(corner(.404,.459),corner(.459,.404),corner(.459,.459),gold,METAL);
   }
  }
  if((row+col)%3===0&&kind==='stone'){
   m.ring(shift(p,0,.004),.086,.108,tint(colour,.61),GLAZE,8);
   star(m,shift(p,0,.006),.144,gilt,8,'xz');
  }
 }
 for(const [dx,dz] of edges){
  const near=board.cell(board.near(id,dx,dz)),a=Math.atan2(dx,dz),P=local(p,a);
  const height=y-(near?.y??-.11);
  if(height<.22)continue;
  // A low quay ends in two shallow treads where the stone meets the
  // water. Keep them clear of a breakable span and the centre of a cell.
  if(near&&board.stair(id,near.id))stairs(ctx,P,a,height);
  else if(near?.kind==='water'&&tile.links.includes(near.id)){
   for(const j of [1,2]){
    const depth=.129,mid=.498+depth*(j-.5),down=j*height/3;
    m.box(P(0,-down-.083,mid),[.756,.166,depth],k.stone[j],STONE,a);
    m.box(P(0,-down-.018,mid+depth*.506),[.758,.027,.017],j===1?brass:k.lacquer,GLAZE,a);
   }
  }
  else if(!near||!tile.links.includes(near.id))border(ctx,P,a,height,!near||height>.54);
 }
 if(kind==='beacon'||kind==='rune'){
  inlay(m,p,k.lacquer,kind==='rune'?'89f0db':k.leaf,tile.glyph);
 }else if(kind==='lookout'){
  m.ring(shift(p,0,.008),.327,.363,k.lacquer,GLAZE,16);
  star(m,shift(p,0,.011),.354,gilt,8,'xz');
 }else if(kind==='shelter'){
  for(const s of sides){
   m.box(shift(p,s*.382,.108,-.312),[.139,.224,.282],walls);
   m.box(shift(p,s*.382,.229,-.312),[.155,.028,.29],gold,METAL);
   m.box(shift(p,s*.382,.249,-.312),[.142,.013,.28],colour);
  }
  m.box(shift(p,0,.044,-.404),[.78,.08,.068],walls);
 }else if(kind==='reeds')cover(ctx,p);
}
function cover({board,r,base:m,k},p){
 if(board.id==='witness'){
  for(let j=0;j<5;j++){
   const q=shift(p,r(-.25,.25),.007*j+.009,r(-.25,.25));
   const theta=r(-.72,.72),P=local(q,theta);
   m.box(q,[.198,.009,.26],'eed4a9',CLOTH,theta);
   for(let i=0;i<5;i++)m.box(P(-.012,.005,i*.024-.078),[r(.064,.139),.002,.006],ink,GLAZE,theta);
   m.ring(P(.046,.006,.07),0,.022,'a12314',GLAZE,7);
  }
 }else if(board.id==='salvage'){
  for(let i=0;i<5;i++)m.ring(shift(p,-.213,.008+i*.005,-.17),.042+i*.032,.069+i*.032,'ce905c',WOOD,17);
 }else if(board.id==='feast'){
  for(let i=-5;i<=5;i++){
   const w=r(.276,.326);
   m.quad(shift(p,-w,.011,i*.051-.024),shift(p,w,.011,i*.051-.024),
    shift(p,w,.011,i*.051+.024),shift(p,-w,.011,i*.051+.024),r.pick(['ce8536','b87c36','e4ac52']),CLOTH);
  }
 }else{
  const green=['glass','hospice','cistern'].includes(board.id);
  for(const s of sides){
   const q=shift(p,s*.318,.011,r(-.312,-.194));
   rush(m,r,q,r(.165,.261),11,green);
   if(green)for(let j=0;j<9;j++){
    const angle=j*TAU/9;
    m.quad(q,arc(q,angle+.36,.128,.175),arc(q,angle,.189,.242),arc(q,angle-.36,.118,.16),
     j%3?k.leaf:'b53620',LEAF);
   }
  }
 }
}
export function pave(ctx){
 const {base:m,board,r,k}=ctx;
 for(const tile of board.cells){
  if(tile.kind==='bridge')span(ctx,tile);
  else if(tile.kind==='water'){
   const p=shift(tile.p,0,-.106);
   slab(m,r,p,.995,.995,.23,tint(k.stone[1],.66));
   for(let j=0;j<3;j++){
    const a=r(0,TAU),u=arc(p,a,.37,.124);
    m.tri(u,shift(u,.114,.01,.031),shift(u,.009,.013,.062),k.leaf,GLOW);
   }
  }else pavement(ctx,tile);
 }
}
