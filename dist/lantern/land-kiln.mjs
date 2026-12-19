// Chalk Hollow. The throat of a faience furnace is framed by two smaller
// kilns. The apprentices stand on removable stonecutters' cradles, outside
// the tactical square, so a fighter can stand beside the tools and knock.
import {PI,TAU,zero,arc,shift,sin,smooth,STONE,METAL,WOOD,GLAZE,GLOW,
 gold,gilt,brass,ivory,ink} from '../shrine/forge.mjs';
import {arch,stamp,strut,crag,star,ray,rush} from '../shrine/road-craft.mjs';
import {banks,firepot,rim,sheave} from './land-tools.mjs';
import {neighbour} from './land-neighbours.mjs';

const glaze='146160',dusk='123a44',brick='98381e',ember='ff8c29',chalk=['cca980','bb8555','ecc788','ddb17a'];

// A continuous band of hollow lozenges glazed into the curved wall.
function collar(m,p,r,h,n){
 const angle=TAU/n;
 m.lathe(p,[[-h-.04,r+.048],[-h,r+.048],[-h,r],[h,r],[h,r+.055],[h+.05,r+.055]],
  i=>i===2?dusk:gold,GLAZE,n,angle/2);
 for(let j=0;j<n;j++){
  const P=(a,y)=>arc(p,(j+a)*angle,r+.013,y*h);
  const l=P(-.477,0),u=P(0,.94),d=P(0,-.94),b=P(.477,0),tip=arc(p,j*angle,r+.051);
  m.tri(l,d,tip,glaze,GLAZE);m.tri(tip,d,b,ivory,GLAZE);
  m.tri(b,u,tip,glaze,GLAZE);m.tri(tip,u,l,gilt,METAL);
 }
}

