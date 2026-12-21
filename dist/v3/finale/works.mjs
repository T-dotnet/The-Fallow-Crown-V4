import {Forge,PI,TAU,sin,cos,zero,arc,shift,mix,gold,gilt,brass,ivory,ink,
 STONE,METAL,GLOW,WOOD,GLAZE} from '../../shrine/forge.mjs';
import {strut,ray,stamp} from '../../shrine/road-craft.mjs';
import {rim,shard} from '../../lantern/land-tools.mjs';
import {pair,oak,cedar,ruby,blue,pine,curve,crag,doorway,flower,hull,worker,ripple,
 evergreen,finial,lamp,worked} from './craft.mjs';

const sandstone=['614745','b78054','976546','f0ca88'];
const amethyst=['652e82','a466ca','d798e5','8b4eaf','472d74','8852bb'];
const malachite=['128d75','23957b','82e6b8','498076','144a50','2b9382'];
function crystals(m,r,p,k,n){
 for(let j=0;j<n;j++){
  const q=arc(p,j*2.39,k*r(.08,.47));
  shard(m,q,k*r(.43,1.35),k*r(.121,.242),j%3?malachite:amethyst,k*r(-.34,.34),j);
 }
}

// A surviving run of the aqueduct. Each arch has an open soffit. The
// stone trough is dry, with ringed sections of the masons’ new pipe laid
// in the bed and the flared mouth turned toward the cutting floor.
function gallery(m,r,s){
 const length=2.12;
 for(let j=0;j<3;j++){
  const x=(j-1)*length;
  m.box([x,1.13,0],[.55,2.77,.84],r.pick(sandstone.slice(1,3)));
  for(const [y,w,h] of [[.28,.82,.59],[.676,.74,.217],[2.197,.653,.139],[2.372,.77,.193]]){
   m.box([x,y,0],[w,h,.947],y===2.197?'23877c':'d8ad79');
  }
  flower(m,[x,1.6,.444],.204,pine);
 }
 for(const i of [-1,1]){
  const mid=i*length*.5;
  for(let j=0;j<12;j++){
   const angle=j*PI/12,h=angle+PI/12;
   const wedge=(a,z)=>[mid+.815*cos(a),2.457+.815*sin(a),z];
   const edge=(a,z)=>[mid+1.052*cos(a),3.619,z];
   const rad=(a,z)=>[mid+1.055*cos(a),2.457+1.055*sin(a),z];
   for(const z of [-.434,.434]){
    m.quad(wedge(angle,z),wedge(h,z),rad(h,z),rad(angle,z),j%2?'e6b674':'c98c5b');
    m.quad(rad(angle,z),rad(h,z),edge(h,z),edge(angle,z),j%3?'a86f51':'946353');
   }
   m.quad(wedge(angle,.434),wedge(h,.434),wedge(h,-.434),wedge(angle,-.434),'673f32');
  }
 }
 m.box([0,3.664,0],[4.823,.164,1.01],'e0b585');
 for(const z of pair)m.box([0,3.774,z*.463],[4.858,.153,.094],'438073',GLAZE);
 const mouth=2.018*s;
 m.rod([-2.472,4.031,0],[2.467,4.031,0],.327,.327,'bc7138',METAL,12);
 for(let i=-3;i<=3;i++){
  const x=i*.729;
  m.rod([x-.061,4.031,0],[x+.062,4.031,0],.375,.375,i%2?brass:gilt,METAL,12);
 }
 const ring=(radius,z)=>curve(15,t=>ray([mouth,4.036,z],radius,TAU*t)).slice(1);
 const pipe=[[.254,.127],[.289,.477],[.387,.72],[.577,.956],[.619,1.001]];
 for(let i=1;i<pipe.length;i++){
  const a=ring(...pipe[i-1]),b=ring(...pipe[i]);
  m.join(a,b,i===4?gilt:i===1?brass:'b36328',METAL);
 }
 m.fan(ring(.264,.46),ink);
 rim(m,[mouth,4.036,1.043],.567,.63,.091,gold,16);
}

