// Loafbridge sits where an ox road crossed the old river on a single span.
// Its arch and the baker's furnace are sprung from the same dressed stone.
import {PI,TAU,sin,cos,min,max,mix,clamp,shift,arc,lerp,tint,zero,STONE,WOOD,GLAZE,METAL,GLOW,ivory,gilt,gold,brass} from './forge.mjs';
import {slab,arch,local,star,ray,strut,stamp,oak,pillar} from './road-craft.mjs';
import {both,rime,ridge,snow,blue,amber,marine,dusk,chalk,aperture,band,hoop,disc,wheat} from './winter-trim.mjs';

export const tile=['ae2b1c','963424','9a271d','c84223','76211f','ac2617','de4924'];
export const stone=['e5be80','c9995d','dbc28e','b07951','d69b65','ccab74'];
export const iron='292536',dark='4a241d',river='103252',rust='b12319',ice='edf5fb';
export const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

export function lantern(m,p,k=1){
 const f=(t,w,h)=>arc(p,t,k*w,k*h);
 m.lathe(p,[[0,.087],[.041,.124],[.079,.099],[.284,.116],[.302,.152],[.322,.151],[.389,.069],[.411,.01]].map(([h,d])=>[h*k,d*k]),
  j=>[brass,gold,'b63d11',gold,brass,blue,gilt][j],METAL,6,0,.24);
 for(let i=0;i<6;i++){
  const t=i*PI/3,u=t+PI/3;
  const a=f(t,.113,.073),b=f(t,.128,.288);
  m.quad(a,b,f(u,.128,.288),f(u,.113,.073),i%2?'ffae32':'ffcc61',GLOW);
  strut(m,a,b,k*.011,brass,METAL,4);
 }
 m.rod(f(0,0,.393),f(0,0,.496),.029*k,.004*k,gilt,METAL,5);
}

export function icicles(m,r,p,w,h=.21){
 for(let i=0;i<w*6;i++){
  const q=shift(p,r(-w/2,w/2),r(-.02,.024),r(-.017,.017));
  const tip=shift(q,.012,-r(.18,1)*h,.012);
  m.rod(q,tip,r(.018,.049),0,r.pick(['9eb3d6','b0d1ea',ice,'abcadb']),GLAZE,4,false);
  m.tri(shift(q,-.021),q,tip,ice,STONE);
 }
}

// A clay pan has a hollow centre and a raised bright lip. Snow covers
// neighbouring pans in sheets, ending in an irregular scallop at the eave.
export function roof(m,r,p,w,d,h,show=true,colors=tile){
 const P=local(p),n=Math.ceil(w/(show?.186:.224)),l=Math.ceil(d/(show?.357:.536));
 for(const side of both){
  const at=(u,v,k=0)=>P((u-.5)*w,v*h+k,side*((1-v)*d/2+k*.37));
  m.quad(at(0,0),at(1,0),at(1,1),at(0,1),dark,WOOD);
  const drift=r(0,5),low=show?.579:.441;
  const ledge=Array.from({length:n+1},(_,i)=>clamp(low+.208*sin(.624*i+drift)+.119*cos(.97*i)+r(-.081,.081),.041,.797));
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,mid=(a+b)/2;
   for(let j=0;j<l;j++){
    const u=j/l,v=(j+1)/l,c=r.pick(colors);
    const y=.023+r(-.004,.003);
    if(u<max(ledge[i],ledge[i+1])+.05){
     m.quad(at(a,u,y),at(mid,u,.006),at(mid,v,.014),at(a,v,y+.006),c,GLAZE);
     m.quad(at(mid,u,.006),at(b,u,y),at(b,v,y+.006),at(mid,v,.014),tint(c,1.158),GLAZE);
     if(show)m.quad(at(a,u,y),at(b,u,y),at(b,u,.001),at(a,u,.001),tint(c,.73),GLAZE);
    }
   }
   const x=ledge[i],z=ledge[i+1],tone=r.pick([ice,ice,snow,'dbe1ee']);
   const u=at(a,x,.052),v=at(b,z,.052),dent=lerp(u,v,.5);
   const tip=shift(dent,0,-r(.009,.058),side*.051);
   m.quad(u,v,at(b,1,.052),at(a,1,.052),tone,STONE);
   m.tri(u,tip,v,tone,STONE);
   m.join([u,tip,v],[at(a,x,.017),shift(tip,0,-.027),at(b,z,.017)],r.pick(rime),STONE,false);
   if(show&&i%3===0)m.tri(at(a,x-.01,.047),at(b,z-.01,.047),shift(tip,0,-.041,.051*side),ice,STONE);
   if(show){
    strut(m,at(a,0,.033),at(a,ledge[i],.031),.014,r.pick(colors),GLAZE,4);
    if(i%3===0)strut(m,at(a,0,-.106),at(a,0,.007),.061,dark,WOOD,4);
   }
  }
  m.box(at(.5,0,-.058),[w+.069,.122,.133],dark,WOOD);
  m.box(at(.5,0,.013),[w+.078,.028,.143],gold,METAL);
  for(const a of [0,1]){
   strut(m,at(a,0),at(a,1),.064,dark,WOOD,4);
   strut(m,shift(at(a,0),a?.053:-.053),shift(at(a,1),a?.053:-.053),.019,gold,METAL,5);
  }
  if(show&&side===1){
   for(const a of [.132,.78])icicles(m,r,at(a,0,.039),w*.177,.264);
  }
 }
 strut(m,P(-w*.512,h+.038),P(w*.512,h+.038),show?.081:.058,ice,STONE,7);
 if(show)for(const s of both){
  const a=P(w*.512*s,h+.044);
  m.oval(a,[.024,.084,.085],gold,METAL,8,4);
  m.rod(a,shift(a,0,.25),.037,.005,gilt,METAL,6);
 }
}

