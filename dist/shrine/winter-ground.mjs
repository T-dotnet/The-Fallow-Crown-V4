// Snowline, fieldstone, suspension spans and treads. The top of a playing
// square is flat, even where an outcrop splinters below it. The glazes stop
// short of the height of the selection mesh and the spell surfaces.
import {PI,TAU,sin,shift,arc,lerp,tint,blend,METAL,WOOD,STONE,GLAZE,LEAF,gold,gilt,brass,ivory,ink} from './forge.mjs';
import {slab,dressFace,crag,star,inlay,rush,local,strut,cord,oak} from './road-craft.mjs';
import {leaf} from './garden.mjs';

const both=[-1,1];
const snowy=k=>[6,9,10,12,15].includes(k.climate);
const snowyRim=['aec6df','e1e9fa','cddbee','d8e6e9'];
const snow='d4e4ee';
const stone=['c6af8a','d5c198','bca890','989696'];
const directions=[[1,0],[0,-1],[-1,0],[0,1]];

// A broken run of steeply inclined beds with undercut shoulders. Brush
// strokes follow the actual inclined faces far down into the blue shade.
function fault(m,r,P,k,h,depth,shelf){
 const rows=[],snowline=[],d=r(-.14,.11),n=5;
 for(let j=0;j<=n;j++){
  const x=j===0?-.51:j===n?.51:(j/n-.5)+r(-.069,.068);
  const a=r(.031,.28),b=r(.41,.84),z=r(.06,.68)*depth;
  const row=[P(x,-.073,.45),P(x,-.093,.486+z*.54),P(x+d*a,-.09-a*h,.49+z),
   P(x+d*b,-b*h-.08,.5+depth*r(.1,.85)),P(x+d,-h-.21,.47+depth*r(.05,1))];
  if(shelf){
   // Roll the snow forward over a blue ice lens. The inner seam bites
   // into the slab's bevel, below every walkable face and its inlay.
   const rim=.518+z*.893,fall=.039+.104*a;
   row[0]=P(x,-.024,.483);
   row[1]=P(x,-fall,rim);
   row[2]=P(x+d*a,-Math.max(.191,.09+a*h),.49+z);
   const lip=P(x,-fall-.041-.14*a,rim-.018);
   snowline.push({lip,tip:P(x+d*.138,-.135-h*(.153+.63*a),rim+.061),fold:P(x,-fall-.032,rim+.022)});
  }
  rows.push(row);
 }
 for(let i=0;i<n;i++){
  const A=rows[i],B=rows[i+1],c=r.pick(k.edges);
  for(let j=0;j<4;j++){
   const glaze=shelf&&j===1;
   const u=glaze?snowline[i].lip:A[j],v=glaze?snowline[i+1].lip:B[j];
   const upper=j===0&&shelf?shelf:glaze?blend(c,'62b4d5',.64):tint(c,[1.36,1.12,.91,.72][j]);
   if(glaze)m.quad(A[1],B[1],v,u,i%2?'b7d8e9':'def0eb',GLAZE);
   m.tri(u,v,B[j+1],upper);
   m.tri(u,B[j+1],A[j+1],tint(upper,r(.73,1.13)));
   if((j===1||j===2)&&r()<.72){
    const edge=lerp(u,v,r(.041,.15));
    const offset=q=>shift(q,0,.007);
    m.tri(offset(u),offset(edge),offset(lerp(A[j+1],B[j+1],.13)),r()<.29?gold:tint(c,1.49),GLAZE);
   }
  }
  if(shelf&&i%2&&(depth>.19||h>.69)){
   // Broken, unequal pendants share a submerged root with the shelf.
   const {tip,fold,lip}=snowline[i],left=lerp(A[1],rows[i-1][1],.234),right=lerp(A[1],B[1],.361);
   m.tri(left,fold,tip,'e6f7ef',GLAZE);
   m.tri(fold,right,tip,'81bbd2',GLAZE);
   m.tri(right,lip,tip,'4676a4',GLAZE);
   m.tri(lip,left,tip,'6c98af',GLAZE);
  }else if(i%2&&depth>.19){
   const b=lerp(A[1],A[2],.087);
   m.rod(b,lerp(A[2],A[3],.48),.016,0,k.lining,GLAZE,3,false);
  }
 }
}
function cornice(m,P,k,id){
 const marble=id==='letter';
 const band=(l,w,y,c,mat=METAL)=>m.quad(P(-.5,y,l),P(.5,y,l),P(.5,y,l+w),P(-.5,y,l+w),c,mat);
 band(.397,.098,.006,k.ink,GLAZE);
 band(.39,.016,.009,gold);
 band(.479,.019,.009,gilt);
 for(let i=0;i<5;i++){
  const x=(i-2)*.2;
  m.quad(P(x-.052,.009,.443),P(x,.009,.415),P(x+.052,.009,.443),P(x,.009,.47),i%2?gold:k.lining,METAL);
 }
 if(marble)m.box(P(0,-.076,.495),[.024,.033,.024],brass,METAL);
}
function stairway(m,r,P,k,h,a){
 const n=Math.max(3,Math.round(h/.148));
 const treads=k.climate===11?stone:k.tops;
 for(let j=1;j<n;j++){
  const y=-j*h/n,z=.497+(j-.48)*.526/n,w=.533/n;
  const c=r.pick(treads);
  m.box(P(0,y-.103,z),[.898,.204,w],c,STONE,a);
  // The tread edge is two visible folds, with a worn bevel over a
  // recessed riser. Omit the former hidden back and sides of the strip.
  const lip=(x,drop,reach)=>P(x,y-drop,z+w*.5+reach);
  const L=lip(-.448,.016,.012),R=lip(.448,.016,.012);
  m.quad(lip(-.448,.002,-.012),lip(.448,.002,-.012),R,L,j%3===0?gold:k.lining,GLAZE);
  m.quad(L,R,lip(.448,.043,.003),lip(-.448,.043,.003),tint(c,.72),STONE);
  for(const s of both)m.box(P(s*.445,y-.07,z),[.096,.224,w],r.pick(k.edges),STONE,a);
 }
 for(const s of both)strut(m,P(.443*s,.021,.5),P(.443*s,.021-h,1.023),.013,gilt,METAL,4);
}

