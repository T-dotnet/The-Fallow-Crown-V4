// The glacier crane folds each half of the long neck independently.
// Every primary has a dark web, a silver edge and a face of blue ice.
import {PI,TAU,sin,cos,zero,shift,lerp,tint,blend,clamp,gilt,gold,METAL,ENAMEL,HORN,FUR,GLOW} from '../../../shrine/forge.mjs';
import {figure,sides,night,ice,crystal,link,hinge,seal} from '../../../lantern/foes-work.mjs';
import {egg,bone,sweep,turned,mottle} from '../v3/command/spirit-sculpt.mjs';
import {mould,cord,tuft,spun} from './foes-sculpt.mjs';
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const snow='f5ffff',ruby='d62418',teal='2685af',navy='183773';
const blue=[night,teal,ice],white=['75b5dc',ice,snow];

// A contour feather with a soft flat vane, and a shaft where it is lit.
function quill(m,a,b,w,normal,col,curve=zero,rib=false){
 const [base,mid,tip]=col,bend=add(curve,mul(unit(normal),w*.12));
 tuft(m,a,b,w,normal,bend,base,blend(mid,tip,.45),FUR,.2,9);
 if(rib)cord(m,[lerp(a,b,.06),add(add(lerp(a,b,.5),bend),mul(unit(normal),w*.2)),b],
  [.0045,.0035,.0006],rib===true?gilt:rib,METAL,5);
}
function feathers(m,s){
 const f=mould(m,[egg([0,0,-.02],[.075,.115,.14],0),egg([0,-.04,-.14],[.052,.085,.13],.06),
  bone([0,.055,.05],[0,.07,-.06],.052,.04,.04)],.016);
 f.skin(m,([x,y,z])=>blend(night,teal,clamp(.35+y*3+1.3*(mottle(x*40,y*40,z*18)-.5))),FUR);
 // Four ranks of overlapping vanes, then long splintered primary tips.
 // The cobalt backs are picked out in white along the lower edge.
 for(let i=0;i<8;i++){
  const a=i/7;
  const A=[.051*s,.091-.124*a,.027-.083*a];
  const B=[(.211-.071*a)*s,-.109-.247*a,-.493+.287*a];
  const front=[s,.496,0];
  quill(m,A,B,.05,front,i<5?blue:white,[s*.042,.032,-.027],i%3===0?ice:false);
  for(let j=0;j<3;j++){
   const p=shift(A,.026*j*s,.037*j,.041*j),q=lerp(p,B,.814-j*.164);
   quill(m,p,shift(q,.03*s,.021,-.029),.043-j*.005,front,
    j===1?['1c446c','438dc0',ice]:white,[s*.046,.021,-.024],j===0&&i%2===1?ice:false);
  }
  if(i%2===0)crystal(m,lerp(A,B,.436),shift(B,0,-.047,-.084),.029,blue,i);
 }
 cord(m,[[.026*s,.07,.159],[.082*s,.147,.031],[.129*s,.117,-.167],[.201*s,.021,-.33]],
  [.009,.018,.011,.002],gilt);
}
function leg(r,s){
 const {part,base}=r;
 const thigh=part(base,'Leg',zero,m=>{
  turned(m,[[-.32,.018,.018],[-.268,.018,.018],[-.173,.027,.027],[-.11,.056,.06],[-.02,.068,.074],[.06,.058,.062],[.092,.02,.022]],
   u=>u<.32?navy:blend(navy,teal,clamp((u-.32)*4)),FUR,{seg:22,n:18});
  for(let i=0;i<9;i++){
   const a=i*TAU/9,x=.05*sin(a),y=.052*cos(a);
   quill(m,[x,.015,y],[x*.55,-.235-.02*(i%2),y*.55-.012],.022,[x,0,y],white);
  }
 });
 const ankle=part(base,'Tarsus',zero,m=>{
  cord(m,[zero,[0,-.13,0],[0,-.267,.005],[0,-.345,0]],[.026,.017,.016,.021],night,HORN,12);
  m.oval(zero,[.031,.031,.028],navy,ENAMEL,16,10);
  for(const y of [-.057,-.081,-.291])spun(m,[0,y,0],[[0,.022],[.003,.028],[.011,.028],[.014,.022]],gilt,METAL,18);
 });
 const foot=part(base,'Web',zero,m=>{
  for(let j=-1;j<=1;j++){
   const p=[[0,.043,0],[j*.047,.026,.076],[j*.111,.011,.187-.039*Math.abs(j)]];
   cord(m,p,[.017,.012,.006],navy,HORN,9);
   cord(m,[p[2],shift(p[2],j*.005,-.002,.009),shift(p[2],j*.009,-.008,.018)],[.008,.005,.0006],gilt,METAL,7);
  }
  cord(m,[[0,.049,0],[0,.013,-.024],[.013,.01,-.081]],[.019,.013,.004],night,HORN,9);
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
 // Each mandible is shaped round a dark cutting line. The lower half is
 // authored in the moving jaw's frame so both tips still meet at rest.
 const z=upper?.119:0,long=upper?.286:.276;
 const line=v=>{const t=clamp(v);return [0,(upper?.019:.004)*(1-t)-.018*t+.007*sin(t*PI),z+t*long]};
 const tone=upper?['7098ae',navy,teal]:['44658d','102443','355c78'];
 sweep(m,line,u=>[.049*Math.max(0,1-u**1.17)+.0015,(upper?.036:.024)*(1-u)+.0012],(u,a)=>{
  const side=upper?sin(a):-sin(a);
  return side<-.25?night:blend(blend(tone[0],tone[1],clamp(1.6*side)),gilt,clamp(u*u*u*.9));
 },HORN,{seg:26,n:16,face:[0,1,0],cap:true});
 if(upper)for(const s of sides){
  const fold=[[s*.04,.041,.153],[s*.036,.044,.169],[s*.032,.04,.192],[s*.026,.036,.227]];
  cord(m,fold,[.001,.005,.004,.0005],night,HORN,6);
  cord(m,fold.map(v=>shift(v,.001*s,.004,0)),[.0006,.002,.001,.0004],ice,HORN,5);
 }
}

// A crest plume: a narrow feather bowed upward, pale along its end.
function plume(m,s,a,b,width,bow,c,light){
 tuft(m,a,b,width*1.15,[s,.25,0],[s*.016,bow,0],c,blend(c,light,.62),FUR,.22,8);
}

function gaze(m,s){
 const P=(u,v,d)=>[s*(.083+.42*u+.908*d),.072+.151*u+v,.107-.908*u+.42*d];
 const loop=(w,h,d,taper=0)=>Array.from({length:28},(_,i)=>{
  const a=i*TAU/28,u=cos(a);
  return P(w*u,h*sin(a)*(1-taper*Math.abs(u)),d-5*(u*w)**2);
 });
 const rim=loop(.034,.022,.002,.27),lid=loop(.03,.019,.005,.27);
 const tear=loop(.025,.014,.003,.31),iris=loop(.014,.013,.005);
 const irisEdge=loop(.0127,.0117,.006),pupil=loop(.0079,.008,.008);
 m.join(loop(.046,.036,-.018,.2),rim,i=>i<14?navy:night,FUR);
 m.join(rim,lid,i=>i<14?blend(gold,night,.38):'2f5c79',ENAMEL);
 m.join(lid,tear,'090e1f',ENAMEL);
 m.join(tear,iris,i=>i<14?night:'123c49',ENAMEL);
 m.join(iris,irisEdge,i=>i<14?'12373a':'399aa3',ENAMEL);
 m.join(irisEdge,pupil,i=>blend(i%2?'268092':'48acba',gilt,.27-.26*sin(i*TAU/28)),ENAMEL);
 m.fan(pupil,'060913',ENAMEL,P(0,0,.009));
 m.fan(loop(.0024,.0022,.0105).map(q=>shift(q,0,.004,.004)),snow,GLOW);
 m.tri(P(.006,-.007,.009),P(.008,-.006,.009),P(.007,-.005,.009),ice,GLOW);
}
function skull(m){
 const f=mould(m,[egg([0,.048,.036],[.092,.089,.132],0),egg([0,.028,.11],[.056,.052,.066],.04),
  egg([0,.07,-.035],[.074,.07,.09],.05),egg([0,.108,.02],[.07,.046,.09],.022)],.0095);
 f.skin(m,([x,y,z])=>{
  const feather=1.1*(mottle(x*60,y*60,z*22)-.5);
  if(y-.014*sin(z*30)>.113-.1*Math.max(0,z-.04))return blend('8f1018','ee3a1c',clamp(.45+feather));
  return blend('a8dcee',snow,clamp(.6+feather+2*y-z));
 },FUR);
 bill(m,true);
 cord(m,[[0,.072,.132],[0,.061,.176],[0,.049,.236],[0,.025,.327],[0,.001,.405]],[.006,.005,.004,.002,.0005],gilt);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // The midnight stripe follows the orbital bone and narrows into the bill.
  cord(m,[p(.025,.044,.183),p(.052,.057,.142),p(.058,.071,.105),p(.075,.081,.047),p(.073,.077,.009),p(.037,.069,-.111)],
   [.005,.014,.022,.026,.021,.002],night,FUR,12);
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
  const f=mould(m,[egg([0,0,.02],[.15,.172,.25],0),egg([0,.035,.17],[.108,.128,.13],.08),
   egg([0,.01,-.18],[.11,.115,.17],.08),bone([0,.06,.13],[0,.12,.17],.09,.066,.05)],.019);
  f.skin(m,([x,y,z])=>blend(navy,teal,clamp(.5+2.4*y+1.4*(mottle(x*26,y*26,z*14)-.5))),FUR);
  for(let j=0;j<3;j++)for(let i=-6;i<=6;i++){
   const t=i*.23+(j%2)*.11,k=j*.052;
   const p=[.138*sin(t),.074+k-.02*j*j,.25*cos(t)-.015*j];
   const q=[.19*sin(t),-.165+k,.15*cos(t)-.015*j];
   quill(m,p,q,.031,[sin(t),0,cos(t)],j%2?white:blue,[.042*sin(t),0,.048*cos(t)]);
  }
  seal(m,[0,.006,.276],.067,ruby,6);
  for(let j=-5;j<=5;j++)quill(m,[0,.042,-.117],[.044*j,-.062,-.631+.058*Math.abs(j)],
   .046,[0,1,-.34],j%2?white:blue,[.013*j,.131,0],j%2?ice:false);
 });
 const wings=sides.map(s=>part(body,'Ice primaries',[s*.119,.035,.058],m=>feathers(m,s)));
 const stem=part(body,'Lower neck',[0,.097,.14],m=>{
  const path=[[0,0,0],[0,.067,.049],[0,.173,.044],[0,.256,-.026],[0,.331,-.044]];
  cord(m,path,[.1,.078,.06,.052,.058],ice,FUR,20);
  for(const s of sides)cord(m,path.map((p,i)=>shift(p,s*([.094,.073,.056,.049,.054][i]),0,.012)),.009,teal,FUR,8);
  spun(m,[0,.164,.043],[[0,.062],[.006,.07],[.028,.069],[.034,.06]],gilt,METAL,24);
 });
 const throat=part(stem,'Upper neck',[0,.331,-.044],m=>{
  const path=[[0,-.021,0],[0,.073,-.036],[0,.173,-.049],[0,.267,-.016],[0,.328,.076]];
  cord(m,path,[.058,.052,.052,.056,.066],snow,FUR,20);
  for(const s of sides){
   cord(m,path.map((p,i)=>shift(p,s*([.054,.05,.05,.053,.062][i]),0,-.012)),.012,navy,FUR,8);
   for(let j=0;j<10;j++)plume(m,s,[s*.038,.32-j*.013,.044-j*.006],
    [s*.06,.261-j*.016,-.182+.052*sin(j*2.83)],.021,.006,j%2?teal:navy,ice);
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
