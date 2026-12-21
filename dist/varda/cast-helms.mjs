// Each officer and marksman wears the same district insignia, cut to fit
// either a full sallet or the smaller cap worn under a bowstring.
import {PI,TAU,sin,cos,zero,arc,shift,lerp,tint,blend,normal,brass,gold,gilt,METAL,
 ENAMEL,STEEL,BROCADE,GLOW,GLAZE,SKIN} from '../shrine/forge.mjs';
import {line,sides,drop,bezel} from '../v2/glassfen/foes-craft.mjs';
import {wire} from './cast-regalia.mjs';

const black='161320',ivory='fff1cb',smoke='443040',latten='bc592b',blue='11387a';
const band=(m,y,rx,rz,w,c)=>wire(m,line(18,t=>[rx*sin(t*TAU),y,rz*cos(t*TAU)]),w,c);
const stud=(m,p,r,c=gilt)=>m.oval(p,[r,r,r*.49],c,METAL,6,3);

// A high fold and painted edge keep the feather legible in profile.
// The scalloped trailing vane folds back from the central shaft.
export function plume(m,a,b,w,c,lean=0){
 const p=(u,x=0,d=0)=>shift(lerp(a,b,u),w*x+lean*sin(u*PI),.032*sin(u*PI),w*d+.046*sin(u*PI));
 for(const s of sides){
  const rim=[[0,0],[.23,.83],[.46,1],[.52,.57],[.61,.89],[.84,.62],[1,0]];
  for(let j=1;j<rim.length;j++){
   const edge=([t,x])=>p(t,x*s,-.55*x);
   const q=rim[j-1],v=rim[j];
   const A=edge(q),B=edge(v),C=p(v[0]),D=p(q[0]);
   const color=tint(c,(s===1?1.06:.71)-.04*(j%2));
   if(j===1)m.tri(A,B,C,color,BROCADE);
   else if(j===rim.length-1)m.tri(A,B,D,color,BROCADE);
   else m.quad(A,B,C,D,color,BROCADE);
  }
 }
 wire(m,line(8,t=>p(t,0,.028)),.0027,gilt,METAL,4);
}
export function prism(m,a,b,w,c){
 const p=lerp(a,b,.41),rim=[shift(p,-w),shift(p,0,0,w*.84),shift(p,w),shift(p,0,0,-w*.84)];
 for(let i=0;i<4;i++){
  const q=rim[i],r=rim[(i+1)%4];
  m.tri(q,r,b,[c,'d4fbff','7dd6f3','3c7196'][i],STEEL);
  m.tri(q,a,r,[blue,'508ac0',c,'275773'][i],GLAZE);
 }
 wire(m,[a,rim[0],b],[.004,.005,.001],gilt);
}
// The watch keeps the lower face covered. Cut just the exposed strip of
// skin into the visor or glass itself, with no extra portraits or draws.
// The same warm key reflects in both eyes. All sizes here are millimetres.
// Iris, complexion, inclination of the outer corner and lid opening.
const features={
 feast:['b75f26','aa5436',.145,.93],witness:['5f8777','d4895a',.065,.84],
 dye:['6fa7b0','bd7046',.147,1],cistern:['ba8d3c','b7603c',.139,.91],
 glass:['6ba9b0','ce885e',.09,1],hospice:['8f5027','ba6948',.127,.98],
 lastkey:['516e93','c2744b',.179,.89],courier:['875339','a85a32',.114,.95],
 salvage:['b47b36','c27e4d',.159,.93],toll:['9e6531','91452e',.102,.85]
};
function watchEye(m,s,id,cap,at,glass){
 const [color,skin,tilt,open]=features[id];
 const eye=cap?blend(color,'6ba89b',.4):color;
 const pigment=(c,k=.23)=>glass?blend(c,glass,k):c;
 const ink='20121b',rise=tilt*(cap?.58:.8);
 const P=(x,y,h)=>at(x,y+rise*x,h);
 const edge=(w,top,bottom,d,taper=.34,dx=0)=>Array.from({length:12},(_,i)=>{
  const a=i*TAU/12,u=cos(a),v=sin(a);
  return P(dx+w*u,v*(v>0?top:bottom)*(1-taper*Math.abs(u)),d);
 });
 const skinEdge=edge(48,32,31,-6),crease=edge(35,21,19,2);
 const h=(cap?9.6:8.4)*open;
 const lid=edge(30,h+4.7,11.8,4.7),opening=edge(27,h,8.6,5.3);
 // Clip the iris under the upper lash. A complete bright circle around
 // the pupil makes the watch look startled, even from several tiles away.
 const iris=edge(11.4,h-.23,8.3,7.1,0,-1.65),limbus=edge(9.8,h-1.15,7.4,7.6,0,-1.65);
 const pupil=edge(5.9,5.8,5.35,8.3,0,-1.65);
 // From the dark recess out to the warmer return on the lower lid.
 const inside=glass||'171224';
 for(let i=0;i<12;i++){
  const j=(i+1)%12,n=normal(skinEdge[i],skinEdge[j],crease[j]);
  const fold=pigment(i<6?'6e2d25':skin,.56);
  const a=skinEdge[i],b=skinEdge[j],c=crease[j],d=crease[i];
  m.v(a,n,inside,SKIN);m.v(b,n,inside,SKIN);m.v(c,n,fold,SKIN);
  m.v(a,n,inside,SKIN);m.v(c,n,fold,SKIN);m.v(d,n,fold,SKIN);
 }
 m.join(crease,lid,i=>pigment(i<6?'7d342a':i===7||i===8?blend(skin,'f9ac70',.55):skin,.5),SKIN);
 m.join(lid,opening,i=>pigment(i<6?ink:'732925'),SKIN);
 m.join(opening,iris,i=>pigment(i<6?'98715d':i<10?'edcfaa':'cca47f'),SKIN);
 m.join(iris,limbus,ink,SKIN);
 m.join(limbus,pupil,i=>i<6?tint(eye,i%2?.68:.59):blend(eye,'ffd988',i%2?.44:.24),SKIN);
 m.fan(pupil,'120e18',SKIN,P(-1.65,.58,8.85));
 const x=-1.65-3.35*s;
 m.quad(P(x-2.4,3,9.2),P(x,6,9.35),P(x+2.75,3.8,9.4),P(x,1,9.4),ivory,GLOW);
 m.tri(P(-2+4*s,-3,9),P(-2+7*s,-3.4,9),P(-2+5*s,-5.4,9),'ffe0a1',SKIN);
 m.tri(P(-23,-6,5.9),P(-2,-11,5.8),P(-17,-10,5.5),pigment('e9a675'),SKIN);
 m.tri(P(13,9.8,5.6),P(34,7,4.1),P(23,6,5.6),ink,SKIN);
 m.tri(P(-26,9,5.6),P(3,17,4.8),P(-14,12.5,5.5),pigment('602020'),SKIN);
 m.tri(P(6,-14.8,4.8),P(33,-7,4),P(19,-13.4,4.5),pigment('733228'),SKIN);
 if(!glass){
  const arch=cap?2:0;
  m.quad(P(-36,13,5),P(-35,21,4),P(6,25+arch,3),P(6,19+arch,4),ink,SKIN);
  m.tri(P(5,25+arch,3.1),P(34,17,3.1),P(5,19+arch,4.1),ink,SKIN);
 }
}
function visor(m,s,id,cap,[field,shade]){
 // A domed cheek, continued over the temple. Keep the brass brow well
 // above the iris so the watch can look up past its own gilded rim.
 const P=(x,y,h=0)=>[x*s,y,.149-3.95*x*x+h];
 watchEye(m,s,id,cap,(x,y,h)=>P(.054+x*.001,.146+y*.001,h*.001));
 const high=[P(.004,.183,.003),P(.058,.187,.002),P(.115,.199,.002)];
 const fold=[P(.009,.174,.012),P(.06,.18,.014),P(.114,.19,.004)];
 const low=[P(.01,.165,.006),P(.06,.171,.007),P(.115,.182,.005)];
 m.join(high,fold,cap?field:shade,ENAMEL,false);
 m.join(fold,low,id==='witness'?ivory:gilt,METAL,false);
 const hinge=P(.114,.181,.01);
 drop(m,hinge,.012,.018,field);
 for(let i=0;i<3;i++){
  const a=.021+.014*i;
  m.tri(P(a,.175+.0017*i,.014),P(a+.01,.18+.0017*i,.014),
   P(a+.003,.182+.0017*i,.012),i===1?ivory:gold,METAL);
 }
}
// The diving bell has one broad port over two eyes. Cistern and indigo
// goggles have separate openings, with the bars set outside the pupils.
function lens(m,p,r,color,bars,id,cap,side){
 const P=(x,y,z)=>shift(p,x*r,y*r,z*r);
 const ring=(width,z)=>Array.from({length:16},(_,i)=>P(width*cos(i*PI/8),width*sin(i*PI/8),z));
 m.join(ring(.966,-.52),ring(1,0),i=>i%4?brass:gold,METAL);
 m.join(ring(1,0),ring(.88,.074),gilt,METAL);
 m.join(ring(.88,.074),ring(.782,.031),i=>i<8?brass:gold,METAL);
 const pane=ring(.79,.036),tinting=blend(color,'15303e',.51);
 m.fan(pane,tinting,GLAZE,P(0,0,.096));
 const wide=id==='salvage';
 if(id){
  for(const s of wide?sides:[side]){
   const at=(x,y,d)=>{
    const u=s*((wide?.377:0)+x*.001/r*(wide?.94:.88)),v=y*.001/r;
    return P(u,v,.156-.091*(u*u+v*v)+.001*d/r);
   };
   watchEye(m,s,id,cap,at,blend(color,'27627c',.4));
  }
 }
 // Two interrupted arcs of the reflected sky run over the glass.
 for(const s of sides){
  const arc=(w,x)=>P(s*w*cos(x),s*w*sin(x),.207);
  const edge=t=>arc(.685,.5+t*.994);
  m.join(line(6,edge),line(6,t=>arc(.679-.106*sin(PI*t),.5+t*.994)),
   s<0?ivory:blend(color,ivory,.61),GLAZE,false);
 }
 m.tri(P(-.6,.21,.23),P(-.27,.673,.23),P(-.42,.278,.24),ivory,SKIN);
 if(bars)for(const x of wide?[-.674,0,.674]:id?[-.58,.58]:[-.38,0,.38]){
  const y=Math.sqrt(.751-x*x);
  wire(m,[P(x,-y,.069),P(x,-.24,.33),P(x,.24,.33),P(x,y,.069)],r*.064,gold,METAL,5);
 }
}
function brasswork(m,cap,dive,shade,trim){
 // The salvage hood is a riveted diving bell. The cistern crew has a
 // split sightline below a handwheel with four open spokes.
 m.lathe(zero,[[-.006,.093,.115],[.045,.147,.148],[.17,.169,.174],[.241,.151,.159],
  [.304,.113,.141],[.336,.067,.075]],(j,i)=>j===0?gold:i%3?latten:'a54f23',METAL,16,0,.63);
 for(const h of [.052,.235])band(m,h,.158,.165,.008,gold);
 for(const s of sides){
  m.rod([s*.127,.148,0],[s*.195,.148,0],.083,.066,brass,METAL,10);
  m.rod([s*.191,.148,0],[s*.203,.148,0],.054,.049,shade,ENAMEL,10);
  m.rod([s*.203,.148,0],[s*.219,.148,0],.023,.019,gilt,METAL,8);
  wire(m,[[s*.187,.189,0],[s*.19,.236,-.056],[s*.149,.206,-.141],[s*.067,.123,-.15]],
   .021,cap?trim:gold,METAL,8);
 }
 if(dive){
  lens(m,[0,.153,.194],.121,cap?'109387':'0e4b50',!cap,'salvage',cap);
  for(let i=0;i<8;i++)stud(m,[.107*sin(i*PI/4),.153+.107*cos(i*PI/4),.199],.008);
  wire(m,[[-.067,.313,0],[-.062,.374,0],[.062,.374,0],[.067,.313,0]],.015,brass);
 }else{
  for(const s of sides)lens(m,[s*.062,.165,.173],.057,shade,true,'cistern',cap,s);
  for(let i=-2;i<=2;i++){
   const x=i*.021;
   m.rod([x,.033,.153],[x,.112,.184],.009,.008,i%2?shade:gilt,METAL,5);
  }
  m.rod([0,.296,0],[0,.391,0],.052,.023,gold,METAL,8);
  const wheel=a=>arc(zero,a,cap?.093:.125,.38);
  wire(m,line(18,t=>wheel(t*TAU)),.015,'e95820',ENAMEL,6);
  for(let i=0;i<4;i++)m.rod([0,.38,0],wheel(i*PI/2),.01,.014,gilt,METAL,6);
 }
}
function shroud(m,field,cap){
 // Cut out the face of the hood. The lower folds wrap the nape and
 // travel with the head without touching the shoulder-mounted quiver.
 const P=(u,t)=>{
  const a=(u-.5)*(4.86-.71*t)+PI,q=sin(PI*t*.81),fold=.011*cos(12*a)*t;
  return [(.083+.092*q+fold)*sin(a),.341-.319*t+.026*q*cos(3*a),
   -.033+(.096+.087*q+fold)*cos(a)+.047*t];
 };
 for(let i=0;i<7;i++)m.join(line(22,u=>P(u,i/7)),line(22,u=>P(u,(i+1)/7)),
   j=>j===0||j===21?field:j%2?'605061':'383241',BROCADE,false);
 for(const s of [0,1])wire(m,line(10,t=>P(s,t)),.007,gold);
 wire(m,line(22,u=>P(u,1)),.006,gilt);
 const rim=t=>line(16,u=>{
  const a=(u-.5)*2.63;
  return [(.133+.018*t)*sin(a),.13-(.105+.039*cos(a))*t-.015*cos(a),
   (.152+.023*t)*cos(a)+.024+.009*sin(7*a)];
 });
 m.join(rim(0),rim(1),i=>i%2?smoke:'614954',BROCADE,false);
 wire(m,rim(0),.004,gilt);
 wire(m,rim(.92),.003,gold);
 for(const s of sides){
  wire(m,[[0,.196,.145],[s*.113,.246,.133],[s*.133,.064,.108]],.007,gilt);
  drop(m,[s*.133,.061,.114],.013,.027,cap?ivory:field);
 }
}
function crest(m,id,[field,shade,trim],cap){
 if(id==='feast'||id==='glass'){
  const glass=id==='glass',n=cap?2:3;
  for(let j=-n;j<=n;j++){
   const z=.011+.045*cos(j*.86);
   const foot=[.031*j,.234,z];
   const tip=[(cap?.113:.087)*j,.481-(cap?.066:.049)*Math.abs(j),z-.097];
   if(glass)prism(m,foot,tip,cap?.052:.042,j%2?'77cfeb':trim);
   else{
    plume(m,foot,tip,.049,j%2?field:'ff9020',.027*cos(2*j));
    plume(m,shift(foot,0,-.029,.042),shift(lerp(foot,tip,.71),.009,.002,.076),
     .029,j%2?'ffd241':'e63114',-.024);
   }
  }
  drop(m,[0,.236,.14],.038,.058,trim);
 }else if(id==='witness'){
  m.lathe(zero,[[.194,.159,.165],[.214,.166,.17],[.236,.136,.138],
   [.34,.127,.112],[.382,.149,.122],[.394,.133,.116]],(j,i)=>j===2?i%2?field:shade:gold,BROCADE,12);
  const P=(x,y,z=0)=>[x,y,.148+z-.65*x*x];
  bezel(m,[P(0,.404),P(.057,.32),P(.04,.214),P(-.04,.214),P(-.057,.32)],P(0,.307,.019),ivory,gilt);
  for(let j=0;j<4;j++)wire(m,[P(-.023,.322-.019*j,.015),P(.019-.007*(j%2),.318-.019*j,.015)],.003,black);
  const s=cap?1:-1;
  plume(m,[.122*s,.207,.032],[.231*s,.471,-.117],.035,ivory,.044*s);
  drop(m,[0,.207,.173],.026,.039,'d02026');
 }else if(id==='dye'){
  // A pleated, tilted head wrap holds the glass mask in place.
  for(let j=0;j<3;j++){
   const r=.188-.024*j,y=.226+.052*j;
   m.lathe(zero,[[y-.048,r*.82],[y-.011,r],[y+.026,r*.978],[y+.053,r*.63]],
    i=>i===0?gold:j===1?'4021a2':field,BROCADE,18,0,.57,
    (p,a)=>shift(p,0,.031*sin(a*(j+1)+j)));
  }
  drop(m,[0,.269,.187],.038,.062,trim);
  if(cap)plume(m,[.072,.241,-.067],[.151,.363,-.205],.041,trim,.029);
  for(const s of sides)wire(m,[[.137*s,.22,.088],[.199*s,.117,.01],[.16*s,.043,-.072]],
   [.018,.025,.009],gold,METAL,7);
 }else if(id==='courier'){
  for(let j=-1;j<=1;j++){
   const tip=[.157*j+(cap?.065:0),.502-.088*Math.abs(j),-.239+.028*j];
   plume(m,[j*.039,.225,.078],tip,.054,j?trim:ivory,.038*j);
  }
  for(const s of sides){
   const P=(x,y,z)=>[x*s,y,z];
   bezel(m,[P(.052,.2,.14),P(.166,.304,-.064),P(.141,.164,.062)],P(.139,.203,.102),ivory,gold);
  }
 }else if(id==='toll'){
  const y=cap?.36:.401;
  m.lathe(zero,[[.198,.153],[.221,.168],[.257,.116],[y,.026]],j=>j===1?gold:field,BROCADE,16);
  for(const s of sides){
   const p=[s*.195,y-.026,0];
   wire(m,[[0,y-.04,0],[s*.091,y-.003,0],p,shift(p,s*.024,.029)],[.017,.013,.009,.003],gold);
   for(const d of sides)wire(m,[p,shift(p,d*.049,-.083)],.0038,gilt,METAL,4);
   m.lathe(p,[[-.113,.009],[-.11,.031],[-.079,.059],[-.074,.059]],j=>j===1?gold:gilt,METAL,10);
   wire(m,[[s*.136,.166,.05],[s*.167,.102,.042],[s*.167,.017,.041]],[.009,.018,.034],field,BROCADE,7);
   stud(m,[s*.169,.091,.055],.013);
  }
  m.rod([0,y-.056,0],[0,y+.052,0],.022,.003,gilt,METAL);
 }else if(id==='lastkey'){
  // Veyra's blue lamellae, shortened red train and double-bit seal.
  for(const s of sides)for(let i=0;i<3;i++){
   const h=.212-.024*i;
   const Q=(x,y,z)=>[s*x,y,z];
   const tip=Q(.163+i*.021,.394-i*.067,-.078-i*.016);
   const edge=[Q(.043,h,.133),Q(.128,h+.049,.074),tip,Q(.137,h-.013,.004)];
   bezel(m,edge,Q(.144,h+.033,.059),i%2?trim:blue,gilt);
  }
  for(const s of sides)plume(m,[.029*s,.24,0],[.052*s,cap?.396:.458,-.204],.055,'eb1822');
  const p=[0,.251,.144];
  wire(m,line(14,t=>shift(p,.04*sin(t*TAU),.04*cos(t*TAU))),.009,gilt);
  wire(m,[shift(p,0,-.03),shift(p,0,-.129)],.008,gilt);
  for(const y of [-.086,-.115])m.box(shift(p,.014,y),[.032,.011,.009],gold,METAL);
 }
}
// Sweep the half-mask from the nose to the hinge behind the cheekbone.
// Giving each lip an actual thickness keeps the enamel visible edge-on.
function bevor(m,s,id,[field,shade,trim],cap){
 const clerk=id==='witness',frost=id==='glass';
 const plate=clerk?ivory:frost?'98d4e8':cap?field:'b37232';
 const P=(u,v,h=0)=>{
  const a=u*(1.63-.21*v);
  const roll=sin(PI*v);
  return [s*(.002+(.139-.023*v+.008*roll+h)*sin(a)),
   .128+.021*u-.012*sin(1.39*PI*u)-(.119-.049*u)*v,
   .004+(.155-.024*v+.015*roll+h)*cos(a)];
 };
 const levels=[0,.064,.312,.394,.9,.96,1],n=8;
 const edge=v=>line(n,u=>P(u,v));
 for(let j=0;j<levels.length-1;j++){
  const upper=levels[j],lower=levels[j+1];
  const color=[gilt,plate,cap?shade:gold,plate,gold,shade][j];
  const metal=j===0||j===4||(!cap&&!clerk&&!frost&&j!==5);
  for(let i=0;i<n;i++){
   const u=i/n,w=(i+1)/n;
   // Reserve a whole leaf of the existing chased gold shader for each
   // broad flute. End the engraved field at the raised horizontal seam.
   const left=8.0625+(i%2)*.4375,right=left+.4375;
   const uv=j===3&&metal?[[left,8.0625],[right,8.0625],[right,8.9375],[left,8.9375]]:null;
   m.quad(P(u,upper),P(w,upper),P(w,lower),P(u,lower),
    tint(color,i%2?.92:1.026),metal?METAL:ENAMEL,null,uv);
  }
 }
 m.join(edge(0),line(n,u=>P(u,.047,-.013)),brass,METAL,false);
 m.join(edge(1),line(n,u=>P(u,.957,-.009)),brass,METAL,false);
 wire(m,edge(0),.0033,gilt,METAL,4);
 wire(m,line(5,t=>P(.004,t,.002)),.0032,gold,METAL,4);
 // A sequence of pointed vents, their gold returns catching the lamp.
 for(let i=0;i<4;i++){
  const u=.083+i*.109,top=.365+.049*i;
  const opening=(w,d)=>[P(u,top,d),P(u+w,.549,d),P(u-.015,.838-.027*i,d),P(u-w,.579,d)];
  m.join(opening(.048,.0034),opening(.032,.005),i%2?gold:gilt,METAL);
  m.fan(opening(.032,.005),clerk?shade:'231723',ENAMEL,P(u,.574,.0043));
 }
 const badge=(x,y,d=0)=>P(.754+.212*x,.415-.374*y,d);
 const rim=line(12,t=>badge(sin(TAU*t),cos(TAU*t),.006)).slice(1);
 bezel(m,rim,badge(0,0,.014),cap?shade:field,gilt);
 for(let i=0;i<6;i++){
  const a=TAU*i/6,q=(x,y,h)=>badge(x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),h);
  m.tri(q(-.095,.136,.015),q(0,.685,.011),q(.116,.162,.015),i%2?gilt:trim,METAL);
 }
}
export function headpiece(m,id,colors,cap){
 const [field,shade,trim]=colors;
 if(id==='salvage'||id==='cistern')return brasswork(m,cap,id==='salvage',shade,trim);
 const clerk=id==='witness',veil=id==='hospice',mask=id==='dye';
 m.lathe(zero,[[.003,.08,.09],[.06,.121,.115],[.123,.129,.135],[.186,.136,.137],
  [.25,.119,.122],[.305,.071,.071],[.326,.03,.027]],j=>j===2?black:j===5?gold:shade,STEEL,16,0,.53);
 band(m,.187,.14,.144,.008,gilt);
 band(m,.06,.124,.124,.006,gold);
 // Enamel lozenges inset above the visor. A full set of cuts across the
 // back keeps the helmet recognisable in the raised tactical view.
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  const cut=(u,v,h=0)=>{
   const t=a+u*.146,r=.134-v*.006+h;
   return [r*sin(t),.215+.018*v,(r+.003)*cos(t)];
  };
  bezel(m,[cut(0,-1),cut(-1,0),cut(0,1),cut(1,0)],cut(0,0,.008),i%2?field:shade,gold);
 }
 for(const s of sides){
  const P=(x,y,z)=>[x*s,y,z];
  if(!veil)bevor(m,s,id,colors,cap);
  if(mask){
   lens(m,P(.065,.14,.151),.061,'20bbc3',false,id,cap,s);
   wire(m,[P(.088,.083,.109),P(.158,.041,.053),P(.151,.081,-.092)],.016,brass);
  }else visor(m,s,id,cap,colors);
 }
 if(mask){
  lens(m,[0,.07,.183],.049,shade,true);
 }else if(veil)shroud(m,field,cap);
 else{
  const hook=id==='courier',tip=[0,hook?.056:.083,hook?.236:.185];
  const side=hook?.031:.022;
  const base=[[0,.182,.16],[side,.116,.163],[0,.067,.159],[-side,.116,.163]];
  m.fan(base,clerk?ivory:gold,METAL,tip);
  if(hook)wire(m,[base[0],[0,.135,.209],tip],[.006,.012,.001],gilt);
  else drop(m,[0,.152,.171],.008,.019,trim);
 }
 crest(m,id,colors,cap);
}