function kiln({r,board:b,landmark,make,control,updates,vents}){
 const house=landmark('Chalk Hollow · the kiln',[0,0,-7.23],m=>{
  m.lathe(zero,[[-.2,1.66],[2.88,1.68],[3.24,1.44],[4.89,1.38],[5.21,1.16],[5.65,.85]],
   (i,j)=>i%2?brass:j%2?'af4828':brick,STONE,20,PI/20);
  collar(m,[0,2.97,0],1.6,.17,24);
  collar(m,[0,5.083,0],1.34,.146,20);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   strut(m,arc(zero,a,1.458,3.14),arc(zero,a,1.404,4.962),.051,i%2?gold:'6c2a1b',METAL,6);
   const p=arc(zero,a,1.148,5.24),q=arc(zero,a,.821,5.77);
   m.rod(p,q,.113,.068,glaze,GLAZE,6);
   strut(m,arc(zero,a,1.235,5.238),arc(zero,a,.891,5.72),.022,gold);
  }
  const p=[0,4.09,1.508];
  arch(m,r,p,.773,1.014,0,TAU,.593,chalk,STONE,24);
  rim(m,shift(p,0,0,.048),.737,.821,.216,'b56d2a');
  m.rod(shift(p,0,0,-.12),p,.76,.761,'d83e0b',GLOW,32);
  m.ring(shift(p,0,0,.007),.031,.647,ember,GLOW,24,'xy');
  star(m,shift(p,0,0,.012),.647,'fff1a2',12,'xy',GLOW);
  for(const side of [-1,1]){
   m.box([side*1.12,3.871,.95],[.278,1.433,.45],dusk,GLAZE);
   firepot(m,[side*1.12,4.58,1],.59);
  }
 });
 const wheel=make('Kiln · draught wheel',[0,4.09,1.66],m=>{
  rim(m,zero,.668,.753,.103,dusk,32);
  for(let i=0;i<12;i++){
   const a=TAU*i/12,P=(r,t,z=.009)=>ray(zero,r,a+t,z);
   m.panel([P(.081,0),P(.481,-.053),P(.732,.052),P(.72,.355),P(.417,.269)],i%2?glaze:dusk,GLAZE,.084,brass);
   m.quad(P(.432,.095,.016),P(.636,.116,.016),P(.721,.184,.016),P(.557,.192,.016),gilt,METAL);
   strut(m,P(.142,.018),P(.701,.024),.019,gold);
  }
  m.rod([0,0,-.211],[0,0,.041],.207,.168,gold,METAL,12);
  star(m,[0,0,.048],.147,ink,8);
  m.ring([0,0,.005],.704,.727,gilt,METAL,32,'xy');
 },house);
 const lid=make('Kiln · rising cowl',[0,5.55,0],m=>{
  m.lathe(zero,[[0,1.072],[.141,1.01],[.212,.766],[.628,.706],[.83,.841],[.892,.84]],
   i=>[dusk,glaze,'562622',brick,brass][i],GLAZE,16);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   m.rod(arc(zero,a,.755,.186),arc(zero,a,.692,.749),.086,.047,i%2?ember:gold,i%2?GLOW:METAL,5);
  }
  collar(m,[0,.918,0],.829,.112,16);
  m.lathe(zero,[[1,.834],[1.171,.697],[1.307,.749],[1.444,.766],[1.576,.509],[1.692,.173],[1.745,.13]],
   (i,j)=>i===2?gold:i===1?ink:j%2?dusk:glaze,GLAZE,16);
  for(let i=0;i<8;i++)m.tube([[0,1.761,0],arc(zero,i*PI/4,.51,1.607),arc(zero,i*PI/4,.763,1.45)],.025,gilt,METAL,5);
  m.lathe(zero,[[1.7,.15],[1.83,.097],[1.901,.16],[2.004,.121],[2.245,.014]],gold,METAL,10);
 },house);
 vents.push([0,7.18,-7.23]);
 control(b.goal,(v,t,broken,s)=>{
  const n=b.apprentices.filter(q=>s.bells?.includes(q)).length;
  wheel.rotation.z=-.15*sin(2.13*t)-n*.54-v*PI;
  wheel.scale.setScalar(1-v*.632);
  lid.position.y=5.55+.371*v+.014*sin(t*3);
 });
 // A pair of flues share the colour and setting of the central chamber.
 // The weighbeam and its chain move independently of the flame wheel.
 for(const side of [-1,1]){
  const flue=landmark('Potters’ row · '+side,[side*2.84,0,-6.031],m=>{
   m.lathe(zero,[[-.37,1.037],[2.261,1.012],[2.49,.945],[3.209,.95],[3.777,.554],[5.35,.433],[5.55,.535]],
    (i,j)=>i===3?glaze:i%2?brick:j%2?'b25833':'be6d41',STONE,12);
   collar(m,[0,3.162,0],.989,.169,16);
   collar(m,[0,5.194,0],.502,.139,12);
   for(let i=0;i<12;i++){
    const a=TAU*i/12;
    m.rod(arc(zero,a,.431,3.674),arc(zero,a,.39,5.06),.124,.079,i%2?'dbac70':'ecbb84',STONE,6,false);
    m.rod(arc(zero,a,.495,5.49),arc(zero,a,.457,5.777),.055,.019,gold,METAL,5);
   }
   m.lathe([0,5.481,0],[[0,.332],[.164,.209],[.295,.289],[.477,.033]],i=>i?ember:'fff39e',GLOW,8);
   for(let i=-1;i<=1;i++){
    const x=i*.231;
    m.box([x,2.613,.921],[.177,.438,.149],ink);
    m.box([x,2.628,1],[.078,.336,.026],ember,GLOW);
   }
  });
  vents.push([side*2.84,5.862,-6.031]);
  const beam=make('Chalk hoist · '+side,[0,4.475,0],m=>{
   strut(m,[0,0,0],[side*2.73,0,0],.117,'663827',WOOD,4);
   strut(m,[0,-.86,0],[side*1.743,0,0],.078,'7c4627',WOOD,4);
   for(const x of [.521,1.429,2.036,2.611])m.box([side*x,0,0],[.08,.209,.211],gold,METAL);
   sheave(m,[side*2.499,.004,.125],.295,brass,6);
  },flue);
  const line=make('Quarry tackle · '+side,[side*2.701,0,0],m=>{
   strut(m,zero,[0,-1,0],.033,brass);
  },beam);
  const tray=make('Chalk scale · '+side,line.position.toArray(),m=>{
   m.lathe(zero,[[-.42,.298],[-.362,.478],[-.255,.51]],i=>i?glaze:brass,GLAZE,8);
   for(let j=0;j<3;j++){
    strut(m,zero,arc(zero,j*TAU/3,.498,-.261),.013,gilt);
    crag(m,r,arc(zero,j*TAU/3,.21,-.146),.341,.321,.151,r.pick(chalk));
   }
  },beam);
  updates.push((t,s)=>{
   line.scale.y=.731+(.37+.19*(s.bells?.length??0))*(1+.47*sin(t*1.288+side));
   tray.position.y=-line.scale.y;
  });
 }
}

