import {PI,TAU,sin,shift,arc,lerp,zero,METAL,WOOD,STONE,CLOTH,GLAZE,LEAF,gold,gilt,brass,ivory} from './forge.mjs';
import {slab,arch,ray,strut,star,stamp,pillar,lantern,pennon,crag,oak} from './road-craft.mjs';
import {both,chalk,rime,russet,dusk,marine,ochre,oxblood,snow,blue,amber,hoop,disc,band,cone,aperture,ridge,cupola,plaque,wheat,sack,brazier,quay,mount} from './winter-trim.mjs';
import {ridgeBank,copse,cypress,iceRafts} from './winter-wilds.mjs';
import {pour} from './winter-stream.mjs';
import {cereal} from './winter-ground.mjs';

function scalesHall(ctx){
 const {r,prop,animate}=ctx,p=[0,1.608,-6.14];
 quay(ctx,p,4.78,1.805);
 const hall=prop('House of measures',p,1.477,3.151,m=>{
  for(const s of both){
   // Paired front columns carry an open, gilded arch. The low eaves and
   // the clay tiles still catch the setting sun under their coat of snow.
   for(const z of [-.577,.573]){
    pillar(m,r,[s*1.643,0,z],1.807,.147,chalk);
    pillar(m,r,[s*2.166,0,z],1.807,.122,chalk);
    m.box([s*1.897,1.73,z],[.891,.227,.334],r.pick(chalk));
    m.box([s*1.897,1.879,z],[.911,.077,.374],gold,METAL);
   }
   for(const j of [0,1,2])sack(m,r,[s*(1.383+j*.264),.003,j%2?-.091:.219],.172,r(-.33,.291));
   m.box([s*1.898,2.073,0],[.832,.347,1.541],blue,GLAZE);
   m.box([s*1.891,2.26,0],[.891,.051,1.599],gold,METAL);
   plaque(m,[s*1.987,2.096,.782],.161,oxblood,8);
  }
  for(const z of [-.487,.661]){
   const A=[0,1.065,z];
   arch(m,r,A,1.431,1.596,.492,PI-.492,.194,ochre,METAL,21);
   for(const a of [1.418,1.594])m.ring(shift(A,0,0,.014),a,a+.031,gilt,METAL,34,'xy',.491,PI-.491);
  }
  for(const s of both){
   const q=(x,y,z)=>[x*s,y,z];
   const front=[q(0,2.683,.721),q(0,3.038,.721),q(2.368,2.305,.721),q(2.368,2.201,.721),q(1.11,2.204,.721),q(.732,2.52,.721)];
   m.panel(front,blue,GLAZE,1.401,brass);
   const A=q(0,3.021,.739),B=q(2.401,2.296,.739);
   strut(m,A,B,.061,gilt,METAL,6);
   strut(m,shift(A,0,-.077),shift(B,0,-.077),.029,gold,METAL,5);
   for(let i=1;i<=5;i++){
    const u=i*.167;
    star(m,shift(lerp(A,B,u),0,-.19,.014),.066,i%2?gilt:gold,4);
   }
  }
  // The pitched roof runs across the stone arcade.
  // Its triangular front ends in the broad embroidered archivolt.
  for(const s of both){
   let y0=.611;
   for(let i=0;i<14;i++){
    const x=i/14,u=(i+1)/14;
    const F=(x,z)=>[s*x*2.483,3.144-.783*x,z];
    const y=r(.19,.729);
    m.quad(F(x,-.952),F(u,-.952),F(u,.913),F(x,.913),r.pick(russet),GLAZE);
    const A=F(x,y0),B=F(u,y),lip=.027;
    m.quad(shift(F(x,-.935),0,lip),shift(F(u,-.935),0,lip),shift(B,0,lip),shift(A,0,lip),r.pick(rime));
    m.quad(A,B,shift(B,0,lip),shift(A,0,lip),snow);
    strut(m,F(x,-.93),F(x,.933),.017,brass);
    y0=y;
    strut(m,F(x,.933),F(u,.933),.042,gold);
   }
  }
  plaque(m,[0,2.833,.77],.186,oxblood);
  // The axis is fixed to the hall. The yoke, articulated suspension
  // chains and shallow brass pans rotate independently about their joints.
  const scale=[0,0,.315];
  m.lathe(scale,[[0,.46],[.101,.49],[.151,.409],[.228,.376],[.281,.242],[.368,.09],[1.735,.081],[1.883,.118],[2.001,.053]],(j,i)=>j===2?blue:i%2?gold:gilt,METAL,14);
  for(const y of [.286,.474,1.523,1.791])band(m,shift(scale,0,y),.132,.071,gilt);
  cone(m,shift(scale,0,1.93),.306,.101);
  star(m,[0,2.191,.335],.185,gilt,8);
  for(const s of both)lantern(m,[s*2.226,0,.729],.876,true,blue);
 });
 const origin=[0,1.716,.421];
 const bar=mount(ctx,hall,'The balance',origin,m=>{
  for(const s of both){
   const line=[[0,0,0],[.241*s,.128,0],[.49*s,.076,0],[.781*s,.013,0],[.919*s,.092,0],[1.023*s,.022,0]];
   m.tube(line,[.098,.068,.071,.036,.056,.029],gold,METAL,8);
   m.tube(line.map(p=>shift(p,0,.033,.032)),.017,gilt,METAL,4);
   m.oval([1.023*s,0,0],[.064,.066,.059],gilt,METAL,7,3);
  }
  plaque(m,[0,0,.093],.166,oxblood,8);
 });
 animate(t=>{bar.rotation.z=.068+.041*sin(t*1.17)});
 for(const s of both){
  const pan=mount(ctx,bar,'Claim pan',[1.023*s,0,0],m=>{
   for(let j=0;j<3;j++)strut(m,zero,arc(zero,j*TAU/3+.21,.392,-.81),.014,gilt,METAL,4);
   m.lathe(zero,[[-1.001,.121],[-.936,.272],[-.846,.38],[-.787,.425]],(j,i)=>j===2?gilt:i%2?gold:'da8a23',METAL,16);
   band(m,[0,-.838,0],.429,.064,gilt);
   m.ring([0,-.779,0],.001,.36,'a45320',GLAZE,16);
   for(let j=0;j<(s>0?16:6);j++){
    const q=arc(zero,j*2.39,r(.02,.277),r(-.758,-.704));
    m.oval(q,[.046,.028,.034],r.pick(ochre),GLAZE,5,2);
   }
  });
  animate(t=>{pan.rotation.z=-bar.rotation.z});
 }
 for(const s of both)ctx.lamp(hall,shift(p,s*2.226,.216,.729),.659);
}
function lookout(ctx,p,s){
 const {r,prop}=ctx;
 quay(ctx,p,1.73,1.691);
 const tower=prop('Winter granary',p,.823,2.689,m=>{
  m.lathe(zero,[[0,.801],[.171,.824],[.272,.763],[1.425,.71],[1.492,.826],[1.618,.866]],
   (j,i)=>j===1||j===4?gold:j===2?r.pick(chalk):r.pick(marine),STONE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   strut(m,arc(zero,a+.387,.752,.246),arc(zero,a+.387,.737,1.404),.036,brass,METAL,5);
   stamp(m,arc(zero,a,.709,.313),a,.887,b=>{
    aperture(b,r,zero,.367,1.09,i===0||i===1||i===7?amber:blue,dusk);
   });
  }
  cupola(m,r,[0,1.535,0],.826,marine);
  band(m,[0,1.529,0],.921,.089);
  for(const side of both)sack(m,r,[side*.499,.009,.68],.177,-.15);
  pennon(m,r,[.94*s,0,.13],1.626,.31*s,oxblood);
 });
 ctx.lamp(tower,shift(p,0,.768,.738),.68);
}
function reserve(ctx,p,s){
 const {r}=ctx;
 const b=ctx.prop('Royal storehouse',p,1.052,1.893,m=>{
  m.box([0,.607,0],[1.913,1.221,1.187],r.pick(chalk));
  m.box([0,.116,0],[2.01,.227,1.214],r.pick(dusk));
  for(let i=0;i<6;i++)m.box([i*.099-.247,.497,.612],[.094,.972,.068],r.pick(oak),WOOD);
  for(const h of [.236,.772])m.box([0,h,.658],[.63,.068,.031],brass,METAL);
  for(const a of both){
   aperture(m,r,[a*.659,.354,.616],.265,.528);
   strut(m,[a*.887,0,.62],[a*.887,1.193,.62],.071,brass,METAL,5);
   sack(m,r,[a*.648,0,.884],.147,a*.198);
  }
  m.box([0,1.214,0],[2.124,.106,1.387],gold,METAL);
  plaque(m,[0,1.079,.718],.211,oxblood);
  ridge(m,r,[0,1.288,0],2.228,1.612,.526);
 },s*.04);
 ctx.lamp(b,shift(p,.659,.67,.637),.413);
}
export function scales(ctx){
 const {base:m,r,board}=ctx;
 scalesHall(ctx);
 for(const s of both){
  lookout(ctx,[s*4.228,1.273,-5.368],s);
  const p=[s*6.342,.794,-3.488];
  quay(ctx,p,2.187,1.844);reserve(ctx,p,s);
  ridgeBank(ctx,s*6.166,-6.299,s<0?2.945:3.74,1.438);
  copse(ctx,s*7.929,-2.116,2.842,4);
  copse(ctx,s*8.224,1.116,1.621,3);
  copse(ctx,s*5.854,4.183,s<0?1.236:1.886,3);
  const tile=s<0?'E7':'K7',q=board.point(tile);
  for(const a of both)sack(m,r,shift(q,.347*a,0,-.333),.137,a*.227);
  // The stamps on all three reserve sacks go dark as the stock falls.
  for(let j=0;j<3;j++){
   const obj=mount(ctx,ctx.art.solids,'Crown grain',shift(q,s*.42,0,-.009+j*.153),b=>sack(b,r,zero,.079,s*.286));
   ctx.animate((t,v,reduce,state)=>{obj.visible=(state?.stock??3)>j});
  }
  const fire=[s*3.86,.521,5.034];
  quay(ctx,fire,.669,.693);
  const bowl=ctx.prop('Warming brazier',fire,.225,.782,b=>brazier(b,r,zero,.793));
  ctx.lamp(bowl,shift(fire,0,.578),.683,null,true);
 }
 iceRafts(ctx,74);
}

