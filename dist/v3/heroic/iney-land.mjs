// The crossing of the two bells. The east and west races retain their
// old sluice wheels. Past each, the warm spring can free one antler.
import {PI,TAU,sin,cos,shift,arc,zero,smooth,mix,GLAZE,METAL,GLOW,gold,gilt,brass} from '../../shrine/forge.mjs';
import {iceSlab,arch,stamp,strut,ray} from '../../shrine/road-craft.mjs';
import {makeLand} from '../../lantern/land.mjs';
import {atmosphere} from '../../lantern/land-air.mjs';
import {crag,doorway,cupola,evergreen,lamp} from '../finale/craft.mjs';
import {chaseSky} from '../finale/sky.mjs';
import {pair,white,steel,ice,light,lapis,indigo,red,rich,rose,bell} from './iney-craft.mjs';

const rime=['6b9eb6','b8dce2','7aacc4','5188a1','9fc9d3'];
const rock=['102744','2b5a72','4c8294','b4d7de'];
const facet=['296696','85d9e7','4192b5','38789a','b3e8ec','66bbd5'];

// Glacial prisms with a differently inclined break at each tip. Almost
// horizontal ones make the rim of the ice shelf look undercut.
function spar(m,r,p,radius,h,lean=0){
 const n=6,phi=r(0,TAU),cap=r(.61,.87);
 const edge=(i,k,y)=>shift(arc(p,phi+i*TAU/n,k*radius,y*h),lean*y);
 const top=edge(1,.21,1);
 for(let i=0;i<n;i++){
  const y=j=>cap+.09*sin(j*TAU/n);
  const a=edge(i,.87,y(i)),b=edge(i+1,.87,y(i+1));
  m.quad(edge(i,1,0),edge(i+1,1,0),b,a,facet[i],GLAZE);
  m.tri(a,b,top,i%3===0?ice:facet[(i+2)%n],i===3?GLOW:GLAZE);
 }
}

// A solid mount beneath the hind legs. The shell follows the cells
// absent from the survey. Keep its narrow front distinct from a square.
function throne({base:m,board:b,r}){
 const y=b.point(b.spawn.boss)[1];
 for(const [x,z,width,depth] of [[-.5,-4.5,4,2],[-1,-3,1,1],[1,-3,1,1]]){
  m.box([x,y*.5-.17,z],[width,y+.18,depth],rock[1],GLAZE);
  m.box([x,y-.065,z],[width,.126,depth],'a3c6d6',GLAZE);
  for(let i=0;i<width*6;i++){
   const p=[x+r(-.48,.48)*width,y+.001,z+r(-.43,.43)*depth];
   m.tri(p,shift(p,.119,.001,.031),shift(p,r(.109,.246),.003,.198),i%2?white:'84bbce',GLAZE);
  }
  for(const s of pair){
   const q=[x,y-.19,z+s*depth*.5];
   m.box(q,[width,.041,.018],rich,METAL);
   m.box(shift(q,0,.032),[width,.022,.021],gilt,METAL);
  }
 }
 for(let i=-6;i<=6;i++){
  const x=i*.346-.49;
  spar(m,r,[x,-.06,-5.644],r(.221,.421),r(2.294,3.126),r(-.28,.28));
 }
 for(const s of pair){
  for(let i=0;i<5;i++){
   const x=s*1.013+(i-2)*.176;
   spar(m,r,[x,.04,-2.548],r(.07,.12),r(1.34,1.987),r(-.12,.12));
  }
  // The antler seals have a corresponding socket at each combat seat.
  const p=b.point(b.spawn[s===-1?'left':'right']);
  for(const [a,d,c] of [[.301,.374,indigo],[.31,.327,gilt],[.352,.364,gold]])
   m.ring(shift(p,0,c===indigo?.015:.022),a,d,c,c===indigo?GLAZE:METAL,24);
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   m.tri(arc(p,a-.092,.308,.018),arc(p,a+.092,.308,.018),arc(p,a,.17,.028),gold,METAL);
  }
 }
}

