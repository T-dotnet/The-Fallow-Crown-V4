// The Ember Foundry: tools that learned to walk after the smiths left.
import {figure,line,wire,sides,night,crystal,vane,stud,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,
 METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,bone,iron,rust,ember,fire,robe,rags,flame,chain,rope,band,claws,sinkInto,flicker,finish} from './craft.mjs';

const copper='c0673a',soot='2b2930',hot='ff5a1c';

// A beetle that grew up under the drop hammer. Its horn is an anvil.
function anvilBeetle(art){
 const r=figure(art,'Anvil Beetle'),{base,part}=r;
 const body=part(base,'Carapace',[0,.42,0],m=>{
  m.lathe([0,-.02,-.05],[[-.13,.2,.34],[-.02,.36,.52],[.06,.35,.5]],soot,STEEL,16,0,.4);
  m.lathe([0,.04,-.05],[[0,.33,.48],[.05,.3,.45],[.08,.22,.36]],hot,GLOW,14);
 });
 const shells=sides.map(s=>part(body,'Wing case',[s*.03,.08,.22],m=>{
  const rows=line(7,u=>line(6,v=>{const a=v*PI*.52;return [s*(.02+.37*sin(a)*sin(PI*(.16+.8*u))),.3*cos(a)*sin(PI*(.12+.74*u))+.02,-.78*u]}));
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){const q=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]];if(s>0)q.reverse();m.quad(...q,(i+j)%3?blend(rust,'7c2417',j/6):copper,ENAMEL);m.quad(...q.map(p=>shift(p,0,-.02)).reverse(),soot,STEEL)}
  wire(m,rows.map(q=>q[0]),.018,gilt);wire(m,rows.map(q=>q[6]),.014,gilt);
  for(const i of [2,4])wire(m,rows[i],.011,fire,GLOW);
 }));
 const head=part(body,'Anvil head',[0,.02,.46],m=>{
  m.oval([0,0,.02],[.2,.14,.16],soot,STEEL,12,7);
  // Waist, face and beak of a smith's anvil.
  m.lathe([0,.09,.06],[[0,.13,.13],[.1,.07,.08],[.17,.12,.12]],iron,STEEL,8);
  m.box([0,.31,.04],[.24,.1,.34],iron,STEEL);m.box([0,.365,.04],[.2,.016,.3],'c1cad0',METAL);
  m.rod([0,.3,.2],[0,.34,.55],.085,.006,iron,STEEL,8);m.rod([0,.3,-.12],[0,.32,-.24],.06,.04,iron,STEEL,6);
  for(const s of sides){m.oval([s*.14,.04,.12],[.05,.045,.045],fire,GLOW,8,5);m.tube([[s*.08,-.08,.13],[s*.17,-.12,.29],[s*.05,-.11,.38]],[.045,.04,.005],gilt,METAL,6,true);wire(m,[[s*.13,.09,.1],[s*.31,.24,.2],[s*.4,.15,.36]],[.014,.012,.02],gilt)}
 });
 const legs=Array.from({length:6},(_,i)=>{const s=i%2?1:-1,z=((i>>1)-1)*-.26;return part(base,'Leg',[s*.28,.4,z],m=>{
  const k=[s*.21,.14,z*.3],e=[s*.36,-.38,z*.5];m.tube([zero,k],[.05,.055],iron,STEEL,7,true);m.tube([k,e],[.055,.012],soot,STEEL,7,true);m.oval(k,[.062,.062,.062],copper,METAL,8,5);
 })});
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,-.05*wind,.62*push-.22*wind-.1*hit);base.rotation.set(0,0,0);
  body.position.y=.42+.014*sin(t*3)*f-.1*guard-.12*fall;body.rotation.set(-.2*wind+.15*push,.04*sin(t*17)*wind,2.6*fall);
  shells.forEach((o,i)=>o.rotation.set(-.12*wind,0,sides[i]*(.03+.03*sin(t*3)*f+.55*wind+.2*hit)));
  head.rotation.set(.05+.42*wind-.62*push,.09*sin(t*1.2)*f,0);
  legs.forEach((o,i)=>o.rotation.set(0,sin(t*15+i*2.1)*.35*move*f,(i%2?1:-1)*(.1*Math.abs(sin(t*15+i))*move+1.1*fall)));
 };
 return finish(r,[head,[0,.33,.5]],[head,.18,-.02,1]);
}

