// Glassfen's stonecutters used the same three ears of grain on the apse,
// the sluices and the bell. All of these pieces join the static batches.
// No random stream belongs to the stonecutters. Damage to one course must
// never move a rock, a branch or a fallen leaf elsewhere on the board.
import {PI,TAU,sin,cos,mix,add,arc,shift,spin,tint,STONE,METAL,gold,gilt,brass,ivory} from './forge.mjs';
import {ENAMEL} from './materials.mjs';

const slate='233542',bole='774324',moss='35504c';

// A square plinth with eight clipped corners in plan and a limestone
// chamfer in section. The bottom and top remain flat bearing surfaces.
function abacus(m,p,yaw,cut,course){
 const outline=(y,w)=>{
  const t=w*(1-cut);
  return [[-w,-t],[-w,t],[-t,w],[t,w],[w,t],[w,-t],[t,-w],[-t,-w]]
   .map(([x,z])=>add(p,spin([x,y,z],yaw)));
 };
 let row=outline(...course[0]);
 m.fan([...row].reverse(),course[0][2]);
 for(let j=1;j<course.length;j++){
  const next=outline(...course[j]);
  const [,,color,material]=course[j-1];
  m.join(next,row,color,material);
  row=next;
 }
 m.fan(row,course.at(-1)[2]);
}

export function pier(m,p,h,w,tone,yaw=0){
 const foot=Math.min(.221,h*.32),neck=h-Math.min(.292,h*.375),rise=h-neck;
 abacus(m,p,yaw,.21,[
  [0,1.45*w,'887464'],[foot*.425,1.45*w,'c9ad8b'],[foot*.51,1.29*w,'59483e'],
  [foot*.56,1.28*w,'d7bc91'],[foot*.68,1.28*w,ivory],[foot*.73,w*1.25,ivory]
 ]);
 const seat=shift(p,0,foot);
 // A torus, a dark fillet, then shallow fluting carved *into* the shaft.
 // Sharing rings eliminates the old rods poking through a straight column.
 m.lathe(p,[[foot*.69,w*1.32],[foot*.78,w*1.19],[foot*.86,w*1.26],[foot*.98,w]],
  i=>[tone,'ab8a63',ivory][i],STONE,12,yaw,0,null,false);
 m.lathe(seat,[[-foot*.12,1.17*w],[-foot*.07,1.23*w],[foot*.028,1.13*w]],
  i=>i?gold:brass,METAL,12,yaw,0,null,false);
 const flute=(y,k)=>Array.from({length:30},(_,j)=>arc(p,yaw+j*TAU/30,k*w*(j%3===0?.81:1),y));
 const low=flute(foot*.93,1.01),high=flute(neck+.012,.868);
 m.join(low,high,j=>tint(tone,[.875,1.016,.724][j%3]),STONE);
 const C=u=>neck+rise*u;
 m.lathe(p,[[C(-.025),.92*w],[C(.089),1.035*w],[C(.178),1.025*w],[C(.653),w*1.323]],
  i=>['7f6247',tone,'866b55'][i],STONE,12,yaw,0,null,false);
 m.lathe(p,[[C(.013),w*.979],[C(.069),w*1.086],[C(.137),w*1.058]],
  i=>i?gold:brass,METAL,12,yaw,0,null,false);
 // Folded acanthus, each leaf springing from below its two neighbours.
 for(let i=0;i<8;i++){
  const a=yaw+i*PI/4,at=(t,y,r)=>arc(p,a+t,w*r,C(y));
  const root=at(0,.122,1.068),vein=at(0,.422,1.36),tip=at(0,.604,i%2?1.557:1.425);
  for(const s of [-1,1]){
   const edge=at(s*.257,.381,1.226),lip=at(s*.277,.61,1.387);
   m.tri(root,edge,vein,s<0?'b99978':tone);
   m.quad(vein,edge,lip,tip,s<0?'d9bd92':ivory);
   m.tri(vein,at(s*.058,.492,1.423),tip,i%2?'f5ce85':'ae8766',i%2?METAL:STONE);
  }
 }
 abacus(m,p,yaw,.227,[
  [C(.564),1.227*w,'6a4532'],[C(.629),1.354*w,gold,METAL],[C(.714),1.34*w,'947659'],
  [C(.848),1.34*w,'debe91'],[C(.937),1.43*w,'c5a57f'],[h,1.42*w,'dbc49e']
 ]);
}

