// The penny is the locking cam of the canal gate. Defeating the captain
// frees the balance. K4 then lifts the bars and Little Hen can sail through.
import {PI,TAU,zero,arc,shift,sin,cos,smooth,rng,STONE,METAL,GLAZE,WOOD,CLOTH,
 ivory,gold,gilt,brass} from '../shrine/forge.mjs';
import {pillar,pennon,strut,star,lantern,oak,ray,rush} from '../shrine/road-craft.mjs';
import {both,aperture,ridge,russet,cupola,marine,plaque,sack} from '../shrine/winter-trim.mjs';
import {arcade,crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,archway,silk} from './land-craft.mjs';
import {rosette,waterWindows} from './land-guilds.mjs';
import {tree,cask} from './land-estuary.mjs';

// Pilgrims hang an old coin in the ash before paying the toll. The
// moneychanger across the canal keeps the same punched key on his sign.
function exchange({landmark,make,k,updates}){
 const r=rng(17820);
 landmark('The penny ash',[-7.687,0,-2.947],4.687,3.95,4.842,m=>{
  pier(m,r,k,[.233,0,0],2.828,2.161,.622);
  m.lathe(zero,[[.61,.972],[.693,1.05],[.807,.971],[.871,1.046]],j=>j===1?k.lacquer:gold,GLAZE,10);
  m.ring([0,.874,0],0,.945,'563628',WOOD,10);
  tree(m,r,[0,.864,0],1.068);
  for(let j=0;j<15;j++){
   const a=TAU*j/15,p=arc(zero,a,.756,.87);
   rush(m,r,p,r(.148,.382),9,j%3!==0);
   const q=arc(p,a,.071,.172);
   m.ring(q,0,.064,j%2?gilt:'ed9e2c',CLOTH,6);
  }
  for(let j=0;j<6;j++)m.box([1.648,.593-j*.062,.844-j*.31],[1.013,.092,.302],r.pick(oak),WOOD);
  for(const s of both)lantern(m,[s*1.14+.155,.613,.783],.869,true,k.lacquer);
 });
 const counter=landmark('Exchange of twelve pennies',[7.431,0,-1.541],2.774,3.28,3.542,m=>{
  pier(m,r,k,zero,2.493,3.161,.682);
  m.box([0,1.538,-.713],[2.123,1.721,1.136],k.stone[1]);
  waterWindows(m,[0,1.111,-.136],3,1.95,1.027,k.lacquer);
  ridge(m,r,[0,2.398,-.663],2.518,1.716,.688,marine,false);
  for(const s of both){
   const p=[s*1.069,.678,.965],top=shift(p,0,1.576);
   strut(m,p,top,.052,oak[3],WOOD,6);
   m.rod(top,shift(top,0,.142),.074,0,gilt,METAL,6);
   strut(m,top,shift(top,0,.192,-1.163),.031,gold);
  }
  silk(m,r,[0,2.39,-.188],2.273,1.171,.157,'a5201b','761424');
  m.box([0,.921,.482],[1.607,.481,.544],oak[1],WOOD);
  m.box([0,1.181,.482],[1.721,.068,.652],gold,METAL);
  for(let j=-2;j<=2;j++)rosette(m,[j*.298,.951,.761],.113,k.lacquer,6);
  for(let i=0;i<12;i++){
   const p=[.094+i%4*.155,1.217,.332+Math.floor(i/4)*.149];
   m.rod(p,shift(p,0,.036+.057*(i%3)),.067,.061,i%3?'c57436':gilt,METAL,7);
  }
  m.box([-.406,1.239,.468],[.526,.041,.389],ivory,CLOTH,-.14);
  for(let j=0;j<4;j++)m.box([-.412,1.262,.357+j*.068],[r(.213,.374),.005,.016],brass,METAL,-.14);
  cask(m,r,[-.901,.684,1.262],.221);
  sack(m,r,[.85,.682,1.248],.211);
  sack(m,r,[.457,.682,1.264],.172);
  strut(m,[-1.142,2.237,.947],[1.148,2.237,.947],.037,gold);
 });
 const sign=make('Punched copper sign',[-.613,2.234,.985],m=>{
  for(const s of both)strut(m,[s*.096,0,0],[s*.096,-.257,0],.011,gold);
  m.rod([0,-.426,-.027],[0,-.426,.017],.269,.261,k.lacquer,GLAZE,22);
  m.ring([0,-.426,.021],.221,.256,gilt,METAL,22,'xy');
  crossKey(m,[0,-.426,.034],.168);
 },counter);
 updates.push(t=>sign.rotation.x=-.09+.144*sin(2.337*t));
}