function cradles({base:m,board:b,make,updates,r}){
 for(const [i,id] of b.apprentices.entries()){
  const cell=b.cell(id),side=Math.sign(cell.x),p=shift(cell.p,side*.994,0);
  m.box(shift(p,0,-.105),[1.107,.21,.927],'69402b',WOOD);
  for(const z of [-.358,.358]){
   strut(m,shift(p,-side*.576,-.741,z),shift(p,side*.429,-.135,z),.068,'693c2a',WOOD,5);
   m.box(shift(p,0,-.064,z),[1.131,.051,.109],gold,METAL);
  }
  for(const dx of [-.412,.412]){
   m.box(shift(p,dx,.536,-.376),[.116,1.31,.127],glaze,GLAZE);
   m.box(shift(p,dx,1.112,-.376),[.164,.056,.165],gilt,METAL);
  }
  arch(m,r,shift(p,0,1.073,-.276),.341,.501,0,PI,.207,chalk,STONE,9);
  m.box(shift(p,0,.577,-.431),[.807,1.145,.084],ink);
  const person=make('Apprentice · '+id,p,t=>{
   neighbour(t,zero,-side*.421,1.08,[brick,glaze,'2f4765'][i],[ivory,'df5127','dda139'][i],true);
  });
  const stones=make('Fallen lintel · '+id,p,t=>{
   for(let j=0;j<12;j++){
    const q=arc(zero,j*2.399,.339*(1-j/12),.241+j*.041);
    crag(t,r,q,r(.288,.561),r(.313,.627),.344,r.pick(chalk));
   }
   strut(t,[-.474,.099,.196],[.374,.73,.147],.071,'74351f',WOOD);
  });
  updates.push((t,s,v,still,clip)=>{
   const e=clip?.event,aim=e?.to===id;
   const rescued=aim&&e.order==='use'?smooth(.22,.916,clip.progress):+(s.bells?.includes(id)??false);
   const vent=e?.to===b.goal&&e.order==='use'?smooth(.37,.895,clip.progress):+(s.bells?.includes(b.goal)??false);
   const falling=aim&&e.kind==='surge',crash=falling?smooth(.207,.537,clip.progress):+(s.buried?.includes(id)??false);
   const trapped=crash*(1-vent);
   const call=s.intents?.some(x=>x.actor==='field'&&x.to===id);
   stones.visible=trapped>.001;
   stones.position.y=p[1]+(falling?2.359*(1-crash*crash):-.818*vent);
   person.visible=rescued<.995&&trapped<.589;
   person.position.z=p[2]-.326*rescued;
   person.scale.y=1-.87*rescued-.416*trapped;
   person.rotation.z=.047*sin(t*(call?8:2.31)+i);
  });
 }
}

function scraps({base:m,r}){
 for(const side of [-1,1]){
  for(const [x,z,w] of [[5.591,-2.577,.83],[6.23,.386,.721],[5.12,2.34,.887],[3.97,4.162,.849],[1.963,5.47,.591]]){
   const p=[side*x,.33,z];
   crag(m,r,p,1.916*w,1.639*w,.681,'79483c');
   for(let i=0;i<6;i++){
    const q=arc(p,i*2.394,r(.13,.413)*w,r(.061,.333));
    crag(m,r,q,r(.262,.692),r(.39,.752),.431,r.pick(chalk));
    if(i%3===1)rush(m,r,q,.451,8);
   }
  }
 }
}

export function landscape(ctx){
 kiln(ctx);
 cradles(ctx);
 scraps(ctx);
 banks(ctx);
}
