// Local coordinates for the five river chapters. The camera faces the positive
// Z side of each shrine. A plinth, slab or rock is placed by its top face.
import {Forge,PI,TAU,sin,cos,min,max,rgb,tint,blend,add,sub,mul,lerp,shift,spin,arc,unit,cross,up,
 STONE,METAL,WOOD,GLOW,CLOTH,GLAZE,LEAF,ivory,gilt,gold,brass,ink} from './forge.mjs';
import {leaf} from './garden.mjs';
import {BROCADE} from './materials.mjs';
import {embroidery} from './embroidery.mjs';

export const chalk=['968677','b49976','c6b08b','ac957e','dbcaab','85776f'];
export const basalt=['303442','484a57','39404f','433940','5c5350','312e36'];
export const oak=['613825','88482d','815033','5c392b','713522','915538'];
export const copper=['6d4931','984d2b','c67032','b97c37','cb8d50'];
export const flowers=['8c171a','da3321','bb2316','bc3710','fc8d1d','d84b19','ffa828'];
export const local=(p,yaw=0)=>(x=0,y=0,z=0)=>add(p,spin([x,y,z],yaw));
export const ray=(p,r,a,z=0)=>shift(p,cos(a)*r,sin(a)*r,z);
export const strut=(m,p,q,w,c=brass,mat=METAL,n=5)=>m.rod(p,q,w,w,c,mat,n,false);
export const stamp=(m,p,yaw,size,make)=>{
 const sub=new Forge();make(sub);m.stamp(sub,p,yaw,size);
};

