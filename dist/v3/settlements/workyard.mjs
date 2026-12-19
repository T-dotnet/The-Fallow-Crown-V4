// The flood has reached the masons’ low benches. A pair of apprentices
// are still dressing the last mould and chasing the copper for the halo.
import {PI,TAU,sin,cos,shift,arc,lerp,tint,zero,METAL,WOOD,STONE,GLAZE,GLOW,FOAM,gilt,gold,brass,ivory,ink} from '../../shrine/forge.mjs';
import {strut,star,arch,ray,oak,slab,lantern,crag,rush} from '../../shrine/road-craft.mjs';
import {both,band} from '../../shrine/winter-trim.mjs';
import {cask} from '../../shrine/loafbridge-stalls.mjs';
import {piece,pot,scarlet,azure,pine,candle,flowers} from './waterside.mjs';
import {chalk,shade,navy,ox,bark,row,enamel} from './goldsmith.mjs';

const white='fff0cf',biscuit='f8db9e',soot='422833',copper='b85223',rim='f3993c';
const bench=.419;
function bank(m,r,s){
 const n=7,P=(x,y,z)=>[x*s,y,z],toe=(i,j)=>P(3.691+i*.949,bench,3.519+j*.819);
 for(let i=0;i<n;i++){
  const back=toe(i,0),tip=toe(i,i===0?2:i===1?4:i===2?5:i===n-1?6:5);
  for(let j=0;j<7;j++){
   const p=toe(i,j);
   if(p[2]>tip[2])break;
   slab(m,r,p,.984,.883,.179,r.pick(chalk),r(-.047,.042),.073);
   if(j===0||i===0||j>2){
    crag(m,r,shift(p,0,-.139),1.348,1.278,.581,r.pick(shade));
   }
  }
  for(const z of [back[2]+.836,back[2]+1.586])m.box([back[0],.065,z],[1.031,.454,.917],r.pick(shade));
  if(i<2||i===n-1){
   for(let j=0;j<3;j++){
    const p=shift(tip,r(-.537,.467),r(-.33,-.184),r(.571,1.337));
    crag(m,r,p,r(.326,.778),.738,.42,r.pick(chalk),j%2);
    if(j===1)rush(m,r,p,.487,16,true);
   }
  }
  if(i===2||i===3||i===6){
   flowers(m,r,shift(tip,0,.017,.101),.274,12,i===6);
   flowers(m,r,shift(tip,.348*s,.017,.117),.149,6,true);
  }
  for(let j=0;j<5;j++){
   const p=P(4.296+.144*j,bench+.031,3.734+.207*j);
   if(i===0&&j<3)crag(m,r,p,.287,.241,.124,r.pick(chalk));
  }
 }
 for(let j=0;j<6;j++){
  const p=P(4.888,1.028-j*.106,3.232+j*.191);
  slab(m,r,p,1.809+.066*j,.261,.191,ivory,0,.039);
  m.box(shift(p,0,-.053,.132),[1.738+.057*j,.016,.018],gold,METAL);
 }
 for(let j=0;j<18;j++){
  const x=r(4.117,9.33),z=r(4.511,x<4.905?6.041:7.651);
  const a=P(x,bench+r(.021,.065),z);
  crag(m,r,a,r(.049,.179),r(.041,.177),.113,r.pick(chalk));
 }
}