// Long breastshot wheel. Paired rims keep the buckets square, their
// ends alternately slipping under the water and coming up full.
function scoop(m){
 for(const z of [-.206,.272]){
  rim(m,[0,0,z],1.319,1.474,.062,oak,30);
  m.ring([0,0,z+.01],1.397,1.464,gold,METAL,30,'xy');
 }
 for(let i=0;i<15;i++){
  const a=i*TAU/15;
  if(i%3!==0)strut(m,ray(zero,.203,a),ray(zero,1.397,a),.055,cedar,WOOD,5);
  const f=new Forge();
  f.box([0,0,0],[.35,.067,.675],i%2?'8d4621':'ab5e2e',WOOD);
  f.box([.153,.016,0],[.061,.081,.701],i%3?brass:gilt,METAL);
  f.box([-.144,.047,0],[.074,.12,.646],pine,GLAZE);
  m.stamp(f,ray(zero,1.428,a),0,1,0,a-PI/2);
 }
 m.rod([0,0,-.619],[0,0,.315],.294,.295,brass,METAL,10);
 flower(m,[0,0,.336],.326,pine);
}

// A narrower axle fits the tray between the last switchback and the
// gilded lip. The outlying aqueduct and mine stay on the open-water map.
function drain(site,board){
 site('East spillway',[6.79,0,-1.04],-.58,({m,moving,tick})=>{
  const centre=[0,.948,0];
  const wheel=moving('Buckets of the quarry drain',centre,f=>stamp(f,zero,0,.68,scoop));
  for(const d of pair){
   const z=.377*d;
   for(const side of pair){
    const foot=[side*.54,.014,z];
    m.box(foot,[.247,.22,.197],brass,METAL);
    strut(m,foot,[0,.948,z],.069,oak,WOOD,6);
   }
   strut(m,[-.427,.226,z],[.427,.226,z],.048,cedar,WOOD);
  }
  strut(m,[0,.948,-.54],[0,.948,.46],.127,brass,METAL,10);
  flower(m,[0,.948,.482],.213);
  tick((t,state,clip)=>{
   const cuts=board.anchors.reduce((n,id)=>n+worked(state,clip,id),0);
   wheel.rotation.z=.236*t+.414*cuts;
  });
 },.098);
}

