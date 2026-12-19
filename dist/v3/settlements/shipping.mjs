// Ferry Steps. The inn was once the stern of a packet boat. Its gunwales
// and transom survive inside the wall of the common room. The fishmonger
// hangs an old sail from a yard and the watch keeps two capstans at work.
import {PI,TAU,sin,cos,shift,arc,lerp,tint,zero,
 METAL,WOOD,STONE,CLOTH,GLAZE,GLOW,BROCADE,gilt,gold,brass,ivory,ink} from '../../shrine/forge.mjs';
import {strut,local,star,arch,ray,oak,pillar,chain,lantern,cord,stamp} from '../../shrine/road-craft.mjs';
import {both,aperture,band} from '../../shrine/winter-trim.mjs';
import {cask} from '../../shrine/loafbridge-stalls.mjs';
import {piece,pot,parcel,scarlet,azure,plum,candle} from './waterside.mjs';
import {chalk,shade,navy,ox,bark,warm,row,enamel,onion,mosaic,doors,casement,device} from './goldsmith.mjs';

const verdigris='16696e',turquoise='288188',sailcloth='ffe3a2',copper='bd5e24';
function pennant(m,p,w,h,c=scarlet){
 const cloth=(u,v)=>shift(p,w*u,.061*sin(u*7.9)-u*.091-h*v,.081*sin(9.71*u));
 for(let j=0;j<12;j++){
  const a=j/12,b=a+1/12;
  for(const s of both){
   const cut=u=>.5+.5*s*Math.max(0,u*2.7-1.7);
   m.quad(cloth(a,cut(a)),cloth(a,.5+.5*s),cloth(b,.5+.5*s),cloth(b,cut(b)),c,BROCADE);
  }
 }
 for(const v of [.061,.937])m.tube(row(13,u=>cloth(u,v)),.012,gilt,METAL,4);
 star(m,shift(cloth(.223,.5),0,0,.026),h*.285,gilt,6);
}
function sheave(m,p,k,n=10){
 m.ring(p,.812*k,k,bark,WOOD,24,'xy');
 m.ring(shift(p,0,0,.028),.864*k,.938*k,gold,METAL,24,'xy');
 for(let i=0;i<n;i++){
  const a=TAU*i/n,A=ray(p,1.08*k,a);
  strut(m,p,A,.056*k,oak[2],WOOD,5);
  m.rod(ray(p,1.002*k,a),A,.083*k,.069*k,gilt,METAL,7);
 }
 m.rod(shift(p,0,0,-.139),shift(p,0,0,.101),.226*k,.199*k,brass,METAL,10);
 star(m,shift(p,0,0,.106),.19*k,gilt,7);
}

// The two diagonal runs meet at each knot even along the sagged lower
// edge. A curved Z profile pushes the middle of the net off the facade.
export function net(m,p,w,h,sag=.27,depth=.117,n=12){
 const P=local(p),mids=u=>4*u*(1-u),b=Math.max(2,Math.round(h*n/w));
 const at=(i,j)=>{
  const u=i/n,v=j/b;
  return P(w*(u-.5),-v*h-sag*mids(u)*(.58+.42*v),depth*mids(u)*sin(v*PI));
 };
 for(let i=0;i<n;i++)for(let j=0;j<b;j++){
  const k=(i+j)%2;
  strut(m,at(i,j+k),at(i+1,j+1-k),.0064,j%3?gold:brass,WOOD,3);
 }
 for(const j of [0,b])m.tube(row(n,(_,i)=>at(i,j)),.016,brass,WOOD,5);
 for(let i=0;i<=n;i+=2){
  m.oval(at(i,0),[.031,.037,.039],i%4?sailcloth:scarlet,CLOTH,5,3);
  m.oval(at(i,b),[.023,.043,.027],ink,METAL,4,3);
 }
}

