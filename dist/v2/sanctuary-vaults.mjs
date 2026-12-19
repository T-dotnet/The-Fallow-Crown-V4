// The Sunken Choir. Stone courses, gilded archivolts, bronze votive bell.
import {Forge,PI,TAU,sin,cos,rng,shift,arc,tint,METAL,MOSAIC,GLAZE,WOOD,gold,gilt,brass} from '../shrine/forge.mjs';

const bone=['ead8b8','ccc0b3','c7b9af','e5cbaa','cab4a9','d3c7b9','a89b94'];
const blue='12315a',lapis='184969',patina='24616c',dark='312336';
const polar=(p,r,a,z=0)=>shift(p,r*cos(a),r*sin(a),z);
function rosette(m,p,w,N=8,c=gold){
 for(let i=0;i<N;i++){
  const t=TAU*i/N,r=w*(i%2?.63:1);
  m.quad(p,polar(p,r*.44,t-.26),polar(p,r,t),polar(p,r*.44,t+.26),i%2?c:gilt,METAL);
 }
}
function arcCourse(m,p,r,w,d,count,color,mat=0){
 for(let i=0;i<count;i++){
  const a=PI*(i+.022)/count,b=PI*(i+.978)/count;
  const c=typeof color==='string'?color:color(i);
  const pts=dz=>[polar(p,r,a,dz),polar(p,r+w,a,dz),polar(p,r+w,b,dz),polar(p,r,b,dz)];
  const near=pts(0),far=pts(-d);
  m.join(near,far,tint(c,.73),mat);m.quad(...near,c,mat);m.quad(...far.reverse(),c,mat);
 }
}
export function arch(m,R,p,r,w=.34){
 const n=2*Math.ceil(6*r)+1;
 const P=dz=>shift(p,0,0,dz);
 arcCourse(m,P(.265),r,w,.53,n,()=>R.pick(bone));
 arcCourse(m,P(.297),r+w*.29,w*.595,.037,n,()=>R.pick([lapis,blue,blue,blue,'15384a']),GLAZE);
 arcCourse(m,P(.31),r+w*.19,w*.1,.052,n,gold,METAL);
 arcCourse(m,P(.31),r+w*.87,w*.05,.058,n,gilt,METAL);
 const e=r+w*.575;
 for(let i=0;i<n;i++){
  const t=PI*(i+.5)/n;
  const q=(a,r)=>polar(P(.30),r,t+a);
  const k=.48*PI/n;
  for(const s of [-1,1]){
   const u=s*.2*w;
   m.quad(q(-k,e),q(0,e+u),q(0,e+u*.72),q(-k*.86,e),gold,METAL);
   m.quad(q(k,e),q(0,e+u),q(0,e+u*.72),q(k*.86,e),gold,METAL);
  }
  rosette(m,q(0,e),w*.135);
 }
 const top=polar(P(.317),r+w*.49,PI*.5);
 m.panel([[0,-.196],[.16,-.024],[.217,.244],[-.217,.244],[-.16,-.024]].map(([x,y])=>shift(top,x,y)),gold,METAL,.55,brass);
 m.ring(shift(top,0,.03,.004),.105,.13,gilt,METAL,18,'xy');
 m.ring(shift(top,0,.03,.003),0,.105,'8e1e17',GLAZE,20,'xy');
 rosette(m,shift(top,0,.03,.007),.09);
}
export function pillar(m,R,p,h,r=.214){
 const y=t=>shift(p,0,t);
 const w=r*3.1;
 m.box(y(.118),[w,.233,w],R.pick(bone));
 m.box(y(h-.069),[w,.138,w],R.pick(bone));
 m.lathe(p,[[.238,1.42*r],[.313,1.33*r],[.371,r],[h-.4,r*.86],[h-.3,r*1.29],[h-.14,r*1.5]],
  i=>i===2?R.pick([bone[0],bone[0],bone[5],bone[2]]):R.pick(bone),0,12,PI/12);
 for(const [a,b,x] of [[.34,.403,1.13],[h-.397,h-.35,1],[h-.324,h-.17,1.27],[h-.159,h-.133,1.48]]){
  m.lathe(p,[[a,x*r],[b,x*r]],gold,METAL,12,PI/12,0,null,false);
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  const b=arc(p,a,r*.98,.413),t=arc(p,a,r*.85,h-.4);
  m.rod(b,t,.018,.014,i%4?brass:gold,METAL,4,false);
  const q=arc(p,a,r*1.27,h-.25);
  m.oval(q,[.034,.093,.034],i%2?gilt:blue,i%2?METAL:GLAZE,6,3);
 }
 for(const side of [-1,1]){
  const z=side;
  const a=r*.93;
  m.quad(shift(p,-a*.34,.422,z*r*.979),shift(p,a*.34,.422,z*r*.979),shift(p,a*.31,h-.4,z*r*.86),shift(p,-a*.31,h-.4,z*r*.86),blue,GLAZE);
  for(let i=0;i<6;i++)rosette(m,shift(p,0,.52+(h-.98)*i/5,z*r*(.988-i*.021)),.051);
 }
}
export function westWall(){
 const m=new Forge(),R=rng(420);
 const feet=[-6.57,-4.22,-1.55,1.55,4.22,6.57];
 for(let i=-8;i<=8;i++){
  const x=i*.8;
  m.box([x,.32,0],[.797,1.833,1.36],R.pick(bone));
  m.box([x,1.128,.054],[.802,.159,1.42],R.pick(bone));
 }
 const y=3.54;
 for(let i=0;i<feet.length;i++){
  const x=feet[i],inside=i===2||i===3;
  pillar(m,R,[x,1.24,0],y-1.24,inside?.24:.207);
  if(i>0&&i<feet.length-1)heavens(m,R,x,4.783);
  if(i){
   const b=feet[i-1];
   arch(m,R,[(x+b)/2,y,0],(x-b)/2-.212,.425);
   spandrel(m,R,(x+b)*.5,(x-b)*.5,y,5.451);
  }
 }
 m.box([0,5.452,0],[13.288,.114,.521],bone[4]);
 m.box([0,5.519,0],[13.414,.066,.661],gold,METAL);
 for(let i=-11;i<=11;i++){
  const x=i*.584;
  m.box([x,5.623,0],[.579,.147,.697],R.pick(bone));
  m.box([x,5.349,.269],[.178,.134,.118],R.pick(bone));
  if(i%2===0)m.box([x,5.356,.331],[.091,.081,.013],gold,METAL);
 }
 return m;
}
export function iconHouse(){
 const m=new Forge(),R=rng(319),y=.62,r=1.255,top=3.05;
 for(let i=-2;i<=2;i++)m.box([i*.74,.08,-.09],[.737,1,1.75],R.pick(bone));
 m.box([0,y-.037,-.09],[3.83,.07,1.8],R.pick(bone));
 arch(m,R,[0,top,0],r,.49);
 for(const s of [-1,1]){
  pillar(m,R,[s*(r+.194),y,0],top-y,.202);
  m.box([s*1.47,(top+y)/2,-.408],[.582,top-y,.574],blue,GLAZE);
 }
 const a=r-.012;
 const points=[[-a,y,-.09],[a,y,-.09]];
 for(let i=0;i<=32;i++)points.push(polar([0,top,-.09],a,PI*i/32));
 m.panel(points,blue,GLAZE,.652,dark);
 return m;
}
export function iconPainting(){
 const m=new Forge(),p=[0,3.05,-.077],r=1.241,b=.68,h=3.05+r-b;
 const uv=([x,y])=>[.5+x/(r*2),(y-b)/h];
 for(let i=0;i<40;i++){
  const l=PI*i/40,s=PI*(i+1)/40;
  const a=polar(p,r,l),d=polar(p,r,s);
  const corners=[a,d,[d[0],b,p[2]],[a[0],b,p[2]]];
  m.quad(...corners,gilt,MOSAIC,null,corners.map(uv));
 }
 return m;
}
export function greatBell(){
 const m=new Forge(),p=[0,0,0];
 // The lip turns back into a hollow throat rather than a solid bell-shaped cap.
 const bronze='986236';
 const profile=[[-1.533,.77],[-1.466,.8],[-1.39,.781],[-1.347,.709],[-1.231,.662],[-1.03,.582],[-.722,.52],[-.437,.478],[-.333,.486],[-.278,.439],[-.22,.31],[-.178,.097],[-.17,.064]];
 m.lathe(p,profile,(i,j)=>[0,2,7,9].includes(i)?gold:i===6||i===5?j%3?'62412b':'7c5130':bronze,METAL,40,0,.265,null,false);
 m.ring([0,-1.532,0],.693,.769,gold,METAL,40);
 m.lathe(p,[[-1.519,.694],[-1.36,.636],[-1.13,.572],[-.68,.445],[-.41,.295],[-.304,.1]],'241720',GLAZE,36,0,0,null,false);
 for(const [y,r,d] of [[-1.52,.782,.019],[-1.418,.797,.021],[-1.36,.726,.018],[-1.25,.676,.017],[-1.218,.664,.016],[-.495,.497,.019],[-.457,.494,.013],[-.361,.496,.022]]){
  m.lathe(p,[[y-d,r-.013],[y,r],[y+d,r-.023]],gilt,METAL,40,0,0,null,false);
 }
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  const P=(u,y,r)=>arc(p,a+u,r,y);
  const sigil=P(0,-.651,.52);
  m.tube(Array.from({length:15},(_,j)=>P(.186*cos(j*TAU/14),-.651+.117*sin(j*TAU/14),.519-.018*sin(j*TAU/14))),.009,gold,METAL,4);
  m.oval(sigil,[.058,.09,.058],gold,METAL,7,3);
  const v=(u,y,r)=>P(u,y,r);
  m.quad(v(-.05,-.734,.533),v(-.192,-1.175,.663),v(.192,-1.175,.663),v(.05,-.734,.533),i%2?lapis:dark,GLAZE);
  for(const side of [-1,1])m.tube([v(.05*side,-.735,.533),v(.094*side,-.963,.593),v(.191*side,-1.174,.663)],.011,gold,METAL,4);
  m.rod(v(0,-1.172,.661),v(0,-.764,.541),.022,.016,gold,METAL,4,false);
  m.rod(v(-.089,-.852,.579),v(.089,-.852,.579),.016,.016,gold,METAL,4,false);
 }
 for(let i=-1;i<=1;i++)m.tube(Array.from({length:10},(_,j)=>[i*.13,-.206+.203*sin(PI*j/9),.145*cos(PI*j/9)]),.031,brass,METAL,5);
 return m;
}
export function clapper(){
 const m=new Forge();
 m.lathe([0,0,0],[[-1.48,.038],[-1.449,.061],[-1.426,.055],[-1.38,.047],[-1.35,.098],[-1.272,.121],
  [-1.183,.074],[-1.117,.05],[0,.032]],i=>i===2||i===6?gold:brass,METAL,14);
 return m;
}
export function beam(){
 const m=new Forge();
 m.box([0,0,0],[2.67,.152,.19],'613923',WOOD);
 for(let i=-3;i<=3;i++)m.box([i*.414,0,0],[.065,.233,.247],i?dark:gold,METAL);
 m.rod([0,.086,0],[0,.68,0],.082,.071,brass,METAL,8);
 return m;
}

