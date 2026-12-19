// The Salt Archive. The rotunda and the two broken aisles surround a narrow
// landing at the head of the tide vault. All landmarks stand off the grid.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,tint,STONE,METAL,GLOW,WOOD,GLAZE,CLOTH,
 gold,gilt,brass,ivory,ink} from './forge.mjs';
import {arch,slab,crag,star,crown,stamp,ray,strut,pillar,lantern,local} from './road-craft.mjs';

const O=[0,0,0],sides=[-1,1];
const marble=['c6cccf','ddceb7','abbdcd','e5d7b8','b3bcc0','d8cabc'];
const footing=['354863','435579','526483','55677b','486683'];
const salt=['d6fbff','99cded','839cca','559abc','b2e2f4','5796b7'];
const covers=['8f241f','c6321e','592830','b68842','22505c','c9b986','533f33','13587a','296581'];
const lapis='153760',peacock='11657b',turquoise='2c97a6',blue='1754bc',ruby='b32915';
const cream='ffde82',amber='ff922e',ice='7cdff6';
const rim=(m,p,r,w,c=gold,n=16)=>m.lathe(p,[[0,r-.024],[.27*w,r],[.77*w,r],[w,r-.023]],
 (j,i)=>j===1?i%5?c:gilt:brass,METAL,n,0,0,null,false);
const circle=(m,p,r,c,mat=METAL,n=20)=>m.ring(p,.001,r,c,mat,n,'xy');
const border=(m,p,ri,ro,c=gold,n=24)=>m.ring(p,ri,ro,c,METAL,n,'xy');
const gem=(m,p,w,h,c,mat=GLAZE)=>m.quad(shift(p,-w),shift(p,0,-h),shift(p,w),shift(p,0,h),c,mat);

function pier(m,r,p,w,d){
 const rings=Math.max(2,Math.ceil(p[1]/.47));
 for(let j=0;j<rings;j++){
  const a=(j+1)/rings;
  slab(m,r,shift(p,0,-p[1]*(1-a)-.078),w-.095*a,d,p[1]/rings+.117,r.pick(footing),0,.087);
 }
 slab(m,r,p,w+.047,d+.046,.147,r.pick(marble),0,.084);
}

// Keep the low foundations when the upper reading rooms are cut away by
// the orbit camera. On the reverse view the waterline reveals the tide vaults.
function vault(ctx,p,w,d,bays){
 const {base:m,r}=ctx;
 pier(m,r,p,w,d);
 const span=w/bays;
 m.box(shift(p,0,.002),[w-.11,.014,d-.118],lapis,GLAZE);
 for(let i=0;i<bays;i++){
  const x=p[0]+span*(i+.5-bays/2);
  star(m,[x,p[1]+.014,p[2]],.292,gold,8,'xz');
  stamp(m,[x,.077,p[2]-.5*d-.025],PI,1,b=>{
   const y=1.145;
   b.box([0,y*.5,0],[.612,y,.113],lapis,GLAZE);
   b.ring([0,y,.057],.001,.306,lapis,GLAZE,10,'xy',0,PI);
   arch(b,r,[0,y,.111],.301,.374,0,PI,.133,marble,STONE,9);
   border(b,[0,1.043,.071],.142,.159,gold,10);
   star(b,[0,1.043,.081],.131,gilt,6);
   for(const s of sides){
    b.box([s*.334,y*.5,.04],[.069,y,.131],marble[2]);
    b.box([s*.334,y,.041],[.123,.059,.172],gold,METAL);
    b.box([s*.087,.357,.069],[.044,.719,.023],peacock,GLAZE);
   }
  });
 }
}

