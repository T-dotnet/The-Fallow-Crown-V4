// The five shopfronts share local joinery, inlaid stone and raised metal
// work. The relief is modelled on both sides of the arch, including its
// intrados, so the water below catches the underside of the gold.
import {shift,lerp,PI,TAU,sin,cos,tint,METAL,WOOD,STONE,CLOTH,GLAZE,MOSAIC,ivory,gilt,gold,brass} from '../../shrine/forge.mjs';
import {strut,local,star,arch,ray,oak} from '../../shrine/road-craft.mjs';
import {both,aperture,band} from '../../shrine/winter-trim.mjs';
import {scarlet,pine} from './waterside.mjs';

export const chalk=['f2cc9c','ffdfa7','edb879','ebd7aa','ceb48d','f2ce9b'];
export const shade=['886041','a2866f','a48061','805747'];
export const navy='123156',ox='8e171b',bark='54271e',warm='ffbb47';
export const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n,i));

export function enamel(m,p,w,c='109992',h=1.27){
 const P=local(p);
 const points=[P(0,-h*w),P(w),P(0,w*h),P(-w)];
 m.panel(points,gold,METAL,.029);
 const inset=points.map(a=>shift(lerp(p,a,.736),0,0,.014));
 for(let j=0;j<4;j++)m.tri(inset[j],inset[(j+1)%4],P(0,0,.059),tint(c,[.84,1.51,1.2,.72][j]),GLAZE);
}

export function crossingCross(m,p,k=1){
 const P=(x,y)=>shift(p,x*k,y*k);
 strut(m,p,P(0,.583),k*.027,gilt,METAL,5);
 for(const [w,h,slope] of [[.094,.499,0],[.177,.367,0],[.109,.159,-.038]]){
  strut(m,P(-w,h-slope),P(w,h+slope),k*.019,gilt,METAL,5);
  for(const s of both)m.oval(P(s*w,h+s*slope),[.031*k,.033*k,.021*k],gold,METAL,5,3);
 }
 m.oval(p,[.078*k,.092*k,.078*k],gold,METAL,7,4);
}

// An onion crown is a stack of flared tambours, with a second skin of
// diagonal gilded ribs following the swelling profile all the way up.
export function onion(m,p,r,blue=false,lattice=true){
 const profile=[[0,.748],[.124,.895],[.318,1.044],[.585,1.078],[.852,.976],
  [1.046,.793],[1.252,.482],[1.461,.206],[1.632,.052]];
 const colours=blue?['14335b','145b80','123e6a','164a74']:['efa836','dd8624','eeb648','f2c95a'];
 const rings=m.lathe(p,profile.map(([h,w])=>[h*r,w*r]),(j,i)=>colours[(i+(j%2&&lattice?1:0))%4],
  blue?GLAZE:METAL,24,0,.479);
 for(let i=0;i<24;i+=lattice?2:3)for(const d of lattice?both:[0]){
  const path=rings.map((ring,j)=>lerp(p,ring[(i+24+j*d)%24],1.005));
  m.tube(path,r*.021,(i%4||d<0)&&!blue?gold:gilt,METAL,4);
 }
 band(m,p,.816*r,.086*r);
 const crown=shift(p,0,r*1.638);
 band(m,shift(crown,0,-.106*r),.147*r,.103*r);
 crossingCross(m,crown,Math.min(1.386,r*2.35));
}

