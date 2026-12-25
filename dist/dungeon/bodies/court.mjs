// The Hollow Court: servants who stayed after the crown went dark.
import {figure,line,wire,sides,night,enamel,crystal,vane,stud,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,
 METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,bone,iron,fire,ember,teal,frost,violet,jawBone,robe,rags,taper,flame,chain,band,claws,sinkInto,flicker,finish} from './craft.mjs';

const royal='3f2f86',deep='1d1945',silver='b9c2d8';
function crownPiece(m,p,r,h,c=gilt,gem=violet,n=7){
 band(m,p,r,c,r*.09);band(m,shift(p,0,h*.28),r*1.02,c,r*.06);
 for(let i=0;i<n;i++){const a=i*TAU/n,w=PI/n*.72;const b=k=>arc(p,a+k*w,r,h*.26);m.tri(b(-1),b(1),arc(p,a,r*1.13,h),c,METAL);m.tri(b(1),b(-1),arc(p,a,r*1.13,h),brass,METAL);m.oval(arc(p,a,r*1.13,h),[r*.12,r*.12,r*.12],gem,GLOW,6,4)}
}

// The armour bows to nobody. The crown it guards hangs where a head was.
function crownlessKnight(art){
 const r=figure(art,'Crownless Knight'),{base,part}=r;
 const legs=sides.map(s=>part(base,'Greave',[s*.14,.62,0],m=>{
  m.lathe([0,-.3,0],[[0,.075],[.12,.1],[.3,.1]],silver,STEEL,9);m.oval([0,-.3,.03],[.085,.085,.095],gilt,METAL,9,5);m.lathe([0,-.57,0],[[0,.075],[.14,.092],[.26,.07]],silver,STEEL,9);m.lathe([0,-.62,.06],[[0,.08,.15],[.05,.07,.12],[.09,.05,.05]],gilt,METAL,9);
 }));
 const body=part(base,'Empty plate',[0,.62,0],m=>{
  rags(m,zero,.19,.1,.34,8,royal,.2);
  m.lathe(zero,[[0,.16,.13],[.1,.17,.14],[.34,.29,.2],[.52,.27,.19],[.58,.15,.13]],(j,i)=>i%7===0?gilt:silver,STEEL,14,0,.25);
  // Nothing looks out of the collar.
  m.lathe([0,.56,0],[[0,.15,.13],[.09,.17,.15]],gilt,METAL,14,0,0,null,false);m.oval([0,.59,0],[.14,.025,.12],night,ENAMEL,12,4);m.oval([0,.6,0],[.08,.015,.07],violet,GLOW,10,3);
  seal(m,[0,.34,.21],.105,violet,8,true);
 });
 const cape=part(body,'Cape',[0,.5,-.17],m=>{
  const P=(u,v)=>[(u-.5)*(.52+.42*v)+.03*sin(u*17),-.98*v+.06*sin(u*9)*v,-.05-.24*v-.06*cos(u*15)];
  for(let i=0;i<8;i++)for(let j=0;j<5;j++){const q=[P(i/8,j/5),P(i/8,(j+1)/5),P((i+1)/8,(j+1)/5),P((i+1)/8,j/5)];const c=j===4?gilt:i%2?royal:'543fae';m.quad(...q.slice().reverse(),c,CLOTH);m.quad(...q,'30205e',CLOTH)}
 });
 const crown=part(base,'Hanging crown',[0,1.47,0],m=>{crownPiece(m,zero,.155,.2);m.oval([0,.05,0],[.05,.05,.05],violet,GLOW,8,5)});
 const arms=sides.map(s=>part(body,'Pauldron arm',[s*.29,.46,0],m=>{
  m.lathe([s*.03,-.03,0],[[-.08,.15,.15],[.02,.16,.16],[.1,.09,.09]],silver,STEEL,10);band(m,[s*.03,-.1,0],.15,gilt,.014);
  vane(m,[s*.06,.02,0],[s*.29,.2,-.05],.06,[0,0,1],[brass,gold,gilt]);
  m.tube([[s*.03,-.07,0],[s*.1,-.27,.06],[s*.0,-.38,.27]],[.065,.06,.055],iron,STEEL,8,true);m.oval([0,-.38,.29],[.07,.065,.07],gilt,METAL,8,5);
 }));
 const blade=part(arms[1],'Reaping sword',[0,-.38,.3],m=>{
  m.rod([0,-.3,0],[0,.14,0],.024,.024,'3a2246',CLOTH,7);m.rod([-.16,.14,0],[.16,.14,0],.028,.028,gilt,METAL,7);m.oval([0,-.33,0],[.045,.045,.045],violet,GLOW,7,4);
  // One long hooked edge.
  const out=[[-.05,.16,0],[-.075,.75,0],[-.04,1.12,0],[.2,1.38,0],[.46,1.36,0]],inner=[[.05,.16,0],[.055,.72,0],[.1,1.0,0],[.25,1.19,0],[.46,1.36,0]];
  for(let i=0;i<4;i++){m.quad(inner[i],inner[i+1],out[i+1],out[i],i%2?silver:'e8efff',STEEL);m.quad(out[i],out[i+1],inner[i+1],inner[i],'8893b2',STEEL)}
  wire(m,inner.map(p=>shift(p,0,0,.005)),.01,violet,GLOW);wire(m,out,.013,gilt);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*Math.abs(sin(t*8))*move,.2*push-.12*wind-.1*hit);base.rotation.set(0,0,0);
  legs.forEach((o,i)=>o.rotation.x=sin(t*8+i*PI)*.55*move*f+(i?-.3:.3)*push+1.2*fall*(i?1:-.6));
  body.position.y=.62-.05*guard-.4*fall;body.rotation.set(.08*move-.06*wind+.18*push+1.25*fall,-1.05*wind+1.05*push,.03*sin(t*1.4)*f+.25*hit);
  cape.rotation.set(.1+.22*move+.07*sin(t*1.8)*f+.35*push,0,.03*sin(t)*f);
  crown.position.set(.02*sin(t*1.1)*f,1.45+.045*sin(t*1.8)*f+.12*wind-1.28*fall,.2*push*0+.03+.35*fall);crown.rotation.set(1.1*fall,t*.4*f,.08*sin(t*1.3)*f+.6*fall);
  arms[0].rotation.set(-.15-.8*wind-.3*push-.9*guard,.5*wind,-.1);arms[1].rotation.set(-.3-.4*wind-.75*push-.5*guard,0,.35+.9*wind-1.3*push);
  blade.rotation.set(.25+.3*wind+.9*push,0,-.12-.3*wind+.2*push);
 };
 return finish(r,[blade,[.2,1.2,0]],[crown,.05,-.02,.85]);
}

