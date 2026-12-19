import {PI,TAU,sin,cos,shift,zero,smooth,METAL,STONE,WOOD,GLAZE,GLOW,brass,gold,gilt} from './forge.mjs';
import {strut,ray,chain,stamp,oak,arch} from './road-craft.mjs';
import {both,cream,kohl,icon,cobalt,sidePassage,crossKey,chalk} from './foreshore-bridge-stone.mjs';

// A trefoil with a chased edge, fitted to the winding drum. Each eye
// admits daylight and rotates about the axle with the smaller brass key.
function key(m){
 const pole=(y,k,w,c)=>m.rod([0,y,0],[0,k,0],w,w,c,METAL,10);
 pole(0,.621,.051,gold);
 for(const y of [.133,.343,.509]){
  pole(y-.036,y+.031,.069,brass);pole(y-.027,y+.007,.076,gilt);
 }
 const anchor=[0,.693,0];
 for(let i=0;i<3;i++){
  const a=PI*.5+i*TAU/3,q=ray(anchor,.178,a);
  const front=shift(q,0,0,.036);
  const path=Array.from({length:19},(_,j)=>ray(q,.147,TAU*j/18));
  m.tube(path,.044,gold,METAL,9);
  m.ring(front,.133,.154,gilt,METAL,18,'xy');
  strut(m,q.map((x,j)=>.21*x+.79*anchor[j]),anchor,.041,brass,METAL,6);
 }
 m.oval(anchor,[.081,.084,.049],gilt,METAL,9,4);
 m.oval(shift(anchor,0,0,.039),[.041,.039,.023],'85251a',GLAZE,9,4);
}
function drum(m){
 const axle=(x,w,h,c,mat=METAL)=>m.rod([x-w*.5,0,0],[x+w*.5,0,0],h,h,c,mat,20);
 axle(0,1.451,.087,brass);
 axle(0,.878,.222,oak[2],WOOD);
 for(let i=-5;i<=5;i++){
  axle(i*.079,.073,i%2?.247:.252,i%2?'9c5722':'bb7231',WOOD);
  axle(i*.079-.021,.022,.256,gold);
 }
 for(const s of both){
  axle(.461*s,.104,.319,brass);axle(.44*s,.047,.334,gilt);
  axle(.637*s,.061,.282,gold);axle(.669*s,.016,.224,cobalt);
  for(let j=0;j<12;j++){
   const t=TAU*j/12;
   const q=[s*.681,.181*sin(t),.181*cos(t)];
   m.oval(q,[.027,.023,.023],gold,METAL,6,3);
  }
 }
}
function pier(m,r){
 m.box([0,-1.16,0],[1.126,2.593,1.126],kohl);
 for(let i=0;i<7;i++){
  const y=-.176-i*.344;
  for(const s of both)m.box([s*.289,y,0],[.557,.332,1.221],r.pick(chalk));
 }
 for(const [y,h,w,c] of [[-.31,.11,1.331,cream],[-.196,.13,1.418,'9c968d'],[-.121,.056,1.473,gold],
   [-.06,.104,1.532,cream],[.031,.068,1.46,brass],[.076,.054,1.437,gilt]]){
  m.box([0,y,0],[w,h,w*.963],c,c===gilt||c===gold||c===brass?METAL:STONE);
 }
 for(const yaw of [0,PI]){
  stamp(m,[0,-1.974,.621*cos(yaw)],yaw,1,t=>{
   t.box([0,.781,.008],[.999,1.578,.026],cobalt,METAL);
   icon(t,[0,.194,.044],.862);
   t.box([0,.109,.04],[1.087,.143,.173],r.pick(chalk));
   for(const s of both){
    strut(t,[s*.494,.013,.043],[s*.494,1.543,.043],.022,gold);
    for(let i=0;i<9;i++)t.box([s*.448,.28+i*.151,.04],[.042,.042,.032],gilt,METAL);
   }
  });
 }
 for(let i=-5;i<=5;i++){
  const q=[.12*i,-.063,.747];
  m.box(q,[.084,.061,.042],i%2?brass:cobalt,METAL,.216);
 }
 m.box([0,.142,0],[1.276,.116,.713],oak[2],WOOD);
 for(const s of both){
  const q=[.533*s,.363,0];
  stamp(m,q,s*PI*.5,1,t=>{
   t.box([0,-.084,0],[.6,.366,.12],cobalt,METAL);
   arch(t,r,[0,.111,.066],.123,.281,0,PI,.131,[gold,brass,gilt],METAL,10);
   for(const u of both)t.box([u*.24,-.078,.074],[.072,.384,.078],gold,METAL);
  });
 }
}
// A pair of guide chains leads from the inlaid key plate to the axle.
function channel(ctx,at,p){
 const dx=p[0]-at[0],dz=p[2]-at[2],d=Math.hypot(dx,dz);
 stamp(ctx.stone,at,Math.atan2(dx,dz),1,t=>{
  t.box([0,-.139,d*.5],[.462,.244,d-.629],ctx.r.pick(chalk));
  t.box([0,-.016,d*.5],[.392,.024,d-.693],cobalt,METAL);
  for(const s of both){
   const x=s*.112;
   t.box([s*.189,.013,d*.5],[.031,.057,d-.816],gold,METAL);
   chain(t,[x,.039,.423],[x,.113,d-.477],.047,gold);
  }
 });
}
export function winches(ctx){
 const {r,board}=ctx;
 for(const s of both){
  const id=board.controls[s<0?0:1];
  const p=s<0?[-6.181,2.13,.886]:[5.671,2.13,1.566];
  sidePassage(ctx,s,p);
  channel(ctx,board.cells.find(c=>c.id===id).p,p);
  const foot=ctx.make('Winch pier '+id,p,b=>pier(b,r));
  const axle=ctx.make('Cable drum '+id,[0,.493,0],drum,foot);
  const handle=ctx.make('Royal key '+id,[0,.496,.065],key,foot);
  const chainRun=ctx.make('Chain and pin '+id,[.36*s,.513,.198],b=>{
   chain(b,zero,[.072*s,-.332,.435],.049,brass);
   chain(b,[.072*s,-.332,.435],[.084*s,-1.526,.641],.044,brass);
   b.rod([.084*s,-1.532,.641],[.084*s,-1.78,.649],.051,.15,gold,METAL,8);
  },foot);
  const seal=ctx.make('Open lock '+id,[0,.134,.527],b=>{
   b.ring(zero,.099,.156,'84fdc6',GLOW,22);
   crossKey(b,[0,.004,0],.094,'f0ffda','xz',GLOW);
  },foot);
  ctx.updates.push((time,state,still)=>{
   const turning=state.action==='interact'&&state.targets?.includes(id)&&!still;
   const open=state.done?.includes(id)?1:0;
   const t=turning?smooth(.063,.878,state.progress??0):open;
   handle.rotation.z=s*(.441-1.715*t);
   axle.rotation.x=-s*TAU*1.67*t;
   chainRun.scale.y=1-t*.446;
   seal.visible=t>.833;
  });
 }
}
