// The upper city at first light. The distant courts retain their domes
// after the two scarred drums of the dam fall into the river.
import {shift,zero,tint,blend,sin,smooth,
 STONE,GLAZE,METAL,GLOW,gold,gilt,brass,ivory} from '../shrine/forge.mjs';
import {both,jewel,ear,wheel} from '../shrine/foreshore-granary-relief.mjs';
import {strut,cord,lantern} from '../shrine/road-craft.mjs';
import {arcade,dome,medallion,cascade,rose} from './finale-craft.mjs';
import {release,stage} from './finale-release.mjs';

const ochres=['a16849','b58364','986050','a46a62','b38a78','d49b7b'];
const ashlar=['ba9d85','dbb58b','ad877b','bd9984','d9b091','ca9581'];
const cobalt='142e51',teal='195462',red='a3351d',dark='34273d';

function chapel(m,r,p,w,h,colour,roof,detail=false){
 const P=(x,y,z)=>shift(p,x*w,y,z*w);
 m.box(P(0,h*.5-.18,0),[1.79*w,h+.36,1.432*w],colour);
 for(const y of [h*.63,h-.06]){
  m.box(P(0,y,0),[1.957*w,w*.149,1.682*w],tint(colour,1.294));
  m.box(P(0,y-w*.089,.825),[1.98*w,.044*w,.117*w],gold,METAL);
 }
 for(let j=-1;j<=1;j++){
  const x=j*.51;
  for(const y of [h*.461,h*.845]){
   const a=y-w*.297,b=y+w*.162;
   const arch=[P(x-.138,a,.727),P(x-.138,b,.727),P(x,b+w*.168,.731),P(x+.138,b,.727),P(x+.138,a,.727)];
   m.fan(arch,r()>.73?'ffb355':dark,GLAZE);
   if(detail)m.tube(arch,.024*w,gold,METAL,4);
  }
 }
 if(detail){
  for(const s of both){
   strut(m,P(.844*s,0,.762),P(.844*s,h,.762),.064*w,tint(colour,1.22),STONE,6);
   m.box(P(.811*s,h*.626,.773),[.218*w,.241*w,.211*w],ivory);
  }
  rose(m,P(0,h*.592,.827),w*.218,red);
 }
 dome(m,r,shift(p,0,h),w*.91,w*(detail?1.194:.981),roof,detail);
}
function city(ctx){
 const {landmark,r}=ctx;
 // Roofs at different depths expose real parallax around the domed wards.
 for(const s of both){
  landmark('High bank · '+s,[0,0,-9.301],m=>{
   // The quays bind the gaps between the towers even in a low side view.
   for(let j=0;j<8;j++){
    const x=s*(.817+j*1.592),h=1.38+.123*(j%3);
    m.box([x,h*.5-.254,0],[1.601,h+.508,1.17],ochres[(j+3)%6]);
    m.box([x,h,.023],[1.605,.101,1.28],ashlar[1]);
   }
   for(let i=0;i<9;i++){
    const x=s*(.663+i*1.369),w=r(.488,.813),h=r(2.836,5.091)-i*.102;
    const colour=blend(r.pick(ochres),'91667a',.403);
    chapel(m,r,[x,0,r(-.631,.018)],w,h,colour,i%3?'c78842':'7d4c47');
   }
   for(let i=0;i<4;i++){
    const x=s*(2.811+i*2.45),w=r(.498,.769),y=r(2.076,3.765);
    chapel(m,r,[x,0,1.06+i*.271],w,y,r.pick(ochres),i%2?teal:'ca8b37');
   }
  });
  // Water-front houses, copper and tiled roofs in front of the skyline.
  landmark('The empty ovens · '+s,[s*8.688,0,-5.75],m=>{
   for(let j=0;j<4;j++){
    const x=s*j*1.477,h=[3.47,2.093,2.369,1.939][j]+(s<0?.381:0);
    const w=j===0?.751:.663,z=-j*.328;
    chapel(m,r,[x,0,z],w,h,r.pick(ashlar),j===1?'53837e':'cc791f',j===0);
    arcade(m,r,[x,.021,z+.671],1.396,1.235,.239,0,ashlar,gilt,red,9);
    m.box([x,.502,z+.562],[1.131,1.017,.136],dark);
    for(const i of [-2,-1,0,1,2])strut(m,[x+i*.197,.063,z+.65],[x+i*.197,.768,z+.65],.029,brass);
   }
  });
 }
 // The flame-coloured upper rim is cut into a bank of narrow clouds.
 // Its centre is deliberately east of the Crown's halo.
 landmark('First light over the wards',[7.13,5.457,-10.287],m=>{
  const sun='#ffcc72';
  wheel(m,zero,1.328,.036,sun,GLOW,52);
  m.ring([0,0,.012],1.264,1.413,'ff944d',GLOW,56,'xy');
  m.ring([0,0,.013],1.391,1.456,'ed7342',GLOW,56,'xy');
  for(let j=0;j<26;j++){
   const x=r(-2.136,2.219),y=r(-1.183,.879),w=r(.29,1.433);
   const p=(u,v)=>[x+u*w,y+v,.058+.006*j];
   m.quad(p(-1,0),p(-.041,.036),p(.931,-.008),p(.061,-.071),j%2?'f18447':'ffb053',GLOW);
  }
 });
}

