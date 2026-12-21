// The same skeletal attachment points serve three different shawls, a
// ferryman's sash, and the two winter collars. The seam follows the weave,
// including on a folded edge, so a glint travels along it when the arm lifts.
import {GLAZE,METAL,CLOTH,SKIN,brass,gold,gilt,ivory,PI,TAU,sin,cos,
 shift,lerp,blend,tint,zero,rng,spin} from './forge.mjs';
import {STEEL,LEATHER,ENAMEL,BROCADE,FUR} from './materials.mjs';
import {edging,tailored,turnCloth,combFleece} from './companion-weave.mjs';

const onyx='111b2b',mahogany='633322',brandy='824322',copper='bb7036';
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const cord=(m,path,r=.002,c=gold,mat=METAL)=>m.tube(path,r,c,mat,5);
const stud=(m,q,c=gold,r=.005)=>m.oval(q,[r,r,r*.75],c,METAL,5,3);
const palette={
 archer:['143224','345536','597340','b3bb67','9b4020'],
 guard:['9c301b','182e47','294c6c','657987','df4414'],
 healer:['ab1e12','c69e68','ebd7aa','fff5cf','b51c18'],
 mage:['1a2c54','244381','297791','78bcbe','29b4d7'],
 scout:['29343e','26454a','46787b','f7aa39','b35e1c'],
 smith:['4d2424','89341d','c52b13','e26c34','e3862a']
};
// Raised stone, dark enamel, and individually bent elements around it.
function fasten(m,p,r,id){
 const flare=id==='mage'?8:id==='archer'?5:6;
 const at=(a,d,h=0)=>shift(p,sin(a)*r*d,cos(a)*r*d,r*h);
 const circle=(d,z)=>Array.from({length:16},(_,i)=>at(i*PI/8,d,z));
 m.join(circle(.88,0),circle(.831,.12),brass,METAL);
 m.join(circle(.831,.12),circle(.77,.137),gilt,METAL);
 m.fan(circle(.77,.137),onyx,ENAMEL,at(0,0,.203));
 for(let k=0;k<flare;k++){
  const a=TAU*k/flare,d=PI/flare;
  const span=k%2?.84:1.04;
  m.quad(at(a-d*.68,.48,.208),at(a,.16,.31),at(a,.516,.293),at(a,span,.132),gold,METAL);
  m.quad(at(a,.16,.31),at(a+d*.68,.48,.208),at(a,span,.132),at(a,.516,.293),gilt,METAL);
 }
 m.oval(at(0,0,.36),[r*.33,r*.39,r*.243],palette[id][4],ENAMEL,9,5);
 m.oval(at(-.51,.167,.566),[r*.107,r*.079,r*.045],ivory,SKIN,5,3);
}
// A wool collar crosses the breast on the bias. Each pass has a lip and
// turns back at the seam. The upper fold lies behind the wearer's chin.
export function shawl(m,id,lined=false){
 const [shade,mid,top,light,jewel]=palette[id];
 const right=id==='guard'||id==='mage'?1:-1;
 const healer=id==='healer',bow=id==='archer',mage=id==='mage';
 const breadth=bow?.942:mage?1.07:healer?.97:1;
 m.lathe(zero,[[.312,.133,.105],[.354,.121,.11],[.389,.088,.079],[bow?.434:.423,bow?.06:.054,bow?.064:.047]],
  j=>j===2?mid:shade,BROCADE,20,0,lined?.85:.42,(q,a)=>shift(q,0,.009*sin(2*a)-(bow?.013:.021)*cos(a)));
 for(let j=0;j<3;j++){
  const hue=[shade,mid,top][j];
  const y=.315+j*(bow?.032:.035),w=.177-.023*j;
  const bias=right*1.56+j*.741;
  const wave=(q,a)=>{
   const front=Math.max(0,cos(a));
   return shift(q,.007*sin(2*a+bias),.014*sin(a*2+bias)-(.073-.019*j)*front*front+
    right*(.023-.003*j)*sin(a+j*.74)+.008*cos(4*a+j)-
    (bow?.022:healer?.009:0)*front*front+(bow?.019*sin(2*a-j*.84):0),.009*sin(a*4-bias)+front*.012);
  };
  const z=(bow?.126:.143)-j*.009;
  const profile=[[y,w*.88,z-.029],[y+.008,w*.991,z-.006],[y+.016,w+.002,z+.001],
   [y+.031,w+.007,z+.005],[y+.055,w-.007,z-.001],[y+.068,w-.024,z-.027],[y+.07,w-.047,z-.053]];
  const first=m.tags.length;
  const rings=m.lathe(zero,profile.map(([h,w,r])=>[h,w*breadth,r]),i=>[
    tint(hue,.56),j===0?brass:tint(hue,.72),hue,blend(hue,light,.16),blend(hue,light,.36),tint(hue,.71)
   ][i],BROCADE,32,0,lined?.92:.46,wave);
  if(lined)turnCloth(m,first,32);
  if(j===2)edging(m,first+2*32*6,32,2,8);
  if(j===0||j===2){
   const fold=rings[2];
   cord(m,[...fold,fold[0]],j===0?.0031:.0019,j===0?gold:healer?ivory:light,j===0?METAL:CLOTH);
  }
  if(j===0){
   // Pair the stitches across the rolled edge rather than hovering over it.
   for(let i=0;i<32;i++){
    const a=lerp(rings[2][i],rings[2][(i+1)%32],.32);
    const b=lerp(rings[3][i],rings[3][(i+1)%32],.51);
    m.rod(a,b,.0017,.0013,i%2?gilt:gold,METAL,3,false);
   }
  }
 }
 if(bow)hoodEnd(m);
 const left=[-.118,bow?.307:.315,.141],rightPin=[.119,.309,.139];
 if(!bow){
  const chain=(u,k)=>{
   const d=sin(PI*u);
   return shift(lerp(left,rightPin,u),0,-d*(.046+.018*k),.029*d+.004);
  };
  if(!mage){
   for(let j=0;j<2;j++)cord(m,row(16,t=>chain(t,j)),.00265,j?gilt:gold);
   for(let k=1;k<10;k++)stud(m,shift(chain(k/10,1),0,-.004,.003),k%2?brass:gilt,k===5?.008:.004);
   stud(m,shift(chain(.5,1),0,-.017,.003),jewel,.009);
  }
  fasten(m,rightPin,mage?.031:.039,id);
 }
 if(bow){
  for(let i=0;i<3;i++){
   const h=i*.014;
   m.quad(shift(left,-.007,.014),shift(left,-.038-h,.016,.008),shift(left,-.066-h,.042-i*.019,.006),shift(left,-.034,.031-i*.013,.009),i===1?gold:light,METAL);
  }
 }
 fasten(m,left,bow?.042:.036,id);
}
export function waist(m,id,p){
 const belt=id==='healer'?'93331f':'65301d';
 for(const side of [-1,1]){
  const x=.081*side;
  for(const [w,z,c,mat] of [[.021,.096,brass,METAL],[.013,.102,belt,LEATHER]]){
   m.box([x,.039,z],[w,.073,.013],c,mat,.47*side);
  }
  stud(m,[x,.063,.112]);
  const top=[.112*side,.026,.072],bottom=[.154*side,-.079,.083];
  if(side<0&&(id==='archer'||id==='guard')){
   // An oilcloth pouch folds over the left hip.
   m.lathe([-.149,-.008,.051],[[-.082,.04,.031],[-.068,.056,.046],[.017,.056,.049],[.032,.04,.038]],
    i=>[mahogany,brandy,belt][i],LEATHER,10,.31,.52);
   const flap=[[-.20,.029,.075],[-.103,.029,.094],[-.098,-.018,.107],[-.151,-.049,.111],[-.199,-.019,.095]];
   m.panel(flap,belt,LEATHER,.006);
   cord(m,flap.slice(2),.0025,copper);
   stud(m,[-.151,-.023,.113],gold,.009);
  }else if(side>0&&(id==='guard'||id==='healer'||id==='scout')){
   for(let k=0;k<2;k++){
    const a=shift(top,k*.011),b=shift(bottom,k*.018,k*.023,.009*k);
    const path=row(7,u=>shift(lerp(a,b,u),0,-.071*sin(PI*u),.023*sin(PI*u)));
    cord(m,path,.0025,k?brass:gold);
   }
   if(id==='guard'){
    m.ring(bottom,.014,.018,gold,METAL,12,'xy');
    cord(m,[bottom,shift(bottom,0,-.062,.003)],.0037,brass);
    for(const y of [-.045,-.06])m.box(shift(bottom,-.007,y,.004),[.014,.006,.008],gold,METAL);
   }else if(id==='healer'){
    m.lathe(bottom,[[-.038,.017],[-.031,.02],[-.01,.018],[-.006,.011],[.011,.011]],
     j=>j===3?gold:'5eb398',GLAZE,8);
   }else{
    m.oval(bottom,[.021,.021,.011],brass,METAL,8,4);
    m.oval(shift(bottom,0,0,.009),[.016,.016,.004],onyx,ENAMEL,8,3);
    m.tri(shift(bottom,.004,.014,.015),shift(bottom,.004,-.009,.015),shift(bottom,-.007,-.014,.015),ivory,METAL);
   }
  }else if(side>0&&id==='mage'){
   const at=f=>shift(top,.046*f,-.163*f,.013*sin(PI*f));
   cord(m,row(8,t=>at(t)),.0032,brass);
   for(let j=1;j<=6;j++)stud(m,at(j/7),j%2?ivory:gold,.0067);
   m.oval(at(1),[.014,.024,.016],p.trim,ENAMEL,8,5);
  }
 }
}
// A raised outer plate rides the shoulder, leaving the armpit free to
// move inward. Work scuffs and tie-downs follow the same arched profile.
export function spaulder(m,s,id,p){
 const smith=id==='smith',bow=id==='archer',heavy=smith||id==='guard';
 const radius=heavy?.088:bow?.081:.091;
 const ink=smith?'6f1c12':bow?'562a1a':id==='guard'?p.shade:p.main;
 const hide=id==='scout'||bow;
 const wrap=(v,a)=>shift(v,.013*s,-.029*s*sin(a)+.022*Math.max(0,-s*sin(a)));
 const y=heavy?.002:bow?-.027:-.012;
 const section=[[y-.042,.89],[y-.04,1],[y-.031,1.027],[y-.023,1],[y+.011,.925],[y+.033,.72],[y+.046,.4],[y+.054,.16]];
 const start=m.tags.length;
 const rings=tailored(m,'etch',2,zero,section.map(([h,r])=>[h,r*radius,r*(radius+.015)]),
  j=>[brass,gold,brass,ink,blend(ink,p.light,.21),ink,p.shade][j],hide?LEATHER:heavy?STEEL:ENAMEL,16,0,.55,wrap);
 // Preserve the gilt piping on all three kinds of shoulder plate.
 m.tags.fill(METAL,start,start+3*16*6);
 for(const i of [0,2,4,6,8]){
  const j=s>0?i:(16-i)%16;
  const A=rings[2][j],B=rings[4][j],C=rings[5][j];
  const mid=shift(lerp(A,B,.52),s*.004,0,.005*cos(j*PI/8));
  m.quad(A,shift(mid,-.006*cos(j*PI/8),0,.006*sin(j*PI/8)),C,shift(mid,.006*cos(j*PI/8),0,-.006*sin(j*PI/8)),i===4?gilt:gold,METAL);
  stud(m,mid,i%4?brass:gilt,.0049);
 }
}


