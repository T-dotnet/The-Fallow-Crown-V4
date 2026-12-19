import {outerBanks} from './road-biomes.mjs';
import {ledge,ribbon} from './road-inlay.mjs';
import {leaf} from './garden.mjs';
// Five separate dioramas share the carving and tile conventions. All world
// coordinates come from the same boards as picking, range and movement.
import {Forge,PI,TAU,rng,cos,sin,tint,blend,add,sub,dot,arc,lerp,shift,spin,METAL,GLOW,WOOD,GLAZE,CLOTH,LEAF,FOAM,gold,gilt,brass,ink,ivory} from './forge.mjs';
import {slab,dressFace,crag,arch,local,strut,stamp,cord,tassels,lantern,star,inlay,rush,lily,oak,chalk,basalt,flowers} from './road-craft.mjs';
import {axes} from './director.mjs';

const stoneWork={
 ford:{tops:['708066','817e63','8a8872','82786a','6a7462','647360'],edge:['5f5c46','675d45','424c41','675747','605b50'],leaf:['df7d22','eb5f25','dfba51','a9320f'],shade:'1b4755',accent:'7ddccc',sun:'f5ba66',seed:369},
 ferry:{tops:['434f63','31495d','455f6a','5b7376','4a585c'],edge:['30505b','39445c','484d63','584944'],leaf:['659778','cc4933','c68f3f'],shade:'132f53',accent:'68b6ec',sun:'ffc178',seed:188},
 archive:{tops:['a3a9bc','a4b9bf','a4bdc8','a8aeca','89a3b4'],edge:['4b667a','4b7088','577695','355371'],leaf:['bad9ef','f1c276','9acece'],shade:'193859',accent:'78eaff',sun:'fcb258',seed:297},
 kiln:{tops:['8d5342','915442','814533','835b53','865f54','ab6750'],edge:['432e32','4d3236','5f3734','543939'],leaf:['af3218','c35318','cf6b24'],shade:'164055',accent:'5fdfd4',sun:'ff8733',seed:541},
 gate:{tops:['696574','666173','776e70','656571','70656a'],edge:['373843','3f434e','4d4350','4a3e48'],leaf:['df522b','b22623','e07334'],shade:'461e30',accent:'b4dfdf',sun:'ffd168',seed:458}
};
function span(m,r,p,edge,planks=7){
 const P=local(p);
 for(let i=0;i<planks;i++){
  const q=P((i+.5)/planks-.5,r(-.012,.011),r(-.024,.024));
  m.box(q,[1/planks-.004,.094,r(.957,1.052)],r.pick(oak),WOOD,r(-.016,.016));
  for(const z of [-.383,.383])m.box(shift(q,0,.048,z),[.034,.012,.034],brass,METAL,.24);
 }
 for(const s of [-1,1]){
  const a=P(-.5,-.05,s*.48),b=P(.5,-.05,s*.48);
  strut(m,a,b,.056,'704626',WOOD);
  for(const c of edge?[a,b]:[a]){
   m.rod(shift(c,0,-.441),shift(c,0,.475),.065,.054,'664529',WOOD);
   for(const v of [.29,.333,.369])m.rod(shift(c,0,v),shift(c,0,v+.028),.071,.067,'b58957',CLOTH,7);
   m.rod(shift(c,0,.474),shift(c,0,.511),.063,.043,gold,METAL);
  }
  cord(m,shift(a,0,.325),shift(b,0,.325),.017,.084,'c09b6d');
 }
}
function terrace(ctx,t){
 const {board,base:m,r,palette:k}=ctx;
 const {cell,point,near,stair}=board;
 const p=point(t.id);
 if(t.kind==='~')return;
 if(t.kind==='='){span(m,r,p,cell(near(t.id,1,0))?.kind!=='=');return}
 m.box(shift(p,0,-t.y*.5-.24),[.998,t.y+.22,.998],r.pick(k.edge));
 const tile=r.pick(k.tops),timber=board.id==='ferry'&&t.level===1;
 if(timber){
  const turn=near(t.id,1,0)&&near(t.id,-1,0)?PI*.5:0;
  for(let i=0;i<5;i++){
   const q=add(p,spin([i*.198-.395,-.075,0],turn));
   m.box(q,[.193,.148,.994],r.pick(['795a43','614638','795040','664d41','664133']),WOOD,turn);
   for(const s of [-1,1])m.box(add(q,spin([0,.076,s*.369],turn)),[.032,.009,.032],brass,METAL);
  }
 }else{
  const head=m.tags.length;
  slab(m,r,p,.998,.998,.157,tile);
  dressFace(m,head,p);
  for(let i=0;i<6;i++){
   const q=shift(p,r(-.42,.42),.006,r(-.42,.42)),a=r(0,6.28);
   m.tri(q,arc(q,a,r(.013,.094)),arc(q,a+.44,.025),i===0?gold:tint(tile,r(.49,1.31)),i===0?METAL:0);
  }
 }
 if(['+','!','*'].includes(t.kind))inlay(m,p,k.shade,t.kind==='+'?k.accent:k.sun,t.kind);
 if(t.kind==='^'){
  m.ring(shift(p,0,.009),.224,.242,brass,METAL,8);
  star(m,shift(p,0,.013),.184,gold,8,'xz');
 }
 if(t.kind==='%'){
  for(const s of [-1,1])slab(m,r,shift(p,s*.31,.24,-.31),.29,.34,.25,r.pick(chalk),.077*s);
 }
 if(t.kind==='r')for(const s of [-1,1])rush(m,r,shift(p,s*.37,.01,-.281),r(.3,.55),14,board.id==='ford'||board.id==='ferry');
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const other=cell(near(t.id,dx,dz)),yaw=Math.atan2(dx,dz),P=local(p,yaw);
  if(other&&other.y>=t.y-.31)continue;
  const h=t.y-(other?.y||0);
  if(other&&stair(other.id,t.id)){
   const n=Math.max(3,Math.round(h/.121));
   for(let j=1;j<n;j++){
    const y=-j*h/n,z=.51+(j-.5)*.514/n;
    slab(m,r,P(0,y,z),.91,.54/n,.208,r.pick(board.id==='archive'?k.tops:chalk),yaw,.014);
    m.box(P(0,y-.012,z+.27/n),[.84,.023,.012],j%3===0?gilt:'cab28c',METAL,yaw);
    for(const s of [-1,1])slab(m,r,P(.437*s,y+.04,z),.089,.514/n,.25,r.pick(k.edge),yaw,.012);
   }
   continue;
  }
  if(!other||other.kind==='~'||h>.59){
   const natural=board.id==='ford';
   if(h>1.085&&!natural&&(t.row+t.col)%2===0){
    stamp(m,P(0,0,.507),yaw,1,a=>{
     a.box([0,-h/2,0],[.947,h+.08,.117],r.pick(k.edge));
     a.box([0,-h*.5,.078],[.66,h-.28,.043],k.shade,GLAZE);
     arch(a,r,[0,-.549,.129],.303,.383,0,PI,.074,gold,METAL,11);
     for(const side of [-.347,.347])a.box([side,-h*.52-.242,.104],[.067,h-.41,.066],gold,METAL);
     star(a,[0,-.655,.119],.215,gilt);
     strut(a,[0,-.66,.116],[0,-h+.16,.116],.016,gold);
    });
   }else{
    for(let i=0;i<3;i++)for(let j=0;j<Math.ceil(h/.577);j++){
     const x=(i-1)*.319+r(-.054,.054);
     const q=P(x,-.097-j*.57,.482+r(0,.039));
     if(natural)(q[1]>.04?ledge:crag)(m,r,q,.49,.42,.677,r.pick(k.edge),i===1);
     else slab(m,r,q,.365,.235,.655,r.pick(k.edge),yaw+r(-.088,.088),.051);
    }
   }
   if(!natural||t.level>=3)ribbon(m,P,k);
   if(!other&&r()<.32&&h>.73)tassels(m,r,P(0,0,.66),h*.77,k.leaf,3,yaw);
   if(!other&&r()<.58){
    const q=P(r(-.38,.38),-t.y+r(-.047,.159),r(.728,.879));
    crag(m,r,q,.5,.5,.501,r.pick(k.edge));
    if(natural||timber)rush(m,r,q,.442,14,natural);
   }
  }
 }
}
function shoreline(ctx){
 const {board,base:m,r,palette:k}=ctx;
 const leafy=['ford','ferry'].includes(board.id);
 for(let j=0;j<335;j++){
  const tile=r.pick(board.field);
  if(tile.kind==='~'||tile.kind==='=')continue;
  const p=board.point(tile.id),q=shift(p,r(-.439,.439),.01,r(-.44,.44));
  const size=r(.014,.053),a=r(0,6.28),c=r.pick(k.leaf);
  if(board.id==='ford'){
   // Fallen leaves stay put. Keep the centre of the stone and the seals open.
   if(tile.kind!=='.'||Math.max(Math.abs(q[0]-p[0]),Math.abs(q[2]-p[2]))<.227)continue;
   const at=lerp(p,q,.86);
   leaf(m,arc(at,a,-size),arc(at,a,1.69*size,.003),.64*size,PI+.15*sin(a),c,GLAZE);
  }else m.tri(arc(q,a,size*1.72),arc(q,a+2.32,size),arc(q,a+3.99,size),c,LEAF);
 }
 if(leafy)for(let i=0;i<115;i++){
  const t=r(0,TAU),d=r(4.29,6.91),p=[cos(t)*d,.018,sin(t)*d*.78+.61];
  if(board.cell(board.coords(Math.round(p[0])+5,Math.round(p[2])+3)))continue;
  if(i<58)lily(m,r,p,r(.069,.213));else rush(m,r,p,r(.207,.65),9,board.id==='ford');
 }
}
export function buildRoad(art,board,decorate){
 const r=rng(stoneWork[board.id].seed),base=new Forge(),props=[],updates=[];
 const ctx={art,board,r,base,palette:stoneWork[board.id],
  prop(p,radius,callback){
   const m=new Forge();callback(m);
   const mesh=m.bake(art.solids,art.paint);
   props.push({p,radius,mesh});return mesh;
  },animate(fn){updates.push(fn)}
 };
 for(const t of board.field)terrace(ctx,t);
 shoreline(ctx);decorate(ctx);outerBanks(ctx);
 const floor=base.bake(art.solids,art.paint);
 const lamps={ford:[3.92,1.93,-1.62],ferry:[-4.45,1.83,-2.61],archive:[.7,2.52,-2.5],kiln:[2.94,3.8,-2.99],gate:[.93,2.78,-1.81]};
 function tick(time,view,reduce,state){
  const {toward,right}=axes(view.yaw,view.pitch);
  const close=view.span<5.64;
  let active='';
  for(const {mesh,p,radius} of props){
   const delta=sub(p,view.look),dist=dot(toward,delta);
   const blocks=Math.abs(dot(right,delta))<radius+view.span*(close?.35:.31);
   mesh.visible=!(blocks&&dist>(close?.38:Math.max(1.48,4.27-radius))&&view.pitch<1.17);
  }
  for(const fn of updates)fn(reduce?2.16:time,view,reduce,state);
  for(const {mesh} of props)active+=+mesh.visible;
  art.u.flame.value.set(...lamps[board.id]);
  art.u.beacon.value=(board.id==='kiln'?1.48:.76)+.09*sin(time*4);
  return active;
 }
 return {floor,tick,props};
}
