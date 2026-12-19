import {PI,TAU,sin,cos,shift,arc,lerp,zero,METAL,WOOD,STONE,CLOTH,GLAZE,FOAM,gold,gilt,brass,ivory,ink} from './forge.mjs';
import {slab,arch,ray,local,strut,star,crown,stamp,pillar,lantern,oak} from './road-craft.mjs';
import {both,chalk,rime,russet,dusk,marine,ochre,oxblood,snow,blue,amber,hoop,disc,band,cone,aperture,ridge,cupola,plaque,sack,quay,mount} from './winter-trim.mjs';
import {ridgeBank,copse,iceRafts,tooth} from './winter-wilds.mjs';
import {pour} from './winter-stream.mjs';

const ice=['4e7994','334f73','265a65','50838c','438398','458699'];
const glacier=['7abec7','95b7cf','cef1f4','459ba5','78b4cf','b3e8ea'];
const brick=['a7402b','98462b','ba5730','612a24','7e291c','a44324','81321f','9a3220'];

function ledge(m,r,p,w,d,h,n,solid=true){
 const P=local(p);
 slab(m,r,P(0,-.116,0),w*.963,d,h,r.pick(ice),0,.087);
 slab(m,r,p,w,d+.073,.168,r.pick(rime),0,.124);
 for(let i=0;i<n;i++){
  const x=w*((i+.51)/n-.5),l=h*r(.146,.988),q=P(x,-.074,.503*d+r(0,.069));
  const size=w/n*r(.316,.679),hue=r.pick(glacier);
  if(solid&&i%2===0)m.rod(shift(q,-.03),shift(q,.071,-l*.968),size*1.471,.012,r.pick(ice),GLAZE,6,false);
  m.rod(q,shift(q,.036,-l,.034),size,.008,hue,GLAZE,5);
  m.rod(shift(q,-size*.681,.039,size*.671),shift(q,.017,-l*.841,size*.459),size*.247,0,snow,GLAZE,4,false);
  m.rod(shift(q,.026,.097),shift(q,.026,-.074),size*.714,size*1.167,snow,STONE,5);
 }
}
function iceBridge(ctx){
 const {r}=ctx;
 const p=[-.898,.01,-6.483];
 const bridge=ctx.prop('The high weir',p,1.572,5.244,m=>{
  const Q=local(zero);
  ledge(m,r,[0,3.328,-.293],3.614,1.271,2.411,31);
  ledge(m,r,[0,1.874,.853],3.189,1.116,1.898,31);
  for(const s of both){
   ledge(m,r,[1.909*s,2.598,.149],1.713,1.582,2.582,19);
   ledge(m,r,[2.365*s,1.212,1.141],1.31,1.355,1.239,14);
   ledge(m,r,[1.257*s,.729,1.987],1.034,.993,.739,8);
   for(let j=0;j<4;j++)tooth(m,r,[s*r(1.158,2.929),-.261,-r(.361,1.452)],r(.669,1.141),r(2.917,4.384),ice,rime);
   // Both bridge houses have gold roofs and a bell-shaped lantern below.
   const x=s*1.952;
   pillar(m,r,[x,2.65,-.049],1.216,.164,dusk);
   band(m,[x,3.767,-.049],.244,.098,gilt);
   lantern(m,[x,3.831,-.049],1.318,true,blue);
   cupola(m,r,[x,4.321,-.049],.289,ochre,true);
   const F=local([x,3.338,0]);
   m.box(F(0,.235),[.654,.578,.547],ivory);
   m.box(F(0,.573),[.777,.117,.648],gold,METAL);
   plaque(m,F(0,.244,.308),.182,blue,4);
  }
  // An open arch over the two-tier cascade. The curved sill and the
  // ochre balustrade follow separate concentric spans.
  for(const z of [.331,-.292]){
   const q=Q(0,2.478,z);
   arch(m,r,q,1.814,2.146,.52,PI-.52,.11,chalk,STONE,22);
   for(const a of [1.804,2.127])m.ring(shift(q,0,0,.026),a,a+.05,gold,METAL,32,'xy',.51,PI-.51);
   for(let i=0;i<24;i++){
    const a=.528+i*(PI-1.056)/23;
    strut(m,ray(q,2.141,a),ray(q,2.289,a),.022,brass,METAL,5);
   }
   m.ring(shift(q,0,0,.02),2.262,2.327,gold,METAL,32,'xy',.51,PI-.51);
  }
  for(let i=0;i<28;i++){
   const a=.521+(PI-1.042)*i/28,b=a+(PI-1.042)/28;
   const q=Q(0,2.478,.246);
   m.quad(ray(q,2.131,a),ray(q,2.131,b),ray(q,2.131,b,-.617),ray(q,2.131,a,-.617),r.pick(rime));
  }
  plaque(m,[0,4.621,.382],.171,blue,8);
 });
 pour(ctx,bridge,[
  [[-.149,3.356,.214],1.509,1.221,.957,'1b737e',-.082],
  [[.095,1.918,1.349],1.974,1.47,.949,'257873',.084],
  ...both.flatMap(s=>[
   [[1.679*s,2.61,.91],1.43,.681,.553,'236578',.429*s],
   [[2.182*s,1.237,1.726],1.296,.431,.783,'508a96',.178*s]
  ])],state=>state?.result!=='win');
 for(const s of both)ctx.lamp(bridge,shift(p,s*1.952,4.115,.038),.61);
}
function sluice(ctx){
 const {r,board}=ctx,p=[5.367,1.579,-6.687];
 quay(ctx,p,2.476,1.16);
 const gate=ctx.prop('North sluice',p,1.018,2.351,m=>{
  for(const s of both){
   const x=s*.984;
   m.box([x,.863,0],[.248,1.794,.439],r.pick(marine),GLAZE);
   for(const h of [.111,1.336,1.669])m.box([x,h,0],[.312,.113,.525],gold,METAL);
   m.rod([x,-.021,.336],[x,1.689,.336],.049,.032,brass,METAL,6);
   lantern(m,[x,1.722,0],.967,true,blue);
   cupola(m,r,[x,2.112,0],.201,marine,false);
  }
  for(let i=0;i<8;i++)m.box([0,.099+i*.171,0],[1.764,.163,.097],r.pick(oak),WOOD);
  m.box([0,1.476,0],[2.312,.159,.389],gold,METAL);
  m.box([0,1.574,0],[2.363,.11,.47],snow);
  hoop(m,[0,.786,.164],.639,.107,gold,24);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   strut(m,[0,.786,.155],ray([0,.786,.155],.634,a),.032,gold,METAL);
  }
  plaque(m,[0,.786,.199],.211,blue,8);
 });
 for(const s of both)ctx.lamp(gate,shift(p,.984*s,1.965,.083),.489);
 const q=board.point(board.goal);
 for(const s of both)lantern(ctx.base,shift(q,s*.366,.018,-.302),.591,true,blue);
 // Tovin's mooring ring, set in a groove worn into the sill.
 const eye=shift(q,0,.127,-.26);
 const path=Array.from({length:25},(_,j)=>ray(eye,.118,j*TAU/24));
 ctx.base.tube(path,.016,brass,METAL,8);
 hoop(ctx.base,shift(eye,0,0,.015),.124,.008,gilt,24);
 ctx.base.box(shift(eye,0,-.106,0),[.113,.047,.064],gold,METAL);
}
export function weir(ctx){
 iceBridge(ctx);sluice(ctx);
 for(const [x,z,h,w] of [[-5.144,-5.228,4.629,1.742],[-7.334,-3.952,3.66,1.43],[3.166,-6.92,3.341,1.21],[7.471,-6.43,3.883,1.39]]){
  ridgeBank(ctx,x,z,h,w);
 }
 for(const s of both){
  copse(ctx,s*8.478,-2.671,2.884,4);
  copse(ctx,s*8.573,.672,2.112,3);
  copse(ctx,s*6.809,4.142,1.549,3);
 }
 iceRafts(ctx,128);
}

