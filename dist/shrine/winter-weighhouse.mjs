// The royal measure. All pieces are cut into the existing scenery batches.
// The yoke and two bowls keep their separate, articulated pivots.
import {PI,TAU,arc,shift,lerp,tint,zero,METAL,STONE,GLAZE,WOOD,CLOTH,gilt,gold,brass,ivory,ink} from './forge.mjs';
import {ray,strut,star,crown,oak} from './road-craft.mjs';
import {marine,blue,oxblood,snow,wheat} from './winter-trim.mjs';

const sides=[-1,1],bronze='734222',vermilion='c33418',lapis='134d72';

// Six harvests on one side, the fallow claim on the other. A fluted
// midnight-blue conch leaves the side aisles open behind the chains.
export function apse(m){
 const p=[0,1.055,-.452];
 for(let i=0;i<12;i++){
  const a=.34+(PI-.68)*i/12,b=.34+(PI-.68)*(i+1)/12;
  const A=ray(p,1.448,a),B=ray(p,1.448,b),C=ray(p,1.46,(a+b)/2,-.084);
  const bottom=q=>[q[0],.066,q[2]];
  m.quad(bottom(A),bottom(C),C,A,'0e243d',GLAZE);
  m.quad(bottom(C),bottom(B),B,C,i%2?'143453':'103052',GLAZE);
  if(i%2===0)strut(m,A,bottom(A),.012,brass,METAL,3);
 }
 // Stepped jambs and a pair of red grain banners inside the arch.
 for(const s of sides){
  const x=s*1.219;
  m.box([x,1.014,-.326],[.209,1.858,.123],oxblood,CLOTH);
  m.tri([x-.105,.09,-.262],[x+.105,.09,-.262],[x,.015,-.251],vermilion,CLOTH);
  wheat(m,[x,.915,-.258],.446);
  for(const y of [.167,.227,1.776])m.box([x,y,-.259],[.221,.032,.04],gold,METAL);
 }
}

// The broken snowline curls over the clay roof. The underside of each
// rounded tile remains dark, even with the camera on the opposite bank.
export function roofLip(m,F,i,a,b,u,v,frost){
 const A=F(a,u),B=F(b,v);
 const high=q=>shift(q,0,.067,-.024),edge=q=>shift(q,0,.041,.038);
 m.quad(shift(F(a,-.935),0,.067),shift(F(b,-.935),0,.067),high(B),high(A),i%3?'e3ecf3':'d9e5f0');
 m.quad(high(A),high(B),edge(B),edge(A),frost);
 m.quad(A,B,edge(B),edge(A),'8daeca',GLAZE);
 const P=x=>F(a+(b-a)*x,.936);
 const L=P(0),R=P(1),C=P(.5),M=shift(C,0,.061);
 const back=q=>shift(q,0,0,-.183);
 m.quad(L,M,back(M),back(L),i%2?'b44524':'8b321f',GLAZE);
 m.quad(M,R,back(R),back(M),'d36129',GLAZE);
 m.tri(L,R,M,bronze,GLAZE);
 const low=shift(M,0,-.136,-.011);
 m.quad(L,shift(L,0,-.077),low,C,i%2?'965220':'ac641d',METAL);
 m.quad(C,low,shift(R,0,-.077),R,gold,METAL);
 if(i===5||i===10||i===11){
  const tip=shift(low,0,i===10?-.16:-.087);
  m.tri(low,shift(low,-.023,.056,.014),tip,'8cc2d9',GLAZE);
  m.tri(shift(low,-.023,.056,.014),shift(low,.035,.067,.024),tip,'e5f4ef',GLAZE);
 }
}

