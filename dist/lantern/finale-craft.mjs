// Dask's seal is an ear of wheat, split along the middle. Brass, garnet and
// lapis traces of the same design run between the dressed stones of each site.
import {PI,TAU,arc,shift,zero,cos,sin,tint,blend,STONE,GLAZE,GLOW,METAL,
 brass,gold,gilt,ink} from '../shrine/forge.mjs';
import {local,slab,dressFace,inlay,stamp,strut,star} from '../shrine/road-craft.mjs';
import {both,ochre,jewel,wheel,ear} from '../shrine/foreshore-granary-relief.mjs';
import {pour} from '../shrine/winter-stream.mjs';

const faces=[[0,1],[0,-1],[-1,0],[1,0]];
function steps(m,k,r,p,yaw,h){
 // Taper the flights where two low treads share the same paving stone.
 const P=local(p,yaw),n=h>.55?4:2;
 for(let i=0;i<n;i++){
  const width=.82-.291*i/n,z=.497+.344*(i+.5)/n,y=-h*(i+1)/(n+1);
  m.box(P(0,y-.105,z),[width,.21,.351/n],r.pick(k.stone),STONE,yaw);
  m.box(P(0,y-.023,z+.172/n),[width+.006,.031,.019],i%2?brass:gold,METAL,yaw);
 }
 for(const s of both){
  strut(m,P(s*.422,-.036,.456),P(s*.258,-h,.918),.052,k.wall[0],STONE,5);
  strut(m,P(s*.422,.012,.46),P(s*.258,.033-h,.918),.014,gilt);
 }
}
function lip(m,k,r,p,yaw,h){
 const P=local(p,yaw);
 const row=(x,y,z,w,d,c,mat=STONE)=>m.box(P(x,y,z),[w,d,.047],c,mat,yaw);
 row(0,-.167,.491,1,.079,k.lacquer,GLAZE);
 row(0,-.137,.504,1,.016,gilt,METAL);
 for(const u of [.382,.461]){
  const v=u+.014;
  m.quad(P(-.459,.006,u),P(-.459,.006,v),P(.459,.006,v),P(.459,.006,u),gold,METAL);
 }
 for(let i=-2;i<=2;i++){
  const x=i*.173;
  m.quad(P(x-.058,.008,.43),P(x,.008,.4),P(x+.058,.008,.43),P(x,.008,.454),i%2?gold:k.lacquer,GLAZE);
 }
 if(h<.37)return;
 // Only the exposed side gets coursed facing. The core is one solid block.
 const count=Math.ceil((h-.196)/.428),rise=(h-.196)/count;
 for(let i=0;i<count;i++){
  const pieces=i%2?2:1;
  for(let j=0;j<pieces;j++)row((j+.5)/pieces-.5,-.196-(i+.5)*rise,.484+r(-.01,.005),
   1/pieces-.009,rise-.009,r.pick(k.wall));
 }
 if(h<.935)return;
 row(0,-.419,.519,.299,.354,k.lacquer,GLAZE);
 for(const s of both)m.tri(P(0,-.269,.55),P(s*.113,-.419,.55),P(0,-.582,.55),s<0?gilt:brass,METAL);
}
function insignia(m,k,t,r,id){
 const p=t.p;
 if(t.kind==='beacon'||t.kind==='rune')inlay(m,p,k.lacquer,k.leaf,t.glyph);
 if(t.kind==='shelter'){
  // Armour-height scenery is kept off the road. Two low brass bollards
  // and the interlocked plaque identify a sheltered spot from above.
  for(const s of both){
   const q=shift(p,.343*s,0,-.351);
   m.lathe(q,[[.003,.089],[.037,.103],[.106,.073],[.147,.104],[.187,.056]],
    i=>[brass,k.lacquer,gold,gilt][i],METAL,6);
  }
  m.quad(shift(p,-.35,.009,-.399),shift(p,-.35,.009,-.316),shift(p,.35,.009,-.316),shift(p,.35,.009,-.399),k.lacquer);
 }
 if(t.kind==='reeds'){
  for(const s of both)for(let i=0;i<16;i++){
   const a=r(0,TAU),q=shift(p,s*r(.228,.403),r(.012,.022),r(-.361,.387));
   const v=arc(q,a,r(.036,.084)),f=arc(q,a+1.1,.031);
   m.tri(v,f,q,r.pick(ochre),METAL);
   m.tri(v,q,arc(q,a-.52,.053),i%3?brass:gilt,METAL);
  }
 }
 if(id==='rampart'&&Math.abs(t.x)===1){
  const a=Math.sign(t.x),P=(u,v)=>shift(p,a*u,.007,v);
  m.quad(P(.269,-.478),P(.269,.478),P(.381,.478),P(.381,-.478),k.lacquer,GLAZE);
  for(let i=-2;i<=2;i++)m.tri(P(.314,.187*i),P(.278,.187*i+.057),P(.354,.187*i+.068),gilt,METAL);
 }else if(id==='seedvault'||(t.col+t.row)%2===0){
  for(const x of both)for(const z of both){
   const q=(a,b,y=.005)=>shift(p,x*a,y,z*b);
   m.tri(q(.25,.434),q(.437,.43),q(.434,.25),k.lacquer,GLAZE);
   m.tri(q(.314,.413,.008),q(.412,.414,.008),q(.411,.313,.008),gold,METAL);
  }
 }
}
export function paving(ctx){
 const {board:b,base:m,k,r}=ctx,decks=new Set(b.ferries.flat());
 for(const t of b.cells){
  if(decks.has(t.id))continue;
  if(t.kind==='water'){
   m.box(shift(t.p,0,-.203),[1,.24,1],k.wall[1]);
   continue;
  }
  const {x,y,z,p,id}=t;
  const span=b.id==='rampart'&&Math.abs(z)<3,depth=span?.248:y+.118;
  m.box([x,y-(depth+.088)*.5,z],[.993,depth-.088,.993],r.pick(k.wall));
  const start=m.tags.length;
  slab(m,r,p,.993,.993,.147,r.pick(k.stone),0,b.id==='rampart'?.054:.089);
  dressFace(m,start,p);
  for(const [dx,dz] of faces){
   const a=Math.atan2(dx,dz),q=b.cell(b.near(id,dx,dz)),h=q?y-q.y:depth;
   if(h<.209)continue;
   if(q&&t.links.includes(q.id))steps(m,k,r,p,a,h);
   else lip(m,k,r,p,a,Math.min(depth,h));
  }
  insignia(m,k,t,r,b.id);
 }
 // The moving rig is mounted just beyond the last playable row. A row
 // of open arches joins its feet to the two strongpoints in every stage.
 const [,y,z]=b.point(b.spawn.boss),n=b.id==='rampart'?3:b.id==='seedvault'?4:5;
 const step=b.id==='daybreak'?2.28:2.09;
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*step;
  arcade(m,r,[x,.191,z-2.619],step,y-.441,.753,0,k.wall,gold,k.lacquer);
  for(const s of both)if(s===1||!i){
   const foot=[x+s*step*.5,.08,z-2.99];
   m.box(foot,[.217,.462,.822],r.pick(k.wall));
   m.box(shift(foot,0,.163),[.303,.097,.919],brass,METAL);
  }
  m.box([x,y-.131,z-3.009],[step,.25,.904],r.pick(k.wall));
  m.box([x,y-.032,z-3.006],[step,.053,1.018],k.lacquer,GLAZE);
  for(const s of both)m.box([x,y-.014,z-3.006+s*.464],[step,.043,.053],gold,METAL);
  for(let j=0;j<5;j++){
   const q=[x+(j-2)*step/5,y-.015,z-3.006];
   m.box(q,[step/5-.011,.031,.804],r.pick(k.wall));
   m.box(shift(q,0,.016,.316),[.107,.009,.107],gold,METAL,PI/4);
  }
 }
}