function belfry({r,landmark,make,updates,board:b,art},s,i){
 const p=art.diorama?[s*5.456,0,-7.608]:[s<0?-5.456:8.988,0,s<0?-7.608:-6.59];
 const tower=landmark('Cliff bell · '+b.workers[i],p,m=>{
  crag(m,r,zero,1.794,1.258,1.537,rock,-s*.13);
  for(let j=-3;j<=3;j++)spar(m,r,[j*.346,.002,.965],.289,r(.818,1.781),j*.047);
  // A pierced arch on two fluted piers. The bell inside it swings
  // freely, with a second smaller pair on the corners of the drum.
  const rim=[0,5.04,.421];
  m.lathe(zero,[[1.188,1.46,1.064],[1.391,1.457,1.04],[1.425,1.382,.97],
   [2.474,1.32,.904],[2.538,1.409,1.008],[2.633,1.412,1.013],[2.693,1.353,.934]],
   j=>[lapis,gold,indigo,steel,gold,white][j],GLAZE,8,PI/8);
  for(let j=-1;j<2;j++){
   const a=j*PI/4,p=[sin(a)*1.236,1.574,cos(a)*.893];
   stamp(m,p,a,1,t=>doorway(t,zero,.485,.744,'f7a440',rime[0]));
  }
  for(const d of pair){
   const x=d*1.029;
   const pillars=[[2.671,.326],[2.748,.313],[2.827,.248],[3.068,.215],[4.662,.185],[4.82,.221],[4.867,.306],[5.043,.317]];
   const ribs=m.lathe([x,0,0],pillars,(j,k)=>j===1||j===5?gold:k%2?lapis:indigo,GLAZE,8,PI/8);
   for(let j=0;j<8;j+=2)m.tube(ribs.slice(1,7).map(row=>row[j]),.026,gold,METAL,5);
   rose(m,[x,4.939,.448],.184,8);
   lamp(m,[x,3.141,.387],.202,'ff9d39');
   for(let j=0;j<4;j++)spar(m,r,[x+d*j*.095,1.24,.556],r(.126,.218),r(1.32,2.205),d*.314);
  }
  arch(m,r,rim,.816,1.235,0,PI,.842,rime,GLAZE,16);
  for(const [a,d,c] of [[.796,.84,gilt],[.896,1.06,lapis],[1.067,1.111,gold],[1.197,1.229,gilt]])
   m.ring(shift(rim,0,0,.019),a,d,c,c===lapis?GLAZE:METAL,32,'xy',0,PI);
  for(let j=1;j<16;j++){
   const p=ray(rim,.977,PI*j/16,.028);
   m.rod(p,shift(p,0,0,.058),.064,.041,j%2?gilt:ice,METAL,6);
  }
  strut(m,[-1.171,5.042,0],[1.171,5.042,0],.083,rich);
  rose(m,[0,5.899,.511],.381);
  for(const d of pair){
   m.lathe([d*1.026,0,0],[[5,.173],[5.47,.178],[5.638,.267]],lapis,GLAZE,8);
   cupola(m,[d*1.026,5.659,0],.337,lapis);
   bell(m,[d*.688,4.852,0],.413,red);
  }
  m.lathe(zero,[[5.969,.49],[6.419,.48],[6.511,.638],[6.584,.631]],
   (j,k)=>j===0?k%2?lapis:steel:j===1?gold:rime[1],GLAZE,12);
  cupola(m,[0,6.565,0],.715,gold);
 });
 tower.rotation.y=-s*.266;
 const swing=make('Ringing bronze · '+b.workers[i],[0,5.059,0],m=>{
  bell(m,zero,1.439,red);
  for(let j=0;j<7;j++){
   const u=PI*(j-3)/7;
   spar(m,r,arc(zero,u,.579,-1.355),.068,-r(.196,.581),.036);
  }
 },tower);
 updates.push((t,state,view,still,clip)=>{
  const e=clip?.event,played=state.bells?.includes(b.workers[i]);
  const moving=e?.actor===(s<0?'left':'right')||e?.kind==='decree'||b.workers[i]===e?.to;
  const impact=moving?sin(PI*clip.progress):0;
  const entrance=Number.isFinite(view.entrance)?sin(PI*view.entrance):0;
  swing.rotation.z=s*(played?.026:.145)*sin(2.144*t+i)+s*(impact+.8*entrance)*sin(t*6.112)*.474;
 });
}