// A furnace with arms. Its lungs are two leather bellows.
function bellowsGolem(art){
 const r=figure(art,'Bellows Golem'),{base,part}=r,leather='7a452c';
 const legs=sides.map(s=>part(base,'Iron boot',[s*.21,.36,0],m=>{m.rod([0,.06,0],[0,-.22,0],.11,.1,iron,STEEL,9);m.lathe([0,-.36,.05],[[0,.16,.21],[.1,.15,.19],[.17,.1,.12]],soot,STEEL,10);band(m,[0,-.33,.05],.16,copper,.016,.21)}));
 const body=part(base,'Furnace',[0,.36,0],m=>{
  m.lathe(zero,[[0,.3,.26],[.12,.4,.35],[.55,.42,.36],[.8,.31,.27],[.9,.17,.16]],(j,i)=>(i+j)%4===0?rust:iron,STEEL,14,0,.2);
  for(const y of [.1,.6,.8])band(m,[0,y,0],[.4,.42,.32][[.1,.6,.8].indexOf(y)],copper,.026,[.35,.36,.275][[.1,.6,.8].indexOf(y)]);
  // The grate shows the coals behind it.
  m.oval([0,.34,.29],[.23,.2,.09],hot,GLOW,14,7);m.oval([0,.3,.34],[.14,.1,.05],fire,GLOW,10,5);
  for(let i=-2;i<=2;i++)m.rod([i*.09,.16,.4],[i*.09,.52,.4],.018,.018,soot,STEEL,6);
  m.ring([0,.34,.395],.235,.29,copper,METAL,22,'xy');for(let i=0;i<10;i++){const a=i*TAU/10;m.oval([.263*sin(a),.34+.263*cos(a),.41],[.017,.017,.014],gilt,METAL,6,4)}
 });
 const head=part(body,'Chimney',[0,.88,0],m=>{
  m.lathe(zero,[[0,.17],[.05,.19],[.13,.17],[.38,.15],[.41,.21],[.48,.22],[.5,.15]],(j)=>j>3?copper:soot,STEEL,12);
  for(const s of sides){m.oval([s*.075,.22,.145],[.046,.03,.025],fire,GLOW,8,4);m.rod([s*.025,.25,.17],[s*.135,.3,.14],.02,.016,iron,STEEL,6)}
  for(let i=-2;i<=2;i++)m.box([i*.05,.11,.165],[.025,.07,.02],hot,GLOW);
 });
 const smoke=[0,1,2].map(()=>part(head,'Cinder',[0,.5,0],m=>flame(m,zero,.22,.09,hot)));
 const lungs=sides.map(s=>part(body,'Bellows',[s*.4,.64,-.05],m=>{
  for(let i=0;i<6;i++){m.lathe([s*(.015+i*.05),0,0],[[-.17,.022,.1],[0,.03,.2],[.17,.022,.1]],i%2?leather:'4b2a20',CLOTH,8);}
  m.lathe([s*.32,0,0],[[-.2,.025,.12],[0,.035,.23],[.2,.025,.12]],copper,METAL,10);
 }));
 const arms=sides.map(s=>part(body,'Hammer arm',[s*.68,.64,0],m=>{
  m.oval(zero,[.12,.12,.12],iron,STEEL,9,6);m.tube([zero,[s*.1,-.22,.06],[s*.05,-.42,.2]],[.085,.075,.08],iron,STEEL,8,true);band(m,[s*.1,-.22,.06],.09,copper,.02);
  m.box([s*.05,-.5,.26],[.25,.24,.34],soot,STEEL);m.box([s*.05,-.5,.44],[.27,.26,.03],copper,METAL);m.oval([s*.05,-.5,.455],[.06,.06,.02],hot,GLOW,8,4);
 }));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall,air=.5+.5*sin(t*2.2)*f;
  base.position.set(.05*sin(t*7)*move,.03*Math.abs(sin(t*7))*move,.2*push-.09*wind-.07*hit);base.rotation.set(0,0,.05*sin(t*7)*move);sinkInto(base,fall,{pitch:-1.25,roll:.15,drop:-.12});
  legs.forEach((o,i)=>o.rotation.x=sin(t*7+i*PI)*.45*move*f);
  body.scale.set(1+.025*air+.07*wind,1-.02*air+.04*wind-.06*guard,1+.025*air+.07*wind);body.rotation.x=-.15*wind+.25*push;
  head.rotation.set(.3*push-.1*wind,.2*sin(t*.8)*f,.1*hit);
  lungs.forEach((o)=>o.scale.x=.75+.25*air+.4*wind-.35*push);
  arms.forEach((o,i)=>{const s=sides[i];o.position.x=s*(.6+.06*air+.12*wind);o.rotation.set(-1.7*wind-1.15*push-.7*guard+sin(t*7+i*PI)*.25*move,0,s*(.1+.25*wind))});
  smoke.forEach((o,i)=>{const u=(t*.7+i/3)%1;o.position.y=.48+.4*u;o.scale.setScalar(Math.max(.001,sin(PI*u)*(1+.8*wind)*f))});
 };
 return finish(r,[body,[0,.34,.5]],[head,.22,0,1.1]);
}