function sheaf(m,r,p,k=1){
 stamp(m,p,r(0,PI),k,b=>{
  const rows=b.lathe(zero,[[0,.326],[.22,.257],[.554,.121],[.683,.132],[.96,.204],[1.098,.193]],(j,i)=>j===2?'9a351c':r.pick(ochre),CLOTH,10);
  for(let i=0;i<10;i++){
   strut(b,rows[0][i],rows[2][i],.012,i%2?gilt:'98662c',GLAZE,4);
   b.rod(rows[3][i],rows[5][i],.017,.041,r.pick(ochre),GLAZE,4);
  }
  cereal(b,r,[0,.884,0],.444,20);
 });
}
function autumnSpire(m,r,p,h){
 cypress(m,r,p,h,.137*h,['9c4811','d27918','be6514','df9714','b47313','ffbe27']);
 for(let i=0;i<39;i++){
  const t=r(.19,.869),a=2.39*i;
  const d=h*.132*sin(PI*t);
  const a0=arc(p,a,d*.491,t*h),b=arc(p,a,d*1.387,(t+.029)*h),tip=arc(p,a+.47,d*.691,(t+.149)*h);
  m.tri(a0,b,tip,r.pick(ochre),LEAF);
  m.tri(shift(a0,.039),b,shift(tip,.012,.042),r.pick(['ffb623','ffed85','f9ab33']),LEAF);
 }
}
// Parallel contours in the winter atlas lift the grain all the way up to
// the bare peaks. Each bed bows outward and sheds its own slightly different
// rows of ears. The raised courses never extend onto a playable square.
function harvest(ctx,p,w,n,trees,yaw=0){
 const {r,k}=ctx;
 return ctx.prop('Winter wheat',p,Math.min(w*.37,1.44),n*.381+.91,m=>{
  const steps=Math.ceil(w*2.7),d=.79;
  for(let j=0;j<n;j++){
   const h=j*.381;
   const P=(u,y=0,z=0)=>[(u-.5)*w,y+h,-j*d+z-.381+.564*sin(PI*u)+.094*sin(u*7.9+j*.178)];
   for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps;
    m.quad(P(a,-h-p[1]-.168),P(b,-h-p[1]-.168),P(b),P(a),r.pick(k.edges));
    m.quad(P(a),P(b),P(b,0,-.939),P(a,0,-.939),r.pick(ochre),GLAZE);
    const q=lerp(P(a),P(b),.5);
    slab(m,r,q,.42,.252,.232,r.pick(chalk),r(-.076,.071),.034);
    for(let v=0;v<2;v++){
     const origin=P((i+.5*v+.154)/steps,.013,-.27-.267*v);
     cereal(m,r,origin,r(.462,.631),11);
     // A thick sunlit comb behind the individual animated heads.
     m.quad(P(a,0,-.338),P(b,0,-.338),P(b,r(.28,.399),-.227),P(a,r(.231,.361),-.227),r.pick(ochre),LEAF);
    }
   }
   for(const u of [0,1])m.quad(P(u,-p[1]-h-.13),P(u),P(u,0,-.94),P(u,-p[1]-h-.13,-.94),r.pick(k.edges));
  }
  for(const [x,h] of trees)autumnSpire(m,r,[x,.348*n,-(n-.561)*d],h);
 },yaw);
}
function irrigation(ctx,s,goal){
 const {r,board}=ctx,p=[s*7.161,.041,-3.403];
 const stand=ctx.prop('Irrigation house',p,1.22,3.713,m=>{
  crag(m,r,[0,.382,-.49],3.256,2.553,.731,'6f5339');
  for(const j of [0,1,2,3])slab(m,r,[0,.524+j*.326,-.628],1.714-j*.063,1.114,.364,r.pick(chalk));
  m.box([0,2.139,-.651],[1.302,1.49,1.075],ivory);
  for(const a of both){
   strut(m,[a*.532,.813,-.055],[a*.532,2.694,-.055],.071,brass,METAL);
   aperture(m,r,[.303*a,2.019,-.094],.269,.592,amber,dusk);
  }
  ridge(m,r,[0,2.772,-.619],1.682,1.494,.522,russet,false);
  const q=[0,1.267,.186];
  m.rod([0,1.267,-.621],[0,1.267,.622],.107,.12,'613411',WOOD,9);
  for(const a of both){
   const b=[.537*a,-.14,.451];
   strut(m,b,[0,1.267,.463],.057,r.pick(oak),WOOD,7);
   m.rod(b,shift(b,0,.331),.094,.088,'503721',WOOD,7);
  }
  plaque(m,shift(q,0,0,.447),.246,blue,8);
  const x=s*1.016;
  for(const a of both)strut(m,[x+a*.196,1.381,-1.16],[x+a*.196,2.938,.039],.097,r.pick(oak),WOOD,6);
  m.box([x,2.737,-.437],[.607,.188,1.228],r.pick(oak),WOOD);
  for(const a of both)m.box([x+a*.257,2.866,-.444],[.117,.164,1.211],brass,METAL);
 },-.186*s);
 const rotor=mount(ctx,stand,'Scoop wheel',[0,1.267,.189],m=>{
  const n=16;
  for(const a of both){
   const q=[0,0,.243*a];
   m.ring(q,.794,1.058,'704325',WOOD,32,'xy');
   for(const w of [.828,1.06])hoop(m,shift(q,0,0,a*.014),w,.046,gilt,32);
   for(let j=0;j<n;j++){
    const t=TAU*j/n;
    strut(m,q,ray(q,.954,t),.048,j%2?'813a1d':gold,j%2?WOOD:METAL,5);
    if(a<0)continue;
    const P=(w,d,z)=>ray(zero,w,t+d,z);
    m.quad(P(.861,0,.235),P(1.201,.083,.235),P(1.201,.083,-.235),P(.861,0,-.235),r.pick(oak),WOOD);
    strut(m,P(1.199,.087,.258),P(1.199,.087,-.258),.032,gold,METAL,5);
    star(m,P(.941,0,.257),.094,gilt,4);
   }
  }
 });
 const flow=pour(ctx,stand,[[[s*1.021,2.815,.131],2.842,.438,.637,'3d9288',s*.122]],state=>!!state?.wheel);
 ctx.animate((t,v,reduce,state)=>{
  rotor.rotation.z=s*(.176+(state?.wheel ? .667 : .018)*t);
  flow.children[0].position.y=ctx.art.u.sea.value;
 });
 const position=board.point(goal);
 const lever=mount(ctx,ctx.art.solids,'Irrigation valve',shift(position,-.327*s,.286,-.345),m=>{
  hoop(m,zero,.211,.041,gilt,16);
  for(let j=0;j<6;j++)strut(m,zero,ray(zero,.182,j*PI/3),.015,gold,METAL,4);
  disc(m,[0,0,.038],.053,oxblood,GLAZE);
 });
 strut(ctx.base,lever.position.toArray(),shift(position,-.327*s,0,-.345),.047,brass,METAL);
 ctx.animate((t,v,reduce,state)=>{lever.rotation.z=state?.wheel===goal ? .714 : 0});
}
export function furrow(ctx){
 const {board,base:m,r}=ctx;
 harvest(ctx,[0,1.621,-5.881],5.061,3,[[-1.972,1.952],[-1.489,1.507],[1.622,1.276],[2.011,1.779]]);
 for(const s of both){
  const goal=s<0?'C5':'N5';
  irrigation(ctx,s,goal);
  harvest(ctx,[s*4.438,1.296,-4.915],3.866,3,[[1.347*s,2.483],[.81*s,1.955]],s*.121);
  harvest(ctx,[s*8.112,.338,-.891],3.367,2,[[-s,1.886],[.231,1.536]],-s*1.217);
  harvest(ctx,[s*6.912,.452,4.114],2.823,1,[],s*.331);
  ridgeBank(ctx,7.728*s,-6.892,2.81,1.319,false,false);
  for(let j=0;j<3;j++){
   const p=[s*(4.68+j*.52),.283,4.581-.131*j];
   crag(m,r,p,.912,.866,.641,'745832');
   sheaf(m,r,p,j===1?.691:.538);
  }
  for(let i=0;i<3;i++){
   const p=[s*(.519+i*.511),1.724,-5.774],size=i===0?1.441:1.016,first=m.tags.length;
   sheaf(m,r,p,size);
   ctx.section(first,shift(p,0,1.38*size),.32*size,.32*size);
  }
 }
 const post=shift(board.point(board.goal),-.338,0,-.376);
 sack(m,r,shift(board.point(board.goal),.343,0,-.341),.149);
 m.box(shift(post,0,.387),[.131,.77,.122],oak[2],WOOD);
 for(let i=0;i<6;i++)m.box(shift(post,0,.161+i*.093,.061),[.122,.027,.014],gilt,METAL);
 m.rod(shift(post,0,.761),shift(post,0,.826),.109,.021,brass,METAL,5);
}
