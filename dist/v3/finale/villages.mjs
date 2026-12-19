import {PI,TAU,sin,cos,zero,arc,shift,gold,gilt,brass,ivory,ink,
 STONE,METAL,GLOW,WOOD,GLAZE,CLOTH,LEAF} from '../../shrine/forge.mjs';
import {strut} from '../../shrine/road-craft.mjs';
import {pair,oak,cedar,ruby,blue,pine,curve,crag,doorway,flower,hull,worker,ripple,
 scale,landing,cottage,evergreen,lamp,fruitTree,finial,worked} from './craft.mjs';

const clay='b84821',teal='168e85';
const chalk=['6d3e32','c06637','934b2f','dab67c'];
function ewer(m,p,k,dye,handles=true){
 scale(m,p,k,f=>{
  const profile=[[0,.222],[.064,.229],[.182,.297],[.428,.333],[.559,.267],[.687,.143],[.881,.147],[.937,.194],[.979,.191]];
  f.lathe(zero,profile,j=>[brass,dye,dye,gold,dye,dye,gilt,dye][j],GLAZE,10,.052,.25,null,false);
  f.ring([0,.98,0],.139,.192,gold,METAL,10);
  f.rod([0,.68,0],[0,.824,0],.114,.135,ink,GLAZE,10);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   f.tri(arc(zero,a-.289,.334,.431),arc(zero,a+.289,.334,.431),arc(zero,a,.281,.165),ivory,GLAZE);
  }
  if(handles)for(const d of pair)f.tube([[d*.144,.835,0],[d*.328,.871,0],[d*.42,.797,0],
   [d*.402,.647,0],[d*.279,.53,0]],.045,gold,METAL,5);
 });
}

// Shafts of clay were lifted alongside the central vent. Through each
// firebox the arch stays dark above the shifting orange tips of the fire.
function flue(m,p,k,paint){
 scale(m,p,k,f=>{
  const profile=[[-.163,1.176],[.871,1.164],[1.256,1.103],[1.628,1.036],[1.863,.991],
   [2.192,.787],[2.743,.54],[3.636,.453],[3.869,.492],[4.097,.579],[4.195,.556]];
  f.lathe(zero,profile,(j,i)=>j===3||j===8?paint:j===6?clay:i%4?'b64022':'c5592c',
   STONE,16,PI/16,0,null,false);
  for(const [h,r] of [[.899,1.201],[1.576,1.116],[1.867,1.033],[3.689,.522],[4.089,.621]]){
   f.rod([0,h,0],[0,h+.075,0],r,r,h===1.576?paint:brass,METAL,16, false);
  }
  for(let i=0;i<8;i++){
   const a=i*TAU/8,point=(r,y)=>arc(zero,a,r,y);
   f.rod(point(.239,2.486),point(.412,3.257),.086,.066,gold,METAL,5);
   f.tri(arc(zero,a-.326,.787,2.213),arc(zero,a+.326,.787,2.213),point(.556,2.778),gold,METAL);
  }
  f.ring([0,4.196,0],.413,.559,gold,METAL,16);
  f.rod([0,3.849,0],[0,4.019,0],.465,.498,'f06716',GLOW,12);
  for(let i=0;i<8;i++){
   const a=(i+.5)*TAU/8;
   const q=arc(zero,a,.549,4.13);
   f.box(q,[.216,.268,.127],paint,GLAZE,a);
  }
  f.box([0,.743,.929],[1.553,1.654,.448],paint);
  doorway(f,[0,.111,1.171],1.412,1.398,'6a1a0d','e09347',false);
  for(let i=-2;i<=2;i++)f.rod([i*.184,.082,1.222],[i*.184,.691,1.222],.032,.037,brass,METAL,6);
  flower(f,[0,1.769,1.002],.266,teal);
 });
}
function bottleWorks({m,moving,tick},r,s,vent){
 for(let j=0;j<5;j++){
  const p=arc(zero,j*TAU/5,1.115);
  crag(m,r,p,r(1.17,1.364),1.028,r(.989,1.292),chalk,.122*s);
 }
 const k=s===1?1.211:1.034;
 flue(m,[.146*s,.963,.242],k,pine);
 flue(m,[-1.223*s,.806,-1.147],.757,blue);
 const flames=moving('Beneath the brick arch',[.146*s,1.09,.242+1.201*k],f=>{
  for(let j=-2;j<=2;j++){
   f.lathe([j*.173,0,0],[[0,.121],[.233,.126],[.413,.069],[.74-.096*Math.abs(j),.015]],
    i=>i===2?'ffc338':j%2?'f1650e':'ff9b23',GLOW,5,0,0,([x,y,z],a,i,h)=>[x+.055*sin(j+h*1.6),y,z]);
  }
 });
 const lip=.963+4.033*k;
 const sparks=[0,1,2].map(i=>moving('Draught · '+i,[.146*s,lip+.525,.242],f=>{
  for(let j=0;j<5;j++){
   const p=arc(zero,TAU*j/5,r(.071,.267),r(.061,.32));
   f.rod(p,shift(p,.042,.154),.037,.009,j%2?'fc6621':gilt,GLOW,5);
  }
 }));
 tick((t,state,clip)=>{
  const cool=worked(state,clip,vent);
  flames.scale.y=1.11-.757*cool+.093*sin(t*4.4+s)+.104*cos(t*2.941);
  flames.rotation.z=.074*sin(t*3.514+s);
  for(let i=0;i<sparks.length;i++){
   const a=(t*.943+i/3)%1;
   const ember=sparks[i];
   ember.visible=cool<1;
   ember.position.y=lip+1.068*a;
   ember.rotation.y=1.46*t+2.32*i;
   ember.scale.setScalar(Math.max(.012,(1-cool)*sin(a*PI)));
  }
 });
}