// A small keel arch over the central roof, with a recessed mosaic and a
// solid gilded outer edge. Each line is a profile in the gable plane.
export function pediment(m){
 for(const s of sides){
  const line=[[0,3.619],[.126,3.46],[.312,3.349],[.433,3.153],[.513,3.052],[.748,2.912]];
  const edge=line.map(([x,y])=>[s*x,y,.946]);
  const inner=edge.map(q=>shift(q,0,-.068,.016));
  const foot=edge.map(([x])=>[x,2.707-.141*Math.abs(x),.864]);
  const rear=edge.map(q=>shift(q,0,-.037,-.481));
  m.join(edge,rear,i=>i%2?snow:'bacfe0',STONE,false);
  m.join(rear,foot.map(q=>shift(q,0,0,-.399)),blue,GLAZE,false);
  m.join(edge,inner,i=>i===3?gold:gilt,METAL,false);
  m.join(inner,foot,i=>i%2?lapis:blue,GLAZE,false);
  strut(m,foot[0],foot.at(-1),.036,gold,METAL,5);
  for(const i of [1,2])star(m,[s*(.283+.096*i),2.941-.072*i,.942],.064,gilt,4);
 }
 const centre=[0,3.038,.989];
 m.rod(shift(centre,0,0,-.115),centre,.307,.261,gold,METAL,16,false);
 m.ring(centre,.218,.266,gilt,METAL,16,'xy');
 m.ring(centre,.001,.219,oxblood,GLAZE,16,'xy');
 crown(m,shift(centre,0,-.104,.015),.355);
 star(m,[0,3.391,.986],.079,ivory,4);
}

// Cast arms, dark enamel channels, three beaten brass highlights and
// an open suspension eye. The pointer moves against the fixed gauge.
export function balance(m){
 for(const s of sides){
  const path=[[0,.015,.105],[.198,.112,.109],[.421,.082,.068],[.754,.013,.053],[.915,.089,.063],[1.023,.042,.044]];
  const rail=(v,z)=>path.map(([x,y,r])=>[s*x,y+r*v,z]);
  const a=rail(1,.046),b=rail(-1,.046),c=rail(.61,.072),d=rail(-.61,.072);
  m.join(a,c,gilt,METAL,false);m.join(c,d,bronze,METAL,false);m.join(d,b,gold,METAL,false);
  for(const t of [1,-1])m.join(rail(t,-.048),rail(t,.046),t>0?gold:bronze,METAL,false);
  m.join(rail(-1,-.048),rail(1,-.048),gold,METAL,false);
  for(let i=1;i<5;i++)star(m,shift(lerp(c[i],d[i],.5),0,0,.006),i===1?.067:.033,gilt,4);
  const eye=[s*1.023,0,0];
  const loop=(r,z)=>Array.from({length:10},(_,i)=>ray(eye,r,i*TAU/10,z));
  for(const z of [-.026,.026])m.join(loop(.047,z),loop(.089,z),gilt,METAL);
  for(const r of [.047,.089])m.join(loop(r,-.026),loop(r,.026),r<.05?bronze:gold,METAL);
  m.tri([0,.518,.055],[s*.073,.063,.066],[0,.083,.097],s<0?gilt:gold,METAL);
 }
 const q=[0,0,.101];
 m.rod(shift(q,0,0,-.146),q,.166,.183,gold,METAL,12,false);
 m.ring(q,.144,.184,gilt,METAL,12,'xy');
 m.ring(q,.001,.145,oxblood,GLAZE,12,'xy');
 star(m,shift(q,0,0,.012),.123,gilt,8);
}

export function claim(m,r,s,tones){
 // A folded lip, a shaded interior and a small boss below each bowl.
 m.lathe(zero,[[-1.053,.041],[-1.002,.137],[-.97,.258],[-.873,.405],[-.827,.423],
  [-.807,.451],[-.767,.451],[-.76,.387],[-.852,.329],[-.943,.111]],
  (j,i)=>j>6?bronze:j===3?blue:j===6||j===1?gilt:i%3?gold:'b77227',METAL,16,0,0,null,false);
 m.rod([0,-1.048,0],[0,-1.122,0],.074,0,gold,METAL,6,false);
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.21,foot=arc(zero,a,.416,-.783);
  const head=arc(zero,a,.063,-.132);
  strut(m,zero,head,.027,brass,METAL,4);
  strut(m,head,foot,.018,gilt,METAL,4);
  m.rod(shift(foot,0,-.033),shift(foot,0,.044),.049,.019,gold,METAL,5,false);
 }
 const h=s>0?.206:.093;
 const rim=Array.from({length:12},(_,i)=>arc(zero,i*TAU/12,.386,-.778));
 const summit=[0,h-.775,0];
 for(let i=0;i<12;i++)m.tri(rim[i],rim[(i+1)%12],summit,i%3?'c27921':'dc9825',GLAZE);
 for(let j=0;j<(s>0?16:6);j++){
  const a=j*2.39,d=r(.02,.277),q=arc(zero,a,d,-.773+h*(1-d/.386)+r(.001,.013)),c=r.pick(tones);
  const kernel=[arc(q,a,.067,-.016),arc(q,a+PI/2,.034),arc(q,a,-.069,.018),arc(q,a-PI/2,.032)];
  for(let i=0;i<4;i++)m.tri(kernel[i],kernel[(i+1)%4],shift(q,0,.042),i===1?gilt:c,GLAZE);
 }
}

