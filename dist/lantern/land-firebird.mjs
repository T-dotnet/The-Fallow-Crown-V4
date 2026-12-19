// Lantern Gate. The old wheel rolls on the two shoulders of the weir.
// No axle crosses its eye. Seen from the entrance, the sky behind the
// opening is the dark ground around the bird's own gold nimbus.
import {PI,TAU,arc,shift,zero,sin,cos,smooth,STONE,GLAZE,METAL,
 GLOW,ENAMEL,BROCADE,gilt,gold,brass,ivory} from '../shrine/forge.mjs';
import {ray,stamp,strut,star,arch} from '../shrine/road-craft.mjs';
import {both,aperture,marine} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {rosette,waterWindows} from '../varda/land-guilds.mjs';
import {banks,sheave,rim,firepot} from './land-tools.mjs';

const wine='710f21',silk='c62015',bronze='a3542a',lacquer='271628',shale='353042';
const centre=[1.58,3.17,-6.512];
function wheel(m){
 rim(m,zero,3.216,3.854,.439,bronze,96);
 rim(m,[0,0,.136],2.792,2.924,.614,brass,96);
 for(const [d,w,z,c] of [[2.798,.06,.144,gilt],[2.882,.032,.143,gold],[3.214,.077,.023,gilt],
  [3.304,.478,.025,lacquer],[3.794,.068,.024,gold],[3.819,.012,.031,gilt]])
  m.ring([0,0,z],d,d+w,c,c===lacquer?ENAMEL:METAL,96,'xy');
 // Thirty-six separately cast cassettes. Raised teeth have a dark
 // underside, open interstices and bright rivets at the runner.
 const n=36;
 for(let i=0;i<n;i++){
  const a=i*TAU/n,q=(u,d,z=0)=>ray(zero,d,a+u*PI/n,z);
  const outer=i%3?4.081:4.257;
  const crown=z=>[q(-.714,3.817,z),q(-.534,outer,z),q(.534,outer,z),q(.714,3.817,z)];
  const f=crown(-.032),b=crown(-.364);
  m.join(f,b,j=>j===1?gold:brass,METAL);m.quad(...b,bronze,METAL);
  m.quad(...f,bronze,METAL);
  for(const s of both){
   m.tri(q(0,outer-.048,.013),q(s*.424,3.832),q(0,3.843,.012),s<0?gold:gilt,METAL);
   m.quad(q(s*.471,2.881,-.069),q(s*.209,2.881,-.069),
    q(s*1.012,3.277,-.031),q(s*1.031,3.077,.161),s<0?bronze:gold,METAL);
   strut(m,q(0,2.912,.061),q(s*.974,3.226,.041),.027,gilt,METAL,5);
  }
  const jewel=q(0,3.544,.133);
  for(const s of both){
   m.tri(jewel,q(0,3.287,.039),q(s*.944,3.54,.05),s>0?gold:bronze,METAL);
   m.tri(jewel,q(s*.944,3.54,.05),q(0,3.793,.039),s>0?brass:gilt,METAL);
  }
  m.rod(q(0,3.545,.122),q(0,3.545,.191),.114,.077,i%3?'9b1c13':'ffad49',i%3?ENAMEL:GLOW,8);
  m.rod(q(0,2.868,.089),q(0,2.868,.171),.075,.054,gilt,METAL,7);
  if(i%3===0){
   const boss=q(0,4.291,-.179);
   m.oval(boss,[.073,.084,.073],'f59630',GLOW,7,4);
  }
 }
}

// Collars and stiffened seams preserve the shape of the fireproof silk.
function lamp(m,p,size){
 stamp(m,p,0,size,t=>{
  const body=t.lathe(zero,[[-.421,.173],[-.31,.286],[-.121,.343],[.118,.337],[.302,.298],[.389,.169]],
   (j,i)=>i%2?'9d0d17':j===2?'ef421e':silk,GLOW,12);
  for(let i=0;i<12;i+=2)t.tube(body.map(row=>row[i]),.019,brass,METAL,4);
  for(const d of both){
   const h=d<0?-.419:.407;
   t.lathe([0,h,0],[[-.044,.183],[0,.232],[.067,.193]],j=>j?gold:brass,METAL,10);
  }
  t.ring([0,0,.353],.096,.13,gilt,METAL,14,'xy');
  star(t,[0,0,.359],.107,ivory,6,'xy');
  strut(t,[0,-.472,0],[0,-.572,0],.018,gold);
  t.rod([0,-.561,0],[0,-.894,0],.05,.108,wine,BROCADE,7);
 });
}

