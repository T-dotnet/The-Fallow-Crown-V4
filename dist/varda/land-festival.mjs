// The goldsmiths' fête is held on both banks. The brass pavilion and the
// travelling workshop have the same pierced sun sewn into the red silk.
import {PI,TAU,sin,cos,smooth,shift,lerp,zero,METAL,WOOD,GLAZE,CLOTH,GLOW,BROCADE,gold,brass,gilt,ivory} from '../shrine/forge.mjs';
import {strut,ray,star,lantern,oak,stamp} from '../shrine/road-craft.mjs';
import {both} from '../shrine/winter-trim.mjs';
import {icon} from '../shrine/foreshore-bridge-stone.mjs';
import {belfry,offering,canopy} from './land-procession.mjs';
import {pier} from './land-craft.mjs';
import {lanternRoof,rosette,waterWindows} from './land-guilds.mjs';

// Fronts of the two workshops. The gilders display a crown and enamel
// combs. Across the square the founders set out chased two-handled cups.
export function wares(m,founders){
 belfry(m,founders?1:-1);
 const enamel=founders?'842115':'0c5151';
 m.box([0,1.672,.223],[1.333,.053,.447],enamel,BROCADE);
 for(const s of both){
  m.box([0,1.697,.223+s*.217],[1.378,.031,.027],gold,METAL);
  m.box([s*.682,1.697,.223],[.027,.031,.466],gold,METAL);
  const a=[s*.933,2.793,-.431];
  strut(m,a,shift(a,0,.394),.032,gold);
  m.rod(shift(a,0,.362),shift(a,0,.571),.073,0,gilt,METAL,7);
  const p=shift(a,0,.345);
  strut(m,p,[0,3.06,-.365],.018,gold);
  for(let i=0;i<6;i++){
   const at=u=>shift(lerp(p,[0,3.056,-.365],u),0,-.085*sin(PI*u),.009);
   const end=shift(at((i+.5)/6),0,-(i%2?.083:.156),.031);
   m.tri(at(i/6),at((i+1)/6),end,i%2?gilt:enamel,CLOTH);
  }
 }
 // The bowed rail passes behind the cloth. Its chased badge rises over it.
 strut(m,[0,2.748,-.409],[0,3.113,-.409],.057,brass);
 rosette(m,[0,3.056,-.288],.249,enamel,10);
 for(let i=-2;i<=2;i++){
  const p=[i*.368,1.331,.446];
  m.box(p,[.326,.413,.057],enamel,GLAZE);
  rosette(m,shift(p,0,0,.044),.134,i%2?'15aa9b':'d93b18',6);
 }
 for(let i=-1;i<=1;i++){
  const p=[i*.438,1.702,.262];
  stamp(m,p,0,i?.693:1,t=>{
   if(founders){
    t.lathe(zero,[[0,.121],[.024,.136],[.051,.051],[.163,.041],[.226,.134],
     [.325,.148],[.354,.166],[.361,.139],[.312,.127]],j=>j===4?enamel:j===7?brass:gilt,METAL,10);
    for(const s of both)t.tube([[s*.122,.219,.001],[s*.194,.269,0],[s*.207,.344,0],[s*.145,.319,0]],.019,gold,METAL,5);
   }else{
    const row=t.lathe(zero,[[0,.176],[.033,.195],[.114,.186],[.14,.198]],j=>j===1?enamel:gilt,METAL,16,0,0,null,false);
    for(let j=0;j<16;j+=2){
     const q=row[3][j+1],top=shift(q,0,j%4?.112:.172);
     t.tri(row[3][j],top,row[3][(j+2)%16],gold,METAL);
     t.oval(top,[.026,.034,.026],j%4?'cf2818':ivory,GLAZE,5,3);
    }
   }
  });
 }
}