// The outside of the winter roll is sheared in clumps; the long tips below
// the seam catch the light even from the top of a steep tactical camera.
export function fleece(m,id,lined=false){
 if(id==='scout')snowCowl(m);
 const smith=id==='smith',pick=rng(smith?718:377);
 const palette=smith?['d5a261','ebd397','bd8451','ffe5ae']:['908075','68544c','b5a99c','c8c0ab'];
 for(let i=0;i<42;i++){
  const t=(i+pick(.04,.79))*TAU/42;
  const point=(v,k)=>[(.181+v)*sin(t+k),.389-.031*cos(t)+.008*sin(3*t),(smith?.113+v:.141+v)*cos(t+k)];
  const p=point(pick(-.011,.008),0);
  const a=shift(p,0,pick(.021,.03),0);
  const b=point(pick(.006,.021),pick(-.09,.09));
  const c=shift(point(pick(.009,.025),pick(-.084,.099)),0,pick(-.032,-.012));
  const color=pick.pick(palette);
  const tuft=[a,b,c],first=m.tags.length;
  m.tube(tuft,[.012,.018,.0018],color,FUR,5);
  if(lined)combFleece(m,first,tuft,5);
  for(const s of [-1,1])m.tube([shift(b,s*.008,.013,.008),shift(b,s*.017,-.007,.009),shift(c,s*.012,-.009,.008)],
    [.003,.004,.0005],s>0?ivory:color,FUR,3);
 }
}
// Smaller flyaway locks sit in front of the thicker sculpted strands.
// All are in head-space so an archer can look down the drawn string.
export function flyaways(m,id){
 const [dark,mid,bright]={
  archer:['572011','8f3c1a','db8342'],guard:['56443d','816a55','d7b289'],
  healer:['1e1415','391e18','915130'],mage:['72849c','c7d7da','fff9e8'],
  smith:['282029','594642','d4b8a0'],scout:['211619','3c2119','83513c']
 }[id];
 const pale=id==='mage',old=id==='guard'||id==='smith',short=id==='scout'||id==='healer';
 const pick=rng(317+id.charCodeAt(1));
 nape(m,id,[dark,mid,bright]);
 for(const s of [-1,1]){
  const n=old?4:pale?6:5;
  for(let i=0;i<n;i++){
   const k=i/(n-1),phase=pick(-.68,.7);
   const length=(pale?.278:short?.149:old?.133:.193)-k*.057+pick(-.019,.011);
   const width=pick(.003,.0064);
   const path=row(12,t=>{
    const coil=t*(short?8.2:old?5.9:10.9)+phase+k*2.7;
    const curl=Math.max(0,t-.65)**2;
    if(pale)return [
     s*(.078+.018*k+.012*sin(PI*t)+.009*cos(coil)),
     .18-(length-.071-.032*k)*t+.005*sin(coil),
     .066-.059*k+.009*sin(coil)+.031*t-.14*k*curl
    ];
    // Ana tucks her hair beneath the veil and Zora under the hood.
    // Their short tips turn back toward the ear as they leave the cheek.
    if(short)return [
     s*(.075+.017*k+.009*sin(PI*t)+(.005+.004*t)*cos(coil)),
     .166-length*t+.004*sin(coil)+.052*curl,
     .063-.059*k+.008*sin(coil)+.008*t-.25*curl
    ];
    return [
     s*((old?.082:.073)+.023*k+.014*sin(PI*t)+(.006+.006*t)*cos(coil)-.035*curl),
     .162-length*t+.005*sin(coil),
     (old?.045:.065)-.074*k+.009*sin(coil)+.021*t-.073*curl
    ];
   });
   const radii=row(12,u=>.00024+width*(.05+sin(PI*u)**.733)*(1-.37*u));
   m.tube(path,radii,i%3?mid:dark,GLAZE,5);
   if(i%2===0)m.tube(path.map((q,j)=>shift(q,.16*s*radii[j],0,.88*radii[j])),
    radii.map(v=>v*.16),bright,GLAZE,3);
  }
  if(id==='archer'){
   // The hunter's hair breaks the silhouette of the bycocket at the nape.
   for(let i=0;i<5;i++){
    const z=-.05-.021*i;
    const path=row(9,t=>[s*(.045+.048*sin(t*2.26)+.011*cos(t*7+i)),.155-.19*t+.009*sin(t*4.4+i),z+.014*cos(5.1*t+i)]);
    m.tube(path,row(9,t=>.001+.014*sin(PI*t)),i%2?dark:mid,GLAZE,5);
   }
  }
 }
}
// A raised binding secured at intervals with bronze buckles.
export function lacing(m,path){
 for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5]]){
  const u=path[a],v=path[b];
  const d=Math.hypot(u[0]-v[0],u[1]-v[1])||1;
  const dx=(v[1]-u[1])/d,dz=(u[0]-v[0])/d;
  for(const s of [-1,1]){
   const at=f=>shift(lerp(u,v,f),.014*dx*s,.014*dz*s,.0019);
   for(let i=0;i<4;i++)m.rod(at(.07+i*.25),at(.216+i*.25),.0014,.0014,'d4995b',CLOTH,3,false);
  }
  if(a===1||a===4){
   const q=shift(lerp(u,v,.46),0,0,.0036);
   const pos=(x,y)=>shift(q,dx*x+dz*y,dz*x-dx*y,.003);
   cord(m,[pos(-.025,-.012),pos(.025,-.012),pos(.025,.013),pos(-.025,.013),pos(-.025,-.012)],.0024,gold);
   stud(m,q,brass,.0042);
  }
 }
}

