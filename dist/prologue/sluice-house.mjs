// A working presentation model on a walnut plinth. The joints in the
// ashlar, the radial arch stones and the blue glazed tiles are cut by hand.
import {PI,TAU,sin,cos,shift,tint,arc,STONE,WOOD,METAL,ENAMEL,GLOW} from '../shrine/forge.mjs';
import {sides,wire,lily,gem,lockCase,blue,gold,light,bronze,pool,ink,ruby} from './sluice-metal.mjs';
const lapis='143e73',slate='152843',chalk='cfb591',dark='453737';
const stone=['c8ad8b','ad947f','d3bc9a','c5aa89','ab8a74','d2b497'];

function block(m,x,y,z,w,h,d,c){
 const f=z+d*.5,b=Math.min(w*.064,h*.079,.019);
 const lip=(t,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,s])=>[x+a*(w*.5-t),y+s*(h*.5-t),z]);
 const a=lip(0,f-b),top=lip(b,f);
 m.join(a,lip(0,f-d),tint(c,.78),STONE);
 m.join(a,top,tint(c,1.08),STONE);
 m.quad(...top,c,STONE);
}

// Spandrels and soffits follow one shared arched opening. Neither water
// nor moving gates need to pass through an opaque rectangular backdrop.
function arch(m,x,r,h,top,main){
 const n=main?21:13,w=main?.223:.173;
 const p=(t,k,z)=>[x+cos(t)*(r+k),h+sin(t)*(r+k),z];
 const raised=(a,b,z)=>[[a,r],[b,r]].map(([t,k])=>[x+cos(t)*k,top,z]);
 m.box([x,(h+top)*.5,-1.061],[2*r,top-h,.05],ink);
 for(let j=0;j<n;j++){
  const a=PI*j/n,b=PI*(j+1)/n,first=a+.003,end=b-.003;
  const bottom=[p(a,0,-.053),p(b,0,-.053)];
  const fill=[...bottom,...raised(a,b,-.053).reverse()];
  m.quad(...fill,j%2?'886958':'9f826b',STONE);
  m.join(bottom,bottom.map(q=>shift(q,0,0,-.98)),dark,STONE,false);
  const cap=j===(n-1)/2,k=cap?w+.064:w,d=cap?.226:.164;
  const face=[p(first,0,d),p(end,0,d),p(end,k,d),p(first,k,d)];
  m.join(face,face.map(q=>shift(q,0,0,-.265)),stone[(j+3)%6],STONE);
  const lip=[p(first+.008,.012,d+.014),p(end-.008,.012,d+.014),p(end-.008,k-.013,d+.014),p(first+.008,k-.013,d+.014)];
  m.join(face,lip,chalk,STONE);
  m.quad(...lip,cap?blue:stone[(j+1)%6],cap?ENAMEL:STONE);
  if(cap)gem(m,p(PI/2,k*.54,d+.02),w*.37,ruby);
  else if(j%2)gem(m,p((a+b)*.5,k*.55,d+.02),w*.119,bronze,5);
 }
 const center=[x,h,0];
 for(const [k,col] of [[-.01,gold],[w,bronze]]){
  const z=k>0?.178:.191;
  m.ring(shift(center,0,0,z),r+k-.019,r+k+.019,col,METAL,n,'xy',0,PI);
  for(const s of sides)m.box([x+s*(r+k),h*.5,.087],[.041,h,.221],col,METAL);
 }
 if(main){
  // Dark enamel lining hides the blade when it is raised. A gilded fan
  // above the key takes the shape of the river running between the hills.
  m.box([0,1.989,-.005],[2.044,1.09,.019],blue,ENAMEL);
  for(let j=-6;j<=6;j++){
   const a=j*.181,at=(u,v,d)=>{
    const radius=.437+v*(j%2?.365:.491);
    return [radius*sin(a+u*.057),1.408+radius*cos(a+u*.057),.027+.026*d];
   };
   lily(m,at,j%2?pool:gold,j%2?ENAMEL:METAL);
  }
  for(let i=0;i<3;i++)m.ring([0,1.417,.042],.485+i*.199,.499+i*.199,gold,METAL,26,'xy',.254,PI-.254);
 }else{
  m.box([x,.797,-.463],[2*r,1.78,.046],ink);
  for(let j=-3;j<=3;j++){
   const k=.164*j,y=h+Math.sqrt(r*r-k*k);
   m.rod([x+k,.019,-.108],[x+k,y,-.108],.025,.025,j%2?bronze:gold,METAL,6);
  }
  for(const y of [.204,.981])m.box([x,y,-.061],[r*2,.049,.061],gold,METAL);
 }
}

