// The glacier crane folds each half of the long neck independently.
// Every primary has a dark web, a silver edge and a face of blue ice.
import {PI,TAU,sin,cos,zero,shift,lerp,tint,blend,gilt,gold,METAL,ENAMEL,HORN,FUR,GLOW} from '../shrine/forge.mjs';
import {figure,sides,night,ice,eye,vane,crystal,wire,link,hinge,seal} from './foes-work.mjs';
const snow='f5ffff',ruby='d62418',teal='2685af',navy='183773';
const blue=[night,teal,ice],white=['75b5dc',ice,snow];

function feathers(m,s){
 m.oval([0,0,-.061],[.095,.141,.231],navy,FUR,14,7);
 // Four ranks of overlapping vanes, then long splintered primary tips.
 // The cobalt backs are picked out in white along the lower edge.
 for(let i=0;i<8;i++){
  const a=i/7;
  const A=[.051*s,.091-.124*a,.027-.083*a];
  const B=[(.211-.071*a)*s,-.109-.247*a,-.493+.287*a];
  const front=[s,.496,0];
  vane(m,A,B,.061,front,i<5?blue:white,[s*.042,.032,-.027],i%3===0?ice:false,FUR);
  for(let j=0;j<3;j++){
   const p=shift(A,.026*j*s,.037*j,.041*j),q=lerp(p,B,.814-j*.164);
   vane(m,p,shift(q,.03*s,.021,-.029),.052-j*.006,front,
    j===1?['1c446c','438dc0',ice]:white,[s*.046,.021,-.024],j===0&&i%2===1?ice:false,FUR);
  }
  if(i%2===0)crystal(m,lerp(A,B,.436),shift(B,0,-.047,-.084),.029,blue,i);
 }
 wire(m,[[.026*s,.07,.159],[.082*s,.147,.031],[.129*s,.117,-.167],[.201*s,.021,-.33]],
  [.009,.018,.011,.002],gilt);
}
function leg(r,s){
 const {part,base}=r;
 const thigh=part(base,'Leg',zero,m=>{
  m.lathe(zero,[[-.317,.019],[-.268,.018],[-.173,.026],[-.111,.059],[-.008,.069],[.087,.051]],
   j=>j<2?navy:teal,ENAMEL,9);
  for(let i=0;i<5;i++){
   const y=.046*sin(i*2.7),x=.046*cos(i*2.7);
   vane(m,[x,.011,y],[x*.555,-.237,y-.014],.036,[x,0,y],white,zero,false,FUR);
  }
 });
 const ankle=part(base,'Tarsus',zero,m=>{
  wire(m,[zero,[0,-.267,.005],[0,-.345,0]],[.026,.016,.021],night,HORN,8);
  eye(m,zero,.031,navy);
  for(const y of [-.057,-.081,-.291])m.rod([0,y,0],[0,y+.014,0],.026,.027,gilt,METAL,8);
 });
 const foot=part(base,'Web',zero,m=>{
  for(let j=-1;j<=1;j++){
   const p=[[0,.043,0],[j*.047,.026,.076],[j*.111,.011,.187-.039*Math.abs(j)]];
   wire(m,p,[.017,.013,.006],navy,HORN,6);
   m.rod(p[2],shift(p[2],j*.009,-.008,.018),.009,.001,gilt,METAL,5);
  }
  wire(m,[[0,.049,0],[0,.013,-.024],[.013,.01,-.081]],[.019,.014,.004],night,HORN);
 });
 return (t,move,wind,push,fall,h,z)=>{
  const a=t*8.14+s*1.571,up=.203*move*Math.max(0,sin(a));
  const shoulder=[s*.073,h-.028,z-.034];
  const toe=[s*(.086+.073*fall),.049+up,.053*s-.14*move*cos(a)+.117*s*push];
  const knee=hinge(shoulder,toe,.317,.345,[s*.18,0,-1]);
  link(thigh,shoulder,knee,.317);
  link(ankle,knee,toe,.345);
  foot.position.set(toe[0],up,toe[2]);
  foot.rotation.set(up*1.8,s*.18,0);
 };
}
function bill(m,upper){
 // Shape each mandible around a dark cutting line. The lower half is
 // authored in the moving jaw's frame so both tips still meet at rest.
 const rail=(u,v)=>[u*.049*(1-v**1.17),-.018*v+.007*sin(v*PI),(upper?.119:0)+v*(upper?.286:.276)];
 const rows=[0,.092,.183,.287,.415,.56,.71,.852,.941,.997].map(v=>{
  const P=(u,h)=>shift(rail(u,v),0,(upper?.019:.005)+(upper?1:-.76)*h*(1-v),0);
  return [P(-1,0),P(-.99,.006),P(-.837,.028),P(-.41,.045),P(0,.05),
   P(.41,.045),P(.837,.028),P(.99,.006),P(1,0),P(0,-.003)];
 });
 for(let i=1;i<rows.length;i++){
  const band=upper?['7098ae',navy,teal,'82c4d2']:['44658d','102443','264a71','355c78'];
  m.join(rows[i-1],rows[i],j=>j>=8?night:blend(band[Math.min(j,7-j)],gilt,.48*(i/9)**3),HORN);
 }
 m.fan(rows.at(-1),gilt,HORN);
 if(upper)for(const s of sides){
  const fold=[[s*.04,.043,.153],[s*.036,.046,.169],[s*.032,.042,.192],[s*.026,.038,.227]];
  wire(m,fold,[.001,.005,.004,.0005],night,HORN);
  wire(m,fold.map(v=>shift(v,.001*s,.004,0)),[.0006,.002,.001,.0004],ice,HORN);
 }
}

