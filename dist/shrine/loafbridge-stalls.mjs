// The Crooked Loaf and the Flour Exchange face each other across the river.
import {PI,TAU,sin,shift,arc,lerp,tint,zero,STONE,WOOD,GLAZE,METAL,GLOW,CLOTH,ivory,gilt,gold,brass} from './forge.mjs';
import {slab,arch,local,star,ray,strut,stamp,oak,pillar} from './road-craft.mjs';
import {both,snow,chalk,band,wheat,sack} from './winter-trim.mjs';
import {roof,row,rosette,windowArch,chimney,lantern,tile,stone,river,iron,dark,rust} from './loafbridge-stone.mjs';

export const inn=[-4.684,.711,.024],hall=[4.748,.711,.105];
export const west=.152,east=-.188;
const sun='ffbc39',honey='e79021',flour='ffedc5';

function loaf(m,r,p,k=1,flat=false){
 const h=flat?.088:.104;
 const c=r.pick(['cc661c','dc8622','bc5916','ea973e','b96322']);
 const P=(x,y,z=0)=>shift(p,k*x,k*y,k*z);
 m.oval(P(0,h),[.206*k,h*k,.126*k],c,WOOD,9,5,.67);
 for(let i=0;i<3;i++){
  const path=row(5,t=>{
   const u=t-.5;
   return P(.104*(i-1)+.042*u,h+h*Math.sqrt(1-.245*(i-1)**2-2.59*u*u)+.003,.202*u);
  });
  m.tube(path,[.002,.009,.012,.014,.009,.003].map(n=>n*k),flour,CLOTH,4);
 }
}

export function cask(m,r,p,k=1){
 const scale=([h,w])=>[h*k,w*k];
 const c=r.pick(oak);
 m.lathe(p,[[0,.286],[.117,.313],[.38,.332],[.604,.312],[.72,.283]].map(scale),
  (j,i)=>i%3?c:tint(c,1.31),WOOD,14);
 for(const [h,w] of [[.031,.312],[.178,.335],[.527,.336],[.656,.311]]){
  band(m,shift(p,0,h*k),w*k,.037*k,h===.178?gold:brass,14);
 }
 m.ring(shift(p,0,.723*k),.25*k,.289*k,dark,WOOD,14);
}

function awning(m,r,p,w,d,c=rust){
 const P=local(p),n=Math.ceil(w/.293);
 const at=(u,v)=>P(w*(u-.5),-.247*v-.103*sin(PI*v)+.082*(2*u-1)**2+.035*sin(TAU*n*u+.377),d*v);
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n,color=i%2?c:tint(c,.74),mid=(a+b)*.5;
  for(let j=0;j<7;j++){
   const k=j/7,l=(j+1)/7;
   m.quad(at(a,k),at(b,k),at(b,l),at(a,l),color,CLOTH);
   strut(m,at(a,k),at(a,l),.011,i%3?gold:gilt,METAL,4);
  }
  const ends=[at(a,1),at(b,1)];
  const tip=shift(at(mid,1),0,-.224,.044);
  const path=[ends[0],ends[1],shift(ends[1],0,-.099),tip,shift(ends[0],0,-.098)];
  m.panel(path,color,CLOTH,.028,dark);
  m.tube(path.slice(2),.013,gold,METAL,4);
  m.oval(tip,[.024,.048,.024],gilt,METAL,5,3);
  if(i%2===0)star(m,shift(tip,0,.109,.007),.071,gilt,6);
 }
 for(const s of both){
  const u=s*.5+.5,base=at(u,1);
  strut(m,base,at(u,0),.043,dark,WOOD,6);
  strut(m,shift(base,0,-p[1]+.239),shift(base,0,.164),.041,r.pick(oak),WOOD,6);
  m.rod(shift(base,0,.133),shift(base,0,.326),.066,0,gilt,METAL,6);
 }
}