// A corner tower of the winter palace that wandered indoors.
function winterRook(art){
 const r=figure(art,'Winter Rook'),{base,part}=r,stone='a8c4dc',shade='5d7da6',cut=['3f78a8','a6e3f7','ffffff'];
 const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,z])=>part(base,'Pier',[s*.24,.32,z*.2],m=>{m.lathe([0,-.31,0],[[0,.14],[.07,.15],[.13,.11],[.34,.12]],shade,HORN,8);for(let i=0;i<3;i++)crystal(m,arc([0,-.28,0],i*1.5+(z>0?0:3),.1),arc([0,-.18,0],i*1.5+(z>0?0:3),.22),.035,cut,i)}));
 const tower=part(base,'Tower',[0,.32,0],m=>{
  m.lathe(zero,[[-.03,.4],[.06,.42],[.1,.35],[.68,.31],[.76,.39],[.9,.4]],(j,i)=>(i+j*2)%5===0?shade:(i%2?stone:'c4d9e8'),HORN,14,0,.1);
  for(const [y,q] of [[.05,.425],[.72,.35],[.89,.405]])band(m,[0,y,0],q,gilt,.017);
  for(let i=0;i<7;i++){const a=i*TAU/7;m.box(arc(zero,a,.35,.98),[.16,.19,.1],i%2?stone:'d7e8f2',HORN,a);crystal(m,arc(zero,a+.45,.36,.88),arc(zero,a+.45,.42,1.16+.1*(i%3)),.05,cut,i,true)}
  // A gate for a mouth, with fires lit behind two narrow windows.
  m.panel([[-.17,.12,.345],[.17,.12,.345],[.17,.36,.335],[.1,.46,.33],[0,.49,.33],[-.1,.46,.33],[-.17,.36,.335]],night,ENAMEL,.02,gilt);
  for(const s of sides){m.panel([[s*.13-.045,.55,.315],[s*.13+.045,.55,.315],[s*.13+.035,.65,.315],[s*.13,.69,.315],[s*.13-.035,.65,.315]],'9ff4ff',GLOW,.02,gilt)}
  for(let i=0;i<6;i++){const a=.8+i*.86;m.box(arc(zero,a,.335,.25+.2*(i%3)),[.13,.075,.03],i%2?shade:'d7e8f2',HORN,a)}
 });
 const gate=part(tower,'Portcullis',[0,.46,.36],m=>{
  for(let i=-2;i<=2;i++){m.rod([i*.066,0,0],[i*.066,-.26,0],.014,.014,iron,STEEL,5);m.rod([i*.066,-.26,0],[i*.066,-.34,0],.024,.001,frost,GLOW,5)}
  for(const y of [-.07,-.17])m.rod([-.15,y,0],[.15,y,0],.012,.012,iron,STEEL,5);
 });
 const flag=part(tower,'Pennant',[0,.96,0],m=>{m.rod(zero,[0,.62,0],.018,.012,gilt,METAL,6);m.panel([[.01,.6,0],[.34,.52,.03],[.24,.46,0],[.33,.36,-.03],[.01,.4,0]],'2f64b5',CLOTH,.012,gilt);stud(m,[0,.65,0],.035,.06,frost,true)});
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall,step=sin(t*8);
  base.position.set(0,.04*Math.abs(step)*move+.1*wind,.55*push-.2*wind-.08*hit);base.rotation.set(-.2*wind+.24*push,0,.05*step*move);
  legs.forEach((o,i)=>{o.rotation.x=sin(t*8+(i%3?PI:0))*.4*move*f;o.position.y=.32-.1*fall});
  tower.rotation.set(.012*sin(t*1.4)*f+1.15*fall,.05*sin(t*.7)*f,.02*sin(t*1.9)*f+.16*hit);tower.position.y=.32-.06*guard-.1*fall;
  gate.position.y=.46+.2*wind+.16*push-.02*guard;flag.rotation.set(0,.6*sin(t*1.7)*f,.08*sin(t*2.4)*f);
 };
 return finish(r,[tower,[0,.25,.42]],[tower,.62,0,1.2]);
}