function cliffs({r,base:m,landmark,art}){
 // Islands of blue fir and the saw-toothed front of the glacier.
 for(const s of pair){
  for(const [x,z,w,h,d,n] of [[s<0?8.81:11.32,s<0?-7.12:-4.38,2.41,s<0?3.38:2.74,1.57,10],
   [s<0?8.46:9.66,-3.617,1.77,s<0?2.116:1.168,1.807,8],
   [8.395,-.73,1.53,1.304,1.48,5],[6.99,2.676,1.323,.541,1.658,4],[5.42,5.781,1.357,.418,.804,0]]){
   if(art.diorama&&x>8)continue;
   const p=[x*s,0,z];
   crag(m,r,p,w,h,d,rock,.091*s);
   if(n)landmark('Pines on the rime',p,f=>{
    for(let j=0;j<n;j++){
     const x=r(-.576,.576)*w,z=r(-.546,.52)*d;
     const height=r(.81,1.53)+h*r(.168,.772);
     if(j%4===0)spar(f,r,[x,h*.852,z],height*.211,height*.826,s*r(.104,.332));
     else evergreen(f,[x,h*.88,z],height,'114155','469285',true);
    }
   });
   for(let j=0;j<6;j++){
    const angle=r(-2.083,.113)*s;
    spar(m,r,shift(p,sin(angle)*w,-.046,cos(angle)*d),r(.09,.327),h*r(.48,1.036),s*r(-.276,.24));
   }
  }
  for(let j=0;j<13;j++){
   const x=s*r(2.247,5.714),z=r(-8.257,-7.362);
   const h=r(1.21,3.84)*(.49+.137*Math.abs(x));
   spar(m,r,[x,-.107,z],r(.33,.884),h,s*r(.23,.533));
  }
  // Golden reed tips and drifting plates right at the front of the island.
  for(let j=0;j<12;j++){
   const x=r(1.91,7.982),z=x<4.13?r(5.284,6.044):r(4.434,art.diorama?6.17:6.823);
   const w=r(.083,.459);
   m.lathe([s*x,.012,z],[[-.14,w,w*.756],[.059,w*.86,w*.613],[.067,.651*w,.391*w]],
    j=>j?rime[1]:rime[3],GLAZE,6,x);
  }
 }
}


// Panels are one physical object per race. A hero on an already frozen
// crossing must not dip when the sluice is used to hold that crossing.
function crossing({board:b,r,make,updates},i){
 const id=b.sluices[i],keys=b.crossings[i];
 const plate=make('Crystal crossing · '+id,zero,m=>{
  for(const key of keys){
   const {x,z}=b.cell(key),p=[x,0,z];
   iceSlab(m,r,p,.996,.981,.198,r.pick(['55a1c9','5ab4d6','69bbd1']),.085);
   for(const s of pair){
    const P=(u,y,v)=>shift(p,u,y,v*s);
    m.box(P(0,-.074,.496),[.885,.043,.012],gold,METAL);
    m.quad(P(-.45,.006,.374),P(.442,.006,.374),P(.39,.006,.45),P(-.401,.006,.45),lapis,GLAZE);
    m.tri(P(-.432,.011,.058),P(-.382,.011,.387),P(-.194,.011,.374),rime[1],GLAZE);
    m.tri(P(.421,.011,.452),P(.414,.011,.103),P(.292,.011,.349),ice,GLOW);
   }
   for(let j=0;j<6;j++){
    const a=TAU*j/6;
    const P=(u,k)=>arc(p,a+u,k,.017);
    for(const s of pair){
     m.tri(P(0,.018),P(s*.194,.135),P(0,.384),s===1?ice:rime[1],GLAZE);
     m.tri(P(0,.18),P(s*.391,.27),P(0,.232),ice,GLAZE);
    }
   }
  }
 });
 const present=s=>+(!!s.bells?.includes(id)||!!s.frozen?.includes(keys[0]));
 updates.push((time,state,v,still,clip)=>{
  const e=clip?.event;
  let up=present(state);
  if(e?.kind==='thaw'||e?.kind==='use'&&e.to===id){
   const end=e.frame?.frozen?present(e.frame):+(e.kind!=='thaw'||!e.tiles.includes(keys[0]));
   up=mix(up,end,smooth(.178,.812,clip.progress));
  }
  plate.position.y=mix(-.378,b.cell(keys[0]).y,up);
  plate.visible=up>.001;
 });
}