function feather(m,A,B,w,col){
 // A curved central shaft, with two differently pitched vanes.
 const X=(A[0]-B[0])/(A[1]-B[1]);
 const rib=t=>shift(lerp(A,B,t),w*.29*sin(t*PI),0,.072*sin(t*PI));
 const edge=(t,s)=>{
  const d=s*w*sin(t*PI)**.618;
  return shift(rib(t),d,-d*X,-w*.428);
 };
 for(const s of both){
  const high=row(7,rib),low=row(7,u=>edge(u,s));
  for(let j=0;j<7;j++){
   const tone=s>0?col:tint(col,.852);
   if(j===0)m.tri(high[0],high[1],low[1],tone,STONE);
   else if(j===6)m.tri(high[6],high[7],low[6],tone,STONE);
   else m.quad(high[j],high[j+1],low[j+1],low[j],tone,STONE);
  }
 }
 m.tube(row(8,rib),.009,biscuit,STONE,4);
}
function angel(m,r){
 slab(m,r,[0,.15,0],1.034,.893,.149,white,.019,.046);
 slab(m,r,[0,.219,0],.834,.746,.091,ivory,-.023,.033);
 m.lathe(zero,[[.207,.372,.315],[.289,.353,.291],[.742,.236,.195],[.854,.248,.197],
  [.976,.226,.194],[1.222,.277,.203],[1.289,.224,.182],[1.423,.109,.123]],
  (j,i)=>j===0||j===3?biscuit:i%4?white:'ddc494',STONE,24,0,.212,
  ([x,y,z],a,i,j)=>[x+(j>1?.039:.009)*sin(2.17*y),y,z+(j<=2?.026*sin(9*a+.61*y):0)]);
 for(let i=-5;i<=5;i++){
  const a=i*.249;
  const path=[[.279,.339,.303],[.661,.275,.228],[.823,.248,.196],[.879,.231,.186]];
  m.tube(path.map(([y,w,d])=>[.034+w*sin(a),y,d*cos(a)]),[.023,.029,.022,.013],white,STONE,5);
 }
 const face=[.046,1.516,.074];
 m.oval(face,[.157,.217,.158],white,STONE,15,9,.694);
 m.oval(shift(face,0,.054,-.057),[.196,.212,.176],biscuit,STONE,11,6);
 for(const s of both){
  const at=(x,y,z)=>shift(face,s*x,y,z);
  m.tube([at(.016,.052,.154),at(.061,.062,.143),at(.103,.04,.119)],.014,biscuit,STONE,5);
  strut(m,at(.027,.011,.158),at(.089,.006,.136),.008,shade[2],STONE,4);
  m.oval(at(.144,-.027,.007),[.036,.067,.039],ivory,STONE,6,3);
  for(let j=0;j<8;j++){
   const a=j*.391;
   const p=at(.159*sin(a),.189*cos(a)+.044,.093-.021*j);
   m.oval(p,[.053,.068,.071],j%2?white:biscuit,STONE,7,4);
  }
  // Vestment folds follow the raised hands, cradling a gilded star.
  const arm=[[.291,1.231,.043],[.358,.968,.152],[.205,.991,.306],[.134,1.064,.334]];
  m.tube(arm.map(([x,y,z])=>[x*s,y,z]),[.123,.133,.107,.079],white,STONE,9,true);
  m.oval([.093*s,1.088,.353],[.082,.071,.061],white,STONE,8,5);
  for(let j=0;j<4;j++)strut(m,[.146*s,1.061+j*.014,.39],[.073*s,1.051+j*.017,.413],.009,biscuit,STONE,4);
 }
 m.panel([[.015,1.558,.223],[.037,1.463,.253],[.069,1.467,.241],[.062,1.571,.222]],white,STONE,.047);
 strut(m,[.011,1.431,.218],[.079,1.427,.213],.008,shade[1],STONE,5);
 const halo=shift(face,0,.094,-.171);
 m.ring(halo,.265,.359,gold,METAL,32,'xy');
 m.ring(shift(halo,0,0,.017),.299,.323,gilt,METAL,32,'xy');
 for(let i=0;i<22;i++)star(m,ray(halo,.322,i*TAU/22,.021),.028,white,4);
 star(m,[0,1.182,.346],.164,gilt,8);
 enamel(m,[0,1.184,.357],.064,azure);
 for(const s of both){
  const at=(x,y,z)=>[s*x,y,z];
  const ridge=t=>at(.258+.808*t,1.276+.562*t+.171*sin(t*PI),-.061-.028*t);
  const back=t=>at(.178+.729*t,.627+.998*t,-.106-.11*t);
  const cover=row(13,ridge);
  m.join(cover,row(13,back),ivory,STONE,false);
  m.tube(cover,.057,white,STONE,7);
  for(let j=10;j>=0;j--){
   const a=j/10;
   feather(m,ridge(a),at(.236+.887*a,.429+.775*a+.266*a**2,-.051),.081,j%3?white:biscuit);
   const p=shift(ridge(a),0,0,.089);
   feather(m,p,shift(p,.033*s,-.268-.151*(1-a),.071),.079,white);
  }
 }
}

