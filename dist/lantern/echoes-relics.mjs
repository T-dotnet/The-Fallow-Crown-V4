// The three human echoes are workings of gold, enamel and water. Their
// wheat, seven teeth and paired clock faces match the Keeper's machines.
import {group,PI,shift,zero,cos,sin,lerp,METAL,ENAMEL,GLOW,STEEL,WOOD,CLOTH} from '../shrine/forge.mjs';
import {sheaf} from '../shrine/foreshore-granary-relief.mjs';
import {both,row,ray,cast,ear,grain,stone,bolt,rim,wheel,wheelwork,blade,lantern,relief,
 night,iron,garnet,verdigris,lapis,bronze,brass,saffron,leaf,ice} from './crown-work.mjs';

function twin(parent,work){
 const left=group(parent);
 work(left);
 const right=left.clone();
 left.scale.x=-1;
 parent.add(right);
 return [left,right];
}

function shield(m){
 const outer=[[0,-1.683],[.736,-.964],[1.033,-.256],[1.064,.746],[.789,1.081],[.367,1.29],
  [0,1.58],[-.367,1.29],[-.789,1.081],[-1.064,.746],[-1.033,-.256],[-.736,-.964]];
 const at=(s,z)=>outer.map(([x,y])=>[s*x,s*y,z-.112*x*x]);
 const hull=at(1,.04),lip=at(.899,.134);
 relief(m,hull,[0,.061,.216],night,STEEL,.237,saffron,.953);
 m.join(at(.948,.091),lip,leaf,METAL);
 for(const [r,c] of [[.874,lapis],[.812,verdigris],[.758,night]])
  m.fan(at(r,.154+(1-r)*.18),c,ENAMEL,[0,0,.242+(1-r)*.17]);
 for(let i=0;i<hull.length;i++){
  const q=hull[(i+1)%hull.length],p=hull[i];
  for(let j=0;j<3;j++)bolt(m,shift(lerp(p,q,(j+.5)/3),0,0,.054),.031,j===1?leaf:brass);
 }
 // A crown of lancets grows out of each outer shoulder.
 for(let i=0;i<4;i++){
  const p=[.291+.197*i,.827-.186*i,-.067];
  const q=[.665+.383*i,1.958-.288*i,-.199];
  blade(m,p,q,.172,.072,i%2?lapis:verdigris,false);
  grain(m,shift(p,0,0,.071),shift(q,0,0,.047),.039,leaf);
 }
 for(const s of both){
  ear(m,[s*.062,-1.303,.251],[s*.697,-.418,.217],.862,4);
  stone(m,[s*.891,.511,.091],.066,.105,garnet);
 }
 wheel(m,[0,.118,.282],.793,.161,garnet,ENAMEL,32);
 rim(m,[0,.118,.313],.823,.037,.127,leaf);
 stone(m,[0,1.147,.202],.144,.198,ice,GLOW);
}
export function shields(root,paint){
 const arms=twin(root,p=>{
  cast(p,paint,'Gatekeeper · lapis shield',shield);
  cast(p,paint,'Gatekeeper · seven spokes',m=>wheelwork(m,zero,.686,14,verdigris),[0,.118,.464]);
 });
 return {arms};
}

function barge(m){
 // The blue gunwale sweeps up at both ends. Cross sections close around
 // a real keel so a bank exposes the painted ribs below the waterline.
 const profile=[[-1.415,.042,.499],[-1.279,.097,.29],[-.923,.329,.142],[-.371,.457,.087],
  [.375,.447,.094],[.924,.342,.229],[1.234,.153,.496],[1.358,.041,.889]];
 const ribs=profile.map(([x,w,y])=>{
  const p=(k,v)=>[x,v+y,w*k];
  return [p(-1,.233),p(-.992,.116),p(-.813,-.074),p(-.583,-.228),p(0,-.291),
   p(.583,-.228),p(.813,-.074),p(.992,.116),p(1,.233),p(.827,.267),p(-.827,.267)];
 });
 for(let i=1;i<ribs.length;i++){
  m.join(ribs[i-1],ribs[i],j=>[leaf,lapis,verdigris,night,lapis,'127691','1a487a',leaf,brass,bronze,saffron][j],ENAMEL);
 }
 for(const ring of [ribs[0],ribs.at(-1)])m.fan(ring,leaf,METAL);
 for(const i of [0,1,3,5,7,8])
  m.tube(ribs.map(q=>q[i]),i===0||i===8?.032:.018,i===1||i===7?ice:leaf,i===1||i===7?GLOW:METAL,5);
 for(const i of [2,3,4,5])m.tube(ribs[i].slice(0,9),.023,brass,METAL,5);
 for(let i=0;i<9;i++){
  const x=(i-4)*.199;
  const p=[x,.156+.111*x*x,.468-.094*x*x];
  stone(m,p,.078,.071,i%2?ice:lapis,i%2?GLOW:ENAMEL,6);
 }
 // Red pennon, lantern staff, three bundles of the rescued seed.
 m.rod([-.872,.3,0],[-.872,1.846,0],.041,.023,brass,METAL,7);
 m.rod([-.888,1.424,0],[-1.359,1.48,0],.03,.024,leaf,METAL,6);
 m.rod([-1.302,1.487,0],[-1.302,1.328,0],.012,.012,night,STEEL,5);
 lantern(m,[-1.302,1.145,0],.147);
 const flags=[[[-.871,1.854,0],[-.871,1.489,0]],[[-1.208,1.918,.086],[-1.166,1.607,.113]],
  [[-1.667,1.856,-.117],[-1.376,1.68,-.071]]];
 for(let i=1;i<flags.length;i++){
  const [a,b]=flags[i-1],[c,d]=flags[i];
  m.quad(a,b,d,c,garnet,CLOTH);m.rod(a,c,.018,.007,leaf,METAL,4);
 }
 for(const s of [-1,0,1]){
  const p=[s*.481+.111,.351+.02*s,.081+.081*(1-Math.abs(s))];
  m.lathe(p,[[0,.169],[.213,.118],[.369,.159]],bronze,WOOD,8);
  m.lathe(p,[[.153,.142],[.232,.137]],leaf,METAL,8);
  sheaf(m,shift(p,0,.298,.043),s===0?1.131:.778,s===0?5:3);
 }
 for(let i=0;i<3;i++){
  const a=[1.23,.884,.083],b=[1.58-i*.13,1.225+i*.131,.049];
  grain(m,a,b,.092,leaf);
 }
 stone(m,[1.292,.93,.107],.089,.128,ice,GLOW);
}
export function ferries(root,paint){
 return {boats:twin(root,p=>cast(p,paint,'Ferryman · seed ferry',barge))};
}