function opened(board,state,clip,still){
 const active=state.bells??state.done??[],e=clip?.event;
 if(still||e?.order!=='beacon'||!board.goals.includes(e.to))return active.length;
 return active.length-Number(active.includes(e.to))+smooth(.12,.79,clip.progress);
}
export function pavilion(ctx){
 const {board,landmark,r,k,make,mechanism,updates}=ctx;
 const level=board.cell('G1').y+.024;
 const dais=landmark('Feast of Rain · the public portrait',[0,0,-6.152],5.918,2.232,level+4.58,m=>{
  pier(m,r,k,zero,5.878,2.212,level);
  // The goldsmiths frame the votive with their two enamel cup bearers.
  const centre=[0,level+1.595,.233];
  m.box([0,level+.84,.105],[2.453,1.68,.244],'102637',GLAZE);
  m.rod(shift(centre,0,0,-.254),centre,1.316,1.334,'123540',GLAZE,40);
  icon(m,[0,level+.133,.577],1.81);
  for(const s of both){
   const x=1.978*s;
   m.box([x,level+1.036,-.22],[1.429,2.072,1.057],'16343e',GLAZE);
   lanternRoof(m,[x,level+2.047,-.449],.796,['11514d','1b7061','193b3f','24827b']);
   offering(m,[x,level+.069,.566],s);
   stamp(m,[s*2.873,0,0],s*PI/2,1,t=>waterWindows(t,[0,.239,0],3,2.031,level-.687,'2e534e'));
   for(const d of both){
    const base=[x+d*.663*s,level,.419],head=shift(base,0,d<0?2.658:2.369);
    strut(m,base,head,.072,gold);
    for(const p of [shift(base,0,.088),shift(head,0,-.189)])
     m.lathe(p,[[-.097,.113],[0,.119],[.079,.101],[.163,.077]],i=>i===1?'138676':gilt,METAL,8);
   }
   m.box([x,level+.047,.623],[1.28,.094,.386],gold,METAL);
  }
  canopy(m,level);
 });
 // The two curtains gather at their outer posts when the corresponding
 // gates open. All moving parts are children of the cutaway landmark.
 for(const s of both){
  const curtain=make('Festival silk · '+s,[s*2.857,level+2.314,.645],m=>{
   const at=(i,j)=>[-s*(.358+.042*sin(j*.749))*i/6,-.215*j+.117*sin(i*PI/3),.044*sin(i*1.58)+.128*sin(j*.469)];
   for(let i=0;i<6;i++)for(let j=0;j<10;j++){
    const trim=j===8||i===0||i===5;
    m.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),trim?gilt:i%3===0?'7b1512':'b62817',trim?METAL:BROCADE);
   }
  },dais);
  mechanism(board.goals[s<0?0:1],(open,t)=>{
   curtain.scale.x=1-.781*open;
   curtain.rotation.x=.076*sin(1.54*t+s);
  });
 }
 const corona=make('Halo of the gilders',[0,level+1.595,.337],m=>{
  for(const [lo,hi,c] of [[1.018,1.067,brass],[1.076,1.131,gilt],[1.145,1.182,gold]])
   m.ring(zero,lo,hi,c,METAL,52,'xy');
  for(let i=0;i<44;i++){
   const a=TAU*i/44;
   const root=ray(zero,1.173,a),tip=ray(zero,i%2?1.233:1.371,a);
   for(const s of both)m.tri(root,ray(zero,1.211,a+.047*s,.025),tip,s>0?gold:gilt,METAL);
  }
 },dais);
 updates.push((t,s,v,still,clip)=>{corona.rotation.z=.069*sin(t*.877)+opened(board,s,clip,still)*PI/44});
}