// Halite grows as little tilted square prisms, with much smaller crystals
// stepping down the fractures. A cleaved face catches a pale line of light.
function saltBloom(m,r,p,size,count=8){
 const angle=r(0,TAU);
 for(let i=0;i<count;i++){
  const a=angle+i*2.39,dist=i?size*r(.144,.416):0;
  const h=size*(i?r(.253,.711):1),w=h*r(.146,.246),base=arc(p,a,dist,-.064);
  const tilt=i?r(.31,.77):r(.067,.262),turn=angle+r(-.32,.42),u=r(.66,.93);
  const section=(k,t)=>Array.from({length:4},(_,j)=>arc(arc(base,a,h*t*tilt,h*t),turn+j*PI/2,k*w));
  const A=section(.86,0),B=section(1,u),C=section(.61,1);
  m.join(A,B,j=>salt[(2*i+j+2)%salt.length],GLAZE);
  m.join(B,C,j=>salt[(j+1)%3],GLAZE);
  m.fan(C,'d6f6f7',GLAZE);
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   if(j===0||j===2)m.tri(A[j],B[j],lerp(B[j],B[k],.164),i%3?'e2ffff':ice,GLOW);
   if(j===1||j===3)m.tri(B[k],lerp(A[j],B[j],.58),B[j],i%3?'79cae0':'5f9ab9',GLAZE);
  }
 }
}

// The reading rooms were built in tiers. Each block contains separate folios,
// brass spine bands, occasional empty slots and little stacks laid on the flat.
function stacks(m,r,p,w,h,rows=4){
 const P=local(p),step=h/rows;
 m.box(P(0,h*.5,-.116),[w,h,.17],'322434',WOOD);
 for(const d of sides){
  m.box(P(d*(w*.5-.031),h*.5,.014),[.071,h,.234],'754730',WOOD);
  m.box(P(d*(w*.5-.031),h*.5,.138),[.022,h,.016],gold,METAL);
 }
 for(let j=0;j<=rows;j++){
  const y=j*step;
  m.box(P(0,y,.024),[w+.043,.042,.244],'57362c',WOOD);
  m.box(P(0,y+.004,.149),[w+.05,.018,.014],j===rows?gilt:gold,METAL);
  if(j===rows)continue;
  const laid=j%3===1,end=w*.5-(laid?.392:.083);
  if(laid)for(let k=0;k<3;k++){
   const q=P(w*.5-.235+r(-.021,.02),y+.051+k*.066,.048);
   m.box(q,[.257,.058,.164],r.pick(covers),CLOTH);
   m.box(shift(q,0,0,.082),[.235,.035,.005],ivory);
  }
  for(let x=-w*.5+.086;x<end-.047;){
   const f=Math.min(end-x,r(.054,.103)),cx=x+f/2;
   const bh=r(.681,.955)*(step-.041),z=r(.093,.134);
   if(r()>.086){
    m.box(P(cx,y+.021+bh/2,z-.067),[f-.004,bh,.134],r.pick(covers),CLOTH);
    for(const k of [.195,.819])m.quad(P(x+.004,y+.021+bh*k,z+.003),P(x+f-.004,y+.021+bh*k,z+.003),
     P(x+f-.004,y+.032+bh*k,z+.003),P(x+.004,y+.032+bh*k,z+.003),r()<.86?gold:ivory,METAL);
    if(f>.086)gem(m,P(cx,y+.021+bh*.53,z+.005),.018,.027,gilt,METAL);
   }
   x+=f+.004;
  }
 }
}