export function quarry({site,r,board,diorama}){
 if(diorama)drain(site,board);
 else for(const s of pair){
  site('Dry aqueduct · '+s,[s*8.342,0,-5.641],-s*.706,({m})=>{
   gallery(m,r,s);
   for(let i=0;i<4;i++){
    const p=[-1.6+i*1.35,0,-1.45];
    const h=r(2.84,5.109);
    crag(m,r,p,1.42,h,1.131,sandstone,.27*s);
    crystals(m,r,shift(p,0,h-.097),.87,4);
   }
  });
  site('Cut face · '+s,[s*8.406,0,-.814],-s*.33,({m,moving,tick})=>{
   crag(m,r,[0,0,-.421],1.625,3.06,1.27,sandstone,.19*s);
   crag(m,r,[s*1.13,0,-.631],1.275,4.41,1.36,sandstone,.34*s);
   crystals(m,r,[s*1.42,4.179,-.644],1.429,7);
   crystals(m,r,[-s*.342,2.917,-.804],.957,5);
   if(s===1){
    const wheel=moving('Buckets of the quarry drain',[0,1.328,1.24],scoop);
    for(const d of pair)strut(m,[d*.698,-.087,1.783],[0,1.338,1.783],.097,oak,WOOD);
    flower(m,[0,1.334,1.85],.188);
    tick((t,state,clip)=>{
     const faults=board.anchors.reduce((n,id)=>n+worked(state,clip,id),0);
     wheel.rotation.z=.236*t+.414*faults;
    });
   }else{
    m.box([-.298,1.376,.476],[2.66,3.023,.759],'87513c');
    doorway(m,[-.193,.067,.887],1.832,2.487,'161923','e3ad69',false);
    for(const x of [-1.322,.873]){
     m.box([x,1.284,.944],[.161,2.73,.18],oak,WOOD);
     strut(m,[x*.615,1.91,.982],[x,2.609,.982],.077,cedar,WOOD);
     lamp(m,[x,2.142,1.113],.218);
    }
    m.box([-.219,2.762,1.007],[2.828,.214,.271],cedar,WOOD);
    for(const k of pair)strut(m,[-.199+k*.288,.439,.89],[-.199+k*.288,.369,3.241],.051,gold);
    for(let i=0;i<8;i++)m.box([-.199,.351,1.038+i*.327],[.903,.114,.183],oak,WOOD);
    const cart=moving('The last skip',[-.191,.481,1.34],f=>{
     f.box([0,.319,0],[.851,.468,.957],cedar,WOOD);
     for(const h of [.121,.462])f.box([0,h,0],[.881,.092,.987],brass,METAL);
     crystals(f,r,[0,.494,0],.57,6);
     for(const d of pair)for(const e of pair)f.rod([d*.338,0,e*.31],[d*.476,0,e*.31],.14,.14,ink,METAL,6);
    });
    tick(t=>{cart.position.z=2.032+.634*sin(t*.791);cart.position.y=.514-.029*cart.position.z});
   }
  },s===1?.185:1.04);
 }
 site('Cut marble for the palace',diorama?[5.24,.048,5.39]:[-.031,.048,7.786],-.088,({m,mount,tick})=>{
  if(diorama)mount.scale.setScalar(.67);
  hull(m,3.427,1.162,pine);
  for(let j=0;j<3;j++)m.box([-.178,.461+.209*j,0],[1.51-.114*j,.199,.716],j%2?'d4a678':'efd2a6');
  for(const d of pair)m.tube([[-.18+d*.41,.317,-.39],[-.18+d*.41,1.007,-.368],[-.18+d*.41,1.007,.373],[-.18+d*.41,.31,.397]],.026,oak,WOOD,5);
  worker(m,[1.056,.329,0],.909,ruby,.431,-1.43);
  strut(m,[1.307,.104,-.567],[.694,1.358,.712],.034,oak,WOOD);
  ripple(m,zero,1.849,.65,'91d5bd');
  tick(t=>{mount.rotation.x=.066*sin(t*1.359);mount.position.y=.047+.032*cos(t*1.759)});
 },.147);
}

const glacier=['12335b','3296aa','457fa1','bbf4ee'];
const frozen=['17416e','5295bf','a1e4eb','73c8da','cef7e8','2b5b94'];
function floe(m,r,w,d,thickness=.24){
 const n=9,edge=Array.from({length:n},(_,i)=>{
  const a=TAU*(i+r(-.17,.17))/n,k=r(.81,1.08);
  return [w*sin(a)*k,thickness+r(-.046,.041),d*cos(a)*k];
 });
 const water=edge.map(([x,_,z])=>[x*1.1,-.162,z*1.1]);
 const shelf=edge.map(([x,y,z])=>[x*1.053,y-.066,z*1.053]);
 m.join(water,shelf,i=>frozen[i%4],GLAZE);
 m.join(shelf,edge,'8bd1db',GLAZE);m.fan(edge,'cfede5',STONE);
 for(let i=1;i<8;i+=3){
  const [x,y,z]=edge[i],at=(u,h)=>[x*u,thickness+(y-thickness)*u+.011,z*u+h];
  m.tri(at(1,0),at(.38,0),at(.691,.073),'79b6ce',GLAZE);
 }
}

