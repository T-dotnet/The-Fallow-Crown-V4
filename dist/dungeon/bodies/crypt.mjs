// The Drowned Crypt: things made from bone, wax, rope and bell metal.
import {figure,line,wire,sides,night,crystal,vane,stud,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,
 METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,bone,marrow,iron,rust,ember,fire,teal,frost,bonePiece,skull,jawBone,ribs,robe,rags,taper,flame,chain,rope,band,claws,
 sinkInto,flicker,finish} from './craft.mjs';

// A skeleton with an ox's skull leans on a plough made from a giant rib.
function ploughman(art){
 const r=figure(art,'Bone Ploughman'),{base,part}=r;
 const legs=sides.map(s=>part(base,'Leg',[s*.15,.72,-.16],m=>{
  bonePiece(m,zero,[s*.03,-.34,.09],.05);bonePiece(m,[s*.03,-.34,.09],[s*.03,-.66,-.04],.042);
  claws(m,[s*.03,-.67,-.02],.6,bone,3);
 }));
 const trunk=part(base,'Trunk',[0,.74,-.16],m=>{
  m.oval(zero,[.2,.1,.13],bone,HORN,9,5);
  ribs(m,[0,.42,.02],.86,5);
  rags(m,zero,.17,.05,.42,7,'5f4a72',.3);
  m.tube([[-.3,.72,-.02],[0,.8,-.1],[.3,.72,-.02]],.05,marrow,HORN,6,true);
  for(const s of sides)m.oval([s*.33,.7,0],[.09,.08,.09],bone,HORN,8,5);
 });
 const head=part(trunk,'Ox skull',[0,.9,.14],m=>{
  skull(m,[0,.02,.05],.4,{eye:teal,long:1.9});
  for(const s of sides){
   m.tube([[s*.13,.12,0],[s*.36,.16,-.02],[s*.56,.32,.05],[s*.53,.58,.13]],[.07,.062,.043,.004],'d6c08e',HORN,8);
   for(const x of [.25,.37])band(m,[s*x,.15,0],.066,gilt,.01);
  }
 });
 const plough=part(base,'Rib plough',[0,.62,.3],m=>{
  for(const s of sides){
   m.tube([[s*.3,.28,-.14],[s*.22,.08,.1],[s*.07,-.22,.34],[0,-.42,.5]],[.03,.035,.045,.05],'77543a',HORN,6,true);
   m.tube([[s*.32,.7,-.42],[s*.44,.46,-.26],[s*.3,.28,-.14]],.035,bone,HORN,6,true);
  }
  m.tube([[0,-.44,.22],[0,-.55,.5],[0,-.4,.8],[0,.02,.95]],[.05,.12,.09,.006],bone,HORN,8,true);
  wire(m,[[0,-.36,.3],[0,-.44,.52],[0,-.31,.78],[0,.02,.93]],.016,teal,GLOW);
  m.ring([0,-.38,.08],.13,.2,iron,STEEL,16,'xy');m.rod([-.1,-.38,.08],[.1,-.38,.08],.04,.04,gilt,METAL,8);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall,step=sin(t*9)*move*f;
  base.position.set(0,.02*sin(t*2)*f-.12*guard,.32*push-.16*wind-.1*hit);
  base.rotation.set(.05*push,0,0);sinkInto(base,fall,{pitch:1.1,roll:.35,drop:.1});
  legs.forEach((o,i)=>o.rotation.x=(i?1:-1)*step*.6-.2*push);
  trunk.rotation.set(.34-.5*wind+.3*push+.02*sin(t*2)*f-.2*hit,.1*sin(t*1.1)*f,0);
  head.rotation.set(-.3+.25*wind-.2*push+.7*fall,.13*sin(t*.9)*f,.3*fall);
  plough.rotation.x=-.06-.42*wind+.2*push;plough.position.set(0,.62+.16*wind-.02*push-.25*fall,.3+.24*push);
 };
 return finish(r,[plough,[0,-.2,.9]],[head,.02,.05,1.1]);
}

// Poured wax in the shape of a dog. It carries lit candles on its back.
function candleHound(art){
 const r=figure(art,'Candle Hound'),{base,part}=r,wax='e9c98d',warm='c98d4d';
 const trunk=part(base,'Wax body',[0,.6,0],m=>{
  m.lathe(zero,[[-.17,.12,.3],[-.08,.21,.46],[.06,.23,.5],[.17,.14,.38]],(j,i)=>blend(wax,warm,.2+.3*(i%3)/2),HORN,14,0,.8);
  for(let i=0;i<11;i++){const a=i*TAU/11,l=.09+.09*sin(i*2.2)**2;m.rod(arc(zero,a,.2,-.04).map((v,j)=>j===2?v*2.05:v),arc(zero,a,.21,-.12-l).map((v,j)=>j===2?v*2.05:v),.035,.016,wax,HORN,6)}
  m.tube([[0,.08,-.45],[0,.24,-.62],[0,.47,-.68],[.05,.62,-.6]],[.07,.06,.045,.02],wax,HORN,7,true);
  band(m,[0,.02,.36],.2,iron,.026,.09);stud(m,[0,-.17,.47],.05,.07,'d9361e',true);
 });
 const spots=[[0,.19,.24,.2],[.1,.17,.03,.27],[-.09,.17,-.12,.22],[.03,.17,-.3,.3]];
 part(trunk,'Tapers',zero,m=>{for(const [x,y,z,h] of spots)taper(m,[x,y-.03,z],h,.043)});
 const lights=[...spots.map(([x,y,z,h])=>[x,y+h-.03,z]),[.05,.64,-.6]].map((p,i)=>part(trunk,'Flame',p,m=>flame(m,zero,i===4?.26:.19)));
 const head=part(trunk,'Head',[0,.12,.46],m=>{
  m.lathe([0,-.02,.06],[[-.1,.09,.13],[.03,.16,.19],[.14,.14,.14],[.2,.06,.07]],wax,HORN,10,0,.7);
  m.lathe([0,-.02,.22],[[-.04,.075,.14],[.05,.09,.19],[.09,.05,.12]],warm,HORN,9);
  for(const s of sides){
   m.tube([[s*.1,.14,0],[s*.17,.29,-.03],[s*.14,.38,-.09]],[.055,.035,.004],wax,HORN,6);
   m.oval([s*.095,.07,.205],[.042,.038,.03],fire,GLOW,7,4);
   for(const z of [.24,.33,.4])m.rod([s*.06,-.05,z],[s*.055,-.13,z+.01],.018,.002,ivory,HORN,5);
  }
 });
 const jaw=part(head,'Jaw',[0,-.09,.08],m=>{m.lathe([0,-.03,.13],[[-.03,.05,.14],[.02,.07,.17]],warm,HORN,8);m.oval([0,.01,.15],[.035,.02,.12],ember,GLOW,7,4)});
 const legs=[[-1,.3],[1,.3],[-1,-.32],[1,-.32]].map(([s,z])=>part(base,'Leg',[s*.16,.55,z],m=>{
  m.tube([zero,[s*.05,-.2,z>0?.06:-.08],[s*.04,-.42,z>0?-.02:.03],[s*.04,-.53,.03]],[.085,.062,.045,.06],wax,HORN,7,true);claws(m,[s*.04,-.53,.02],.5,'3c2116',3);
 }));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.05*Math.abs(sin(t*12))*move+.15*push-.09*wind-.08*guard,.55*push-.2*wind-.12*hit);
  base.rotation.set(-.32*push+.2*wind,0,0);sinkInto(base,fall,{pitch:.1,roll:1.35,drop:-.12});
  legs.forEach((o,i)=>o.rotation.x=sin(t*13+(i%3?PI:0))*.75*move*f+(i<2?-.8:.7)*push+.2*wind);
  trunk.scale.set(1+.02*sin(t*3)*f,1+.03*sin(t*3)*f,1);trunk.position.y=.6;
  head.rotation.set(.1+.35*wind-.42*push+.4*fall,.18*sin(t*1.3)*f*(1-push),.1*hit);
  jaw.rotation.x=.12+.75*push+.2*wind+.04*sin(t*4)*f;
  flicker(lights,t,f*(1+.45*wind));
 };
 return finish(r,[head,[0,-.03,.38]],[head,.06,.04,.95]);
}