export function alehouse(m,r){
 const n=19;
 const side=(u,h,k=0,z=.982)=>{
  const v=2*u-1;
  return [v*(1.847+.137*h),h+.341*v**6,z+.205*(1-v*v)+k];
 };
 m.box([0,.963,-.082],[3.692,1.926,2.106],bark,WOOD);
 for(let j=0;j<12;j++){
  const y=j*.16;
  const a=row(n,u=>side(u,y)),b=row(n,u=>side(u,y+.151));
  m.join(a,b,()=>r.pick(['802619','ab3a17','87311c','974424']),WOOD,false);
 }
 for(const [y,col,k] of [[.031,brass,.05],[.279,gold,.021],[1.637,gold,.039],[1.918,brass,.11],[1.999,gilt,.037]]){
  m.tube(row(21,u=>side(u,y,.015)),k,col,METAL,7);
 }
 for(const s of both){
  const u=s>0?1:0;
  m.tube(row(13,t=>side(u,1.92*t,.034)),.086,bark,WOOD,7);
  const stem=side(u,1.903,.016);
  m.tube(row(17,t=>shift(stem,.171*s*sin(t*3.86),.538*t,-.23*t)),[.103,...Array(16).fill(.081),.049],gold,METAL,7);
  m.ring(shift(stem,-s*.114,.553,-.218),.043,.087,gold,METAL,12,'xy');
  for(const v of [.144,.309])m.tube(row(9,t=>side(.5+s*v,t*1.846,.079)),.034,brass,METAL,6);
  // Side scuttles, lit from inside the room.
  const window=[s*1.239,.971,1.229];
  m.rod(shift(window,0,0,-.188),window,.412,.397,warm,GLOW,18);
  for(const [k,col] of [[.341,gilt],[.416,copper]])m.ring(shift(window,0,0,.021),k,k+.076,col,METAL,24,'xy');
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   m.oval(ray(window,.459,a,.036),[.029,.026,.023],gilt,METAL,5,3);
   strut(m,shift(window,0,0,.034),ray(window,.355,a,.034),.018,oak[0],WOOD,4);
  }
  m.box([s*1.212,.489,1.238],[.831,.11,.221],bark,WOOD);
  const a=[s*.759,1.926,1.227],b=shift(a,0,0,.401);
  strut(m,a,b,.023,brass);
  lantern(m,shift(b,0,-.573),.801,true,verdigris);
 }
 doors(m,r,[0,.029,1.278],1.037,1.593,verdigris);
 // Stern gallery, three bright windows and a curved green copper roof.
 m.box([-.263,2.391,-.102],[2.614,1.013,1.966],oak[2],WOOD);
 for(let j=-2;j<=2;j++){
  const x=-.263+j*.491;
  casement(m,r,[x,2.087,.936],.349,.561,true);
  star(m,[x,1.779,1.225],.081,gilt,6);
 }
 const top=(u,v)=>{
  const a=2*u-1,t=2*v-1;
  return [-.263+1.673*a,2.791+.372*(1-t*t)+.16*a**4,t*1.336];
 };
 for(let i=0;i<14;i++){
  const a=row(12,v=>top(i/14,v)),b=row(12,v=>top((i+1)/14,v));
  m.join(a,b,i%2?verdigris:turquoise,GLAZE,false);
  m.tube(a,.018,gold,METAL,4);
 }
 m.tube(row(21,u=>top(u,1)),.051,gold,METAL,7);
 const post=[-1.371,2.897,-.461];
 m.lathe(post,[[0,.221],[.863,.201],[.91,.261],[1.028,.24]],j=>j?gold:copper,METAL,8);
 m.rod(shift(post,0,1.171),shift(post,0,1.467),.359,.047,navy,GLAZE,8);
 for(const s of both)strut(m,shift(post,.157*s,.994),shift(post,.157*s,1.207),.026,bark,WOOD);
 // Working yardarm above the inn. The framing follows the mast back
 // through the old cabin, clear of the smoke on the left.
 m.rod([.492,1.856,-.214],[.492,4.849,-.214],.107,.046,oak[2],WOOD,9);
 for(const y of [3.286,4.126,4.274,4.668,4.841])band(m,[.492,y,-.214],.092,.064,gold,8);
 m.oval([.492,4.93,-.214],[.078,.109,.078],gilt,METAL,8,4);
 pennant(m,[.492,4.752,-.214],1.242,.355);
 strut(m,[-.799,4.202,-.148],[1.772,4.202,-.148],.043,oak[1],WOOD,6);
 for(const s of both){
  cord(m,[.492,4.329,-.211],[s*1.912,2.148,.826],.018,.087,gold);
  cord(m,[.492,4.812,-.224],[.492+s*1.271,4.188,-.161],.014,.102,sailcloth);
 }
 net(m,[.711,4.148,-.094],1.873,.391,.323,.196,14);
 sheave(m,[-.269,2.944,1.353],.464);
 const bar=[1.417,2.383,1.318],end=shift(bar,.04,.176,.627);
 m.tube([bar,shift(bar,.104,.238,.269),shift(end,.014,.203),end],.051,ink,METAL,7);
 chain(m,end,shift(end,0,-.304),.043,gold);
 stamp(m,shift(end,0,-.684),-.127,.84,q=>device(q,'inn'));
 cask(m,r,[-1.714,.01,1.718],.837);pot(m,r,[1.774,.011,1.511],.829);
}