// Each lit lancet lies on a face of the octagonal drum. Its gold mullion
// separates honey glass from a small cobalt diamond.
function lancet(m,w,h,c=cream){
 const y=h-w;
 m.box([0,y/2,-.019],[w*2,y,.044],c,GLOW);
 m.ring([0,y,.004],.001,w,c,GLOW,8,'xy',0,PI);
 m.ring([0,y,.009],w,w+.026,gilt,METAL,8,'xy',0,PI);
 for(const d of sides)m.box([d*(w+.011),y*.5,.003],[.023,y,.046],gold,METAL);
 m.box([0,h*.49,.014],[.017,h*.98,.012],brass,METAL);
 gem(m,[0,h*.58,.026],w*.68,w*.89,ruby);
 gem(m,[0,h*.58,.029],w*.38,w*.534,cream,GLOW);
}
function cupola(m,p,k,n=16){
 stamp(m,p,0,k,b=>{
  b.lathe(O,[[0,.883],[.117,.931],[.458,.919],[.512,.971]],j=>j===1?lapis:peacock,GLAZE,n);
  rim(b,O,.971,.061,brass,n);
  rim(b,[0,.423,0],.983,.091,gold,n);
  const panes=n===16?16:8;
  for(let i=0;i<panes;i++){
   const a=(i+.5)*TAU/panes;
   stamp(b,arc(O,a,.932,.091),a,1,g=>lancet(g,.077,.289,i%3?cream:amber));
  }
  // An oxidised copper dome in narrow gores, capped in gold leaf.
  const profile=[[.514,.997],[.636,.982],[.821,.908],[1.007,.746],[1.147,.558],[1.246,.337],[1.285,.143]];
  b.lathe(O,profile,(j,i)=>i%4===0?'165177':i%2?turquoise:peacock,GLAZE,n,0,.27);
  for(let i=0;i<n;i++){
   const a=i*TAU/n;
   b.tube(profile.map(([h,w])=>arc(O,a,w+.009,h)),i%2?.012:.018,i%4?gold:gilt,METAL,4);
   const p=(j,t)=>arc(O,a+TAU*t/n,profile[j][1]+.014,profile[j][0]);
   b.tri(p(1,.15),p(1,.85),p(2,.5),gilt,METAL);
  }
  rim(b,[0,1.276,0],.188,.044,gold,10);
  b.oval([0,1.37,0],[.089,.1,.089],gold,METAL,8,4);
  strut(b,[0,1.407,0],[0,1.766,0],.023,gilt);
  for(const [w,y] of [[.126,1.63],[.073,1.721]])strut(b,[-w,y,0],[w,y,0],.02,gilt);
  strut(b,[-.101,1.527,.001],[.101,1.485,.001],.018,gilt);
 });
}