// A ladle of molten iron with one eye floating in the melt.
function crucibleEye(art){
 const r=figure(art,'Crucible Eye'),{base,part}=r;
 const yoke=part(base,'Yoke',[0,.86,0],m=>{
  m.tube(line(18,u=>[.44*sin((u-.5)*PI*1.12),.02+.46*cos((u-.5)*PI*1.12),0]),.035,iron,STEEL,7);
  m.rod([0,.48,0],[0,.6,0],.05,.035,copper,METAL,8);
  m.tube([[0,.6,0],[.1,.7,0],[.03,.83,0],[-.07,.76,0]],[.032,.034,.03,.006],iron,STEEL,7,true);
  for(const s of sides){m.rod([s*.37,0,0],[s*.5,0,0],.07,.07,gilt,METAL,10);for(let i=0;i<8;i++){const a=i*TAU/8;m.box([s*.5,.09*cos(a),.09*sin(a)],[.03,.045,.045],copper,METAL)}}
 });
 const pot=part(yoke,'Crucible',zero,m=>{
  m.lathe(zero,[[-.4,.12],[-.34,.2],[-.12,.32],[.12,.36],[.17,.4],[.22,.37]],(j,i)=>j===4?copper:(i+j)%5===0?rust:soot,STEEL,16,0,.25);
  m.lathe(zero,[[.17,.36],[.19,.352],[.2,.01]],hot,GLOW,18);
  m.panel([[-.1,.2,.36],[-.13,.13,.36],[0,.1,.52],[.13,.13,.36],[.1,.2,.36]],copper,METAL,.03,gilt);
  for(let i=0;i<5;i++){const a=-1.5+i*.75,p=arc(zero,a,.35,.12);m.tube([p,arc(zero,a,.335,-.04-.08*(i%2)),arc(zero,a,.25,-.18-.1*(i%3)/2)],[.035,.03,.012],i%2?fire:hot,GLOW,6,true)}
  for(const y of [-.26,-.02])band(m,[0,y,0],y<-.1?.255:.345,brass,.018);
 });
 const orb=part(pot,'Eye in the melt',[0,.26,.05],m=>{
  m.oval(zero,[.23,.22,.23],'ffe2a2',ENAMEL,14,9);
  m.oval([0,.02,.13],[.13,.13,.115],hot,GLOW,12,7);m.oval([0,.02,.2],[.075,.09,.06],fire,GLOW,9,5);m.oval([0,.02,.25],[.024,.075,.02],night,ENAMEL,8,5);
  for(let i=0;i<5;i++){const a=(i-2)*.45;wire(m,[[.2*sin(a),.1*cos(a)+.05,.08],[.16*sin(a),.17,-.04],[.05*sin(a),.21,-.08]],.008,'d23517')}
 });
 const lids=sides.map(s=>part(orb,'Eyelid',zero,m=>{
  m.lathe(zero,[[0,.262],[.07,.25],[.15,.2],[.22,.1],[.25,.01]].map(([y,q])=>[s<0?-y:y,q,q]).sort((a,b)=>a[0]-b[0]),iron,STEEL,14,0,.4);
 }));
 const tongs=sides.map(s=>part(yoke,'Tong',[s*.5,-.02,0],m=>{
  m.tube([zero,[s*.16,-.22,.1],[s*.04,-.36,.34]],[.05,.042,.034],iron,STEEL,7,true);m.oval([s*.16,-.22,.1],[.065,.065,.065],copper,METAL,8,5);
  for(const v of sides)m.tube([[s*.04,-.36,.34],[s*.04+v*.1,-.38,.45],[s*.04+v*.02,-.4,.58]],[.028,.026,.008],copper,METAL,6,true);
 }));
 const drops=[0,1,2,3].map(()=>part(base,'Molten drop',zero,m=>flame(m,zero,.13,.045,hot)));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  yoke.position.set(0,.86+.05*sin(t*1.7)*f+.12*wind-.42*fall,.1*push-.09*hit);yoke.rotation.set(.18*move,0,.07*sin(t*1.3)*f+.35*fall);
  pot.rotation.set(.1*sin(t*1.1)*f-.3*wind+.75*push+.2*hit+1.4*fall,0,0);
  orb.position.y=.26+.02*sin(t*2.6)*f+.08*wind-.1*guard;orb.rotation.set(.1-.3*push,.35*sin(t*.8)*f*(1-wind),0);
  const shut=Math.max(.05,.18+.6*guard+.7*fall+(sin(t*.9)>.985?.7:0)-.12*wind);
  lids.forEach((o,i)=>o.rotation.x=sides[i]*(.15-1.05*shut)-.5*sides[i]);
  tongs.forEach((o,i)=>o.rotation.set(-.3*wind-.8*push+.1*sin(t*2+i)*f,0,sides[i]*(.1+.7*wind-.2*guard)));
  drops.forEach((o,i)=>{const u=(t*.6+i/4)%1;o.position.set(.3*sin(i*1.9),.75-.7*u*u,.22+.1*cos(i*2));o.rotation.x=PI;o.scale.setScalar(Math.max(.001,sin(PI*u)*f))});
 };
 return finish(r,[orb,[0,.02,.28]],[orb,.05,0,1.05]);
}