function catchFish(m,p,k,col){
 const P=(x,y,z=0)=>shift(p,x*k,y*k,z*k);
 m.lathe(p,[[-.409,.049,.036],[-.201,.117,.077],[.042,.149,.096],[.246,.112,.071],[.373,.017,.023]],
  (j,i)=>i%4?tint(col,i<5?.927:1.04):gilt,GLAZE,8);
 for(const s of both){
  m.tri(P(0,-.328),P(.171*s,-.563),P(0,-.508),col,GLAZE);
  m.tri(P(.073*s,.036),P(.182*s,-.157),P(.094*s,-.131),copper,METAL);
  m.oval(P(.074*s,.211,.052),[.021*k,.024*k,.022*k],ink,GLAZE,5,3);
 }
}
export function fishermen(m,r){
 // Lateen rig and a broad saffron edge over an open fish counter.
 const edge=(u,v)=>{
  const yard=1.665+.797*u;
  const hoist=2.572+.912*u;
  return [(u-.5)*(2.667+.418*v),hoist*(1-v)+v*(yard-.523*u)-(.314+.104*v)*sin(u*PI)-.209*sin(v*PI),
    -.449+2.54*v+.135*sin(v*PI)*sin(u*PI)];
 };
 for(let i=0;i<13;i++){
  const a=row(9,v=>edge(i/13,v)),b=row(9,v=>edge((i+1)/13,v));
  const color=i===0||i===12||i===6?ox:i%2?sailcloth:'d18031';
  m.join(a,b,color,CLOTH,false);
  m.tube(a,.011,gilt,METAL,4);
  const A=a.at(-1),B=b.at(-1),C=shift(lerp(A,B,.5),0,-.157,.041);
  m.tri(A,B,C,color,CLOTH);m.tube([A,C,B],.011,gold,METAL,4);
  if(i%2)star(m,shift(C,0,.087,.009),.043,gilt,5);
 }
 for(const v of [0,.064,.884,1])m.tube(row(20,u=>edge(u,v)),.022,gold,METAL,5);
 for(const s of both){
  const u=(s+1)/2;
  for(const v of [0,1]){
   const A=edge(u,v),tip=shift(A,0,v?.237:s>0?.791:.309);
   m.rod([A[0],.003,A[2]],tip,v?.067:.093,.047,oak[2],WOOD,8);
   for(const k of [.043,.119])band(m,shift(A,0,k),.079,.047,gold,8);
   if(v)lantern(m,shift(A,-s*.214,-.541,.03),.658,true,scarlet);
   else if(s>0)pennant(m,shift(tip,0,-.037),-.903,.241,azure);
  }
  cord(m,shift(edge(u,0),0,.211),edge(u,1),.019,.203,sailcloth);
 }
 m.box([0,.449,-.637],[2.796,.899,.106],bark,WOOD);
 for(let i=-5;i<=5;i++){
  m.box([i*.235,.783,-.549],[.218,1.576,.068],r.pick([navy,verdigris,azure]),WOOD);
 }
 net(m,[0,1.958,-.41],2.667,.601,.391,.377,17);
 for(let i=-4;i<=4;i++){
  const p=[i*.252,1.143-.098*cos(i),-.099];
  strut(m,shift(p,0,.146),[p[0],1.891,p[2]],.006,brass);
  catchFish(m,p,r(.529,.772),r.pick(['9cc4bc','b5a678','76a9bf']));
 }
 m.box([0,.268,1.877],[2.211,.536,.539],oak[0],WOOD);
 for(let i=-6;i<=6;i++){
  m.box([i*.171,.246,2.157],[.159,.432,.062],i%2?navy:azure,WOOD);
  if(i%2===0)star(m,[i*.171,.242,2.196],.084,gilt,8);
 }
 for(const y of [.056,.487,.571])m.box([0,y,1.908],[2.324,.049,.611],y===.487?bark:gold,y===.487?WOOD:METAL);
 for(let i=-3;i<=3;i++){
  const p=[i*.31,.619,1.893];
  m.lathe(p,[[0,.124],[.124,.142],[.163,.118]],(j,k)=>j?gold:k%2?'b86821':'a84d24',WOOD,9);
  for(let j=0;j<4;j++)m.oval(arc(p,2.31*j,.079,.173),[.051,.039,.037],j%3?'e89c29':'ead7a4',GLAZE,5,3);
 }
 cask(m,r,[-1.105,0,1.02],.763);
 cask(m,r,[.919,0,.711],.803);
 parcel(m,[1.117,0,1.298],.246,ivory);
}