// Five masks share one gown and never agree on the hymn.
function choirOfTeeth(art){
 const r=figure(art,'Choir of Teeth'),{base,part}=r,red='7d2039';
 const gown=part(base,'Shared gown',[0,.03,0],m=>{
  robe(m,zero,[[0,.44,.38],[.05,.42,.36],[.4,.3,.26],[.74,.35,.24],[.9,.2,.15]],red,{n:22,tear:.12,seed:4});
  for(let i=0;i<5;i++){const x=(i-2)*.12;m.tube([[x*.6,.1,.37-.02*i%2],[x,.45,.27],[x*1.4,.78,.22]],[.022,.018,.014],i%2?gilt:ivory,CLOTH,5)}
  m.tube([[-.35,.74,.06],[-.2,.62,.23],[0,.56,.28],[.2,.62,.23],[.35,.74,.06]],.035,gilt,METAL,7);seal(m,[0,.52,.3],.075,'ff5d6c',7,true);
 });
 const spots=[[0,1.2,.16,1.12],[-.31,1.04,.17,.86],[.31,1.04,.17,.86],[-.19,1.42,.0,.78],[.2,1.45,0,.78]];
 const masks=spots.map(([x,y,z,s],i)=>part(base,'Singing mask',[x,y,z],m=>{
  m.lathe(zero,[[-.03,.15*s,.1*s],[.06*s,.165*s,.12*s],[.15*s,.14*s,.1*s],[.2*s,.05*s,.04*s]],i%2?'f4e7cb':'e2cfa9',ENAMEL,13,0,.7);
  for(const k of sides){m.oval([k*.062*s,.075*s,.115*s],[.043*s,.032*s,.02],night,ENAMEL,8,4);m.oval([k*.062*s,.075*s,.125*s],[.014*s,.016*s,.012],'ff5d6c',GLOW,5,3);m.tube([[k*.02*s,.125*s,.115*s],[k*.07*s,.145*s,.1*s],[k*.12*s,.1*s,.08*s]],[.004,.013*s,.004],gold,METAL,5)}
  m.rod([0,.06*s,.12*s],[0,-.005,.15*s],.02*s,.013*s,'f4e7cb',ENAMEL,6);
  for(let j=-3;j<=3;j++)m.rod([j*.032*s,-.02*s,.115*s-Math.abs(j)*.008],[j*.03*s,-.085*s,.12*s-Math.abs(j)*.008],.016*s,.003,ivory,HORN,5);
  band(m,[0,.17*s,0],.1*s,gilt,.014,.075*s);
  m.tube([[0,-.02,-.05],[-x*.25,-.2,-.09],[-x*.8,-(y-.78),-z-.05]],[.045,.04,.06],'56162b',CLOTH,6);
 }));
 const jaws=masks.map((q,i)=>{const s=spots[i][3];return part(q,'Jaw',[0,-.04*s,.0],m=>{m.oval([0,-.05*s,.035*s],[.12*s,.045*s,.08*s],'e2cfa9',ENAMEL,10,5);m.oval([0,-.02*s,.05*s],[.095*s,.018*s,.06*s],'a3152c',GLOW,8,4);for(let j=-3;j<=3;j++)m.rod([j*.03*s,-.03*s,.1*s-Math.abs(j)*.01],[j*.03*s,.03*s,.105*s-Math.abs(j)*.01],.015*s,.002,ivory,HORN,5)})});
 const hands=sides.map(s=>part(gown,'Folded hand',[s*.2,.6,.2],m=>{m.tube([[s*.14,.1,-.12],[s*.08,-.03,.04],zero],[.09,.08,.075],red,CLOTH,7,true);claws(m,[0,.01,.04],.8,bone,4)}));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*sin(t*2)*f,.42*push-.16*wind-.1*hit);base.rotation.set(.1*move+.12*push,0,0);
  gown.scale.set(1+.02*sin(t*2)*f+.3*fall,1-.7*fall-.05*guard,1+.3*fall);gown.rotation.z=.04*sin(t*7)*move;
  masks.forEach((o,i)=>{const [x,y,z]=spots[i],b=sin(t*1.9+i*1.7)*f;o.position.set(x*(1+.25*wind-.35*push),(y+.035*b+.09*wind)*(1-.8*fall)+.1*fall,z+(i?.16:.36)*push+.22*fall*(i%2?1:-1));o.rotation.set(-.24*wind+.3*push+.7*fall,x*-.5+.1*b,.12*b+.2*hit+fall*(i-2)*.5)});
  jaws.forEach((o,i)=>o.rotation.x=.12+(.22+.22*sin(t*3.4+i*2.1))*f+.65*wind+(attackSnap(push))*.2);
  hands.forEach((o,i)=>o.rotation.set(-.2-.9*push+.3*wind,sides[i]*.7*wind,0));
 };
 return finish(r,[masks[0],[0,-.04,.17]],[masks[0],.08,-.02,1]);
}
const attackSnap=k=>1-k;