// A fractured abutment is split into a dark mouth, a sliding portcullis,
// loose blocks and a separate upper tower whose weight tips it outwards.
function foundation(m,r){
 m.box([0,1.499,-.526],[2.411,3.459,1.203],dark);
 for(const s of both){
  for(let i=0;i<8;i++){
   const x=s*(1.012+.011*(i%2)),y=i*.393+.091;
   m.box([x,y,.218],[.467,.382,.677],r.pick(ashlar));
   if(!(i%2))m.box([x,y+.165,.222],[.497,.076,.719],r.pick(ochres));
  }
  m.box([s*.84,1.511,.537],[.097,3.079,.114],cobalt,GLAZE);
  strut(m,[s*.774,.104,.577],[s*.774,3.183,.577],.041,gold,METAL);
 }
 m.box([0,3.115,.016],[2.533,.151,1.263],brass,METAL);
 for(let j=-4;j<=4;j++){
  const x=j*.276,z=r(.477,.606);
  m.tri([x-.154,3.169,z],[x+.141,3.164,z],[x+.039,r(3.19,3.451),z],
   r.pick(ashlar));
 }
 arcade(m,r,[0,2.208,.327],1.729,.879,.356,0,ashlar,gold,teal);
}
function shutter(m){
 m.box([0,1.198,.174],[1.521,2.785,.217],dark);
 for(let i=-4;i<=4;i++){
  m.box([.164*i,1.16,.308],[.159,2.732,.103],i%2?'945329':'b07838',METAL);
  for(const y of [.51,2.316])jewel(m,[.164*i,y,.448],.041,.071,gilt);
 }
 for(const y of [.437,.583,2.247,2.386]){
  m.box([0,y,.408],[1.534,.067,.087],gold,METAL);
 }
 medallion(m,[0,1.436,.442],.609,cobalt);
}
function drum(m,r){
 m.box([0,.807,-.031],[2.402,1.704,1.732],r.pick(ashlar));
 m.box([0,1.818,-.052],[2.272,.469,1.638],teal,GLAZE);
 for(let i=-1;i<=1;i++){
  const x=.729*i;
  m.box([x,.845,.842],[.559,1.004,.082],cobalt);
  m.box([x,.82,.894],[.391,.8,.06],i?'f0a946':'c7612c',GLOW);
  arcade(m,r,[x,1.112,1.007],.665,.411,.173,0,ashlar,gilt,red,9);
  for(const s of both){
   strut(m,[x+.246*s,.369,.931],[x+.246*s,1.155,.933],.049,ivory,STONE,6);
   m.rod([x+.246*s,1.068,.939],[x+.246*s,1.139,.939],.049,.083,gold,METAL,6);
  }
  ear(m,[x,.432,.943],[x,1.165,.943],.64,3,gilt);
 }
 for(const [y,w,h,c,material] of [[.063,2.406,.147,ashlar[3],STONE],[.171,2.453,.068,gold,METAL],
   [1.563,2.468,.168,ashlar[2],STONE],[1.672,2.536,.068,gilt,METAL],[2.023,2.364,.108,ashlar[0],STONE]]){
  m.box([0,y,0],[w,h,1.919],c,material);
 }
 for(let j=-4;j<=4;j++)jewel(m,[j*.237,1.846,.812],.091,.117,j%2?gold:ivory);
 dome(m,r,[0,2.059,0],1.136,1.389,'d08727');
 for(const s of both){
  const q=[s*.928,2.112,.639];
  m.lathe(q,[[0,.236],[.287,.183],[.362,.214],[.51,.159]],i=>i%2?gold:cobalt,METAL,8);
  dome(m,r,shift(q,0,.483),.207,.301,'db8a21',false);
 }
}
function buttress(ctx,s){
 const {r,base:m,make,landmark,root,updates,vents}=ctx;
 const p=[6.688*s,0,-6.232];
 const foot=landmark('Weir · '+s,p,b=>foundation(b,r));
 const gate=make('River shutter · '+s,zero,shutter,foot);
 const roof=make('Broken drum · '+s,[0,3.221,0],t=>drum(t,r),foot);
 const rubble=[];
 for(let i=0;i<3;i++){
  const phase=r(-.044,.112),x=s*(i-.876)*.672;
  const piece=make('Breaking seam · '+s+' · '+i,[x,3.172,.764],t=>{
   for(let j=0;j<4;j++){
    const a=[r(-.248,.216),r(-.064,.106),r(-.091,.031)];
    t.box(a,[r(.126,.417),r(.12,.27),r(.078,.326)],r.pick(ashlar),STONE,r(-.84,.73));
   }
   t.box([0,.056,.135],[.683,.046,.171],gold,METAL);
  },foot);
  rubble.push({piece,x,phase});
 }
 // Throw the water outward, past the playable terrace on each side. Keep
 // its swept footprint out of the solid cutaway calculation on the gate.
 const lip=shift(p,0,2.384,.344);
 const water=cascade(ctx,root,[[zero,2.336,1.671,2.764,'146e87',s*1.814],
   [[s*.284,-.116,.062],2.176,.619,2.119,'2099b4',s*1.668]]);
 water.position.set(...lip);
 water.name='Gates disgorging · '+s;
 vents.push([s*8.29,.038,-2.86]);
 updates.push((t,state,v,still,clip)=>{
  const {breach}=stage(state,clip),k=smooth(s>0?.09:.216,s>0?.719:.896,breach);
  gate.position.y=-2.91*k;
  roof.position.y=3.221-2.801*k*k;
  // In the miniature the drums sink inside their own sluice gates.
  const lean=ctx.art.diorama ? .44 : 1;
  roof.position.x=1.011*s*k*lean;
  roof.rotation.z=-s*lean*(k*.482+k*(1-k)*.123*sin(t*11.02));
  roof.rotation.x=.156*k;
  for(const {piece,x,phase} of rubble){
   const u=smooth(.11+phase,.68+phase,breach);
   piece.position.set(x+s*.69*u,3.172+.366*u-3.517*u*u,.764+u*1.751);
   piece.rotation.set(1.377*u,s*1.88*u,-s*u*3.273);
   piece.visible=u<.996;
  }
  water.visible=foot.visible&&k>.021;
  water.scale.set((ctx.art.diorama ? .7 : 1)*(.291+.709*k),k,k);
 });
 // The flank drains leak even before the stone above them breaks.
 const drain=shift(p,s*1.037,.854,.608);
 m.box(drain,[.449,.427,.196],dark);
 m.box(shift(drain,0,.22),[.494,.054,.229],gold,METAL);
 cascade(ctx,root,[[drain,.819,.338,1.463,'267783',s*.739]]);
}

