// The Last Key · lamellar coat, the officer's seal and the keys of office.
import {Forge,PI,TAU,sin,cos,rng,zero,shift,mix,tint,blend,smooth,
  METAL,GLAZE,CLOTH,SKIN} from './forge.mjs';
import {leaf,light,bole,black,blue,deep,hilite,red,darkRed,hide,sides,
  seal,star,lily,reflect,wire,line} from './foreshore-veyra-craft.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL} from './materials.mjs';

const skin='c97648',linen='f1dcb7',cord='e18937',lapis='15367f',blood='971522';
// Each individual lame has a bevel, a bottom lip and a punched gilt rivet.
function scales(m,surface,cols,rows,seed){
 const r=rng(seed);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const P=(u,v,d=0)=>surface((u+i)/cols,(v+j)/rows,d);
  const c=tint(j%2?lapis:blue,r(.864,1.177));
  const A=P(.027,.136,.004),B=P(.972,.136,.004),C=P(.967,.94,.001),D=P(.033,.94,.001);
  const a=P(.158,.008,.009),b=P(.84,.008,.009);
  m.quad(A,B,C,D,c,i%3?ENAMEL:STEEL);
  m.quad(A,a,b,B,i%3?hilite:leaf,METAL);
  m.quad(D,A,P(0,.122,.001),P(0,.927),deep,STEEL);
  m.quad(C,B,P(1,.123,.002),P(1,.951),i%4?blue:leaf,METAL);
  m.quad(P(.495,.183,.008),P(.358,.316,.008),P(.495,.46,.008),P(.636,.316,.008),light,METAL);
 }
}
// The paired muscles sweep from behind the ear to either side of the
// breastbone. Keep their underpainting continuous onto the moving jaw.
const muscle=(c,y)=>Math.exp(-(((c-.88+1.124*smooth(.481,.613,y))/.187)**2));
export function throatTone(x,y,z){
 const c=z/(Math.hypot(x,z)||1),side=1-c*c;
 const open=smooth(.571+.014*side,.532+.01*side,y);
 const hollow=muscle(c-.277,y),ridge=muscle(c,y);
 const skinLight=blend('5c201c',skin,.094+.46*open+.182*side);
 return tint(skinLight,.937+.041*c+.188*ridge-.118*hollow);
}
function neck(m){
 const rows=[[.438,.085,.066,0,.009],[.48,.073,.062,0,.011],[.511,.063,.058,0,.012],
  [.526,.059,.056,0,.013],[.535,.057,.055,0,.014],[.542,.056,.054,0,.015],
  [.549,.055,.0535,0,.015],[.555,.055,.0525,0,.015],[.562,.0555,.0515,0,.014],
  [.568,.056,.051,0,.014],[.574,.0565,.052,0,.014],[.58,.057,.053,0,.015],
  [.588,.0565,.054,0,.016],[.598,.055,.054,0,.017],[.625,.041,.04,0,.015]];
 const first=m.pos.length;
 m.lathe(zero,rows,skin,SKIN,32,0,.97,(v,a,i,j)=>{
  const y=rows[j][0],t=smooth(.445,.624,y),c=cos(a),lift=smooth(.19,.785,t);
  const tendon=(.0043*muscle(c,y)-.0014*muscle(c-.277,y))*sin(t*PI);
  return shift(v,tendon*sin(a),.006*(1-c)*lift,tendon*c);
 });
 for(let i=first;i<m.pos.length;i+=3){
  const colour=throatTone(m.pos[i],m.pos[i+1],m.pos[i+2]-.014);
  for(let k=0;k<3;k++)m.tone[i+k]=colour[k];
 }
 // A folded silk lining rises behind the ear. Drop its front so a bowed
 // chin still clears the gilt selvedge above the existing mantle.
 const fold=(a,t,r,d=0)=>{
  const c=cos(a),s=sin(a),wave=.0031*sin(2*a+.4)+.0017*sin(4*a+.8);
  const top=.563-.014*c-.0028*cos(2*a)+wave-.0067*Math.max(0,c)**3;
  const h=mix(.501-.009*c,top,t)+.0045*sin(PI*t)*sin(2*a-.92);
  const w=r+d+.0014*sin(9*a+t*4)+.0007*cos(16*a-5*t);
  return [w*s,h,.015+.925*w*c];
 };
 const folds=[
  [0,.087,darkRed],[.243,.089,blood],[.391,.086,'701326'],[.492,.075,'461425'],
  [.584,.071,'8c1524'],[.698,.076,'b6212a'],[.777,.074,darkRed],[.811,.069,'4c1322'],
  [.856,.065,blood],[.927,.067,leaf],[.955,.066,light],[.979,.064,'8f1b23'],
  [1,.06,'441320'],[.926,.049]
 ];
 const rings=folds.map(([t,r])=>line(32,u=>fold(TAU*u,t,r)));
 m.join(line(32,u=>fold(TAU*u,.107,.104)),rings[0],'531626',BROCADE,false);
 for(let i=1;i<rings.length;i++){
  const [,,c]=folds[i-1];
  m.join(rings[i-1],rings[i],c,c===leaf||c===light?METAL:BROCADE,false);
 }
 // Small running chevrons follow the lower turned edge. Their stitches
 // are part of the same mesh as the armour, even on the handheld rig.
 for(let i=-16;i<=16;i++){
  const a=.107*i;
  const stitch=(u,v)=>fold(a+.046*u,.691+.066*v,.076,.0012);
  for(const s of sides){
   m.quad(stitch(0,.51),stitch(s,-.84),stitch(s,-.32),stitch(0,1),i%4?leaf:light,METAL);
  }
 }
}
function coat(m){
 const rows=[[.016,.172,.131],[.088,.143,.112],[.156,.136,.112],[.218,.142,.126],
  [.277,.158,.146],[.337,.179,.159],[.395,.187,.134],[.456,.172,.113],[.501,.104,.074]];
 m.lathe(zero,rows,'111c40',GLAZE,28,0,.79);
 const p=(u,v,d=0)=>{
  const t=u*TAU,a=v*(rows.length-1),i=Math.min(Math.floor(a),rows.length-2);
  const at=k=>mix(rows[i][k],rows[i+1][k],a-i);
  return [(at(1)+.009+d)*sin(t),at(0)-.014*cos(t),(at(2)+.012+d)*cos(t)];
 };
 scales(m,p,19,7,1518);
 for(let j=1;j<=6;j++)wire(m,line(36,u=>p(u,j/7,.009)),.0027,j%2?leaf:cord,METAL,4);
 neck(m);
 // Folded red mantle with two fastenings and a narrow gold braid.
 const mantle=(a,v)=>{
  const f=sin(14*v+3*a),c=cos(a);
  const x=.315-.221*v+.022*sin(PI*v),z=.19-.101*v+.015*sin(PI*v)+.005*f;
  return [x*sin(a),.432+.11*v-(.062-.038*v)*c+.012*f+.017*sin(2*a+.38),z*c+.022];
 };
 const skirts=[0,.062,.157,.257,.41,.53,.588,.72,.84,.944,1];
 for(let i=0;i<skirts.length-1;i++){
  const row=j=>line(36,t=>mantle(t*TAU,skirts[j]));
  m.join(row(i),row(i+1),[leaf,blood,red,'ed2a22',blood,darkRed,red,'ed3225',red,blood][i],i?BROCADE:METAL,false);
 }
 for(const v of [.151,.86])wire(m,line(36,t=>mantle(t*TAU,v)),v===.151?.0038:.0047,v===.151?leaf:blood);
 // Gilt piping follows the seam back under the cloak. Narrow stitches
 // pick up the raised lip without obscuring its folded red silhouette.
 const hem=(a,v)=>shift(mantle(a,v),.0025*sin(a),.001,.0025*cos(a));
 wire(m,line(36,t=>hem(t*TAU,.967)),.0023,leaf,METAL,4);
 for(let i=-12;i<=12;i++){
  const a=i*.126;
  m.rod(hem(a-.029,.882),hem(a+.025,.956),.0017,.0012,i%3?leaf:light,METAL,3,false);
 }
 for(let i=-6;i<=6;i++){
  const a=i*.211;
  star(m,(x,y)=>shift(mantle(a+.046*x,.111+.079*y),.004*sin(a),.003,.004*cos(a)),4);
 }
 for(const s of sides)seal(m,[s*.14,.424,.189],.046,s*.39,darkRed);
 wire(m,line(13,u=>[(u-.5)*.24,.434-.018*sin(PI*u),.195+.023*sin(PI*u)]),.0056,light);
 belt(m);
 const pin=new Forge();smallKey(pin);
 wire(m,[[0,.388,.206],[0,.369,.202]],.006,leaf);
 m.stamp(pin,[0,.36,.202],.06,.82,.16);
}
function smallKey(m){
 const loop=line(13,t=>[.028*sin(TAU*t),-.011+.026*cos(TAU*t),0]);
 wire(m,loop,.0067,leaf,METAL,5);
 m.rod([0,-.038,0],[0,-.151,0],.0078,.0068,leaf,METAL,7);
 for(const y of [-.041,-.12])m.rod([0,y,0],[0,y-.009,0],.011,.011,light,METAL,6);
 m.box([.015,-.127,0],[.021,.021,.012],leaf,METAL);
 m.box([.031,-.136,0],[.013,.028,.012],light,METAL);
}
function belt(m){
 m.lathe(zero,[[.041,.186,.157],[.051,.188,.157],[.101,.171,.143],[.113,.171,.143]],
  j=>[leaf,hide,light][j],LEATHER,24,0,.36,(p,a)=>shift(p,0,-.022*sin(a+.88)));
 for(let j=0;j<16;j++){
  const a=j*TAU/16,p=(u,v)=>[.183*sin(a+u*.077),.076+.017*v-.018*sin(a+.88),.154*cos(a+u*.077)];
  star(m,p,4);
 }
 seal(m,[.005,.06,.155],.041,.15,darkRed);

}
function skirt(m,s){
 const F=reflect(s);
 const p=(u,v,d=0)=>{
  const a=(u-.51)*2.34;
  return F((.181+.328*v+.049*sin(PI*v))*(.613+.387*cos(a))+d,
    .047-.223*v+.028*Math.abs(a)*v-.038*(1-u)*v,
    .018+.086*v+(.18+.162*v)*sin(a));
 };
 for(let i=0;i<14;i++){
  const u=i/14,w=(i+1)/14;
  for(let j=0;j<4;j++){
   const h=j/4,k=(j+1)/4;
   m.quad(p(u,h),p(u,k),p(w,k),p(w,h),deep,BROCADE);
  }
  m.quad(p(u,.953),p(u,1.16),p(w,1.16),p(w,.953),i%2?blood:red,BROCADE);
 }
 scales(m,(u,v,d)=>p(u,1-v,d),12,4,557);
 for(const u of [.035,.959])wire(m,line(7,t=>p(u,t,.008)),.006,leaf);
 for(const v of [.997,1.139])wire(m,line(14,t=>p(t,v,.005)),.006,leaf);
 for(let j=0;j<9;j++){
  const u=(j+.5)/9;
  star(m,(x,y)=>p(u+.038*x,1.073+.057*y,.008),4);
 }
 // Fasten the three storehouse keys to the same curved surface as the
 // riding skirt. The hard gold should never sink beneath the soft leather.
 if(s===1)for(const u of [.468,.644,.82]){
  const P=(x,y)=>p(u+x*.048,.253+y*.065,.028);
  wire(m,[p(u,.022,.01),p(u,.148,.014),P(0,-.726)],.0087,hide,LEATHER,6);
  wire(m,line(14,t=>P(sin(t*TAU),cos(t*TAU))),.0065,leaf,METAL,5);
  const K=(x,y)=>p(u+x*.036,.336+.518*y,.027);
  wire(m,line(7,t=>K(0,t)),.0095,leaf,METAL,7);
  for(const t of [.093,.73])wire(m,[K(0,t-.039),K(0,t+.039)],.0132,light,METAL,7);
  for(const t of [.798,.94])wire(m,[K(0,t),K(1.2,t)],.0086,leaf,METAL,6);
  wire(m,[K(1.21,.746),K(1.21,.912)],.009,light,METAL,6);
 }
}
export function seated(m){
 // Both knees grip the saddle. The heel sits below the toe on each side.
 m.lathe(zero,[[-.12,.191,.167],[-.021,.194,.154],[.069,.168,.135]],deep,CLOTH,16);
 for(const s of sides){
  const F=reflect(s),hip=F(.11,-.034,-.037),knee=F(.382,-.251,.182);
  m.rod(hip,knee,.078,.073,deep,CLOTH,12);
  m.oval(knee,[.082,.1,.086],linen,CLOTH,12,6);
  const levels=[[-.668,.054,.072,0,-.081],[-.611,.06,.077,0,-.073],
   [-.54,.064,.078,0,-.069],[-.427,.075,.09,0,-.044],
   [-.351,.079,.096,0,-.024],[-.318,.086,.099,0,-.017],[-.261,.088,.096]];
  m.lathe(F(.391,0,.183),levels,j=>[hide,bole,'95461a',bole,blue,deep][j],METAL,14,.02,.6);
  for(const [h,w,z] of [[-.61,.063,.109],[-.536,.069,.113],[-.351,.086,.163],[-.316,.088,.17]]){
   m.lathe(F(.391,h,z),[[0,w,w+.018],[.012,w+.002,w+.017]],leaf,METAL,14,0,.44,null,false);
  }
  const plate=(u,v)=>{
   const a=(u+.121)*1.57;
   return F(.391+(.073+.012*v)*sin(a),-.56+.23*v+.024*cos(a),.118+.059*v+(.082+.021*v)*cos(a));
  };
  m.join(line(10,t=>plate(t,0)),line(10,t=>plate(t,1)),blue,ENAMEL,false);
  for(const u of [0,1])wire(m,[plate(u,0),plate(u,1)],.005,light);
  lily(m,(x,y)=>shift(plate(.459+.318*x,.517+.366*y),s*.004,0,.004));
  const shoe=F(.394,-.626,.158);
  m.lathe(shoe,[[-.079,.066,.148],[-.061,.069,.15],[-.026,.067,.137],[.018,.06,.081,0,-.042]],
   j=>j===0?black:hide,LEATHER,14,0,.41);
  m.oval(F(.394,-.662,.264),[.062,.035,.057],leaf,METAL,10,5);
  // Raised stirrup and leather suspended from the saddle tree.
  const path=[F(.383,-.201,.055),F(.471,-.313,.083),F(.481,-.51,.151),F(.467,-.602,.199)];
  wire(m,path,.017,hide,LEATHER,6);wire(m,path.map(p=>shift(p,.016*s)),.0039,leaf);
  wire(m,[F(.468,-.602,.199),F(.473,-.679,.201),F(.459,-.712,.198),
   F(.328,-.712,.198),F(.318,-.688,.188),F(.326,-.609,.196),F(.383,-.534,.174)],
   .011,leaf,METAL,7);
  skirt(m,s);
  seal(m,F(.458,-.263,.209),.043,s*1.221);
 }
}
export function cuirass(m){coat(m)}
export function sleeve(m,s){
 m.lathe(zero,[[-.273,.059,.06],[-.221,.079,.074],[-.186,.071,.071],
  [-.164,.087,.09],[-.094,.083,.086],[.022,.071,.085]],(j,i)=>i%5===0?'c29972':j===1?'d3ae7f':linen,CLOTH,14,.15,.57,
  (p,a)=>shift(p,0,.013*sin(4*a)));
 // Scalloped lames face outwards under the mantle.
 const p=(u,v,d=0)=>{
  const a=u*TAU,r=.119-.041*v*v+d;
  return [s*.014+r*sin(a),-.151+.207*v-.027*s*sin(a),1.045*r*cos(a)];
 };
 m.lathe([s*.014,0,0],[[-.142,.112,.113],[.004,.095,.113],[.061,.058,.074]],deep,STEEL,16);
 scales(m,p,12,3,6012+s);
 for(const v of [.021,.351,.686])wire(m,line(19,t=>p(t,v,.006)),.0043,leaf);
}
export function bracer(m){
 m.oval(zero,[.067,.064,.061],linen,CLOTH,9,5);
 m.lathe(zero,[[-.243,.046],[-.227,.047],[-.208,.049],[-.068,.068],[-.053,.076],[-.03,.069]],
  i=>[leaf,blood,lapis,leaf,bole][i],ENAMEL,14,0,.51);
 const at=(u,v)=>{
  const r=.052+.018*v;
  return [r*sin(u),-.204+.136*v,r*cos(u)];
 };
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  wire(m,[at(a,0),at(a,1)],.0033,i%2?leaf:cord);
  lily(m,(x,y)=>at(a+.526+.356*x,.485+.368*y));
 }
}
export function fist(m,s){
 const F=reflect(s);
 m.oval(F(.009,.001,-.026),[.046,.058,.044],skin,SKIN,9,5,.74);
 for(let k=0;k<4;k++){
  const h=.044-.028*k,a=F(.019,h,-.042);
  const path=[a,F(.047,h,-.018),F(.045,h-.003,.014),F(.025,h-.007,.038),F(-.014,h-.009,.042),F(-.029,h-.008,.021)];
  wire(m,path,[.018,.018,.016,.015,.013,.012],k%2?skin:'d98452',SKIN,7);
  wire(m,[F(.054,h+.009,-.007),F(.047,h+.006,.021),F(.037,h+.003,.029)],.0036,'f4b474',SKIN,4);
 }
 wire(m,[F(-.022,.026,-.036),F(-.048,.026,-.005),F(-.041,.032,.031),F(-.013,.02,.044),F(-.001,.005,.046)],
  [.024,.021,.018,.015,.014],skin,SKIN,7);
 m.oval(F(-.003,.009,.057),[.012,.013,.005],'efab77',SKIN,6,3);
}
export function imperialKey(m){
 // A hollow crutch bow with three scalloped openings, rolled inner rims
 // and a double-sided bit. A viewer at either rail sees the same wards.
 m.lathe(zero,[[-.893,.004],[-.826,.032],[-.693,.024],[-.091,.027],[.083,.028],[.433,.034],[.527,.043],[.656,.046],[.688,.031]],
  j=>j===3?hide:j===0||j===6?light:leaf,METAL,14,0,.4);
 for(const [h,r] of [[-.83,.037],[-.706,.033],[-.274,.036],[-.109,.035],[.083,.036],
  [.36,.043],[.439,.049],[.467,.061],[.658,.062],[.686,.047]]){
  m.lathe([0,h,0],[[-.014,r*.8],[-.009,r],[.005,r],[.012,r*.8]],
   j=>[bole,light,leaf][j],METAL,12);
 }
 for(let i=0;i<5;i++){
  const path=line(15,t=>[.028*sin(i*TAU/5+t*6),-.693+t*.572,.028*cos(i*TAU/5+t*6)]);
  wire(m,path,.0026,bole,METAL,4);
 }
 for(let i=0;i<6;i++){
  const a=TAU*i/6,P=(x,y)=>[.048*sin(a+x*.46),.56+.068*y,.048*cos(a+x*.46)];
  lily(m,P);
 }
 // Teeth form matching steps around a rectangular air gap.
 for(const [x,y,w,h] of [[.078,.566,.085,.134],[.16,.644,.178,.044],[.16,.488,.178,.044],
  [.229,.562,.039,.127],[.176,.566,.077,.031],[.126,.618,.035,.038],[.126,.515,.035,.038]]){
  m.box([x,y,0],[w,h,.049],leaf,METAL);
  for(const s of sides)m.box([x,y,s*.025],[w*.728,h*.762,.003],light,METAL);
 }
 // The edges of adjacent loops meet at a common central boss.
 for(const [k,cx,cy,r] of [[0,0,.901,.129],[1,-.128,.801,.118],[2,.128,.801,.118]]){
  const ring=(w,z)=>line(26,t=>[cx+w*cos(TAU*t),cy+w*sin(TAU*t),z]);
  const z=.028+.002*k,inner=r-.041;
  m.join(ring(r,z-.008),ring(r,-z+.008),leaf,METAL,false);
  m.join(ring(inner,z-.009),ring(inner,-z+.009),bole,METAL,false);
  for(const s of sides){
   const rows=[[r,z-.008],[r-.009,z],[inner+.008,z],[inner,z-.009]];
   for(let j=0;j<3;j++){
    const loop=i=>ring(rows[i][0],rows[i][1]*s);
    m.join(loop(j),loop(j+1),j===1?leaf:light,METAL,false);
   }
   for(let i=0;i<15;i++){
    const a=TAU*i/15,d=.5*(inner+r);
    const p=(u,v)=>[cx+(d+.009*v)*sin(a+.083*u),cy+(d+.009*v)*cos(a+.083*u),s*(z+.001)];
    m.quad(p(-1,0),p(0,1),p(1,0),p(0,-1),bole,METAL);
   }
  }
 }
 for(const s of sides){
  wire(m,[[0,.665,.006*s],[0,.722,.021*s],[0,.809,.034*s]],[.036,.025,.02],leaf,METAL,8);
  seal(m,[0,.785,.037*s],.048,s===1?0:PI,darkRed);
 }
}
// Full-width silk turns down at the edges. Alternating red and carmine
// stripes trace the pleats and a deep border carries the grain embroidery.
export function mantle(m){
 const P=(u,v,d=0)=>{
  const w=Math.abs(u),ripple=sin(14.55*u+3.46*v);
  const x=u*(.209+.478*v)+.19*v*v+.053*v*sin(5.42*v+3*u);
  const h=.456-.168*v-(.049+.515*v)*w**1.61+.083*sin(8.42*v-4.58*w)*v;
  const y=h+(.023+.105*v)*ripple+.063*sin(12.69*v+5.33*u)*v+d;
  const z=-.074-v*(1.407-.22*w*w+.166*sin(8.2*u)*v*v)+.093*w*w*(1-v);
  return [x,y,z];
 };
 const cols=40,rows=28;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const a=2*i/cols-1,b=2*(i+1)/cols-1,h=j/rows,k=(j+1)/rows;
  const edge=i===0||i===cols-1||j===rows-1;
  const band=i===1||i===cols-2||j===rows-2;
  const fold=sin(14.55*a+3.46*h);
  const c=edge?leaf:band?blood:fold<-.56?darkRed:fold<.13?'a50b1e':fold<.72?'cf1226':'f22924';
  m.quad(P(a,h),P(b,h),P(b,k),P(a,k),c,edge?METAL:BROCADE);
 }
 for(const u of [-.984,-.899,.899,.984])wire(m,line(32,t=>P(u,t,.003)),.0046,light);
 for(const v of [.931,.977])wire(m,line(40,t=>P(2*t-1,v,.0035)),.0047,leaf);
 for(const s of sides)for(let i=0;i<17;i++){
  const u=(i+.5)/18;
  star(m,(x,y)=>P(s*(.927+x*.033),u+.024*y,.006),i%2===0?8:4);
 }
 for(let i=0;i<19;i++){
  const u=(i+.5)/19*1.76-.88;
  star(m,(x,y)=>P(u+.031*x,.95+.018*y,.009),4);
 }
 // A constellation of small grains in the folds of the silk.
 for(let i=1;i<=9;i++)for(let j=0;j<5;j++){
  const u=i*.172-.869,v=.245+j*.136+.044*(i%2);
  const q=(x,y)=>P(u+.016*x,v+.022*y,.01);
  m.quad(q(-1,0),q(0,1),q(1,0),q(0,-1),cord,METAL);
 }
}
export function pennant(m){
 for(const s of sides){
  const p=(u,v)=>{
   const w=.029*(1-u**6*.89),l=s>0?.681:.812;
   return [.015*s+.055*sin(6.6*u+s*.5)*u,.026*s+u*(s*.074-.096)+v*w+.081*sin(7.7*u+.32*s)*u,-u*l];
  };
  for(let i=0;i<18;i++)for(const v of sides){
   const a=i/18,b=(i+1)/18;
   m.quad(p(a,0),p(b,0),p(b,v),p(a,v),v===1?'f32927':'a71528',BROCADE);
  }
  wire(m,line(18,t=>p(t,s)),.0027,leaf,METAL,4);
 }
}