// A dancer drawn in copper wire. Her skirt is the spool she came from.
function wireDancer(art){
 const r=figure(art,'Wire Dancer'),{base,part}=r,skin='e59b61';
 const leg=part(base,'Pointe',zero,m=>{
  m.rod([0,.012,0],[0,.13,.01],.004,.035,gilt,METAL,7);m.tube([[0,.12,.01],[.02,.36,.03],[0,.62,0]],[.032,.045,.055],copper,METAL,8);
  for(let i=0;i<9;i++)band(m,[.013,.15+i*.05,.02],.043+.001*i,i%3?gilt:'9ef0ff',.007);
 });
 const waist=part(base,'Spool skirt',[0,.66,0],m=>{
  for(const [y,q] of [[-.06,.37],[.07,.32]]){m.lathe([0,y,0],[[-.018,q-.02],[0,q],[.018,q-.02]],rust,ENAMEL,22);band(m,[0,y,0],q,gilt,.015)}
  for(let i=0;i<5;i++)band(m,[0,-.04+i*.022,0],.27-.004*i,i%2?copper:'f0a86c',.014);
  for(let i=0;i<12;i++){const a=i*TAU/12;crystal(m,arc(zero,a,.35,-.07),arc(zero,a,.39,-.2),.028,['1b5d86','5ed8ff','ffffff'],i,true)}
 });
 const torso=part(waist,'Bodice',[0,.06,0],m=>{
  m.lathe(zero,[[0,.1,.08],[.13,.075,.062],[.29,.125,.09],[.36,.07,.06]],copper,METAL,12,0,.5);
  for(let i=0;i<7;i++)wire(m,line(16,u=>shift(zero,(.1+.02*sin(u*TAU*1.2))*sin(u*TAU+i),.03+i*.045+.02*u,(.085)*cos(u*TAU+i))),.007,gilt);
  stud(m,[0,.25,.09],.035,.055,'6fe6ff',true);
 });
 const head=part(torso,'Mask',[0,.47,0],m=>{
  m.oval(zero,[.085,.115,.09],'f5dfc0',ENAMEL,11,7);
  for(const s of sides){m.tube([[s*.02,.02,.085],[s*.045,.035,.08],[s*.07,.02,.062]],.009,night,ENAMEL,4);m.tube([[s*.045,.0,.085],[s*.045,-.05,.08]],[.007,.002],'5ed8ff',GLOW,4)}
  m.oval([0,-.05,.083],[.022,.012,.01],'c42e27',ENAMEL,7,4);
  // Loose ends stand up like a headdress, each with a spark.
  for(let i=0;i<7;i++){const a=(i-3)*.33,tip=[.34*sin(a),.12+.26*cos(a),-.05];m.tube([[.06*sin(a),.08,-.03],[.2*sin(a),.15+.1*cos(a),-.1],tip],[.012,.009,.006],copper,METAL,5);m.oval(tip,[.021,.021,.021],'8eeaff',GLOW,6,4)}
 });
 const limb=(m,s)=>{m.tube([zero,[s*.14,-.03,.06],[s*.3,.1,.1]],[.032,.027,.02],copper,METAL,7,true);for(let i=0;i<5;i++)band(m,[s*(.05+.04*i),-.01+.012*i,.03+.014*i],.034,gilt,.006);for(let i=-1;i<=1;i++)m.tube([[s*.3,.1,.1],[s*(.38+.02*i),.16+.05*i,.12]],[.01,.003],gilt,METAL,4)};
 const arms=sides.map(s=>part(torso,'Arm',[s*.12,.31,0],m=>limb(m,s)));
 const free=part(waist,'Free leg',[0,-.04,-.05],m=>{m.tube([zero,[.05,-.16,-.17],[.02,-.13,-.42],[0,-.05,-.62]],[.045,.043,.032,.006],copper,METAL,7,true);for(let i=0;i<6;i++)band(m,[.03,-.15,-.2-.05*i],.04,gilt,.006)});
 torso.scale.setScalar(1.5);
 const sparks=[0,1,2].map(i=>part(waist,'Live wire',zero,m=>{const pts=line(8,u=>arc(zero,u*1.35+i*2.1,.42+.06*sin(u*21+i),.03*cos(u*17)));wire(m,pts,.012,'7fe8ff',GLOW,4)}));
 r.pose=({t,move,wind,push,hit,fall,guard,attack})=>{
  const f=1-fall,spin=t*.5*f+(attack>0&&attack<1?TAU*3*attack*attack*(3-2*attack):0);
  base.position.set(0,.03*sin(t*2)*f+.14*wind+.05*Math.abs(sin(t*9))*move,.14*push-.1*hit);base.rotation.set(0,0,0);
  waist.rotation.set(.06*sin(t*1.1)*f,spin,.08*sin(t*1.4)*f);waist.position.y=.66-.42*fall-.08*guard;leg.rotation.set(0,spin,1.1*fall);
  torso.rotation.set(-.2*wind+.12*push+1.1*fall,0,.13*sin(t*1.7)*f+.2*hit);head.rotation.set(-.1,-spin*.0+.25*sin(t*.9)*f,.17*sin(t*1.2)*f);
  arms.forEach((o,i)=>o.rotation.set(-.5*guard,0,sides[i]*(.55+.15*sin(t*1.7+i)*f+.75*wind-.75*push-1.3*fall)));
  free.rotation.set(.1+.45*wind+.35*push,0,0);
  sparks.forEach((o,i)=>{o.rotation.y=-t*2.2-i;o.scale.setScalar(Math.max(.001,(.75+.25*sin(t*13+i*3)+.4*push)*f))});
 };
 return finish(r,[waist,[0,.02,.45]],[head,.02,0,.85]);
}