// A fallen chandelier. A drowned face looks out of its largest drop.
function tearGlass(art){
 const r=figure(art,'Tear Glass'),{base,part}=r,blue=['1a5e88','5fc3e4','eafdff'];
 const hang=part(base,'Glass drop',[0,.86,0],m=>{
  m.lathe(zero,[[-.55,.004],[-.42,.13],[-.2,.27],[.04,.3],[.24,.2],[.4,.07],[.47,.03]],(j,i)=>blend(blue[0],blue[1],.35+.6*((i+j)%3)/2),ENAMEL,10,0,.25);
  for(let i=0;i<5;i++){const a=(i-2)*.5;wire(m,[arc(zero,a,.285,.16),arc(zero,a,.31,-.03),arc(zero,a,.24,-.25)],.008,blue[2],GLOW)}
  // The face is raised out of the front of the glass.
  m.oval([0,.02,.24],[.17,.23,.1],'d9f6ff',ENAMEL,11,7);
  for(const s of sides){m.oval([s*.07,.07,.325],[.045,.026,.02],night,ENAMEL,8,4);m.tube([[s*.07,.04,.34],[s*.075,-.07,.335],[s*.06,-.17,.29]],[.012,.018,.004],teal,GLOW,5)}
  m.oval([0,-.1,.325],[.032,.045,.02],night,ENAMEL,8,4);
  m.rod([0,.44,0],[0,.66,0],.03,.03,gilt,METAL,8);
 });
 const ring=part(hang,'Iron corona',[0,.42,0],m=>{
  band(m,zero,.46,iron,.036);band(m,[0,.045,0],.46,gilt,.013);
  for(let i=0;i<8;i++){
   const a=i*TAU/8,p=arc(zero,a,.46);
   m.rod(p,shift(zero,0,.2),.012,.012,iron,STEEL,5);
   if(i%2)taper(m,p,.15,.035);else m.rod(p,shift(p,0,.17),.05,.001,gilt,METAL,5);
   crystal(m,shift(p,0,-.03),shift(p,0,-.24-.07*(i%3)),.05,blue,i,true);
  }
 });
 const lights=[1,3,5,7].map(i=>part(ring,'Flame',arc(zero,i*TAU/8,.46,.15),m=>flame(m,zero,.14,.04,teal)));
 const tears=Array.from({length:6},(_,i)=>part(base,'Falling tear',zero,m=>crystal(m,[0,.07,0],[0,-.13,0],.045,blue,i,true)));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  hang.position.set(0,.86+.05*sin(t*1.8)*f+.13*wind-.52*fall,.16*push-.08*hit);
  hang.rotation.set(.13*sin(t*1.2)*f+.24*move-.3*wind+.42*push+1.3*fall,.18*sin(t*.7)*f,.08*sin(t*1.5)*f+.2*hit);
  ring.rotation.y=t*.35*f+2.4*wind;ring.scale.setScalar(1-.14*guard);
  tears.forEach((o,i)=>{const u=(t*.28+i/6)%1,a=i*TAU/6+t*.5;o.position.set(...arc(zero,a,.3+.22*wind,.7-.62*u-.1*fall));o.scale.setScalar(Math.max(.001,sin(PI*u)*f))});
  flicker(lights,t,f);
 };
 return finish(r,[hang,[0,-.05,.4]],[hang,.03,.12,1.05]);
}

