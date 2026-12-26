// The Ember Foundry. Each mill is a single cutaway with two counter-
// rotating wheels. The casting pot is canted forward on its trunnions.
import {Forge,PI,TAU,arc,shift,zero,STONE,METAL,GLOW,gold,brass} from '../../../shrine/forge.mjs';
import {arch,crag,ray,stamp,strut,slab} from '../../../shrine/road-craft.mjs';
import {rim,sheave} from '../../../lantern/land-tools.mjs';
import {sides,cord,disk} from './goldwork.mjs';

const iron='342d36',gunmetal='4e4446',copper='b76638',rust='863b21';
const fire='ff5e0e',white='ffda70',coal=['413134','39282a','533634','271e28'];
const brick=['642c23','8b4024','773226','492a26','62302a'];

function gear(m,p,size,n){
 sheave(m,p,size,gunmetal,n/2);
 for(let i=0;i<n;i++){
  const a=TAU*i/n,b=PI*.58/n;
  m.panel([ray(p,size*.956,a-b),ray(p,size*1.113,a-b*.81),ray(p,size*1.113,a+b*.81),ray(p,size*.956,a+b)],copper,METAL,.13*size);
 }
}
function stack(m,r,x,h,w){
 const p=[x,0,-.53],measure=t=>w*(1-.36*t);
 m.lathe(p,[[0,w*1.15],[.7,w],[h-.83,w*.67],[h-.66,w*.81],[h-.14,w*.78],[h,w*.85],[h,w*.59],[h-.34,w*.54]],
  (i,j)=>i===1?brick[j%4]:i<5?iron:coal[3],STONE,14);
 for(let i=0;i<4;i++){
  const y=h*(.35+i*.15),rad=measure(y/h)+.038;
  m.lathe(shift(p,0,y),[[0,rad],[.124,rad-.01],[.157,rad-.094]],j=>j?brass:gunmetal,METAL,14,0,0,null,false);
 }
 for(const y of [h-.67,h-.14])m.lathe(shift(p,0,y),[[0,w*.83],[.104,w*.85]],copper,METAL,14,0,0,null,false);
 m.lathe(p,[[h-.24,w*.529],[h-.2,w*.36],[h-.18,w*.13]],j=>j?'ff9736':fire,GLOW,14);
 for(let j=0;j<10;j++){
  const a=j*TAU/10;
  strut(m,arc(p,a,w*.79,h-.56),arc(p,a,w*.789,h-.22),.039,fire,GLOW);
 }
}
// A vitrified brick throat with a riveted collar and a separate grate.
function hearth(m,r,p,w){
 stamp(m,p,0,w,t=>{
  const q=[0,0,.06];
  disk(t,zero,1.04,iron,METAL,28);
  disk(t,q,.944,'b3200b',GLOW,32);
  disk(t,[0,-.016,.077],.803,fire,GLOW,30);
  t.oval([0,-.23,.065],[.622,.481,.069],white,GLOW,12,6);
  arch(t,r,[0,0,.13],1.02,1.32,0,TAU,.42,brick,STONE,25);
  rim(t,[0,0,.21],.822,1.048,.18,iron,24);
  t.ring([0,0,.218],.84,.9,copper,METAL,24,'xy');
  for(let j=0;j<16;j++)disk(t,ray([0,0,.25],.966,j*TAU/16),.047,gold,METAL,6);
  for(let j=-3;j<=3;j++){
   const x=.217*j,h=Math.sqrt(.748-x*x);
   strut(t,[x,-h,.167],[x,h,.167],.046,iron,METAL,6);
  }
  for(let j=0;j<13;j++){
   const x=(j-6)*.113,z=.077;
   t.rod([x,-.35,z],[x+r(-.103,.103),r(-.03,.71),z],.13,.002,j%3?'ffa418':white,GLOW,5);
  }
 });
}
function blast(m,r){
 const p=[0,2.41,-.65];
 m.lathe(p,[[-2.52,2,1.31],[-1.86,1.89,1.21],[.84,1.61,1.17],[1.84,1.08,.88],[2.04,.78,.67],[2.76,.69,.54]],
  (j,i)=>j===2||j===4?iron:brick[i%4],STONE,16,PI/16);
 for(const [y,w,d] of [[.71,2,1.31],[3.16,1.72,1.22],[3.44,1.63,1.18],[4.37,.99,.79],[5.17,.821,.641]]){
  m.lathe([0,y,-.65],[[0,w,d],[.136,w,d],[.155,w*.93,d*.92]],i=>i?copper:gunmetal,METAL,16,PI/16,0,null,false);
 }
 hearth(m,r,[0,2.36,.48],1.105);
 for(const s of sides){
  // Steam lines duck under the charging deck and return to the tuyères.
  const route=[[s*3.02,3.26,0],[s*1.93,3.26,.34],[s*1.55,3.54,.39],[s*1.39,4.21,.25],[s*.75,4.62,-.39]];
  m.tube(route,.178,copper,METAL,8);
  for(const [x,y,z] of route.slice(1))m.oval([x,y,z],[.24,.22,.22],iron,METAL,8,4);
  strut(m,[s*.47,.16,1.27],[s*.47,.86,.44],.096,gunmetal);
  m.tube([[s*.21,.67,.48],[s*.21,.43,.83],[s*.21,.02,1.27]],[.157,.161,.21],fire,GLOW,7);
 }
 gear(m,[0,4.09,.391],.491,12);
}
function mill(m,r,s,h){
 stack(m,r,-.92*s,h,.798);
 stack(m,r,1.172*s,h-.85,.67);
 m.box([0,.94,0],[4.61,2,.94],r.pick(brick));
 for(let i=0;i<6;i++)slab(m,r,[(i-2.5)*.788,2.18,0],.78,1.24,.245,r.pick(coal));
 for(const x of [-2.18,0,2.18]){
  for(const z of [-.25,.54])m.box([x,1.66,z],[.172,3.38,.187],iron,METAL);
  m.box([x,1.93,.611],[.32,.5,.17],copper,METAL);
  for(const y of [1.82,2.056])disk(m,[x,y,.714],.06,gunmetal,METAL,6);
 }
 for(const x of [-1.095,1.095]){
  hearth(m,r,[x,1.205,.473],.68);
  for(const d of sides)strut(m,[x-d*1.08,2.15,.55],[x+d*1.08,3.24,.55],.076,gunmetal);
 }
 for(const y of [2.21,3.35])m.box([0,y,.54],[4.71,.144,.301],iron,METAL);
 strut(m,[-2.336,3.39,.707],[2.336,3.39,.707],.041,copper);
 const hook=cord(m,[-2.34,3.32,.81],[2.34,3.32,.81],.49,gunmetal,.041);
 strut(m,hook,shift(hook,0,-.42),.032,copper);
 rim(m,shift(hook,0,-.54),.097,.175,.072,brass,12);
}