// A fan of amber glass above the book. Each border and facet is physical
// geometry, including the little three-feather wings on the royal blue seal.
function rose(m,p){
 const P=local(p);
 m.box(P(0,-.353,-.082),[1.777,.714,.147],lapis,GLAZE);
 m.ring(P(0,0,-.011),.001,.894,lapis,GLAZE,30,'xy',0,PI);
 for(let j=0;j<15;j++){
  const a=(j+.052)*PI/15,b=(j+.948)*PI/15,c=(a+b)*.5;
  const Q=(u,v,z=.006)=>ray(p,v,u,z);
  m.quad(Q(a,.266),Q(a,.803),Q(b,.803),Q(b,.266),j%2?amber:cream,GLOW);
  m.tri(Q(a,.786,.012),Q(b,.786,.012),Q(c,.519,.012),j%2?peacock:ruby,GLAZE);
  m.tri(Q(a,.835),Q(b,.835),Q(c,.886),gilt,METAL);
  strut(m,Q(a,.297,.013),Q(a,.796,.013),.013,gold,METAL,4);
 }
 for(let j=-4;j<=4;j++){
  const x=j*.194;
  m.box(P(x,-.361),[.161,.635,.019],j%2?peacock:lapis,GLAZE);
  gem(m,P(x,-.316,.015),.084,.241,gilt,METAL);
  gem(m,P(x,-.316,.019),.065,.205,j%2?amber:cream,GLOW);
  gem(m,P(x,-.316,.023),.036,.123,j%2?lapis:ruby);
 }
 for(const s of sides)for(let j=0;j<3;j++){
  const Q=(x,y)=>P(s*x,y-j*.102,.032+j*.009);
  m.quad(Q(.164,.093),Q(.421,.14),Q(.801-j*.124,.281),Q(.419,.039),gilt,METAL);
  m.tri(Q(.229,.066),Q(.587-j*.066,.146),Q(.392,.027),gold,METAL);
 }
 circle(m,P(0,0,.071),.308,lapis,GLAZE,32);
 border(m,P(0,0,.077),.257,.304,gilt);
 border(m,P(0,0,.082),.22,.232,gold);
 star(m,P(0,0,.087),.214,ice,8,'xy',GLOW);
 circle(m,P(0,0,.096),.114,blue,GLAZE,16);
 crown(m,P(0,-.068,.102),.167,gilt);
}
// A pair of narrow, embroidered stoles flanks the arch. The folds descend
// in front of the shafts and end in three individually weighted threads.
function stole(m,x){
 const P=(u,v,z=0)=>[x+.114*u,1.591-v,.772+.013*cos(u*5+v*1.6)+.026*v*v+z];
 strut(m,P(-1.32,-.02),P(1.32,-.02),.019,gold);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const u=i/3-1,v=j*.231;
  m.quad(P(u,v),P(u+.334,v),P(u+.334,v+.232),P(u,v+.232),
   (i===0||i===5)?gold:i%2?'b02316':'831826',CLOTH);
 }
 for(const a of [.087,.181,.799,.841])strut(m,P(-.962,a,.019),P(.962,a,.019),.008,gilt,METAL,3);
 star(m,P(0,.465,.023),.093,gilt,8);
 for(const u of [-.731,0,.731]){
  const q=P(u,.994+.073*(1-Math.abs(u)));
  m.rod(P(u,.921),q,.011,.021,gold,METAL,5);
  m.rod(q,shift(q,0,-.139),.026,.009,ruby,CLOTH,5);
 }
}
function pediment(m){
 const left=[-1.446,1.785,.843],right=[1.446,1.785,.843],peak=[0,2.226,.843];
 m.panel([left,right,peak],ivory,STONE,.517);
 m.tri([-1.176,1.826,.848],[1.176,1.826,.848],[0,2.163,.848],lapis,GLAZE);
 m.tri([-.892,1.851,.854],[.892,1.851,.854],[0,2.123,.854],peacock,GLAZE);
 for(const p of [left,right])strut(m,shift(p,0,0,.013),shift(peak,0,0,.013),.036,gold);
 for(const s of sides)for(let i=0;i<5;i++){
  const x=.208+.128*i,y=1.88;
  gem(m,[s*x,y,.861],.072,.081-.012*i,gilt,METAL);
 }
 star(m,[0,1.969,.869],.155,gilt,8);
 m.box([0,1.745,.603],[2.86,.095,.529],ivory);
 for(const y of [1.69,1.803])m.box([0,y,.638],[2.939,.027,.497],gold,METAL);
}
function rotunda(ctx,p){
 const {r,prop}=ctx;
 vault(ctx,p,2.644,1.49,3);
 const hall=prop(shift(p,0,1.112),1.558,m=>{
  stamp(m,p,0,1,b=>{
   b.box([0,.851,-.137],[2.536,1.717,1.157],marble[2]);
   b.box([0,.858,.431],[2.25,1.59,.055],lapis,GLAZE);
   const spring=[0,.744,.684];
   rose(b,[0,.744,.491]);
   arch(b,r,spring,.886,1.144,0,PI,.214,marble,STONE,19);
   arch(b,r,shift(spring,0,0,.029),.841,.897,0,PI,.243,gold,METAL,25);
   arch(b,r,shift(spring,0,0,.018),1.074,1.13,0,PI,.236,peacock,GLAZE,19);
   for(let i=0;i<19;i++)gem(b,ray(spring,.976,(i+.5)*PI/19,.013),.036,.049,i%2?gold:brass,METAL);
   for(const s of sides){
    pillar(b,r,[s*1.011,.012,.59],.729,.121,marble);
    pillar(b,r,[s*1.239,.013,.644],1.698,.091,marble);
    stole(b,s*1.239);
    for(let i=0;i<4;i++){
     const x=s*1.277;
     b.box([x,.764,-.55+i*.26],[.043,1.43,.178],lapis,GLAZE);
     b.box([x,.805,-.55+i*.26],[.055,1.124,.079],i%2?ice:cream,GLOW);
    }
   }
   for(let i=-2;i<=2;i++)stamp(b,[i*.465,.23,-.723],PI,1,c=>lancet(c,.121,1.214,i%2?amber:cream));
   slab(b,r,[0,1.738,-.017],2.667,1.557,.139,marble[4]);
   cupola(b,[0,1.724,-.128],.934);
   pediment(b);
  });
 });
 hall.name='Salt Archive · portico of the tide vaults';
 return hall;
}