// The cutters have a signal bell of their own, struck with an oak beam
// when the ice bears weight. Its bronze tongue trails the swinging cup.
function signal({m,moving,tick},side,control){
 const base=1.172;
 m.box([0,base-.137,0],[1.84,.249,1.221],'749cba');
 m.box([0,base,0],[1.932,.111,1.26],'ccf6f7');
 for(const s of pair){
  for(const z of [-.429,.429]){
   const p=[s*.615,base,z],q=shift(p,0,1.755);
   strut(m,p,q,.097,cedar,WOOD,6);
   for(const y of [.23,1.41])m.rod(shift(p,0,y),shift(p,0,y+.066),.111,.111,gold,METAL,6);
   strut(m,shift(q,0,-.469),shift(q,-.451*s),.052,oak,WOOD);
  }
  const ridge=[0,3.825,.797],tip=[s*1.133,2.911,.797];
  m.tri(tip,ridge,[0,2.838,.796],blue,GLAZE);
  m.quad(tip,ridge,shift(ridge,0,0,-1.613),shift(tip,0,0,-1.613),'d7f0e2');
  strut(m,tip,ridge,.071,gold,METAL,6);
  for(let i=0;i<6;i++)m.rod(shift(tip,0,0,-.292*i),shift(tip,0,-.225-.161*cos(i*2.83),-.292*i),.046,0,'86edfa',GLAZE,5);
 }
 finial(m,[0,3.73,0],.713);
 flower(m,[0,3.202,.839],.291,blue);
 m.box([0,2.863,0],[1.8,.14,1.414],brass,METAL);
 m.rod([0,2.744,-.51],[0,2.744,.58],.079,.079,gold,METAL,8);
 const bell=moving('The ice bell',[0,2.744,0],f=>{
  f.lathe(zero,[[-1.073,.507],[-1.008,.51],[-.91,.413],[-.512,.298],[-.33,.263],[-.244,.086],[-.022,.076]],
   j=>j===2?'9a4927':gold,METAL,14);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   f.tri(arc(zero,a-.264,.432,-.93),arc(zero,a+.264,.432,-.93),arc(zero,a,.366,-.552),gilt,METAL);
  }
 });
 const tongue=moving('Trailing clapper',[0,-.435,0],f=>{
  strut(f,zero,[0,-.742,0],.034);
  f.oval([0,-.731,0],[.105,.125,.11],gold,METAL,7,3);
 },bell);
 tick((t,state,clip)=>{
  const held=worked(state,clip,control);
  const a=t*1.291+side,b=t*2.731+side;
  bell.rotation.z=mix(.124*sin(a),.493*sin(b),held);
  tongue.rotation.z=mix(.107*sin(a-.97),.397*sin(b-.97),held);
 });
}

export function rimeway({site,r,board}){
 for(const [i,s] of pair.entries()){
  site('Blue ice · '+s,[s*8.478,0,-5.072],-s*.293,({m})=>{
   for(let j=0;j<8;j++){
    const x=r(-1.28,1.777),z=r(-1.821,.452),h=1.87-.398*z+.616*x*s;
    crag(m,r,[x,0,z],1.348,h,.947,glacier,s*.33,7);
    shard(m,[x,h*.54,z],r(2.56,6.27),r(.659,1.017),frozen,r(-1.2,1.36),j*.427);
   }
   for(let j=0;j<5;j++){
    const x=(j-2)*.694,z=.756+.467*cos(j*2.348);
    crag(m,r,[x,0,z],.966,.793,1.192,glacier,.02,6);
    evergreen(m,[x,.724,z],r(.979,2.759),'194361','217475',true);
   }
  });
  site('Cutter’s refuge · '+s,[s*8.654,0,-1.371],-.427*s,ctx=>{
   const {m}=ctx;
   crag(m,r,[0,0,0],1.41,1.122,1.207,glacier,.06);
   if(i)signal(ctx,s,board.sluices[i]);
   else{
    for(let j=0;j<5;j++){
     const x=r(-.782,.591),z=r(-.586,.53);
     evergreen(m,[x,.961,z],r(1.37,3.96),'143747',pine,true);
    }
    for(let j=0;j<6;j++)shard(m,[r(-1,1),.391,.919],r(.425,1.47),r(.216,.407),frozen,.149,j);
   }
  });
  site('Pressure ridge · '+s,[s*9.36,.04,2.697],.207*s,({m,mount,tick})=>{
   floe(m,r,1.418,.702);
   for(let j=0;j<6;j++)shard(m,[r(-.76,.807),.158,r(-.369,.156)],r(.413,1.23),.248,frozen,.229,j);
   ripple(m,zero,1.62,1.014,'b7f4f4');
   tick(t=>{mount.rotation.x=.066*sin(t*1.84);mount.position.z=2.697+.211*sin(t*.718+s)});
  },.262);
  site('Plates of drift ice · '+s,[s*3.189,.048,6.854],-.428*s,({m,mount,tick})=>{
   for(const [x,z,k] of [[-.46,.08,.959],[.627,.621,.526],[1.357,.114,.392],[-1.652,.251,.335]]){
    stamp(m,[x,0,z],r(),k,q=>floe(q,r,1.013,.685,.157));
   }
   tick(t=>{mount.position.z=6.854+.198*sin(t*.871+s);mount.rotation.y=-.428*s+.132*sin(t*.39+s)});
  },.297);
 }
 site('The cutters’ sounding boat',[-7.983,.072,6.453],-.477,({m,mount,moving,tick})=>{
  hull(m,3.02,1.018,'973324');
  worker(m,[-.677,.341,0],.928,'c84521',.516,.892);
  const pole=moving('Ice probe',[-.491,.811,.148],f=>{
   strut(f,[-.366,.877,-.261],[1.098,-.834,.586],.034,oak,WOOD);
   strut(f,[.925,-.633,.489],[1.102,-.845,.596],.048,gold);
  });
  m.box([.337,.443,0],[.731,.269,.538],cedar,WOOD);
  for(const d of pair)m.box([.347+d*.25,.454,0],[.041,.292,.568],gold,METAL);
  strut(m,[.814,.28,0],[.814,1.404,0],.035);
  lamp(m,[.814,1.096,0],.163);
  ripple(m,zero,1.571,.568,'adedef');
  tick((t,state,clip)=>{
   const secure=worked(state,clip,board.sluices[0]);
   mount.position.y=.068+.041*sin(t*1.82);mount.rotation.z=.049*cos(t*1.362);
   pole.rotation.z=.264*secure+(.126-.08*secure)*sin(t*1.497);
  });
 },.373);
}

