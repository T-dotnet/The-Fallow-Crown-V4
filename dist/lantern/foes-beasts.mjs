// The seam bull walks on cloven brass sabots. The wolf has a hollow ice
// coat: its spine and the ridges of its ribs can be seen through the pelt.
import {PI,TAU,sin,cos,zero,shift,lerp,tint,blend,smooth,unit,sub,add,mul,cross,ENAMEL,METAL,GLOW,
 HORN,FUR,STONE,gold,gilt} from '../shrine/forge.mjs';
import {figure,sides,eye,night,ice,spark,vane,crystal,wire,stud,seal,
 link,hinge,line,frost} from './foes-work.mjs';

const shale='342642',slate='584969',ochre='905143',ember='ffaf41',vein='cf8bff',
 geode=['431771','9846c8','f2b5ff'],citrine=['96352d','ef7422','ffe497'],
 navy='11265c',azure='126596',snow='edffff',glacier=[navy,'319cca',ice];

function geodes(m){
 // Broken concentric layers of agate bed the crystal cluster.
 for(const s of sides){
  const P=(u,r,h)=>[s*(.235-.022*r*r+h),.063+.157*cos(u)*r,.046+.249*sin(u)*r];
  const row=(r,h)=>line(15,t=>P(t*TAU,r,h)).slice(1);
  const levels=[[1.22,-.039],[1.08,.015],[1,.029],[.856,.036],[.747,.027],[.643,.046],[.484,.057]];
  for(let i=1;i<levels.length;i++){
   const c=[shale,'4a3547',gold,ochre,'e7722f','ffd985','792655'][i];
   m.join(row(...levels[i-1]),row(...levels[i]),j=>tint(c,.89+.16*sin(1.64*j)),i===2?METAL:STONE);
  }
  m.fan(row(.484,.057),shale,ENAMEL,P(0,0,.04));
  for(let i=0;i<6;i++){
   const p=P(TAU*i/6,.36,.042);
   crystal(m,p,shift(p,s*(i%2?.089:.069),.033,.033*cos(i)),.042,i%3?geode:citrine,i);
  }
 }
 // The central amethyst is taller than the horn tips. Its flanking
 // crystals lean away from one another like the leaves of a crown.
 for(let i=0;i<5;i++){
  const z=.243-.118*i,r=.127-.017*Math.abs(i-1);
  crystal(m,[.014*sin(i),.203,z],[.046*cos(i*4),.797-.055*(i-1)**2,z-.102],r,i===3?citrine:geode,i,true);
  for(const s of sides){
   crystal(m,[s*.113,.15,z],[s*(.28+.045*sin(i*2)),.537+.137*cos(i*1.7),z-.107],r*.746,
    i%2?geode:citrine,s*i);
   crystal(m,[s*.145,.171,z],[s*.321,.352+.062*sin(i*6),z+.035],r*.473,geode,-s*i);
  }
 }
}
function shell(m,bull){
 const w=bull?.252:.168,h=bull?.283:.193;
 m.lathe(zero,[[-.93,.36,.222,0,.088],[-.64,.76,.313,0,.055],[-.285,.98,.403],
  [.215,1,.424],[.59,.896,.412],[.886,.54,.331,0,.047],[1.013,.17,.178,0,.081]],
  (j,i)=>bull?tint(j<3?shale:slate,.83+.17*cos(i*j+2)):blend(azure,ice,.305+.276*cos(i*4+j*3)+j*.055),
  bull?STONE:ENAMEL,16,0,bull?.26:.11,([x,y,z])=>[x*w*(1+.116*sin(10*z)),h*y+z*.061,z]);
 if(bull){
  for(const s of sides){
   const ridge=line(8,t=>[s*(.062+.145*sin(t*PI)),.289-t*.44,.305+.081*sin(t*PI)]);
   wire(m,ridge,[.021,.043,.05,.043,.055,.048,.044,.03,.026],ochre,STONE,7);
   wire(m,ridge.map(p=>shift(p,0,.005,.04)),.009,gold);
  }
  geodes(m);
 }
}
function heart(m){
 // A cyan void between ribs, edged with a row of floating ice needles.
 wire(m,[[0,.085,-.38],[0,.117,-.2],[0,.13,.076],[0,.16,.287]],
  [.017,.029,.049,.065],spark,GLOW,7);
 for(const s of sides)for(let i=-2;i<4;i++){
  const z=.093*i;
  wire(m,[[0,.153,z],[.119*s,.095,z-.008],[s*.132,-.016,z-.041],[s*.076,-.109,z-.014]],
   [.013,.022,.013,.004],i%2?ice:'3697f9',ENAMEL);
 }
 for(let i=0;i<9;i++){
  const z=.346-i*.079;
  crystal(m,[0,.095,z],[0,.236+.142*Math.max(0,cos(.411*i)),z-.158],.049,glacier,4*i);
 }
}
function horns(m,s){
 const p=t=>[s*(.112+.27*sin(t*2.236)),.094+.389*t**1.76+.056*(1-t)**2,
  .102+.07*sin(t*TAU)-.156*t-.047*(1-t)**3];
 const r=t=>.082*(1-t)**.8+.002;
 m.tube(line(15,p),line(15,r),(i)=>i%2?gold:ember,HORN,10);
 for(let i=0;i<11;i++){
  const t=i/13;
  m.rod(p(t),p(t+.024),r(t)+.004,r(t+.024)+.004,i%3?ochre:gilt,METAL,10,false);
 }
 const p0=p(.316);
 m.ring(shift(p0,0,-.086,.011),.044,.059,gold,METAL,14,'xy');
 crystal(m,shift(p0,0,-.125,.011),shift(p0,0,-.219,.01),.029,geode,s);
}
function muzzle(m,n,d){
 // The heavy ox's velvety lip frames the articulated lower jaw.
 const profile=[[.086,1.33,.124,.004],[.146,1.36,.096,-.006],
  [n-.067,1.087,.078,-.01],[n-.042,.976,.067,-.018],
  [n-.019,1.136,.056,-.024],[n+.005,1.107,.054,-.026],[n+.027,.892,.053,-.021]];
 m.lathe(zero,profile.map(([z,w,h,y])=>[z,d*w,h,0,-y]),
  (j,i)=>tint(ochre,i<3||i>13?.71:.97+.08*cos(4*i+j)),STONE,16,0,.82,([x,z,y])=>[x,-y,z]);
 const q=(x,y,z)=>[d*x,y,n+z];
 m.oval(q(0,-.023,.024),[d,.056,.044],'221c29',ENAMEL,20,9,.84,
  ([x,y,z])=>[x*(1+.21*y/.056),y,z]);
 for(const s of sides){
  const cut=(u,v,h=0)=>{
   const x=.49+u*.284,y=v*.017+u*.009;
   return q(x*s,-.016+y,.024+.044*Math.sqrt(Math.max(0,1-x*x-((.007+y)/.056)**2))+h);
  };
  const lip=(k,z)=>line(12,t=>cut(k*cos(TAU*t),k*sin(TAU*t),z)).slice(1);
  const ridge=lip(.758,.007);
  m.join(lip(1,-.002),ridge,i=>i<6?'764337':'392731',ENAMEL);
  m.fan(ridge,'060c1b',FUR,cut(0,0,.002));
  const edge=[q(.85*s,-.061,.012),q(1.062*s,-.069,-.021),q(.958*s,-.051,-.079),q(1.04*s,-.061,.15-n)];
  wire(m,edge,[.004,.008,.006,.001],night,FUR,5);
  wire(m,edge.map(x=>shift(x,.002*s,.008)),[.002,.005,.004,.001],ember,STONE,5);
  // Pale whisker roots in three groups, sunk into the cheek.
  for(let i=0;i<3;i++){
   const p=q(s*1.08,-.035+i*.006,-.022-i*.016);
   m.tri(p,shift(p,0,.006),shift(p,s*.079*d,.012,-.014),shale,FUR);
  }
 }
 wire(m,[q(0,-.066,.045),q(0,-.037,.064),q(0,-.011,.066)],[.001,.0035,.001],slate,ENAMEL);
}
// The wide bed of each lock sinks into its neighbour. Carry the lighter
// tips along the curve without stepping the pigment at each facet.
function lock(m,a,b,w,normal,bend,root,tip){
 const length=Math.hypot(...sub(b,a)),axis=unit(sub(b,a)),x=unit(cross(axis,normal)),z=cross(x,axis);
 const P=(u,r,t)=>add(add(lerp(a,b,t),mul(bend,sin(t*PI))),add(mul(x,u*w),mul(z,r*w)));
 const start=m.tags.length;
 m.lathe(zero,[[0,.2],[.24,.864],[.45,1],[.706,.604],[.879,.21],[1,.01]],
  root,FUR,5,.1,.76,([u,t,v])=>P(u,.52*v,t));
 for(let i=3*start;i<m.pos.length;i+=3){
  const d=Math.hypot(m.pos[i]-a[0],m.pos[i+1]-a[1],m.pos[i+2]-a[2]);
  const c=blend(root,tip,smooth(.05,.91,d/length));
  m.tone[i]=c[0];m.tone[i+1]=c[1];m.tone[i+2]=c[2];
 }
}
function ruff(m){
 for(let i=0;i<20;i++){
  const a=TAU*(i+.5)/20,u=sin(a),v=cos(a),end=.218+.041*cos(5*a);
  lock(m,[u*.078,.033+v*.083,.094],[u*end,-.018+v*end,-.187+.044*sin(7*a)],.068,
   [u,v,.47],[u*.045,v*.039-.019,.015],v<-.45?'536a83':'102548',v<-.45?'c3deda':'4288ad');
 }
}
// Amber under a dark, sloping lid. The iris disappears under both lids,
// with the light reflected on the same side of each eye.
function wolfEye(m,s){
 const P=(u,v,d)=>[s*(.071+.811*u+.585*d),.051+v+.268*u,.192-.585*u+.811*d];
 const row=(w,h,depth,taper=0,offset=0)=>line(16,t=>{
  const u=cos(t*TAU),v=sin(t*TAU);
  const height=v>0&&w<.05?.69*h:h;
  return P(u*w+offset,v*height*(1-taper*Math.abs(u)),depth-.014*u*u*(w/.055)**2);
 }).slice(1);
 const shadow=row(.068,.042,-.009,.28),rim=row(.055,.029,.009,.42);
 const lid=row(.043,.019,.016,.48),iris=row(.019,.016,.02,.16,-.006),pupil=row(.01,.012,.024,.1,-.007);
 const upper=i=>i<7||i===15;
 m.join(shadow,rim,i=>upper(i)?'203551':'415a73',FUR);
 m.join(rim,lid,'08132a',ENAMEL);
 m.join(lid,iris,i=>upper(i)?'2c1519':'b45422',ENAMEL);
 m.join(iris,pupil,i=>upper(i)?'984118':i%2?'ffe892':'ffb92a',GLOW);
 m.fan(pupil,'060d1a',ENAMEL,P(-.007,0,.026));
 const u=-.007-s*.004;
 m.quad(P(u-.003,.004,.028),P(u,.008,.028),P(u+.003,.004,.028),P(u,.001,.028),snow,GLOW);
}
function wolfEar(m,s){
 const p=(x,y,z)=>[x*s,y,z],base=p(.106,.14,.031);
 const ear=[p(.032,.1,.045),p(.049,.182,.056),p(.091,.236,.025),p(.155,.302,-.039),
  p(.167,.25,-.015),p(.172,.171,.025),p(.149,.111,.066),p(.103,.087,.078)];
 const rim=ear.map(q=>shift(lerp(q,base,.188),0,0,.017));
 const hollow=ear.map(q=>shift(lerp(q,base,.39),0,0,.012));
 const back=ear.map(q=>shift(lerp(q,base,.16),0,0,-.054));
 m.join(back,ear,'213451',FUR);
 m.fan(back,'384c6b',FUR,p(.11,.164,-.073));
 m.join(ear,rim,i=>i<3?'efe0b0':'93bacc',FUR);
 m.join(rim,hollow,i=>i<3?'624651':'402e40',FUR);
 m.fan(hollow,'201f37',FUR,p(.107,.158,.021));
 for(let j=0;j<4;j++){
  const q=p(.058+j*.026,.109,.072);
  lock(m,q,p(.073+.024*j,.195-.017*j,.07),.016,[s*.23,0,1],[s*.008,0,.006],'496384','e4e6d3');
 }
}
// Form the stop, orbital arch and whisker pads as one continuous skull.
// The broadest section sits behind the eyes. A pale bib wraps under the jaw.
function wolfSkull(m){
 const rings=[[-.099,.056,.069,.033],[-.045,.116,.127,.03],[.031,.15,.154,.019],
  [.096,.153,.142,.017],[.141,.135,.126,.012],[.173,.114,.101,.009],[.199,.084,.074,.006],
  [.218,.069,.065,.002],[.256,.064,.057,-.004],[.294,.066,.049,-.013],[.319,.058,.044,-.018],[.333,.043,.033,-.018]];
 const start=m.tags.length;
 m.lathe(zero,rings.map(([z,w,h,y])=>[z,w,h,0,-y]),azure,FUR,20,0,.91,
  ([x,z,y],a,i,j)=>[x*(j>5?1+.304*cos(a):1),-y,z]);
 for(let i=start;i<m.tags.length;i++){
  const [x,y,z]=m.pos.slice(i*3,i*3+3),cheek=Math.abs(x);
  const brow=smooth(.08,.174,y),pale=smooth(.003,.051,.056-y-.37*cheek+1.9*Math.max(0,z-.205));
  const mask=blend('183355','517a93',brow);
  const cream=blend('738e9f','ece6cf',smooth(-.075,.012,y));
  const c=blend(mask,cream,pale);
  m.tone[3*i]=c[0];m.tone[3*i+1]=c[1];m.tone[3*i+2]=c[2];
 }
 // A broad dark nasal plane, narrowing at the philtrum.
 m.lathe(zero,[[.307,.042,.024,0,.001],[.321,.054,.032,0,-.001],
  [.345,.051,.029,0,.002],[.356,.033,.024,0,.008],[.36,.009,.013,0,.009]],
  (j,i)=>i<4||i>=12?'0c182b':'1b2b3d',ENAMEL,16,0,.84,([x,z,y],a)=>[x*(1-.37*cos(a)),-y,z]);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  const nostril=(r,d)=>line(12,t=>{
   const u=r*cos(TAU*t),v=r*sin(TAU*t);
   return p(.028+.017*u,.002+.006*u+.009*v,.358-.007*u-.003*u*u+d);
  }).slice(1);
  const opening=nostril(.8,0);
  m.join(nostril(1,-.002),opening,i=>i<6?'596278':'243247',ENAMEL);
  m.fan(opening,'06091a',FUR,p(.028,.002,.357));
  wolfEar(m,s);
  const backing=p(.83,0,.58);
  for(let i=0;i<7;i++){
   const height=.126-i*.034,warm=i>2;
   lock(m,p(.098,height,.11),p(.192+.042*sin(PI*i/6),.178-i*.069,-.138-.028*cos(4*i)),.05,backing,
    p(.031,.009-.008*i,.025),warm?'61768b':'152948',warm?'d3e2d4':'70abca');
  }
  for(let i=0;i<5;i++){
   const y=.054-i*.024;
   lock(m,p(.073,y,.169),p(.198+.02*sin(i),y-.031*i,.001-.014*i),.033,p(.69,0,.72),
    p(.024,-.008,.016),i?'8198a6':'122b46',i?'f6e8cd':'6083a2');
  }
  wolfEye(m,s);
  lock(m,p(.022,.048,.207),p(.147,.134,.053),.031,p(.42,.56,1),p(.007,.031,.022),'263752','8fbec8');
  wire(m,[p(.028,.068,.216),p(.072,.103,.188),p(.112,.118,.133),p(.131,.125,.088)],
   [.001,.006,.003,.0004],gilt,METAL,5);
  const lip=[p(.026,-.058,.328),p(.054,-.057,.295),p(.058,-.043,.252),p(.071,-.046,.213),p(.087,-.029,.178)];
  wire(m,lip,[.004,.008,.01,.008,.002],'15182a',FUR,6);
  for(const [z,x,r,length] of [[.271,.052,.013,.057],[.235,.055,.009,.024],[.209,.064,.011,.029]]){
   const q=p(x,-.045,z);
   wire(m,[q,shift(q,.003*s,-length*.37,.003),shift(q,.002*s,-length*.77,-.002),shift(q,-.003*s,-length,-.011)],
    [r,r*.83,r*.48,.0005],'f1dda9',HORN,6);
  }
  for(let j=0;j<5;j++){
   const q=p(.065+.002*sin(j),-.023+.005*(j%2),.296-.01*j);
   m.tri(q,shift(q,0,.004),shift(q,s*.005,.004,-.01),'58647c',FUR);
  }
 }
 wire(m,[[0,-.004,.36],[0,-.032,.349],[0,-.058,.328]],[.001,.002,.001],night,FUR);
 stud(m,[0,.115,.173],.023,.047,'1896a7');
}
function wolfJaw(m){
 m.lathe(zero,[[-.032,.078,.05],[.031,.074,.047],[.092,.05,.033],[.158,.048,.028],[.194,.036,.023],[.207,.019,.013],[.211,.002,.003]],
  (j,i)=>i<4||i>11?'cecbbc':'283451',FUR,14,0,.84,([x,z,y])=>[x,-y-.014,z]);
 m.oval([0,.012,.09],[.051,.019,.112],'7d2a3e',FUR,12,4,.72);
 for(const s of sides)m.rod([s*.037,.001,.17],[s*.036,.045,.176],.012,.001,'efe1bb',HORN,7);
}
// The eyes sit behind the rims of the sockets. Keep the wide, horizontal
// pupil of an ox and let the overhanging lid cut across the amber.
function oxEye(m,s){
 const P=(u,v,d)=>[s*(.115+.77*u+.638*d),.066+v+.19*u,.193-.638*u+.77*d];
 const contour=(w,h,depth,taper,offset=0)=>line(20,t=>{
  const u=cos(t*TAU),v=sin(t*TAU),x=w*u+offset;
  return P(x,v*h*(v>0?.69:1)*(1-taper*Math.abs(u)),depth-4.9*x*x);
 }).slice(1);
 const socket=contour(.069,.048,-.022,.19),fold=contour(.061,.036,.006,.26);
 const rim=contour(.055,.029,.012,.38),eye=contour(.043,.021,.011,.44);
 const iris=contour(.025,.018,.014,.19,-.003),pupil=contour(.016,.01,.017,.05,-.004);
 const upper=i=>i<9||i===19;
 m.join(socket,fold,i=>upper(i)?'523039':'603745',STONE);
 m.join(fold,rim,i=>upper(i)?'311e2e':'985539',FUR);
 m.join(rim,eye,'150f1e',ENAMEL);
 m.join(eye,iris,i=>upper(i)?'411a13':'b3571b',ENAMEL);
 m.join(iris,pupil,i=>upper(i)?'9e3912':i%2?'fca022':'ffdb79',GLOW);
 m.fan(pupil,'080916',ENAMEL,P(-.004,0,.019));
 const x=-.004-.008*s;
 m.quad(P(x-.004,.003,.021),P(x,.008,.021),P(x+.004,.003,.021),P(x,-.001,.021),snow,GLOW);
}
function oxSkull(m){
 const w=.18,n=.256;
 m.lathe(zero,[[-.168,.068,.071],[-.145,.109,.115],[-.068,.16,.144],
  [.016,.186,.159],[.089,.196,.157],[.135,.172,.143],[.194,.126,.112],
  [.221,.067,.077],[.231,.028,.034],[.233,.007,.012]],
  (j,i)=>tint(shale,.81+.32*sin(.57*j)+.058*cos(i)),STONE,20,0,.86,([x,y,z])=>[x,y,z+.053]);
 muzzle(m,n,.111);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  horns(m,s);
  const ear=[p(.145,.055,.089),p(.218,.068,.058),p(.279,.034,.027),
   p(.294,-.006,.002),p(.269,-.037,.021),p(.212,-.018,.076),p(.159,.019,.081)];
  const fold=ear.map(q=>shift(lerp(q,p(.208,.018,.054),.29),0,0,.021));
  m.join(ear,fold,i=>i<3?'b56532':ochre,FUR);
  m.fan(fold,'552338',FUR,p(.231,.018,.055));
  m.fan(ear,shale,FUR,p(.213,.006,-.013));
  oxEye(m,s);
  const brow=[p(.032,.076,.202),p(.062,.091,.204),p(.088,.098,.199),
   p(.118,.107,.183),p(.146,.111,.149),p(.177,.102,.107)];
  wire(m,brow,[.008,.016,.02,.023,.022,.013],'6b3736',FUR,9);
  wire(m,brow.map((q,i)=>shift(q,.006*s,.005,[.008,.015,.02,.022,.02,.013][i])),
   [.001,.005,.009,.007,.004,.001],gilt,METAL,6);
  for(let i=0;i<3;i++)wire(m,[p(.103+i*.02,.021,.19-i*.016),
   p(.117+i*.024,-.024,.18-i*.019),p(.097+i*.021,-.088,.118-i*.016)],
   [.002,.012,.001],i===1?'804630':slate,STONE,6);
  const cheek=[p(w*.43,.031,.208),p(w*.78,.02,.181),p(w*.982,.015,.11),p(w*1.08,.04,.031)];
  wire(m,cheek,[.002,.007,.009,.001],ochre,METAL,6);
  wire(m,cheek.map(q=>shift(q,s*.004,.002,.006)),[.001,.002,.004,.001],gold,METAL,5);
 }
 // The nose ring points forward even as the head digs for the charge.
 wire(m,line(24,t=>[.068*sin(t*TAU),-.099+.068*cos(t*TAU),n+.071]),
  .01,i=>i%4?gold:gilt,METAL,7);
 for(const s of sides)eye(m,[s*.045,-.054,n+.063],.019,gold,METAL);
 seal(m,[0,.146,.204],.067,vein,8,true);
}
function oxMane(m){
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  const v=(r,y,z)=>[r*sin(a),r*cos(a)+y,z];
  crystal(m,v(.16,.043,-.037),v(.283,.021,-.095),.064,i%5?['25192c','573844','906b53']:citrine,i);
 }
}
// Sagittal two-link gait. A front knee bends forwards and the hock on
// a hind leg folds back. The sole holds its pitch through the landing.
function leg(r,s,fore,bull){
 const {part,base}=r;
 const x=(bull?.154:.107)*s,z=(fore?.227:-.243),color=bull?slate:azure;
 const thigh=part(base,fore?'Shoulder':'Haunch',zero,m=>{
  const R=bull?.135:.089;
  m.lathe(zero,[[.093,R*.31],[.001,R,R*1.12],[-.124,R*.93],[-.298,R*.48]].reverse(),
   color,bull?STONE:FUR,10,0,.46);
  for(let j=0;j<3;j++){
   const d=j*.043,r=R-j*.007;
   m.lathe(zero,[[-.048-d,r*1.06,r*1.22],[-.022-d,r*1.07,r*1.28],[.006-d,r,r*1.179]],
    i=>i?bull?ochre:navy:bull?gold:ice,limbFinish(bull),10,0,.11,null,false);
  }
  eye(m,[s*R*1.06,-.064,.016],R*.226,bull?ember:ice);
 });
 const shin=part(base,'Cannon',zero,m=>{
  m.lathe(zero,[[-.274,.043],[-.209,.039],[-.178,.051],[-.068,.048],[0,.062],[.034,.035]],
   j=>j===1?gilt:color,bull?HORN:ENAMEL,8);
  for(const y of [-.091,-.118])m.rod([0,y,0],[0,y+.019,0],.058,.058,bull?gold:ice,limbFinish(bull),8,false);
 });
 const sole=part(base,bull?'Cloven shoe':'Frost paw',zero,m=>{
  const n=bull?2:3;
  for(let i=0;i<n;i++){
   const dx=(i-(n-1)/2)*(bull?.081:.038),w=bull?.038:.018;
   m.lathe([dx,0,0],[[0,w,.099,0,.023],[.035,w,.1,0,.032],[.079,w*.66,.063]],
    j=>j?color:night,bull?HORN:FUR,8);
   if(!bull)m.rod([dx,.044,.078],[dx,.002,.157],.019,.001,ice,HORN,5);
  }
  m.lathe([0,.078,0],[[-.029,.061],[.026,.056],[.046,.048]],j=>j?gold:color,limbFinish(bull),8);
 });
 return (y,t,move,wind,push,fall,shiftZ)=>{
  const beat=t+(fore?0:PI)+(s===1?0:PI),lift=Math.max(0,sin(beat));
  const A=[x,y-.035,z+shiftZ];
  const B=[x*(1+.47*fall),.082+.113*move*lift,z-.153*move*cos(beat)+.077*push-(fore?.07:-.087)*fall];
  const knee=hinge(A,B,.298,.274,[0,0,fore?1:-1]);
  knee[1]=Math.max(.078,knee[1]);
  link(thigh,A,knee,.298);link(shin,knee,B,.274);
  sole.position.set(B[0],B[1]-.082,B[2]);
  sole.rotation.x=.163*lift*move;
 };
}
const limbFinish=bull=>bull?METAL:ENAMEL;