export function chimney(m,r,p,h,w=.341){
 const P=local(p);
 m.box(P(0,.5*h),[w,h,w],r.pick(stone));
 const n=Math.floor(h/.158);
 for(let j=0;j<n;j++){
  const t=(j+.5)/n;
  if(j%2)m.box(P(0,t*h),[w+.029,h/n-.01,w+.029],r.pick(tile));
  else for(const s of both)m.box(P(w*.25*s,t*h),[w*.487,h/n-.012,w+.026],r.pick(stone));
 }
 for(const [a,d,c] of [[-.163,1.21,dark],[-.103,1.34,brass],[-.032,1.41,snow]]){
  m.box(P(0,h+a),[w*d,.074,w*d],c,a===-.103?METAL:STONE);
 }
 m.box(P(0,h+.006),[w*.712,.023,w*.712],iron,WOOD);
}

export function rosette(m,p,w,c=river){
 disc(m,p,w,c,GLAZE,32);
 hoop(m,shift(p,0,0,.008),w,.077*w,gold,32);
 hoop(m,shift(p,0,0,.012),w*.781,.029*w,gilt,32);
 for(let i=0;i<20;i++){
  const t=i*PI*.1;
  m.quad(ray(p,w*.787,t,.015),ray(p,w*.848,t+.065,.015),ray(p,w*.924,t,.015),ray(p,w*.848,t-.065,.015),i%2?gold:gilt,METAL);
 }
}

export function windowArch(m,r,p,w,h,opening=amber){
 const P=local(p),a=w*.5,cap=P(0,h-a);
 const lit=opening===amber;
 const base=lit?'df6123':opening,top=lit?'ffac39':opening;
 const mat=lit?GLOW:GLAZE;
 m.quad(P(-a,0),P(a,0),P(a,h-a+.004),P(-a,h-a+.004),base,mat);
 for(let i=0;i<16;i++){
  const t=PI*i/16;
  m.tri(cap,ray(cap,a,t),ray(cap,a,t+PI/16),top,mat);
 }
 arch(m,r,shift(cap,0,0,.064),a+.014,a+.146,0,PI,.111,stone,STONE,13);
 m.ring(shift(cap,0,0,.069),a-.012,a+.016,gold,METAL,24,'xy',0,PI);
 m.ring(shift(cap,0,0,.069),a+.126,a+.151,gilt,METAL,24,'xy',0,PI);
 for(const s of both){
  const x=s*(a+.081);
  m.box(P(x,.5*(h-a),.015),[.138,h-a,.133],r.pick(stone));
  for(const t of [.058,h-a-.08])m.box(P(x,t,.03),[.203,.083,.176],gold,METAL);
  strut(m,P(a*s,.04,.064),P(a*s,h-a,.064),.021,gold);
 }
 m.box(P(0,.017,.024),[w+.426,.091,.203],r.pick(chalk));
 if(!lit)return;
 m.quad(P(-a*.923,.092,.008),P(a*.923,.092,.008),P(a*.923,h-a,.008),P(-a*.923,h-a,.008),'ffbe53',GLOW);
 for(let i=-1;i<=1;i++)strut(m,P(i*a*.5,0,.046),P(i*a*.5,h-a,.046),.017,dark,WOOD);
 for(let j=0;j<2;j++){
  const z=(h-a)/2;
  for(let i=0;i<4;i++){
   const x=(i-2)*a*.5,y=j*z;
   const pts=[P(x,y+.5*z,.041),P(x+a*.25,y+.977*z,.041),P(x+a*.5,y+.5*z,.041),P(x+a*.25,y,.041)];
   m.tube([...pts,pts[0]],.01,brass,METAL,4);
   m.oval(P(x+a*.25,y+.5*z,.045),[.03,.053,.02],i%2?'a5291a':river,GLAZE,5,3);
  }
 }
 for(let i=1;i<8;i++)strut(m,shift(cap,0,0,.041),ray(cap,a,PI*i/8,.041),.016,brass);
 m.box(shift(cap,0,0,.047),[w,.047,.061],dark,WOOD);
 star(m,shift(cap,0,0,.082),.14,gold,8);
}