function hall(ctx){
 const {r,k,board,landmark}=ctx;
 const h=board.cell('K1').y+.026;
 landmark('Customs House',[4.521,0,-5.177],4.341,2.124,h+2.463,m=>{
  pier(m,r,k,zero,4.163,2.056,h);
  m.box([0,h+.816,-.164],[3.928,1.642,1.173],k.stone[0]);
  for(let j=-2;j<=2;j++){
   aperture(m,r,[j*.712,h+.063,.427],.457,1.189);
   crossKey(m,[j*.712,h+1.389,.461],.116);
  }
  for(const s of both){
   pennon(m,r,[s*1.832,h,.69],1.552,-s*.151,k.lacquer);
   for(const x of [.356,1.062,1.792])pillar(m,r,[s*x,h,.547],1.561,.073,k.stone);
   strut(m,[s*1.961,.108,.96],[s*1.961,h-.153,.96],.069,brass);
  }
  m.box([0,h+1.619,0],[4.168,.154,1.792],gold,METAL);
  arcade(m,r,[0,h+.013,.941],3.487,.317,13);
  ridge(m,r,[0,h+1.706,-.019],4.267,1.946,.579,russet,false);
 });
}

// The scale arm and the two dishes are separate pivots. Moving the arm
// relocates each suspension point but the dishes remain under gravity.
function balance(ctx){
 const {board,k,landmark,make,r}=ctx,h=board.cell('C2').y+.019;
 const base=landmark('The boat scales',[-3.777,0,-4.141],3.117,1.813,h+2.946,m=>{
  pier(m,r,k,zero,3.026,1.766,h);
  m.box([0,h+.348,.092],[2.507,.71,.836],k.lacquer,GLAZE);
  m.box([0,h+.724,.092],[2.587,.069,.909],gold,METAL);
  for(let j=-3;j<=3;j++)plaque(m,[.326*j,h+.346,.519],.128,'541d28',6);
  for(const s of both){
   const p=[s*1.398,h,-.462];
   pillar(m,r,p,2.316,.111,k.stone);
   lantern(m,shift(p,0,2.302),.856,true,k.lacquer);
  }
  strut(m,[-1.417,h+2.309,-.464],[1.417,h+2.309,-.464],.084,gold);
  strut(m,[0,h+.754,.124],[0,h+2.191,.124],.082,gold);
  star(m,[0,h+2.266,.122],.211,gilt,8);
 });
 const axis=[0,h+1.964,.19];
 const beam=make('Customs balance',axis,m=>{
  for(const s of both){
   const path=[[0,0,0],[.409*s,.123,0],[.728*s,.047,0],[.968*s,0,0],[1.076*s,.111,0]];
   m.tube(path,[.086,.057,.034,.069,.029],gold,METAL,7);
  }
  plaque(m,[0,0,.081],.162,k.lacquer,8);
 },base);
 const dishes=both.map(s=>make('Copper dish · '+s,axis,m=>{
  const p=[0,-.711,0];
  for(let j=0;j<3;j++)strut(m,zero,arc(p,j*TAU/3,.302),.014,gilt,METAL,4);
  m.lathe(p,[[-.11,.127],[-.069,.221],[0,.308],[.052,.32]],j=>j===1?brass:gold,METAL,12);
  for(let i=0;i<(s<0?21:5);i++){
   const a=arc(p,2.398*i,.062*(i%4),.048+.036*Math.floor(i/5));
   m.rod(a,shift(a,0,.027),.056,.061,i%3?'b56529':gilt,METAL,8);
  }
 },base));
 return angle=>{
  beam.rotation.z=angle;
  for(let i=0;i<2;i++)dishes[i].position.set(axis[0]+both[i]*.968*cos(angle),axis[1]+both[i]*.968*sin(angle),axis[2]);
 };
}

function penny(m){
 m.rod([0,0,-.084],zero,.514,.52,'99481d',METAL,32);
 m.ring([0,0,.013],.439,.491,gilt,METAL,32,'xy');
 m.ring([0,0,.019],.372,.399,brass,METAL,32,'xy');
 for(let i=0;i<28;i++){
  const a=TAU*i/28;
  m.tri(ray(zero,.392,a-.059,.026),ray(zero,.431,a,.03),ray(zero,.392,a+.059,.026),gilt,METAL);
 }
 const p=[0,.102,.028];
 m.ring(p,.102,.174,gilt,METAL,16,'xy');
 m.box([0,-.158,.034],[.069,.297,.038],gilt,METAL);
 for(const y of [-.182,-.284])m.box([.077,y,.037],[.141,.047,.038],gold,METAL);
}