// The court astronomer. A telescope turned out to be the better head.
function starReader(art){
 const r=figure(art,'Star Reader'),{base,part}=r,blue='28408f';
 const gown=part(base,'Star chart gown',[0,.04,0],m=>{
  robe(m,zero,[[0,.36],[.05,.34],[.42,.19],[.8,.21],[.94,.11]],blue,{n:16,tear:.03,seed:3});
  for(let i=0;i<17;i++){const y=.12+.66*((i*.618)%1),q=y<.42?.36-.4*y:.2,p=arc(zero,i*2.4,q+.012,y);m.oval(p,[.018,.018,.018],i%3?gilt:'dce3ff',GLOW,5,3)}
  m.lathe([0,.9,0],[[0,.15],[.05,.23],[.08,.24],[.1,.1]],silver,CLOTH,14);
 });
 const head=part(gown,'Telescope',[0,1.08,0],m=>{
  m.oval(zero,[.11,.11,.11],brass,METAL,10,6);
  for(const [a,b,q,c] of [[-.32,-.06,.075,gold],[-.08,.2,.105,'6b3f24'],[.18,.42,.135,gold]])m.rod([0,.04+a*.24,a],[0,.04+b*.24,b],q,q,c,METAL,14);
  for(const z of [-.32,-.07,.19,.41])m.rod([0,.04+z*.24,z-.018],[0,.04+z*.24,z+.018],z>.3?.162:z>.1?.13:.112,z>.3?.162:z>.1?.13:.112,gilt,METAL,14);
  m.oval([0,.145,.435],[.13,.13,.035],'7f86ff',GLOW,14,6);m.oval([.03,.18,.455],[.05,.05,.02],'f2f0ff',GLOW,8,4);
  vane(m,[0,.13,-.1],[0,.42,-.3],.055,[1,0,0],['1b2f77','5c78e6',ivory],[0,.05,.02],true,CLOTH);
 });
 const orrery=part(gown,'Orrery',[0,.56,0],m=>{for(const [q,w] of [[.44,.013],[.56,.011]])band(m,zero,q,gilt,w,q,36);for(let i=0;i<4;i++)m.rod(arc(zero,i*TAU/4,.2),arc(zero,i*TAU/4,.56),.009,.009,brass,METAL,5)});
 const planets=[[.44,.075,'ff8c4a'],[.56,.1,'67d9d0'],[.44,.055,'e8e2ff'],[.56,.065,'c86bff']].map(([q,s,c],i)=>{const g=part(orrery,'Planet',zero,m=>{const p=arc(zero,0,q);m.oval(p,[s,s,s],c,i===3?GLOW:ENAMEL,11,7);if(i===1)m.ring(p,s*1.25,s*1.75,gilt,METAL,20)});g.userData.k=[1,.62,1.45,.8][i];return g});
 const arms=sides.map(s=>part(gown,'Sleeve',[s*.18,.82,.03],m=>{m.tube([zero,[s*.14,-.12,.08],[s*.13,-.17,.28]],[.065,.075,.1],blue,CLOTH,8,true);band(m,[s*.13,-.17,.29],.1,gilt,.014);m.oval([s*.13,-.17,.34],[.04,.04,.05],'f1e3cf',CLOTH,7,4);
  if(s>0){m.rod([.13,-.55,.36],[.13,.42,.36],.016,.016,brass,METAL,6);m.lathe([.13,.5,.36],[[-.1,.02],[0,.09],[.1,.02]],'cfd6ff',GLOW,6)}else{m.box([-.13,-.13,.42],[.26,.03,.2],'6b3f24',HORN,.2);m.box([-.13,-.11,.42],[.23,.02,.17],ivory,CLOTH,.2)}}));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.05+.03*sin(t*1.5)*f,.07*push-.1*hit);base.rotation.set(.1*move,0,0);sinkInto(base,fall,{pitch:1.35,roll:-.2,drop:-.05});
  gown.rotation.set(-.08*wind+.1*push,.12*sin(t*.6)*f,.04*sin(t*7)*move);
  head.rotation.set(-.12-.75*wind+.32*push+.05*sin(t)*f+.3*guard,.4*sin(t*.55)*f*(1-wind)*(1-push),.2*hit);head.scale.z=1+.2*wind+.1*push;
  orrery.rotation.set(.16*sin(t*.8)*f+.25*wind,0,.13*cos(t*.7)*f+.7*fall);orrery.scale.setScalar(1+.16*wind+.25*push-.15*guard);
  planets.forEach((o,i)=>o.rotation.y=(t*.8+9*wind)*o.userData.k+i*1.6);
  arms.forEach((o,i)=>o.rotation.set(-.2-.9*wind-.4*push-.3*guard,0,sides[i]*.3*wind));
 };
 return finish(r,[head,[0,.15,.47]],[head,.05,0,1]);
}

