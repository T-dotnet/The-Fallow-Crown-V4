// The glacier crane folds each half of the long neck independently.
// Every primary has a dark web, a silver edge and a face of blue ice.
import {sin,cos,zero,shift,lerp,tint,gilt,gold,METAL,GLOW,ENAMEL,HORN,FUR,STEEL} from '../shrine/forge.mjs';
import {figure,sides,night,ice,spark,eye,vane,crystal,wire,link,hinge,seal} from './foes-work.mjs';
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
function skull(m){
 m.oval([0,.048,.038],[.094,.091,.138],ice,FUR,14,8,.55);
 m.oval([0,.116,.014],[.075,.041,.091],ruby,ENAMEL,14,6);
 m.rod([0,.031,.121],[0,.001,.401],.047,.003,teal,HORN,8);
 wire(m,[[0,.075,.128],[0,.049,.236],[0,.001,.405]],[.011,.009,.001],gilt);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  wire(m,[p(.019,.041,.189),p(.079,.069,.116),p(.089,.074,.027),p(.037,.056,-.137)],
   [.011,.031,.041,.002],navy,ENAMEL,6);
  eye(m,p(.084,.074,.104),.02,spark,GLOW);
  eye(m,p(.09,.077,.115),.011,night);
  wire(m,[p(.046,.139,.051),p(.063,.212,-.131),p(.021,.143,-.302)],
   [.011,.023,.001],ruby,FUR);
  for(let i=0;i<3;i++)
   vane(m,p(.077,.057-.01*i,.013),p(.106,.109-.063*i,-.24+.028*i),.029,
    p(1,.17,0),blue,p(.018,.013,0),i===1?ice:false);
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
   for(let j=0;j<3;j++)vane(m,[s*.016,.312-j*.037,.041],[s*.061,.23-j*.056,-.148],.043,[s,0,0],
    blue,[.01*s,.007,-.026],false,FUR);
  }
 });
 const head=part(throat,'Crimson poll',[0,.322,.074],skull);
 const bill=part(head,'Bill',[0,.012,.124],m=>m.rod(zero,[0,-.021,.272],.026,.001,navy,HORN,8));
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
  bill.rotation.x=.452*wind+.031+.221*push;
  sides.forEach((s,i)=>{
   wings[i].rotation.set(.096*move+.274*wind-.095*fall,s*(-.137-.891*wind-.471*push+.319*fall),
    s*(.187+.063*sin(2*t)*f+.534*move+.85*wind+.498*push-.395*guard-.247*fall));
   legs[i](t,move,wind,push,fall,h,z);
  });
 };
 return r;
}