// Masonry tapers in twelve brick courses. Windows and roof tiles face out
// from that taper, with the pivot well forward so the sails clear the eave.
function redMill(ctx,p,k,yaw){
 const {r}=ctx;
 quay(ctx,p,2.77*k,2.261*k);
 const tower=ctx.prop('The Red Mill',p,1.159,4.421,m=>{
  const n=20,slope=y=>1.139-.14*y;
  for(let j=0;j<12;j++){
   const h=.216*j,w=slope(h),a=PI*(j%2)/n;
   m.lathe(zero,[[h,w-.01],[h+.024,w],[h+.202,w-.027],[h+.216,w-.054]],
    (l,i)=>l===1?r.pick(brick):l===0?'5c3421':'6c321e',STONE,n,a,.113,null,false);
   for(let i=0;i<n;i++){
    const t=i*TAU/n+a;
    m.tri(arc(zero,t,w+.002,h+.021),arc(zero,t+.03,w+.003,h+.02),arc(zero,t+.012,w-.021,h+.211),r.pick(chalk));
   }
  }
  for(const [h,w,c] of [[.06,1.168,ivory],[.135,1.172,gold],[1.121,1.011,gold],[1.85,.916,'deb680'],[2.512,.868,gold]])band(m,[0,h,0],w,.048,c,18);
  const F=local([0,0,.996]);
  m.box(F(0,.432,.076),[.853,.864,.18],ink,GLAZE);
  for(let j=0;j<7;j++)m.box(F((j-3)*.116,.413,.171),[.108,.79,.075],r.pick(oak),WOOD);
  for(const y of [.286,.569])m.box(F(0,y,.217),[.892,.046,.023],brass,METAL);
  arch(m,r,F(0,.676,.201),.388,.564,0,PI,.296,chalk,STONE,13);
  aperture(m,r,F(0,.117,.208),.727,.839,'682c1b',dusk);
  plaque(m,F(0,.457,.253),.153,blue);
  for(const s of both){
   pillar(m,r,F(s*.472,0,.171),.678,.073,chalk);
   lantern(m,F(s*.689,0,.042),.859,true,blue);
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   if(j===0)continue;
   stamp(m,arc(zero,a,1.143,.231),a,1,b=>aperture(b,r,zero,.216,.624,amber,chalk));
   stamp(m,arc(zero,a,.941,1.336),a,1,b=>aperture(b,r,zero,.184,.396,amber,chalk));
   for(const u of [-.08,.08])strut(m,arc(zero,a+u,.811,2.076),arc(zero,a+u,.769,2.449),.043,'5d291a',WOOD);
  }
  // Individually painted terracotta gores. A little ridge of snow stays
  // on the windward half of the cone.
  const row=Array.from({length:29},(_,i)=>i*TAU/28);
  const tip=row.map(a=>arc(zero,a,.061,3.349)),edge=row.map(a=>arc(zero,a,1.057,2.611));
  for(let j=0;j<28;j++){
   const a=tip[j],b=tip[j+1],c=edge[j+1],d=edge[j];
   m.quad(a,b,c,d,r.pick(russet),GLAZE);
   const v=r(.28,.679),w=v+r(-.178,.12);
   m.quad(shift(a,0,.04),shift(b,0,.04),shift(lerp(b,c,w),0,.025),shift(lerp(a,d,v),0,.025),r.pick(rime));
   strut(m,d,a,.018,j%4?brass:gold);
  }
  band(m,[0,2.527,0],1.076,.103,gilt,18);
  cone(m,[0,3.362,0],.362,.066);
  star(m,[0,3.584,.019],.129,gilt,4);
  m.rod([0,2.543,.434],[0,2.543,1.493],.144,.167,brass,METAL,12);
 },yaw,k);
 const rotor=mount(ctx,tower,'Wind vanes',[0,2.542,1.261],m=>{
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   const F=(x,y,z=0)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z];
   const corner=(s,t)=>F(s*(.116+t*.182),.332+t*1.58,s*(.021+.042*t));
   strut(m,zero,F(0,1.843),.053,'5f2d13',WOOD,7);
   for(const s of both){
    strut(m,corner(s,0),corner(s,1),.037,gold,METAL,5);
    for(let j=0;j<7;j++){
     const a=j/7,b=(j+1)/7;
     const Q=(u,v)=>shift(corner(s*u,v),0,0,.027*sin(u*PI));
     m.quad(Q(0,a),Q(1,a),Q(1,b),Q(0,b),j===0||j===6?'ad2c13':j===1?'e3b864':r.pick(['fbe4ae','edd393','f4daae','eed7b2']),CLOTH);
    }
   }
   for(let j=0;j<8;j++)strut(m,corner(-1,j/7),corner(1,j/7),j===0||j===7?.036:.016,j%2?brass:gold,METAL,5);
   strut(m,F(0,.221,.042),F(0,1.789,.036),.021,brass,METAL);
   star(m,F(0,1.578,.076),.084,gilt,8);
  }
  plaque(m,[0,0,.24],.281,oxblood,8);
  disc(m,[0,0,.266],.079,gilt);
 });
 ctx.animate((t,v,reduce,state)=>{
  rotor.rotation.z=state?.braked ? .7854 : .614+t*(k<.9 ? .246 : .183);
 });
 ctx.lamp(tower,shift(p,.73*k,.327*k,1.127*k),.467*k);
}
function channel(ctx,p,w,s){
 const {r}=ctx;
 const gate=ctx.prop('Rapids',p,w*.523,2.618,m=>{
  for(let j=0;j<5;j++)slab(m,r,[0,1.976-j*.432,0],w,.993,.468,r.pick(brick));
  for(const a of both){
   for(let i=0;i<4;i++)slab(m,r,[a*w*.398,2.203-i*.439,.381],.409,.61,.504,r.pick(chalk));
   m.box([a*w*.394,2.246,0],[.427,.267,1.293],ivory);
   m.box([a*w*.394,2.377,0],[.456,.029,1.311],gold,METAL);
  }
  for(let i=0;i<5;i++){
   const x=(i-2)*w*.122;
   strut(m,[x,1.957,-.427],[x,1.957,.477],w*.082,'296c6e',FOAM);
  }
  m.box([0,1.915,.491],[w,.111,.169],gold,METAL);
 },-.294*s);
 pour(ctx,gate,[[[0,2.052,.477],2.116,w*.522,1.044,'437b80',.071*s]]);
}
function brake(ctx){
 const {board,base:m,r}=ctx;
 const p=shift(board.point(board.goal),-.338,.009,-.319);
 slab(m,r,shift(p,0,.115),.294,.245,.144,ink);
 const lever=mount(ctx,ctx.art.solids,'Mill brake',shift(p,0,.111),b=>{
  strut(b,zero,[0,.443,0],.028,brass,METAL);
  b.oval([0,.447,0],[.088,.071,.079],oxblood,GLAZE,7,4);
  star(b,[0,.451,.084],.071,gilt,4);
 });
 ctx.animate((t,v,reduce,state)=>{lever.rotation.z=state?.braked?-.611:.517});
}
export function mill(ctx){
 redMill(ctx,[-4.293,2.013,-6.698],.932,.259);
 redMill(ctx,[3.812,1.631,-6.208],.691,-.061);
 const {base:m,r}=ctx;
 reserveAnnex(ctx,[-1.956,1.317,-5.816],1);
 reserveAnnex(ctx,[1.748,1.618,-6.208],.861);
 for(const s of both){
  channel(ctx,[s*6.342,.019,-4.674],1.769,s);
  ridgeBank(ctx,7.208*s,-6.513,2.978,1.332,true,true);
  copse(ctx,s*7.886,-2.083,2.643,4,false);
  copse(ctx,s*6.735,3.134,2.136,3,true);
  const q=[s*3.383,.611,5.153];
  quay(ctx,q,.914,.756);
  for(const a of both)sack(m,r,shift(q,.198*a),.201,a*.16);
  lantern(m,shift(q,0,.008,-.219),1.221,true,blue);
 }
 const race=ctx.prop('Paper mill',[0,0,-5.676],.811,2.685,b=>{
  for(const s of both){
   b.box([s*.853,.631,-.117],[.258,1.773,.854],r.pick(brick));
   b.box([s*.853,1.683,-.117],[.322,.187,.957],gold,METAL);
   b.box([s*.853,1.789,-.117],[.336,.068,.982],ivory);
   lantern(b,[s*.853,1.842,-.12],.911,true,blue);
  }
  arch(b,r,[0,1.046,.266],.704,.937,0,PI,.733,chalk,STONE,15);
  arch(b,r,[0,1.046,.298],.691,.728,0,PI,.167,ochre,METAL,15);
 });
 const wheel=mount(ctx,race,'The mill gear',[0,1.761,.418],b=>{
  hoop(b,zero,.751,.173,brass,32);
  hoop(b,[0,0,.01],.734,.039,gilt,32);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   if(i%2===0)strut(b,zero,ray(zero,.623,a),.052,gold,METAL);
   strut(b,ray(zero,.718,a),ray(zero,.841,a),.068,gold,METAL);
  }
  plaque(b,[0,0,.091],.172,oxblood,8);
 });
 const page=mount(ctx,wheel,'Misfiled dispatch',[.064,.684,.151],b=>{
  b.box(zero,[.348,.243,.027],ivory,CLOTH);
  b.box([0,0,.021],[.079,.246,.01],oxblood,CLOTH);
  disc(b,[0,.019,.056],.074,oxblood,GLAZE,9);
  crown(b,[0,-.023,.072],.081);
 });
 ctx.animate((t,v,reduce,state)=>{
  page.visible=!state?.braked;
  wheel.rotation.z=state?.braked?0:.316*t;
 });
 brake(ctx);
}
function reserveAnnex(ctx,p,k){
 const {r}=ctx;
 quay(ctx,p,1.931*k,1.536*k);
 const obj=ctx.prop('Millstone house',p,.846,1.689,m=>{
  m.box([0,.586,0],[1.718,1.191,1.362],r.pick(chalk));
  m.box([0,.151,0],[1.803,.286,1.443],r.pick(brick));
  for(const s of both)aperture(m,r,[s*.562,.332,.699],.266,.493,amber,dusk);
  aperture(m,r,[0,.039,.726],.532,.886,amber,brick);
  m.box([0,1.181,0],[1.863,.133,1.435],brass,METAL);
  ridge(m,r,[0,1.186,0],1.993,1.656,.449);
  for(const s of both)sack(m,r,[s*.681,.022,.78],.179,s*.337);
 },0,k);
 ctx.lamp(obj,shift(p,0,.439*k,.787*k),.717*k);
}
