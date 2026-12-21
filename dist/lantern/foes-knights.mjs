// A lintel mask, a fisher's swept cap and a lightning kite. The arms
// solve from the grip back to the shoulder so the weapon never drifts.
import {PI,TAU,cos,sin,zero,shift,arc,lerp,tint,blend,
 gold,gilt,ENAMEL,BROCADE,METAL,STEEL,LEATHER,WOOD,GLOW} from '../shrine/forge.mjs';
import {figure,wire,line,sides,stud,seal,crystal,vane,enamel,link,hinge,night,ice,
 cream,spark,bronze} from './foes-work.mjs';
import {visor} from './foes-visors.mjs';

const hide='45202b',rust='8c3528',hot='f1461e';
const livery={
 mason:{body:'5d3249',coat:'452747',hem:'b56531',trim:gold,gem:'eca0ff',metal:'cd7934',cloth:'703529',w:.199},
 duelist:{body:'106291',coat:'112462',hem:'12bbc7',trim:ice,gem:spark,metal:'4ca9bf',cloth:'aa1527',w:.155},
 kite:{body:'c14a24',coat:'3a1837',hem:'e73b17',trim:gilt,gem:'78fcff',metal:'ea8b39',cloth:'9d1522',w:.167}
};
// One stone cut three ways. The mason wears a broad octagon,
// the harpooner a drop, the kite a pointed lozenge.
function jewel(m,L,type){
 const mason=type==='mason',kite=type==='kite',base=mason?.184:.161;
 const height=mason?.274:.239,r=mason?.028:.033,cut=mason?8:kite?4:10;
 const band=(k,d)=>line(cut,t=>{
  const u=sin(TAU*t),v=cos(TAU*t);
  const w=kite?1:mason?.91:.739*(1-.349*v);
  return [r*k*w*u,height+r*k*v*(mason?1.13:1.44),base+d+(mason?0:-.007*k*v)];
 }).slice(1);
 const a=band(1.141,-.009),b=band(1,.003),c=band(.871,.007),d=band(.722,.016);
 m.join(a,b,L.coat,ENAMEL);
 m.join(b,c,gilt,METAL);
 m.join(c,d,i=>i%2?L.metal:L.trim,METAL);
 const shade=mason?'602c96':kite?'b93118':'135d97';
 const light=mason?L.gem:kite?'ffb32d':L.gem;
 const centre=[-.003,height+.004,base+.023];
 for(let i=0;i<cut;i++){
  const a=d[i],b=d[(i+1)%cut];
  m.tri(a,b,centre,blend(shade,light,.584+.395*sin(i*TAU/cut-1.121)),ENAMEL);
 }
 m.tri(d.at(-1),d[0],shift(centre,-.001,.004,.003),cream,GLOW);
}
function helmet(m,type,L){
 const mason=type==='mason',kite=type==='kite',c=L.metal;
 m.lathe(zero,[[-.087,.068,.076],[.013,.109,.094],[.139,.132,.128],[.223,.127,.122],[.29,.068]],
  night,LEATHER,14,0,.54);
 for(const s of sides){
  const P=(x,y,z)=>[x*s,y,z];
  if(kite)for(let j=0;j<3;j++){
   vane(m,P(.095,.182-.014*j,.014),P(.235,.421-.052*j,-.17-.036*j),.043,
    P(.619,.315,1),[rust,bronze,gilt],P(.01,.039,0),j===0,METAL);
  }
  if(!kite&&!mason)for(let i=0;i<3;i++){
   vane(m,P(.088,.189,.053),P(.151,.267+.082*i,-.205),.059,
    P(1,.5,.2),[night,L.hem,ice],P(.021,.046,0),ice);
  }
 }
 if(mason){
  // Keystone crown. The headlamp is framed by the same fault as his pick.
  m.lathe(zero,[[.185,.152,.14],[.217,.17,.163],[.238,.164],[.286,.132],[.301,.086]],
   j=>[c,gilt,L.coat,L.metal][j],METAL,12,PI/12);
  for(let i=0;i<10;i++){
   const a=i*TAU/10,P=(u,h,r)=>arc(zero,a+u,r,h);
   enamel(m,[P(-.255,.224,.157),P(.255,.224,.157),P(.199,.322,.142),P(-.199,.322,.142)],
    P(0,.267,.17),L.coat,gold);
  }
  seal(m,[0,.274,.171],.073,L.gem,8,true);
  for(let i=0;i<10;i++){
   const a=i*TAU/10,Q=(u,y,r)=>arc(zero,a+u,r,y);
   enamel(m,[Q(-.106,.271,.168),Q(0,.307,.159),Q(.106,.271,.168),Q(0,.244,.163)],
    Q(0,.276,.174),i%2?L.hem:'a856bd',gilt);
  }
  crystal(m,[0,.269,0],[0,.437,-.02],.078,[L.coat,'a856bd',L.gem],1);
 }else{
  m.lathe(zero,[[.191,.154,.147],[.209,.149,.139],[.264,.123,.112],[.303,.036,.076,0,-.025]],
   (j,i)=>j===0?L.trim:i%4?L.body:L.metal,STEEL,16);
  for(let i=0;i<8;i++)wire(m,[arc(zero,i*PI/4,.151,.198),arc(zero,i*PI/4,.119,.269),[0,.316,-.033]],.005,L.trim);
  for(let i=0;i<4;i++){
   const P=(x,y,z)=>[x+.026*sin(i*4),y,z];
   vane(m,P(0,.271,-.062),P(.053,.29+.061*i,-.379),.059,[1,.207,0],
    [L.coat,L.cloth,i===3?L.trim:hot],P(0,.148,-.016),i===2,BROCADE);
  }
  for(const s of sides){
   const edge=(a,v,w=0)=>{
    const r=.148-v*.48+w;
    return [s*r*sin(a),.205+v,(r-.008)*cos(a)];
   };
   for(let i=0;i<5;i++){
    const a=.26+i*.281,h=kite?.034:.024;
    const tip=edge(a+.318,h,.011);
    m.tri(edge(a,.005,.006),edge(a+.153,.006,.008),tip,L.coat,ENAMEL);
    m.tri(edge(a+.153,.006,.008),edge(a+.263,.009,.008),tip,L.trim,METAL);
   }
  }
 }
 jewel(m,L,type);
}
// The shank and lower half are buried in the armour. Keeping seven
// lit facets per button leaves room for the animated eyes.
function rivet(m,p,r,a){
 const rim=line(7,t=>{
  const k=r*cos(TAU*t);
  return shift(p,k*cos(a),r*sin(TAU*t),-k*sin(a));
 }).slice(1);
 m.fan(rim,gilt,METAL,arc(p,a,r));
}
function hauberk(m,L,type){
 const r=L.w;
 m.lathe(zero,[[-.079,.149,.125],[.067,.137,.106],[.17,r*.831,.119],
  [.326,r,.152],[.417,r*.938,.109],[.493,.084,.081]],L.coat,BROCADE,14,0,.47);
 for(let i=0;i<5;i++){
  const y=.121+i*.063,x=r*(.916+.132*sin(.769*i)),z=.121+.013*i;
  m.lathe(zero,[[y,x,z],[y+.014,x+.004,z+.004],[y+.025,x+.005,z+.005],[y+.087,x*.892,z-.029]],
   (j,k)=>j===1?L.trim:j===0?L.coat:tint(L.body,.89+.16*cos(5*k+i)),ENAMEL,18,0,.21,
   ([x,y,z],a)=>[x,y-.023*cos(a*2),z],false);
  for(let j=-3;j<=3;j++){
   const a=TAU*j/12;
   rivet(m,[(x-.001)*sin(a),y+.043-.023*cos(a*2),(z-.001)*cos(a)],.0065,a);
  }
 }
 // A broad work belt, laced apron and split hems, cut around the legs.
 m.lathe(zero,[[.019,.167,.139],[.031,.17,.141],[.087,.17,.141],[.101,.168,.132]],
  j=>j===1?hide:gold,LEATHER,16);
 const apron=type==='mason',lower=apron?.284:.216;
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  const A=(u,v,h=0)=>[(.161+.056*v+h)*sin(a+u),.034-lower*v+.052*v*v*Math.abs(u)*4,
   (.128+.113*v+h)*cos(a+u)];
  const tip=apron&&i===0?.913:i%3?1.032:.855;
  const cloth=apron?L.cloth:i%2?L.body:L.coat;
  const patch=[A(-.263,.02),A(-.262,.79),A(0,tip),A(.262,.79),A(.263,.02)];
  enamel(m,patch,A(.018,.47,.013),cloth,apron?'d29445':L.hem,BROCADE);
  m.tri(A(0,.761,.012),A(-.084,.487,.013),A(.084,.487,.013),L.trim,METAL);
 }
 for(const s of sides){
  const X=(x,y,z)=>[s*x,y,z];
  wire(m,[X(.012,.217,.172),X(.101,.304,.153),X(.122,.406,.109),X(.114,.445,-.033)],
   [.013,.019,.027,.024],apron?hide:L.trim,apron?LEATHER:METAL);
  wire(m,[X(.021,.209,.173),X(.131,.292,.131),X(.166,.39,.089)],.006,gilt);
  if(apron){
   const p=X(.177,.043,.037);
   m.lathe(p,[[-.128,.046],[-.097,.057],[-.03,.049],[0,.039]],hide,LEATHER,8);
   for(let i=-1;i<=1;i++)m.rod(shift(p,.004,0,i*.025),shift(p,s*.036,.044-.011*i,i*.028),.011,.005,cream,STEEL,5);
  }
 }
 seal(m,[0,.245,.178],.084,L.gem,apron?4:8,true);
 stud(m,[0,.061,.153],.042,.046,L.hem);
 // The scarf crosses its own lower hem twice.
 for(let j=0;j<3;j++){
  const path=line(20,t=>arc(zero,t*TAU,.137-j*.014,.414+j*.032-.019*cos(t*TAU+j)));
  wire(m,path,.039,j===1?L.cloth:tint(L.cloth,1.32),BROCADE,7);
 }
}
function boot(r,s,L){
 const {part,base}=r,l=.298,h=.269;
 const upper=part(base,'Breeches',zero,m=>{
  m.lathe(zero,[[-l-.028,.061],[-.221,.077],[-.09,.091],[.023,.079]],L.coat,BROCADE,10,0,.418);
  for(let j=0;j<3;j++){
   const h=-.163+j*.043;
   m.lathe(zero,[[h,.089],[h+.008,.092],[h+.053,.081]],k=>k?L.body:gold,ENAMEL,10,0,.21,null,false);
  }
 });
 const shin=part(base,'Sabatons',zero,m=>{
  m.lathe(zero,[[-h-.019,.066],[-.196,.058],[-.071,.078],[.026,.063]],hide,LEATHER,10);
  for(const v of [-.222,-.058,-.019])
   m.lathe(zero,[[v,.077],[v+.016,.081],[v+.022,.077]],L.trim,METAL,10,0,.24,null,false);
  enamel(m,[[-.066,.011,.058],[0,.07,.076],[.066,.011,.058],[.031,-.147,.055],[0,-.192,.077],[-.031,-.147,.055]],
   [0,-.037,.112],L.body,L.trim);
 });
 const foot=part(base,'Sole',zero,m=>{
  m.lathe(zero,[[0,.077,.144,0,.036],[.019,.081,.141,0,.036],[.069,.073,.135,0,.031],[.119,.06,.067]],
   j=>j?hide:night,LEATHER,10,0,.47);
  wire(m,[[-.061,.052,.128],[0,.085,.14],[.061,.052,.128]],.013,L.trim);
 });
 return (hip,cycle,move,push,fall)=>{
  const stride=cycle+s*PI/2,up=.113*Math.max(0,sin(stride))*move;
  const footZ=.061*s-.16*cos(stride)*move+push*(s>0?.106:-.055);
  const hipJoint=shift(hip,s*.077,.02,0),ankle=[s*(.104+.031*push+fall*.05),.091+up,footZ];
  const knee=hinge(hipJoint,ankle,l,h,[s*.183,0,1]);
  knee[1]=Math.max(.083,knee[1]);
  link(upper,hipJoint,knee,l);link(shin,knee,ankle,h);
  foot.position.set(ankle[0],up,ankle[2]);
  foot.rotation.set(1.1*up,s*.148,0);
 };
}