function pier(m,x,top,n){
 const w=n?.773:.786;
 m.box([x,top*.5,-.55],[w-.035,top,1.065],dark);
 for(let i=0;i<9;i++){
  const dy=top/9;
  block(m,x,dy*(i+.5),-.337,w+(i%2?.023:0),dy-.013,1.139,stone[(2*i+n)%6]);
 }
 for(const s of sides){
  const u=x+s*.218;
  m.lathe([u,0,.267],[[.139,.085],[.342,.112],[.429,.075],[top-.472,.064],[top-.38,.086],[top-.312,.108]],
   i=>[bronze,gold,chalk,gold,bronze][i],STONE,8);
  for(const y of [.354,.491,top-.547,top-.384]){
   m.rod([u,y,.267],[u,y+.05,.267],.091,.092,gold,METAL,8,false);
  }
 }
 for(const [y,h,d,c] of [[.118,.256,.998,slate],[.26,.061,.94,gold],[.316,.057,.906,bronze],
  [top-.311,.12,.913,slate],[top-.239,.043,.948,gold],[top-.136,.126,1.026,chalk]]){
  m.box([x,y,-.313],[d,h,1.455],c,c===gold?METAL:STONE);
 }
 m.box([x,top*.49,.237],[.314,top-.88,.056],lapis,ENAMEL);
 for(const s of sides)m.box([x+s*.149,top*.49,.27],[.025,top-.832,.031],gold,METAL);
 const height=top-.97;
 for(let j=0;j<5;j++){
  const p=(u,v,d)=>[x+u*.074,.456+(j+v)*height/5,.266+d*.043];
  lily(m,p,j%2?gold:pool,j%2?METAL:ENAMEL);
 }
 const y=top*.621;
 // Small hanging votives behind little copper staves.
 m.rod([x,y+.4,.235],[x,y+.4,.551],.034,.034,gold,METAL,6);
 m.lathe([x,y,.539],[[-.251,.014],[-.19,.087],[-.14,.133],[.137,.135],[.155,.166],[.224,.071],[.248,.024],[.411,.017]],
  i=>[gold,bronze,'ffb14b',gold,bronze,gold,gold][i],METAL,8);
 m.lathe([x,y,.539],[[-.142,.138],[.13,.141]],'ffcd70',GLOW,8);
 for(let i=0;i<6;i++){
  const q=arc([x,y,.539],i*TAU/6,.142);
  m.rod(shift(q,0,-.156),shift(q,0,.145),.012,.013,bronze,METAL,4,false);
 }
}

function canopy(m,x,y,w,n){
 m.box([x,y-.167,-.475],[w,.21,1.293],slate);
 for(const [dy,h,d,c] of [[-.21,.055,1.502,gold],[-.082,.091,1.562,bronze],[-.034,.027,1.664,light]]){
  m.box([x,y+dy,-.459],[w+.12,h,d],c,METAL);
 }
 const b=w/n;
 for(let i=0;i<n;i++){
  const X=x-w*.5+i*b;
  m.box([X+b*.5,y-.152,.243],[b*.52,.081,.111],gold,METAL);
  for(const s of sides)for(let j=0;j<4;j++){
   const point=(u,t,h)=>[X+u*b,y+.521*t+h,-.463+s*(.856-.856*t)];
   const at=(u,d)=>point(u,(j+d)*.25,.027*sin(PI*u)+(d===0?.021:0));
   for(let k=0;k<2;k++){
    const a=k*.5;
    m.quad(at(a,0),at(a+.5,0),at(a+.5,1),at(a,1),
     [lapis,'214f80','295a88','15365a','225775'][(i+j*3)%5],ENAMEL);
    m.quad(at(a,0),at(a+.5,0),shift(at(a+.5,0),0,-.035),shift(at(a,0),0,-.035),ink,ENAMEL);
   }
   if(j===0)wire(m,[point(0,0,.018),point(0,1,.013)],.014,i%5?blue:gold,4);
  }
 }
 m.rod([x-w*.5-.084,y+.528,-.463],[x+w*.5+.084,y+.528,-.463],.056,.056,gold,METAL,9);
}