function aisle(ctx,s){
 const {r,prop}=ctx;
 const p=[s*2.186,2.002,-4.289],P=local(p);
 vault(ctx,p,1.746,1.39,2);
 const wing=prop(P(0,.841),1.008,m=>{
  stamp(m,p,0,1,b=>{
   b.box([0,.676,-.191],[1.68,1.354,.932],r.pick(marble));
   stacks(b,r,[0,.064,.466],1.328,1.134,4);
   for(const d of sides){
    pillar(b,r,[d*.752,.006,.492],1.367,.099,marble);
    for(const z of [-.361,.07])stamp(b,[d*.851,.17,z],d*PI/2,1,l=>lancet(l,.119,.918));
   }
   for(let j=-1;j<=1;j++)stamp(b,[.491*j,.192,-.664],PI,1,c=>lancet(c,.139,.929));
   b.box([0,1.253,.42],[1.454,.089,.375],lapis,GLAZE);
   b.box([0,1.317,.396],[1.717,.039,.505],gold,METAL);
   for(let j=-4;j<=4;j++)gem(b,[j*.149,1.26,.616],.044,.034,gilt,METAL);
   slab(b,r,[0,1.417,-.011],1.805,1.422,.101,marble[0]);
   slab(b,r,[0,1.463,-.011],1.681,1.283,.048,gold,0,.048,METAL);
   b.box([0,1.467,-.011],[1.577,.012,1.192],lapis,GLAZE);
   for(let j=0;j<2;j++)star(b,[-s*.538,1.477,j*.574-.326],.203,gold,8,'xz');
   cupola(b,[s*.229,1.467,-.067],.593,12);
   for(const d of sides){
    const q=[d*.747,1.469,.53];
    b.rod(q,shift(q,0,.18),.068,.022,gold,METAL,6);
    b.oval(shift(q,0,.206),[.049,.075,.05],gilt,METAL,6,3);
   }
   saltBloom(b,r,[s*.792,.045,.402],s===1?.297:.336,5);
  });
 });
 wing.name=s<0?'Archive · rent rolls':'Archive · ferry registers';
 return wing;
}

// Low broken bays were left partly submerged. They mark the outside of the
// stairs without becoming extra cover, even when the map is viewed in reverse.
function drownedStacks(ctx,s){
 const {r,prop}=ctx,p=[4.452*s,.831,-2.841],yaw=-.439*s,P=local(p,yaw);
 const shelf=prop(P(0,.765),.931,m=>{
  stamp(m,[p[0],0,p[2]],yaw,1,b=>{
   pier(b,r,[0,p[1],0],1.471,.856);
  });
  const a=[0,.978,.374];
  stamp(m,p,yaw,1,b=>{
   stacks(b,r,[0,.056,-.02],1.007,.907,3);
   b.box([0,1.001,-.059],[1.031,.126,.407],lapis,GLAZE);
   b.ring([0,.998,.142],.001,.466,lapis,GLAZE,17,'xy',0,PI);
   arch(b,r,a,.462,.65,0,PI,.557,marble,STONE,11);
   arch(b,r,shift(a,0,0,.018),.468,.499,0,PI,.601,gold,METAL,13);
   for(const d of sides)pillar(b,r,[d*.582,.012,.191],.965,.087,marble);
   star(b,[0,1.203,.176],.177,gilt,8);
   for(const d of sides){
    const x=.243*d;
    gem(b,[x,1.154,.17],.068,.12,cream,GLOW);
   }
   saltBloom(b,r,[s*.543,.045,.349],s<0?.91:.534,7);
   saltBloom(b,r,[-s*.52,.012,.286],s<0?.325:.492,5);
   for(let j=0;j<3;j++)b.box([-.138+s*.012*j,.041+j*.068,.273],[.286,.059,.186],r.pick(covers),CLOTH,-.129*s*j);
  });
 });
 shelf.name='Drowned stacks '+(s<0?'west':'east');
}

