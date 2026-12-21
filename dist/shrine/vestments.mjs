// Mara's field kit. Straps, enamel and cloth follow the curved shells underneath.
import {PI,sin,cos,lerp,shift,smooth,zero,METAL,CLOTH,gold,gilt,brass,ivory} from './forge.mjs';
import {LEATHER,STEEL,BROCADE,ENAMEL} from './materials.mjs';
import {jewel,facet} from './crown-work.mjs';
import {embroidery} from './embroidery.mjs';
import {fieldWrap} from './mara-wrap.mjs';
const leather='592918',earth='743623',indigo='192c42',agate='128891';
function cabochon(m,center,r,glass=agate) {
 const P=(x,y,z=0)=>shift(center,x*r,y*r,z*r);
 const ring=(radius,d)=>Array.from({length:16},(_,i)=>P(cos(i*PI/8)*radius,sin(i*PI/8)*radius,d));
 m.join(ring(1,0),ring(.92,.15),gold,METAL);
 m.join(ring(.92,.15),ring(.78,.15),gilt,METAL);
 m.fan(ring(.78,.15),indigo,ENAMEL,P(0,0,.26));
 for(let i=0;i<8;i++){
  const t=i*PI/4,v=(t,h,z)=>P(sin(t)*h,cos(t)*h,z);
  const tip=v(t,i%2?.54:.81,.17),stem=v(t,.26,.33);
  m.tri(v(t-.29,.29,.27),stem,tip,gilt,METAL);
  m.tri(v(t+.29,.29,.27),stem,tip,gold,METAL);
 }
 jewel(m,P(0,0,.27),r*.33,r*.414,r*.26,glass!==agate);
}
// The shield clasp sits on a fold of linen. The larger one fastens the
// sloping leather strap. Turn the entire setting into the cloth, including
// the stone, and account for the longer Y scale of the fitted torso.
function sunClasp(m,center,r,yaw,pitch,red=false){
 const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
 const P=(x,y,z)=>{
  const d=cb*z-sb*y;
  return shift(center,r*(ca*x+sa*d),r*.8*(cb*y+sb*z),r*(ca*d-sa*x));
 };
 const ring=(w,h,z,n=16)=>Array.from({length:n},(_,i)=>{
  const t=i*2*PI/n;
  return P(w*cos(t),h*sin(t),z);
 });
 // The tapered bronze cup reaches through the uneven shell under the
 // sash. Reuse the old stone's lower bevels here to keep the face count.
 const edge=ring(1,1,0),lip=ring(.93,.93,.13),rim=ring(.79,.79,.12);
 const foot=edge.map(([x,y])=>[center[0]-Math.sign(yaw)*.012+.23*(x-center[0]),center[1]+.23*(y-center[1]),.11]);
 m.join(foot,edge,i=>i%2?'6c3923':brass,METAL);
 m.join(edge,lip,gold,METAL);
 m.join(lip,rim,i=>i%4===0?gold:gilt,METAL);
 m.fan(rim,indigo,ENAMEL,P(0,0,.204));
 for(let i=0;i<8;i++){
  const t=i*PI/4,p=(u,v,d)=>P(u*cos(t)-v*sin(t),u*sin(t)+v*cos(t),d);
  const tip=i%2?p(.604,0,.14):rim[2*i],rib=p(.265,0,.265);
  m.tri(tip,p(.295,.143,.163),rib,gilt,METAL);
  m.tri(tip,rib,p(.295,-.143,.163),gold,METAL);
 }
 const socket=ring(.42,.464,.148,8),cut=ring(.324,.36,.262,8),table=ring(.182,.213,.453,8);
 const hues=red?['771621','b12713','ed4515','ff863a','ffdda0']:['063748','076572','199292','45cbbb','bbffdb'];
 m.join(socket,cut,i=>i<4?gilt:gold,METAL);
 m.join(cut,table,i=>hues[[1,2,3,1,0,1,2,0][i]],ENAMEL);
 const peak=P(-.025,.036,.494);
 for(let i=0;i<8;i++){
  const a=table[i],b=table[(i+1)%8];
  if(i===2){
   const split=lerp(a,b,.43);
   m.tri(a,split,peak,hues[4],ENAMEL);
   m.tri(split,b,peak,hues[3],ENAMEL);
  }else m.tri(a,b,peak,hues[i<3?3:2],ENAMEL);
 }
}
function strip(m,n,at,c,tag=CLOTH){
 for(let i=0;i<n;i++)m.quad(at(i/n,-1),at(i/n,1),at((i+1)/n,1),at((i+1)/n,-1),c,tag);
}
export function mantle(m){
 fieldWrap(m);
 // The travelling mantle hangs over the shield shoulder and across the sternum.
 const shawl=(u,v)=>{
  const t=-2.2+3.01*u+.07*v,s=Math.sin(PI*u);
  const x=.182+.06*(1-u)*v+.025*v,z=.117+.045*v-.054*smooth(.87,1,u);
  return [x*sin(t),.393-.031*s-.028*cos(t*3)-v*(.038+.091*s*s)-.033*smooth(.85,1,u)+.018*v*cos(7*t),z*cos(t)+.018+.008*sin(t*4+v*3)];
 };
 for(let i=0;i<7;i++){
  strip(m,34,(u,k)=>shawl(u,(i+.5+k*.5)/7),['fae9c2','e6c590','f5dcad','e7c992','e1b273','a4321c',gold][i],i===6?METAL:i===5?CLOTH:BROCADE);
 }
 const inset=(u,v,h=0)=>{
  const t=-2.2+3.01*u+.07*v;
  return shift(shawl(u,v),h*sin(t),-h*.42,h*cos(t));
 };
 // The linen selvage and its dark red embroidery follow the same folds as
 // the main panel, on the bias from the shield clasp to the right shoulder.
 for(const v of [.205,.674,.828])strip(m,34,(u,k)=>inset(u,v+.012*k,.0015),v<.3?'ba8a50':gilt,METAL);
 for(let i=0;i<9;i++){
  const x=.314+i*.071,p=(u,v,h=.0028)=>inset(x+u,v,h);
  facet(m,p(-.029,.667),p(0,.49),p(.029,.667),p(0,.78),p(0,.653,.004),brass,gold,gilt);
  m.tri(p(-.012,.65,.005),p(0,.565,.005),p(.012,.65,.005),i%2?'963418':indigo,ENAMEL);
  for(const s of [-1,1])m.tri(p(s*.012,.57),p(s*.026,.484),p(s*.014,.426),brass,METAL);
 }
 const sash=(u,k)=>{
  const t=.94-1.85*u+.126*k,h=.35-.302*u+.012*k;
  const x=.158+.041*Math.sin(PI*(1-u)*.74),z=.126+.052*Math.sin(PI*(1-u)*.82);
  return [x*sin(t),h,z*cos(t)];
 };
 strip(m,18,sash,earth,LEATHER);
 for(const d of [-1,1])strip(m,18,(u,k)=>shift(sash(u,d*.85+k*.069),0,0,.0013),gold,METAL);
 for(let i=0;i<4;i++)jewel(m,shift(sash(.18+i*.207,0),0,0,.0016),.0085,.009,.004,true);
 for(const s of [-1,1])for(let i=0;i<18;i++){
  const k=.054*i;
  strip(m,1,(u,v)=>shift(sash(k+u*.026,s*.631+v*.056),0,0,.002),'d09454',CLOTH);
 }
 if(globalThis.document?.documentElement?.dataset?.edition==='v3'){
  sunClasp(m,[.111,.321,.146],.042,.56,.34);
  sunClasp(m,[-.112,.32,.151],.029,-.32,.39,true);
 }else{
  cabochon(m,[.117,.321,.14],.042);
  cabochon(m,[-.138,.32,.151],.029,'ba3415');
 }
 // A hand-stitched satchel with a folded flap closing on a brass tongue.
 m.lathe([.159,.006,.02],[[-.082,.04,.056],[-.066,.061,.079],[.01,.058,.071],[.041,.033,.062]],earth,LEATHER,12);
 m.lathe([.159,.008,.024],[[-.039,.06,.073],[-.028,.065,.079],[.017,.06,.076],[.049,.021,.051]],i=>i===0?'a66037':leather,LEATHER,12);
 const flap=(x,v,h=0)=>[.164+.056*x,.032-.084*v+.026*x*x*v,.103-.042*x*x+.006*sin(PI*v)+h];
 for(let i=0;i<4;i++)strip(m,14,(u,k)=>flap(2*u-1,(i+.5+.5*k)/4),'703220',LEATHER);
 for(let i=0;i<16;i++)strip(m,1,(u,k)=>flap(-.967+.124*i+.066*u,.883+.023*k,.0017),'dfad67',CLOTH);
 jewel(m,flap(0,.659,.001),.014,.016,.005,true);
}
export function pauldron(m,s){
 const shield=s<0,q=shield?1.06:.93;
 // Overlapping rolled lames and a shallow upper cop, cut back toward the armpit.
 for(let j=0;j<3;j++){
  const y=-.102+j*.048,r=.095-.006*j;
  const levels=[[-.032,r,r+.012],[-.026,r+.003,r+.014],[-.018,r,r+.012],[.018,r-.003,r+.008],[.041,r-.019,r-.009]];
  const first=m.tags.length;
  const rows=m.lathe([s*.022,y,0],levels,i=>[brass,gold,j===0?'233449':indigo,'364760'][i],METAL,16,0,.48,(v,a)=>[v[0]*q,v[1]-.016*s*sin(a)+.045*Math.max(0,-s*sin(a)),v[2]*q]);
  m.tags.fill(STEEL,first+2*16*6,first+4*16*6);
  const band=k=>rows[2].map((p,i)=>shift(lerp(p,rows[3][i],k),.0014*sin(i*PI/8),0,.0014*cos(i*PI/8)));
  m.join(band(.071),band(.14),j%2?gold:'976438',METAL);
  if(j===0){
   // Alternating leaf tips are chased into the outermost rolled lame.
   const edge=band(.17),upper=band(.68);
   for(let i=0;i<8;i++){
    const k=(i+(s>0?0:8)),n=(k+1)%16;
    m.tri(lerp(edge[k],edge[n],.167),lerp(edge[k],edge[n],.833),
          lerp(upper[k],upper[n],.5),i%2?'54788a':'345c77',ENAMEL);
   }
  }
  for(let i=-1;i<=1;i++){
   const t=i*.81+s*PI/2;
   m.oval([s*.022+q*r*sin(t),y-.021-s*.016*sin(t),q*(r+.013)*cos(t)],[.005,.005,.005],gilt,METAL,5,3);
  }
 }
 const first=m.tags.length;
 m.lathe([s*.021,.014,0],[[-.023,.098,.105],[-.018,.1,.107],[-.01,.096,.104],[.024,.088,.096],[.059,.063,.071],[.069,.029,.031]],i=>[brass,gold,'293b52','314558',brass][i],METAL,18,0,.65,(v,a)=>[q*v[0],v[1]-.028*s*sin(a),q*v[2]]);
 m.tags.fill(STEEL,first+2*18*6,first+4*18*6);
 for(let i=-3;i<=3;i++){
  const t=i*.37+PI*.5*s;
  const p=(d,u,r)=>[s*.021+q*r*sin(t+d),.014-.028*s*sin(t+d)+u,q*(r+.009)*cos(t+d)];
  const a=p(-.136,.022,.094),b=p(.136,.022,.094),top=p(0,.054,.072),tip=p(0,-.004,.098);
  facet(m,tip,a,top,b,p(0,.024,.099),i%2?brass:gold,gold,i%2?gold:gilt);
  const point=p(0,.017,.101);
  m.tri(p(-.067,.026,.097),p(.067,.026,.097),point,i%2?indigo:'226673',ENAMEL);
 }
 // Two narrow sleeve wraps show between the plates and the hinged elbow.
 for(const y of [-.181,-.166])m.lathe(zero,[[y,.058],[y+.008,.059]],
  y<-.18?brass:earth,y<-.18?METAL:LEATHER,12,0,0,(p,t)=>shift(p,0,.007*s*sin(t)),false);
}
export function glove(m,s){
 m.oval([0,0,0],[.048,.06,.042],leather,LEATHER,10,5);
 for(let i=0;i<4;i++){
  const y=.035-.022*i;
  const path=[[s*.015,y,-.036],[s*.038,y,-.01],[s*.034,y,.023],[s*.012,y,.033],[-s*.016,y,.028]];
  m.tube(path,[.015,.014,.013,.011,.01],i%2?'77432c':'683320',LEATHER,7);
  m.tube(path.slice(0,3),[.017,.016,.014],i===0?brass:'657280',i===0?METAL:STEEL,6);
 }
 m.tube([[-s*.031,.035,-.028],[-s*.04,.036,.009],[-s*.016,.02,.033],[-s*.002,.002,.032]],[.018,.018,.016,.011],earth,LEATHER,7);
}
export function scarf(m,index){
 const P=(t,k)=>{
  const v=t*(1-(.03+.072*(1-Math.abs(k)))*t*t);
  const c=Math.sin(v*6.7+.9*index);
  const h=(.034+.016*c+.017*v)*(1-.32*smooth(.78,1,t));
  return [-.057-.204*v-.162*v*sin(5.2*v+index)+h*k*sin(v*8+index),.411+.054*c-.096*v+.074*v*sin(v*6.8+1.6)-index*(.044+.119*v)+k*h*cos(v*5.2+index*.93),-.063-v*(index?.82:1.04)+.02*c*k];
 };
 const widths=[-1,-.881,-.824,-.667,-.34,0,.34,.666,.867,.922,1];
 const colors=['8a1b13',gold,'991d10','bc250d','d02511','e92d12','c6230b','d52613','f49a47','932111'];
 for(let i=0;i<colors.length;i++){
  const trim=i===1||i===8;
  strip(m,26,(u,v)=>P(u,widths[v<0?i:i+1]),colors[i],trim?METAL:i===5?BROCADE:CLOTH);
 }
}
export function surcoat(m,royal=false){
 const P=(t,k)=>{
  const u=t*2-1;
  return [.14*u+k*(.186*u-.079)+.034*sin(4*t+k*2)*k,.391-.783*k+.059*k*Math.cos(t*PI*3.4)+.036*k*u,-.127-.28*k*k-.126*k+.018*u*u+.032*sin(t*29+k*1.7)*(k+.212)];
 };
 // The top edge turns back towards the shoulder seam and sits below the
 // collar. Fold the selvedge into the geometry on both visible sides.
 strip(m,36,(u,v)=>v===1?P(u,0):shift(P(u,0),0,.003,.055),'caab72',CLOTH);
 for(let i=0;i<36;i++)for(let j=0;j<26;j++){
  const u=i/36,k=j/26;
  const mat=i===0||i===35||j===25||j===23||j===2;
  const cloth=royal?(i%9<=2?'881624':'b7271e'):(i%9<=2?'d4b989':ivory);
  const c=mat?(j===25?gold:'be8c47'):j===24||j===1?'8d271a':cloth;
  // The V4 goldwork has a single continuous pattern over all the pleats.
  const uv=royal&&!mat?[[8+u,k],[8+u+1/36,k],[8+u+1/36,k+1/26],[8+u,k+1/26]]:null;
  m.quad(P(u,k),P(u+1/36,k),P(u+1/36,k+1/26),P(u,k+1/26),c,mat?METAL:BROCADE,null,uv);
 }
 const sew=embroidery(m,36,26,P);
 for(let i=1;i<12;i++){
  const p=(x,y)=>[(i+x)/12,(22+y)/26];
  sew([p(-.35,0),p(0,-1),p(.35,0),p(0,1)],brass);
  sew([p(-.19,0),p(0,-.51),p(.19,0),p(0,.51)],i%2?'872619':indigo,.0026,ENAMEL);
 }
 // A three-bud reed picked out in old gold, shaded in red madder.
 const reed=(x,y)=>[.5+.221*x,.719-y*.405];
 sew([reed(0,-.135),reed(-.06,.21),reed(0,.935),reed(.06,.21)],brass);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const y=.187*i,tip=reed(s*(.94-i*.133),y+.33);
  const stem=reed(0,y),rib=reed(s*.489,y+.134);
  sew([stem,reed(s*.196,y+.157),tip,rib],gold);
  sew([stem,rib,tip,reed(s*.505,y+.052)],'8e361f');
 }
 sew([reed(0,.535),reed(.258,.789),reed(0,1.136),reed(-.258,.789)],brass,.0025);
 sew([reed(0,.655),reed(.149,.789),reed(0,1.031),reed(-.149,.789)],'a73520',.0036,CLOTH);
}