function pediment(m,r,p,w,h,coat=rust){
 const P=local(p);
 const a=P(-w*.5),b=P(w*.5),tip=P(0,h);
 m.panel([a,b,tip],coat,GLAZE,.171,dark);
 for(const s of both){
  const l=P(s*(w*.5+.056),-.029,.022),u=shift(tip,0,.043,.022);
  strut(m,l,u,.082,dark,WOOD,4);
  strut(m,shift(l,0,0,.087),shift(u,0,0,.087),.029,gilt,METAL,6);
  strut(m,shift(l,0,.073),shift(u,0,.073),.047,snow,STONE,7);
  for(let i=1;i<=6;i++){
   const q=lerp(l,u,i/7);
   const v=shift(q,-.058*s,-.113,.011);
   m.quad(v,shift(v,.061*s,-.062),shift(v,0,-.128),shift(v,-.061*s,-.064),i%2?gold:gilt,METAL);
  }
 }
 m.box(P(0,-.033,.036),[w+.087,.124,.144],dark,WOOD);
 m.box(P(0,.01,.101),[w+.116,.037,.036],gold,METAL);
}

function breadSign(m,r,p,w){
 rosette(m,p,w,river);
 const P=(x,y,z=0)=>shift(p,x*w,y*w,z*w+.021);
 // A bent sheaf under a rising loaf gives the alehouse its name.
 const top=t=>P(1.13*(t-.5),.041+.335*sin(PI*t)+.145*(t-.5),.029);
 const base=t=>P(1.13*(t-.5),.041-.126*sin(PI*t)+.145*(t-.5),.029);
 m.join(row(18,top),row(18,base),honey,GLAZE,false);
 m.tube(row(18,top),.026,gilt,METAL,6);
 m.tube(row(18,base),.021,gold,METAL,6);
 for(let j=-1;j<=1;j++){
  const t=.5+j*.201;
  const a=top(t),b=lerp(a,base(t-.16),.628);
  m.rod(shift(a,0,0,.016),shift(b,0,0,.016),.029,0,flour,CLOTH,5);
 }
 const stem=row(12,t=>P((t-.5)*.969,-.272-.124*sin(PI*t)+.124*(t-.5)));
 m.tube(stem,.012,gold,METAL,5);
 for(let j=0;j<5;j++){
  const x=stem[j*2+2];
  m.quad(x,shift(x,-.022,.052),shift(x,-.058,.061),shift(x,-.046,.014),gilt,METAL);
 }
 for(const x of [-.42,.39])star(m,P(x,.378,.036),w*.073,gilt,4);
}

export const oven=[.633,.427,1.17];

export function flames(m,r){
 for(let j=0;j<17;j++){
  const x=(j-8)*.076;
  const h=(1-.74*Math.abs(x)*1.64)*r(.366,.85);
  const base=[x,.044,r(.019,.084)];
  const tip=shift(base,r(-.091,.13),h,-.007);
  const path=row(5,t=>shift(lerp(base,tip,t),.039*sin(TAU*t),0,.017*sin(PI*t)));
  m.tube(path,[.105,.111,.084,.052,.027,.0002],r.pick(['ff7210','ff991a','f75b0a']),GLOW,5);
  m.tube(path.slice(0,4).map(q=>shift(q,.022,0,.065)),[.074,.061,.045,.0002],'ffcf61',GLOW,5);
 }
}

function hearth(m,r,p){
 const P=local(p),opening=.718,h=.271;
 const archOrigin=P(0,h);
 for(let i=0;i<19;i++)m.tri(archOrigin,ray(archOrigin,opening,PI*i/19),ray(archOrigin,opening,PI*(i+1)/19),'80240d',WOOD);
 m.quad(P(-opening,0),P(opening,0),P(opening,h),P(-opening,h),'ef5109',GLOW);
 arch(m,r,P(0,h,.174),opening,opening+.136,0,PI,.242,tile,STONE,19);
 arch(m,r,P(0,h,.138),opening+.129,opening+.272,0,PI,.176,stone,STONE,19);
 for(const s of both){
  for(let j=0;j<2;j++)m.box(P(s*(opening+.133),h*(j+.5)/2,.063),[.263,h*.5-.009,.205],r.pick(stone));
  m.box(P(s*(opening+.117),h,.102),[.302,.069,.214],gold,METAL);
 }
 m.ring(P(0,h,.184),opening+.099,opening+.135,gold,METAL,32,'xy',0,PI);
 m.ring(P(0,h,.191),opening,opening+.034,brass,METAL,32,'xy',0,PI);
 for(let j=0;j<9;j++){
  const x=r(-.611,.268),y=r(.062,.193);
  const a=P(x,y,.19),b=P(x+.378,y+r(-.08,.063),.226);
  m.rod(a,b,.064,.061,dark,WOOD,7);
  strut(m,shift(a,0,.044,.04),shift(b,0,.044,.05),.012,'ef6019',GLOW,4);
 }
 slab(m,r,P(0,.047,.171),2.167,.622,.139,r.pick(chalk));
 for(let j=0;j<4;j++)loaf(m,r,P(-.573+j*.374,.047,.316),.847);
}