// A door in livery. It bows, opens, and somebody inside sings.
function hollowUsher(art){
 const r=figure(art,'Hollow Usher'),{base,part}=r,coat='26364a';
 const body=part(base,'Door frame',[0,.18,0],m=>{
  const shape=[[-.27,0],[.27,0],[.27,.88],[.2,1.06],[0,1.15],[-.2,1.06],[-.27,.88]];
  m.panel(shape.map(([x,y])=>[x*1.13,y*1.04-.02,.05]),coat,ENAMEL,.17,gilt);
  m.panel(shape.map(([x,y])=>[x*.85,y*.93+.05,.056]),'0b0d1b',ENAMEL,.01);
  // The light inside has the outline of a person.
  m.oval([0,.8,.075],[.085,.1,.025],'b9ffe8',GLOW,10,6);m.lathe([0,.2,.07],[[0,.05,.015],[.2,.12,.02],[.42,.15,.025],[.5,.05,.02]],teal,GLOW,10);
  wire(m,[...shape,shape[0]].map(([x,y])=>[x*1.05,y*1.01-.01,.065]),.017,gilt);
  for(const s of sides){taper(m,[s*.36,1.0,.02],.17,.034);m.tube([[s*.29,.86,.02],[s*.37,.88,.02],[s*.36,1.0,.02]],.018,brass,METAL,6);m.oval([s*.15,-.12,.07],[.09,.06,.16],night,ENAMEL,9,5);m.rod([s*.15,.02,0],[s*.15,-.12,0],.05,.045,coat,CLOTH,8)}
 });
 const lights=sides.map(s=>part(body,'Candle',[s*.36,1.16,.02],m=>flame(m,zero,.15,.045,teal)));
 const door=part(body,'Door',[-.25,.5,.09],m=>{
  const shape=[[0,-.47],[.5,-.47],[.5,.36],[.43,.52],[.25,.6],[.07,.52],[0,.36]];
  m.panel(shape.map(([x,y])=>[x,y,0]),'4c2f56',ENAMEL,.045,gilt);
  for(const y of [-.24,.14])m.panel([[.09,y-.14,.012],[.41,y-.14,.012],[.41,y+.14,.012],[.09,y+.14,.012]],'63406f',ENAMEL,.012,gold);
  // Knocker face: a tired lion holding a ring.
  m.oval([.25,.37,.035],[.1,.115,.05],brass,METAL,11,7);for(const s of sides)m.oval([.25+s*.038,.395,.078],[.018,.012,.01],'c9fff0',GLOW,6,3);m.ring([.25,.28,.075],.05,.07,gilt,METAL,16,'xy');
  m.oval([.45,-.05,.03],[.03,.03,.03],gilt,METAL,8,5);
  for(const s of sides)m.tri([.25,.17,.03],[.25+s*.11,.225,.03],[.25+s*.11,.115,.03],'c8323a',CLOTH),m.tri([.25,.17,.03],[.25+s*.11,.115,.03],[.25+s*.11,.225,.03],'c8323a',CLOTH);
 });
 const arms=sides.map(s=>part(body,'Long arm',[s*.31,.74,0],m=>{
  m.tube([zero,[s*.15,-.27,.02],[s*.06,-.42,.28]],[.05,.043,.04],coat,CLOTH,7,true);band(m,[s*.06,-.42,.28],.046,gilt,.015);m.oval([s*.06,-.42,.34],[.045,.03,.06],'f2f2ec',CLOTH,8,5);claws(m,[s*.06,-.42,.36],.5,'f2f2ec',4);
  if(s>0){m.rod([.06,-.38,.36],[.06,-.24,.36],.012,.012,gilt,METAL,5);m.lathe([.06,-.39,.36],[[-.01,.05],[.012,.13],[.02,.12]],gilt,METAL,14)}
 }));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*Math.abs(sin(t*8))*move,.1*push-.09*hit);base.rotation.set(0,0,.05*sin(t*8)*move);sinkInto(base,fall,{pitch:-1.4,roll:.1,drop:-.12});
  body.rotation.set(.025*sin(t*1.2)*f+.32*wind-.12*push,.06*sin(t*.7)*f,.12*hit);
  door.rotation.y=-(.1+.05*sin(t*.9)*f+.9*wind*.4+1.85*push+.9*fall-.08*guard);
  arms.forEach((o,i)=>o.rotation.set(-.35*wind-1.1*push-.5*guard,0,sides[i]*(.05+.2*wind+.4*push)));flicker(lights,t,f);
 };
 return finish(r,[body,[0,.55,.2]],[body,1.02,0,1.05]);
}