// A kick wheel with its flywheel below the bench. The clay and the
// traced band of slip turn together under the potter's hands.
function pottersPier({m,tick,moving},r,s){
 landing(m,[0,.773,0],3.113,2.163);
 const foot=[-.571*s,.794,.182];
 m.rod(foot,shift(foot,0,.49),.091,.074,brass,METAL,8);
 m.rod(shift(foot,0,.233),shift(foot,0,.284),.431,.434,oak,WOOD,8);
 const wheel=moving('Wet clay',shift(foot,0,.451),f=>{
  f.rod([0,-.013,0],[0,.091,0],.443,.452,cedar,WOOD,12);
  for(let i=0;i<6;i++)strut(f,arc(zero,i*TAU/6,.309,.099),arc(zero,i*TAU/6,.46,.099),.027,gold);
  ewer(f,[0,.106,0],.862,s>0?clay:teal,false);
 });
 worker(m,shift(foot,0,-.018,-.538),1.248,s>0?teal:ruby,.617);
 for(const d of pair){
  const x=s*(.867+d*.326);
  m.box([x,1.434,-.847],[.118,1.429,.163],oak,WOOD);
 }
 m.box([s*.827,1.27,-.612],[1.413,.118,.697],oak,WOOD);
 for(let i=0;i<6;i++){
  const x=s*(.39+i%3*.42);
  ewer(m,[x,i<3?.793:1.327,i<3?.462:-.597],r(.606,.887),[teal,ruby,blue][(i%3+(s>0?1:0))%3]);
 }
 tick(t=>{wheel.rotation.y=t*1.938+.484*sin(t*2.29)});
}