// A purse with legs, weighing everything it is owed.
function titheTaker(art){
 const r=figure(art,'Tithe Taker'),{base,part}=r,hide='6f4d6b',thread='d7a84f';
 const legs=sides.map(s=>part(base,'Foot',[s*.17,.2,0],m=>{m.rod([0,.08,0],[0,-.12,0],.07,.06,'3e2b40',CLOTH,8);m.lathe([0,-.2,.06],[[0,.09,.15],[.06,.08,.13],[.11,.05,.06]],gilt,METAL,10)}));
 const sack=part(base,'Purse',[0,.2,0],m=>{
  m.lathe(zero,[[-.04,.24],[.08,.44],[.32,.5],[.6,.4],[.78,.19],[.86,.17],[.98,.3]],hide,CLOTH,18,0,.5,([x,y,z],a,i,j)=>[x*(1+.04*cos(i*2.4)),y+(j===6?.06*sin(i*2.1):0),z*(1+.04*cos(i*2.4))]);
  rope(m,line(24,u=>arc(zero,u*TAU,.19,.82)),.032,thread);
  for(let i=0;i<9;i++){const a=-1.15+i*.29,p=arc(zero,a,.475,.34);m.tube([shift(p,0,.05,0),shift(p,0,-.05,.01)],.012,thread,CLOTH,5)}
  // Patches, coins and a seal that was never his.
  for(const [a,y,c] of [[-.9,.55,'9c3b46'],[.8,.18,'35607b']]){const p=arc(zero,a,.47,y);m.box(p,[.2,.17,.05],c,CLOTH,a);}
  for(let i=0;i<12;i++){const a=i*2.4,q=.09+.018*i*.6;m.lathe(arc([0,.93,0],a,q*.9,.03*(i%3)),[[-.014,.062],[.014,.062]],i%3?gilt:gold,METAL,10,i)}
 });
 const mask=part(sack,'Collector’s mask',[0,.5,.42],m=>{
  m.oval(zero,[.17,.2,.09],'f0e2c2',ENAMEL,12,8);
  for(const s of sides){m.oval([s*.068,.05,.075],[.043,.024,.02],night,ENAMEL,8,4);m.oval([s*.068,.05,.09],[.015,.015,.012],fire,GLOW,6,4);m.tube([[s*.02,.1,.085],[s*.075,.125,.075],[s*.14,.09,.05]],[.006,.015,.005],night,ENAMEL,5)}
  m.rod([0,.02,.08],[0,-.05,.24],.035,.012,'f0e2c2',ENAMEL,7);m.tube([[-.075,-.1,.075],[0,-.075,.095],[.075,-.1,.075]],.012,'a5302f',ENAMEL,5);
  band(m,[0,.17,.0],.13,gilt,.018,.07);
 });
 const beam=part(sack,'Weighing beam',[0,.8,-.02],m=>{
  m.tube([[-.66,.06,0],[-.3,.13,0],[0,.08,0],[.3,.13,0],[.66,.06,0]],[.016,.03,.04,.03,.016],gilt,METAL,8,true);stud(m,[0,.1,.04],.05,.075,'d63c2a',true);
 });
 const pans=sides.map(s=>part(beam,'Pan',[s*.66,.06,0],m=>{
  for(let i=0;i<3;i++)wire(m,[zero,arc(zero,i*TAU/3,.15,-.34)],.008,brass);
  m.lathe([0,-.41,0],[[0,.05],[.03,.13],[.075,.165],[.08,.13],[.04,.01]],gold,METAL,14);
  if(s<0)for(let i=0;i<5;i++)m.lathe([.05*sin(i*2),-.36+i*.022,.05*cos(i*2)],[[-.01,.06],[.01,.06]],gilt,METAL,9);
  else{m.oval([0,-.32,0],[.06,.055,.05],'c22f38',ENAMEL,8,5);m.rod([0,-.27,0],[.03,-.2,0],.02,.012,'7a1f2c',ENAMEL,6)}
 }));
 const hands=sides.map(s=>part(sack,'Glove',[s*.44,.42,.08],m=>{m.tube([zero,[s*.12,-.05,.14],[s*.05,.02,.32]],[.06,.05,.05],'3e2b40',CLOTH,7,true);m.oval([s*.05,.03,.36],[.06,.055,.06],'f4ead4',CLOTH,8,5);claws(m,[s*.05,.04,.38],.55,'f4ead4',3)}));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.06*Math.abs(sin(t*9))*move,.26*push-.12*wind-.09*hit);base.rotation.set(0,0,.1*sin(t*9)*move);
  legs.forEach((o,i)=>o.rotation.x=sin(t*9+i*PI)*.7*move*f);
  sack.scale.set(1+.025*sin(t*2)*f+.05*push+.12*fall,1-.02*sin(t*2)*f-.08*guard-.55*fall,1+.025*sin(t*2)*f+.08*push+.15*fall);sack.rotation.set(-.12*wind+.2*push,.0,.05*sin(t*1.1)*f);
  mask.rotation.set(.12*push,.16*sin(t*.9)*f,.1*sin(t*.7)*f+.3*hit);mask.position.z=.42+.1*push;
  const tilt=.11*sin(t*1.3)*f+.42*wind-.42*push+.6*fall;beam.rotation.z=tilt;pans.forEach(o=>o.rotation.z=-tilt+.05*sin(t*2));
  hands.forEach((o,i)=>{o.rotation.set(-.6*wind-.3*push-.4*guard,-sides[i]*.3*push,0);o.position.z=.08+.34*push-.1*wind});
 };
 return finish(r,[mask,[0,-.02,.2]],[mask,.06,-.06,1.1]);
}

