// The Lark, as Tovin remembers her. The boat, figure, lamps and split
// mantle are real reliefs. Each moving joint can be sought independently.
import * as T from './vendor/three.module.min.js';
import {Forge,group,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,GLAZE,WOOD,
   PI,TAU,sin,cos,mix,clamp,smooth,shift,add,mul,sub,lerp,spin,zero,up,unit,cross,rng} from './forge.mjs';
const ink='0c1a28',wine='88211b',bronze='996038',burnish='c28038',umber='583621',
 sea='153e4c',jade='20746d',sky='81e7d9',ice='d4f7e6',fire='ffd376',pearl='fff0ae';
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const xy=(q,a,r,z=0)=>shift(q,sin(a)*r,cos(a)*r,z);
const wire=(m,l,w=.012,c=gold,mat=METAL,n=5)=>m.tube(l,w,c,mat,n);
const line=(m,a,b,w,c=gold,mat=METAL,n=6)=>m.rod(a,b,w,w,c,mat,n,false);
const band=(m,h,x,z,w,c)=>m.lathe(zero,[[h,x,z],[h+w,x,z]],c,METAL,16,0,.26,null,false);
const stud=(m,q,w,c=gold)=>m.oval(q,[w,w,.76*w],c,METAL,7,4,.28);
const symmetric=s=>(x,y,z=0)=>[x*s,y,z];
function jewel(m,q,w,h,c=gold){
 const edge=[[0,h],[-w,0],[0,-h],[w,0]].map(([x,y])=>shift(q,x,y));
 m.fan(edge,c,METAL,shift(q,0,0,w*.51));m.fan(edge,bronze,METAL,shift(q,0,0,-w*.46));
}
function rose(m,q,r,n=12){
 m.ring(q,.68*r,.74*r,brass,METAL,24,'xy');
 for(let i=0;i<n;i++){
  const p=(a,d,z=0)=>xy(q,(i+a)*TAU/n,d*r,z*r);
  const a=p(-.35,.41),b=p(.35,.41),tip=p(0,i%2?1:.71),fold=p(0,.27,.11);
  m.tri(a,tip,fold,gold,METAL);m.tri(b,tip,fold,i%2?gilt:bronze,METAL);
 }
 stud(m,q,r*.24,gilt);stud(m,shift(q,0,0,.16*r),r*.161,jade);
}
// Bowed planks, inlaid gold seams and twin river birds cut from the keel.
function hull(m){
 const pt=(t,s,d)=>[t*(2.48-.393*(1-d)),.059+d*.506+.44*t**4,.637*s*(.42+.58*d)*Math.pow(1-t*t,.71)];
 for(const s of [-1,1]){
  const planks=[0,.24,.31,.61,.85,.928,1].map(d=>row(32,t=>pt(2*t-1,s,d)));
  for(let i=1;i<planks.length;i++){
   const c=[0,sea,gold,jade,sea,brass,gold][i];
   m.join(planks[i-1],planks[i],c,i===2||i>4?METAL:WOOD,false);
   wire(m,planks[i],i===6?.026:.011,i===3?sky:gilt);
  }
  for(let i=-8;i<=8;i++){
   const t=i*.103,a=(u,h)=>shift(pt(t+u,s,h),0,0,.016*s);
   m.quad(a(-.045,.839),a(0,.48),a(.045,.839),a(0,.759),i%2?bronze:gold,METAL);
   wire(m,[a(-.045,.839),a(0,.48),a(.045,.839)],.009,gilt);
   stud(m,a(0,.69),.022,i%2?ice:gold);
  }
  for(let j=0;j<2;j++)wire(m,row(88,u=>{
   const t=u*1.91-.955;return shift(pt(t,s,.43+.073*sin(t*34+PI*j)),0,0,.015*s);
  }),.008,j?gold:sky,j?METAL:GLOW,4);
  m.join(planks[6],row(32,t=>pt(2*t-1,-s,1)),ink,WOOD,false);
  const f=symmetric(s);
  const neck=[f(1.71,.56),f(2.069,.737),f(2.321,.972),f(2.34,1.255),f(2.438,1.46),f(2.62,1.527)];
  wire(m,neck,[.145,.147,.115,.082,.084,.067],bronze);
  for(const d of [-1,1]){
   const edge=neck.map((v,i)=>shift(v,0,-.013,d*(.15-.016*i)));
   wire(m,edge,.015,gilt);
   for(let j=0;j<4;j++){
    const p=(x,y)=>f(x,y,d*(.154+j*.004));
    const feather=[p(2.27,.899),p(1.91,.956+j*.075),p(1.697+j*.071,1.22+j*.065),p(2.091,1.106+j*.045),p(2.321,1.128)];
    m.fan(feather,j%2?jade:sea,GLAZE,p(2.093,1.041+j*.058));
    wire(m,[...feather,feather[0]],.012,gold);
   }
  }
  m.oval(f(2.578,1.511),[.143,.085,.091],gold,METAL,11,6);
  m.rod(f(2.644,1.496),f(2.91,1.447),.059,.002,gilt,METAL,7);
  for(const d of [-1,1])stud(m,f(2.603,1.532,d*.084),.028,ink);
  for(let i=0;i<3;i++)wire(m,[f(2.586,1.496),f(2.473,1.602),f(2.304+i*.041,1.64+.052*i)],[.016,.031,.001],i===1?fire:gold);
 }
 for(let i=-2;i<=2;i++){
  const p=[.692*i,.427,.627*(1-.088*i*i)];
  m.oval(p,[.216,.198,.061],ink,METAL,12,6);
  m.ring(shift(p,0,0,.067),.159,.18,gold,METAL,20,'xy');
  rose(m,shift(p,0,0,.073),.16,10);
 }
}
// Long, sorrowful face with a heavy brow and closed lids. The separate
// luminous eyes widen when the last lamp catches.
function mask(m){
 const rows=[
  [-.359,.103,.223],[-.306,.206,.268],[-.212,.273,.303],[-.163,.28,.284],[-.119,.284,.298],
  [-.052,.313,.316],[.03,.333,.314],[.109,.337,.343],[.218,.332,.312],[.31,.297,.271],[.382,.171,.172]
 ];
 const pt=(a,[y,w,d])=>{
  const x=w*sin(a),f=Math.abs(x)/w;
  const h=(.056*Math.exp(-((f-.62)**2/.033+(y+.043)**2/.005))-.041*Math.exp(-((f-.41)**2/.059+(y-.034)**2/.0018)));
  return [x,y,d*cos(a)+h*Math.max(0,cos(a))];
 };
 const face=rows.map(k=>row(28,t=>pt(t*TAU,k)));
 for(let j=1;j<rows.length;j++)m.join(face[j-1],face[j],i=>
  i>7&&i<21?umber:j===7?bronze:j===6?'ae682e':i%4?'bd7f41':'b7773a',METAL,false);
 for(const s of [-1,1]){
  const f=symmetric(s);
  const ridge=f(.061,.098,.341),tip=f(.042,-.067,.425),nostril=f(.068,-.084,.34);
  m.quad(f(0,.146,.36),ridge,tip,f(0,-.072,.45),s<0?gold:bronze,METAL);
  m.tri(ridge,tip,nostril,bronze,METAL);m.tri(tip,f(0,-.103,.343),nostril,umber,METAL);
  m.tri(tip,f(0,-.103,.343),f(0,-.072,.45),umber,METAL);
  const brow=[f(.035,.111,.351),f(.101,.144,.358),f(.191,.148,.306),f(.275,.119,.23)];
  wire(m,brow,[.011,.029,.024,.004],umber);
  wire(m,brow.map(v=>shift(v,0,.016,.008)),[.006,.013,.012,.002],gilt);
  const lid=[f(.056,.026,.327),f(.11,.013,.307),f(.168,.014,.286),f(.225,.053,.258)];
  wire(m,lid,[.003,.011,.014,.003],ink);
  wire(m,lid.map(v=>shift(v,0,.018,.006)),[.003,.007,.008,.001],gold);
  const lip=[f(0,-.167,.322),f(.043,-.172,.319),f(.103,-.187,.289)];
  wire(m,lip,[.009,.008,.001],umber);
  wire(m,lip.map(v=>shift(v,0,-.012)),[.011,.009,.001],burnish);
  const curl=[f(.013,-.118,.342),f(.063,-.116,.351),f(.119,-.164,.331),f(.167,-.184,.29),f(.221,-.173,.254)];
  wire(m,curl,[.007,.03,.042,.024,.003],umber,GLAZE,7);
  wire(m,curl.map(v=>shift(v,0,0,.024)),[.003,.005,.006,.005,.001],gold);
  for(let j=0;j<7;j++){
   const t=j/6,b=.157*t,w=.294*t;
   const strand=[f(.035+w*.74,-.225+b,.27-t*.146),f(.051+w*.68,-.286+b,.32-t*.136),
      f(.032+w*.647,-.388+b,.34-t*.101),f(.062+w*.48,-.491+b,.342-t*.088),f(.019+w*.38,-.617+b,.313-t*.084)];
   wire(m,strand,[.033,.048,.043,.039,.005],j%3===0?bronze:umber,GLAZE,7);
   wire(m,strand.map(v=>shift(v,0,.007,.041)),[.005,.009,.008,.004,.001],j%2?burnish:gold);
  }
  for(let i=0;i<5;i++){
   const z=.169-i*.064;
   const lock=[f(.214,.252,z),f(.316,.18,z-.011),f(.339,.048,z),f(.29,-.079,z+.033),f(.378,-.228,z),f(.424,-.27,z-.091)];
   wire(m,lock,[.061,.068,.066,.059,.046,.006],i%2?umber:bronze);
   wire(m,lock.map(v=>shift(v,.031*s,.017,.041)),[.004,.012,.009,.008,.007,.001],gold);
  }
  m.ring(f(.332,-.128,.167),.052,.066,gold,METAL,15,'xy');
  jewel(m,f(.332,-.208,.166),.027,.058,gilt);
 }
 // The folded blue hood is edged with hammered bronze and tide glass.
 m.lathe([0,0,-.057],[[-.415,.498,.343],[-.201,.404,.362],[.056,.368,.361],[.291,.383,.367],[.426,.301,.301],[.511,.079,.113]],sea,CLOTH,18,0,.31,(v,a)=>shift(v,0,0,-.269*Math.max(0,cos(a))**4));
 m.lathe(zero,[[.169,.357,.351],[.206,.381,.36],[.328,.373,.372],[.356,.36,.359],[.424,.271,.267],[.502,.034,.023]],
  j=>[gold,sea,gold,bronze,sea][j],METAL,18,0,.21);
 for(let i=-5;i<=5;i++){
  const a=i*.303,q=(u,h,r=.381)=>[sin(a+u)*r,h,cos(a+u)*r];
  const tip=q(0,i%2?.389:.486,.383);
  m.fan([q(-.138,.32),tip,q(.138,.32),q(0,.222)],i%2?gold:burnish,METAL,q(0,.337,.424));
  stud(m,q(0,.259,.388),.025,i%2?jade:gilt);
 }
 jewel(m,[0,.233,.405],.074,.12,gold);jewel(m,[0,.236,.442],.047,.083,jade);
}
function vestment(m){
 const robe=(q,a)=>shift(q,0,-.099*cos(a),.024*sin(a*12));
 m.lathe(zero,[[-.782,.903,.52],[-.501,.709,.46],[-.137,.509,.314],[.207,.522,.339],[.629,.71,.415],[.895,.476,.289],[1.04,.259,.176]],
  (j,i)=>j<3?i%3?sea:jade:j===4?ink:sea,CLOTH,24,0,.34,robe);
 for(const s of [-1,1]){
  const f=symmetric(s);
  for(let i=0;i<3;i++){
   const h=i*.046;
   const line=[f(.47+h,.767,.269),f(.334+h,.51,.419),f(.199+h,.145,.372),
    f(.105+h,-.174,.343),f(.158+h,-.496,.477),f(.142+h,-.644,.535)];
   wire(m,line,[.044,.047,.045,.045,.048,.048],i===1?wine:bronze);
   wire(m,line.map(v=>shift(v,0,0,.044)),.011,i===1?gilt:gold);
  }
  for(let i=0;i<5;i++){
   const x=.442-i*.049,y=.597-i*.13;
   jewel(m,f(x,y,.437-i*.01),.05,.074,i%2?bronze:gilt);
  }
 }
 for(let i=0;i<4;i++){
  const h=.63+i*.075,x=.73-i*.083;
  m.lathe(zero,[[h,x,.431-i*.041],[h+.091,x-.022,.47-i*.034],[h+.157,x-.076,.437-i*.033]],
   j=>j===0?i%2?bronze:gold:i===3?wine:sea,METAL,20,0,.31,(v,a)=>shift(v,0,-.18*cos(a)));
 }
 m.oval([0,.409,.445],[.254,.258,.049],ink,METAL,18,7);
 rose(m,[0,.402,.505],.248);
 m.ring([0,.402,.516],.234,.252,gilt,METAL,24,'xy');
 for(let j=0;j<3;j++)wire(m,row(25,t=>[1.12*(t-.5),.513-.42*sin(t*PI)-.044*j,.358+.103*sin(t*PI)]),.009,j===1?gilt:gold);
 for(let i=0;i<19;i++){
  const t=(i+1)/20;
  jewel(m,[1.12*(t-.5),.365-.42*sin(t*PI),.358+.103*sin(t*PI)],.026,i%2?.034:.061,i%2?gold:gilt);
 }
}
function lamps(m){
 m.lathe(zero,[[-.183,.013],[-.153,.049],[-.126,.074],[-.096,.092],[-.082,.085],[.085,.087],[.114,.114],[.176,.041],[.216,.018],[.243,.004]],
  i=>[gilt,gold,sea,bronze,fire,gold,sea,gold,gilt][i],METAL,8);
 m.lathe(zero,[[-.084,.089],[.021,.096],[.086,.092]],fire,GLOW,8);
 for(let i=0;i<6;i++){
  const p=(u,r,y)=>[sin((i+u)*TAU/6)*r,y,cos((i+u)*TAU/6)*r];
  wire(m,[p(0,.067,-.134),p(0,.097,-.086),p(0,.105,.093),p(0,.114,.139),[0,.201,0]],.008,gold,METAL,4);
 }
}
function nimbus(m){
 m.ring(zero,.51,1.116,sea,GLAZE,64,'xy');
 for(const [r,h,c] of [[.556,.025,bronze],[.602,.015,gilt],[.919,.042,bronze],[.945,.013,gilt],[1.028,.051,sea],[1.066,.022,gold],[1.116,.016,gilt],[1.22,.013,gold]]){
  m.ring([0,0,.009+r*.013],r-h,r,c,METAL,64,'xy');
 }
 const pick=rng(3918);
 for(let i=0;i<60;i++){
  const u=i*TAU/60,pt=(a,r,z=.029)=>xy(zero,u+a*TAU/60,r,z);
  const c=pick.pick([bronze,burnish,gold,gilt,'c47029']);
  m.quad(pt(.02,.611),pt(.95,.609),pt(.95,.868),pt(.02,.868),c,METAL);
  m.tri(pt(0,.897,.032),pt(.5,.651,.036),pt(.93,.897,.032),i%3?bronze:umber,METAL);
  if(i%2===0)m.quad(pt(-.54,.99),pt(0,.951),pt(.54,.99),pt(0,1.034),gilt,METAL);
  if(i%5===0){
   const q=pt(0,1.301,.043);
   m.tri(pt(-1.3,1.086),q,pt(1.3,1.086),gold,METAL);
   m.tri(pt(-.84,1.078,.047),pt(0,1.251,.044),pt(.84,1.078,.047),sea,METAL);
  }
 }
}
// The forearm and upper-arm meshes run along +Y. Their lengths are set by
// their joints, never by scaling an entire character for a stroke.
function arm(m,lower){
 if(lower){
  m.lathe(zero,[[0,.184],[.082,.19],[.123,.175],[.277,.168],[.31,.158],[.781,.136],[.881,.143],[.948,.114],[1,.107]],
    j=>[bronze,gold,sea,gold,bronze,gold,sea,burnish][j],METAL,14,0,.276);
  for(let i=0;i<9;i++){
   const p=(u,r,h)=>[sin((i+u)*TAU/9)*r,h,cos((i+u)*TAU/9)*r];
   m.quad(p(-.436,.161,.337),p(0,.164,.722),p(.436,.161,.337),p(0,.184,.441),gilt,METAL);
  }
 }else{
  m.lathe(zero,[[0,.218],[.111,.271],[.192,.267],[.238,.268],[.43,.244],[.474,.234],[.617,.183],[.883,.211],[1,.159]],
   j=>[bronze,sea,gilt,bronze,gold,sea,wine,bronze][j],METAL,13,0,.24);
  m.oval(zero,[.297,.349,.292],sea,METAL,12,7,.35);
  for(let i=0;i<10;i++){
   const p=(u,r,h)=>[sin((i+u)*TAU/10)*r,h,cos((i+u)*TAU/10)*r];
   m.fan([p(0,.222,-.21),p(-.48,.285,.097),p(0,.299,.332),p(.48,.285,.097)],i%2?bronze:gold,METAL,p(0,.322,.111));
  }
 }
}
function palm(m,s){
 m.oval(zero,[.152,.184,.092],bronze,METAL,9,6,.47);
 if(s>0){
  for(let i=0;i<4;i++){
   const h=.116-.071*i;
   wire(m,[[.036,h,-.052],[.122,h,.039],[.101,h,.124],[.025,h,.166],[-.043,h,.135]], [.052,.047,.044,.036,.023],i%2?bronze:burnish,METAL,7);
   stud(m,[.044,h,.184],.021,gold);
  }
  wire(m,[[-.093,-.064,-.041],[-.128,-.002,.087],[-.091,.082,.135],[0,.032,.141]],[.071,.058,.045,.02],burnish,METAL,7);
 }else{
  for(let i=0;i<4;i++){
   const x=(i-1.6)*.077,h=[.288,.388,.427,.37][i];
   const p=[ [x*.88,.084,0],[x,.18,.011],[x*1.24,h*.765,.047],[x*1.35,h,.088]];
   wire(m,p,[.055,.046,.039,.023],i%2?bronze:burnish,METAL,8);
   line(m,p[1],lerp(p[1],p[2],.247),.048,gold,METAL,9);
  }
  wire(m,[[.093,-.039,0],[.147,.045,.038],[.211,.113,.113],[.199,.186,.166]],[.069,.058,.038,.023],gold,METAL,7);
  rose(m,[0,.019,.099],.123,8);
 }
}
function sweep(m){
 m.rod([0,-1.781,.088],[0,1.455,.088],.048,.038,bronze,WOOD,10);
 for(const y of [-1.486,-.47,-.211,.211,.61,1.084,1.285])m.rod([0,y,.088],[0,y+.066,.088],.056,.054,gilt,METAL,10);
 for(const s of [-1,1]){
  const path=[[0,-1.14,.108],[s*.153,-1.479,.117],[s*.228,-1.941,.131],[0,-2.253,.119]];
  m.panel(path,sea,METAL,.081,bronze);wire(m,path,.019,gold);
  wire(m,path.map(q=>[q[0]*.544,q[1],q[2]+.018]),.009,gilt);
 }
 rose(m,[0,-1.873,.164],.171,8);
 rose(m,[0,1.437,.106],.216,10);
 m.ring([0,1.437,.114],.161,.182,gold,METAL,24,'xy');
 m.rod([0,1.513,.088],[0,1.739,.088],.063,.001,gilt,METAL,6);
}
const Y=new T.Vector3(0,1,0);
function span(mesh,a,b){
 const axis=new T.Vector3(...sub(b,a));
 mesh.position.set(...a);mesh.scale.y=axis.length();mesh.quaternion.setFromUnitVectors(Y,axis.normalize());
}
function joint(a,b,pole){
 const delta=sub(b,a),d=Math.hypot(...delta),x=unit(delta);
 const outward=unit(cross(x,cross(pole,x)));
 const y=Math.sqrt(Math.max(.003,.628*.628-d*d*.25));
 return add(lerp(a,b,.5),mul(outward,y));
}
export function vessel(parent,paint){
 const mesh=(g,fn,...args)=>{const m=new Forge();fn(m,...args);return m.bake(g,paint)};
 const ship=group(parent),body=group(ship,[0,1.129,0]),head=group(body,[0,1.491,.17]);
 ship.name='The Lark';head.name='Keeper of the Crossing';
 mesh(ship,hull);mesh(body,vestment);mesh(head,mask);
 const eyes=mesh(head,m=>{
  for(const s of [-1,1]){
   const f=symmetric(s);
   m.quad(f(.064,.002,.341),f(.11,.027,.328),f(.221,.024,.277),f(.147,-.008,.313),fire,GLOW);
  }
 });
 eyes.position.y=.024;
 const halo=mesh(body,nimbus);halo.position.set(0,1.596,-.38);
 const lanterns=[];
 for(let i=0;i<9;i++){
  const lamp=i?lanterns[0].clone():mesh(body,lamps);
  if(i)body.add(lamp);
  lanterns.push(lamp);
 }
 const limbs=[-1,1].map(s=>({s,upper:mesh(body,arm,false),lower:mesh(body,arm,true),hand:mesh(body,palm,s)}));
 const oar=mesh(limbs[1].hand,sweep);
 function pose(t){
  const turn=smooth(.241,.473,t),bless=smooth(.355,.55,t),stroke=smooth(.487,.634,t);
  const lift=smooth(.614,.75,t),leave=smooth(.597,.797,t);
  ship.rotation.z=.034*sin(17*t)+.028*stroke-.03*lift;
  ship.rotation.x=.021*cos(19*t)-.068*lift;
  body.rotation.set(.16-.223*turn+.193*stroke,-.312+.531*turn-.482*lift,.061*bless-.104*lift);
  head.rotation.set(.413-.387*turn+.278*stroke,-.106+.119*turn-.336*lift,-.041+.078*turn);
  eyes.scale.y=Math.max(.002,smooth(.375,.441,t)*(1-smooth(.561,.648,t)));
  eyes.visible=eyes.scale.y>.03;
  halo.scale.setScalar(.41+.59*smooth(.222,.39,t));halo.rotation.z=.42-.71*t;
  for(const [i,lamp] of lanterns.entries()){
   const j=i-4,grow=smooth(.266+.026*i,.328+.024*i,t);
   const angle=j*.529+.066*sin(t*12);
   const a=xy(halo.position.toArray(),angle,1.301+.041*sin(t*29+i),.16);
   lamp.position.set(...a);lamp.position.y+=.36*leave;
   lamp.scale.setScalar(.001+grow*.819);lamp.rotation.z=sin(t*22+i)*.183;
  }
  for(const {s,upper,lower,hand} of limbs){
   const shoulder=[s*.661,.721,.021];
   const wrist=s<0?[-1.056-.106*bless,.154+.783*bless-.213*lift,.703+.237*bless]:
    [.978+.268*stroke-.331*lift,.411+.472*turn-.419*stroke,.702+.082*stroke];
   const elbow=joint(shoulder,wrist,[s*.77,-.724,-.667]);
   span(upper,shoulder,elbow);span(lower,elbow,wrist);
   hand.position.set(...wrist);
   if(s<0)hand.rotation.set(-.532+.441*bless+.348*lift,-.026-.277*turn,.69-.608*bless);
   else hand.rotation.set(-.353+.199*stroke+.116*lift,.189-.302*lift,.867-.584*stroke-.718*lift,'YXZ');
  }
 }
 return {ship,body,head,lanterns,halo,eyes,oar,blessing:limbs[0].hand,pose};
}