function tentRoof(m,p,w,h){
 const shape=(u,t)=>{
  const a=u*TAU,r=w*(1-.941*t)**1.493;
  const d=r/Math.pow(sin(a)**6+cos(a)**6,1/6);
  return shift(p,d*sin(a),h*t+.135*r*cos(4*a+PI),d*cos(a));
 };
 for(let i=0;i<24;i++){
  const a=row(7,t=>shape(i/24,t)),b=row(7,t=>shape((i+1)/24,t));
  m.join(a,b,i%3?verdigris:turquoise,GLAZE,false);
  if(i%3===0)m.tube(a,.018,gold,METAL,5);
 }
 m.tube(row(24,t=>shape(t,0)),.037,gold,METAL,6);
 m.oval(shift(p,0,h),[.091,.119,.091],gold,METAL,8,4);
}

export function watch(m,r){
 // The two watch posts support the capstan beam. Headroom beneath the
 // anchor gives a view through to the lamps on the outer breakwater.
 for(const s of both){
  const x=s*1.479;
  m.box([x,1.187,-.129],[.572,2.374,1.087],ox,WOOD);
  for(let i=0;i<12;i++){
   const h=.077+.193*i;
   m.rod([x-.31,h,.406],[x+.31,h,.406],.105,.105,i%2?ox:'8c3520',WOOD,7);
  }
  m.box([x,.234,-.025],[.769,.468,1.156],ivory);
  for(const d of both){
   const a=[x+.261*d,.424,.487];
   m.rod(a,shift(a,0,1.963),.068,.068,bark,WOOD,8);
   for(const y of [.029,.221,.656,1.837,1.964])band(m,shift(a,0,y),.084,.062,gold,8);
  }
  for(const y of [.096,.392,.491,1.833,2.183,2.342])m.box([x,y,.039],[.682,.051,1.172],gold,METAL);
  const bracket=[x,1.78,.822];
  strut(m,[x,1.742,.329],bracket,.034,brass);
  lantern(m,shift(bracket,0,-.611),1.227,true,scarlet);
  const drum=[x,2.358,-.094],height=s<0?.949:.656;
  m.lathe(drum,[[0,.478],[.104,.49],[.119,.411],[height,.403],[height+.064,.478]],
   (j,i)=>j===2?i%2?'774229':ox:gold,WOOD,8,PI/8);
  for(let i=-1;i<=1;i++){
   const a=i*.715;
   stamp(m,arc(drum,a,.392,.231),a,1,q=>aperture(q,r,[0,0,0],.118,height-.304));
  }
  const peak=shift(drum,0,height+.117);
  tentRoof(m,peak,.556,.896);
  const tip=shift(peak,0,.967);
  m.rod(tip,shift(tip,0,.744),.036,.017,gilt,METAL,6);
  pennant(m,shift(tip,0,.686),s<0?.84:.74,.236,s<0?scarlet:verdigris);
  m.oval(shift(tip,0,.759),[.052,.07,.052],gold,METAL,6,3);
  const knee=[x*.794,1.787,.416],brace=[x*.286,2.93,.416];
  strut(m,knee,brace,.091,oak[2],WOOD,5);
  strut(m,shift(knee,-.11*s,.316),shift(brace,.26*s),.029,gold,METAL);
  strut(m,[x,1.729,.201],[x*.389,2.868,.203],.094,bark,WOOD);
  for(let i=0;i<4;i++)enamel(m,shift(lerp(knee,brace,i*.219+.083),0,0,.099),.046,azure);
  const rope=shift(peak,0,.764,.087);
  cord(m,rope,[0,3.966,-.293],.017,.299,brass);
 }
 for(const z of [-.283,.424]){
  m.box([0,2.983,z],[3.331,.211,.183],oak[2],WOOD);
  m.box([0,2.879,z+.108],[3.439,.042,.063],gold,METAL);
 }
 m.rod([-1.45,3.153,.11],[1.45,3.153,.11],.153,.153,oak[1],WOOD,10);
 for(let i=-7;i<=7;i++){
  const d=i%4===0?.178:.166;
  m.rod([i*.161,3.153,.11],[i*.161+.087,3.153,.11],d,d,i%4?brass:gold,METAL,8);
 }
 for(const s of both){
  chain(m,[.286*s,3.019,.107],[.286*s,2.435,.107],.05,gold);
  sheave(m,[s*1.478,2.296,.687],.364);
 }
 // Salt-stained starboard and port signal boards.
 const peak=[0,3.396,.053];
 for(const s of both){
  const points=row(12,u=>shift(peak,s*u*1.382,.544*u**2,-.024));
  m.tube(points,.073,gold,METAL,6);
  m.tube(points.map(a=>shift(a,0,-.221)),.031,gilt,METAL,5);
  m.join(points,points.map(a=>shift(a,0,-.247)),navy,GLAZE,false);
  for(let i=1;i<6;i++)star(m,shift(points[i*2],0,-.126,.034),.079,gilt,4);
 }
 m.rod([0,3.446,-.096],[0,3.446,.223],.428,.421,ox,GLAZE,24);
 m.ring([0,3.446,.227],.319,.399,gold,METAL,24,'xy');
 mosaic(m,[0,3.446,.239],.283);
}

