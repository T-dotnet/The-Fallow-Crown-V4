// The seam bull walks on cloven brass sabots. The wolf has a hollow ice
// coat: its spine and the ridges of its ribs can be seen through the pelt.
import {PI,TAU,sin,cos,zero,shift,lerp,tint,blend,ENAMEL,METAL,GLOW,
 HORN,FUR,STONE,STEEL,brass,gold,gilt} from '../shrine/forge.mjs';
import {figure,sides,eye,night,ice,spark,vane,crystal,enamel,wire,stud,seal,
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
 const p=t=>[s*(.107+.275*sin(t*2.236)),.094+.389*t**1.76,.102+.07*sin(t*TAU)-.156*t];
 const r=t=>.082*(1-t)**.8+.002;
 m.tube(line(15,p),line(15,r),(i)=>i%2?gold:ember,HORN,10);
 for(let i=0;i<11;i++){
  const t=i/13;
  m.rod(p(t),p(t+.024),r(t)+.004,r(t+.024)+.004,i%3?ochre:gilt,METAL,10,false);
 }
 const p0=p(.24);
 m.ring(shift(p0,0,-.086,.011),.044,.059,gold,METAL,14,'xy');
 crystal(m,shift(p0,0,-.125,.011),shift(p0,0,-.219,.01),.029,geode,s);
}
function skull(m,bull){
 const w=bull?.18:.132,n=bull?.256:.32,d=bull?.111:.061;
 m.oval([0,.026,.062],[w,bull?.199:.151,.163],bull?shale:azure,bull?STONE:FUR,14,8,.41);
 m.oval([0,-.024,n-.083],[d*1.156,.076,.133],bull?ochre:ice,bull?STONE:FUR,12,6,.51);
 m.oval([0,-.021,n+.021],[d,.057,.044],night,ENAMEL,10,5,.38);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  if(bull){
   horns(m,s);
   enamel(m,[p(.081,.05,.006),p(.268,.062,-.057),p(.207,-.037,-.029)],
    p(.197,.031,.007),ochre,gold);
   wire(m,[p(.116,-.025,.166),p(.126,.044,.079),p(.083,.121,.067)],.026,slate,STONE,6);
  }else{
   const ear=[p(.025,.121,.012),p(.162,.321,-.085),p(.146,.081,.037)];
   enamel(m,ear,p(.107,.178,.021),navy,ice);
   m.fan(ear,azure,FUR,p(.102,.151,-.083));
   for(let i=0;i<5;i++){
    const q=p(.103,.091-i*.041,.113);
    vane(m,q,p(.243-.019*i,.221-i*.102,-.146),.059,[s*.563,0,1],glacier,[s*.037,0,.023],i===2?ice:false,FUR);
   }
   for(let i=0;i<3;i++)m.rod(p(.063,-.056,n-.109+i*.046),p(.061,-.114-.019*i,n-.088+i*.044),
    .015,.001,snow,HORN,5);
  }
  const brow=p(w*.603,.068,.182);
  m.oval(brow,[.052,.041,.029],night,ENAMEL,9,4);
  m.oval(shift(brow,0,.002,.027),[.032,.019,.016],bull?ember:spark,GLOW,9,4);
  wire(m,[p(.033,.076,.215),p(w*.708,.113,.184),p(w*1.18,.104,.026)],
   [.013,.032,.006],bull?gold:ice,bull?METAL:STEEL);
  eye(m,p(d*.475,-.022,n+.061),.013,bull?ochre:azure);
 }
 if(bull){
  // The nose ring points forward even as the head digs for the charge.
  m.ring([0,-.099,n+.071],.059,.078,gilt,METAL,18,'xy');
  for(const s of sides)eye(m,[s*.045,-.054,n+.063],.019,gold,METAL);
  seal(m,[0,.14,.208],.077,vein,6,true);
 }else stud(m,[0,.136,.209],.029,.064,ice);
}
function mane(m,bull){
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  const v=(r,y,z)=>[r*sin(a),r*cos(a)+y,z];
  if(bull){
   crystal(m,v(.16,.043,-.037),v(.283,.021,-.095),.064,i%5?['25192c','573844','906b53']:citrine,i);
  }else vane(m,v(.1,.061,-.01),v(.277,-.029,-.228),.067,v(1,0,.45),
   [navy,'579ed4',snow],v(.077,0,.043),i%4===0?ice:false,FUR);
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
 const neck=part(body,'Ruff',[0,.082,.261],m=>mane(m,bull));
 const head=part(neck,'Brow',[0,.018,.112],m=>skull(m,bull));
 const jaw=part(head,'Jaw',[0,-.073,.119],m=>{
  m.oval([0,-.025,.061],[bull?.11:.056,.043,bull?.093:.141],bull?slate:navy,bull?STONE:FUR,10,5);
  if(!bull)for(const s of sides)m.rod([s*.043,-.022,.153],[s*.043,.041,.172],.017,.002,ice,HORN,5);
 });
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