// Angular broken corners, a pale edge on dressed stone and oiled end grain on timber.
export function slab(m,r,p,w,d,h,c,yaw=0,chip=.069,mat=STONE){
 const x=w*.5,z=d*.5,o=()=>min(chip,x*.35,z*.35)*r(.52,1.31);
 const path=[[-x,-z+o()],[-x,z-o()],[-x+o(),z],[x-o(),z],[x,z-o()],[x,-z+o()],[x-o(),-z],[-x+o(),-z]];
 const P=local(p,yaw),face=(k,h)=>path.map(([a,b])=>P(a*k,h,b*k));
 const lip=chip>=.048&&w>.54&&d>.54;
 const t=face(lip?.969:1,0),b=lip?face(1,-min(h*.28,.026)):t;
 m.fan(t,c,mat);
 if(lip)m.join(t,b,tint(c,1.26),mat);
 m.join(b,face(.986,-h),tint(c,.73),mat);
}
// Rimeway's moving spans use one glaze panel per grid square. Without
// these coordinates fitPanels pairs the fan triangles into four panels
// and the bevel cuts across the ice. Keep the lip and sides separate.
export function iceSlab(m,r,p,w,d,h,c,chip){
 const start=m.tags.length;
 slab(m,r,p,w,d,h,c,0,chip,GLAZE);
 for(let i=start;i<m.tags.length;i++){
  if(m.norm[3*i+1]<.999)continue;
  // One pace in 64ths, with 1/16 reserved at each end of the range.
  m.uv[2*i]=-64.5-.875*(m.pos[3*i]-p[0]);
  m.uv[2*i+1]=-64.5-.875*(m.pos[3*i+2]-p[2]);
 }
}
// Northern flagstones and the granary use a second, local brush plane.
// Store only the dressed face, so the wear follows the actual bevel and
// props, steps and bridge timbers keep their original UVs. No overlay to
// sort, shadow or cut on inspection.
export function dressFace(m,start,p){
 for(let i=start;i<m.tags.length;i++){
  if(m.tags[i]!==STONE||m.norm[3*i+1]<.999)continue;
  m.uv[2*i]=2+m.pos[3*i]-p[0];
  m.uv[2*i+1]=2+m.pos[3*i+2]-p[2];
 }
}
export function crag(m,r,p,w,d,h,c,moss=false){
 const n=7,a=r(0,.84),k=min(h*.29,w*.114);
 const path=Array.from({length:n},(_,i)=>{
  const u=a+i*TAU/n+r(-.118,.118);
  return [w*r(.422,.562)*cos(u),r(-k*.41,k*.41),d*r(.427,.563)*sin(u)];
 });
 const face=(s,y)=>path.map(([x,v,z])=>shift(p,x*s,v+y,z*s));
 const lid=face(.857,0),lip=face(1,-k),base=face(.89,-h);
 m.fan(lid,moss?blend(c,'8b8031',.58):c);
 m.join(lid,lip,i=>tint(c,i%3===0?.81:1.04));
 m.join(lip,base,()=>tint(c,r(.51,.81)));
}
export function tassels(m,r,p,h,colors=flowers,n=4,yaw=0){
 const P=local(p,yaw);
 for(let i=0;i<n;i++){
  const x=r(-.16,.16),v=r(.37,1)*h,w=r(-.12,.12);
  const a=P(x,.03),b=P(x+w,-v,.07);
  strut(m,a,b,.006,'6f4a1f',WOOD,3);
  const count=Math.ceil(v*9);
  for(let j=0;j<count;j++){
   const root=lerp(a,b,j/count);
   leaf(m,root,shift(root,r(-.091,.089),r(-.174,-.065),r(.022,.086)),r(.02,.049),r(-2,2),r.pick(colors));
  }
 }
}
export function rush(m,r,p,h,n=13,green=false){
 for(let i=0;i<n;i++){
  const a=r(0,TAU),foot=arc(p,a,r(.016,.143)),tip=arc(foot,a,r(.018,.213),h*r(.48,1.08));
  const mid=arc(lerp(foot,tip,.6),a,-.04,.028);
  const c=r.pick(green?['68742b','909348','447244','336543','85753e']:['b88c3e','95612c','925027','d9973e','704426']);
  const pair=(q,w)=>[arc(q,a+PI/2,w),arc(q,a-PI/2,w)];
  const [l,h1]=pair(mid,.008);
  m.quad(...pair(foot,.014),h1,l,c,LEAF);
  m.tri(l,h1,tip,tint(c,1.22),LEAF);
  if(!green&&i%4===0)m.rod(lerp(mid,tip,.77),shift(tip,0,.053),.019,.011,'f3aa43',CLOTH,4,false);
 }
}
export function lily(m,r,p,scale=1){
 const n=8,a=r(0,TAU),c=r.pick(['40644b','256144','2a5154','176441','596536']);
 for(let i=1;i<n;i++){
  const u=a+i*TAU/n;
  m.tri(p,arc(p,u,scale,.009),arc(p,u+TAU/n,scale,.009),tint(c,i%3?.87:1.13),GLAZE);
 }
 if(r()<.68)return;
 for(let j=0;j<7;j++){
  const t=a+j*TAU/7;
  m.quad(shift(p,0,.017),arc(p,t-.68,.18*scale,.069),arc(p,t,.43*scale,.122),arc(p,t+.68,.18*scale,.069),j%2?'f6ba8e':'e57161',CLOTH);
 }
}
export function arch(m,r,p,ri,ro,a,b,d,colors=chalk,mat=STONE,n=13){
 for(let i=0;i<n;i++){
  const t=a+(b-a)*(i+.012)/n,u=a+(b-a)*(i+.988)/n;
  const section=z=>[ray(p,ri,t,z),ray(p,ro,t,z),ray(p,ro,u,z),ray(p,ri,u,z)];
  const f=section(0),back=section(-d),c=Array.isArray(colors)?r.pick(colors):colors;
  m.quad(...f,c,mat);m.join(f,back,tint(c,.8),mat);m.quad(...back.reverse(),tint(c,.76),mat);
 }
}
export function pillar(m,r,p,h,w,colors=chalk,broken=false){
 const top=shift(p,0,h),a=r.pick(colors),b=r.pick(colors);
 // Preserve both the silhouette of the cap and the original local stone
 // colours. The same template is cut in pale salt, chalk and dark basalt.
 const square=(q,profile,tones)=>m.lathe(q,profile.map(([y,k])=>[y,k*w*Math.SQRT2]),
  j=>tones[j],STONE,4,PI/4);
 square(p,[[-.001,1.35],[.082,1.35],[.101,1.229],[.115,1.236],[.119,1.186]],
  [b,blend(a,ivory,.28),tint(b,.67),b]);
 if(broken){
  // The fragment has no capital. Keep the ten seeded clefts at its break.
  m.lathe(p,[[.114,1.29*w],[.169,w*1.14],[.219,w],[h,w*.853]],(j,i)=>j===1?brass:i%2?a:tint(a,.886),STONE,10,0,.21,
   (q,t,i,j)=>j===3?shift(q,0,w*(cos(t+.37)*.87+r(-.33,.33))):q);
  return;
 }
 // Cut channels into the shaft between the lower and upper collars.
 m.lathe(p,[[.108,w*1.29],[.15,w*1.26],[.18,w*1.08],[.212,w*.963]],j=>[b,a,tint(a,.72)][j],STONE,10,0,0,null,false);
 m.lathe(p,[[.169,1.135*w],[.184,1.158*w],[.202,1.034*w]],j=>j?gold:brass,METAL,10,0,0,null,false);
 const flute=(y,d)=>Array.from({length:24},(_,j)=>arc(p,TAU*j/24,w*d*(j%3===1?.848:1),y));
 m.join(flute(.195,1),flute(h-.166,.853),j=>j%3===0?tint(a,.82):a,STONE);
 m.lathe(top,[[-.183,w],[-.148,w*1.139],[-.077,w*1.277],[-.062,w*1.341]],
  j=>j===1?tint(a,.69):b,STONE,8,0,0,null,false);
 for(let i=0;i<8;i++){
  const at=(d,u,r)=>arc(top,PI*i/4+d,w*r,u);
  const base=at(0,-.157,1.141),tip=at(0,-.062,1.42),vein=at(0,-.098,1.385);
  for(const s of [-1,1]){
   const edge=at(s*.277,-.101,1.237);
   m.tri(base,edge,vein,s<0?a:blend(a,b,.61));
   m.tri(edge,tip,vein,i%2?blend(a,ivory,.28):b);
  }
 }
 m.lathe(top,[[-.177,w*.971],[-.168,w*1.12],[-.149,w*1.132]],j=>j?gold:brass,METAL,8,0,0,null,false);
 square(top,[[-.075,1.345],[-.059,1.48],[-.023,1.5],[.003,1.4]],[tint(b,.7),b,blend(b,ivory,.29)]);
}
export function crown(m,p,size,c=gilt,mat=METAL){
 const P=(x,y)=>shift(p,size*x,size*y);
 for(const d of [-1,1]){
  m.quad(P(0,.047),P(d*.36,.047),P(d*.404,.18),P(0,.18),c,mat);
  m.tri(P(0,.161),P(d*.264,.161),P(0,.635),c,mat);
  m.tri(P(d*.124,.16),P(d*.407,.16),P(d*.544,.47),c,mat);
  m.quad(P(d*.239,.403),P(d*.311,.485),P(d*.238,.586),P(d*.166,.485),c,mat);
 }
}
export function star(m,p,size,c=gilt,n=8,plane='xy',mat=METAL){
 const P=(t,d)=>plane==='xy'?ray(p,size*d,t):arc(p,t,size*d);
 for(let i=0;i<n;i++){
  const a=TAU*i/n,b=PI/n;
  m.quad(p,P(a-b,.293),P(a,i%2?.661:1),P(a+b,.293),c,mat);
 }
}
export function inlay(m,p,color,light,kind){
 const P=y=>shift(p,0,y);
 m.ring(P(.013),.002,.423,ink,GLAZE,28);
 for(const [a,b,y,c,mat] of [[.402,.421,.015,gold,METAL],[.335,.348,.016,color,GLAZE],[.09,.1,.019,gilt,METAL]])
  m.ring(P(y),a,b,c,mat,28);
 for(let j=0;j<12;j++){
  const t=j*TAU/12;
  m.quad(arc(p,t,.296,.019),arc(p,t-.083,.37,.019),arc(p,t,.409,.019),arc(p,t+.083,.37,.019),j%2?color:gold,METAL);
 }
 if(kind==='+'){
  m.box(P(.025),[.384,.01,.111],light,GLOW,PI*.25);
  m.box(P(.025),[.111,.01,.384],light,GLOW,PI*.25);
 }else star(m,P(.022),.286,light,8,'xz',GLOW);
}
export function cord(m,a,b,w,sag,c='af8558',mat=WOOD){
 const curve=Array.from({length:11},(_,i)=>shift(lerp(a,b,i/10),0,-sin(i*PI*.1)*sag));
 m.tube(curve,w,c,mat,4);
}
export function pennon(m,r,p,h,yaw,color='b52e19'){
 const P=local(p,yaw);
 strut(m,p,P(0,h),.028,'694226',WOOD,6);
 strut(m,P(-.298,h-.052),P(.298,h-.052),.018,gold);
 m.rod(P(0,h-.031),P(0,h+.153),.069,.002,gilt,METAL,5);
 const fray=Array.from({length:9},()=>r(.01,.162));
 // Stitch in local coordinates so every crown follows its own rippling
 // banner, even when the flag and its supporting pier are rotated separately.
 stamp(m,P(0,h),yaw,1,t=>{
  const f=(i,j)=>[.062*(i-4)+.158*j*j,-.068-j*.95-(j===1?fray[i]:0),
   .014+min(1,.08+4*j)*(.044*sin(i*.88-5*j)+.033)+j*j*.063];
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const a=j/8,b=(j+1)/8,trim=i===0||i===7;
   t.quad(f(i,a),f(i+1,a),f(i+1,b),f(i,b),trim?gold:j===1||j===6?tint(color,.73):color,trim?CLOTH:BROCADE);
  }
  const sew=embroidery(t,8,8,(x,y)=>f(x*8,y));
  const stitch=(poly,c)=>{
   sew(poly,c,-.0028);
   sew(poly,tint(c,.73),.0028,CLOTH);
  };
  stitch([[.258,.549],[.742,.549],[.718,.596],[.282,.596]],gilt);
  stitch([[.5,.605],[.546,.642],[.5,.683],[.454,.642]],gold);
  for(const s of [-1,1]){
   const side=(poly,c)=>stitch(poly.map(([u,v])=>[.5+s*u,v]),c);
   // Three crown points and two hanging drops. Leave a dark thread
   // between the band and the points instead of coplanar overlap.
   side([[0,.395],[.151,.539],[0,.539]],s<0?gilt:gold);
   side([[.151,.539],[.329,.462],[.243,.539]],gilt);
   side([[.107,.419],[.147,.391],[.188,.42],[.145,.446]],gold);
   side([[.357,.096],[.369,.096],[.369,.829],[.357,.829]],brass);
   for(const y of [.158,.785])side([[.219,y],[.271,y-.028],[.335,y],[.271,y+.028]],gold);
   const x=s*.188;
   t.rod([x,-.097,.017],[x,-.033,.012],.016,.016,brass,METAL,5);
  }
 });
}
export function chain(m,a,b,w,c='8e7554'){
 const v=sub(b,a),d=unit(v),u=unit(cross(d,Math.abs(d[1])>.81?[0,0,1]:up));
 const n=max(1,Math.round(Math.hypot(...v)/(w*2.82))),depth=mul(d,Math.hypot(...v)/n*.74);
 for(let i=0;i<n;i++){
  const p=lerp(a,b,(i+.5)/n),e=mul(i%2?u:cross(d,u),w);
  const points=Array.from({length:9},(_,j)=>add(p,add(mul(depth,cos(j*PI/4)),mul(e,sin(j*PI/4)))));
  m.tube(points,w*.259,i%2?c:tint(c,.78),METAL,3);
 }
}
export function lantern(m,p,k=1,lit=true,polish='468999'){
 const P=(h,r=0,a=0)=>arc(p,a,r*k,h*k);
 const profile=q=>q.map(([y,w])=>[k*y,k*w]);
 const light=lit?'ffb441':'526070';
 m.lathe(p,profile([[0,.089],[.048,.164],[.099,.14],[.324,.138],[.391,.166],[.449,.071]]),
  j=>[gold,polish,light,polish,worn][j],METAL,6,PI/6);
 for(let i=0;i<6;i++){
  const a=(i+.5)*TAU/6,b=a+TAU/6;
  strut(m,P(.089,.138,a),P(.356,.138,a),.014*k,brass,METAL,4);
  m.quad(P(.107,.145,a),P(.299,.145,a),P(.299,.145,b),P(.107,.145,b),light,lit?GLOW:GLAZE);
 }
 m.rod(P(.42),P(.527),.037*k,.007*k,gilt,METAL,6);
}
const worn='b8853a';