// Inlaid stars in the space between neighbouring archivolts.
// They are cut back behind the keyed stones of the arch itself.
function spandrel(m,R,x,r,spring,crown){
 const n=28;
 for(let i=0;i<n;i++){
  const arcAt=(i,z)=>[x+r*cos(PI*i/n),spring+r*sin(PI*i/n),z];
  const a=arcAt(i,.211),b=arcAt(i+1,.211);
  const c=[b[0],crown,.211],d=[a[0],crown,.211];
  m.quad(a,b,c,d,R.pick([blue,blue,lapis,'1b4357']),GLAZE);
  m.quad(...[a,b,c,d].reverse().map(v=>shift(v,0,0,-.418)),R.pick(bone));
  m.quad(a,b,arcAt(i+1,-.207),arcAt(i,-.207),brass);
 }
}
function heavens(m,R,x,y){
 const p=[x,y,.246];
 const P=(u,v,z=.014)=>shift(p,u,v,z);
 for(const [a,b,c,z] of [[.301,.319,brass,.012],[.259,.278,gold,.013],[.176,.192,gilt,.015],[0,.171,'742720',.019]]){
  m.ring(P(0,0,z),a,b,c,b===.171?GLAZE:METAL,28,'xy');
 }
 for(let i=0;i<20;i++){
  const a=i*TAU/20;
  m.quad(polar(P(0,0),.186,a),polar(P(0,0),.21,a+.092),polar(P(0,0),.252,a),polar(P(0,0),.21,a-.092),i%2?gilt:gold,METAL);
 }
 rosette(m,P(0,0,.022),.141);
 for(const target of [-1,1]){
  const branch=Array.from({length:11},(_,i)=>{
   const a=PI*i/10;
   return P(.313*target*(1+i/10),.178*sin(a)+i*.017,.012);
  });
  m.tube(branch,.012,brass,METAL,4);
  for(let i=1;i<10;i+=2){
   const u=target*.034;
   m.quad(branch[i],shift(branch[i],u,.041),shift(branch[i],u*2,.115),shift(branch[i],-u,.068),gold,METAL);
  }
  const lower=Array.from({length:10},(_,i)=>P(.18*target*sin(PI*i/10),-.322-i*.064,.016));
  m.tube(lower,.009,gold,METAL,4);
 }
 rosette(m,P(0,-.545),.085);
}