function lintel(m){
 const seat=[0,1.793,0];
 for(const s of both){
  const p=[s*1.864,0,-.132];
  m.lathe(p,[[0,.471],[.156,.532],[.26,.431],[.331,.39],[1.481,.323],[1.609,.397],[1.747,.443],[1.873,.41]],
   j=>[bronze,leaf,brass,lapis,leaf,brass,saffron][j],METAL,12);
  for(let j=-2;j<=2;j++){
   const x=.346*sin(j*.671),z=.346*cos(j*.671);
   m.rod(shift(p,x,.295,z),shift(p,x*.92,1.526,z*.92),.047,.031,j%2?saffron:leaf,METAL,6);
  }
  lantern(m,shift(p,0,1.822,.473),.204);
 }
 const arch=(r,z)=>row(34,t=>ray(seat,r,t*PI,z));
 const a=arch(1.512,.138),b=arch(2.211,.147);
 m.join(a,b,i=>i%2?brass:saffron,METAL,false);
 m.join(b,arch(2.211,-.48),bronze,METAL,false);
 m.join(a,arch(1.512,-.48),lapis,ENAMEL,false);
 m.join(arch(1.701,.169),arch(2.014,.169),lapis,ENAMEL,false);
 for(const r of [1.553,1.682,2.042,2.179])m.tube(arch(r,.176),.042,leaf,METAL,5);
 for(let i=1;i<18;i++){
  const t=PI*i/18;
  const at=(r,a=0,z=.21)=>ray(seat,r,t+a,z);
  grain(m,at(1.693),at(2.09),.111,i%2?leaf:verdigris);
  if(i%2)stone(m,at(1.877,0,.242),.059,.072,ice,GLOW);
 }
 for(let j=-3;j<=3;j++){
  const a=PI/2+j*.266;
  const p=ray(seat,2.061,a),q=ray(seat,2.657+(j%2?.03:.287),a);
  blade(m,p,q,.213,0,j%2?garnet:verdigris,false);
  grain(m,shift(p,0,0,.084),shift(q,0,0,.061),.067,leaf);
 }
}
function door(m){
 const profile=[[0,0,0],[1.514,0,0],[1.514,1.792,0],
  ...row(12,t=>[1.514*cos(.082+t*(PI/2-.082)),1.792+1.514*sin(.082+t*(PI/2-.082)),0])];
 relief(m,profile,[.722,1.355,.151],lapis,ENAMEL,.177,saffron,.936);
 for(let i=0;i<6;i++){
  const x=.127+i*.252;
  const y=1.754+Math.sqrt(1.496**2-x*x);
  m.rod([x,.148,.055],[x,y,.059],.023,.017,leaf,METAL,5);
 }
 for(let i=0;i<4;i++){
  const y=.229+i*.539;
  m.box([.746,y,.135],[1.461,.104,.062],iron,STEEL);
  for(const x of [.146,.368,1.326])bolt(m,[x,y,.174],.042);
 }
 ear(m,[.279,.446,.211],[1.196,2.396,.225],1.52,6,leaf);
 // Both inner faces turn into view when the floodgates open.
 for(const x of [.14,.432,.741,1.05,1.36]){
  const y=1.74+Math.sqrt(1.497**2-x*x);
  m.rod([x,.12,-.188],[x,y,-.188],.034,.041,saffron,METAL,6);
 }
 m.box([.743,1.482,-.206],[1.462,.186,.093],verdigris,ENAMEL);
 for(const x of [.083,1.401])m.box([x,1.354,-.25],[.069,2.555,.074],leaf,METAL);
 wheel(m,[.762,1.47,-.266],.429,.029,brass,METAL,16);
 m.ring([.762,1.47,-.308],.324,.42,leaf,METAL,16,'xy');
 m.box([.76,1.474,-.348],[.337,.337,.175],garnet,ENAMEL,.252);
}
export function dam(root,paint){
 cast(root,paint,'Open River · seven keys',lintel);
 const gates=twin(root,p=>cast(p,paint,'Open River · hinged shutter',door,[-1.514,0,0]));
 const key=cast(root,paint,'Open River · crown seal',m=>wheelwork(m,zero,.561,14,verdigris),[0,2.033,.434]);
 return {gates,key};
}