function drum(m,r,p,w,h,rich){
 const P=local(p);
 const n=rich?14:10;
 const wall=w*cos(PI/n);
 m.lathe(p,[[0,w*1.12],[h*.119,w*1.096],[h*.134,w],[h*.841,w],[h*.866,w*1.076],[h,w*1.076]],
  (j,i)=>j===2?stone[i%stone.length]:j%2?brass:ivory,STONE,n,PI/n);
 for(const t of [.092,.84,.964])band(m,P(0,h*t),w*1.124,.043,gold,n);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  if(cos(a)<-.47)continue;
  const front=arc(p,a,wall+.009,h*.193),f=w*sin(PI/n);
  stamp(m,front,a,1,q=>aperture(q,r,zero,f*1.116,h*.562,i%3===0?'ffda65':amber,stone));
  strut(m,arc(p,a+PI/n,w,h*.16),arc(p,a+PI/n,w,h*.838),.021,gold);
 }
 const nRibs=rich?16:10;
 const size=w*1.123,cap=P(0,h);
 const profile=[[0,1],[.032,1.021],[.079,1.014],[.226,.989],[.397,.924],[.536,.838],[.676,.721],[.828,.52],[.916,.323],[.96,.141]];
 const rings=m.lathe(cap,profile.map(([u,v])=>[u*size,v*size]),(j,i)=>j<2?gold:(i%4===0?'0e345e':r.pick(marine)),GLAZE,nRibs*2,0,.64);
 for(let i=0;i<nRibs*2;i+=2){
  m.tube(rings.map(a=>a[i]),size*(i%4===0?.023:.012),i%4===0?gilt:gold,METAL,5);
  const a=i*PI/nRibs;
  const q=(t,w,h)=>arc(cap,a+t,w*size,h*size);
  m.tri(q(0,1.027,.058),q(.092,1.013,.191),q(.151,1.03,.052),gilt,METAL);
  if(!rich)continue;
  for(const j of [4,6]){
   const [u,v]=profile[j],angle=a+PI/nRibs;
   stamp(m,arc(cap,angle,size*(v+.006),u*size+.012),angle,size*.045,b=>star(b,zero,1,gilt,6));
  }
 }
 const top=shift(cap,0,size*.953);
 band(m,top,size*.157,size*.071,gilt);
 m.oval(shift(top,0,.117*size),[.095*size,.109*size,.095*size],gold,METAL,9,5);
 const cross=local(shift(top,0,size*.372));
 for(const [a,b] of [[[0,-.241],[0,.297]],[[-.177,.107],[.177,.107]],[[-.104,.219],[.104,.219]],[[-.102,-.087],[.102,-.133]]]){
  const ends=[a,b].map(([x,y])=>cross(x*size,y*size));
  strut(m,...ends,size*.016,gilt);
  for(const u of ends)m.oval(u,[.026*size,.026*size,.026*size],gold,METAL,6,3);
 }
}