// A scallop roof above a jeweller from the outer islands. In section the
// front rises by a handspan between each pair of ribs. Pearl chains and
// dangling coral drops follow its rim down to the corner posts.
export function pearlCanopy(m){
 const at=(u,v)=>{
  const a=(u-.5)*2.373,r=1.744*v;
  const flute=.5-.5*cos(u*TAU*13);
  return [r*sin(a),2.581+v*(.193-.712*(2*u-1)**2)+flute*v*.126+.197*sin(PI*v),
   -.485+r*cos(a)+.104*flute*v];
 };
 for(let i=0;i<13;i++){
  const middle=i%2?'0b8791':'205a89';
  for(let j=0;j<4;j++){
   const u=(i+j*.25)/13;
   m.join(row(9,v=>at(u,v)),row(9,v=>at(u+.25/13,v)),j===1||j===2?middle:tint(middle,.769),GLAZE,false);
  }
  m.tube(row(10,v=>at(i/13,v)),.023,gold,METAL,5);
  const edge=row(8,t=>at((i+t)/13,1));
  m.join(edge,edge.map(x=>shift(x,0,-.198)),navy,BROCADE,false);
  m.tube(edge.map(x=>shift(x,0,-.198,.001)),.021,gilt,METAL,5);
  const pendant=shift(edge[0],0,-.244);
  m.oval(pendant,[.046,.078,.043],i%2?scarlet:sailcloth,i%2?GLAZE:METAL,7,4);
  star(m,shift(edge[4],0,-.108,.027),.064,gilt,6);
 }
 m.tube(row(10,v=>at(1,v)),.026,gold,METAL,5);
 for(const v of [.41,1])m.tube(row(52,u=>shift(at(u,v),0,.017)),.029,gilt,METAL,5);
 for(const s of both){
  const A=at(s>0?1:0,1),B=[s*1.292,1.944,1.012];
  m.tri(A,B,[0,2.544,-.613],plum,BROCADE);
  strut(m,A,B,.043,gold);
  const path=row(21,t=>[s*t*1.297,2.511-.592*t-.246*sin(PI*t),.961-.287*sin(t*PI)]);
  m.tube(path,.016,gold,METAL,4);
  for(let i=0;i<path.length;i++){
   const d=i%4?.037:.068;
   m.oval(path[i],[d,d,d],i%4?'ffe9b8':'eb4729',GLAZE,6,4);
  }
 }
 m.rod([0,1.962,-.986],[0,2.618,-.496],.071,.175,brass,METAL,7);
 m.oval([0,2.953,-.486],[.233,.274,.233],'ffe9af',GLAZE,13,7);
 m.rod([0,3.194,-.486],[0,3.76,-.486],.028,.018,gold,METAL,7);
 pennant(m,[0,3.706,-.486],.848,.273,ox);
 star(m,[0,2.99,-.262],.126,gilt,8);
}

