// The two high races return water to the river. The valve sheds pressure
// across the fifth row, exposing the low walk. A separate, smaller outfall
// opens to either side of the central bridge once the controls are free.
import {PI,TAU,cos,sin,zero,shift,rng,STONE,METAL,WOOD,GLAZE,GLOW,ink,gold,gilt,brass} from '../shrine/forge.mjs';
import {strut,lantern,ray,star,arch,stamp,tassels} from '../shrine/road-craft.mjs';
import {both,band,plaque} from '../shrine/winter-trim.mjs';
import {icon} from '../shrine/foreshore-bridge-stone.mjs';
import {pour} from '../shrine/winter-stream.mjs';
import {pier,archway} from './land-craft.mjs';
import {rosette} from './land-guilds.mjs';

// Use the same parabolic water ribbons and stippled crest as the northern
// weir. The whole ribbon scales about its lip, including the foam at its foot.
function falls(ctx,parent,p,plumes,name){
 const {updates,art}=ctx;
 const stream=pour({...ctx,animate:fn=>updates.push((t,s,v,still)=>fn(t,v,still,s))},parent,
  plumes.map(([x,w,reach,c,drift])=>[[x,0,0],p[1],w,reach,c,drift]));
 stream.name=name;
 stream.position.fromArray(p);
 updates.push(()=>{stream.scale.y=1-art.u.sea.value/p[1]});
 return stream;
}

function paddle(m){
 const at=(r,a,z=0)=>ray(zero,r,a,z);
 for(const s of both){
  const q=[0,0,s*.121];
  for(const [a,b,c,mat] of [[.869,1.007,'442c27',WOOD],[1.007,1.043,brass,METAL],[.818,.874,gold,METAL]])
   m.ring(q,a,b,c,mat,42,'xy');
  for(let i=0;i<7;i++){
   const a=i*TAU/7;
   strut(m,q,at(.951,a,q[2]),.071,'783d29',WOOD,6);
   strut(m,at(.192,a,.178*s),at(.819,a,.178*s),.026,gilt,METAL,5);
   for(const sign of both)strut(m,at(.461,a,q[2]),at(.843,a+sign*.262,q[2]),
    .032,brass,METAL,4);
   m.oval(at(.936,a,s*.151),[.073,.073,.056],gilt,METAL,7,3);
  }
 }
 for(let i=0;i<21;i++){
  const a=i*TAU/21;
  m.quad(at(.922,a,-.21),at(.922,a,.21),at(1.159,a+.084,.21),at(1.159,a+.084,-.21),'7d4927',WOOD);
  strut(m,at(1.151,a+.084,-.211),at(1.151,a+.084,.211),.021,i%3?brass:gilt);
 }
 m.rod([0,0,-.536],[0,0,.239],.26,.246,'0c4142',GLAZE,16);
 plaque(m,[0,0,.262],.232,'144f51',7);
}