export function customs(ctx,boat){
 const {landmark,r,k,make,updates,board}=ctx;
 hall(ctx);
 if(!ctx.art.diorama)exchange(ctx);
 const tip=balance(ctx);
 const canal=landmark('Penny Gate',[0,0,-5.131],4.556,1.881,4.562,m=>{
  const seat=board.cell('I1').y;
  const h=Math.max(1.386,seat-.65);
  for(const s of both){
   const p=[1.791*s,0,0];
   pier(m,r,k,p,.916,1.782,h);
   pillar(m,r,shift(p,0,h),3.29-h,.154,k.stone);
   lantern(m,shift(p,0,h+.001,.614),1.071,true,k.lacquer);
   cupola(m,r,shift(p,0,3.334),.564,marine);
   for(let j=0;j<2;j++)strut(m,[s*(1.478+j*.554),.006,.812],[s*(1.478+j*.554),h-.151,.812],.038,gold);
  }
  archway(m,r,k,[0,.086,.027],1.116,2.882,1.164);
  m.box([0,3.237,0],[4.468,.171,1.423],ivory);
  m.box([0,3.337,0],[4.514,.058,1.511],gold,METAL);
  m.box([0,3.551,-.098],[2.759,.413,1.42],k.lacquer,GLAZE);
  ridge(m,r,[0,3.767,0],2.897,1.773,.538,marine,false);
  for(const s of both){
   m.box([.896*s,3.541,.641],[.857,.218,.061],brass,METAL);
   for(let j=0;j<3;j++)star(m,[s*(.674+j*.237),3.552,.684],.091,gilt,6);
   strut(m,[s*1.189,.066,.671],[s*1.189,1.874,.671],.061,gilt);
  }
  m.panel([[-.274,2.662,.742],[.274,2.662,.742],[.453,3.671,.742],[-.453,3.671,.742]],ivory,STONE,.159,brass);
 });
 const coin=make('Penny keystone',[0,3.18,.886],penny,canal);
 const grate=make('Portcullis',[0,0,.016],m=>{
  for(let i=-5;i<=5;i++){
   const x=i*.19,h=1.819+.767*Math.sqrt(1-x*x);
   m.box([x,h*.5,0],[.097,h,.104],oak[i%2?1:2],WOOD);
   m.rod([x,.169,0],[x,-.086,0],.082,.01,gilt,METAL,6);
   m.box([x,h-.13,0],[.115,.194,.127],gold,METAL);
  }
  for(const y of [.344,1.304,1.963]){
   m.box([0,y,0],[2.151,.098,.158],brass,METAL);
   for(let j=-3;j<=3;j++)m.oval([j*.283,y,.087],[.041,.044,.038],gilt,METAL,5,3);
  }
  plaque(m,[0,1.086,.091],.396,k.lacquer,8);
 },canal);
 const flags=make('Customs release',[0,3.188,.753],m=>{
  for(const s of both){
   const p=(i,j)=>[s*(1.541+i*.126),-j*.159-.099*(j===6?2-Math.abs(2-i):0),.064*sin(i*1.281-j*.295)];
   for(let i=0;i<4;i++)for(let j=0;j<6;j++)m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),
    j===5?gold:i%3?'992017':'cd411b',CLOTH);
   crossKey(m,[s*1.79,-.41,.086],.212);
  }
 },canal);
 const origin=boat.position.z;
 updates.push((t,state,v,still,clip)=>{
  const captain=state.units?.find(u=>u.id==='mire');
  const active=(state.bells??state.done??[]).includes(board.goal);
  const e=clip?.event;
  const loss=e?.hits?.some(hit=>hit.id==='mire'&&hit.dead);
  const key=!still&&loss?smooth(.365,.942,clip.progress):+(active||captain?.hp===0||e?.order==='beacon');
  const progress=!still&&e?.order==='beacon'&&e.to===board.goal?clip.progress:+active;
  const open=smooth(.12,.79,progress);
  // Give the lantern at the bow clearance even at the highest tide.
  grate.position.y=.073+1.615*open;
  // On the miniature the prow comes to rest in the open arch.
  boat.position.z=origin-(ctx.art.diorama?2.28:4.214)*smooth(.427,1,progress);
  coin.rotation.z=(key-1+open)*PI*.5;
  flags.scale.y=.158+.842*key;
  tip(.182-.29*key+.108*open+.029*sin(1.756*t));
 });
}