export function belfry(m,r){
 m.box([0,.823,-.129],[2.354,1.646,2.21],ivory);
 for(const s of both){
  const x=1.017*s;
  m.box([x,.678,-.081],[.676,1.356,2.143],r.pick(chalk));
  pillar(m,r,[1.174*s,.021,1.239],1.661,.092,chalk);
  casement(m,r,[.919*s,.494,1.071],.231,.811);
  const p=[x,.016,1.543];
  m.lathe(p,[[0,.132],[.149,.099],[.461,.047],[.511,.162],[.579,.168]],gold,METAL,10);
  for(let j=0;j<5;j++)candle(m,arc(p,j*TAU/5,.113,.581),r(.123,.237));
 }
 doors(m,r,[0,.058,1.049],1.069,1.562,ox);
 const portico=[0,1.111,1.319];
 arch(m,r,portico,.653,.868,0,PI,.571,['1b5778','234978',navy],GLAZE,19);
 for(const k of [.659,.841])m.ring(shift(portico,0,0,.012),k,k+.029,gilt,METAL,24,'xy',0,PI);
 for(let i=0;i<17;i++)star(m,ray(portico,.762,i*PI/16,.028),.071,gilt,5);
 for(const s of both)pillar(m,r,[s*.762,.011,1.199],1.128,.099,shade);
 // Two more roofs running into the octagonal chamber.
 for(const s of both){
  const at=t=>[s*(.771+t*.656),1.971-.411*t,1.122];
  for(let i=0;i<5;i++){
   const a=at(i/5),b=at((i+1)/5);
   m.quad(a,b,shift(b,0,0,-2.14),shift(a,0,0,-2.14),i%2?turquoise:verdigris,GLAZE);
   strut(m,a,shift(a,0,0,-2.141),.019,gold);
  }
  m.tube(row(5,at),.037,gold,METAL,5);
 }
 const p=[0,1.677,-.029];
 m.lathe(p,[[0,.863],[.422,.818],[.484,.956],[.568,.944]],j=>j===2?gold:j===1?verdigris:ivory,STONE,8,PI/8);
 mosaic(m,[0,1.984,1.359],.261);
 for(const s of both)for(const d of both){
  const col=[.672*s,2.222,.358*d];
  m.rod(col,shift(col,0,1.172),.115,.101,ivory,STONE,8);
  for(const h of [.052,.214,.938,1.104])band(m,shift(col,0,h),.141,.053,gold,8);
 }
 m.box([0,3.326,-.019],[1.577,.258,.935],bark,WOOD);
 arch(m,r,[0,2.785,.55],.556,.726,0,PI,.982,chalk,STONE,19);
 m.ring([0,2.785,.561],.57,.601,gold,METAL,24,'xy',0,PI);
 for(const s of both)strut(m,[.633*s,2.551,-.363],[.199*s,3.239,-.363],.061,bark,WOOD,7);
 const roof=shift(p,0,1.847);
 m.lathe(roof,[[-.079,.833],[0,1.041],[.089,1.067]],gold,METAL,12);
 const dome=shift(roof,0,.091);
 const rings=m.lathe(dome,[[0,1.084],[.146,.963],[.544,.682],[1.253,.354],[1.479,.253]],
  (j,i)=>i%2?navy:azure,GLAZE,16);
 for(let j=0;j<16;j++)m.tube(rings.map(ring=>ring[j]),.019,gilt,METAL,5);
 for(let j=-2;j<=2;j++){
  const a=TAU*(j+.5)/16;
  stamp(m,arc(dome,a,.818,.348),a,1,q=>star(q,zero,.103,gilt,7));
 }
 onion(m,shift(dome,0,1.441),.299,false,false);
}