// The smoke that never left the chimney, wearing its pot as a hat.
function sootWraith(art){
 const r=figure(art,'Soot Wraith'),{base,part}=r;
 const coils=Array.from({length:7},(_,i)=>part(base,'Smoke',zero,m=>{
  const q=.1+.034*i,c=blend('17151c','5a5564',i/8);
  m.oval(zero,[q*1.25,.11+.008*i,q*1.1],c,CLOTH,12,6);
  for(let j=0;j<3;j++)m.oval(arc(zero,j*TAU/3+i,q*.95,.02),[q*.52,.085,q*.5],tint(c,1.2),CLOTH,8,5);
  if(i%2)for(let j=0;j<3;j++)m.oval(arc(zero,j*2.2+i,q*1.33,.01),[.017,.03,.017],ember,GLOW,5,3);
 }));
 const head=part(base,'Face of smoke',[0,1.22,.03],m=>{
  m.oval(zero,[.22,.19,.2],'312d39',CLOTH,13,8);
  for(const s of sides){m.tri([s*.03,.02,.2],[s*.15,.09,.155],[s*.14,-.01,.165],fire,GLOW);m.tri([s*.03,.02,.2],[s*.14,-.01,.165],[s*.15,.09,.155],fire,GLOW)}
  for(let i=0;i<6;i++){const x=(i-2.5)*.045;m.rod([x,-.06,.185],[x*.95,-.115,.18],.018,.002,hot,GLOW,4)}
 });
 const hat=part(head,'Chimney pot',[0,.13,-.02],m=>{
  m.lathe(zero,[[0,.24],[.03,.25],[.05,.17],[.12,.155],[.3,.15],[.34,.2],[.4,.2],[.42,.13]],(j,i)=>j===1||j===5?copper:(i+j)%4?'8d4632':'6d3226',HORN,14);
  for(let i=0;i<8;i++)m.box(arc([0,.42,0],i*TAU/8,.17),[.055,.075,.03],rust,HORN,i*TAU/8);
 });
 const plume=[0,1].map(i=>part(hat,'Smoulder',[0,.42,0],m=>flame(m,zero,.24-.05*i,.085,i?fire:hot)));
 const hands=sides.map(s=>part(base,'Ash hand',[s*.42,.84,.1],m=>{
  m.oval(zero,[.085,.065,.1],'221f29',CLOTH,9,5);for(let i=0;i<4;i++){const x=(i-1.5)*.05;m.tube([[x,0,.05],[x*1.5,.05,.17],[x*1.7,-.03,.3]],[.03,.024,.003],'3a3543',HORN,5,true);m.oval([x*1.7,-.02,.28],[.013,.013,.013],hot,GLOW,5,3)}
  for(let i=0;i<4;i++)m.oval([-s*.07*i,.02*i,-.08*i],[.06-.01*i,.045,.05],'2b2731',CLOTH,7,4);
 }));
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const f=1-fall;
  base.position.set(0,.05*sin(t*1.6)*f+.22*wind-.05*push,.2*push-.12*wind-.12*hit);base.rotation.set(.18*move,0,0);
  coils.forEach((o,i)=>{const u=i/6,sway=(.06+.05*u)*f;o.position.set(sway*sin(t*2.3-u*4)-.0,(.1+.155*i)*(1-.75*fall),sway*cos(t*2-u*4)-.05*u*move);o.rotation.y=t*(1.2-.1*i)+i;o.scale.setScalar(1+.05*sin(t*3+i)+.25*wind*u+.7*fall)});
  head.position.set(.07*sin(t*2.3-4)*f,1.24*(1-.78*fall)+.1*wind,.05+.18*push);head.rotation.set(-.2*wind+.35*push+.3*hit,.2*sin(t*.8)*f,.08*sin(t*1.4)*f+.5*fall);
  hat.rotation.set(.0-.15*wind,0,.06*sin(t*2)*f+.3*hit);hat.position.y=.13+.12*wind;
  hands.forEach((o,i)=>{const s=sides[i];o.position.set(s*(.42+.13*wind-.18*push-.12*guard),(.84+.06*sin(t*2+i*2)*f+.45*wind-.2*push)*(1-.7*fall),.12+.42*push);o.rotation.set(-.7*wind+.6*push,0,s*.25*sin(t*1.5)*f)});
  flicker(plume,t,f);
 };
 return finish(r,[head,[0,-.08,.24]],[head,.04,0,1.05]);
}
export const foundry={anvilBeetle,bellowsGolem,crucibleEye,wireDancer,titheTaker,sootWraith};