function span(ctx,t,high){
 const {board,base:m,r,k}=ctx,p=board.point(t.id),P=local(p);
 const masonry=board.id==='letter'&&!high;
 const n=masonry?4:6,y=high?-.059:-.014;
 for(let i=0;i<n;i++){
  const q=P((i+.5)/n-.5,y+r(-.004,.003),r(-.014,.014));
  m.box(q,[1/n-.007,.114,r(.941,.991)],r.pick(masonry?stone:oak),masonry?STONE:WOOD,r(-.012,.012));
  for(const s of both)m.box(shift(q,0,.057,s*.374),[.029,.011,.029],brass,METAL,.32);
 }
 for(const s of both){
  const outside=!board.cell(board.near(t.id,0,s)),z=s*.467;
  strut(m,P(-.5,y-.029,z),P(.5,y-.029,z),.059,masonry?gold:'4e3221',masonry?METAL:WOOD);
  if(high&&!outside)continue;
  if(masonry){
   m.box(P(0,.098,z),[.99,.092,.073],r.pick(stone));
   m.box(P(0,.144,z),[.98,.017,.056],gold,METAL);
  }
  for(const dx of both){
   const id=board.near(t.id,dx,0);
   if(dx===1&&(board.cell(id)?.kind==='='||board.bridges.includes(id)))continue;
   const h=high?.399:masonry?.214:.296;
   const q=P(.5*dx,h,z);
   m.rod(P(.5*dx,high?-.227:-.296,z),q,.049,.043,masonry?ivory:r.pick(oak),masonry?STONE:WOOD,6);
   m.rod(shift(q,0,-.07),q,.054,.062,brass,METAL,6);
   m.rod(q,shift(q,0,.049),.065,0,gilt,METAL,6);
  }
  if(!masonry)cord(m,P(-.5,high?.361:.258,z),P(.5,high?.361:.258,z),.019,.089,'bf9156');
 }
}
function hanging(ctx){
 const {board,base:m,k}=ctx;
 for(const id of board.bridges){
  if(board.bridges.includes(board.near(id,-1,0)))continue;
  let end=id;
  while(board.bridges.includes(board.near(end,1,0)))end=board.near(end,1,0);
  const a=board.point(id),b=board.point(end);
  if(a[0]===b[0])continue;
  for(const s of both){
   const A=shift(a,-.516,0,s*.479),B=shift(b,.516,0,s*.479);
   const rope=x=>shift(lerp(A,B,x),0,-.18-.48*sin(PI*x));
   const path=Array.from({length:17},(_,j)=>rope(j/16));
   m.tube(path,.04,'81502d',WOOD,5);
   m.tube(path.map(p=>shift(p,0,.019,.009*s)),.022,gold,METAL,4);
   for(let j=1;j<16;j++){
    const q=rope(j/16);
    strut(m,q,shift(lerp(A,B,j/16),0,-.073),j%2?.013:.022,j%2?'81522e':brass,WOOD,4);
    if(!(j%4)){
     m.rod(q,shift(q,0,-.13),.04,.071,gold,METAL,6);
     m.rod(shift(q,0,-.13),shift(q,0,-.17),.043,0,k.lining,GLAZE,5);
    }
   }
  }
 }
}