// The leaf is folded down its spine. No coplanar gold patches where the
// three pairs meet the stem, even when the camera is close to the sluice.
export function ear(m,P){
 const leaf=(base,a,tip,b,fold,c,material=METAL)=>{
  m.tri(base,a,fold,c,material);m.tri(a,tip,fold,tint(c,1.00),material);
  m.tri(base,fold,b,tint(c,.73),material);m.tri(b,fold,tip,tint(c,.86),material);
 };
 for(const s of [-1,1]){
  m.quad(P(0,.005,.006),P(.019*s,.019,0),P(.009*s,.839,0),P(0,.854,.007),s<0?gold:gilt,METAL);
  for(let i=0;i<3;i++){
   const y=.067+.21*i,F=(x,t,z=.004)=>P(s*x,y+t,z);
   leaf(F(.008,.025),F(.112,.129),F(.32,.204),F(.215,.087),F(.177,.112,.027),i===2?gilt:gold);
   m.tri(F(.035,.087),F(.056,.16,.012),F(.12,.2),'bb8437',METAL);
   m.tri(F(.178,.033),F(.235,.064),F(.295,.059),i%2?moss:'88653c',ENAMEL);
  }
 }
 leaf(P(0,.778,.008),P(-.082,.936),P(0,1.042),P(.082,.936),P(0,.917,.036),gilt);
 for(const s of [-1,1]){
  m.tri(P(0,.852,.034),P(.034*s,.935,.025),P(0,.998,.025),s<0?'832d19':'b4461c',ENAMEL);
 }
}

// A pair of palmettes cut into one voussoir. Each panel stays within
// its own stone, leaving both fractures in the old arch uninterrupted.
export function palmette(m,at,a,b,R){
 const F=(x,y,z=.009)=>at(mix(a,b,.5+x*.5),R+y,z);
 const rim=(x,y,z)=>[F(-x,y,z),F(x,y,z),F(x,.2-y,z),F(-x,.2-y,z)];
 m.join(rim(.975,.004,.001),rim(.844,.025,.023),i=>['9b7758','b79775','e8cb9d','cab18f'][i],STONE);
 m.join(rim(.844,.025,.023),rim(.78,.037,.008),'82674c',STONE);
 for(const s of [-1,1]){
  const T=(x,y,z=.014)=>F(x*s,y,z);
  m.tri(T(.025,.056),T(.54,.081),T(.739,.136),'987049');
  m.tri(T(.046,.066,.019),T(.434,.121,.023),T(.739,.136,.021),'d5b686');
  m.tri(T(.238,.098,.021),T(.378,.147,.019),T(.446,.135,.021),'b09168');
 }
 m.fan([F(-.187,.103,.015),F(0,.148,.014),F(.187,.103,.015),F(0,.05,.014)],
  'aa7643',METAL,F(0,.105,.032));
}

export function diadem(m,at,R){
 // Small square-cut bosses recur twice per course. A few have fallen out
 // at the old fracture to the right of the crown.
 for(let i=1;i<64;i++){
  const a=PI*i/64;
  if((a>.787&&a<.856)||Math.abs(a-PI/2)<.073)continue;
  const F=(x,y,z)=>at(a+x/R,R+.018+y,z);
  const lozenge=(w,z)=>[F(-w,0,z),F(0,-w,z),F(w,0,z),F(0,w,z)];
  m.join(lozenge(.034,.074),lozenge(.023,.089),i=>i%2?gold:bole,METAL);
  m.fan(lozenge(.023,.089),i%4?gilt:moss,i%4?METAL:ENAMEL,F(0,0,.108));
 }
 // The key sits directly above the painted crown. Its point remains
 // outside the tesserae, leaving the full silhouette and UVs intact.
 const F=(x,y,z)=>at(PI/2-x/R,R+y,z);
 const key=(w,z)=>[F(-.157*w,.333,z),F(.157*w,.333,z),F(.093*w,.109,z),F(0,.014,z),F(-.093*w,.109,z)];
 m.join(key(1,-.114),key(1,.158),'8a6851');
 m.join(key(1,.158),key(.806,.19),ivory);
 m.fan(key(.806,.19),slate,ENAMEL,F(0,.193,.196));
 const lozenge=(w,h,z)=>[F(0,.196+h,z),F(w,.196,z),F(0,.196-h,z),F(-w,.196,z)];
 m.join(lozenge(.081,.13,.197),lozenge(.063,.111,.218),gold,METAL);
 m.fan(lozenge(.063,.111,.218),'9d2d17',ENAMEL,F(-.009,.187,.246));
 const peak=(v,z)=>[F(-.187,.318+v,z),F(.187,.318+v,z)];
 m.join(peak(-.028,.168),peak(-.014,.193),bole,METAL,false);
 m.join(peak(-.014,.193),peak(.009,.186),gold,METAL,false);
 m.join(peak(.009,.186),peak(.012,-.235),ivory,STONE,false);
 for(const s of [-1,1]){
  m.tri(F(.102*s,.291,.196),F(.049*s,.273,.203),F(.082*s,.227,.2),gilt,METAL);
 }
}