// Two unequal webs rise to a curved shaft. Stagger the short barbs so
// the pale trailing edge breaks into separate points against the water.
function plume(m,s,a,b,width,bow,c,light){
 const length=Math.hypot(b[1]-a[1],b[2]-a[2]);
 const at=(t,u,d)=>{
  const stroke=width*u;
  return shift(lerp(a,b,t),s*(.014*sin(PI*t)+d*width),
   bow*sin(PI*t)+stroke*(a[2]-b[2])/length,stroke*(b[1]-a[1])/length);
 };
 let row;
 for(const [t,h] of [[0,.11],[.134,.45],[.284,.847],[.496,1],[.724,.61],[.901,.28]]){
  const next=[at(t,-h,0),at(t,0,.32*h),at(t,.77*h,0)];
  if(row)m.join(row,next,i=>blend(tint(c,i?1.06:.731),light,t*t*.47),FUR,false);
  row=next;
 }
 for(let i=0;i<2;i++)m.tri(row[i],row[i+1],b,i?light:blend(c,light,.57),FUR);
 for(const t of [.29,.49,.69]){
  m.tri(at(t,0,.34),at(t+.029,-.12,.31),at(t+.233,-.84,.08),blend(c,light,.57),FUR);
 }
 m.tri(at(.251,0,.26),at(.531,.084,.334),at(.852,0,.15),light,FUR);
}