// Clear as a window until it turns, trailing ribbons through the air.
function glassLeviathan(art){
 const r=figure(art,'Glass Leviathan'),{base,part}=r,deepSea='176d86',light='8ff0e6';
 const body=part(base,'Glass mantle',[0,.92,0],m=>{
  m.lathe(zero,[[-.1,.17,.36],[-.01,.27,.48],[.09,.22,.4],[.18,.08,.2]],(j,i)=>blend(deepSea,light,.2+.6*((i*3+j)%5)/5),ENAMEL,14,0,.3);
  // Its bones are gold and can be seen through the back.
  wire(m,[[0,.02,.47],[0,.15,.28],[0,.21,0],[0,.13,-.33],[0,.05,-.6]],[.018,.028,.03,.02,.012],gilt);
  for(let i=0;i<5;i++){const z=.26-.13*i;for(const s of sides)wire(m,[[0,.2-.05*Math.abs(z),z],[s*.14,.15,z+.02],[s*.25,.02,z+.05]],.011,i%2?gilt:light,i%2?METAL:GLOW)}
  for(const s of sides){m.oval([s*.18,.05,.36],[.05,.045,.05],'fff4b0',GLOW,8,5);m.oval([s*.2,.055,.39],[.02,.03,.02],night,ENAMEL,6,4);m.tube([[s*.1,-.01,.46],[s*.16,.0,.6],[s*.08,-.04,.7]],[.045,.03,.004],light,ENAMEL,7,true)}
 });
 const wings=sides.map(s=>part(body,'Fin',[s*.2,.03,.02],m=>{
  const tip=[s*.68,.1,-.18],edge=[[0,0,.36],[s*.24,.03,.31],[s*.5,.07,.08],tip,[s*.42,.03,-.2],[s*.2,0,-.22],[0,0,-.32]];
  for(let i=0;i<6;i++){const c=blend(deepSea,light,.2+i*.12),q=[[0,.05,0],edge[i],edge[i+1]];m.tri(...(s>0?q:[q[0],q[2],q[1]]),c,ENAMEL);const d=q.map(p=>shift(p,0,-.035));m.tri(...(s>0?[d[0],d[2],d[1]]:d),tint(c,.6),ENAMEL)}
  wire(m,edge,.014,gilt);for(let i=1;i<5;i++)wire(m,[[0,.055,0],lerp([0,.055,0],shift(edge[i],0,.02),.9)],.009,light,GLOW);
 }));
 const tails=Array.from({length:5},(_,i)=>{const x=(i-2)*.085,seg=[];let p=body;for(let j=0;j<4;j++){p=part(p,'Ribbon',j?[0,0,-.21]:[x,-.03,-.36],m=>{const w=.05-.01*j;m.quad([-w,0,0],[w,0,0],[w*.8,0,-.21],[-w*.8,0,-.21],i%2?light:'39a9c4',ENAMEL);m.quad([-w*.8,-.006,-.21],[w*.8,-.006,-.21],[w,-.006,0],[-w,-.006,0],'1e7f9d',ENAMEL);wire(m,[zero,[0,.008,-.21]],.009,i%2?gilt:frost,i%2?METAL:GLOW,4);if(j===3)crystal(m,[0,0,-.2],[0,0,-.36],.035,[deepSea,light,'ffffff'],i,true)});seg.push(p)}return seg});
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  body.position.set(0,.92+.07*sin(t*1.5)*f+.3*wind-.22*push-.75*fall,.34*push-.1*hit);body.rotation.set(-.4*wind+.5*push+.12*move,.08*sin(t*.8)*f,.1*sin(t*1.1)*f+2.7*fall);
  wings.forEach((o,i)=>o.rotation.z=sides[i]*(.12+.27*sin(t*2.6+(move?t*2:0))*f+.65*wind-.5*push-.3*guard));
  tails.forEach((q,i)=>q.forEach((o,j)=>o.rotation.set(-.12+.2*sin(t*2.4-j*.8+i*.7)*f-.25*push+.28*wind,.14*sin(t*1.7-j*.7+i)*f,0)));
 };
 return finish(r,[body,[0,0,.62]],[body,.2,.1,1]);
}