// The granaries have a swelling, ribbed onion roof over a dark neck.
// The bronze ribs turn inward at the throat, then open into a finial.
export function granaryDome(m,r){
 const p=[0,1.535,0],tiles=Array.from({length:5},()=>Array.from({length:16},()=>r.pick(marine)));
 const profile=[[0,.882],[.081,.916],[.151,.752],[.268,.863],[.464,.928],[.652,.852],[.831,.621],[.968,.349],[1.135,.112]];
 const rings=m.lathe(p,profile,(j,i)=>j<2?bronze:j===2?gold:tiles[j-3][i],GLAZE,16,0,.29,null,false);
 for(let i=0;i<16;i+=2){
  const line=rings.slice(2).map(row=>row[i]);
  m.tube(line,[.04,.04,.032,.028,.028,.024,.032],gold,METAL,4);
  const foot=rings[3][i+1],tip=lerp(rings[5][i+1],rings[6][i+1],.338);
  const mid=arc(p,(i+1)*PI/8,.948,.458);
  for(const side of sides){
   const edge=lerp(mid,rings[4][(i+1+side)&15],.395);
   m.tri(foot,edge,mid,gold,METAL);
   m.tri(mid,edge,tip,side<0?gilt:gold,METAL);
  }
  const a=i*PI/8;
  m.tri(arc(p,a,.898,.103),arc(p,a+.313,.916,.098),arc(p,a+.11,.741,.202),snow,STONE);
 }
 m.lathe(p,[[1.09,.149],[1.167,.184],[1.214,.093],[1.25,.079]],i=>i===1?gilt:gold,METAL,8);
 m.rod(shift(p,0,1.247),shift(p,0,1.494),.048,.024,gold,METAL,6,false);
 star(m,shift(p,0,1.376,.036),.156,gilt,4);
}

// Heavy stone cheeks around recessed, iron-strapped oak gates. Side
// bracing and the loading loft give each store a profile on an orbit.
export function granaryGates(m,r,chalk,dusk){
 const pale=r.pick(chalk),base=r.pick(dusk);
 m.box([0,.61,-.102],[1.913,1.221,.983],pale);
 m.box([0,.111,-.092],[2.01,.21,1.032],base);
 m.box([0,.513,.418],[.821,1.044,.072],ink,WOOD);
 for(let i=0;i<6;i++){
  const x=i*.109-.272;
  m.box([x,.512,.493],[.104,.968-.076*(x/.274)**2,.081],r.pick(oak),WOOD);
 }
 const cap=[0,.768,.583];
 for(let i=0;i<9;i++){
  const A=i*PI/9,B=(i+1)*PI/9;
  const a=ray(cap,.337,A),b=ray(cap,.337,B);
  const y=i===4?.488:.441,z=i===4?.074:.041;
  const c=ray(cap,y,B,z),d=ray(cap,y,A,z);
  m.quad(a,b,c,d,i===4?gold:i%2?ivory:pale,i===4?METAL:STONE);
  m.quad(a,b,shift(b,0,0,-.14),shift(a,0,0,-.14),base);
  m.tri(shift(cap,0,0,-.1),shift(a,0,0,-.1),shift(b,0,0,-.1),bronze,WOOD);
 }
 for(const s of sides){
  m.box([.692*s,.612,.483],[.53,1.204,.218],pale);
  m.box([.703*s,.111,.509],[.561,.21,.219],base);
  m.box([.384*s,.391,.552],[.101,.781,.131],ivory);
  for(const y of [.223,.719]){
   m.box([.198*s,y,.557],[.266,.05,.043],brass,METAL);
   m.rod([.089*s,y,.559],[.089*s,y,.586],.041,.029,gilt,METAL,5,false);
  }
  const Q=(z,y,x=.972)=>[s*x,y,z];
  for(const dz of sides){
   const P=(x,y,z)=>[s*x,y,dz*z];
   m.box(P(.936,.633,.555),[.124,1.146,.129],bronze,WOOD);
   strut(m,Q(.508*dz,1.146),Q(0,.298),.047,oak[2],WOOD,4);
   // Worn corner blocks. Cut off the projecting corner, and break the
   // upper edge to a different depth on each of the two exposed faces.
   const block=(y,k)=>[P(.869,y,.632),P(1.006-k,y,.632),P(1.026,y,.602-k),P(1.026,y,.488),P(.869,y,.488)];
   const cut=block(.359,dz===s?.049:.027);
   m.join(block(.223,0),cut,i=>i===1?'b3956c':ivory);
   m.fan(cut,'f5e3c1');
   m.box(P(.944,1.112,.558),[.153,.082,.158],gold,METAL);
  }
  // A recessed gable closes the triangular opening below the tiles.
  m.tri(Q(-.704,1.237,.943),Q(.704,1.237,.943),Q(0,1.793,.943),blue,GLAZE);
  for(let i=-1;i<=1;i++)m.box(Q(i*.119,1.39,.957),[.037,.228-.083*Math.abs(i),.069],gold,METAL);
 }
 m.box([0,.059,.684],[.827,.12,.422],ivory);
 m.ring([0,.432,.584],.066,.097,gold,METAL,10,'xy');
 m.rod([0,.508,.534],[0,.508,.61],.041,.032,gilt,METAL,6);
}