// The lip and clapper rotate about separate suspension points. The
// clapper lags the heavy bowl by just under a quarter of a cycle.
export function peal(art,p,yaw,ticks){
 const P=local(p,yaw),pivot=P(0,3.196,.134);
 const bell=piece(art.actors,art.paint,'The tide bell',m=>{
  const profile=[[-.762,.387],[-.697,.384],[-.658,.332],[-.591,.324],[-.554,.261],
   [-.27,.204],[-.18,.198],[-.116,.143],[-.103,.054],[.023,.051]];
  m.lathe(zero,profile,j=>[0,2,5,7].includes(j)?gilt:copper,METAL,18,0,.239,null,false);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   stamp(m,arc(zero,a,.244,-.436),a,1,q=>star(q,zero,.063,gilt,6));
  }
 },pivot);
 const clapper=piece(art.actors,art.paint,'Tide bell clapper',m=>{
  strut(m,[0,-.144,0],[0,-.852,0],.023,brass);
  m.oval([0,-.821,0],[.081,.089,.082],gilt,METAL,8,4);
 },pivot);
 ticks.push(t=>{
  const tide=.056+.239*(.5+.5*cos(.473*t))**2;
  bell.rotation.set(0,yaw,tide*sin(2.919*t),'YXZ');
  clapper.rotation.set(0,yaw,(tide+.089)*sin(2.919*t-.921),'YXZ');
 });
}

// A drying frame runs across the fishing boat. Nets fall into the open
// well between the forward thwarts, above pots and a catch of bream.
export function nets(m,r){
 for(const [x,h] of [[-.157,1.211],[1.23,1.343]]){
  m.rod([x,.196,-.139],[x,h,-.14],.032,.024,oak[2],WOOD,6);
  band(m,[x,h-.074,-.14],.039,.035,gold,6);
 }
 strut(m,[-.246,1.162,-.134],[1.39,1.162,-.134],.02,oak[2],WOOD,6);
 net(m,[.544,1.16,-.091],1.427,.358,.216,.139,15);
 for(let i=0;i<5;i++){
  const p=[.092+.197*i,.828-.091*sin(PI*i/4),.083];
  strut(m,p,[p[0],1.149,-.109],.008,ivory,CLOTH,3);
  catchFish(m,p,r(.309,.411),i%2?'b8bc94':'76a39a');
 }
 for(const x of [-.062,.422,.863]){
  const p=[x,.226,.183];
  m.lathe(p,[[0,.127],[.204,.215],[.267,.209],[.271,.157]],(j,i)=>j===1?gold:i%2?oak[1]:oak[3],WOOD,10);
  for(let i=0;i<4;i++)m.oval(arc(p,i*1.632,.089,.29),[.067,.049,.044],i%3?'dfa354':ivory,GLAZE,6,3);
 }
 lantern(m,[1.212,1.309,-.139],.568,true,ox);
 lantern(m,[-1.222,.359,.067],.641,true,verdigris);
}

export function pilgrims(m){
 for(const x of [-.213,1.22])for(const s of both){
  const p=[x,.332,s*.24];
  m.rod(p,shift(p,0,.817),.033,.026,brass,METAL,6);
  band(m,shift(p,0,.709),.046,.028,gold,6);
 }
 const top=(u,v)=>[u*1.765-.373,1.118+.318*sin(PI*v)+.095*(u*2-1)**4,v-.5];
 for(let i=0;i<9;i++){
  const a=row(9,v=>top(i/9,v)),b=row(9,v=>top((i+1)/9,v));
  m.join(a,b,i%2?azure:navy,BROCADE,false);
  m.tube(a,.014,gold,METAL,5);
  const mid=shift(lerp(a.at(-1),b.at(-1),.5),0,-.116);
  m.tri(a.at(-1),mid,b.at(-1),azure,CLOTH);
  m.tube([a.at(-1),mid,b.at(-1)],.014,gilt,METAL,4);
  m.oval(shift(mid,0,-.024),[.017,.041,.018],gold,METAL,5,3);
 }
 m.tube(row(9,v=>top(1,v)),.018,gold,METAL,5);
 m.tube(row(10,u=>top(u,.5)),.024,gilt,METAL,5);
 const tip=top(.485,.5);
 strut(m,tip,shift(tip,0,.43),.021,gold,METAL,5);
 pennant(m,shift(tip,0,.419),.613,.176,scarlet);
 for(const x of [-1.318,1.348])lantern(m,[x,.409,0],.749,true,plum);
}