export function kiln({site,r,board}){
 for(const s of pair){
  site('Bottle ovens · '+s,[s*8.01,0,-3.597],-s*.289,ctx=>bottleWorks(ctx,r,s,board.goal),.537);
  site('Slipware · '+s,[s*8.047,0,1.245],-s*.457,ctx=>pottersPier(ctx,r,s),.061);
 }
 site('Faience cargo',[-6.157,.044,7.284],.321,({m,tick,mount})=>{
  hull(m,3.611,1.142,teal);
  for(let i=0;i<3;i++)ewer(m,[-.922+i*.637,.329,0],i===1?1.12:.881,[clay,teal,blue][i]);
  worker(m,[1.011,.32,0],1.044,ruby,.562,-.467);
  strut(m,[.588,1.299,-.482],[1.242,.003,.823],.033,oak,WOOD);
  ripple(m,zero,1.949,.627,'f5da99');
  tick(t=>{mount.rotation.x=.066*sin(t*1.516);mount.position.y=.044+.032*sin(t*1.914)});
 },.118);
}

const silt=['2d4740','654f35','4b682e','8a982c'];
function harbour({m,moving,tick},r,s,slip){
 for(let j=0;j<4;j++)evergreen(m,[s*(1.125+r(-.48,.61)),0,-.967-j*.458],r(2.94,5.76),'0d4245','558232');
 landing(m,[0,.928,0],3.141,3.151);
 if(s<0){
  cottage(m,[.224,.936,-.152],1.265,pine,ruby,'e5b57a');
  lamp(m,[.178,1.52,1.236],.229);
 }else{
  m.lathe([0,0,-.121],[[.633,1.023],[1.179,1.166],[1.437,1.104],[2.991,.829],[3.335,.967]],
   (j,i)=>j===2?i%2?'cf9156':'f1b962':pine,STONE,8,PI/8);
  doorway(m,[0,1.171,.983],.969,1.613,oak,blue,false);
  for(const x of [-.176,.176])strut(m,[x,1.892,1.029],[x,1.898,1.076],.048,gold);
  m.lathe([0,0,-.121],[[3.171,1.138],[3.353,1.148],[3.386,.793]],i=>i?gold:ruby,METAL,8,PI/8);
  for(let i=0;i<8;i++){
   const p=arc([0,3.327,-.121],PI/8+i*PI/4,.819);
   strut(m,p,shift(p,0,1.371),.062,blue,WOOD,6);
  }
  m.lathe([0,0,-.121],[[4.649,1.134],[4.721,1.171],[4.859,.951],[5.476,.218]],
   (j,i)=>j===2?i%2?'206b67':'158780':gold,GLAZE,8,PI/8);
  finial(m,[0,5.436,-.121],.613);
  const lampRoom=moving('Ferry light',[0,4.031,-.121],f=>{
   lamp(f,zero,.676,'ffbf61');
   for(const s of pair)f.box([s*.539,0,0],[.083,.836,.702],brass,METAL);
  });
  tick(t=>{lampRoom.rotation.y=t*.937});
 }
 const x=-s*1.347;
 strut(m,[x,0,1.382],[x,2.822,1.382],.077,oak,WOOD);
 const head=[x,2.567,1.382];
 m.rod(head,shift(head,0,.314),.147,.075,gold,METAL,7);
 const banner=moving('Wind vane',head,f=>{
  const pt=(t,d)=>[t*s*.946,-.446*d+.086*sin(t*5.61),.129*sin(t*6.874)];
  for(let j=0;j<5;j++){
   const a=j/5,b=(j+1)/5;
   f.quad(pt(a,0),pt(a,1),pt(b,1),pt(b,0),j===1?ivory:ruby,CLOTH);
  }
  for(const d of [0,1])f.tri(pt(1,d),pt(1,.5),[1.176*s,.116-.57*d,0],gold,CLOTH);
 });
 tick((t,state,clip)=>{
  // Fly the streamers at the masthead as each cart reaches the ferry.
  banner.position.y=2.182+.592*worked(state,clip,slip);
  banner.rotation.y=s*(.159+.271*sin(t*1.684+s)+.091*cos(t*3.149));
  banner.rotation.z=.116*sin(3.193*t);
 });
}