// A flame-shaped traditional gable. The two reflected halves close on a
// finial. Rings of gilded beadwork sit on the curve, clear of the masonry.
export function gable(m,p,w,h,c,light=true){
 const P=local(p),radius=.5*w;
 for(const s of both){
  const A=t=>P(radius*s*t,h*(1-.63*(Math.sqrt(t)*.668+t**6*.644)-.149*t));
  const brow=row(16,A);
  const base=brow.map(([x])=>[x,p[1],p[2]]);
  m.join(base,brow,c,light?STONE:GLAZE,false);
  m.join(brow,brow.map(v=>shift(v,0,0,-.261)),light?'c39466':navy,STONE,false);
  for(const [y,z,r,col,mat] of [[.021,.001,.076,light?'fbdfac':navy,light?STONE:WOOD],
   [.061,.053,.024,gilt,METAL],[-.046,.067,.017,gold,METAL]]){
   m.tube(brow.map(q=>shift(q,0,y,z)),r,col,mat,6);
  }
  for(let i=1;i<9;i++){
   const q=shift(A(i/9),0,-.126,.041);
   if(i%2===0)star(m,q,.058,light?'bf7233':gilt,4);
   else m.oval(q,[.023,.031,.023],gold,METAL,5,3);
  }
 }
}
export function mosaic(m,p,r){
 const tex=t=>[.5+.499*cos(t),.5+.499*sin(t)];
 for(let j=0;j<32;j++){
  const a=j*TAU/32,b=(j+1)*TAU/32;
  m.tri(p,ray(p,r,a),ray(p,r,b),ivory,MOSAIC,null,[[.5,.5],tex(a),tex(b)]);
 }
 m.ring(shift(p,0,0,.003),r*.964,r*1.188,gold,METAL,32,'xy');
 m.ring(shift(p,0,0,.006),r*1.041,r*1.113,ox,GLAZE,32,'xy');
 for(let i=0;i<24;i++)star(m,ray(p,r*1.077,i*TAU/24,.012),r*.043,gilt,4);
}
export function doors(m,r,p,w,h,c=pine){
 aperture(m,r,p,w,h,'672d1b',chalk);
 const P=local(p),a=w*.5,frame=h-a;
 for(let j=0;j<10;j++){
  const x=w*((j+.5)/10-.5),y=frame+Math.sqrt(a*a-x*x)-.012;
  m.box(P(x,.5*y,.029),[w*.096,y,.046],j%2?tint(c,.86):c,WOOD);
 }
 m.ring(P(0,frame,.069),a-.027,a+.034,gold,METAL,18,'xy',0,PI);
 m.ring(P(0,frame,.071),a*.68,a*.728,gilt,METAL,16,'xy',0,PI);
 for(let i=0;i<10;i++)strut(m,P(0,frame,.067),ray(P(0,frame,.067),.68*a,i*PI/9),.012,brass);
 star(m,P(0,frame,.079),.146,gilt);
 for(const s of both){
  const x=.5*a*s;
  for(const k of [.085,.93])m.box(P(s*a*k,frame*.5,.073),[.027,frame,.023],gold,METAL);
  for(const y of [.071,.441,.95])m.box(P(x,y*frame,.061),[a*.974,.047,.034],gilt,METAL);
  for(const y of [.256,.694])enamel(m,P(x,y*frame,.081),.119,ox);
  m.ring(P(s*.113,frame*.534,.114),.041,.059,gilt,METAL,12,'xy');
 }
}
export function casement(m,r,p,w,h,dark=false,lit=true){
 const P=local(p),a=w/2;
 aperture(m,r,p,w,h,lit?'ffda65':navy,dark?oak:chalk);
 const y=h-a;
 for(const s of both){
  strut(m,P(-a,y*(1+s)*.5,.025),P(a,y*(1-s)*.5,.025),.014,dark?bark:brass,WOOD,4);
  strut(m,P(s*a,0,.029),P(s*a,y,.029),.025,gold,METAL,5);
 }
 for(let i=0;i<5;i++)strut(m,P(0,y,.022),ray(P(0,y,.022),a,i*PI/4),.011,brass,METAL,4);
 m.box(P(0,-.032,.05),[w*1.398,.076,.148],dark?bark:ivory,dark?WOOD:STONE);
}

