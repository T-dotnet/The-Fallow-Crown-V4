import {mantle,pauldron,glove,scarf,surcoat} from './vestments.mjs';
import {sunShield,crownSword} from './crown-work.mjs';
import {scaleRelief,belt,tabard,vambrace,greave,boot} from './cuirass.mjs';
import {STEEL,LEATHER} from './materials.mjs';
import {likeness,throat} from './likeness.mjs';
import {gauntlet} from './mara-gauntlet.mjs';
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,rng,add,sub,mul,lerp,arc,shift,spin,tint,blend,group,STONE,METAL,GLOW,WOOD,MOSAIC,LEAF,CLOTH,FOAM,gold,gilt,brass,ink,ivory,red,unit,cross,front,side,up,zero,clamp,smooth,FACE,SKIN,ENEMY} from './forge.mjs';
import {point,cell,aim} from './board.mjs';
const leather='4e2b23',blue='203852',night='132335',black='191b24',wear='717b81',silver='b7bdbe',white='fff2c7',rust='94341b';
const metal='b47a34';
const part=(parent,paint,at,make)=>{const m=new Forge();make(m);return m.bake(parent,paint,at)};
const rod=(m,a,b,w,c=gold)=>m.rod(a,b,w,w*.94,c,METAL,5,false);
function fillet(m,y,x,z,h,c){
 m.lathe([0,y,0],[[0,x*.96,z*.96],[h*.26,x,z],[h*.8,x,z],[h,x*.96,z*.96]],c,METAL,13,0,.4,null,false);
}
function face(m,fen){
 if(!fen){likeness(m);return;}
 const a=fen?'a6633e':'c38860',h=fen?'302222':'48281f';
 const profile=[[0,.028,.052,.044],[.013,.044,.058,.042],[.037,.066,.071,.032],[.074,.089,.083,.024],[.104,.094,.087,.019],[.133,.096,.088,.011],[.171,.093,.092,0],[.202,.074,.08,-.013],[.23,.037,.04,-.017],[.241,.006,.007,-.021]];
 const marks=fen?[[0,1213],[.022,1090],[.046,944],[.08,798],[.11,589],[.131,529],[.178,300],[.24,82]]:[[0,1049],[.022,985],[.046,879],[.08,779],[.11,579],[.131,506],[.178,297],[.24,180]];
 function sample(list,y,col){
  let j=0;while(j<list.length-2&&list[j+1][0]<y)j++;
  const u=list[j],v=list[j+1];return u[col]+(v[col]-u[col])*clamp((y-u[0])/(v[0]-u[0]));
 }
 const pos=(t,y)=>{
  const x=sample(profile,y,1)*sin(t)*(fen?1.06:1),z=sample(profile,y,3)+sample(profile,y,2)*cos(t);
  const relief=(a,b,c,d)=>Math.exp(-(((Math.abs(x)-a)/c)**2+((y-b)/d)**2));
  const f=.025*relief(0,.081,.017,.017)+.012*relief(0,.103,.015,.035)-.013*relief(.04,.11,.022,.015)+.009*relief(.057,.082,.022,.031)+.007*relief(0,.045,.02,.008);
  return [x,y,z+f*clamp(cos(t))];
 };
 const pt=(i,j)=>{
  const t=(i/36-.5)*TAU,y=j*.24/29,p=pos(t,y);
  const n=unit(cross(sub(pos(t+.02,y),pos(t-.02,y)),sub(pos(t,y+.001),pos(t,y-.001))));
  return {p,n,uv:[.5+p[0]*(fen?2.75:2.55),1-sample(marks,y,1)/1254]};
 };
 const rows=Array.from({length:30},(_,j)=>Array.from({length:37},(_,i)=>pt(i,j)));
 for(let j=0;j<29;j++)for(let i=0;i<36;i++){
  const q=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]];
  m.quad(...q.map(o=>o.p),a,i>=11&&i<25?(fen?ENEMY:FACE):SKIN,q.map(o=>o.n),q.map(o=>o.uv));
 }
 for(const s of [-1,1]){
  m.oval([s*.092,.083,.008],[.014,.028,.021],a,SKIN,8,5,.82);
  m.oval([s*.096,.062,.015],[.006,.009,.006],gold,METAL,6,4);
 }
}
function scaleMail(m,q,w,h,ang,c,edge=gold,pattern=null){
 const P=(x,y,z)=>add(q,spin([x*w,y*h,z*h],ang));
 plate(m,P,h,ang,c,edge,pattern);
}
function plate(m,P,h,ang,c,edge,pattern){
 const loop=(s,d)=>[P(-s,.5,d),P(s,.5,d),P(s,-.08,d+.05),P(.76*s,-.34,d+.075),P(0,-.55,d+.106),P(-.76*s,-.34,d+.075),P(-s,-.08,d+.05)];
 const outer=loop(1,0),inner=loop(.87,.014).map(v=>shift(v,0,h*.047));
 m.join(outer,inner,edge,METAL);
 const high=P(.05,.01,.15);
 m.fan(inner,c,pattern===null?METAL:STEEL,high);
 if(pattern!==null)scaleRelief(m,P,pattern,inner,high,ang);
}
function body(m,fen,ranger){
 const cloth=fen?(ranger?'485b5b':'701e1b'):blue;
 m.lathe(zero,[[-.03,.136,.096],[.1,.116,.086],[.17,.138,.102],[.265,.184,.131],[.33,.18,.118],[.385,.145,.093],[.412,.066,.062]],cloth,CLOTH,15,0,.52);
 for(let j=0;j<5;j++){
  const x=[.128,.134,.155,.174,.183][j],z=[.094,.099,.12,.133,.125][j];
  for(let i=-4;i<=4;i++){
   const a=(i+(j%2)*.49)*.388;
   const tone=fen?['3a3632','624528','4a3931'][j%3]:[blue,'22334d','354761'][j%3];
   scaleMail(m,[x*sin(a),.087+.053*j-.015*cos(a),z*cos(a)],x*.213,.08,a,tone,fen?gold:brass,fen?null:((i+j)&1));
  }
 }
 m.lathe(zero,[[.267,.186,.139],[.318,.211,.14],[.374,.18,.109],[.391,.12,.094]],fen?'383039':blue,METAL,15,0,.44);
 fillet(m,.28,.198,.145,.013,gold);fillet(m,.365,.193,.117,.012,gold);
 if(fen)m.lathe(zero,[[.373,.062,.062],[.47,.061,.061],[.52,.053,.05]],'926146',SKIN,10);
 else throat(m,true);
 if(fen)for(let i=0;i<3;i++){
  const h=.373+i*.024;
  m.lathe(zero,[[h,.16-i*.017,.113],[h+.032,.163-i*.018,.121],[h+.058,.13-i*.019,.095]],fen?['671916','892419','ae301b'][i]:['9f1810','c5210c','ff4018'][i],CLOTH,18,i*.23,.66,(v,a)=>shift(v,0,.014*sin(2*a+i*.72)-.027*cos(a)));
 }
 if(!fen){belt(m);mantle(m);return;}
 m.lathe(zero,[[.012,.154,.118],[.081,.142,.112]],leather,CLOTH,16);
 for(const h of [.014,.074])fillet(m,h,.156-h*.1,.121-h*.08,.006,brass);
 m.box([0,.045,.123],[.081,.064,.021],gold,METAL);
 m.box([0,.046,.138],[.055,.042,.012],leather);
 m.oval([0,.045,.148],[.014,.018,.009],gilt,METAL,5,4);
 for(const s of [-1,1]){
  rod(m,[s*.113,.361,.084],[0,.243,.148],.008,gold);
  m.oval([s*.127,.348,.09],[.026,.028,.024],gilt,METAL,8,4);
 }
 m.panel([[0,.294,.152],[.039,.247,.165],[0,.19,.143],[-.039,.247,.165]],gold,METAL,.01);
 m.panel([[0,.274,.162],[.022,.244,.173],[0,.209,.154],[-.022,.244,.173]],fen?'c6390f':'147784',METAL,.008);
}
function skirt(m,fen){
 const lining=fen?[[-.211,.219,.166],[-.12,.184,.142],[.032,.137,.105]]:
  [[-.211,.21,.157],[-.12,.173,.134],[.006,.132,.102]];
 m.lathe(zero,lining,fen?'74191a':blue,CLOTH,18,0,.36,(p,a)=>
  shift(p,0,(fen?.024:.009)*sin(4*a),(fen?.008:.004)*sin(6*a)));
 for(let j=0;j<3;j++)for(let i=0;i<15;i++){
  const a=i*TAU/15;
  if(i===0)continue;
  const x=.208-j*.021,z=.174-j*.017;
  if(fen){scaleMail(m,[x*sin(a),-.149+j*.066,z*cos(a)],x*.221,.103,a,'493733');continue}
  // The tapered hip plates follow the same ellipse even at the belt.
  // Each pointed lip projects in front of the shoulder of the row below.
  const top=j===2,h=top?.085:.103,y=top?-.027:-.149+j*.066;
  const tasset=(u,v,d)=>{
   const t=a+u*PI/15,depth=(d-.372*(v+.095))*h+(top?.003:0);
   return [(x+depth)*sin(t),y+v*h,(z+depth)*cos(t)];
  };
  plate(m,tasset,h,a,night,gold,2+((i+j)&1));
 }
 if(!fen)return tabard(m);
 const p=[[-.055,.008,.123],[.059,.008,.124],[.074,-.193,.18],[.002,-.257,.194],[-.068,-.195,.181]];
 m.panel(p,fen?'82201a':ivory,CLOTH,.008);
 m.tube([...p,p[0]],.006,gold,METAL,4);
 rod(m,[0,-.036,.15],[0,-.213,.201],.006,fen?gilt:brass);
}
function head(m,fen,ranger){
 face(m,fen);
 if(!fen)return;
 // The two temple guards have different silhouettes and armour weights.
 m.lathe(zero,[[.136,.122,.121],[.188,.121,.133],[.246,.092,.1],[.284,.033,.036],[.308,.017,.02]],ranger?'303c3c':'392c27',METAL,12,0,.56);
 fillet(m,.136,.132,.136,.026,gold);fillet(m,.177,.125,.133,.008,brass);
 if(ranger){
  m.lathe(zero,[[.127,.204,.2],[.137,.209,.2],[.172,.123,.119]],'494b46',METAL,12);
  fillet(m,.128,.211,.204,.009,gold);
 }else{
  m.tube([[0,.26,.06],[0,.378,.058],[0,.411,-.051],[0,.37,-.182],[0,.242,-.212],[0,.122,-.207]],[.027,.049,.061,.05,.023,.003],'841514',CLOTH,8);
  m.rod([0,.16,.135],[0,.299,.023],.018,.013,gilt,METAL);
  m.rod([0,.122,.14],[0,.173,.154],.015,.009,gilt,METAL);
 }
 for(const s of [-1,1]){
  const path=[[s*.09,.16,.09],[s*.128,.15,.01],[s*.115,.024,-.017],[s*.071,-.005,.103],[s*.058,.075,.119]];
  m.panel(path,ink,METAL,.018,gold);m.tube([...path,path[0]],.006,gold,METAL,4);
 }
}
function blade(m,fen,ranger){
 if(ranger){
  const arc=[[-.027,-.53,.014],[.003,-.44,-.061],[0,-.3,.021],[0,-.19,.054],[0,0,.017],[0,.2,.054],[0,.3,.04],[0,.46,-.064],[.014,.54,.014]];
  m.tube(arc,[.003,.009,.015,.018,.023,.018,.014,.009,.003],gold,METAL,6);
  rod(m,arc[0],arc[8],.002,ivory);return;
 }
 if(fen){
  m.rod([0,-.64,0],[0,.972,0],.022,.017,leather,WOOD,8);
  for(const a of [-.64,.13,.86,.92])fillet(m,a,.026,.026,.049,gold);
  m.panel([[-.075,1,0],[0,.906,.004],[.075,1,0],[0,1.305,0]],'b1ac91',METAL,.012,gold);
  rod(m,[0,.929,.012],[0,1.263,.01],.008,gilt);return;
 }
 crownSword(m);
}
function shield(m,fen){
 if(!fen)return sunShield(m);
 const n=7;
 const edge=(r,z)=>Array.from({length:n},(_,i)=>{
  const t=TAU*(i/n+.5);return [sin(t)*r*.232,cos(t)*r*.324,z];
 });
 const outer=edge(1,.018),inner=edge(.91,.033),center=edge(.67,.069);
 m.join(outer,edge(1,-.034),brass,METAL);m.join(outer,inner,gold,METAL);
 m.join(inner,center,'8e2115',METAL);m.fan(center,'5d1915',METAL,[0,0,.105]);
 m.fan(edge(1,-.031),leather,WOOD);
 m.tube([...inner,inner[0]],.006,gilt,METAL,5);
 for(let i=0;i<16;i++){
  const a=TAU*i/16,q=(t,r,z)=>[r*sin(t),r*cos(t),z];
  m.tri(q(a-.23,.061,.105),q(a+.23,.061,.105),q(a,i%2?.127:.191,i%2?.085:.049),i%2?gold:gilt,METAL);
  m.oval(q(a,.218,.027),[.007,.007,.007],gold,METAL,4,3);
 }
 m.oval([0,0,.091],[.061,.061,.048],gold,METAL,12,5,.76);
 m.oval([0,0,.138],[.027,.027,.014],'a62413',METAL,9,4);
}
// The fist closes on a vertical centre grip. Keep this on the guard itself
// so every escutcheon shares the hardware and hiding one also hides its grip.
function grip(m){
 m.rod([0,-.091,0],[0,.091,0],.021,.021,leather,WOOD,8);
 for(const side of [-1,1]){
  const y=side*.09;
  m.rod([0,y,0],[0,y,.083],.018,.021,brass,METAL,8);
  m.rod([0,y,.058],[0,y,.084],.03,.026,gold,METAL,8);
  m.rod([0,y,-.021],[0,y,.004],.011,.023,gilt,METAL,6);
 }
}
function cloak(m,fen){
 const P=(i,j)=>{
  const t=i/18,v=j/12,u=t*2-1;
  return [u*(.154+v*.193)+v*v*.074,.412-.794*v+.034*v*Math.cos(t*PI*4),-.105-.35*v*v-.087*v+.078*u*u+.035*sin(t*26+v*1.4)*(v+.4)];
 };
 for(let i=0;i<18;i++)for(let j=0;j<12;j++){
  const c=j===11?gold:i===0||i===17?(fen?brass:'b7884d'):fen?'711a18':ivory;
  m.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),c,j===11?METAL:CLOTH);
 }
}
export function soldier(id,art){
 const fen=id!=='mara',ranger=id==='extra';
 const root=group(art.actors),rig=group(root,[0,.64,0]),torso=group(rig),neck=group(torso,[0,.465,.002]);
 const make=(g,p,f)=>part(g,art.paint,p,f);
 make(rig,zero,m=>skirt(m,fen)).scale.set(.85,1.08,.85);
 make(torso,zero,m=>body(m,fen,ranger)).scale.set(.83,1.055,.84);
 make(neck,zero,m=>head(m,fen,ranger)).scale.setScalar(fen?.79:.776);
 const cape=make(torso,zero,m=>fen?cloak(m,true):surcoat(m,!!art.illumination)),tails=fen?[]:[0,1].map(k=>make(torso,zero,m=>scarf(m,k)));
 const legs=[],arms=[];
 for(const sign of [-1,1]){
  const thigh=group(rig,[sign*.077,0,0]),shin=group(thigh,[0,-.30,0]),foot=group(shin,[0,-.28,0]);
  make(thigh,zero,m=>{
   const upper=fen?[[.017,.09,.079]]:[[-.064,.061,.071],[.01,.047,.061]];
   m.lathe(zero,[[-.25,.056,.063],[-.163,.075,.084],...upper],black,CLOTH,9);
   fillet(m,-.222,.068,.077,.022,brass);
  });
  make(shin,zero,m=>{
   m.lathe(zero,[[-.248,.053,.059],[-.178,.047,.061],[-.079,.066,.082],[-.013,.067,.073]],fen?'44352a':night,fen?METAL:LEATHER,10,0,.34);
   m.oval([0,0,.05],[.069,.072,.062],fen?metal:night,fen?METAL:STEEL,9,5,.32);
   m.panel([[0,.054,.107],[.033,.001,.114],[0,-.046,.117],[-.033,.001,.114]],brass,METAL,.002);
   m.panel([[0,.043,.115],[.02,.002,.12],[0,-.026,.119],[-.02,.002,.12]],gold,METAL,.003);
   fillet(m,-.074,.067,.082,.019,gold);fillet(m,-.22,.056,.068,.013,brass);
   rod(m,[0,-.073,.081],[0,-.21,.059],.005,gold);
   if(!fen)greave(m,sign);
  });
  make(foot,zero,m=>{
   if(!fen)return boot(m);
   m.lathe([0,0,.043],[[-.074,.061,.116],[-.048,.065,.114],[-.014,.059,.096,0,-.01],[.018,.054,.064,0,-.036]],leather,WOOD,10);
   m.oval([0,-.039,.114],[.056,.032,.048],fen?brass:night,METAL,9,4);
  });
  thigh.children[1].scale.set(.83,1.19,.84);shin.children[1].scale.set(.83,1.206,.85);foot.children[0].scale.set(.88,1,.95);
  legs.push({thigh,shin,foot,sign});
  const shoulder=group(torso,[sign*.145,.348,0]),elbow=group(shoulder,[0,-.211,0]),hand=group(elbow,[0,-.198,0]);
  make(shoulder,zero,m=>{
   m.rod([0,0,0],[0,-.223,0],.07,.053,black,CLOTH,10);
   if(!fen){pauldron(m,sign);return;}
   for(let j=0;j<3;j++){
    const d=.079-j*.006;
    m.lathe([sign*.024,-.082+j*.051,0],[[-.044,d+.021,d+.039],[-.036,d+.022,d+.041],[-.021,d+.014,d+.039],[.021,d+.004,d+.018],[.042,d-.024,d-.005]],i=>i===0?gilt:i===1?brass:fen?'5b4431':blue,METAL,12,0,.42,(v,a)=>shift(v,0,-sign*.027*sin(a)),true);
   }
   for(let i=0;i<4;i++)scaleMail(m,[sign*.089,-.111+i*.042,.003],.063,.078,sign*1.47,fen?'4f3027':blue);
  });
  make(elbow,zero,m=>{
   if(!fen)return vambrace(m,sign);
   m.oval(zero,[.059,.056,.058],wear,METAL);
   m.lathe(zero,[[-.187,.042,.042],[-.08,.059,.063],[-.023,.064,.068]],fen?'43352c':blue,METAL,10);
   for(const y of [-.18,-.147,-.053])fillet(m,y,.048+(y+.18)*.14,.052+(y+.18)*.14,.012,gold);
  });
  make(hand,zero,m=>fen?glove(m,sign):gauntlet(m,sign));
  shoulder.children[1].scale.set(.79,1,.79);elbow.children[1].scale.set(.81,1,.82);hand.children[0].scale.setScalar(.85);
  arms.push({shoulder,elbow,hand,sign});
 }
 const sword=make(arms[1].hand,zero,m=>blade(m,fen,ranger));
 const guard=ranger?null:make(arms[0].hand,fen?[-.035,0,.039]:[0,0,.087],m=>shield(m,fen));
 if(guard)guard.scale.setScalar(.87);
 if(!fen)make(guard,[0,0,-.1],grip).name='Shield grip';
 const actor={root,rig,torso,neck,cape,tails,legs,arms,sword,guard,id,fen,ranger};
 root.scale.setScalar(ranger?.96:fen?1.04:1.04);
 pose(actor,0);return actor;
}
export function pose(a,t){
 const {rig,torso,neck,legs,arms,guard,sword,fen,cape,tails}=a;
 rig.position.y=.635+.005*sin(t*2.7);torso.rotation.x=.021*sin(t*2.7);neck.rotation.y=-.12;
 for(const {thigh,shin,foot,sign} of legs){
  thigh.rotation.set(-.23+.24*sign,0,.15*sign);shin.rotation.x=.36;foot.rotation.x=-thigh.rotation.x-shin.rotation.x;
 }
 for(const {shoulder,elbow,hand,sign} of arms){
  shoulder.rotation.set(.16,0,.245*sign);elbow.rotation.x=sign>0?-.92:-1.17;
  hand.rotation.x=-shoulder.rotation.x-elbow.rotation.x;
 }
 sword.rotation.set(fen?.13:2.24,fen?-.08:.43,fen?-.08:-.23);
 if(guard)guard.rotation.set(-.08,-.5,-.05);
 cape.rotation.x=.029*sin(t*2);
 tails.forEach((v,i)=>{v.rotation.y=.12*sin(t*2+i);v.rotation.x=.065*sin(t*3+i)});
}