// A tall wading bird under a burial sheet, with a lantern in its beak.
function graveHeron(art){
 const r=figure(art,'Grave Heron'),{base,part}=r,sheet='bfc9da',shade='66708d';
 const legs=sides.map(s=>part(base,'Stilt',[s*.09,.84,-.04],m=>{
  m.rod(zero,[s*.02,-.4,-.1],.026,.02,marrow,HORN,6);m.oval([s*.02,-.4,-.1],[.04,.04,.04],gilt,METAL,7,4);
  m.rod([s*.02,-.4,-.1],[s*.02,-.8,.02],.02,.018,marrow,HORN,6);claws(m,[s*.02,-.81,.02],.8,marrow,3);
 }));
 const trunk=part(base,'Shroud',[0,.95,-.04],m=>{
  m.lathe(zero,[[-.19,.08,.12],[-.1,.17,.29],[.06,.2,.31],[.2,.12,.17]],sheet,CLOTH,12,0,.6);
  rags(m,[0,0,-.06],.2,-.02,.44,9,sheet,.2);
  wire(m,[[-.17,.06,.2],[0,-.04,.31],[.17,.06,.2]],.016,gilt);stud(m,[0,-.02,.33],.05,.075,'2f79c4',true);
 });
 const wings=sides.map(s=>part(trunk,'Winding sheet',[s*.15,.1,-.05],m=>{
  for(let i=0;i<6;i++){
   const a=.35+i*.27;
   vane(m,zero,[s*(.26+.36*sin(a)),-.3+.62*cos(a*.8)-.1*i,-.2-.05*i],.085,[0,0,1],[shade,sheet,'f2f5ff'],[s*.08,.05,0],i%2?gilt:false,CLOTH);
  }
 }));
 const neck=part(trunk,'Neck',[0,.13,.2],m=>{
  m.tube([zero,[0,.18,.13],[0,.38,.08],[0,.54,-.02],[0,.66,.05]],[.085,.06,.048,.045,.05],shade,CLOTH,8,true);
  for(let i=1;i<5;i++)band(m,[0,.14*i,[.1,.12,.09,.0][i-1]],.056,gilt,.007);
 });
 const head=part(neck,'Head',[0,.7,.08],m=>{
  m.oval(zero,[.085,.085,.12],bone,HORN,10,6);
  m.rod([0,.01,.09],[0,-.07,.52],.045,.004,'403246',HORN,7);m.rod([0,-.035,.09],[0,-.095,.45],.032,.004,gilt,METAL,7);
  for(const s of sides)m.oval([s*.062,.025,.06],[.028,.03,.028],teal,GLOW,7,4);
  for(let i=-1;i<=1;i++)vane(m,[0,.06,-.05],[i*.12,.26-.03*Math.abs(i),-.24],.03,[0,0,1],[shade,'8bd4ff','ffffff'],zero);
 });
 const lamp=part(head,'Burial lantern',[0,-.09,.43],m=>{
  chain(m,zero,[0,-.12,0],3,.022,gilt);
  m.lathe([0,-.37,0],[[0,.07],[.03,.085],[.2,.075],[.25,.02]],(j,i)=>j===1&&i%2?'9befff':iron,STEEL,8);
  m.oval([0,-.26,0],[.055,.075,.055],frost,GLOW,8,5);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*sin(t*1.7)*f+.22*wind,.12*push-.1*hit);base.rotation.set(0,0,0);sinkInto(base,fall,{pitch:-1.2,roll:.3,drop:-.1});
  legs.forEach((o,i)=>o.rotation.x=sin(t*7+i*PI)*.55*move*f-.25*wind);
  trunk.rotation.x=-.12-.2*wind+.3*push;
  wings.forEach((o,i)=>o.rotation.set(-.2*push,-sides[i]*.5*wind,sides[i]*(.15+.05*sin(t*2)*f+1.05*wind+.55*push-.3*guard)));
  neck.rotation.set(.05*sin(t*1.4)*f-.35*wind+.75*push+.3*hit,.18*sin(t*.8)*f,0);
  head.rotation.set(.2+.2*wind-.35*push,0,.1*sin(t*.9)*f);lamp.rotation.set(-.3*push+.16*sin(t*2.3)*f,0,.12*sin(t*1.9)*f);
 };
 return finish(r,[lamp,[0,-.26,0]],[head,.02,0,.8]);
}

