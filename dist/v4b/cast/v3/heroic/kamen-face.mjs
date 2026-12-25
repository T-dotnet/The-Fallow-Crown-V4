import {PI,TAU,sin,cos,arc,lerp,shift,add,mul,rgb,clamp,zero,group,METAL,GLAZE,STEEL,STONE,ENAMEL,GLOW} from '../../../../shrine/forge.mjs';
import {piece,path,polar,halo,jewel,blade,ridge,rivet,fissure,chain,sides,basalt,slate,ash,
 edge,ink,brass,gold,leaf,bone,red,lapis,turquoise,flame,sun,spark} from '../../../../v3/heroic/kamen-craft.mjs';
import {field,egg,bone as strut,carve,mottle,grain,curve,sweep,leaf as leaf_} from '../command/spirit-sculpt.mjs';

function aureole(m){
 // An openwork nimbus hammered from two leaves. The longer five rays
 // are scaled to remain visible above the helmet and beyond the shoulders.
 halo(m,zero,2.067,.284,.107,brass,METAL,80);
 halo(m,[0,0,.033],2.103,.061,.126,leaf,METAL,80);
 halo(m,[0,0,.047],1.843,.071,.104,gold,METAL,80);
 halo(m,[0,0,.014],2.013,.157,.021,lapis,ENAMEL,80);
 for(let i=0;i<40;i++){
  const a=i*TAU/40;
  const P=(d,r,z=.082)=>polar(zero,a+d,r,z);
  if(i%2===0){
   jewel(m,P(0,1.94,.04),.073,.073,i%4?turquoise:red,i%4?GLOW:ENAMEL);
   const length=i%8?.436:.687;
   blade(m,P(0,2.016),P(0,2.094+length,.054),i%8?.109:.178,.079,
    i%8?leaf:gold,METAL,leaf);
   blade(m,P(0,1.795),P(.077,1.421),.094,.047,gold,METAL,leaf);
  }else{
   const pts=[P(-.102,1.94),P(0,2.016),P(.102,1.94),P(0,1.861)];
   m.fan(pts,leaf,METAL,P(0,1.947,.127));
   for(const sign of sides)m.tri(P(sign*.061,2.067),P(0,2.285),P(0,2.067),sign<0?gold:brass,METAL);
  }
  m.rod(P(0,1.69),P(0,1.777),.016,.031,gold,METAL,5,false);
 }
}
function daywheel(m){
 halo(m,zero,1.705,.087,.113,gold,METAL,60);
 halo(m,[0,0,.036],1.681,.021,.036,leaf,GLOW,60);
 for(let i=0;i<20;i++){
  const a=i*TAU/20;
  const at=(d,r,z=.052)=>polar(zero,a+d,r,z);
  const scallop=path(9,t=>at(.146*cos(t*PI),1.647-.245*sin(t*PI)));
  m.tube(scallop,.031,gold,METAL,5);
  rivet(m,at(0,1.662),.055,leaf);
  if(!(i%2))blade(m,at(0,1.42),at(0,1.237),.061,.024,sun,GLOW,gold);
 }
}