// His helmet is the sun as the King ordered it painted.
function royalGuard(art){
 const r=figure(art,'Royal Guard'),{base,part}=r;
 const body=part(base,'Tabard',[0,.04,0],m=>{
  robe(m,zero,[[0,.29,.24],[.05,.28,.23],[.45,.19,.16],[.86,.25,.17],[.98,.12,.11]],'f0e6cf',{n:16,tear:.04,seed:1});
  m.panel([[-.15,.86,.2],[-.19,.08,.27],[0,.0,.29],[.19,.08,.27],[.15,.86,.2]],royal,CLOTH,.02,gilt);seal(m,[0,.54,.25],.11,fire,8,true);
  for(const s of sides){m.lathe([s*.27,.8,0],[[-.09,.13],[0,.15],[.09,.05]],gold,METAL,10);for(let i=0;i<4;i++)m.rod(arc([s*.27,.73,0],i*1.6,.13),arc([s*.27,.6,0],i*1.6,.14),.015,.01,gilt,CLOTH,4)}
 });
 const head=part(body,'Sun helm',[0,1.13,.02],m=>{
  for(let i=0;i<16;i++){const a=i*TAU/16,q=i%2?.31:.39,w=.075,P=(k,d)=>[k*sin(a+d),k*cos(a+d),.0];m.tri(P(.17,-w*2),P(q,0),P(.17,w*2),i%2?gold:gilt,METAL);m.tri(P(.17,w*2),P(q,0),P(.17,-w*2),brass,METAL)}
  m.oval([0,0,.02],[.19,.19,.1],gilt,METAL,16,8);
  for(const s of sides){m.tube([[s*.03,.03,.115],[s*.08,.05,.108],[s*.13,.02,.09]],.013,night,ENAMEL,5);m.oval([s*.08,.0,.112],[.02,.012,.01],fire,GLOW,6,3);m.oval([s*.1,-.055,.095],[.03,.022,.012],'e0703a',ENAMEL,7,4)}
  m.rod([0,.04,.115],[0,-.04,.14],.018,.022,gold,METAL,6);m.tube([[-.05,-.085,.105],[0,-.1,.112],[.05,-.085,.105]],.01,night,ENAMEL,5);
 });
 const arm=part(body,'Halberd arm',[.27,.75,.03],m=>{
  m.tube([zero,[.09,-.2,.07],[.02,-.28,.27]],[.06,.055,.05],'f0e6cf',CLOTH,7,true);m.oval([.02,-.28,.3],[.055,.055,.055],gilt,METAL,8,5);
  m.rod([.02,-.96,.3],[.02,.86,.3],.021,.021,royal,ENAMEL,8);for(let i=0;i<5;i++)band(m,[.02,-.8+i*.34,.3],.026,gilt,.01);
  m.rod([.02,.86,.3],[.02,1.2,.3],.04,.002,silver,STEEL,6);
  for(const s of sides){const c=[[0,.62],[.17,.84],[.22,.66],[.17,.48]];m.panel(c.map(([x,y])=>[.02+s*x,y,.31]).sort((a,b)=>0)[s>0?'slice':'reverse'](),s>0?silver:gold,STEEL,.03,gilt)}
 });
 const shield=part(body,'Tower shield',[-.3,.55,.2],m=>{
  m.panel([[-.18,-.38,0],[.18,-.38,0],[.2,.3,0],[0,.42,.02],[-.2,.3,0]],royal,ENAMEL,.05,gilt);seal(m,[0,.05,.02],.13,'ff9f3a',10,true);
  for(const y of [-.25,.26])m.rod([-.15,y,.012],[.15,y,.012],.013,.013,gilt,METAL,5);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*Math.abs(sin(t*8))*move,.2*push-.12*wind-.1*hit);base.rotation.set(0,0,0);sinkInto(base,fall,{pitch:1.4,roll:.2,drop:-.1});
  body.rotation.set(.08*move,-.7*wind+.85*push,.03*sin(t*8)*move);head.rotation.set(.06*sin(t)*f,.16*sin(t*.7)*f+.4*wind-.5*push,.07*sin(t*.9)*f+.2*hit);
  arm.rotation.set(-.1-.5*wind-1.2*push,0,.15+.7*wind-1.05*push);shield.position.z=.2+.18*guard+.05*wind;shield.rotation.set(0,.3-.3*guard+.4*wind,.04*sin(t*1.4)*f);
 };
 return finish(r,[arm,[.02,.8,.3]],[head,0,-.02,1.15]);
}