function shoals(ctx,s){
 const {r,base:m}=ctx;
 for(const [x,z,y,k] of [[5.027,-.921,.193,1.14],[4.969,.096,.095,.664],[4.236,1.483,.153,1.01],
  [3.802,2.192,.093,.535],[3.139,3.415,.094,.595],[1.999,4.111,.126,.519]]){
  const q=[s*x,y,z];
  crag(m,r,q,k*1.03,k*.963,y+.291,r.pick(footing));
  saltBloom(m,r,q,k*r(.68,1.17),7);
  for(let i=0;i<4;i++){
   const a=arc(q,r(0,TAU),k*r(.42,.812),.035-y);
   crag(m,r,a,k*r(.11,.285),k*r(.146,.286),.21,r.pick(salt));
  }
 }
 // The return route is bracketed by a pair of dry reading lamps.
 const p=[s*1.885,.491,4.352];
 pier(m,r,p,.468,.535);
 m.lathe(p,[[0,.174],[.046,.205],[.082,.141],[.292,.12],[.36,.174]],
  j=>j%2?gold:lapis,METAL,8);
 lantern(m,shift(p,0,.346),.931,true,peacock);
}

// Eighteen lines for the eighteen houses in Candle Row. The blue glazed
// seal on the binding points to the kiln in the next chapter.
function ledgerBook(){
 const m=new Forge();
 for(const d of sides){
  const Q=(u,v,z=0)=>[d*(.008+u*.42),.546*(v-.5)+.043*sin(u*PI),z+.066*sin(u*PI)+.028*u];
  m.box([d*.226,-.01,-.048],[.445,.616,.059],ruby,CLOTH);
  m.box([d*.226,-.01,-.012],[.444,.606,.015],gold,METAL);
  for(let i=0;i<7;i++){
   const a=i/7,b=(i+1)/7;
   m.quad(Q(a,0),Q(b,0),Q(b,1),Q(a,1),i===6?ivory:'ecd8aa',GLAZE);
   for(const j of [0,1])m.quad(Q(a,j),Q(b,j),Q(b,j,-.061),Q(a,j,-.061),ivory);
  }
  m.quad(Q(1,0),Q(1,1),Q(1,1,-.068),Q(1,0,-.068),gilt,METAL);
  for(const a of [.086,.921])strut(m,Q(a,.044,.008),Q(a,.959,.008),.005,ruby,CLOTH,4);
  for(let i=0;i<9;i++){
   const v=.827-.082*i,k=.791+.082*sin((i+d)*4.41);
   gem(m,Q(.166,v,.01),.014,.016,i%2?blue:ruby);
   for(const [a,b] of [[.231,.419],[.448,.647],[.689,k]])strut(m,Q(a,v,.011),Q(b,v,.011),.005,ink,CLOTH,3);
  }
  for(const v of [.076,.92])for(let i=1;i<6;i++)strut(m,Q(i/7,v,.008),Q((i+1)/7,v,.008),.005,gold);
 }
 m.box([0,-.008,-.007],[.021,.619,.034],brass,METAL);
 m.panel([[.284,-.206,.102],[.344,-.197,.102],[.4,-.418,.121],[.34,-.383,.115],[.312,-.432,.12]],ruby,CLOTH,.008);
 circle(m,[.306,-.182,.135],.092,gold,METAL,14);
 circle(m,[.306,-.182,.141],.073,blue,GLAZE,14);
 crown(m,[.306,-.218,.149],.095,gilt);
 return m;
}