export function fittings(m,id,p){
 if(id==='mage'){
  // Suspended facets cradle the glass. The centre of the moving sphere is
  // the existing magic origin, which keeps the lightning and staff aligned.
  for(const s of [-1,1]){
   const at=(x,y,z=0)=>[s*x,p.tip+y,z];
   for(let i=0;i<4;i++){
    const a=PI*(.183+.171*i);
    const v=(f,r,d=0)=>at(r*sin(a+f),r*cos(a+f),d);
    m.quad(v(0,.084,.013),v(-.073,.092,.008),v(0,i===0?.139:.11,.002),v(.073,.092,.01),i%2?gold:gilt,METAL);
   }
   for(let i=0;i<4;i++){
    const h=.216+i*.038;
    cord(m,[[s*.012,h-.012,.021],[s*.006,h,.026],[s*.012,h+.009,.021]],.0025,gilt);
   }
  }
 }else if(id==='guard'){
  for(const s of [-1,1]){
   for(let i=0;i<5;i++){
    const y=.326+i*.02;
    m.quad([.025*s,y-.005,.024],[.054*s,y,.024],[.062*s,y+.014,.021],[.047*s,y+.009,.024],i%2?ivory:gold,METAL);
   }
  }
  for(let i=0;i<7;i++){
   const y=-.309+i*.027;
   m.rod([0,y,0],[0,y+.016,0],.023,.022,i%2?mahogany:brandy,LEATHER,8,false);
  }
 }else if(id==='healer'){
  for(let i=0;i<8;i++){
   const at=(y,w,a=0)=>spin([0,y,w],TAU*i/8+a);
   m.quad(at(.214,.064),at(.228,.064,-.208),at(.252,.063),at(.228,.064,.208),i%2?brass:gold,METAL);
   m.quad(at(.364,.036),at(.335,.064,-.203),at(.303,.064),at(.335,.064,.203),i%2?gold:gilt,METAL);
   m.quad(at(.197,.075),at(.182,.06,-.279),at(.166,.046),at(.182,.06,.279),gold,METAL);
  }
 }else if(id==='smith'){
  for(let i=0;i<4;i++){
   const y=.315+i*.058;
   for(const s of [-1,1]){
    const v=(h,z)=>[.018*s,h,z];
    cord(m,[v(y-.013,.017),[0,y,.033],v(y+.013,.018)],.0026,gilt);
   }
  }
 }else if(id==='scout'){
  for(const s of [-1,1]){
   const at=(x,y,z)=>[x,y,s*z];
   m.quad(at(.014,1.077,.018),at(.034,1.119,.015),at(.025,1.184,.011),at(.012,1.13,.027),gold,METAL);
   for(let i=0;i<3;i++){
    const y=.209+i*.033;
    cord(m,[at(-.016,y,.015),at(0,y+.012,.021),at(.016,y,.015)],.0024,'bd4825',CLOTH);
   }
  }
 }
}