// A king cut from one block of river basalt and worn smooth: heavy brow,
// long straight nose and high cheeks, with the eyes set deep between them.
function stone([x,y,z],[,ny]){
 const grainy=mottle(x*11,y*11,z*11),vein=mottle(x*2.6+3,y*2.6,z*2.6),fleck=mottle(x*31,y*31,z*31);
 let c=lerp(rgb('2a3350'),rgb('59668a'),clamp((vein-.3)*1.7));
 c=lerp(c,rgb('8d96ad'),clamp(ny*.75+(grainy-.72)*1.8)*.8);
 c=lerp(c,rgb('161b30'),clamp(-ny*1.1-.1)+clamp((fleck-.7)*2.4)*.5);
 const orbit=1-Math.hypot((Math.abs(x)-.42)/.37,(y-.09)/.2,(z-.98)/.3);
 return lerp(c,rgb(ink),clamp(orbit*2.4));
}
function carving(cell){
 const f=field([-1.16,-1.14,-.95],[1.16,1.2,1.36],cell);
 f.join(...[[-.82,.56,.54,.12],[-.55,.78,.7,.08],[-.26,.89,.76,.02],[.05,.93,.75,0],
  [.34,.99,.84,0],[.62,.94,.8,0],[.84,.74,.63,0]].map(([y,rx,rz,z],i)=>egg([0,y,z],[rx,.3,rz],i?.16:0)));
 f.join(egg([0,.08,.5],[.93,.52,.51],.14),egg([0,-.6,.66],[.46,.3,.34],.12));
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  f.join(strut(p(.09,.31,.98),p(.5,.45,.93),.13,.14,.09),strut(p(.5,.45,.93),p(.9,.34,.6),.14,.09,.1),
   egg(p(.5,-.25,.68),[.34,.24,.3],.14),egg(p(.34,-.46,.7),[.36,.3,.3],.12),
   egg(p(.14,-.34,1.04),[.13,.1,.13],.07));
 }
 f.join(strut([0,.3,.94],[0,-.27,1.15],.08,.13,.07),egg([0,-.33,1.12],[.15,.12,.14],.07));
 for(const s of sides)f.join(carve(egg([s*.43,.09,1.13],[.34,.125,.18],.06)),
  carve(egg([s*.1,-.43,1.19],[.06,.035,.08],.02)));
 return f;
}
function visage(m){
 const f=carving(.052*grain(m));
 f.skin(m,stone,STONE);
 const on=([x,y,z],off=.006)=>{
  const hit=f.cast([x,y,z+.8],[0,0,-1],1.8);
  return hit?add(hit.p,mul(hit.n,off)):[x,y,z];
 };
 const trail=points=>curve(points);
 const incise=(points,half,colour,mat=STONE,off=.006)=>{
  const line=trail(points);
  sweep(m,Array.from({length:13},(_,i)=>on(line(i/12),off)),
   u=>Array(2).fill(half*(.2+.8*sin(PI*(.05+.9*u)))),colour,mat,{seg:14,n:7});
 };
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // Carved lids close round the lamps, over a thread of old brass.
  sweep(m,[p(.13,.11,1.03),p(.29,.2,1.08),p(.53,.235,1.02),p(.74,.19,.88)],
   u=>[.02+.04*sin(PI*u),.02+.035*sin(PI*u)],'3d476a',STONE,{seg:14,n:8});
  sweep(m,[p(.15,.04,1.02),p(.33,-.02,1.05),p(.54,.0,1),p(.73,.11,.87)],
   u=>Array(2).fill(.012+.024*sin(PI*u)),brass,METAL,{seg:14,n:7});
  // Each brow is a slate slab, combed into three ridges and edged in gilt.
  for(let i=0;i<3;i++)sweep(m,[p(.07+.03*i,.29+.07*i,1.11-.02*i),p(.4,.43+.07*i,1.08-.04*i),
   p(.72,.45+.06*i,.91-.05*i),p(1,.3+.07*i,.56)],leaf_(.075-.012*i,.045),
   u=>u>.75?ash:i?slate:'333d60',STONE,{seg:14,n:8});
  sweep(m,[p(.1,.24,1.14),p(.42,.36,1.13),p(.72,.37,.97),p(.92,.28,.72)],
   u=>Array(2).fill(.006+.02*sin(PI*u)),gold,METAL,{seg:16,n:6});
  incise([p(.24,-.2,1),p(.37,-.33,1),p(.46,-.52,.95)],.022,'1b2138');
  // A chisel scar crosses one eyelid, then forks in the rock below it.
  if(s<0){
   fissure(m,[p(.562,.511,.99),p(.464,.406,1.09),p(.491,.321,1.14),p(.416,.241,1.13)].map(q=>on(q,.012)),.03);
   fissure(m,[p(.397,-.02,1),p(.426,-.12,1),p(.513,-.21,1),p(.481,-.28,1),p(.617,-.42,.9),
    p(.549,-.56,.86)].map(q=>on(q,.012)),.03);
  }else for(let j=0;j<3;j++)incise([p(.36,-.14-j*.08,1),p(.56,-.13-j*.08,1),p(.74,-.04-j*.08,.85)],
   .012,j===1?ash:'161b30',STEEL,.004);
 }
 m.oval([0,-.702,.822],[.443,.178,.167],ink,GLAZE,18,8);
}