function plinth(ctx){
 const {r,board,prop,animate,art}=ctx;
 const q=shift(board.point(board.goal),0,.005,-.986),P=local(q);
 const pedestal=prop(P(0,.432),.53,m=>{
  pier(m,r,q,1.007,.837);
  m.lathe(q,[[0,.433],[.099,.423],[.133,.352],[.237,.261],[.489,.298],[.546,.427],[.619,.446]],
   (j,i)=>j===2||j===4?gilt:i%2?marble[1]:marble[0],STONE,8,PI/8);
  for(const [h,w] of [[.079,.438],[.182,.346],[.461,.327],[.595,.462]])rim(m,q,w,.037,h===.182?peacock:gold,8);
  for(const s of sides)saltBloom(m,r,P(s*.342,.027,.175),.443,5);
  m.box(P(0,.629),[.848,.04,.522],lapis,GLAZE);
  for(const d of sides)m.box(P(0,.651,d*.225),[.805,.009,.019],gilt,METAL);
 });
 pedestal.name='Salt plinth · '+board.goal;
 const pivot=P(0,.966,.061);
 const book=ledgerBook().bake(pedestal,art.paint,pivot);
 book.name='Flood ledger · '+board.goal;
 animate((t,view,reduce,state)=>{
  book.visible=!state?.ledger;
  book.rotation.x=-.782+(reduce?0:.036*sin(1.43*t));
  book.position.y=pivot[1]+(reduce?0:.022*sin(2.26*t));
 });
 return {book,pedestal,pivot};
}

// Light from the rose window and a few grains of salt drifting above the
// ledger. A single tiny additive batch, excluded from the mirror and shadow.
function light(ctx,hall,{book,pedestal,pivot},roseAt){
 const {art,r}=ctx;
 if(!art.hidden)return;
 const pos=[],uv=[],data=[],indices=[];
 for(let i=0;i<28;i++){
  const p=i===0?roseAt:pivot,phase=r(0,TAU),k=i===0?1.34:i===1?.764:r(.026,.066);
  const a=pos.length/3;
  for(const pair of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(...p);uv.push(...pair);data.push(k,i,phase);
  }
  indices.push(a,a+1,a+2,a,a+2,a+3);
 }
 const g=new T.BufferGeometry();
 for(const [name,v,w] of [['position',pos,3],['uv',uv,2],['spark',data,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(v,w));
 g.setIndex(indices);
 const time={value:0},page={value:1},windowLit={value:1};
 const mat=new T.ShaderMaterial({
  uniforms:{time,page,windowLit},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 spark;
   uniform float time,page,windowLit;
   varying vec2 offset;
   varying vec4 tint;
   void main(){
    vec3 p=position;
    float k=spark.x,i=spark.y,a=spark.z;
    offset=uv;
    tint=vec4(1.,.51,.1,.47*windowLit);
    if(i>.5) tint=vec4(1.,.76,.29,.41*page);
    if(i>1.5){
     float f=fract(time*(.19+.052*sin(a))+a);
     float u=a*2.+time*.364;
     p+=vec3(cos(u)*(.342+.161*f),f*.843-.314,sin(u)*.367);
     float flash=4.*f*(1.-f);
     k*=flash;
     tint=vec4(.74,.97,1.,flash*page);
    }
    vec4 q=modelViewMatrix*vec4(p,1.);
    q.xy+=k*uv;
    gl_Position=projectionMatrix*q;
   }`,
  fragmentShader:`
   varying vec2 offset;
   varying vec4 tint;
   void main(){
    vec2 d=abs(offset);
    float a=max(0.,1.-length(d));
    float b=max(0.,1.-d.x-d.y);
    gl_FragColor=vec4(tint.rgb,tint.a*a*(a+.193*b));
   }`
 });
 const glow=new T.Mesh(g,mat);
 glow.name='The tide vault · lamplight';
 glow.frustumCulled=false;glow.renderOrder=5;
 art.hidden.add(glow);
 ctx.animate((t,view,reduce)=>{
  time.value=reduce?2.16:t;
  page.value=book.visible&&pedestal.visible?1:0;
  windowLit.value=hall.visible?1:0;
  glow.visible=!!(page.value||windowLit.value);
 });
}

export function archive(ctx){
 if(ctx.board.id!=='archive')return;
 const p=shift(ctx.board.point(ctx.board.goal),0,0,-2.158);
 const hall=rotunda(ctx,p);
 for(const s of sides){
  aisle(ctx,s);
  drownedStacks(ctx,s);
  shoals(ctx,s);
 }
 const ledger=plinth(ctx);
 light(ctx,hall,ledger,shift(p,0,.842,.773));
}