export function loadingLoft(m){
 const top=[0,2.076,.928],back=[0,2.076,.098];
 m.box([0,1.541,.568],[.726,.591,.478],blue,GLAZE);
 m.box([0,1.55,.813],[.451,.419,.034],ink,WOOD);
 for(const s of sides){
  const a=[s*.488,1.728,.928],b=[s*.488,1.728,.098];
  const lip=q=>shift(q,0,.073);
  m.tri([0,1.73,.806],[s*.36,1.73,.806],[0,2.048,.806],blue,GLAZE);
  m.quad(top,back,b,a,vermilion,GLAZE);
  m.quad(top,a,lip(a),lip(top),gold,METAL);
  m.quad(lip(top),lip(back),lip(b),lip(a),snow,STONE);
  m.quad(a,b,lip(b),lip(a),'acbdd7',GLAZE);
  m.box([s*.322,1.533,.846],[.066,.48,.085],gold,METAL);
  m.box([s*.207,1.538,.864],[.103,.354,.068],vermilion,WOOD,-s*.42);
  strut(m,[s*.324,1.195,.66],[s*.324,1.365,.927],.043,brass,WOOD,4);
 }
 m.box([0,1.357,.845],[.797,.063,.246],gold,METAL);
 m.box([0,1.842,.803],[.081,.094,.47],oak[2],WOOD);
 m.rod([-.049,1.784,1.002],[.049,1.784,1.002],.073,.073,brass,METAL,8);
 strut(m,[0,1.783,1.043],[0,1.61,1.043],.013,ivory,CLOTH,4);
 crown(m,[0,1.41,.844],.272,gilt);
}

// A low scarlet cloth over the pallet identifies a defended store even
// when the enemy has taken the last loose bag. Leave the tile centre free.
export function grainPallet(m,p,s){
 const P=(x,y,z)=>shift(p,s*x,y,z);
 m.box(P(.382,.039,.006),[.223,.071,.789],oak[2],WOOD);
 m.box(P(-.074,.039,-.374),[.683,.071,.218],oak[0],WOOD);
 m.quad(P(.266,.08,-.307),P(.493,.08,-.307),P(.493,.08,.352),P(.266,.08,.352),oxblood,CLOTH);
 for(const z of [-.247,.296])m.box(P(.382,.051,z),[.238,.077,.036],gold,METAL);
 m.quad(P(.266,.08,.354),P(.493,.08,.354),P(.481,.011,.387),P(.271,.011,.387),vermilion,CLOTH);
 for(const x of [-.181,.119]){
  const root=P(x,.079,-.391);
  m.tri(root,shift(root,-.087,0,.059),shift(root,.153,0,-.047),tint(gilt,.74),GLAZE);
 }
}