// A penitent wound in bell rope. The bell he rang now swings from his wrist.
function ropePenitent(art){
 const r=figure(art,'Rope Penitent'),{base,part}=r,cloth='4f4450';
 const body=part(base,'Sackcloth',[0,.04,0],m=>{
  robe(m,zero,[[0,.4],[.06,.38],[.4,.27],[.78,.24],[1.02,.27],[1.12,.17]],cloth,{trim:marrow,tear:.09,seed:2});
  const coil=(y,rad,turns)=>line(turns*14,u=>arc(zero,u*turns*TAU,rad(u),y+u*.36));
  rope(m,coil(.42,u=>.3-.03*u,4),.031);
  rope(m,[[.2,1.02,.1],[.05,.86,.27],[-.16,.66,.24],[-.28,.5,.05]],.033);rope(m,[[-.2,1.02,.1],[-.05,.86,.28],[.16,.66,.24]],.033);
 });
 const hood=part(body,'Hood',[0,1.08,.02],m=>{
  m.lathe(zero,[[-.04,.18,.17],[.1,.23,.22],[.27,.19,.2],[.42,.09,.13,0,-.06],[.52,.004,.004,0,-.18]],cloth,CLOTH,12,0,.6);
  m.oval([0,.13,.16],[.135,.16,.09],night,ENAMEL,10,6);
  // Only a knot is left under the hood.
  rope(m,line(26,u=>shift([0,.13,.23],.082*sin(u*TAU*2),.09*sin(u*TAU*3+.6),.022*cos(u*TAU*5))),.026);
  for(const s of sides)m.oval([s*.055,.16,.265],[.021,.021,.02],fire,GLOW,6,4);
 });
 const arms=sides.map(s=>part(body,'Sleeve',[s*.25,.95,.03],m=>{
  m.tube([zero,[s*.13,-.17,.08],[s*.13,-.33,.27]],[.105,.1,.12],cloth,CLOTH,8,true);
  m.oval([s*.13,-.35,.32],[.055,.055,.06],bone,HORN,8,5);claws(m,[s*.13,-.36,.35],.5,bone,3);
  for(let i=0;i<3;i++)band(m,[s*.13,-.29-.024*i,.26],.083,'b99762',.017);
 }));
 const bell=part(arms[1],'Bell weight',[.13,-.36,.36],m=>{
  rope(m,[zero,[0,-.14,.02],[0,-.3,0]],.02);
  m.lathe([0,-.62,0],[[0,.17],[.04,.155],[.17,.115],[.27,.085],[.33,.03]],(j)=>j%2?'8f6a35':brass,METAL,14,0,.3);
  band(m,[0,-.6,0],.168,gilt,.016);m.oval([0,-.64,0],[.045,.05,.045],iron,STEEL,8,5);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.02*sin(t*1.6)*f+.03*Math.abs(sin(t*8))*move,.12*push-.1*hit);base.rotation.set(0,0,0);
  body.rotation.set(.06+.13*move-.16*wind+.22*push-.2*hit+1.2*fall,.35*wind-.2*push,.05*sin(t*8)*move+.3*fall);
  hood.rotation.set(.16+.04*sin(t*1.3)*f+.3*guard,.15*sin(t*.7)*f,.12*sin(t*.9)*f);
  arms[0].rotation.set(-.2-.5*push-.5*guard,0,-.12*wind);arms[1].rotation.set(-.25-1.9*wind-.9*push,0,.5*wind-.2*push);
  bell.rotation.set(.2*sin(t*2.1)*f+1.6*wind-1.35*push,0,.22*sin(t*1.7)*f);
 };
 return finish(r,[bell,[0,-.45,0]],[hood,.14,.02,1.1]);
}