function abutment(m,s){
 const p=[4.161*s,0,-.147];
 stamp(m,p,0,1,t=>{
  t.lathe(zero,[[-.161,.919],[1.202,.917],[1.889,.729],[2.088,.798],[2.166,.731],
   [3.064,.609],[3.192,.748],[3.289,.762]],(j,i)=>j===3||j===6?brass:i%2?shale:lacquer,STONE,8,PI/8);
  // A copper saddle and two rings of rollers drive the outer teeth.
  sheave(t,[-s*.047,2.739,.636],.492,'7e402e',8);
  sheave(t,[-s*.147,1.544,.737],.453,'59383e',7);
  for(const d of both){
   strut(t,[d*.516,.054,.574],[d*.388,3.219,.571],.058,bronze);
   strut(t,[d*.503,.054,.629],[d*.388,3.219,.629],.023,gilt);
  }
  for(const y of [.46,.794])t.box([0,y,.832],[.996,.214,.112],shale,STONE);
  t.lathe([0,3.212,0],[[0,.83],[.123,.86],[.211,.634],[.324,.539]],j=>j===1?wine:brass,METAL,8);
  for(const d of both)strut(t,[d*.461,3.381,.055],[d*.429,4.618,.055],.062,gold);
  t.lathe([0,4.593,0],[[0,.488],[.062,.641],[.167,.486],[.37,.273],[.604,.197],[.79,.046]],
   (j,i)=>j===0||i%3===0?gold:j===1?lacquer:wine,GLAZE,12);
  strut(t,[0,4.697,0],[0,5.709,0],.021,gold);
  crossKey(t,[0,5.589,.047],.207);
  lamp(t,[0,4.18,.068],.878);
 });
}

function highWheel(ctx){
 const {landmark,make,updates,board}=ctx;
 const weir=landmark('Lantern Gate · rollers',[centre[0],0,centre[2]],m=>{
  for(const s of both)abutment(m,s);
  // The voice-pipe enters on the west side and returns through seven
  // chased collars in front of the spillway. Keep the central race open.
  for(const s of both){
   const off=[s*2.157,0,0];
   stamp(m,off,0,1,t=>{
    t.box([0,.762,.096],[3.311,1.862,.934],shale,STONE);
    waterWindows(t,[0,.114,.59],5,3.091,1.326,'724041');
    t.box([0,1.669,.067],[3.361,.089,1.112],brass,METAL);
    strut(t,[-1.54,1.78,.526],[1.54,1.78,.526],.083,bronze);
    for(let i=-3;i<=3;i++)strut(t,[i*.46-.029,1.78,.526],[i*.46+.029,1.78,.526],.109,gold);
   });
  }
 });
 const circlet=make('Lantern Gate · hollow bronze wheel',[0,centre[1],0],wheel,weir);
 updates.push((t,state,v,still,clip)=>{
  const e=clip?.event,turn=e?.kind==='rebirth'?e.from:
   e?.kind==='shatter'||e?.kind==='hatch'?e.to:null;
  let count=0;
  for(const id of board.nests){
   // A hatched chick survives, but the egg it came from has already
   // released its tooth. Rebirth consumes an egg at the source tile.
   if(turn===id)count+=smooth(.14,.76,clip.progress);
   else if(state.bells?.includes(id)||state.units?.some(u=>u.at===id&&(u.cracked||u.egg===false)))count++;
  }
  // Take up one tooth with each stroke. The race loses its pull as
  // the nests fail. Undo and seeking both reconstruct the same angle.
  const pull=(state.result?0:1-count/3)*.114*sin(t*.724);
  circlet.rotation.z=-count*TAU/36+pull;
 });
}