function onion(m,x,y){
 const p=[x,y,-.398];
 m.lathe(p,[[-.062,.42],[.147,.386],[.192,.413],[.218,.35],[.463,.35],[.489,.4],[.539,.331]],
  j=>[ink,gold,bronze,blue,gold,light][j],ENAMEL,12);
 for(let i=0;i<12;i++){
  const q=arc(p,i*PI/6,.35);
  m.rod(shift(q,0,.198),shift(q,0,.501),.027,.021,chalk,STONE,5,false);
 }
 const shape=[[.53,.273],[.691,.435],[.834,.454],[.957,.403],[1.123,.198],[1.246,.055],[1.311,.022]];
 m.lathe(p,shape,(j,i)=>i%2?'216279':'234975',ENAMEL,16,0,.23);
 for(let j=0;j<8;j++){
  wire(m,shape.map(([h,r])=>arc(p,j*PI/4,r,h)),.014,light,4);
 }
 m.rod(shift(p,0,1.192),shift(p,0,1.578),.044,.008,gold,METAL,8);
 m.oval(shift(p,0,1.33),[.089,.107,.089],gold,METAL,9,5);
}

function inspectionWalk(m){
 // The timber inspection platform, braces and ladder from the drawing.
 // A copper shoe fixes each post to the stone underneath.
 const oak='965531',bark='573128',heart='bc7641';
 const posts=[.584,1.311,2.042];
 const spar=(x,y,z,a,b,c,col=oak)=>m.box([x,y,z],[a,b,c],col,WOOD);
 const brace=(a,b,w)=>m.rod(a,b,w,w,oak,WOOD,4);
 for(let i=0;i<12;i++){
  spar(-3.809,1.154,.489+.142*i,.945,.083,.131,i%3?oak:heart);
 }
 for(const x of [-4.188,-3.424]){
  spar(x,1.067,1.307,.119,.12,1.761,bark);
  for(let j=0;j<posts.length;j++){
   const z=posts[j],base=.469-j*.112;
   spar(x,(1.52+base)*.5,z,.082,1.52-base,.082);
   m.box([x,base+.02,z],[.111,.116,.11],bronze,METAL);
   m.box([x,1.508,z],[.097,.039,.097],gold,METAL);
   m.box([x,1.465,z],[.088,.022,.087],light,METAL);
   gem(m,[x,1.057,z+.049],.031,gold,6);
   if(j>0)brace([x,base+.096,z],[x,1.034,z-.698],.056);
  }
  spar(x,1.426,1.214,.047,.051,1.667,heart);
  spar(x,1.277,1.214,.039,.039,1.667,oak);
 }
 brace([-4.188,.31,2.043],[-3.424,1.045,2.043],.054);
 for(const s of sides){
  const x=-3.813+s*.179;
  brace([x,.085,3.239],[x,1.362,1.965],.044);
  m.box([x,1.182,2.125],[.067,.063,.102],gold,METAL);
 }
 for(let i=0;i<8;i++){
  const v=i*.128;
  spar(-3.813,.206+v,3.12-v,.358,.05,.071,heart);
 }
 // Low guard rail and its reflection on the opposite bank.
 for(let i=0;i<6;i++){
  const z=.504+.521*i,h=.394-.05*i;
  spar(3.455,h+.168,z,.063,.439,.063);
  m.box([3.455,h+.367,z],[.08,.063,.079],light,METAL);
  if(i)for(const y of [.142,.312])brace([3.455,h+y,z],[3.455,h+y+.05,z-.521],.031);
 }
}