// A sunken church bell. Something with too many legs moved in.
function drownedBell(art){
 const r=figure(art,'Drowned Bell'),{base,part}=r,metal='4f8f83',deep='234c51';
 const bell=part(base,'Bell',[0,.42,0],m=>{
  m.lathe(zero,[[0,.45],[.05,.44],[.13,.37],[.36,.3],[.58,.26],[.7,.17],[.75,.06]],(j,i)=>(i+j)%5===0?rust:j%2?metal:deep,METAL,18,0,.35);
  for(const [y,q] of [[.03,.455],[.15,.37],[.56,.272]])band(m,[0,y,0],q,gilt,.017);
  for(let i=0;i<8;i++){const a=i*TAU/8;stud(m,arc(zero,a,.325,.33),.045,.07,i%2?teal:'e7c36a',i%2===1)}
  m.tube([[-.08,.72,0],[-.08,.86,0],[0,.92,0],[.08,.86,0],[.08,.72,0]],.03,gilt,METAL,7);
  // Barnacles gather on one shoulder.
  for(let i=0;i<9;i++){const p=arc(zero,-1.1+i*.17,.31+.02*(i%2),.42+.12*sin(i*2.3));m.lathe(p,[[-.03,.05],[.02,.045],[.05,.022]],ivory,HORN,7)}
  m.tri([.1,.03,.45],[.2,.34,.34],[.15,.03,.44],night,ENAMEL);
 });
 const eyeball=part(bell,'Clapper eye',[0,.02,.14],m=>{
  m.oval(zero,[.17,.16,.16],ivory,ENAMEL,12,8);m.oval([0,.01,.105],[.092,.092,.07],'e7a82e',GLOW,10,6);m.oval([0,.01,.165],[.028,.07,.02],night,ENAMEL,8,5);
 });
 const legs=Array.from({length:6},(_,i)=>{const s=i%2?1:-1,row=(i>>1)-1;return part(base,'Crab leg',[s*.3,.44,row*.2],m=>{
  const k=[s*.27,.2,row*.1],e=[s*.43,-.42,row*.2];
  m.tube([zero,k],[.055,.06],rust,HORN,7,true);m.tube([k,lerp(k,e,.5),e],[.06,.045,.004],'c46a3c',HORN,7,true);m.oval(k,[.065,.065,.065],gilt,METAL,8,5);
 })});
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall,ring=push*sin(t*30)*.1;
  bell.position.set(0,.42+.02*sin(t*2.2)*f+.22*wind-.14*guard-.3*fall,0);
  bell.rotation.set(-.42*wind+.4*push+.2*hit+.4*fall,.05*sin(t)*f,.09*sin(t*1.4)*f+ring+1.2*fall);
  eyeball.position.set(.06*sin(t*.9)*f,-.02+.04*push,.18+.13*push);eyeball.rotation.set(.2*sin(t*.7)*f,.4*sin(t*.9)*f,0);
  legs.forEach((o,i)=>o.rotation.set(0,sin(t*12+i*2.1)*.3*move*f,(i%2?1:-1)*(.2*Math.abs(sin(t*12+i))*move+.24*wind-.12*push-.7*fall)));
 };
 return finish(r,[bell,[0,.05,.3]],[eyeball,.02,-.02,1.05]);
}