export function minster(m,r){
 const w=2.14,d=1.744;
 m.box([0,2.053,-3.597],[w,2.558,d],r.pick(stone));
 for(const s of both){
  const p=[s*1.414,1.463,-3.251];
  m.box(p,[1.127,1.986,1.637],r.pick(chalk));
  ridge(m,r,shift(p,0,.981),1.532,2.078,.592,tile);
  drum(m,r,shift(p,0,1.212,-.169),.437,.512,false);
  aperture(m,r,[1.45*s,1.571,-2.428],.377,.648,amber,stone);
 }
 roof(m,r,[0,3.291,-3.597],2.713,2.443,.517,false);
 drum(m,r,[0,3.527,-3.637],.814,.708,true);
 for(const i of [-1,0,1])aperture(m,r,[i*.701,1.842,-2.718],.426,1.146,amber,stone);
 for(let i=0;i<4;i++)pillar(m,r,[(i-1.5)*.695,1.738,-2.605],1.273,.071,stone);
 for(const t of [1.73,3.052,3.156])m.box([0,t,-2.711],[2.429,.088,.381],gold,METAL);
 stamp(m,[0,1.105,-2.243],0,1,q=>{
  m.box([0,1.557,-2.495],[1.365,1.18,.78],r.pick(chalk));
  roof(q,r,[0,1.276,-.227],1.776,1.261,.335,false);
  windowArch(q,r,[0,.029,.168],.753,1.12,river);
  star(q,[0,.65,.272],.279,gilt,12);
 });
 for(let i=0;i<4;i++)slab(m,r,[0,1.118-.117*i,-1.908+.197*i],1.324+i*.073,.238,.162,r.pick(chalk));
}

export function house(m,r,w,d,h,lit=true,flue=false){
 m.box([0,.5*h,0],[w,h,d],r.pick(chalk));
 for(const y of [.128,h-.16])m.box([0,y,0],[w+.03,.043,d+.03],r.pick(oak),WOOD);
 const n=Math.max(2,Math.floor(w/.535));
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*w/n;
  aperture(m,r,[x,h-.843,d*.5+.012],Math.min(.327,w/n*.577),.577,lit&&i%3!==1?amber:blue,stone);
 }
 for(const s of both){
  stamp(m,[s*(w*.5+.02),h-.91,0],s*PI/2,1,q=>aperture(q,r,zero,d*.275,.645,amber,stone));
  m.tri([w*s*.5,h,-d*.5],[w*s*.5,h,d*.5],[w*s*.5,h+.703,0],r.pick(chalk));
  strut(m,[w*s*.5,.02,d*.5],[w*s*.5,h,d*.5],.062,dark,WOOD,4);
 }
 roof(m,r,[0,h,0],w+.277,d+.254,.668,false);
 if(flue)chimney(m,r,[w*.21,h+.186,-.376],.827,.214);
}

export function quay(m,r,x,z,w,d,height,front=true){
 const P=local([x,height,z]);
 const n=Math.ceil(w/.628),k=Math.ceil(d/.552);
 slab(m,r,P(0,-.074),w-.102,d-.102,height+.383,r.pick(dusk),0,.072);
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){
  const a=w/n,b=d/k;
  const u=(i+.5-n/2)*a,v=(j+.5-k/2)*b;
  const rim=i===0||i===n-1||j===k-1,high=r(-.009,.003);
  const c=rim&&r()>.34?r.pick(rime):r.pick(chalk);
  slab(m,r,P(u,high,v),a-.009,b-.009,.186,c,0,.03);
  if(rim&&front){
   for(let q=1;q<=3;q++)slab(m,r,P(u,-.197-(q-1)*.243,v),a-.001,b-.001,.242,r.pick(q===1?stone:dusk),0,.018);
  }
  if(!front||j<k-3)continue;
  if(r()>.44){
   const u0=u+r(-.193,.192),v0=v+r(-.147,.147);
   m.oval(P(u0,.008,v0),[r(.109,.246),.022,r(.113,.226)],r.pick(rime),STONE,7,3);
  }
 }
 if(!front)return;
 m.box(P(0,-.195,d*.5),[w-.152,.057,.063],brass,METAL);
 m.box(P(0,-.182,d*.5+.021),[w-.152,.018,.052],gold,METAL);
 for(let i=0;i<n;i++){
  const u=(i+.5-n/2)*w/n;
  if(i%3===0)icicles(m,r,P(u,-.086,d*.5+.042),.473,.286);
 }
}