function arcade(ctx){
 const {r,k,board,landmark}=ctx;
 const crest=board.cell('G1').y;
 const high=crest+1.934,lip=high-.684;
 const wall=landmark('Cistern vaults',[0,0,-6.263],13.112,2.365,high+.584,m=>{
  for(let i=-3;i<=3;i++){
   const x=i*1.858;
   const base=i===0?crest:Math.abs(i)===1?board.cell('F1').y-.224:.389;
   pier(m,r,k,[x,0,0],1.862,1.279,base);
   archway(m,r,k,[x,base,0],.717,high-base-.471,.902);
   m.box([x,base+(high-base)*.429,-.432],[1.512,(high-base)*.884,.12],ink,GLAZE);
   if(!i)icon(m,[x,base+.064,-.322],.947);
   else if(Math.abs(i)!==2){
    const hanger=[x,high-1.831,.011];
    strut(m,[x,high-.368,.011],hanger,.026,brass);
    lantern(m,hanger,1.291,true,k.lacquer);
    plaque(m,[x,high-.271,.579],.173,k.lacquer,7);
   }
   for(const [d,h,w,c,mat] of [[-.31,.142,1.091,k.wall[0],STONE],[-.215,.051,1.183,gold,METAL],
     [-.111,.154,1.265,k.lacquer,GLAZE],[-.019,.041,1.301,gilt,METAL]])
    m.box([x,high+d,0],[1.866,h,w],c,mat);
   for(let j=-2;j<=2;j++){
    m.box([x+j*.37,high+.033,0],[.356,.064,1.247],r.pick(k.wall));
    m.box([x+j*.37,high+.069,0],[.177,.016,.177],j%2?gold:k.lacquer,METAL,PI*.25);
   }
   for(const s of both)strut(m,[x+.787*s,base,.472],[x+.787*s,high-1.16,.472],.041,brass);
  }
  for(const s of both){
   const p=[s*3.716,lip-.038,.197];
   m.box(p,[1.174,.126,1.21],brass,METAL);
   m.box(shift(p,0,.024,.596),[1.171,.084,.09],gilt,METAL);
   for(const dx of both)strut(m,shift(p,dx*.523,0,-.427),shift(p,dx*.523,.011,.619),.094,k.wall[1],STONE);
   const basin=[p[0],.356,.274];
   m.box(basin,[2.147,.166,1.522],k.lacquer,GLAZE);
   m.box(shift(basin,0,.061,.751),[2.217,.124,.168],gold,METAL);
  }
 });
 for(const s of both){
  const id=board.goals[s<0?0:1],x=s*3.716;
  const flow=falls(ctx,wall,[x,lip+.04,.784],[
   [-.388,.316,.282,'187978',-.086],[0,.518,.231,'147082',0],[.381,.31,.347,'288786',.121]
  ],'High race · '+id);
  const wheel=ctx.make('Seven spokes · '+id,[x,lip-1.306,1.143],paddle,wall);
  ctx.mechanism(id,(open,t)=>{
   wheel.rotation.z=s*(t*.532+open*TAU*.25);
   flow.scale.x=.656+.344*open;
  });
 }
}