function kiln(m,r){
 const bronze=['ac451c','c7642a','96421d','933614'],base=[0,0,-.166];
 // The circular copper pot sits over a separate course of refractory
 // bricks. The aperture and the three rows of coals have real depth.
 m.lathe(base,[[0,.781],[.155,.814],[.247,.799],[1.062,.799],[1.131,.838],[1.223,.83],
  [1.507,.651],[1.697,.367],[1.757,.238],[1.922,.212]],(j,i)=>j===1||j===4?rim:i%4?r.pick(bronze):copper,METAL,20,0,.278);
 for(const y of [.14,1.172])band(m,shift(base,0,y),.874,.078,gold,16);
 for(let j=0;j<16;j++){
  const a=j*TAU/16;
  m.tube([[.201,.818],[1.135,.838],[1.221,.841],[1.503,.671],[1.706,.399],[1.761,.231]].map(([h,d])=>arc(base,a,d,h)),.021,gold,METAL,5);
  for(const y of [.17,1.184])m.oval(arc(base,a,.873,y),[.034,.038,.036],gilt,METAL,6,4);
 }
 const mouth=[0,.619,.874];
 arch(m,r,mouth,.411,.584,0,PI,.406,['872416','9e3518','ae4724','b83714'],STONE,14);
 m.ring(shift(mouth,0,0,.026),.391,.427,gold,METAL,26,'xy',0,PI);
 m.ring(shift(mouth,0,0,.021),.561,.599,brass,METAL,26,'xy',0,PI);
 for(const s of both){
  for(let j=0;j<4;j++)m.box([.496*s,.156*j+.074,.689],[.193,.143,.433],r.pick(bronze));
  m.box([.408*s,.316,.907],[.028,.617,.031],gold,METAL);
 }
 m.box([0,.414,.683],[.819,.452,.092],'f34912',GLOW);
 m.rod([0,.618,.643],[0,.618,.721],.418,.397,'ff5e0a',GLOW,17);
 for(let j=-4;j<=4;j++)for(let i=0;i<3;i++){
  const p=[.091*j,.251-.035*i+r(-.017,.026),.729+i*.093];
  m.oval(p,[.081,.066,.094],i===2?soot:i?'ae290d':'ffd33b',i?STONE:GLOW,6,3);
 }
 slab(m,r,[0,.126,.793],1.364,.647,.147,bark,.015,.069);
 for(const y of [1.843,1.991])band(m,shift(base,0,y),.277,.083,gold,9);
 m.rod(shift(base,0,2.079),shift(base,0,2.303),.377,.028,navy,GLAZE,9);
 for(const s of both)strut(m,shift(base,s*.173,1.982),shift(base,s*.173,2.087),.019,brass);
 // A return pipe and wheel, with a clamped elbow at each change of run.
 const way=[[.517,1.337,.057],[.919,1.337,.057],[1.056,1.473,.057],[1.056,1.907,.057],
  [1.186,2.043,.057],[1.587,2.043,.057],[1.691,1.938,.057],[1.691,.731,.057],[1.839,.587,.057],[2.774,.587,.057]];
 m.tube(way,.108,copper,METAL,10);
 for(let j=1;j<9;j++){
  const k=j%2===0?1:-1;
  m.rod(way[j],lerp(way[j],way[j+k],.117),.151,.151,gold,METAL,9);
 }
 const valve=[1.691,1.468,.318];
 strut(m,shift(valve,0,0,-.236),valve,.072,brass);
 m.ring(valve,.269,.323,scarlet,GLAZE,18,'xy');
 for(let i=0;i<6;i++)strut(m,valve,ray(valve,.293,i*TAU/6),.022,gold);
}