export function crossing(m,r,lights){
 const z=2.156,rad=1.376,outer=1.611,spring=.154,width=2.759;
 const center=[0,spring,z];
 const height=x=>.709+1.231*cos(PI*x/(2*width));
 const point=(x,d=.0,h=0)=>[x,height(x)+h,z+d];
 const front=.69;
 // Every voussoir runs the full depth. Above the ring, the haunches
 // carry the cartway out to the abutments on the two banks.
 arch(m,r,shift(center,0,0,front),rad,outer,0,PI,2*front,stone,STONE,31);
 for(const side of both){
  const inner=shift(center,0,0,(front+.019)*side);
  m.ring(inner,rad-.013,rad+.033,gold,METAL,44,'xy',0,PI);
  m.ring(inner,outer-.023,outer+.019,brass,METAL,44,'xy',0,PI);
  const x=(rad+width)*.5;
  m.box([side*x,-.08,z],[width-rad,.493,2*front-.052],r.pick(dusk));
 }
 for(let i=0;i<42;i++){
  const x=(i/21-1)*width,y=x+width/21;
  const foot=u=>spring+Math.sqrt(Math.max(0,outer*outer-u*u));
  const A=point(x,-front),B=point(y,-front),C=point(y,front),D=point(x,front);
  m.quad(A,B,C,D,r.pick(chalk));
  const edge=(u,h)=>[u,h,z+front-.042];
  const count=Math.ceil(Math.max(height(x)-foot(x),height(y)-foot(y))/.179);
  for(let j=0;j<count;j++){
   const h=(u,t)=>mix(foot(u)-.087,height(u)-.024,t/count);
   const p=[edge(x,h(x,j)),edge(y,h(y,j)),edge(y,h(y,j+1)),edge(x,h(x,j+1))];
   m.quad(...p,r.pick(j%2?stone:chalk));
   strut(m,p[0],p[1],.008,brass,METAL,3);
  }
  m.box(point((x+y)*.5,0,-.12),[y-x+.015,.181,front*2-.059],r.pick(dusk));
  for(const d of both){
   const side=d*front;
   m.quad(point(x,side,-.125),point(y,side,-.125),point(y,side),point(x,side),river,GLAZE);
   strut(m,point(x,side,-.117),point(y,side,-.117),.02,gold);
   strut(m,point(x,side),point(y,side),.024,gilt);
   if(i%2===0)star(m,point(x,side+.02,-.058),.044,gold,4);
  }
 }
 for(const s of both){
  const side=s*(front-.055);
  const rail=t=>point(width*(2*t-1),side,.339);
  const parapet=row(44,rail);
  m.tube(parapet,.059,ivory,STONE,6);
  m.tube(parapet.map(q=>shift(q,0,.045)),.049,snow,STONE,6);
  m.tube(parapet.map(q=>shift(q,0,-.029,.05)),.016,gold,METAL,5);
  for(let i=0;i<=22;i++){
   const t=i/22,a=rail(t),b=shift(a,0,-.364);
   const major=i===0||i===22||i===11;
   const w=major?.088:.039;
   m.rod(b,a,w,w*.886,r.pick(chalk),STONE,6);
   for(const h of [.052,.271])band(m,shift(b,0,h),w*1.263,.043,gold,6);
   if(major){
    m.box(a,[.231,.123,.23],r.pick(stone));
    m.box(shift(a,0,.072),[.245,.046,.242],snow);
    if(i===11&&s===1){
     m.oval(shift(a,0,.118),[.094,.082,.084],gold,METAL);
    }else{
     const q=shift(a,0,.076);
     lantern(m,q,i===11?.794:1);
     lights.push(shift(q,0,.186));
    }
   }
  }
 }
 rosette(m,[0,1.749,z+front+.056],.202);
 wheat(m,[0,1.644,z+front+.085],.216);
 for(const s of both){
  const base=[s*1.838,.376,z+front];
  for(let i=0;i<4;i++)slab(m,r,shift(base,0,i*.204),.36,.326,.211,r.pick(stone),0,.022);
  slab(m,r,shift(base,0,.725),.456,.393,.106,snow,0,.044);
  rosette(m,shift(base,0,.311,.177),.141);
  star(m,shift(base,0,.311,.199),.086,gilt,8);
 }
}