function pour(m,r){
 for(const s of sides){
  m.box([s*.82,1.17,0],[.22,2.45,.38],iron,METAL);
  for(const d of sides)strut(m,[s*.82,.02,d*.83],[s*.82,1.45,0],.12,gunmetal);
  for(const y of [.22,.78,1.53,2.27])m.box([s*.82,y,0],[.27,.128,.44],copper,METAL);
  disk(m,[s*.82,1.85,.233],.126,brass,METAL);
  crag(m,r,[s*.68,.21,0],.85,1.75,.51,coal[0]);
 }
 m.box([0,2.47,0],[2.07,.19,.37],gunmetal,METAL);
 for(const s of sides)strut(m,[s*.39,2.43,0],[s*.64,1.52,0],.041,copper);
 const pot=new Forge();
 pot.lathe(zero,[[-.66,.319],[-.53,.54],[.28,.704],[.35,.778],[.45,.757],[.45,.617],[.24,.585]],
  j=>j===3||j===0?copper:iron,METAL,14);
 for(const y of [-.49,.14])pot.lathe([0,y,0],[[0,.67+y*.196],[.086,.69+y*.196]],brass,METAL,14,0,0,null,false);
 pot.lathe(zero,[[.34,.595],[.374,.48],[.379,.23]],j=>j?'ffc53f':fire,GLOW,16);
 for(let j=0;j<12;j++)pot.rod(arc(zero,j*PI/6,.623,-.341),arc(zero,j*PI/6,.69,.09),.024,.036,r.pick([fire,rust]),GLOW,5);
 m.stamp(pot,[0,1.43,0],0,1,.657);
 for(let i=-1;i<=1;i++){
  const x=i*.129;
  m.tube([[x,1.35,.713],[x,1.26,.892],[x,1.05,.977],[x,.39,1.102],[x,.036,1.16],[x,-.09,1.42]],
   [.11,.112,.108,.079,.134,.21],i?fire:'ffca5c',GLOW,6);
 }
 for(let i=0;i<16;i++){
  const q=arc([0,.03,1.18],r(0,TAU),r(.25,.49),r(.01,.25));
  m.rod(q,shift(q,.014,.088,.04),.029,.014,i%3?fire:white,GLOW,5);
 }
}
function scrap(m,r){
 for(let i=0;i<7;i++)crag(m,r,[r(-.6,.56),r(.1,.48),r(-.6,.43)],r(.56,1.38),r(.7,1.4),.82,r.pick(coal));
 for(let i=0;i<9;i++){
  const p=[r(-.71,.67),r(.17,.39),r(-.61,.58)];
  m.oval(p,[.105,.08,.102],i%2?fire:'bb3917',GLOW,5,3);
 }
 const wheel=new Forge();
 gear(wheel,zero,.527,12);
 m.stamp(wheel,[0,.399,-.14],r(-.6,.6),1,-.58);
}
export function foundry({board,landmark,make,updates,vents,r},k){
 landmark('Diorama · Blast furnace',[0,-.1,-7.43],m=>blast(m,r));
 vents.push([0,5.23,-8.08]);
 for(const s of sides){
  const h=r(5.51,6.33),x=s*4.086;
  const works=landmark('Diorama · Rolling mill '+s,[x,-.11,-7.38],m=>mill(m,r,s,h));
  vents.push([x-s*.92,h-.11,-7.91],[x+s*1.172,h-.96,-7.91]);
  const radius=.732;
  const a=make('Diorama · Drum '+s,[-s*.871,3.39,.946],m=>gear(m,zero,radius,18),works);
  const b=make('Diorama · Pinion '+s,[s*.416,3.38,.951],m=>gear(m,zero,radius*2/3,12),works);
  updates.push((t,state,view,still)=>{
   const angle=still?.17:t*.12;
   a.rotation.z=angle*s;b.rotation.z=PI/12-1.5*angle*s;
  });
  const pot=landmark('Diorama · The pour '+s,[s*7.47,-.087,-4.184],m=>pour(m,r));
  pot.rotation.y=-s*.244;
  for(const z of [-.65,2.15])landmark('Diorama · Slag '+s+' '+z,[s*r(7.29,7.68),-.135,z],m=>scrap(m,r));
 }
}
