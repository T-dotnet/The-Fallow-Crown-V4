// Each officer and marksman wears the same district insignia, cut to fit
// either a full sallet or the smaller cap worn under a bowstring.
import {PI,TAU,sin,cos,zero,arc,shift,lerp,tint,brass,gold,gilt,METAL,
 ENAMEL,STEEL,BROCADE,GLOW,GLAZE} from '../shrine/forge.mjs';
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
function lens(m,p,r,color,bars){
 const P=(x,y,z)=>shift(p,x*r,y*r,z*r);
 m.rod(P(0,0,-.52),p,r*.96,r,brass,METAL,14);
 m.ring(P(0,0,.02),r*.77,r,gilt,METAL,16,'xy');
 m.oval(P(0,0,.03),[r*.805,r*.805,r*.24],color,GLAZE,12,5,.79);
 m.tri(P(-.63,.19,.218),P(-.14,.69,.184),P(-.26,.12,.273),ivory,ENAMEL);
 if(bars)for(const x of [-.38,0,.38]){
  wire(m,[P(x,-.79,.065),P(x,0,.37),P(x,.79,.065)],.0057,gold);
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
  lens(m,[0,.153,.194],.121,cap?'109387':'0e4b50',!cap);
  for(let i=0;i<8;i++)stud(m,[.107*sin(i*PI/4),.153+.107*cos(i*PI/4),.199],.008);
  wire(m,[[-.067,.313,0],[-.062,.374,0],[.062,.374,0],[.067,.313,0]],.015,brass);
 }else{
  for(const s of sides)lens(m,[s*.062,.165,.173],.057,shade,true);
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
export function headpiece(m,id,colors,cap){
 const [field,shade,trim]=colors;
 if(id==='salvage'||id==='cistern')return brasswork(m,cap,id==='salvage',shade,trim);
 const clerk=id==='witness',veil=id==='hospice',mask=id==='dye';
 const cheek=clerk?ivory:id==='glass'?'98d4e8':cap?field:gold;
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
  if(!veil){
   const jaw=[P(.008,.128,.146),P(.108,.113,.088),P(.079,.039,.103),P(.009,.009,.13)];
   const crown=P(.062,.082,.151);
   bezel(m,jaw,crown,cheek,clerk?ivory:gold);
   if(!clerk&&!mask){
    // Three etched vents in each cheekpiece. The nose and brow stay
    // clear of the archer's nocked arrow.
    const cut=(u,v)=>shift(lerp(crown,lerp(jaw[3],jaw[2],u),v),0,0,.0018);
    for(const u of [.16,.47,.78])
     m.quad(cut(u-.062,.25),cut(u+.062,.25),cut(u+.074,.717),cut(u-.074,.717),shade,ENAMEL);
   }
  }
  if(mask){
   lens(m,P(.065,.14,.151),.061,'20bbc3',false);
   wire(m,[P(.088,.083,.109),P(.158,.041,.053),P(.151,.081,-.092)],.016,brass);
  }else{
   wire(m,[P(.013,.146,.136),P(.052,.142,.129),P(.105,.157,.095)],
    [.002,.008,.002],clerk?'e23816':trim,GLOW);
   wire(m,[P(.006,.155,.146),P(.059,.173,.134),P(.123,.191,.091)],
    [.009,.017,.004],clerk?ivory:gilt);
  }
  if(clerk)wire(m,[P(.04,.115,.152),P(.053,.065,.154),P(.02,.031,.141)],
   [.003,.007,.001],shade,ENAMEL);
 }
 if(mask){
  lens(m,[0,.07,.183],.049,shade,true);
 }else if(veil)shroud(m,field,cap);
 else{
  const hook=id==='courier',tip=[0,hook?.047:.075,hook?.248:.172];
  const side=hook?.048:.021;
  const base=[[0,.177,.141],[side,.12,.145],[0,.08,.14],[-side,.12,.145]];
  m.fan(base,clerk?ivory:gold,METAL,tip);
  if(hook)wire(m,[base[0],[0,.137,.216],tip],[.011,.016,.001],gilt);
 }
 crest(m,id,colors,cap);
}