export function canopy(m,r,p,w,d,primary,second=ivory){
 const n=Math.ceil(w/.281),P=local(p);
 const f=(u,v)=>P((u-.5)*w,-.237*v-.125*sin(PI*v)+.026*cos(u*n*TAU)*v,d*v);
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n,c=i%2?primary:second;
  for(let j=0;j<6;j++){
   const v=j/6,q=(j+1)/6;
   m.quad(f(a,v),f(b,v),f(b,q),f(a,q),c,CLOTH);
  }
  m.tube(row(6,v=>f(a,v)),.009,gold,METAL,4);
  const [x,y,z]=f((a+b)*.5,1);
  const edge=row(6,u=>[x+w/n*(u-.5),y-.081-.111*sin(PI*u),z+.033]);
  m.join(edge,edge.map(a=>[a[0],y+.051,z]),c,CLOTH,false);
  m.tube(edge,.013,gold,METAL,4);
  if(i%2)star(m,[x,y-.054,z+.021],.054,gilt,5);
 }
 for(const s of both){
  const at=f((s+1)/2,1);
  strut(m,shift(at,0,.132),[at[0],p[1]-1.728,at[2]],.036,bark,WOOD,7);
  m.rod(shift(at,0,.052),shift(at,0,.234),.056,0,gilt,METAL,7);
 }
}

// A mug, crossed mallets and a harbour anchor hang from real chains.
// The suspended pieces rotate around the top link in the wind.
export function device(m,id){
 if(id==='inn'){
  m.rod([0,0,-.126],[0,0,-.047],.427,.427,navy,GLAZE,20);
  m.ring([0,0,-.036],.378,.419,gilt,METAL,24,'xy');
  m.lathe([-.032,-.194,.042],[[0,.163],[.046,.17],[.084,.133],[.338,.128],[.369,.158],[.392,.139]],
   j=>j%2?gilt:gold,METAL,10);
  m.ring([.115,.003,.045],.091,.122,gold,METAL,15,'xy',-PI/2,PI/2);
  for(let j=-1;j<2;j++)m.oval([j*.084-.032,.175,.094],[.087,.052,.061],ivory,GLAZE,7,4);
 }else if(id==='hammers'){
  m.rod([0,0,-.147],[0,0,-.071],.794,.803,'5f251b',WOOD,12);
  for(let i=0;i<12;i++){
   const angle=i*TAU/12,p=ray([0,0,-.099],.784,angle);
   m.oval(p,[.111,.111,.063],'aa5e25',WOOD,7,4);
   star(m,shift(p,0,0,.069),.073,gilt,5);
  }
  m.ring([0,0,-.038],.716,.757,gilt,METAL,32,'xy');
  for(const s of both){
   const z=.042*s;
   strut(m,[-.431*s,-.467,z],[.396*s,.353,z],.061,gold,METAL,7);
   strut(m,[.217*s,.538,z],[.602*s,.164,z],.119,gilt,METAL,4);
   strut(m,[.22*s,.531,z+.091],[.599*s,.16,z+.091],.042,brass,METAL,4);
  }
 }else{
  m.ring([0,.647,0],.139,.201,gilt,METAL,20,'xy');
  strut(m,[0,.55,0],[0,-.751,0],.078,gilt,METAL,8);
  strut(m,[-.538,.307,0],[.538,.307,0],.058,gold,METAL,8);
  enamel(m,[0,.307,.061],.129,scarlet);
  for(const s of both){
   const arm=row(10,t=>[s*.742*t,-.679+.448*t*t,0]);
   m.tube(arm,.068,gold,METAL,7);
   m.tube(arm.map(p=>shift(p,0,.031,.057)),.019,gilt,METAL,4);
   m.panel([[s*.826,-.414,0],[s*.734,.031,0],[s*.514,-.289,0]],gilt,METAL,.077);
   m.oval([s*.522,.306,0],[.072,.106,.066],gold,METAL,7,4);
  }
  enamel(m,[0,-.688,.078],.119,navy);
 }
}