export function tavern(m,r){
 const w=4.039,h=2.302,z=1.132;
 m.box([0,h*.5,0],[w,h,2*z],r.pick(stone));
 for(const y of [.133,.248,h-.177,h-.101])m.box([0,y,0],[w+.042,.053,2*z+.066],y===.248?gold:dark,y===.248?METAL:WOOD);
 for(const s of both){
  m.tri([w*s*.5,h,-z],[w*s*.5,h,z],[w*s*.5,h+.794,0],r.pick(chalk));
  stamp(m,[s*(w*.5+.019),.415,0],s*PI/2,1,q=>windowArch(q,r,zero,.817,1.441));
  for(let j=0;j<7;j++)slab(m,r,[s*(w*.5-.066),(j+1)*h/7,z-.051],j%2?.191:.339,.253,h/7-.011,r.pick(chalk),0,.017);
 }
 roof(m,r,[0,h,0],4.471,2.733,.879);
 chimney(m,r,[.928,h+.189,-.551],1.186,.434);
 windowArch(m,r,[-1.147,.071,z+.043],1.027,1.822,rust);
 for(const s of both){
  const x=-1.147+s*.246;
  for(let i=0;i<4;i++)m.box([x+(i-1.5)*.112,.719,z+.076],[.103,1.265,.051],r.pick(tile),WOOD);
  for(const y of [.219,1.238])m.box([x,y,z+.124],[.491,.062,.047],gold,METAL);
  m.ring([x-.132*s,.739,z+.16],.061,.088,gilt,METAL,14,'xy');
  star(m,[x,.992,z+.117],.132,gold,8);
 }
 hearth(m,r,oven);
 pediment(m,r,[oven[0],1.811,z+.21],2.467,1.013,river);
 breadSign(m,r,[oven[0],2.108,z+.351],.494);
 awning(m,r,[-1.196,1.979,z+.037],1.557,.61,rust);
 for(const x of [-1.851,-.461,1.77]){
  m.tube([[x,1.779,z],[x,1.807,z+.346],[x,1.596,z+.334]],.024,brass,METAL,5);
  lantern(m,[x,1.161,z+.334],.912);
 }
 cask(m,r,[-2.018,0,1.897],.739);
 cask(m,r,[-1.668,0,2.183],.628);
 m.box([.534,.255,2.193],[2.637,.457,.622],r.pick(oak),WOOD);
 for(let i=0;i<10;i++)m.box([-.626+i*.259,.264,2.514],[.248,.422,.031],r.pick(oak),WOOD);
 for(const y of [.051,.486])m.box([.534,y,2.526],[2.703,.043,.051],brass,METAL);
 for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){
  const p=[-.386+(i+j*.5)*.395,.491+j*.142,2.122+r(-.069,.107)];
  loaf(m,r,p,r(.933,1.111));
 }
 for(let i=0;i<7;i++)loaf(m,r,[-.517+i*.351,.496,2.382],.86);
}

