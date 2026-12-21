// Enamel mountains with a white upper lip, a blue undercut and long,
// sharply folded faces. The same seed gives replay and live the same ridge.
import {PI,TAU,sin,cos,shift,arc,lerp,tint,METAL,WOOD,STONE,GLAZE,LEAF,gold} from './forge.mjs';

import {crag} from './road-craft.mjs';
import {dusk,rime} from './winter-trim.mjs';

export function tooth(m,r,p,w,h,stone=dusk,cap=rime){
 const n=8,a=r(0,.691),lean=r(-.48,.55)*w;
 const plan=Array.from({length:n},(_,i)=>[a+TAU*(i+r(-.176,.176))/n,r(.83,1.19)*w,r(-.147,.09)]);
 const line=(y,k,tooth=1)=>plan.map(([t,d,j])=>arc(shift(p,lean*y),t,d*k,(y+j*tooth)*h));
 const toe=line(-.166,1.16,.41),foot=line(.183,.904),knee=line(.39,.823),ledge=line(.535,.619),top=line(.94,.453,.69),lid=line(.964,.411,.61);
 const hue=r.pick(stone),ice=cap?r.pick(cap):tint(hue,1.36);
 for(const [a,b,u] of [[toe,foot,.64],[foot,knee,.77],[knee,ledge,.91],[ledge,top,1.19],[top,lid,1.41]]){
  m.join(a,b,i=>b===lid?ice:tint(i%2?hue:r.pick(stone),u*r(.67,1.186)));
 }
 m.fan(lid,ice,STONE,shift(p,lean,h*1.043));
 for(let j=0;j<n;j++){
  const i=(j+1)%n;
  if(j%2)m.tube([foot[j],knee[j],ledge[j],top[j]],[w*.007,w*.019,w*.008,w*.022],j%3?tint(hue,1.73):gold,METAL,3);
  const a=lerp(ledge[j],top[j],r(.221,.854));
  const b=arc(a,plan[j][0],w*.061);
  m.tri(top[j],b,lerp(top[j],top[i],r(.169,.432)),j%4?tint(hue,1.531):gold,STONE);
  if(cap&&r()<.61)m.rod(top[j],lerp(top[j],ledge[j],r(.081,.38)),.048*w,0,ice,GLAZE,4,false);
 }
}
export function spruce(m,r,p,h,w=h*.234,frost=true){
 const core=r.pick(['111e28','15242d','0f2623','173134','212933']);
 const light=r.pick(['23423f','315144','275754','28505c']);
 m.rod(shift(p,0,-.091),shift(p,0,h*.95),w*.129,.018,'5f3721',WOOD,5);
 const n=h>1.75?7:5;
 for(let j=0;j<n;j++){
  const k=j/n,span=w*(1-.79*k),a=j*2.39,y=h*(.12+.773*k);
  const q=shift(p,r(-.046,.046)*w,y,r(-.081,.08)*w);
  const tip=shift(q,.022*w,h*(.291-.076*k));
  const ring=Array.from({length:7},(_,i)=>arc(q,a+i*TAU/7,span*r(.83,1.22),-h*r(.016,.099)));
  const inner=ring.map(v=>lerp(v,tip,r(.28,.553)));
  m.fan(ring,core,LEAF,q);
  for(let i=0;i<7;i++){
   const k=(i+1)%7,mid=lerp(ring[i],ring[k],.52),tone=r()<.5?core:light;
   m.quad(ring[i],inner[i],inner[k],ring[k],tone,LEAF);
   m.tri(inner[i],inner[k],tip,frost&&i%3?r.pick(rime):tone,LEAF);
   m.tri(inner[i],shift(mid,0,.027*h),inner[k],frost&&r()<.46?r.pick(rime):light,LEAF);
   // Broken branch tips soften the silhouette. Horizontal strokes of
   // rime catch along their upper edge, leaving the needles in shadow.
   const dir=a+i*TAU/7;
   for(let v=0;v<3;v++){
    const u=(v+.18)/3,bud=lerp(ring[i],ring[k],u),root=lerp(inner[i],inner[k],u);
    const end=arc(bud,dir,span*r(.13,.41),h*r(-.031,.02));
    const side=arc(bud,dir+1.771,span*.294,h*.008),limb=lerp(root,end,.38);
    m.tri(root,side,end,r()<.5?light:core,LEAF);
    if(frost&&r()<.528)m.tri(shift(root,0,.018),shift(side,0,.014),shift(lerp(limb,end,.644),0,.017),r.pick(rime),LEAF);
   }
  }
 }
}
export function cypress(m,r,p,h,w=h*.103,hues=['1d3d34','223c32','1a2e2f','19312f','274334']){
 const c=r.pick(hues);
 m.rod(p,shift(p,0,h*.85),w*.218,w*.073,'371d12',WOOD,4);
 const rows=m.lathe(p,[[.13,.31],[.218,.916],[.531,1],[.796,.673],[.907,.381],[1.0,.046]].map(([y,b])=>[h*y,w*b]),
  (j,i)=>tint(j===0?c:i%3===0?r.pick(hues):c,r(.61,1.386)),LEAF,8,.164,0,
  q=>shift(q,r(-.123,.123)*w,r(-.039,.039)*h,r(-.106,.102)*w));
 for(let j=1;j<=3;j++)for(let i=0;i<8;i++){
  const a=rows[j][i],b=rows[j+1][i],t=i*PI/4;
  m.tri(shift(a,.049*w),arc(a,t,w*.269,h*.119),b,tint(c,r(.71,1.61)),LEAF);
  if(j===3&&i%3===0)m.tri(a,shift(a,.032,0,.018),b,'ac8536',LEAF);
 }
}
// Diagonal mountain fans rather than a continuous wall around the island.
// Keep a complete clump of trees or rock spires inside the waterline.
function room(ctx,x,z,reach){
 const tray=ctx.art.diorama;
 if(!tray)return true;
 const dx=tray.size[0]-Math.abs(x-tray.centre[0]);
 const dz=tray.size[1]-Math.abs(z-tray.centre[1]);
 return Math.min(dx,dz,(dx+dz-tray.chamfer)*.7071)>reach;
}
export function ridgeBank(ctx,x,z,h,spread=1,frost=true,forest=true){
 if(!room(ctx,x,z,1.56*spread))return;
 const {r,k}=ctx,p=[x,-.116,z];
 ctx.prop('Wind-carved ridge',p,spread*1.39,h*1.33,m=>{
  const colors=frost?dusk:k.edges;
  for(let j=0;j<10;j++){
   const a=TAU*j/10;
   const q=arc([0,0,0],a,spread*r(.791,1.141),.028);
   const v=r(.291,.588),b=r(.396,.749)*spread;
   crag(m,r,shift(q,0,v),b*1.58,b*1.43,v+.521,r.pick(colors));
   if(forest&&j%3===1)spruce(m,r,shift(q,0,v),r(.891,1.963),r(.196,.354),frost);
  }
  for(let j=0;j<7;j++){
   const q=arc([0,0,0],j*2.39,j?spread*r(.442,.993):0);
   tooth(m,r,q,spread*(j?r(.279,.703):.847),h*(j?r(.216,.712):1),colors,frost?rime:null);
  }
 });
}
export function copse(ctx,x,z,h,n=4,frost=true){
 if(!room(ctx,x,z,1.11))return;
 const {r,k}=ctx,b=[x,.226,z];
 ctx.prop(frost?'Snow pines':'Black cypresses',b,.937,h,m=>{
  for(let j=0;j<n;j++){
   const a=j*2.39,q=arc([0,0,0],a,j?r(.32,.68):0,r(-.044,.192));
   const w=j?r(.261,.379):.449,tall=h*(j?r(.452,.886):1);
   crag(m,r,q,2*w,2.4*w,.702,r.pick(k.edges));
   if(frost)spruce(m,r,q,tall,tall*.219);
   else cypress(m,r,q,tall,tall*.102);
  }
 });
}
// Loose ice in small groups along the outside bank, well clear of walkable
// water. The ragged rim and its turquoise lower strip are separate faces.
export function iceRafts(ctx,n=55){
 if(ctx.art.diorama)return;
 const {r,board,art,animate}=ctx;
 const group=ctx.prop('Drifting floes',[0,0,0],0,-1,m=>{
  for(let i=0;i<n;i++){
   const a=TAU*i/n,k=r(.93,1.29),z=(board.height*.5+.81)*cos(a)*k,x=(board.width*.5+.74)*sin(a)*k;
   const w=r(.121,.631),y=r(.044,.183);
   if(board.field.some(tile=>Math.hypot(tile.x-x,tile.z-z)<w+.89))continue;
   const ring=Array.from({length:7},(_,j)=>arc([x,y,z],a+j*TAU/7,w*r(.576,1.16),r(-.011,.023)));
   // Leave a white crust on a bevelled, broken rim. The blue ice splays
   // out below the waterline and the broad top slopes toward a fracture.
   const centre=[x,y,z],hue=r.pick(rime);
   const lip=ring.map((p,j)=>shift(p,0,-.032-.016*(j%3)));
   const crust=ring.map((p,j)=>shift(lerp(p,centre,j===2?.267:.09),0,.017));
   const base=ring.map(p=>shift(lerp(p,centre,-.087),0,-.291));
   const breakAt=lerp(centre,crust[4],.34);
   for(let j=0;j<7;j++)m.tri(crust[j],crust[(j+1)%7],breakAt,j===1||j===2?tint(hue,.871):hue);
   m.join(crust,lip,j=>j%3?'b6edf7':'e0f2f2',GLAZE);
   m.join(lip,base,j=>j===2?'3b7391':'4ea2be',GLAZE);
  }
 });
 // Rafts never block a sight line.
 ctx.animate(t=>{group.visible=true;group.position.set(.079*sin(t*.4),art.u.sea.value+.031*sin(t*.854),.069*cos(t*.331))});
}