// Crops bend on the same wind field as the trees. The fans are broken
// open, leaving a clear centre for a figure on a flammable cell.
export function cereal(m,r,p,h,density=14){
 for(let i=0;i<density;i++){
  const a=r(0,TAU),foot=arc(p,a,r(.02,.21)),height=h*r(.64,1.14);
  const c=r.pick(['d9961c','edaa39','af6b10','eb8319','ffcc42']);
  const mid=arc(foot,a,r(.04,.11),height*.65);
  const top=shift(mid,r(-.049,.14),.28*height,r(-.021,.063));
  m.tri(shift(foot,-.011),shift(foot,.011),top,'be7d1a',LEAF);
  m.tri(foot,shift(mid,-.026),arc(mid,a,.15,.113),tint(c,.87),LEAF);
  m.tri(mid,shift(lerp(mid,top,.4),-.039),top,c,LEAF);
  m.tri(mid,shift(lerp(mid,top,.4),.039),top,blend(c,'fff2a1',.36),LEAF);
  m.tri(shift(top,-.013),shift(top,.013),shift(top,.037,height*.13,.023),'ffcf53',LEAF);
 }
}
function groundCover(ctx,p){
 const {board,base:m,r,k}=ctx;
 for(const side of both){
  const q=shift(p,side*.351,.011,r(-.314,-.223));
  if(board.id==='furrow')cereal(m,r,q,r(.42,.64),16);
  else if(['orchard','honey','letter','rope','gorge'].includes(board.id)){
   const green=['honey','letter'].includes(board.id);
   for(let i=0;i<11;i++){
    const a=TAU*i/11,u=arc(q,a,.098);
    leaf(m,u,arc(u,a,r(.076,.166),r(.081,.262)),r(.029,.069),r(-.78,.78),
     green?r.pick(['4d773f','63843d','7e8e34','377247']):r.pick(k.flakes));
   }
   if(green)for(let i=0;i<5;i++){
    const a=TAU*i/5;
    m.tri(shift(q,0,.262),arc(q,a,.092,.289),arc(q,a+.7,.08,.314),i%2?'ffe2b7':'e68459',LEAF);
   }
  }else rush(m,r,q,r(.227,.371),12);
 }
}
// A pair of split ears of barley below the House of Measures. Each
// tessera ends on its own stone, including where a camera cut removes
// part of the scroll. Keep the inlay below both grit and spell marks.
function measure(m,p,id){
 const P=(x,z,y=.0016)=>shift(p,x,y,z);
 const bronze='9e7340',azure='375369',jade='497370',cream='e5c992';
 if(id==='H4'){
  for(const sign of both){
   const at=(i,w,h)=>P(sign*i*.077,.352-.068*(i/6)**2+w,h);
   for(let i=0;i<6;i++){
    m.quad(at(i,-.039),at(i,.038),at(i+1,.038),at(i+1,-.039),i%2?azure:jade);
    m.quad(at(i,-.009,.003),at(i,.009,.003),at(i+1,.009,.003),at(i+1,-.009,.003),cream,METAL);
   }
   m.tri(P(0,.356,.004),P(.182*sign,.253,.004),P(.082*sign,.366,.004),bronze,METAL);
  }
  return;
 }
 const side=id[0]==='G'?1:-1,upper=id[1]==='3';
 const at=(i,w=0,h=.0016)=>{
  const t=(i+(upper?12:0))/24;
  return P(side*(.444-1.51*t+.79*t*t+w),upper?.464-i*.076:.279-i*.062,h);
 };
 for(let i=0;i<12;i++){
  m.quad(at(i,-.037),at(i,.037),at(i+1,.037),at(i+1,-.037),i%2?azure:jade);
  m.quad(at(i,-.013,.003),at(i,.013,.003),at(i+1,.013,.003),at(i+1,-.013,.003),i%3?cream:bronze,METAL);
 }
 for(const s of both){
  if(upper)for(let i=0;i<10;i+=2){
   const root=at(i,.016*s,.003),tip=at(i+2.81,s*(.231-.009*i),.003);
   const ridge=at(i+1.41,.114*s,.004);
   m.tri(root,at(i+.92,s*.161,.003),tip,azure);
   m.tri(root,ridge,tip,i%4?gold:bronze,METAL);
   m.tri(root,at(i+1.61,.059*s,.003),ridge,cream,METAL);
  }else{
   const a=at(2),b=at(6,s*.17),c=at(6,s*.263),d=at(11,s*.256);
   m.quad(a,b,d,c,s<0?azure:jade);
   m.tri(shift(a,0,.002),shift(b,0,.002),shift(d,0,.002),bronze,METAL);
  }
 }
}
function flagstone(ctx,t){
 const {board,base:m,r,k}=ctx,p=board.point(t.id),id=board.id;
 if(t.kind==='~')return;
 if(t.kind==='='||board.bridges.includes(t.id)){span(ctx,t,t.kind!=='=');return}
 m.box(shift(p,0,-t.y*.5-.158),[.991,t.y+.048,.992],r.pick(k.edges));
 const c=r.pick(k.tops),formal=id==='letter',brick=id==='mill',head=m.tags.length;
 if(brick){
  // Offset bonds on the river brick. Keep the step between legal tiles.
  for(let i=0;i<3;i++){
   const long=(i+t.row)%2===0;
   for(const [x,w] of long?[[0,.99]]:[[-.25,.49],[.25,.49]]){
    m.box(shift(p,x,-.088,(i-1)/3),[w,.176,.324],blend(c,r.pick(k.tops),.43));
   }
  }
 }else{
  slab(m,r,p,.997,.997,.151,c,0,formal?.037:.071);
  if(formal){
   for(const dx of both)for(const dz of both){
    const q=shift(p,.433*dx,.006,.433*dz);
    m.tri(q,shift(q,-.134*dx),shift(q,0,0,-.134*dz),k.ink,GLAZE);
    m.tri(q,shift(q,-.079*dx),shift(q,0,0,-.079*dz),gold,METAL);
   }
  }
 }
 dressFace(m,head,p);
 if(id==='scales'&&['G3','I3','G4','H4','I4'].includes(t.id))measure(m,p,t.id);
 for(let j=0;j<(formal?3:12);j++){
  const q=shift(p,r(-.427,.427),.006,r(-.44,.44)),a=r(0,TAU),w=r(.019,.094);
  m.tri(arc(q,a,w),arc(q,a+1.18,w*.31),arc(q,a+3.26,w*.51),j===0?gold:j<4?r.pick(k.flakes):tint(c,r(.51,1.24)),j===0?METAL:GLAZE);
 }
 if(['+','!','*'].includes(t.kind))inlay(m,p,k.ink,t.kind==='+'?'59ecf6':'ffcc5e',t.kind);
 if(t.kind==='^'){
  m.ring(shift(p,0,.01),.19,.228,k.ink,GLAZE,8);
  m.ring(shift(p,0,.013),.224,.244,gold,METAL,8);
  star(m,shift(p,0,.015),.192,gilt,8,'xz');
 }
 if(t.kind==='r')groundCover(ctx,p);
 if(t.kind==='%'){
  for(const s of both){
   const q=shift(p,s*.335,.289,-.318);
   slab(m,r,q,.289,.294,.31,r.pick(k.edges),s*.098,.03);
   slab(m,r,shift(q,0,.031),.313,.319,.074,snowy(k)?snow:ivory,s*.098,.049);
   m.box(shift(q,0,-.088),[.302,.041,.311],gold,METAL,s*.098);
  }
 }
 for(const [dx,dz] of directions){
  const other=board.cell(board.near(t.id,dx,dz));
  const h=t.y-(other?.y||0);
  if(h<.29)continue;
  const yaw=Math.atan2(dx,dz),P=local(p,yaw);
  if(other&&board.stair(other.id,t.id)){stairway(m,r,P,k,h,yaw);continue}
  const cliff=!other||other.kind==='~'||h>.59;
  if(!cliff)continue;
  const snowCap=snowy(k)&&r()<.76;
  if(formal||brick&&other){
   const n=Math.ceil(h/.39);
   for(let j=0;j<n;j++)m.box(P(0,-.14-(j+.48)*h/n,.456),[.983,h/n-.011,.154],r.pick(k.edges),STONE,yaw);
   if(formal){
    m.box(P(0,-.12,.503),[.994,.121,.11],ivory,STONE,yaw);
    m.box(P(0,-.197,.534),[.997,.035,.057],gold,METAL,yaw);
   }
  }else fault(m,r,P,k,h,other?.156:.511,snowCap?r.pick(snowyRim):null);
  if(formal||h>.593||brick||!other&&id==='scales')cornice(m,P,k,id);
  if(!other&&r()<.72){
   const q=P(r(-.38,.38),-t.y+r(.026,.242),r(.788,.983)),w=r(.318,.821);
   crag(m,r,q,w,w*.87,.614,r.pick(k.edges));
   if(snowCap&&r()<.81)crag(m,r,shift(q,0,.019),w*.856,w*.762,.062,r.pick(snowyRim));
   else if(!snowy(k)&&!formal&&r()<.71)rush(m,r,q,r(.213,.433),8,id==='honey');
  }
 }
}
export function carve(ctx){
 for(const t of ctx.board.field){
  const first=ctx.base.tags.length;
  flagstone(ctx,t);
  const height=t.kind==='%'?.323:t.kind==='r'?.372:ctx.board.bridges.includes(t.id)?.42:0;
  ctx.section(first,[t.x,t.y+height,t.z],.54,.54,t.id);
 }
 hanging(ctx);
}