function balance(m,r,p){
 const P=local(p);
 // Polished brass bowls and counterweighted arms repeat the scales on
 // the winter deeds. The right pan holds a heaped measure of flour.
 m.lathe(p,[[0,.389],[.059,.413],[.129,.32],[.169,.197],[.285,.093],[.356,.084],[1.631,.058],[1.704,.143],[1.794,.102],[1.919,.015]],
  j=>[brass,gold,gilt,brass,gold,gold,gilt,brass,gold][j],METAL,12);
 const top=P(0,1.509);
 for(const s of both){
  const end=P(.866*s,1.557-.051*s);
  const arm=[top,P(.269*s,1.527),P(.494*s,1.629-.027*s),P(.677*s,1.652-.037*s),end];
  m.tube(arm,[.068,.064,.045,.04,.031],gilt,METAL,7);
  m.oval(end,[.059,.066,.059],gold,METAL,8,4);
  const pan=shift(end,0,-.876);
  m.lathe(pan,[[0,.097],[.037,.203],[.122,.327],[.153,.361],[.182,.357]],j=>[brass,gold,gilt,gold][j],METAL,18);
  if(s>0)m.lathe(pan,[[.171,.33],[.22,.264],[.345,.077],[.347,.018]],ivory,CLOTH,13);
  else for(let j=0;j<3;j++)m.lathe(shift(pan,(j-1)*.178,.174),[[0,.081],[.102,.066],[.149,.028]],iron,METAL,7);
  for(let j=0;j<3;j++)strut(m,arc(pan,TAU*j/3+.461,.349,.16),end,.011,gilt,METAL,4);
 }
 rosette(m,shift(top,0,0,.118),.213,river);
 star(m,shift(top,0,0,.14),.125,gilt,8);
}

export function exchange(m,r){
 const z=1.058,h=2.453,w=4.211;
 m.box([0,.5*h,-.752],[w,h,.641],r.pick(chalk));
 for(const s of both){
  m.box([s*2,.5*h,0],[.213,h,z*2],r.pick(stone));
  m.tri([s*2.08,h,z],[s*2.08,h,-z],[s*2.08,h+.783,0],ivory);
  for(const x of [1.328,1.938])pillar(m,r,[x*s,0,z],h,.119,stone);
  windowArch(m,r,[s*.943,.539,-.408],.958,1.634);
  arch(m,r,[1.621*s,1.833,z+.045],.29,.389,0,PI,.177,stone,STONE,9);
  strut(m,[1.621*s,2.218,z],[1.621*s,2.011,z+.173],.021,brass);
  lantern(m,[1.621*s,1.547,z+.173],1.005);
  awning(m,r,[s*1.692,1.431,z-.062],.706,.891,river);
 }
 windowArch(m,r,[0,.314,-.422],.547,1.562,river);
 roof(m,r,[0,h,0],4.663,2.731,.783);
 pediment(m,r,[0,2.431,1.481],3.126,.954,river);
 for(let i=-1;i<=1;i++)stamp(m,[.318*i,2.507,1.523],0,1,q=>{
  const h=i?.441:.617;
  wheat(q,zero,h);
 });
 for(const s of both){
  const a=[s*.648,2.561,1.523];
  star(m,a,.118,gilt,8);
 }
 arch(m,r,[0,1.251,z+.089],1.142,1.293,0,PI,.311,stone,STONE,21);
 m.ring([0,1.251,z+.103],1.129,1.159,gold,METAL,32,'xy',0,PI);
 const stand=[0,.663,1.531];
 balance(m,r,stand);
 m.box([0,.336,1.546],[2.803,.651,.923],dark,WOOD);
 m.box([0,.601,1.56],[2.979,.102,1.069],r.pick(oak),WOOD);
 m.box([0,.302,2.021],[2.823,.596,.079],river,CLOTH);
 for(let i=0;i<11;i++){
  const x=(i-5)*.252;
  m.box([x,.32,2.069],[.021,.535,.02],gold,METAL);
  if(i%2)wheat(m,[x+.124,.161,2.074],.304);
 }
 for(const y of [.048,.571])m.box([0,y,2.068],[2.84,.045,.033],gilt,METAL);
 for(const s of both){
  for(let i=0;i<3;i++)sack(m,r,[s*(1.61+r(-.112,.13)),0,.978+i*.485],r(.221,.278),r(-.6,.6));
  for(let i=0;i<3;i++)sack(m,r,[s*(.827+i*.399),0,2.364+r(-.063,.097)],r(.195,.244),r(-.6,.6));
  for(let j=0;j<2;j++){
   const at=[s*(1.091-.362*j),.659,1.841];
   m.lathe(at,[[0,.111],[.099,.148],[.146,.147]],j?gold:brass,METAL,9);
   m.oval(shift(at,0,.148),[.142,.056,.139],j?ivory:sun,CLOTH,9,4);
  }
 }
}