// Stormward wheels. A blade is a twisted ribbon between two curved
// brass spars. Its leading edge catches the light on the upstroke.
const copper='bc642b',violet='7842b5',spark='dca5ff';
const slate=['25283f','685067','4a4052','8b8494'];
function sails(m,hand){
 rim(m,[0,0,-.116],1.487,1.574,.086,copper,36);
 for(let i=0;i<6;i++){
  const p=(u,left=0)=>{
   const a=TAU*i/6+hand*(.514*u-.123*u*u+left*(.185+.359*sin(u*PI*.917)));
   return ray(zero,.296+1.527*u-.139*left*u,a,.141*left-.072*u);
  };
  for(let j=0;j<5;j++){
   const a=j/5,b=(j+1)/5;
   m.quad(p(a),p(a,1),p(b,1),p(b),j===4?copper:j===0?blue:i%2?'16989c':'23bdba',GLAZE);
   m.quad(p(a,.184),p(a,.286),p(b,.286),p(b,.184),gilt,METAL);
  }
  m.tube(curve(5,u=>p(u)),.038,gilt,METAL,5);
  strut(m,p(1),p(1,1),.029,gold);
  m.rod(p(.845,.554),shift(p(.845,.554),0,0,.097),.073,.046,ivory,METAL,6);
 }
 m.rod([0,0,-.847],[0,0,.257],.236,.41,brass,METAL,10);
 flower(m,[0,0,.268],.435,blue);
}

function coil(m,p,k){
 stamp(m,p,0,k,f=>{
  f.lathe(zero,[[0,.599],[.104,.597],[.22,.338],[1.058,.233],[1.224,.134],[1.344,.11]],
   j=>j===2?'34235f':gold,METAL,10);
  for(let i=0;i<5;i++){
   const y=.325+i*.164,d=.495-.026*i;
   f.rod([0,y,0],[0,y+.086,0],d-.076,d,i%2?copper:gilt,METAL,12);
   f.rod([0,y+.087,0],[0,y+.141,0],d*.71,d*.72,'985ddb',GLOW,10);
  }
  f.oval([0,1.432,0],[.221,.221,.221],gilt,METAL,8,4);
 });
}