// An open elliptic barrel with dressed, individually projected voussoirs.
// Use the same span upright for the arches cut into the far dam.
export function arcade(m,r,p,w,h,d,yaw,colour,trim,field,n=13,spandrel=true){
 stamp(m,p,yaw,1,t=>{
  const at=(u,k,z=0)=>[-.5*w*cos(u*PI)*k,h*sin(u*PI)*k,z];
  for(let j=0;j<n;j++){
   const a=(j+.014)/n,b=(j+.99)/n,head=j===(n-1)/2;
   const row=(k,v,z)=>[at(a,k,z),at(b,k,z),at(b,v,z),at(a,v,z)];
   const c=r.pick(colour),z=head?.088:.037;
   const inner=row(.81,1,z),back=row(.81,1,-d);
   t.quad(...inner,c);t.join(inner,back,tint(c,.69));t.quad(...back,tint(c,.82));
   t.quad(...row(.839,.943,z+.004),head?gold:field,head?METAL:GLAZE);
   t.quad(...row(.81,.833,z+.006),trim,METAL);
   if(head||j%3===0)jewel(t,at((a+b)*.5,.894,z+.011),Math.min(.071,w*.036),h*.063,gilt);
   const A=at(a,1),B=at(b,1),C=[B[0],h*1.014,0],D=[A[0],h*1.014,0];
   if(spandrel)t.quad(A,B,C,D,tint(c,.795));
  }
 });
}