function benchStone(m,r,x,z,s){
 // The top face meets the broad end of the hammer at the bottom of its
 // stroke. Leave the far edge free for the hand bracing the work.
 const p=[x,bench,z];
 m.lathe(p,[[0,.312],[.041,.31],[.252,.199],[.291,.279]],
  (j,i)=>j===1?r.pick(oak):brass,WOOD,9);
 if(s<0){
  slab(m,r,shift(p,0,.446),.52,.438,.169,white,.101,.027);
  for(let i=0;i<5;i++)crag(m,r,shift(p,r(-.246,.239),.46,r(.157,.218)),.067,.073,.037,r.pick(chalk));
 }else{
  m.box(shift(p,0,.342),[.483,.136,.346],ink,METAL);
  m.rod(shift(p,.181,.366),shift(p,.423,.389),.095,.019,soot,METAL,6);
  m.box(shift(p,0,.422),[.597,.036,.227],rim,GLOW);
 }
}
function firelight(art,r,ticks,lip){
 const flames=[];
 for(let j=0;j<3;j++){
  const fire=piece(art.actors,art.paint,'Kiln · '+['coals','open flame','heart of the fire'][j],m=>{
   for(let i=-4;i<=4;i++){
    const x=i*.078;
    const h=(.219+Math.sqrt(.148-x*x))*r(.857,1.173)*(1-.229*j);
    const tone=j===2?'ffe047':j?'ff9717':'ff5004';
    const pts=row(5,t=>[x+(.038+.029*t)*sin(6*t+i+j),h*t,r(-.021,.031)]);
    m.tube(pts,[.094,.088,.071,.047,.029,.003],tone,GLOW,7,true);
   }
  },shift(lip,0,.269,.766+.054*j));
  flames.push(fire);
 }
 ticks.push(t=>{
  for(const [j,fire] of flames.entries()){
   const breath=t*(7.874+j*1.613)+5.774*j;
   fire.scale.y=.923+.071*sin(breath)+.119*sin(breath*1.731);
   fire.rotation.z=.091*sin(.721*breath);
  }
 });
}
function stream(art,ticks){
 const swirls=[];
 for(let i=0;i<3;i++){
  const wake=piece(art.actors,art.paint,'The narrow mill race',m=>{
   for(const s of both)for(let j=0;j<9;j++){
    const a=PI*j/9;
    const x=.117*i+.627*cos(a),z=.113*i+.247*sin(a);
    const A=[x*s,.019,z];
    const B=[(.117*i+.627*cos(a+.19))*s,.025,.113*i+.247*sin(a+.19)];
    m.tri(A,B,shift(A,.012,.014,.049),i===2?'95ceca':'dfdfbc',FOAM);
   }
  });
  swirls.push(wake);
 }
 ticks.push(t=>{
  for(const [i,wake] of swirls.entries()){
   const a=(t*.374+i/3)%1;
   wake.position.set(.101*sin(t*1.38+i),.039*sin(PI*a)-.023,3.151+2.861*a);
   wake.scale.set(.611+1.398*a,1,.538+1.152*a);
  }
 });
}
export function workyard(art,r,add,ticks,lights){
 piece(art.solids,art.paint,'Stair to the flooded workbenches',m=>{
  for(const s of both){
   bank(m,r,s);
   benchStone(m,r,s*5.396,6.388,s);
   cask(m,r,[s*8.679,bench+.006,5.434],.958);
   cask(m,r,[s*9.101,bench+.006,5.118],.771);
   pot(m,r,[s*4.876,bench+.009,5.179],.899);
  }
  for(const [x,z,n] of [[-8.911,6.177,4],[-6.832,4.709,2],[-8.212,6.959,2]]){
   for(let j=0;j<n;j++){
    const p=[x,bench+.147+j*.144,z];
    slab(m,r,p,r(.544,.816),r(.421,.582),.157,r.pick(chalk),r(-.236,.377),.041);
   }
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<3;j++){
   const p=[7.994+i*.161,bench+.26+j*.141,6.844];
   m.rod(shift(p,0,0,-.469),shift(p,0,0,.184),.081,.099,r.pick(oak),WOOD,7);
   m.ring(shift(p,0,0,.185),.043,.056,ivory,WOOD,7,'xy');
  }
  for(const x of [7.481,8.448])strut(m,[x,bench,6.968],[x,bench+.651,6.968],.041,brass);
  for(let j=0;j<7;j++){
   const p=[7.916+j*.187,bench,7.248+.059*sin(j*2.381)];
   m.rod(p,shift(p,0,.107),.065,.047,copper,METAL,7);
  }
  for(let i=0;i<11;i++){
   const p=[-7.749+i*.166,bench+.021,6.792];
   candle(m,p,r(.084,.209));
  }
  for(const p of [[-5.659,bench+.024,5.262],[8.627,bench+.017,6.85]]){
   lantern(m,p,.678,true,navy);
   lights.push(shift(p,0,.172));
  }
 });
 const lip=[6.333,bench+.009,6.016];
 piece(art.solids,art.paint,'Zlata’s copper kiln',m=>kiln(m,r),lip);
 const sculpture=piece(art.solids,art.paint,'The last mould · angel of the stair',m=>angel(m,r),[-6.836,bench+.014,6.116]);
 sculpture.rotation.y=.176;
 firelight(art,r,ticks,lip);
 stream(art,ticks);
 add('Dressing the chalk',[-4.893,bench+.012,6.164],1.034,-1.267,'hammer','cap',navy,scarlet,{apron:biscuit});
 add('Forging a clasp',[4.876,bench+.012,6.334],1.019,1.303,'hammer','cap',ox,navy,{apron:'dc914c',phase:4.381});
 add('Prayer at the bench',[-8.312,bench+.017,6.473],.947,1.643,'candle','scarf',pine,ivory);
 add('The bellows boy',[8.921,bench+.017,6.396],.881,-1.257,'wave','youth',azure,'ffaf39');
}