export function beast(art,bull){
 const r=figure(art,bull?'Fault ox':'The glass wolf'),{base,part}=r;
 const body=part(base,bull?'Crown of amethyst':'Rime ribs',zero,bull?m=>shell(m,true):heart);
 if(!bull)part(body,'Clear winter pelt',zero,m=>shell(m,false),frost(art.paint));
 const neck=part(body,'Ruff',[0,.082,.261],bull?oxMane:ruff);
 const head=part(neck,'Brow',[0,.018,.112],bull?oxSkull:wolfSkull);
 const jaw=part(head,'Jaw',[0,-.073,.119],bull?m=>{
  m.oval([0,-.025,.061],[.11,.043,.093],slate,STONE,14,7,.64);
  m.oval([0,.008,.071],[.092,.013,.078],'721f3d',FUR,12,4,.72);
 }:wolfJaw);
 const tail=part(body,'Brush',[0,.021,-.354],m=>{
  if(bull){
   wire(m,[[0,0,0],[0,-.02,-.136],[0,-.232,-.156],[0,-.305,-.147]],
    [.032,.019,.012,.021],ochre,FUR);
   for(let i=-1;i<2;i++)vane(m,[0,-.291,-.153],[i*.047,-.463+i*.023,-.173],.038,[0,0,-1],geode);
  }else for(let j=0;j<7;j++){
   const t=j*TAU/7;
   vane(m,[0,0,0],[.044*sin(t),.09+.036*cos(t),-.418],.079,[sin(t),cos(t),0],
    glacier,[.052*sin(t),.057*cos(t)-.111,.012],j===0?ice:false,FUR);
  }
 });
 const legs=sides.flatMap(s=>[true,false].map(f=>leg(r,s,f,bull)));
 r.contact=r.socket(head,[0,bull?.233:-.037,bull?.182:.364]);
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const step=t*(bull?9.6:12),y=(bull?.603:.544)+.009*sin(t*2)*(1-fall)+.025*move*cos(2*step)
   -.085*wind-.014*push-.237*fall-.055*guard;
  const z=-.041+.127*push-.058*wind-.058*hit;
  body.position.set(0,y,z);
  body.rotation.set(.086*sin(step)*move+.171*wind-.147*hit,-.083*hit,.308*fall);
  neck.rotation.set(.56*wind+(bull?.359:-.288)*push+.33*guard+(bull?.594:.557)*fall,
   .093*sin(t*1.72)*(1-fall),.063*sin(step)*move-.187*hit);
  head.rotation.x=.057*sin(t*2.3)*(1-fall)-.29*hit+(bull?-.214:.04)*push;
  jaw.rotation.x=.07+(.02+.14*wind+.438*push)*(bull?.36:1);
  tail.rotation.set(.094*sin(t*3.1)*(1-fall)+.38*push+(bull?.611:-.41)*fall,
   .379*sin(t*2.66)*(1-fall)+.316*move+.64*fall,0);
  for(const pose of legs)pose(y,step,move,wind,push,fall,z);
 };
 return r;
}