export function medallion(m,p,size,field){
 stamp(m,p,0,size,t=>{
  wheel(t,zero,1,.126,field,GLAZE,24);
  for(const [lo,hi,c] of [[.921,1,gold],[.858,.892,gilt],[.671,.695,brass]])
   t.ring([0,0,.018],lo,hi,c,METAL,24,'xy');
  for(let j=0;j<12;j++){
   const a=j*TAU/12;
   jewel(t,[.775*cos(a),.775*sin(a),.021],.044,.061,j%2?gilt:gold);
  }
  ear(t,[0,-.626,.033],[0,.61,.033],1,4,gilt);
 });
}

// A gilded, ribbed onion cupola. Two bands of shadow at its foot let it
// read even against the bright sky. Short versions recede into the city.
export function dome(m,r,p,w,h,roof='b36d17',fine=true){
 const n=fine?16:9;
 const profile=[[0,.82],[.032,.91],[.118,.902],[.157,1.04],[.204,1],
  [.369,1.073],[.546,.969],[.727,.622],[.864,.278],[1,.057]];
 m.lathe(p,profile.map(([y,a])=>[h*y,w*a]),(j,i)=>j<3?[brass,'552329',gilt][j]:
   tint(roof,(i%2?.884:1.121)*(.783+.056*j)),METAL,n,0,.13,null,false);
 if(fine)for(let j=0;j<n;j++){
  const a=j*TAU/n;
  m.tube(profile.slice(3).map(([y,k])=>arc(p,a,w*k+.003,y*h)),.016*w,j%2?gold:gilt,METAL,4);
 }
 const q=(x,y)=>shift(p,x*w,h+y*w);
 strut(m,q(0,-.036),q(0,.48),.035*w,gilt);
 strut(m,q(-.131,.323),q(.131,.323),.036*w,gilt);
 if(fine){
  m.rod(q(0,-.019),q(0,.114),.126*w,.061*w,gold,METAL,7);
  strut(m,q(-.085,.149),q(.085,.211),.024*w,gilt);
 }
}

// A foil sun stamped into a finial. Tiny white-hot centre and raised rays.
export function rose(m,p,w,field){
 wheel(m,p,w,.091,field,GLAZE,24);
 m.ring(shift(p,0,0,.017),w*.801,w,gold,METAL,24,'xy');
 star(m,shift(p,0,0,.02),w*.786,gilt,12);
 jewel(m,shift(p,0,0,.042),w*.189,w*.223,'ec5820');
}

export function cascade(ctx,parent,segments){
 const {r,art,updates}=ctx;
 return pour({r,art,animate:fn=>updates.push((time,s,v,still)=>fn(time,v,still,s))},parent,segments);
}