function eyes(m){
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  const rim=[p(.186,.092,.998),p(.328,.121,1.028),p(.532,.172,.994),p(.697,.157,.873),
   p(.526,.057,.978),p(.341,.023,1.014)];
  const centre=p(.411,.095,1.049);
  m.fan(rim,flame,GLOW,centre);
  m.fan(rim.map(a=>lerp(a,centre,.146)),spark,GLOW,shift(centre,0,0,.019));
  m.oval(p(.381,.097,1.061),[.046,.072,.032],sun,GLOW,8,4);
  m.oval(p(.369,.098,1.092),[.017,.051,.011],bone,GLOW,6,3);
 }
}
function beard(m){
 // Basalt locks flow towards the chin, curled at their ends. Gilt rings
 // bind them, and the seams of the mountain still burn between.
 const f=field([-1,-1.86,-.05],[1,-.45,1.12],.066*grain(m));
 f.join(egg([0,-.78,.5],[.78,.3,.42],0),egg([0,-1.08,.6],[.62,.36,.4],.18),
  egg([0,-1.42,.72],[.4,.36,.3],.18),strut([0,-1.45,.76],[0,-1.72,.86],.24,.08,.14));
 f.skin(m,stone,STONE);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<8;i++){
   const k=i/7,x=.076+.777*k;
   const a=p(x,-.647+.269*k,.913-.438*k*k);
   const b=p(.04+.719*k,-1.882+.774*k+.089*cos(i*2.35+s),1.081-.421*k);
   const c=[basalt,slate,'343e59',ironstone][i%4];
   const wave=(u,w)=>shift(lerp(a,b,u),s*w,0,.13*sin(PI*u));
   const tress=[a,wave(.28,.06),wave(.55,-.035),wave(.8,.02),b,shift(b,s*(.05+.05*k),.02,.09)];
   const thick=.125-.03*k;
   sweep(m,tress,u=>{const w=thick*(u<.2?.6+2*u:1-((u-.2)/.8)**2*.93);return [w,w*.72]},
    (u,a)=>u>.86?ash:Math.sin(a*3)>.6?edge:Math.sin(a*3)<-.7?'1b2138':c,STONE,{seg:18,n:10});
   if(i%3===0)m.ring(wave(.62,-.01),thick*.55,thick*1.02,gold,METAL,14,'xz');
  }
  // The split moustache turns back over the upper lip.
  const strand=path(9,t=>p(.031+.716*t,-.449-.226*t+.053*sin(t*TAU),1.13-.27*t*t));
  const fat=u=>.014+.1*sin((u*.89+.067)*PI*.932);
  sweep(m,strand,u=>[fat(u),fat(u)*.8],(u,a)=>Math.sin(a*4)>.65?ash:Math.sin(a*4)<-.65?'1b2138':basalt,
   STONE,{seg:24,n:14,cap:true});
  sweep(m,strand.map((v,j)=>shift(v,0,.035,.1*sin(j/8*PI)+.035)),u=>Array(2).fill(.003+.014*sin(PI*u)),
   gold,METAL,{seg:20,n:6});
  fissure(m,[p(.221,-.763,1.16),p(.256,-.936,1.21),p(.179,-1.058,1.25),
   p(.263,-1.213,1.26),p(.164,-1.591,1.23)],.031);
 }
 sweep(m,[[0,-.82,1.1],[0,-1.2,1.22],[0,-1.6,1.24],[0,-1.93,1.19]],leaf_(.11,.085),
  (u,a)=>Math.sin(a)>.85?gold:u>.8?ash:slate,STONE,{seg:18,n:12});
 for(let i=0;i<3;i++){
  sweep(m,path(9,t=>[(t-.5)*(.345-.055*i),-1.339-.079*i+.053*(2*t-1)**2,1.36-.121*(2*t-1)**2]),
   u=>[.021,.021],leaf,METAL,{seg:14,n:7,cap:true});
 }
}
const ironstone='27344a';