function belfry(ctx,s){
 const {landmark,make,r,control}=ctx;
 const z=-.978,x=7.514*s;
 const tower=landmark(s<0?'Bell of the ward':'Last copper hook',[x,0,z],m=>{
  m.lathe(zero,[[-.141,.879],[1.412,.877],[1.584,.735],[1.718,.809],[1.785,.696]],
   j=>j===2?brass:shale,STONE,8,PI/8);
  aperture(m,r,[0,.443,.817],.481,.93,'ffda65',marine);
  for(const d of both){
   const x=d*.511;
   m.rod([x,1.7,0],[x,3.286,0],.11,.083,wine,GLAZE,8);
   for(const y of [1.735,1.986,3.177])m.rod([x,y,0],[x,y+.088,0],.136,.123,gold,METAL,8);
  }
  arch(m,r,[0,3.16,.117],.412,.634,0,PI,.327,marine,GLAZE,11);
  m.ring([0,3.16,.127],.397,.439,gold,METAL,18,'xy',0,PI);
  m.ring([0,3.16,.13],.608,.642,gilt,METAL,18,'xy',0,PI);
  crossKey(m,[0,3.949,0],.241);
  for(const d of both){
   strut(m,[d*.511,3.179,0],[d*.879,3.384,.051],.033,gold);
   lamp(m,[d*.808,3.089,.059],.43);
  }
 });
 const key=make(s<0?'The struck bell':'The winding spindle',[0,3.414,0],m=>{
  if(s<0){
   m.lathe(zero,[[-1.103,.326],[-1.057,.411],[-.943,.38],[-.782,.268],[-.403,.198],[-.273,.142],[-.207,.046]],
    (j,i)=>j===2&&i%3?bronze:j===4?wine:gold,METAL,16);
   m.oval([0,-1.131,0],[.087,.126,.093],brass,METAL,8,5);
   rosette(m,[0,-.767,.276],.149,wine,8);
   strut(m,[0,-.223,0],[0,.124,0],.032,gold);
  }else{
   strut(m,[0,0,0],[0,-.202,0],.051,brass);
   sheave(m,[0,-.684,0],.433,bronze);
   m.tube([[0,-1.074,0],[0,-1.262,0],[.145,-1.298,0],[.198,-1.201,0]],.034,gilt,METAL,6);
  }
 },tower);
 control(s<0?'B5':'N5',(open,t)=>{key.rotation.x=sin(t*1.5+s)*(.076+open*.234)});
}

function lampWalk(ctx,s){
 const {landmark,make,updates}=ctx;
 // The banks sit outside the wings and recede by two storeys at the
 // front. Each string swings about the beam from which it is suspended.
 const ledge=landmark('Crimson lantern walk · '+s,[s*5.777,0,-4.21],m=>{
  m.box([0,1.134,0],[2.134,2.571,1.124],shale,STONE);
  m.box([0,2.406,0],[2.284,.16,1.276],bronze,METAL);
  waterWindows(m,[0,.23,.58],3,1.966,1.891,lacquer);
  for(const d of both){
   const p=[d*.89,2.431,0];
   strut(m,p,shift(p,0,1.878),.061,wine,GLAZE,8);
   firepot(m,shift(p,0,1.808),.616);
  }
  strut(m,[-1.118,4.218,0],[1.119,4.218,0],.052,gilt);
 });
 const string=make('Procession lamps · '+s,[0,4.196,.048],m=>{
  for(let i=-2;i<=2;i++){
   const y=-.714-.241*sin(i*1.151);
   strut(m,[.403*i,0,0],[.403*i,y,0],.013,brass);
   lamp(m,[.403*i,y,0],i%2?.467:.556);
  }
 },ledge);
 updates.push(t=>{string.rotation.x=.107*sin(t*1.271+s);string.rotation.z=.031*cos(t*1.36)});
}

function coast({base:m,r,board:b}){
 for(const s of both)for(const [x,z,h] of [[5.869,.678,1.897],[5.456,1.432,1.146],[5.023,2.161,.833],
  [4.92,3.217,.559],[6.522,-2.655,1.327],[3.808,3.608,.497]]){
  for(let i=0;i<4;i++){
   const p=arc([x*s,i?h*r(.43,.87):h,z],i*2.393,i?.437:0);
   const radius=i?.257:.341;
   m.lathe(p,[[-p[1]-.18,radius*1.17],[-.167,radius],[-.091,radius*.919],[0,radius*.881]],
    (j,n)=>j===1&&i%2?'ab2814':n%2?shale:lacquer,GLAZE,6);
  }
  if(h>1)firepot(m,[x*s,h,z],.48);
 }
 // A fine copper channel binds the three lanes without covering charge
 // warnings, movement marks, feet or nest silhouettes.
 for(const key of b.charge){
  const p=b.point(key);
  if(b.nests.includes(key)||b.cell(key).kind==='rune')continue;
  for(const s of both){
   const q=(x,z)=>shift(p,s*x,.011,z);
   m.quad(q(.349,-.346),q(.389,-.364),q(.388,.365),q(.347,.339),bronze,METAL);
   m.tri(q(.251,.168),q(.323,.267),q(.324,-.171),wine,ENAMEL);
  }
 }
}
export function landscape(ctx){
 highWheel(ctx);
 for(const s of both){belfry(ctx,s);lampWalk(ctx,s)}
 coast(ctx);
 banks(ctx);
}
