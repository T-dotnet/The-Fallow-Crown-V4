// The storm hoist is slung between insulated towers. The service cables
// go under the timber walks. All high voltage runs behind the living cast.
import {PI,TAU,arc,shift,lerp,zero,cos,sin,smooth,METAL,GLAZE,GLOW,
 WOOD,ENAMEL,gold,gilt,brass} from '../shrine/forge.mjs';
import {ray,strut,stamp,cord,local,arch,oak} from '../shrine/road-craft.mjs';
import {both,aperture,marine} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {rosette} from '../varda/land-guilds.mjs';
import {sheave,banks} from './land-tools.mjs';

const oxide='7b391e',copper='d06d38',blue='12284d',enamel='103961',volt='8edfff';
const rail=6.323,back=-6.411;
function insulator(m,p,size){
 stamp(m,p,0,size,t=>{
  t.lathe(zero,[[0,.194],[.061,.206],[.094,.143],[.176,.086],[.742,.084],[.783,.131]],
   j=>j===3?enamel:copper,METAL,9);
  for(let j=0;j<4;j++){
   const y=.174+.129*j;
   t.lathe([0,y,0],[[0,.123],[.034,.188],[.063,.162],[.091,.092]],i=>i?i===1?'4085ad':blue:'84bbd3',GLAZE,8);
  }
  t.oval([0,.827,0],[.142,.136,.142],gold,METAL,8,4);
 });
}
function tower(m,r,x){
 const s=Math.sign(x);
 stamp(m,[x,0,-.182],0,1,t=>{
  t.lathe(zero,[[-.19,.941],[.47,.926],[.726,.789],[1.94,.724],[2.127,.841],[2.249,.733],[3.26,.672],[3.482,.823],
   [3.581,.738],[4.436,.621],[4.511,.772],[4.692,.731]],(j,i)=>[3,6,9].includes(j)?oxide:i%2?blue:'182e46',GLAZE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   strut(t,arc(zero,a+.374,.804,.453),arc(zero,a+.374,.658,4.524),.037,copper);
   stamp(t,arc(zero,a,.682,2.341),a,1,f=>aperture(f,r,zero,.251,.787,'ffda65',marine));
  }
  const roof=t.lathe([0,4.643,0],[[0,.783],[.086,.823],[.172,.607],[.74,.382],[1.438,.167],[1.713,.121]],
   (j,i)=>j===0?copper:i%3?blue:enamel,GLAZE,12);
  for(let i=0;i<12;i+=2)t.tube(roof.map(row=>row[i]),.026,copper,METAL,4);
  t.rod([0,6.29,0],[0,6.996,0],.103,.011,gilt,METAL,8);
  t.oval([0,6.497,0],[.132,.09,.129],copper,METAL);
  strut(t,[0,6.364,0],[-s*.261,rail,.318],.042,gilt);
  t.oval([-s*.261,rail,.318],[.112,.111,.118],volt,GLOW,8,4);
  sheave(t,[0,3.914,.718],.413,oxide);
 });
}
function conduit(m,s){
 // The cables lie along a shallow catenary from each capstan.
 const a=[s*4.839,3.916,.584],b=[s*1.43,5.833,.279];
 for(const y of [-.173,.121])cord(m,shift(a,0,y),shift(b,0,y),.035,.412,copper,METAL);
 const joint=(t,y)=>shift(lerp(a,b,t),0,y-.412*sin(t*PI));
 for(let j=1;j<8;j++){
  const p=joint(j/8,.011);
  strut(m,shift(p,0,-.195),shift(p,0,.111),.008,gilt);
  if(j%2)m.oval(shift(p,0,-.244),[.052,.106,.066],'f49f44',GLOW,6,3);
 }
}