function implement(m,type,L){
 const mason=type==='mason',kite=type==='kite';
 const h=mason?.575:kite?.338:.734;
 m.rod([0,-.264,0],[0,h,0],mason?.028:.019,.019,hide,WOOD,9);
 for(const y of [-.276,-.121,-.061,.062,h-.218,h-.11,h-.052]){
  m.lathe([0,y,0],[[-.013,.024],[0,.031],[.016,.027]],L.trim,METAL,9);
 }
 wire(m,line(42,t=>arc(zero,TAU*t*7,mason?.026:.022,.086+t*(h-.176))),.0046,bronze,METAL,4);
 if(mason){
  // Broad claw pick. A carved block carries the same seam as the bull.
  m.lathe([0,h,0],[[-.071,.066],[-.054,.092,.076],[.053,.093,.076],[.079,.067]],
   j=>j===1?L.coat:L.trim,ENAMEL,8,PI/8);
  for(const s of sides){
   const P=(x,y,z=0)=>[x*s,h+y,z];
   const p=t=>P(.043+.323*t,-.149*t*t+.056*sin(PI*t));
   const face=line(7,t=>shift(p(t),0,.047*(1-t),0));
   const edge=line(7,t=>shift(p(t),0,-.073*(1-t),0));
   for(const k of sides){
    const mid=line(7,t=>shift(p(t),0,0,k*(.052-.049*t)));
    m.join(face,mid,i=>i%2?bronze:gold,METAL,false);
    m.join(edge,mid,i=>i>3?ice:'808fb2',STEEL,false);
    wire(m,mid,.005,gilt);
   }
  }
  for(const s of sides)stud(m,[0,h,s*.083],.053,.049,L.gem,true);
  crystal(m,[0,h+.037,0],[.006,h+.176,0],.047,[L.coat,'9247a9',L.gem],1);
 }else if(!kite){
  // A backwards barb on each side of a blackened central shaft.
  for(const s of sides){
   const n=[0,0,s],start=[0,h+.142,0];
   vane(m,start,[.112*s,h-.035,.012],.047,n,[L.body,ice,cream],[.041*s,0,.006],gilt,STEEL);
   wire(m,[[0,h-.129,0],[.116*s,h-.239,.018],[.062*s,h-.416,-.08]],
    [.005,.014,.001],L.cloth,BROCADE,6);
  }
  crystal(m,[0,h-.032,0],[0,h+.297,0],.048,[L.coat,L.hem,ice],0,true);
  seal(m,[0,h,.043],.048,L.gem,6);
 }else{
  // Three lightning tines around the fork's pivot. The teeth form a
  // lightning bolt in silhouette, with dark foil on its reverse.
  for(const s of sides){
   const blade=[[0,h-.063,0],[s*.133,h+.155,-.021],[.071*s,h+.148,0],
    [.112*s,h+.312,.014],[0,h+.087,0]];
   const spine=[.073*s,h+.127,.034];
   enamel(m,blade,spine,L.gem,gold);
   m.fan(blade,bronze,METAL,shift(spine,0,0,-.065));
  }
  crystal(m,[0,h,0],[0,h+.475,0],.041,[rust,gilt,spark],0,true);
  seal(m,[0,h,.042],.071,L.gem,4,true);
 }
}
function arm(r,body,s,type,L){
 const {part}=r,active=s===1;
 const shoulder=[s*L.w,.357,0];
 const upper=part(body,'Lamellar shoulder',zero,m=>{
  m.lathe(zero,[[-.258,.049],[-.184,.065],[-.073,.081],[.017,.065]],L.cloth,BROCADE,10);
  for(let i=0;i<3;i++){
   const y=-.151+i*.055,r=.083+.009*i;
   m.lathe(zero,[[y,r],[y+.012,r+.005],[y+.073,r-.014],[y+.106,r*.57]],
    (j,k)=>j===0?L.trim:tint(i%2?L.body:L.metal,.841+.181*sin(k*3.3)),ENAMEL,12,0,.21);
  }
  for(let i=-1;i<=1;i++)rivet(m,[s*.094,-.019,.047*i],.009,s*PI/2);
  if(type==='mason')for(let i=-1;i<=1;i++)
   crystal(m,[s*.058,0,.062*i],[s*.167,.112-.042*Math.abs(i),.092*i],.046,[L.body,'9541a9',L.gem],i);
 });
 const lower=part(body,'Bracer',zero,m=>{
  m.lathe(zero,[[-.231,.053],[-.204,.071],[-.185,.063],[-.074,.072],[-.049,.08],[.021,.053]],
   j=>j%2?L.trim:L.body,ENAMEL,10);
  for(let i=0;i<9;i++){
   const a=i*TAU/9;
   wire(m,[arc(zero,a,.074,-.177),arc(zero,a+.18,.085,-.068)],[.002,.007],gold);
  }
 });
 const hand=part(body,active?'Working hand':'Guard hand',zero,m=>{
  m.oval([0,0,-.028],[.054,.067,.071],hide,LEATHER,10,5);
  for(let i=-1;i<=2;i++)wire(m,[[s*.051,i*.023,-.025],[s*.042,i*.022,.022],[-s*.024,i*.022,.032]],
   [.015,.016,.008],i===0?L.trim:bronze);
  if(active)implement(m,type,L);
  else if(type==='kite'){
   const points=[[0,.257,0],[.172,.107,0],[.132,-.119,0],[0,-.366,0],[-.132,-.119,0],[-.172,.107,0]];
   enamel(m,points,[0,0,.116],L.cloth,gilt);
   m.fan(points,hide,LEATHER,[0,0,-.053]);
   seal(m,[0,.015,.13],.096,L.gem,4,true);
   for(const s of sides)wire(m,[[0,-.31,.026],[.078*s,-.071,.081],[.13*s,.114,.06],[0,.216,.041]],.008,gold);
  }else if(type==='duelist'){
   const end=[.035,-.305,.17];
   vane(m,[0,0,.01],end,.047,[0,0,1],[L.body,L.hem,ice],[.036,.014,.031],gold,STEEL);
   wire(m,[[-.071,-.057,.01],[0,-.086,.021],[.086,-.063,.032]],.013,gilt);
  }else{
   for(let i=0;i<4;i++)crystal(m,[.016*sin(i*3),.021,-.019],
    [.089*sin(i*6.866),.164+.066*cos(i*5),.042*cos(i*4)],.053,[L.coat,'aa49b2',L.gem],i,true);
  }
 });
 if(active)r.contact=r.socket(hand,type==='duelist'?[0,1.031,0]:type==='mason'?[.366,.426,0]:[0,.813,0]);
 return (t,stride,move,wind,push,hit,guard,fall)=>{
  const swing=.093*sin(stride)*move*s;
  const wrist=active?[.287-.078*wind-.092*push+.011*guard,
   .166+swing+.013*sin(2.1*t)*(1-fall)+wind*.316+.072*push+.143*guard-.123*fall,
   .249-.117*wind+.208*push-.063*hit]:[-.286+.061*push+.116*guard,
   .195+.012*cos(t*2.2)*(1-fall)+.1*guard-.098*fall,.196+swing+.122*wind-.068*push+.191*guard];
  const elbow=hinge(shoulder,wrist,.258,.235,[s*.543,-1,-.644]);
  link(upper,shoulder,elbow,.258);
  link(lower,elbow,wrist,.235);
  hand.position.set(...wrist);
  if(active){
   // The idle claw sits clear of the visor. During a fall the haft
   // folds alongside the arm before the breastplate meets the ground.
   const pick=type==='mason',roll=pick?-.317:-.213;
   const rest=(1-wind)*(1-push)*(1-guard)*(1-fall);
   hand.rotation.set(.191-(pick?.61:.301)*rest-.287*guard-.974*wind+(pick?1.615:1.392)*push+
    (pick?.097:type==='kite'?.319:.437)*fall+.054*sin(t*1.8)*(1-fall),
    -.137+.35*fall-(pick?.65*(1-push)*(1-fall)-.49*rest:0),
    roll-(pick?.18:.162)*rest+(-.042-roll)*guard+.136*wind-.32*fall-.14*push);
  }
  else hand.rotation.set(.148+push*.431-.449*guard+.38*fall,-.351+.35*guard,-.119+wind*.537);
 };
}
function kiteSail(m,s,L){
 const P=(x,y,z=0)=>[s*x,y,z];
 const hinge=P(0,0,0),ridge=P(.259,.193,-.163);
 const frame=[hinge,P(.194,.466,-.087),P(.457,.632,-.257),P(.395,.175,-.249),P(.241,-.301,-.173)];
 for(let i=0;i<frame.length;i++){
  const a=frame[i],b=frame[(i+1)%frame.length];
  m.tri(a,b,ridge,i%2?L.cloth:L.hem,BROCADE);
  wire(m,[a,b],.009,gilt);
  wire(m,[ridge,b],.007,bronze);
  const motif=lerp(a,b,.5),etch=(p,u)=>shift(lerp(ridge,p,u),0,0,.0028);
  m.tri(etch(a,.107),etch(b,.441),etch(motif,.713),L.trim,METAL);
 }
 for(const n of sides){
  const Q=(x,y)=>P(.26+x,.193+y,-.166-.242*x-.086*y+.017*n);
  enamel(m,[Q(0,.198),Q(.082,.017),Q(0,-.202),Q(-.094,-.063)],Q(0,0),spark,gold,GLOW);
 }
 for(let i=0;i<3;i++){
  const start=lerp(frame[3],frame[4],i*.29);
  vane(m,start,shift(start,-s*.143,-.263-.053*i,-.208),.047,[0,0,1],[L.coat,L.cloth,L.hem],[.049*s,0,0],i===1,BROCADE);
 }
}
export function knight(art,type){
 const L=livery[type],kite=type==='kite',mason=type==='mason';
 const r=figure(art,mason?'Master mason':kite?'Kite knight':'Harpoon duelist'),{base,part}=r;
 const body=part(base,'Hauberk',zero,m=>hauberk(m,L,type));
 const {head,blink}=visor(r,body,art.paint,type,L,helmet);
 const sail=kite?sides.map(s=>part(body,'Copper kite',[s*.087,.419,-.098],m=>kiteSail(m,s,L))):null;
 const mantle=kite?null:part(body,'Mantle',[0,.419,-.098],m=>{
  for(const s of sides)for(let i=0;i<4;i++){
   const a=[s*(i*.027+.044),0,0],b=shift(a,s*(.185-.029*i),mason?-.531:-.346-i*.047,-.172-i*.046);
   vane(m,a,b,.058,[0,0,-1],[L.body,mason?L.coat:L.cloth,L.hem],[.026*s,0,-.077],i===0,BROCADE);
  }
 });
 const legs=sides.map(s=>boot(r,s,L)),arms=sides.map(s=>arm(r,body,s,type,L));
 r.pose=({t,wind,push,hit,move,fall,guard,reduce})=>{
  const cycle=t*10.1,hip=[.036*sin(cycle)*move,.612-.066*wind-.041*push-.072*guard
   +.026*move*cos(2*cycle)+.008*sin(t*2)*(1-fall)-(mason?.274:.286)*fall,.061*push-.028*wind-.091*hit];
  body.position.set(...hip);
  body.rotation.set(.044+.134*move-.183*wind+.254*push-.248*hit+.081*guard+(mason?.914:kite?.826:.773)*fall,
   -.082+.279*wind-.314*push+.274*guard,.073*sin(cycle)*move-.221*hit-.087*fall);
  head.rotation.set(.066+.027*cos(t*2.13)*(1-fall)+.139*guard-.127*push+.36*fall,
   .115+.121*sin(t*1.73)*(1-fall)-.107*wind,.064*hit);
  blink({t,wind,hit,fall,guard,reduce});
  if(mantle)mantle.rotation.set(.055*sin(t*1.89)*(1-fall)+.317*move+.409*push-.679*fall,
   .076*cos(t*2.42)*(1-fall)+.375*wind-.261*push,.082*sin(t*2.1)*(1-fall));
  sides.forEach((s,i)=>{
   legs[i](hip,cycle,move,push,fall);
   arms[i](t,cycle,move,wind,push,hit,guard,fall);
   if(kite)sail[i].rotation.set(.055*sin(t*1.89+i)*(1-fall)+.317*move+.409*push+.147*fall,
    s*(-.143+.076*cos(t*2.42)*(1-fall)+.375*wind-.261*push),s*(.16-.373*push+.214*guard));
  });
 };
 return r;
}