function candle(m,x,z,h,r){
 const p=[x,-.596,z];
 m.lathe(p,[[.001,.292],[.028,.349],[.091,.323],[.136,.201],[.183,.212],[.213,.249],[.233,.15]],
  j=>[bronze,gold,bronze,gold,light,gold][j],METAL,16,0,.19);
 m.lathe(p,[[.218,r*1.035],[.391,r],[h-.096,r],[h,r*.97],[h-.045,r*.612],[h-.084,r*.37]],
  j=>['ba772f','db9344','f8b546','fbc56a','ffd786'][j],STONE,15,0,.49,
  (v,a,i,j)=>shift(v,0,j>=3?.031*sin(5*a)+.024*cos(3*a):0));
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  const t=h-.191-.147*cos(14*a);
  m.tube([arc(p,a,r,t),arc(p,a,r,t+.053),arc(p,a,r,h-.094),arc(p,a,r*.963,h-.013)],
   [.003,.029,.015,.023],'f9bb51',STONE,5);
 }
 m.rod(shift(p,0,h-.102),shift(p,.018,h+.092),.021,.013,dark,WOOD,6);
 m.lathe(shift(p,0,h+.014),[[0,.019],[.077,.084],[.149,.064],[.256,.022, .024,.023],[.342,.002,.002,.017,-.014]],
  j=>['ff8619','ffb416','ffd65a','ffefba'][j],GLOW,9,0,.55);
 m.oval(shift(p,0,h+.114,.039),[.054,.109,.052],'fff2aa',GLOW,8,5);
}

function board(m,standalone){
 // Stepped, ebonised wood with cast corner bindings.
 for(const [y,w,h,d,c] of [[-.497,9.1,.092,5.872,bronze],[-.398,9.18,.121,5.919,'402429'],
  [-.33,9.08,.034,5.813,gold],[-.202,8.917,.235,5.758,'703d2b'],[-.094,8.996,.053,5.818,light],[-.06,8.846,.04,5.691,slate]]){
  m.box([0,y,.594],[w,h,d],c,c===gold||c===light?METAL:WOOD);
 }
 for(let j=-15;j<=15;j++){
  const x=j*.274;m.box([x,-.024,.586],[.262,.039,5.607],j%2?'174456':'18435d',ENAMEL);
 }
 for(const s of sides){
  for(const x of [1.49,3.78]){
   const part=x===1.49;
   const end=part?2.409:3.378;
   for(let j=0;j<7;j++){
    const h=(.45-.072*j)*(part?.74:1)+.071;
    const p=j*end/7;
    block(m,s*x,h*.5,p+end/14,part?.33:.978,h,end/7-.009,stone[(j+1)%6]);
    const width=part?.354:1.007;
    block(m,s*x,h,p+end/14,width,.05,end/7-.008,stone[(j+2)%6]);
    for(const sign of sides)m.box([s*x+sign*(width*.5-.024),h+.023,p+end/14],[.025,.016,end/7-.012],gold,METAL);
    if(!part)m.box([s*x,h+.024,p+end/14],[.139,.011,.139],bronze,METAL,PI*.25);
   }
  }
 }
 inspectionWalk(m);
 if(!standalone)return;
 m.box([0,-.696,0],[72,.201,72],'301c20',WOOD);
 candle(m,-5.19,1.422,1.913,.164);
 candle(m,-5.59,2.172,1.257,.156);
 candle(m,5.266,.482,1.82,.201);
}

export function spillway(m,standalone=true){
 board(m,standalone);
 arch(m,0,1.016,1.352,2.724,true);
 for(const s of sides){
  const x=s*2.571;
  arch(m,x,.694,.964,2.118,false);
  pier(m,s*1.445,2.955,0);
  pier(m,s*3.662,2.425,1);
  canopy(m,x,2.223,2.027,12);
  onion(m,s*1.445,2.984);
 }
 canopy(m,0,2.876,3.562,20);
 lockCase(m);
}