function filament(m,r,s){
 const points=[],n=20;
 for(let i=0;i<=n;i++){
  const t=i/n,energy=sin(PI*t);
  const q=[s*(1.568+t*(4.581-1.568)),energy*(.449*sin(5*PI*t)+r(-.236,.236)),.136+energy*r(-.116,.116)];
  if(i%5===2){
   const a=shift(q,s*.109,-.202,.034),b=shift(a,s*.183,.007,.014);
   m.tube([q,a,b,shift(b,-s*.054,-.214)],[.016,.01,.008,.003],volt,GLOW,4);
  }
  points.push(q);
 }
 m.tube(points,.024,'7ebceb',GLOW,4);
 m.tube(points.map(p=>shift(p,0,.009,.022)),.011,'c9ffff',GLOW,4);
}
function car(m){
 // The lit cage has an open front and a sliding bronze grille.
 m.box([0,.072,0],[1.731,.169,1.047],blue,GLAZE);
 m.box([0,.166,0],[1.826,.063,1.089],gold,METAL);
 m.box([0,.759,-.439],[1.476,1.294,.126],enamel,GLAZE);
 for(const s of both){
  const x=.731*s;
  m.box([s*.662,.617,.477],[.211,.872,.079],oxide,METAL);
  m.box([s*.656,.629,.532],[.087,.566,.039],blue,ENAMEL);
  for(const d of both)strut(m,[x,.19,d*.461],[x,1.319,d*.461],.05,gold);
  for(const j of [-1,0,1])strut(m,[x,.204,j*.224],[x,1.287,j*.224],.026,copper);
  for(let i=0;i<4;i++){
   const z=.493,x=s*(i+.5)*.141;
   strut(m,[x,.15,z],[x,1.286,z],.016,gilt);
  }
 }
 m.box([0,1.274,0],[1.678,.147,1.137],oxide,METAL);
 m.lathe([0,1.344,0],[[0,1.139,.749],[.078,1.267,.842],[.412,.423,.311],[.448,.391,.267]],
  (j,i)=>j===0?copper:i%2?blue:enamel,GLAZE,4,PI/4);
 for(const s of both)for(const d of both)strut(m,[s*.872,1.426,d*.601],[s*.34,1.773,d*.243],.033,gold);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.309;
  m.box([x,.702,-.354],[.259,.786,.039],i%2?'ffb051':'fb7f23',GLOW);
 }
 rosette(m,[0,.751,.537],.304,'aa3117',10);
}
function hoist(ctx){
 const {r,landmark,make,board,updates}=ctx;
 const train=landmark('Stormlift · the long saddle',[0,0,back],m=>{
  for(const s of both){
   tower(m,r,4.839*s);
   conduit(m,s);
   const x=1.421*s;
   m.lathe([x,0,-.169],[[-.178,.683],[1.276,.549],[1.432,.459],[4.766,.161],[4.92,.277],[5.091,.204],[5.94,.161]],
    j=>j===3||j===1?copper:blue,GLAZE,6);
   m.box([x,5.766,.124],[.696,.453,.641],blue,GLAZE);
   sheave(m,[x,5.788,.482],.261,oxide);
   insulator(m,[1.568*s,5.681,.136],.769);
  }
  // A pierced horseshoe arch, with its keystone exactly above the car.
  arch(m,r,[0,5.461,.128],1.142,1.426,0,PI,.679,marine,GLAZE,21);
  for(const d of [1.166,1.394])m.ring([0,5.461,.148],d-.03,d+.03,gold,METAL,44,'xy',0,PI);
  for(let i=0;i<14;i++){
   const p=ray([0,5.461,.18],1.277,(i+.5)*PI/14);
   m.rod(p,shift(p,0,0,.048),.068,.042,gilt,METAL,6);
  }
  m.box([0,5.857,.134],[2.768,.137,.297],oxide,METAL);
  crossKey(m,[0,6.972,.171],.302);
  for(const s of both)strut(m,[s*.934,.067,-.341],[s*.934,5.887,-.341],.063,copper);
 });
 const spark=make('High arc',[0,rail,0],m=>{for(const s of both)filament(m,r,s)},train);
 const lift=make('Hanging lift',[0,3.131,.308],car,train);
 const pulley=make('Hoist · copper drum',[0,6.124,.343],m=>sheave(m,zero,.438,copper,10),train);
 const cables=make('Hoist · chains',[0,5.853,.322],m=>{
  for(const s of both){
   const x=s*.268;
   strut(m,[x,0,.017],[x,-1,.017],.024,'ebc57b',METAL,5);
   strut(m,[x,0,-.221],[x,-1,-.221],.016,copper);
  }
 },train);
 updates.push((t,state,v,still,clip)=>{
  const e=clip?.event,closed=state.bells??[];
  let n=board.relays.filter(id=>closed.includes(id)).length;
  if((e?.kind==='beacon'||e?.kind==='charge')&&board.relays.includes(e.to))
   n+=smooth(.133,.803,clip.progress)-Number(closed.includes(e.to));
  lift.position.y=3.141+.266*n+.048*sin(t*1.749);
  lift.rotation.z=.018*sin(t*1.884);
  cables.scale.y=5.87-lift.position.y-1.746;
  pulley.rotation.z=-2.711*(lift.position.y-3.111);
  // Slow, continuous changes of curvature instead of flashes.
  spark.scale.y=.91+.242*sin(t*2.3)+.117*cos(t*3.31);
  spark.rotation.x=.14*sin(t*1.116);
 });
}