// A curved, double-ended hull. The mast and the gussets of its sail roll
// with the hull, while the waterline follows the scene's actual tide.
export function barge(ctx){
 const {landmark,make,updates,art}=ctx;
 // Moor once on the visible side of the quay. The loaded boat keeps its
 // berth during camera orbits, zooms, action shots and device rotation.
 const canvas=art.gl?.domElement;
 const q=canvas?.clientWidth<canvas?.clientHeight*.91?[1.85,0,7.413]:[5.676,0,5.087];
 const hull=landmark('Goldsmiths’ barge',q,2.758,1.39,2.584,m=>{
  const edge=(i,s,h)=>{
   const x=i/6;
   return [1.214*x,.021+.463*x**4+h,s*(1-x*x)*(.349+.332*h)];
  };
  for(const s of both){
   for(let i=-6;i<6;i++){
    for(const [a,b,c,mat] of [[-.223,.116,oak[1],WOOD],[.116,.196,'16404c',GLAZE],[.196,.248,gilt,METAL]])
     m.quad(edge(i,s,a),edge(i+1,s,a),edge(i+1,s,b),edge(i,s,b),c,mat);
    if(i>-6&&i<5)m.quad(edge(i,s,.13),edge(i+1,s,.13),edge(i+1,0,.13),edge(i,0,.13),oak[Math.floor((i+6)/2)],WOOD);
    if(i%2===0&&i>-6)m.oval(edge(i,s,.157),[.056,.067,.051],gold,METAL,6,3);
   }
   const tip=edge(6*s,0,.186);
   m.tube([tip,shift(tip,.077*s,.192),shift(tip,.024*s,.335),shift(tip,-.081*s,.354),shift(tip,-.114*s,.253)],
    [.102,.064,.047,.035,.008],gold,METAL,6);
   lantern(m,shift(tip,-.288*s,-.209),.514);
  }
  strut(m,[0,.069,0],[0,2.291,0],.043,oak[1],WOOD);
  strut(m,[-.858,2.177,0],[.858,2.177,0],.024,gilt);
  for(const s of both){
   const p=[s*.452,.138,0];
   m.box(shift(p,0,.114),[.424,.227,.412],'783424',WOOD);
   m.rod(shift(p,0,.215,-.205),shift(p,0,.215,.209),.206,.206,'9d2113',BROCADE,10);
   for(const n of both){
    m.box(shift(p,n*.143,.149,.224),[.043,.29,.039],gold,METAL);
    m.box(shift(p,n*.143,.351),[.043,.059,.441],gold,METAL);
   }
   rosette(m,shift(p,0,.214,.235),.089,'135462',6);
   strut(m,[s*1.159,.612,-.057],[s*.833,2.164,-.057],.013,gilt);
   strut(m,[s*.833,2.164,-.057],[0,2.342,0],.013,gilt);
  }
  star(m,[0,2.31,.012],.124,gilt,8);
  m.tri([0,2.276,0],[.724,2.344,.123],[0,2.151,0],'ca3216',CLOTH);
 });
 const sail=make('Sun sail',[0,2.165,0],m=>{
  const at=(u,v,z=0)=>[u*(.737+.077*v)+.207*v,-1.449*v,.297*sin(v*PI)+z];
  for(let i=0;i<8;i++)for(let j=0;j<10;j++){
   const f=(s,t)=>at((i+s)/4-1,(j+t)/10);
   const selvage=i===0||i===7||j===0||j===9;
   m.quad(f(0,0),f(1,0),f(1,1),f(0,1),selvage?'efae4e':i%3?'a0180e':'bb2810',selvage?CLOTH:BROCADE);
  }
  const p=(a,d)=>at(sin(a)*d,.5+cos(a)*d*.516,.024);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   const d=i%2?.373:.577;
   const strip=(s,t)=>p(a+s*.188*(1-t),.137+(d-.137)*t);
   m.quad(strip(-1,0),strip(1,0),strip(1,.5),strip(-1,.5),gilt,METAL);
   m.tri(strip(-1,.5),strip(1,.5),p(a,d),gilt,METAL);
  }
  m.ring(at(0,.5,.031),.021,.119,ivory,GLOW,18,'xy');
 },hull);
 updates.push((t,s,v,still,clip)=>{
  const raised=opened(ctx.board,s,clip,still);
  hull.position.y=art.u.sea.value+.041*sin(t*1.814);
  hull.rotation.set(.052*cos(t*1.913),-.331+.066*sin(t*.684),.052*sin(t*1.341));
  sail.scale.y=.71+.127*raised+.019*sin(t*2);
  sail.rotation.x=.082*sin(t*1.82);
 });
}