// Raised by Othrak. He still carries the coffin he meant to fill.
function sexton(art){
 const r=figure(art,'Risen Sexton'),{base,part}=r;
 const body=part(base,'Coat',[0,.5,0],m=>{
  robe(m,[0,-.44,0],[[0,.27],[.05,.26],[.5,.18],[.86,.21],[.95,.1]],'3d4f4a',{trim:marrow,tear:.14,seed:5});
  ribs(m,[0,.26,.1],.52,4);
  // The coffin rides on his back.
  const box=[[-.2,-.42],[-.29,.42],[-.17,.7],[.17,.7],[.29,.42],[.2,-.42]].reverse();
  m.panel(box.map(([x,y])=>[x,y,-.17]),'5b3a28',HORN,.18,brass);m.panel(box.map(([x,y])=>[x*.84,y*.88+.02,-.16]),'7b5135',HORN,.02,gilt);
  rope(m,[[-.2,.36,-.1],[-.1,.28,.2],[.12,.12,.2],[.2,0,-.1]],.022);
 });
 const head=part(body,'Skull',[0,.58,.07],m=>{
  skull(m,[0,.05,0],.36,{eye:'9dff9a'});
  m.lathe([0,.17,-.02],[[0,.29],[.022,.29],[.03,.16],[.21,.14],[.22,.02]],'26312f',CLOTH,14);band(m,[0,.215,-.02],.16,brass,.016);
 });
 const arm=part(body,'Spade arm',[.2,.38,.05],m=>{
  bonePiece(m,zero,[.12,-.2,.12],.032);bonePiece(m,[.12,-.2,.12],[.06,-.14,.36],.028);
  m.rod([.06,-.62,.34],[.06,.55,.4],.024,.024,'77543a',HORN,7);m.box([.06,.56,.4],[.16,.04,.04],marrow,HORN);
  m.panel([[-.07,-.6,.36],[-.06,-.88,.36],[.06,-1,.36],[.18,-.88,.36],[.19,-.6,.36]],iron,STEEL,.03,'9aa5ad');
 });
 const lamp=part(body,'Corpse light',[-.2,.38,.05],m=>{
  bonePiece(m,zero,[-.14,-.2,.12],.032);bonePiece(m,[-.14,-.2,.12],[-.13,-.12,.34],.028);
  chain(m,[-.13,-.13,.36],[-.13,-.3,.36],3,.02,gilt);m.lathe([-.13,-.5,.36],[[0,.06],[.17,.065],[.21,.015]],iron,STEEL,7);m.oval([-.13,-.4,.36],[.075,.07,.075],'9dff9a',GLOW,8,5);
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.03*Math.abs(sin(t*8))*move,.24*push-.1*wind-.1*hit);base.rotation.set(0,0,.06*sin(t*8)*move);sinkInto(base,fall,{pitch:1.4,roll:.1,drop:-.1});
  body.rotation.set(.12-.2*wind+.32*push,.5*wind-.35*push,0);head.rotation.set(.1+.2*sin(t*.8)*f*.3-.2*push,.2*sin(t*.9)*f,.15*hit+.1*sin(t*.6)*f);
  arm.rotation.set(-1.9*wind-.95*push-.2*guard,0,.3*wind);lamp.rotation.set(.12*sin(t*1.8)*f-.5*guard,0,-.1);
 };
 return finish(r,[arm,[.06,-.85,.4]],[head,.05,0,.95]);
}