function sluice({board:b,r,base,control,landmark,make},s,i){
 const id=b.sluices[i],p=shift(b.point(id),.311*s,.286,-.334);
 const wheel=make('Sluice key · '+id,p,m=>{
  m.ring(zero,.114,.178,red,GLAZE,12,'xy');
  m.ring([0,0,.011],.156,.184,gilt,METAL,12,'xy');
  for(let j=0;j<5;j++)strut(m,zero,ray(zero,.192,j*TAU/5,.011),.019,gold);
  m.rod([0,0,-.136],[0,0,.028],.052,.048,gold,METAL,8);
  m.rod([0,.164,0],[0,.164,.118],.029,.026,rich,METAL,6);
 });
 strut(base,shift(p,0,-.292,-.073),shift(p,0,.053,-.073),.058,brass);
 const house=landmark('Ice mill · '+id,[7.021*s,0,-1.563],m=>{
  crag(m,r,zero,.584,.944,.732,rock,0);
  for(const d of pair){
   m.lathe([d*.396,0,0],[[.921,.217],[1.132,.18],[2.248,.166],[2.318,.213]],
    j=>[gold,lapis,gilt][j],GLAZE,8);
   cupola(m,[d*.396,2.32,0],.217,lapis);
   strut(m,[d*.379,1.08,.195],[d*.379,2.284,.195],.026,gold);
  }
  m.box([0,2.236,0],[.873,.186,.234],rich,METAL);
  lamp(m,[0,2.555,0],.27,'ff8422');
  m.box([0,1.459,-.186],[.72,1.118,.228],indigo,GLAZE);
  for(let j=-4;j<=4;j++){
   const x=j*.093;
   m.box([x,.807,.328],[.094,1.394,.108],j%3?'61b4cf':'347691',GLAZE);
   m.tri([x-.056,1.496,.39],[x+.026,.292,.386],[x+.037,1.26,.396],ice,GLAZE);
  }
 });
 const gate=make('Tines of the gate · '+id,[0,1.56,.441],m=>{
  for(let j=-3;j<=3;j++){
   const x=j*.132;
   m.rod([x,.049,0],[x,-.755,.008],.075,.012,j%2?steel:rich,METAL,6);
  }
  m.box(zero,[1.011,.124,.163],lapis,GLAZE);
  for(const d of pair)m.box([0,.058*d,.026],[1.039,.028,.169],gilt,METAL);
  rose(m,[0,.018,.116],.157,7);
 },house);
 const paddles=make('Sluice wheel · '+id,[0,.639,.685],m=>{
  for(const d of pair){
   const P=[0,.011,.094*d];
   for(let j=0;j<8;j++){
    const a=j*TAU/8;
    strut(m,P,ray(P,.551,a),.042,rich);
    strut(m,ray(P,.531,a),ray(P,.527,a+TAU/8),.048,gold);
    if(d===1){
     const u=ray(P,.541,a);
     strut(m,shift(u,0,0,-.237),shift(u,0,0,.07),.077,indigo,GLAZE);
    }
   }
   m.rod(shift(P,0,0,-.133),shift(P,0,0,.133),.126,.133,gold,METAL,8);
  }
 },house);
 control(id,(open,t)=>{
  wheel.rotation.z=s*(.76+4.147*open);
  gate.position.y=2.091-open*.534;
  paddles.rotation.z=s*(t%TAU+open*.382);
 });
}