// Inlaid ends meet at forty-five degrees. The old crossing strips fought
// for the same depth at every projecting corner of the movement grid.
export function verge(m,F,left,right){
 const row=(z,y)=>[F(left?-z:-.5,y,z),F(right?z:.5,y,z)];
 const bands=[[.361,-.008,brass],[.361,.013,gold],[.376,.019,gilt],[.38,.011,'80512f'],
  [.393,.014,'99643b'],[.47,.014,brass],[.477,.016,gold],[.49,.018,'865533'],[.49,-.023]];
 for(let i=1;i<bands.length;i++){
  const a=bands[i-1],b=bands[i];
  m.join(row(...a),row(...b),a[2],METAL,false);
 }
 const n=left&&right?5:6;
 for(let i=0;i<n;i++){
  const x=mix(left?-.375:-.5,right?.375:.5,(i+.5)/n);
  const F0=(dx,dz,y)=>F(x+dx,y,.432+dz);
  const shape=(d,y)=>[F0(0,-d*.68,y),F0(d,0,y),F0(0,d*.68,y),F0(-d,0,y)];
  m.join(shape(.06,.014),shape(.042,.022),i=>i%2?gold:brass,METAL);
  m.fan(shape(.042,.022),i%3===1?'deb075':gilt,METAL,F0(-.004,0,.026));
  if(i<n-1){
   const t=(1-(left?.125:0)-(right?.125:0))/n*.5;
   m.quad(F0(t-.017,0,.016),F0(t,-.02,.016),F0(t+.017,0,.016),F0(t,.02,.016),i%2?'483733':'45534c',ENAMEL);
  }
 }
}

// The stone arch and enamel backing have a common silhouette. The old
// rectangular top peeked out above both shoulders of the round opening.
export function sluice(m,F,h){
 const H=-.55,at=(a,r,z)=>F(r*cos(a),H+r*sin(a),z);
 const shade='193440';
 for(let i=0;i<11;i++)m.tri(F(0,H,.097),at(PI*i/11,.332,.097),at(PI*(i+1)/11,.332,.097),shade);
 m.quad(F(-.332,H,.097),F(.332,H,.097),F(.332,-h,.097),F(-.332,-h,.097),shade);
 const ring=(r,z)=>Array.from({length:12},(_,i)=>at(PI*i/11,r,z));
 m.join(ring(.307,.127),ring(.316,.157),gilt,METAL,false);
 m.join(ring(.316,.157),ring(.325,.14),'96602f',METAL,false);
 for(let i=0;i<11;i++){
  const a=PI*(i+.5)/11;
  const C=(x,y,z)=>at(a+x,.366+y,z);
  m.fan([C(-.093,0,.142),C(0,.033,.142),C(.093,0,.142),C(0,-.033,.142)],
   i===5?'9e3519':i%2?'ba7538':gilt,i===5?ENAMEL:METAL,C(0,0,.158));
 }
 for(const s of [-1,1]){
  const rail=(x,z)=>[F(s*x,H,z),F(s*x,-h-.022,z)];
  const strips=[[.311,.088,'8c5734'],[.311,.146,gilt],[.329,.156,gold],[.331,.14,'b57c40'],
   [.388,.14,brass],[.41,.125,'68452f'],[.41,.047]];
  for(let i=1;i<strips.length;i++){
   const a=strips[i-1],b=strips[i];
   m.join(rail(...a),rail(...b),a[2],METAL,false);
  }
  for(const y of [H-.027,-1.207,-h+.123]){
   const C=(x,k,z)=>F(s*x,y+k,z);
   const band=(w,z)=>[C(.303,w,z),C(.42,w,z),C(.42,-w,z),C(.303,-w,z)];
   m.join(band(.032,.128),band(.021,.162),brass,METAL);
   m.quad(...band(.021,.162),gold,METAL);
   m.fan([C(.364,.017,.163),C(.342,0,.163),C(.364,-.017,.163),C(.386,0,.163)],moss,ENAMEL,C(.364,0,.174));
  }
 }
 // A relief of the rippling fen under the ear of grain.
 for(let j=0;j<3;j++){
  const y=-1.24-j*.086;
  for(let i=-3;i<3;i++){
   const ripple=(x,h)=>F(.102*x,y+h,.103);
   m.tri(ripple(i,.018),ripple(i+.5,-.009),ripple(i+.5,-.028),j===0?'aa7741':'485658',METAL);
   m.tri(ripple(i+1,.018),ripple(i+.5,-.009),ripple(i+.5,-.028),j===0?'c99448':'64736f',METAL);
  }
 }
}