function locks(ctx,s){
 const {base:m,board,make,updates}=ctx;
 const id=s<0?'D5':'L5',p=board.point(id);
 const socket=shift(p,0,0,-.347);
 const keeper=make('Keystone · '+id,socket,k=>{
  k.box([0,.121,0],[.673,.237,.186],teal,GLAZE);
  k.box([0,.255,0],[.726,.064,.236],gold,METAL);
  jewel(k,[0,.133,.101],.117,.144,gilt);
  for(const sign of both)strut(k,[sign*.216,.267,0],[sign*.259,.383,0],.022,gilt);
 });
 updates.push((time,state,v,still,clip)=>{
  const e=clip?.event;
  const down=e?.to===id&&['beacon','ring'].includes(e.kind)?smooth(.107,.806,clip.progress):
   +((state.bells??[]).includes(id)||stage(state,clip).breach>0);
  keeper.position.y=p[1]-.442*down;
  keeper.rotation.z=s*down*.187;
 });
 const rail=shift(board.point(s<0?'B4':'N4'),s*.429,-.024,-.411);
 m.lathe(rail,[[0,.179],[.089,.201],[.147,.138],[.432,.116],[.487,.133],[.549,.18]],
  i=>i%2?gold:cobalt,METAL,8);
 lantern(m,shift(rail,0,.54),1.041,true,teal);
 const q=shift(rail,s*.031,-.023,1.932);
 m.rod(q,shift(q,0,.344),.103,.072,gold,METAL,7);
 cord(m,shift(rail,0,.344),shift(q,0,.312),.026,.493,brass);
}

export function landscape(ctx){
 if(!ctx.art.diorama)city(ctx);
 for(const s of both){
  buttress(ctx,s);
  locks(ctx,s);
 }
 release(ctx);
}