// A hand the size of a dog, cut off at the wrist and very much awake.
function crawlingHand(art){
 const r=figure(art,'Crawling Hand'),{base,part}=r,skin='a9b7a4';
 const palm=part(base,'Palm',[0,.42,-.06],m=>{
  m.lathe(zero,[[-.09,.22,.24],[0,.28,.3],[.09,.2,.23]],skin,HORN,12,0,.7);
  for(let i=0;i<4;i++)m.tube([[(i-1.5)*.05,.05,-.24],[(i-1.5)*.1,.13,0],[(i-1.5)*.125,.07,.23]],[.02,.026,.036],bone,HORN,6,true);
  m.lathe([0,.02,-.3],[[-.1,.12,.12],[.02,.15,.13],[.13,.11,.1]],skin,HORN,10);
  band(m,[0,.06,-.3],.16,gilt,.032,.14);band(m,[0,-.02,-.3],.165,iron,.03,.145);
  chain(m,[.1,0,-.42],[.26,-.36,-.6],5,.034);
  m.oval([0,.1,.02],[.085,.045,.085],ivory,ENAMEL,10,5);m.oval([0,.135,.025],[.045,.022,.045],'ff5a3c',GLOW,8,4);
 });
 const fingers=[-1.5,-.5,.5,1.5,2.7].map((x,i)=>{
  const thumb=i===4,at=thumb?[.24,-.01,-.08]:[x*.125,.02,.24-.02*Math.abs(x)];
  return part(palm,'Finger',at,m=>{
   const s=thumb?1:0,path=[zero,[s*.17,.13,s?.05:.17],[s*.27,.02,s?.14:.33],[s*.28,-.36,s?.2:.38]];
   m.tube(path,[.066,.06,.052,.03],skin,HORN,7,true);for(const p of path.slice(1,3))m.oval(p,[.07,.066,.07],bone,HORN,8,5);
   m.rod(path[3],shift(path[3],0,-.07,.05),.034,.003,'2f2430',HORN,6);if(i===2)band(m,lerp(path[0],path[1],.6),.074,gilt,.022);
  });
 });
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.38*push+.06*wind,.5*push-.18*wind-.1*hit);base.rotation.set(0,0,0);
  palm.position.y=.5+.02*sin(t*2.4)*f-.13*guard-.2*fall;palm.rotation.set(-.6*wind+.5*push+3*fall,.1*sin(t)*f,.08*sin(t*9)*move);
  fingers.forEach((o,i)=>o.rotation.x=sin(t*14+i*1.5)*.3*move*f+.06*sin(t*3+i)*f-.85*wind+.6*push+.9*fall);
 };
 palm.scale.setScalar(1.22);
 return finish(r,[palm,[0,0,.3]],[palm,.12,.02,.9]);
}
export const crypt={ploughman,candleHound,tearGlass,graveHeron,ropePenitent,drownedBell,sexton,crawlingHand};