// The herald has three horns and no mouth. The fanfare drains the hall.
function royalHerald(art){
 const r=figure(art,'Royal Herald'),{base,part}=r,wine='8f2747';
 const body=part(base,'Livery',[0,.38,0],m=>{
  m.lathe(zero,[[0,.17,.13],[.14,.12,.1],[.36,.21,.15],[.48,.08,.08]],wine,CLOTH,12,0,.4);
  m.lathe([0,.08,0],[[-.12,.33],[-.02,.22],[.03,.13]],'f2dfb1',CLOTH,14,0,.2,([x,y,z],a,i,j)=>[x,y+(j===0?.05*sin(i*3):0),z]);
  for(let i=0;i<14;i++){const a=i*TAU/14;m.oval(arc([0,.48,0],a,.17,.02*(i%2)),[.05,.03,.05],'f7f0dd',CLOTH,7,4)}
  wire(m,[[-.12,.4,.15],[0,.25,.17],[.12,.12,.15]],.017,gilt);
 });
 const legs=sides.map(s=>part(base,'Stocking',[s*.09,.38,0],m=>{m.tube([zero,[s*.01,-.17,.03],[0,-.34,0]],[.06,.052,.04],s>0?gilt:'f2dfb1',CLOTH,7,true);m.tube([[0,-.35,-.02],[0,-.355,.1],[0,-.3,.21]],[.05,.042,.008],wine,CLOTH,7,true)}));
 const head=part(body,'Triple horn',[0,.62,.02],m=>{
  m.oval(zero,[.1,.1,.1],gilt,METAL,10,6);
  for(const [a,s] of [[0,1],[-.75,.76],[.75,.76]]){
   const d=[sin(a),.12,cos(a)],P=k=>[d[0]*k*s,d[1]*k*s+.02,d[2]*k*s],rad=[.045,.045,.06,.09,.2];
   m.tube([.05,.25,.38,.5,.6].map(P),rad.map(x=>x*s),gold,METAL,14);m.tube([.6,.59].map(P),[.19*s,.03*s],'5b1430',ENAMEL,14);m.oval(P(.575),[.07*s,.07*s,.07*s],'ff7a88',GLOW,8,5);
   for(const k of [.17,.34])m.oval(P(k),[.075*s,.075*s,.03*s],gilt,METAL,9,5);
  }
  vane(m,[0,.08,-.03],[-.1,.42,-.22],.07,[1,0,.3],['6b1734','d64a66',ivory],[0,.04,-.04],true,CLOTH);vane(m,[0,.08,-.03],[.12,.35,-.2],.06,[1,0,-.3],['6b1734','f2dfb1',ivory],[0,.04,-.04],true,CLOTH);
 });
 const arms=sides.map(s=>part(body,'Arm',[s*.19,.38,.02],m=>{m.tube([zero,[s*.14,-.13,.03],[s*.1,-.06,.22]],[.07,.055,.04],wine,CLOTH,7,true);m.oval([s*.1,-.05,.25],[.042,.042,.045],'f7f0dd',CLOTH,7,4)}));
 const banners=sides.map(s=>part(body,'Banner',[s*.2,.42,-.12],m=>{m.rod([0,-.2,0],[s*.13,.75,-.05],.016,.013,gilt,METAL,6);const q=[[s*.12,.72,-.04],[s*.45,.66,-.06],[s*.42,.2,-.02],[s*.27,.3,0],[s*.08,.18,-.02]];m.panel(s>0?q.reverse():q,royal,CLOTH,.012,gilt);stud(m,[s*.26,.48,-.02],.06,.09,'ff7a88',true)}));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.07*Math.abs(sin(t*10))*move+.08*wind,.28*push-.12*wind-.1*hit);base.rotation.set(0,0,0);sinkInto(base,fall,{pitch:-1.3,roll:.3,drop:-.08});
  legs.forEach((o,i)=>o.rotation.x=sin(t*10+i*PI)*.8*move*f+(i?.25:-.25)*push);
  body.rotation.set(-.25*wind+.2*push,.08*sin(t)*f,.05*sin(t*1.7)*f);head.rotation.set(-.45*wind+.15*push,.18*sin(t*.8)*f*(1-push),.15*hit);head.scale.setScalar(1+.05*sin(t*2.2)*f+.22*push);
  arms.forEach((o,i)=>o.rotation.set(-.2-1.1*wind-.9*push-.5*guard,-sides[i]*.3*push,sides[i]*.2*wind));banners.forEach((o,i)=>o.rotation.set(.1*sin(t*1.6+i)*f-.25*push,0,-sides[i]*(.05*sin(t*1.9+i)*f+.2*wind)));
 };
 return finish(r,[head,[0,.08,.6]],[head,.02,-.02,1]);
}
export const court={crownlessKnight,winterRook,choirOfTeeth,starReader,hollowUsher,glassLeviathan,royalGuard,royalHerald};
export {crownPiece};