function spring({board:b,base:m,control,make,vents},s,i){
 const id=b.workers[i],p=b.point(id),q=shift(p,s*.28,-.022,-.286);
 vents.push(shift(q,0,.06));
 m.lathe(q,[[0,.171],[.047,.182],[.115,.168],[.138,.19],[.156,.188]],
   j=>[rich,lapis,red,gilt][j],GLAZE,10);
 const jet=make('Spring · '+id,shift(q,0,.164),f=>{
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   f.rod(arc(zero,a,.065),arc(zero,a,.132,.179+.078*cos(7*a)),.047,.015,
    j%2?'f37c27':'ffc16b',GLOW,5);
  }
  f.rod(zero,[0,.284,0],.086,.034,light,GLOW,7);
 });
 const flower=make('Warm water · '+id,shift(p,0,.028),f=>{
  for(let j=0;j<8;j++){
   const a=j*TAU/8;
   const P=(r,d=0)=>arc(zero,a+d,r,.002);
   f.quad(P(.021),P(.177,.214),P(.351),P(.177,-.214),j%2?'ff9949':'f2bf57',GLOW);
  }
 });
 control(id,(open,t)=>{
  jet.scale.y=.468+open*.73+.061*sin(t*4.256+p[0]);
  flower.visible=open>.01;
  flower.scale.setScalar(Math.max(.001,open));
 });
}

function landscape(ctx){
 throne(ctx);cliffs(ctx);
 pair.forEach((s,i)=>{
  belfry(ctx,s,i);crossing(ctx,i);sluice(ctx,s,i);spring(ctx,s,i);
 });
}

// A moving veil of cold light on the existing painted sky. The noise,
// paper flecks and time uniform are shared with the river's silhouette.
const lights=`
 {
  float a=u*6.2831853;
  float stream=sin(7.*a+.074*clock)+.39*sin(13.*a-.122*clock);
  float thread=5.1+1.32*stream+.59*sin(a*4.-.056*clock)+.034*(h-5.)+.16*scribble;
  float drape=h-thread;
  float flare=smoothstep(-.311,.092,drape)*(1.-smoothstep(.0,4.7,drape));
  float beam=texture2D(grain,vec2(fract(15.*u+clock*.0028+.018*h),.37+h*.019)).r;
  float fog=.092+.248*beam+.137*skiff.g;
  vec3 colour=mix(vec3(.021,1.,.693),vec3(.132,.285,.923),smoothstep(.82,3.8,drape));
  c+=flare*fog*colour;
  c+=vec3(.074,.247,.207)*.437*(1.-smoothstep(.01,.338,abs(drape)));
  c+=vec3(.216,.084,.257)*(.23+.227*skiff.g)*smoothstep(3.,7.,h);
 }
`;
function sky(ctx){
 atmosphere(ctx);
 chaseSky(ctx.art.hidden).value=.612;
 const mat=ctx.art.hidden.getObjectByName('Beyond the spillway')?.material;
 if(mat){
  // The grazing shot looks past the finite water plane. Write the
  // dome's depth so its far bank cannot draw an ink line in the sky.
  mat.depthWrite=true;
  mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=',lights+'gl_FragColor=');
 }
}

const workshop={
 workshop:()=>({landscape}),atmosphere:sky,peak:[0,11.12,-4.01],act:'The winter sanctuary',
 dusk:.351,mist:.037,horizon:'254266',sunrise:'5a8fb9',sky:'081448',deep:'091e3c',shoal:'1a7da6',
 stone:['6e92a5','83a9bf','7193a7','54778f','9dafbb'],wall:['15395a','224b68','386384','23385a'],
 lacquer:'123767',leaf:'befafe',flame:[0,4.14,-.38],skyDistance:10.781
};
export function buildLand(art,b){return makeLand(art,b,workshop)}