export function stormlift({site,r,board}){
 for(const [j,s] of pair.entries()){
  const high=j?4.957:4.255;
  site('Stormward sails · '+s,[s*8.15,0,-3.872],-s*.277,({m,tick,moving})=>{
   for(let i=0;i<6;i++){
    const p=arc(zero,TAU*i/6,.931);
    crag(m,r,p,r(.67,1.171),r(.831,2.073),.842,slate,.283*s,6);
   }
   m.box([0,1.329,0],[2.185,1.539,1.724],blue,GLAZE);
   for(const y of [1.681,2.046])m.box([0,y,0],[2.306,.137,1.787],copper,METAL);
   for(const d of pair)for(const z of pair){
    const foot=[.923*d,2.046,.658*z],head=[d*.316,high+.311,z*.318];
    strut(m,foot,head,.116,brass);
    strut(m,foot,[-d*.273,high,.289*z],.058,copper);
    m.rod(foot,shift(foot,0,.227),.183,.163,gilt,METAL,6);
   }
   const rotor=moving('Windward turbine',[0,high,1.073],f=>sails(f,s));
   m.rod([0,high,-.768],[0,high,.65],.441,.489,blue,GLAZE,12);
   const p=[s*.824,1.016,-1.088];
   strut(m,p,shift(p,0,high-.365),.142,brass);
   coil(m,shift(p,0,high-.412),.885);
   const start=shift(p,0,high+.793);
   for(const d of [.1,-.114]){
    m.tube(curve(12,t=>shift(start,-s*1.721*t,d-3.639*t+2.641*t*t,-2.323*t)),.031,brass,METAL,5);
   }
   m.rod([-s*.897,-.07,-3.411],[-s*.897,high+.932,-3.411],.297,.113,blue,GLAZE,8);
   finial(m,[-s*.897,high+.931,-3.411],.494);
   tick(t=>{rotor.rotation.z=s*(t*.552+.074*sin(t*1.19)+.472)});
  },.169);
  site('Ley collector · '+s,[s*8.859,0,.529],-.286*s,({m,moving,tick})=>{
   crag(m,r,zero,1.462,1.164,1.187,slate,-s*.058);
   m.lathe(zero,[[.821,1.201],[.996,1.129],[1.192,1.109],[1.341,1.22]],
    j=>j===1?blue:copper,METAL,10);
   for(const d of pair)coil(m,[d*.719,1.325,0],.812);
   const current=moving('Lightning in the gap',[0,2.489,0],f=>{
    f.tube([[-.721,0,0],[-.402,.264,0],[-.135,.131,0],[.133,.399,0],[.423,.201,0],[.721,0,0]],
     [.039,.069,.061,.071,.047,.034],spark,GLOW,5);
    f.tube([[-.721,0,0],[-.286,-.251,.08],[.096,-.164,.035],[.346,-.281,-.06],[.721,0,0]],
     .043,'b258ff',GLOW,5);
   });
   const globe=moving('Spinning armillary',[0,2.116,0],f=>{
    f.oval(zero,[.252,.252,.252],violet,GLOW,8,5);
    rim(f,zero,.376,.421,.047,gold,20);
    f.ring(zero,.406,.463,ivory,METAL,18);
   });
   tick((t,state,clip)=>{
    const lit=worked(state,clip,board.relays[j+1]);
    current.scale.y=.638+.465*lit+.17*sin(t*2.821);
    current.rotation.x=.462*sin(t*2.27+s);
    globe.rotation.set(.525,s*t*.867,.244);
   });
  },.281);
  site('Insulated float · '+s,[s*6.039,.061,6.065],s*.514,({m,mount,tick})=>{
   m.lathe(zero,[[-.183,.549],[.144,.749],[.231,.753],[.41,.532]],j=>j===1?gold:blue,GLAZE,8);
   coil(m,[0,.396,0],.711);
   ripple(m,zero,.937,.922,'adb8ed');
   tick(t=>{mount.rotation.x=.117*sin(t*1.661+s);mount.rotation.z=.068*cos(t*1.492)});
  },.211);
 }
}