function walks(ctx){
 const {board:b,base:m,r}=ctx;
 for(const id of b.bridges){
  const p=b.point(id),vertical=['G4','G6','C7','K7'].includes(id);
  const a=vertical?PI/2:0,P=local(p,a);
  for(let i=-3;i<=3;i++){
   const x=i*.14;
   m.box(P(x,-.072,0),[.131,.149,r(.863,.917)],r.pick(oak),WOOD,a);
   for(const s of both)m.box(P(x,.008,s*.306),[.041,.012,.039],gold,METAL,a+.36);
  }
  for(const s of both){
   strut(m,P(-.512,-.147,s*.301),P(.512,-.147,s*.301),.047,copper);
   strut(m,P(-.498,-.061,s*.438),P(.498,-.061,s*.438),.039,gold);
   strut(m,P(-.509,-.382,s*.32),P(.507,-.379,s*.32),.018,blue,GLAZE);
   strut(m,P(-.463,-.124,s*.334),P(0,-.364,s*.33),.027,oxide);
   strut(m,P(.469,-.124,s*.334),P(0,-.364,s*.33),.027,oxide);
   const side=b.near(id,vertical?s:0,vertical?0:s);
   if(b.cell(side))continue;
   const post=d=>P(d*.47,.226,s*.449);
   for(const d of both)strut(m,shift(post(d),0,-.347),post(d),.024,gold);
   cord(m,post(-1),post(1),.013,.058,'c78951');
  }
 }
}

function relays(ctx){
 const {board:b,base:m,make,control,updates}=ctx;
 for(const id of [...b.relays,b.hoist]){
  const p=shift(b.point(id),id==='C5'?-.374:.374,.018,-.361);
  insulator(m,p,.728);
  const coil=make('Relay · '+id,shift(p,0,.602),t=>{
   t.oval(zero,[.093,.144,.093],volt,GLOW,8,5);
   for(const s of both){
    const curve=Array.from({length:13},(_,i)=>arc(zero,TAU*i/12,.128,.061*sin(i*PI/6)*s));
    t.tube(curve,.013,gilt,METAL,4);
   }
   t.rod([0,.127,0],[0,.29,0],.026,.009,gilt,METAL,6);
  });
  control(id,(open,t)=>{
   coil.rotation.y=t*1.84;
   coil.position.y=p[1]+.622+.117*open;
   coil.scale.setScalar(1+.302*open+.044*sin(t*2.94));
  });
 }
 for(const id of b.conductors){
  const p=b.point(id);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   m.ring(shift(p,0,.012),.339,.394,copper,METAL,5,'xz',a,a+.709);
   m.quad(arc(p,a,.31,.014),arc(p,a+.16,.418,.014),arc(p,a+.248,.422,.014),
    arc(p,a+.19,.31,.014),gilt,METAL);
  }
  const sparks=make('Current · '+id,p,t=>{
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    t.tri(arc(zero,a,.414,.032),arc(zero,a+.3,.373,.137),arc(zero,a+.691,.426,.031),volt,GLOW);
   }
  });
  updates.push((t,s)=>{
   sparks.visible=!!(s.charged?.includes(id)||s.intents?.some(x=>
    x.actor==='field'&&x.element==='storm'&&x.tiles.includes(id)));
   sparks.rotation.y=t*.749;
   sparks.scale.y=.925+.179*sin(4.21*t);
  });
 }
}
function moorings(ctx){
 const {landmark,make,updates}=ctx;
 for(const s of both){
  const pier=landmark('Turbine · '+s,[4.155*s,0,4.73],m=>{
   m.box([0,.412,0],[1.529,1.126,.702],blue,GLAZE);
   m.box([0,1.021,0],[1.673,.128,.862],copper,METAL);
   for(const d of both)insulator(m,[d*.614,1.092,0],d===s?.937:.623);
   strut(m,[0,.714,-.391],[0,.714,.614],.084,brass);
  });
  const turn=make('Turbine blades · '+s,[0,.714,.63],m=>sheave(m,zero,.809,oxide,12),pier);
  updates.push(t=>{turn.rotation.z=s*(t*.481+.071*cos(t*1.214))});
 }
}
export function landscape(ctx){
 walks(ctx);
 hoist(ctx);
 relays(ctx);
 moorings(ctx);
 banks(ctx);
}
