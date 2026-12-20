import {PI,TAU,sin,cos,arc,lerp,shift,zero,group,METAL,GLAZE,STEEL,STONE,ENAMEL,GLOW} from '../../shrine/forge.mjs';
import {piece,path,polar,halo,jewel,blade,ridge,rivet,fissure,chain,sides,basalt,slate,ash,
 edge,ink,brass,gold,leaf,bone,red,lapis,turquoise,flame,sun,spark} from './kamen-craft.mjs';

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

// Broad, block-cut features, with sloping planes between the temples,
// cheekbones and the ridge of the nose. The eye sockets are recessed
// beneath two broken slabs. No face texture or camera-facing card.
function visage(m){
 const shale='57637b',light='92919b',dark='393a50';
 m.lathe(zero,[[-.956,.418,.426,0,.147],[-.773,.71,.649,0,.103],[-.432,.871,.766],
  [-.136,.962,.814],[.056,.952,.744],[.313,1.012,.854],[.651,.948,.806],
  [.847,.786,.683],[.987,.474,.451]],(j,i)=>j<2?basalt:i%3?slate:shale,STONE,20,.157,.111);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  const temple=[p(.593,.342,.699),p(.989,.417,.352),p(1.015,-.172,.25),
   p(.914,-.681,.357),p(.632,-.378,.671)];
  ridge(m,temple,p(.895,-.048,.671),basalt,STONE,slate,.185,.263);
  const bone=[p(.122,-.082,.844),p(.517,-.077,.793),p(.819,.027,.636),
   p(.759,-.313,.669),p(.438,-.579,.849),p(.246,-.402,.913)];
  ridge(m,bone,p(.561,-.201,.936),shale,STONE,ash,.193,.094);
  // Sunken, almond-shaped apertures. The individual lids converge
  // toward a narrow bridge, leaving the pupils visible from either side.
  const orbit=[p(.095,.178,.887),p(.602,.339,.833),p(.821,.233,.699),p(.711,.012,.766),
   p(.293,-.089,.897),p(.151,-.016,.939)];
  ridge(m,orbit,p(.44,.102,.976),ink,GLAZE,dark,.124,.085);
  m.tube([p(.163,.035,.966),p(.293,-.035,.966),p(.521,-.004,.925),p(.737,.078,.796)],
   [.012,.029,.035,.007],brass,METAL,5);
  const brow=[p(.056,.362,.859),p(.317,.497,.873),p(.781,.522,.634),
   p(.999,.323,.408),p(.708,.254,.871),p(.194,.125,1.025)];
  ridge(m,brow,p(.476,.346,1.022),dark,STONE,shale,.177,.155);
  blade(m,p(.104,.168,1.011),p(.907,.377,.654),.092,.051,slate,STEEL,ash,.009);
  m.tube([p(.193,.164,1.054),p(.417,.226,1.052),p(.682,.312,.908),p(.841,.396,.738)],
   [.007,.026,.018,.003],gold,METAL,5);
  // A chisel scar crosses one eyelid, then forks in the rock below it.
  if(s<0){
   fissure(m,[p(.562,.511,.811),p(.464,.406,.986),p(.491,.321,1.047),p(.416,.241,1.069)],.034);
   fissure(m,[p(.397,-.005,.974),p(.426,-.097,.922),p(.513,-.195,.961),
    p(.481,-.244,.952),p(.617,-.397,.874),p(.549,-.567,.821)],.032);
   fissure(m,[p(.496,-.197,.963),p(.674,-.201,.855),p(.714,-.144,.822)],.018);
  }else{
   for(let j=0;j<3;j++)m.tube([p(.391,-.125-j*.076,.924),p(.581,-.119-j*.076,.939),
    p(.732,-.046-j*.076,.767)],[.004,.014,.002],j===1?ash:dark,STEEL,4);
  }
  const cheek=[p(.137,-.221,.901),p(.295,-.278,.872),p(.541,-.548,.88),
   p(.424,-.751,.804),p(.027,-.692,.914)];
  ridge(m,cheek,p(.208,-.489,1.005),slate,STONE,dark,.107,.099);
  m.tube([p(.207,-.272,.972),p(.325,-.37,.978),p(.427,-.517,.919)],[.007,.027,.008],dark,STONE,5);
 }
 // Nose and nostril wings carved as one stepped keystone.
 m.lathe([0,0,.892],[[-.407,.078,.084,0,.194],[-.345,.201,.166,0,.193],[-.247,.157,.164,0,.159],
  [.034,.121,.136,0,.059],[.299,.093,.083],[.476,.151,.093,0,-.071]],
  (j,i)=>j===0?dark:i===0||i===7?light:shale,STONE,8,PI/8,.166);
 for(const s of sides){
  m.oval([s*.177,-.336,1.035],[.099,.071,.123],shale,STONE,8,4,.206);
  m.oval([s*.156,-.375,1.101],[.064,.023,.052],ink,GLAZE,7,3);
 }
 m.oval([0,-.702,.822],[.443,.178,.167],ink,GLAZE,12,5);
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
 // Basalt columns grow towards the chin. Gilt wire binds the centre
 // lock, while the two outer locks are left angular and broken.
 m.lathe([0,-.789,.494],[[-.904,.132,.148,0,.336],[-.68,.457,.288,0,.299],
  [-.391,.663,.392,0,.207],[-.034,.837,.443,0,.111],[.196,.711,.392]],basalt,STONE,12);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<8;i++){
   const k=i/7,x=.076+.777*k;
   const a=p(x,-.647+.269*k,.913-.438*k*k);
   const b=p(.04+.719*k,-1.882+.774*k+.089*cos(i*2.35+s),1.081-.421*k);
   const c=[basalt,slate,'343e59',ironstone][i%4];
   blade(m,a,b,.194-.044*k,.216,c,STONE,i%3===0?brass:ash,.089*s);
   const line=(u)=>shift(lerp(a,b,u),s*.053,-.073,.185*sin(PI*u)+.014);
   m.tube([line(.146),line(.337),line(.578),line(.867)],[.008,.022,.017,.003],i%2?edge:slate,STEEL,5);
  }
  // The split moustache turns back over the upper lip.
  const strand=path(9,t=>p(.031+.716*t,-.449-.226*t+.053*sin(t*TAU),1.093-.256*t*t));
  m.tube(strand,strand.map((v,i)=>.022+.101*sin((i/9+.067)*PI*.932)),basalt,STONE,8,true);
  for(let i=-1;i<=1;i++)m.tube(strand.map((v,j)=>shift(v,0,-.038*i,.119*sin(j/9*PI)+.028)),
   strand.map((v,j)=>.004+.013*sin(j/9*PI)),i===1?ash:slate,STEEL,5);
  fissure(m,[p(.221,-.763,1.091),p(.256,-.936,1.157),p(.179,-1.058,1.201),
   p(.263,-1.213,1.211),p(.164,-1.591,1.188)],.031);
 }
 blade(m,[0,-.817,1.097],[0,-1.917,1.187],.131,.126,slate,STONE,gold);
 for(let i=0;i<3;i++){
  m.tube(path(8,t=>[(t-.5)*(.345-.055*i),-1.339-.079*i+.053*(2*t-1)**2,1.326-.121*(2*t-1)**2]),
   .021,leaf,METAL,5);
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