function crown(m){
 // A miner's lamp set in a city of gilded gables. Each enamel cell is
 // individually recessed between the raised ribs of the brass skullcap.
 const dome=m.lathe(zero,[[.383,1.029,.906],[.462,1.103,.977],[.602,1.124,.962],
  [.846,1.068,.959],[.944,1.021,.94],[1.165,.908,.839],[1.33,.725,.672],[1.452,.481,.442],[1.513,.193,.189]],
  (j,i)=>j===0||j===3||j===7?gold:j<3?red:i%2?lapis:'154979',ENAMEL,24,0,.284,
  ([x,y,z],a,i,j)=>[x,y+(j<4?.089*cos(2*a):0),z]);
 for(let i=0;i<24;i++){
  const a=TAU*i/24;
  if(i%2===0){
   const line=dome.slice(3).map(row=>shift(row[i],.023*sin(a),.018,.023*cos(a)));
   m.tube(line,[.057,.069,.061,.053,.041,.021],gold,METAL,6);
  }
  if(i%2){
   const p=arc([0,.714+.093*cos(a*2),0],a,1.089);
   p[2]*=.894;
   m.oval(p,[.063,.059,.063],leaf,METAL,7,4);
  }
  const point=(angle,r,y)=>[sin(angle)*r,y+.089*cos(2*angle),.897*cos(angle)*r];
  const h=i%6===0?1.69:i%2===0?1.472:1.161;
  const A=point(a-.121,1.092,.761),B=point(a+.121,1.092,.761);
  const T=point(a,1.283,h),M=point(a,1.195,.999);
  m.tri(A,T,M,leaf,METAL);m.tri(B,M,T,gold,METAL);
  m.tri(A,M,B,brass,METAL);
  if(!(i%2))m.rod(lerp(M,T,.177),lerp(M,T,.83),.043,.012,i%4?red:lapis,ENAMEL,6);
 }
 for(const j of [1,3]){
  const row=dome[j].map(q=>[q[0]*1.011,q[1],q[2]*1.011]);
  m.tube([...row,row[0]],.047,leaf,METAL,6);
 }
 m.lathe(zero,[[1.374,.283],[1.476,.324],[1.571,.186],[1.687,.276],[1.812,.229],[1.934,.064],[1.997,.035]],
  (j,i)=>j===3&&i%2?gold:leaf,METAL,12);
 m.rod([0,1.911,0],[0,2.427,0],.053,.029,gold,METAL);
 for(const [x,y] of [[.217,2.22],[.126,2.346]])m.rod([-x,y,0],[x,y,0],.034,.034,leaf,METAL);
 m.rod([-.124,2.167,0],[.124,2.037,0],.022,.022,leaf,METAL);
 const lamp=[0,.816,1.141];
 halo(m,lamp,.306,.097,.238,gold,METAL,24);
 jewel(m,shift(lamp,0,0,.026),.221,.221,flame,GLOW,12);
 jewel(m,shift(lamp,0,0,.123),.138,.144,spark,GLOW);
 for(let i=0;i<16;i++)rivet(m,polar(lamp,i*PI/8,.268,.017),.029,i%2?bone:brass);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  const path=[p(.836,.481,.641),p(1.09,.564,.237),p(1.124,-.194,.266),
   p(.962,-.774,.518),p(.771,-.38,.685)];
  ridge(m,path,p(1.012,-.066,.612),lapis,ENAMEL,leaf,.359,.127);
  jewel(m,p(.979,.091,.645),.104,.152,turquoise,GLOW);
  blade(m,p(1.016,.404,.623),p(.934,-.817,.617),.059,.061,gold,METAL,leaf);
 }
}

export function face(parent,paint){
 const haloRoot=group(parent,[0,4.528,-1.057]);
 haloRoot.rotation.x=-.237;
 const ring=piece(haloRoot,paint,'The quarry sun',zero,aureole);
 const wheel=piece(haloRoot,paint,'Vespers · twenty scallops',[0,0,.056],daywheel);
 const head=group(parent,[0,4.157,.284]);
 head.name='The Cairn King · brow';
 const mask=piece(head,paint,'Basalt · the face of Kamen',zero,visage);
 const gaze=piece(head,paint,'The waking eyes',zero,eyes);
 const jaw=piece(head,paint,'The black columns of his beard',zero,beard);
 const diadem=piece(head,paint,'The three-barred diadem',zero,crown);
 const pendants=sides.map(s=>piece(head,paint,'Reliquary · '+s,[s*1.013,-.273,.497],m=>{
  chain(m,zero,[s*.066,-.797,.02],.041,5,.067);
  jewel(m,[s*.058,-.876,.039],.129,.187,s<0?lapis:red);
  blade(m,[s*.059,-1.019,.039],[s*.049,-1.33,.072],.081,.067,gold,METAL,leaf);
 }));
 return {mask,head,ring,haloRoot,wheel,gaze,jaw,diadem,pendants};
}