// A separately folded end of Ivo's hood runs down from his left shoulder.
// The matching seam runs into the clasp on the other side of the body.
function hoodEnd(m){
 const P=(u,v)=>{
  const t=-1.24+2.71*u-.075*v;
  const span=sin(PI*u);
  return [
   (.17+.014*v)*sin(t),
   .319+.057*u-.013*sin(PI*u)-.015*sin(2*t+.45)-
    (.026+.062*span+.018*sin(PI*v))*v-.044*(1-u)*span,
   (.164+.017*sin(PI*v)+.012*v)*cos(t)+.008
  ];
 };
 const hues=['143225','1c482a','22512a','355d33','24502a','142e25','557437','192f20'];
 const first=m.tags.length;
 for(let i=0;i<32;i++)for(let j=0;j<hues.length;j++){
  const u=i/32,v=j/hues.length;
  m.quad(P(u,v),P(u+.03125,v),P(u+.03125,v+.125),P(u,v+.125),hues[j],CLOTH);
 }
 edging(m,first+2*6,32,3,4,hues.length);
 for(const v of [.68,.96])cord(m,row(32,u=>shift(P(u,v),0,0,.0027)),v>.8?.0028:.0018,v>.8?brass:'aa9a57',v>.8?METAL:CLOTH);
 for(let i=0;i<28;i++){
  const u=(i+.33)/28;
  m.rod(shift(P(u,.72),0,0,.003),shift(P(u+.018,.93),0,0,.003),.0014,.0014,i%3?'a7b86d':gilt,CLOTH,3,false);
 }
}
function nape(m,id,colors){
 const [dark,mid,bright]=colors;
 const mage=id==='mage',bow=id==='archer';
 if(bow||mage||id==='guard'){
  for(let i=0;i<11;i++){
   const k=i/10-.5;
   const path=row(9,u=>{
    const angle=(mage?1-u*.68:1+u*.14)*k*2.85+.149*sin(6.7*u+i);
    const y=mage?.048+u*.196:.182-u*(.137+.017*cos(i*2));
    const r=mage?.079+.023*sin(PI*u):.082+.017*sin(PI*u);
    return [r*sin(angle),y,-.046-r*cos(angle)];
   });
   m.tube(path,row(9,t=>.004+.015*sin(PI*t)),i%3?mid:dark,GLAZE,5);
   if(i%3===0)cord(m,path.map((p,j)=>shift(p,0,0,-.013*sin(PI*j/9))),.0017,bright,GLAZE);
  }
 }
 if(mage){
  // The rolled bun is wrapped with sections of silver hair and a blue cord.
  for(let i=0;i<11;i++){
   const k=i/10-.5;
   const path=row(12,t=>{
    const angle=-.68+3.18*t;
    const r=.083-.044*k*k;
    return [.128*k+.018*sin(t*4.85+i*.32),.253+r*cos(angle),-.107-r*sin(angle)];
   });
   m.tube(path,row(12,t=>.003+.015*sin(PI*t)),i%3?mid:dark,GLAZE,5);
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
   const path=row(10,t=>[
    s*(-.012+.103*t),.161+.012*i+.031*sin(PI*t*.87),
    .092+.011*cos(PI*t)-.059*t*t-.002*i
   ]);
   m.tube(path,row(10,t=>.004+.009*sin(PI*t)),i%2?bright:mid,GLAZE,5);
  }
 }
 if(bow){
  // Thin copper strands cross the part at different heights. The ends
  // return into the temple locks before reaching the archer's eyes.
  for(let j=0;j<5;j++){
   const path=row(10,t=>[
    .059-.124*t+.007*sin(PI*t*1.8+j),
    .19-.04*t-.0033*j+.008*sin(PI*1.66*t+j*.71),
    .071+.037*sin(PI*t*.95)+.005*cos(t*4.7+j)
   ]);
   m.tube(path,row(10,t=>.0004+(.008-.0009*j)*sin(PI*t)**1.39),j%2?dark:mid,j%2?FUR:GLAZE,5);
  }
 }
 if(id==='healer'){
  const P=(u,v)=>{
   const a=(u-.5)*2.8;
   return [sin(a)*(.117+.053*v),.208-.251*v+.012*sin(15*u+v),-.03-(.135+.037*v+.057*sin(PI*v)*cos(a))*cos(a)-.016*sin(21*u+v)];
  };
  for(let i=0;i<24;i++)for(let j=0;j<8;j++){
   const u=i/24,v=j/8;
   m.quad(P(u,v),P(u+1/24,v),P(u+1/24,v+.125),P(u,v+.125),
    j===7||i===0||i===23?'b12818':i%4?'f1d8a8':'d2b37b',CLOTH);
  }
  for(const h of [.874,.982])cord(m,row(24,u=>P(u,h)),.0025,gold);
 }
}
// A high cowl hides the hood's folded underside. A low roll braces it
// over the winter cape while the scout leans down to set a flag.
function snowCowl(m){
 const warp=(p,a)=>shift(p,0,-.033*cos(a)+.021*sin(a*2)+.016*cos(3*a),-.009);
 m.lathe(zero,[[.339,.106,.107],[.376,.124,.114],[.411,.109,.094],[.443,.079,.081],[.461,.056,.055]],
  i=>['192c36','14404b','266268','174853'][i],CLOTH,24,0,.43,warp);
 const P=(t,h)=>{
  const a=(t-.5)*2.9;
  // The left shoulder drapes over the three surveying flags in her case.
  const roll=Math.max(0,-sin(a))**2;
  return [(.187+.044*roll)*sin(a),
   .426-.068*h+.015*cos(a*3)-.067*h*cos(a)+roll*(.057-.076*h),
   -.021-(.196+.016*h)*cos(a)-.009*sin(t*22+h)-.112*roll];
 };
 const first=m.tags.length;
 for(let i=0;i<32;i++)for(let j=0;j<6;j++){
  const u=i/32,v=j/6;
  m.quad(P(u,v),P(u+1/32,v),P(u+1/32,v+1/6),P(u,v+1/6),['b25a1d','cb7023','dc841b','ca6117','9c4a16','2b3c37'][j],CLOTH);
 }
 edging(m,first+6,32,3,4,6);
 for(const h of [0,.82,.97])cord(m,row(32,u=>P(u,h)),.0027,h===0?brass:gold);
}