function gaze(m,s){
 const P=(u,v,d)=>[s*(.083+.42*u+.908*d),.072+.151*u+v,.107-.908*u+.42*d];
 const loop=(w,h,d,taper=0)=>Array.from({length:20},(_,i)=>{
  const a=i*TAU/20,u=cos(a);
  return P(w*u,h*sin(a)*(1-taper*Math.abs(u)),d-5*(u*w)**2);
 });
 const rim=loop(.034,.022,.002,.27),lid=loop(.03,.019,.005,.27);
 const tear=loop(.025,.014,.003,.31),iris=loop(.014,.013,.005);
 const irisEdge=loop(.0127,.0117,.006),pupil=loop(.0079,.008,.008);
 m.join(loop(.046,.036,-.018,.2),rim,i=>i<10?navy:night,FUR);
 m.join(rim,lid,i=>i<10?blend(gold,night,.38):'2f5c79',ENAMEL);
 m.join(lid,tear,'090e1f',ENAMEL);
 m.join(tear,iris,i=>i<10?night:'123c49',ENAMEL);
 m.join(iris,irisEdge,i=>i<10?'12373a':'399aa3',ENAMEL);
 m.join(irisEdge,pupil,i=>blend(i%2?'268092':'48acba',gilt,.27-.26*sin(i*TAU/20)),ENAMEL);
 m.fan(pupil,'060913',ENAMEL,P(0,0,.009));
 m.fan(loop(.0024,.0022,.0105).map(q=>shift(q,0,.004,.004)),snow,GLOW);
 m.tri(P(.006,-.007,.009),P(.008,-.006,.009),P(.007,-.005,.009),ice,GLOW);
}
function skull(m){
 m.oval([0,.048,.038],[.094,.091,.138],ice,FUR,18,10,.78);
 m.oval([0,.116,.014],[.075,.041,.091],ruby,ENAMEL,18,7,.6);
 bill(m,true);
 wire(m,[[0,.071,.128],[0,.061,.176],[0,.049,.236],[0,.025,.327],[0,.001,.405]],[.006,.005,.004,.002,.0005],gilt);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // The midnight stripe follows the orbital bone and narrows into the bill.
  wire(m,[p(.025,.044,.183),p(.052,.057,.142),p(.058,.071,.105),p(.073,.081,.047),p(.071,.077,.009),p(.037,.069,-.111)],
   [.005,.014,.022,.026,.021,.002],night,FUR,9);
  gaze(m,s);
  for(let i=0;i<5;i++){
   const k=i/4;
   plume(m,s,p(.011+.038*k,.136,.082-.018*k),p(.046+.039*k,.13-.048*k,-.316+.135*k),
    .012+.004*k,.071-.037*k,i%2?'9a1222':ruby,i%2?'ef3421':'ff9061');
  }
  for(let i=0;i<9;i++){
   const k=i/8;
   plume(m,s,p(.078,.095-.009*i,.02),p(.084+.028*k,.12-.19*k,-.258+.128*k+.018*sin(i*4)),
    .021,.034-.018*k,i%2?navy:teal,ice);
  }
  for(let i=0;i<12;i++){
   const k=i/11;
   const ripple=sin(i*1.71);
   plume(m,s,p(.068+.015*sin(k*PI),.099-.079*k+.006*ripple,.075+.013*cos(i*3.1)),
    p(.094,.112-.164*k+.012*ripple,-.089+.031*cos(i*2.7)),
    .012+.003*ripple,.019-.024*k,k<.47?night:blend('81bddd',snow,.59+.29*ripple),k<.42?teal:snow);
  }
 }
}
export function crane(art){
 const r=figure(art,'The ice crane'),{base,part}=r;
 const body=part(base,'Keel',zero,m=>{
  m.oval(zero,[.162,.189,.312],teal,FUR,15,8,.54);
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
   const t=i*.32,k=j*.047;
   const p=[.135*sin(t),.071+k,.243*cos(t)];
   const q=[.187*sin(t),-.171+k,.146*cos(t)];
   vane(m,p,q,.041,[sin(t),0,cos(t)],j%2?white:blue,[.039*sin(t),0,.042*cos(t)],false,FUR);
  }
  seal(m,[0,.006,.276],.067,ruby,6);
  for(let j=-4;j<=4;j++)vane(m,[0,.042,-.117],[.053*j,-.062,-.631+.07*Math.abs(j)],
   .056,[0,1,-.34],j%2?white:blue,[.016*j,.131,0],j%2?ice:false,FUR);
 });
 const wings=sides.map(s=>part(body,'Ice primaries',[s*.119,.035,.058],m=>feathers(m,s)));
 const stem=part(body,'Lower neck',[0,.097,.14],m=>{
  const path=[[0,0,0],[0,.067,.049],[0,.173,.044],[0,.256,-.026],[0,.331,-.044]];
  wire(m,path,[.1,.083,.062,.051,.058],ice,FUR,13);
  for(const s of sides)wire(m,path.map((p,i)=>shift(p,s*(.075-.006*i),0,.022)),.009,teal,FUR);
  m.rod([0,.164,.043],[0,.198,.024],.068,.066,gilt,METAL,12);
 });
 const throat=part(stem,'Upper neck',[0,.331,-.044],m=>{
  const path=[[0,-.021,0],[0,.073,-.036],[0,.173,-.049],[0,.267,-.016],[0,.328,.076]];
  wire(m,path,[.058,.056,.053,.055,.071],snow,FUR,12);
  for(const s of sides){
   wire(m,path.map(p=>shift(p,.048*s,0,-.019)),.012,navy,FUR);
   for(let j=0;j<10;j++)plume(m,s,[s*.038,.32-j*.013,.044-j*.006],
    [s*.06,.261-j*.016,-.182+.052*sin(j*2.83)],.025,.006,j%2?teal:navy,ice);
  }
 });
 const head=part(throat,'Crimson poll',[0,.322,.074],skull);
 const lowerBill=part(head,'Bill',[0,.012,.124],m=>bill(m,false));
 r.contact=r.socket(head,[0,0,.405]);
 const legs=sides.map(s=>leg(r,s));
 r.pose=({t,move,wind,push,hit,guard,fall})=>{
  const f=1-fall,h=.688+.013*cos(2*t)*f+.021*move*sin(16.28*t)-.309*fall-.035*push-.097*guard;
  const z=-.067+.131*push-.036*hit;
  body.position.set(0,h,z);
  body.rotation.set(.013*sin(t*2.2)*f+.102*move-.216*wind+.249*push+.341*fall,.083*move*sin(t*8.14),.49*fall);
  stem.rotation.x=-.146+.055*sin(1.78*t)*f-.371*wind+.791*push-.262*hit-.181*guard+1.127*fall;
  throat.rotation.x=.281-.077*sin(1.78*t)*f+.199*push+.271*guard+1.414*fall;
  head.rotation.set(-.083+.119*wind-.99*push+.371*hit-.081*guard-.34*fall,.193*sin(t*1.9)*f,0);
  lowerBill.rotation.x=.452*wind+.031+.221*push;
  sides.forEach((s,i)=>{
   wings[i].rotation.set(.096*move+.274*wind-.095*fall,s*(-.137-.891*wind-.471*push+.319*fall),
    s*(.187+.063*sin(2*t)*f+.534*move+.85*wind+.498*push-.395*guard-.247*fall));
   legs[i](t,move,wind,push,fall,h,z);
  });
 };
 return r;
}