function orchard(m,r,s){
 for(let i=0;i<3;i++){
  const p=[s*.612*cos(i*2.7),0,-1.774+1.764*i],h=r(.759,1.179);
  crag(m,r,p,r(1.215,1.62),h,1.708,silt,.031);
  fruitTree(m,r,shift(p,0,h-.049),r(.928,1.437));
  const stake=shift(p,-.489*s,h-.231,.553);
  for(const d of pair)strut(m,shift(stake,d*.441),shift(stake,d*.476,.659),.052,oak,WOOD);
  for(const y of [.314,.527])strut(m,shift(stake,-.512,y),shift(stake,.485,y-.065),.059,cedar,WOOD);
  for(let j=0;j<12;j++){
   const q=arc(p,j*2.34,r(.84,1.012),h-.132);
   m.rod(q,shift(q,.071,r(.142,.389),-.049),.038,.052,r.pick(['bb9622','94ae35','657a19']),LEAF,4);
  }
 }
}
function nets({m,tick,moving},s){
 landing(m,[0,.494,0],2.652,1.399,oak);
 const span=1.011;
 for(const d of pair){
  strut(m,[d*span,-.21,0],[d*span,2.134,0],.061,oak,WOOD);
  strut(m,[d*span,1.981,0],[d*span,2.069,0],.092,gold);
 }
 const mesh=moving('Nets drying in the wind',[0,1.917,0],f=>{
  const at=(u,v)=>[u*span,-v*(1.101-.168*u*u)-.206*(1-u*u),.128*sin(4.751*u)*v];
  f.tube(curve(16,t=>at(t*2-1,0)),.033,ivory,CLOTH,5);
  for(let i=-6;i<=6;i++){
   const u=i/6;
   strut(f,at(u,0),at(u,1),.012,ivory,CLOTH,4);
   f.oval(at(u,1),[.046,.048,.045],gold,METAL,5,3);
  }
  for(let i=1;i<=5;i++)f.tube(curve(12,t=>at(t*2-1,i*.2)),.012,ivory,CLOTH,4);
 });
 worker(m,[.491,.512,.325],1.054,pine,.487,-2.671);
 tick(t=>{mesh.rotation.x=-.111+.128*sin(t*2.162+s)});
}

// Ferry Steps. A sapling’s roots are tied in a shirt. This small
// boat is already afloat, well away from the two operable trolleys.
export function mooring({site,r,board}){
 for(const [i,s] of pair.entries()){
  site('Ferry Steps · '+s,[s*8.599,0,-4.119],-s*.354,ctx=>harbour(ctx,r,s,board.cargo[i][1]),.482);
  site('The apple shore · '+s,[s*9.237,0,.784],-s*.347,({m})=>orchard(m,r,s));
 }
 site('Drying rack',[6.682,0,5.244],-.632,ctx=>nets(ctx,1),.294);
 site('Candle Row',[-7.383,.031,6.081],-.503,({m,tick,mount})=>{
  hull(m,3.796,1.266,ruby);
  const root=[-.369,.292,0];
  m.lathe(root,[[0,.346],[.229,.394],[.397,.308],[.494,.136],[.562,.191]],i=>i===2?pine:ivory,CLOTH,8);
  for(const s of pair){
   m.tube([shift(root,0,.428),shift(root,s*.279,.342,.166),shift(root,s*.347,.277,.191)],.062,ivory,CLOTH,5);
   m.rod(shift(root,s*.194,.525,0),shift(root,s*.337,.419,.072),.079,.066,pine,CLOTH,6);
  }
  fruitTree(m,r,shift(root,0,.478),.819,false,true);
  worker(m,[.763,.331,.011],1.241,ruby,.379,-.864);
  strut(m,[.278,.036,.911],[.96,1.273,-.434],.038,oak,WOOD);
  ripple(m,zero,2.089,.744,'c2deb3');
  tick(t=>{mount.rotation.x=.066*sin(t*1.81);mount.rotation.z=.028*cos(t*1.352);
   mount.position.y=.044+.032*sin(t*1.914)});
 },.226);
}