function pressure(ctx,s,id){
 const {r,k,landmark,make,mechanism,board,updates}=ctx;
 const worn=rng(3571+s*251);
 // Leave enough straight pipe between the upper elbow and the spout
 // for the four collars, even on the shallower first survey.
 const h=Math.max(3.1,board.cell('G1').y+1.245);
 // Split the side wall at the pressure house. The near galleries can
 // leave the camera without taking a working valve and jet with them.
 const bay=(m,z,lit)=>{
  pier(m,r,k,[0,0,z],1.324,1.751,.595);
  stamp(m,[0,.595,z],-s*PI/2,1,t=>{
   const y=h-.595-.932;
   arch(t,r,[0,y,.524],.621,.844,0,PI,1.053,k.stone,STONE,13);
   t.ring([0,y,.544],.664,.702,gilt,METAL,24,'xy',0,PI);
   for(const n of both){
    t.box([n*.748,y*.5,0],[.263,y,1.039],r.pick(k.wall));
    strut(t,[n*.748,0,.529],[n*.748,y,.529],.04,gold);
   }
  });
  m.box([0,h,z],[1.238,.124,1.756],k.lacquer,GLAZE);
  m.box([0,h+.093,z],[1.334,.043,1.764],gold,METAL);
  for(let j=-2;j<=2;j++)m.box([0,h+.133,z+j*.341],[1.312,.068,.327],r.pick(k.wall));
  if(lit){
   const lamp=[0,h-1.316,z];
   strut(m,lamp,[0,h,z],.018,brass);lantern(m,lamp,1.148);
  }
 };
 // A second gauge is set into the end of the pressure house, keeping
 // the water marks visible when the near colonnade cuts away.
 function gauge(m,z){
  const p=[0,.571,z];
  m.box(shift(p,0,(h-.649)*.5),[.872,h-.649,.082],k.lacquer,GLAZE);
  rosette(m,shift(p,0,h-1.331,.053),.338,k.leaf);
  for(let i=0;i<11;i++){
   const y=.169+i*(h-1.963)/11;
   m.box(shift(p,0,y,.053),[i%3?.146:.369,.034,.026],i%3?brass:gilt,METAL);
  }
  for(const a of both){
   const q=shift(p,a*.465);
   strut(m,q,shift(q,0,h-.552),.046,gold);
   tassels(m,worn,shift(q,0,h-.591,.106),worn(.737,1.461),['286052','4c8162','86a044','749348'],7);
  }
 }
 for(const n of both)landmark('Side vaults · '+id,[s*7.439,0,-.476+2.621*n],1.395,3.833,h+.22,m=>{
  bay(m,-.874,true);bay(m,.874,true);
  if(n>0)gauge(m,1.768);
 });
 const plant=landmark('Pressure house · '+id,[s*7.439,0,-.476],2.19,1.751,h+.311,m=>{
  bay(m,0,false);
  gauge(m,.897);
  // Seven stripes on the float correspond to the paddle spokes. The
  // float travels up the guide rods as its pipe loses pressure.
  for(const a of both){
   strut(m,[a*.372,.539,0],[a*.372,h-.35,0],.043,gold);
   strut(m,[0,.539,a*.369],[0,h-.35,a*.369],.04,brass);
  }
  for(const y of [.571,h-.519])m.rod([0,y,0],[0,y+.112,0],.483,.451,k.lacquer,GLAZE,12);
  const bend=[[-.49,h-.143],[-.829,h-.331],[-1.071,h-1.021],[-1.071,1.222],[-1.138,.973],[-1.415,.869]];
  m.tube(bend.map(([x,y])=>[s*x,y,0]),.158,brass,METAL,11);
  for(const y of [1.226,1.19+(h-2.38)*.33,1.19+(h-2.38)*.67,h-1.106])band(m,[-s*1.071,y,0],.194,.094,gold,11);
  m.rod([-s*1.32,.91,0],[-s*1.473,.86,0],.194,.206,gilt,METAL,12);
  for(const n of both){
   m.tube([[s*.319,h-.316,n*1.714],[-s*.431,h-.258,n*1.457],[-s*.929,h-.486,n*.403],
    [-s*1.061,h-.984,0]],.071,gold,METAL,8);
  }
 });
 const bob=make('Float · '+id,zero,m=>{
  const rows=m.lathe(zero,[[0,.137],[.171,.319],[.236,.341],[.568,.343],[.631,.316],[.816,.14]],
   j=>j===2?'a44b24':j===0||j===4?brass:gilt,METAL,14);
  for(let i=0;i<14;i+=2){
   strut(m,rows[1][i],rows[4][i],.022,gold);
   strut(m,rows[2][i+1],rows[3][i+1],.035,'8ad9c6',GLOW,4);
  }
 },plant);
 mechanism(id,(a,t)=>{
  bob.position.y=.764+(h-2.343)*a+.032*cos(t*1.981+s);
  bob.rotation.y=a*TAU/7;
 });
 const jet=make('Spillway · '+id,[-s*1.474,.857,0],m=>{
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   const pts=Array.from({length:10},(_,j)=>[-s*j*.05,.126*cos(a)-.012*j*j,.122*sin(a)]);
   m.tube(pts,.043,i%2?'8ac4bb':'499aaf',GLAZE,4);
  }
 },plant);
 mechanism(id,open=>{jet.scale.setScalar(1-.996*open);jet.visible=open<1});
 updates.push((t,state,v,still,clip)=>{
  const e=clip?.event;
  if(!still&&e?.order==='spill'&&e.from===id){
   const force=sin(PI*clip.progress);
   jet.visible=force>.036;
   jet.scale.set(1.774*force,1.15*force,1.341*force);
  }
 });
}

export function aqueduct(ctx){
 const {board,make,base:m,mechanism}=ctx;
 arcade(ctx);
 for(const s of both)pressure(ctx,s,board.goals[s<0?0:1]);
 const height=board.cell(board.goal).y;
 const span=height-board.cell('G4').y-.155;
 const p=[0,height-.111,-1.941];
 m.box(shift(p,0,-span*.5,-.014),[.881,span,.03],'062533',GLAZE);
 const shutter=make('Outlet grate',p,t=>{
  for(let x=-3;x<=3;x++)strut(t,[x*.112,0,0],[x*.112,-span,0],.025,brass,METAL,5);
  for(const y of [-.064,.083-span])t.box([0,y,0],[.822,.046,.082],gold,METAL);
  star(t,[0,-span*.5,.041],.185,gilt,7);
 });
 for(const s of both){
  const a=[.515*s,height-.314,-1.952];
  m.rod(shift(a,0,0,-.089),a,.152,.167,gold,METAL,10);
  m.rod(a,shift(a,0,0,.023),.126,.126,'106377',GLOW,9);
 }
 const sheet=falls(ctx,ctx.root,[0,height-.314,-1.907],both.map(s=>[s*.516,.197,.56,'218295',s*.396]),'Great outlet');
 mechanism(board.goal,open=>{
  shutter.position.y=p[1]-(span+.26)*open;
  sheet.visible=open>.014;
  sheet.scale.z=Math.max(.01,open);
 });
}
