// Cindermane, the Furnace Lion. Smiths cast him to guard the great fire,
// then forgot to put the fire out.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 iron,rust,ember,fire,flame,chain,band,scroll,rivets,shingles,rosette,flicker} from '../bodies/craft.mjs';
import {carriage,reach,handOn} from './stage.mjs';

const soot='2d2a34',plate='4a4450',copper='c0673a',hot='ff5a1c';
export function cindermane(art,rest){
 const r=figure(art,'Cindermane · The Furnace Lion'),{base:rig,part}=r;
 const body=part(rig,'Furnace body',[0,.4,-1.9],m=>{
  m.lathe([0,.1,-.2],[[-1.4,1.25,1.0],[-.7,1.5,1.2],[.3,1.4,1.1],[1.2,1.05,.9],[2.0,.8,.75],[2.5,.55,.5]],(j,i)=>(i+j)%5===0?rust:i%2?plate:soot,STEEL,22,0,.35);
  for(const [y,q,z] of [[-1.05,1.42,1.14],[-.35,1.53,1.22],[.5,1.4,1.1],[1.35,1.05,.9]]){band(m,[0,y,-.2],q,copper,.055,z,40);rivets(m,[0,y+.13,-.2],q*.985,26,.035,gilt,z*.985)}
  // The firebox shows through a ribbed grate in his chest.
  m.oval([0,.35,.72],[.72,.95,.28],hot,GLOW,22,14);m.oval([0,.1,.86],[.5,.55,.2],fire,GLOW,16,10);m.oval([0,-.05,.96],[.28,.3,.12],'fff3c4',GLOW,12,8);
  for(const s of sides){for(let i=0;i<5;i++)m.tube([[s*.04,1.2-.36*i,1.06],[s*.46,1.22-.36*i,1.05],[s*.82,1.02-.34*i,.78],[s*.98,.84-.32*i,.45]],[.045,.07,.075,.05],i%2?copper:iron,STEEL,9,true);
   // Haunches.
   m.lathe([s*1.38,-.72,.0],[[-.75,.42,.62],[-.2,.62,.82],[.35,.5,.62],[.7,.2,.25]],plate,STEEL,16,0,.6);band(m,[s*1.38,-.45,0],.63,copper,.045,.83);rosette(m,[s*1.6,-.2,.62],.2,copper,ember,10);m.lathe([s*1.42,-1.35,.62],[[-.22,.42,.62],[0,.42,.6],[.2,.28,.4]],soot,STEEL,14,0,.5);for(let i=-1;i<=1;i++)m.tube([[s*1.42+i*.2,-1.35,1.12],[s*1.42+i*.22,-1.32,1.34],[s*1.42+i*.22,-1.52,1.5]],[.09,.075,.006],gilt,HORN,8,true)}
  m.tube([[0,1.4,1.06],[0,.6,1.18],[0,-.5,1.15]],.055,gilt,METAL,8);seal(m,[0,1.38,.98],.2,ember,10,true);
  for(let i=0;i<3;i++){const x=(i-1)*.5;m.lathe([x,1.9-.12*Math.abs(i-1),-.85],[[0,.17],[.7+.2*(i===1),.15],[.76+.2*(i===1),.22],[.86+.2*(i===1),.2]],j=>j>0?copper:soot,STEEL,12)}
 });
 const smoke=[0,1,2].map(i=>part(body,'Chimney fire',[(i-1)*.5,2.75-.12*Math.abs(i-1)+.2*(i===1),-.85],m=>flame(m,zero,.7,.19,hot)));
 const neck=part(body,'Neck',[0,1.8,.4],m=>{m.lathe([0,.1,0],[[-.5,.7,.6],[.1,.62,.55],[.6,.5,.45]],soot,STEEL,18,0,.4);for(let i=0;i<4;i++)band(m,[0,-.25+.24*i,0],.71-.05*i,i%2?gilt:copper,.04,.61-.04*i)});
 // Three rings of fire and one of iron petals stand round the head.
 const mane=part(neck,'Iron mane',[0,.85,.25],m=>{for(let i=0;i<22;i++){const a=i*TAU/22,u=[sin(a),cos(a)],q=1.12+.12*(i%2);vane(m,[u[0]*.5,u[1]*.52,.05],[u[0]*q,u[1]*q,-.22],.17,[0,0,1],[soot,i%2?rust:copper,gilt],[0,0,.1],i%2?gilt:false,ENAMEL)}wire(m,line(40,u=>[.62*sin(u*TAU),.64*cos(u*TAU),.1]),.045,gilt);for(let i=0;i<22;i++){const a=(i+.5)*TAU/22;m.oval([.62*sin(a),.64*cos(a),.12],[.045,.045,.04],i%2?gilt:ember,i%2?METAL:GLOW,7,5)}});
 const tongues=[];for(const [n,q,h,z,c] of [[18,.92,1.15,-.18,hot],[16,.78,.85,.0,ember],[14,.66,.55,.14,fire]])for(let i=0;i<n;i++){const a=(i+.5*(q>.8))*TAU/n,o=part(mane,'Mane flame',[q*sin(a),q*cos(a),z],m=>{const g=(k,x)=>[x*h*.17,k*h,.1*h*sin(k*4)];m.lathe(zero,[[0,h*.1],[h*.2,h*.17],[h*.5,h*.11,h*.08,h*.05],[h*.78,h*.045,h*.04,-h*.04],[h,.003,.003,h*.03]],c,GLOW,7);if(c!==fire)m.lathe([0,.02,h*.06],[[0,h*.05],[h*.2,h*.09],[h*.55,.003]],fire,GLOW,6)});o.userData.a=a;tongues.push(o)}
 const head=part(neck,'Lion face',[0,.86,.55],m=>{
  m.oval([0,.05,0],[.6,.55,.5],'a8622f',METAL,20,13);m.lathe([0,.36,.02],[[-.12,.52,.46],[.06,.44,.4],[.2,.2,.2]],rust,STEEL,18);
  m.lathe([0,-.12,.42],[[-.2,.34,.32],[.0,.42,.42],[.17,.31,.36],[.3,.16,.26]],'d99a52',METAL,18,0,.6);
  // Brow, nose, cheeks and whisker plates.
  m.tube([[0,.5,.36],[0,.33,.55],[0,.14,.76],[0,.05,.84]],[.15,.12,.15,.17],gold,METAL,11,true);m.panel([[-.2,.09,.9],[.2,.09,.9],[.09,-.05,.95],[0,-.1,.96],[-.09,-.05,.95]].reverse(),night,ENAMEL,.05,soot);m.tube([[0,-.08,.93],[0,-.2,.9]],.018,night,ENAMEL,5);
  for(const s of sides){
   m.tube([[s*.04,.33,.55],[s*.22,.38,.5],[s*.43,.3,.33],[s*.52,.14,.18]],[.05,.085,.07,.03],gold,METAL,9,true);
   m.oval([s*.24,.2,.46],[.135,.1,.07],night,ENAMEL,14,8);m.oval([s*.24,.2,.505],[.095,.075,.05],fire,GLOW,12,7);m.oval([s*.235,.2,.548],[.025,.066,.016],night,ENAMEL,8,5);
   m.lathe([s*.19,-.15,.72],[[-.14,.15,.14],[0,.22,.19],[.13,.14,.13]],'e9b873',METAL,13,0,.7);for(let i=0;i<3;i++)m.oval([s*(.2+.06*(i%2)),-.1-.06*i,.9],[.014,.014,.01],night,ENAMEL,5,3);for(let i=0;i<3;i++)m.tube([[s*.25,-.1-.06*i,.78],[s*.52,-.08-.09*i,.78],[s*.78,-.02-.16*i,.6]],[.017,.014,.002],gilt,METAL,5);
   m.oval([s*.56,.38,-.02],[.17,.18,.09],'8a4a2a',METAL,13,9);m.oval([s*.57,.38,.05],[.1,.11,.05],ember,GLOW,10,6);scroll(m,[s*.4,-.03,.4],s,.11,gilt,ember);
   m.tube([[s*.17,-.27,.72],[s*.175,-.38,.76],[s*.15,-.53,.72]],[.055,.045,.004],ivory,HORN,9,true);
  }
  for(let i=-2;i<=2;i++)m.rod([i*.055,-.26,.77-.012*i*i],[i*.055,-.34,.77-.012*i*i],.022,.008,ivory,HORN,6);
  // A small smith's crown is riveted above the brow.
  for(let i=0;i<5;i++){const a=(i-2)*.36;vane(m,[.42*sin(a),.5,.36*cos(a)-.02],[.52*sin(a),.86+.12*(i===2),.34*cos(a)-.06],.075,[0,0,1],[brass,gold,gilt]);stud(m,[.45*sin(a),.55,.4*cos(a)],.04,.06,ember,true)}
 });
 const jaw=part(head,'Jaw',[0,-.26,.2],m=>{m.lathe([0,-.06,.26],[[-.12,.2,.28],[0,.29,.36],[.06,.25,.32]],copper,METAL,16,0,.5);m.oval([0,.0,.26],[.2,.035,.28],hot,GLOW,14,6);m.tube([[0,.02,.1],[0,.06,.35],[0,.02,.55]],[.07,.09,.03],'ff8f4a',GLOW,7,true);for(const s of sides)m.tube([[s*.18,.0,.48],[s*.19,.1,.51],[s*.17,.23,.5]],[.05,.04,.004],ivory,HORN,8,true);for(let i=0;i<7;i++){const x=(i-3)*.07;vane(m,[x,-.12,.42],[x*1.25,-.42-.08*(3-Math.abs(i-3)),.34],.05,[0,0,1],[soot,copper,gilt],zero,false,ENAMEL)}});
 const tail=[];let last=body;for(let i=0;i<6;i++){last=part(last,'Tail',i?[0,.36,-.04]:[1.05,-.95,-.95],m=>{m.rod(zero,[0,.36,-.04],.13-.014*i,.116-.014*i,i%2?plate:rust,STEEL,10);m.oval(zero,[.15-.014*i,.1,.15-.014*i],gilt,METAL,10,6)});tail.push(last)}
 const brand=part(last,'Tail fire',[0,.36,0],m=>{flame(m,zero,.85,.24,hot);vane(m,zero,[.2,.42,0],.1,[0,0,1],[soot,copper,gilt])});
 const arms=sides.map(s=>{
  const upper=part(rig,'Shoulder',zero,m=>{m.lathe(zero,[[-1,.25,.27],[-.62,.31,.35],[-.2,.46,.5],[.12,.4,.42],[.3,.15]],plate,STEEL,16,0,.6);band(m,[0,-.3,0],.45,copper,.045,.49);band(m,[0,-.75,0],.3,gilt,.035,.33);rosette(m,[0,-.05,.5],.17,copper,ember,9);rivets(m,[0,-.42,0],.42,10,.03,gilt,.46)});
  const lower=part(rig,'Foreleg',zero,m=>{m.lathe(zero,[[-1,.28,.3],[-.7,.22,.24],[-.3,.27,.29],[0,.25,.27]],soot,STEEL,14,0,.5);for(const y of [-.2,-.5,-.85])band(m,[0,y,0],.28,y===-.5?gilt:copper,.035,.3);for(let i=0;i<4;i++)m.tube([[.0,-.15-.16*i,.27],[.05*(i%2?1:-1),-.22-.16*i,.285],[0,-.3-.16*i,.27]],.018,ember,GLOW,4)});
  const elbow=part(rig,'Elbow',zero,m=>{m.oval(zero,[.3,.28,.31],copper,METAL,14,8);m.rod([0,.02,-.2],[0,.12,-.6],.12,.004,gilt,METAL,8)});
  const paw=part(rig,'Burning paw',zero,m=>{
   m.lathe([0,.12,.05],[[-.22,.44,.52],[-.04,.5,.6],[.14,.42,.47],[.27,.22,.25]],plate,STEEL,18,0,.6);band(m,[0,.2,-.02],.4,gilt,.04,.45);
   for(let i=0;i<4;i++){const x=(i-1.5)*.23;m.oval([x,.02,.55-.03*Math.abs(i-1.5)],[.15,.16,.22],i%2?copper:rust,METAL,11,7);m.tube([[x,.05,.7],[x*1.05,.1,.92],[x*1.08,-.1,1.12]],[.085,.07,.005],gilt,HORN,9,true);m.oval([x,.14,.5],[.05,.03,.07],ember,GLOW,7,4)}seal(m,[0,.31,.3],.0001,ember);m.oval([0,.33,.12],[.15,.06,.16],hot,GLOW,11,6)});
  const fires=[0,1,2,3].map(i=>part(paw,'Paw fire',[(i-1.5)*.24,.2,-.12-.1*(i%2)],m=>flame(m,zero,.52,.13,i%2?ember:hot)));
  return {upper,lower,elbow,paw,fires};
 });
 const pose=(time,p)=>{
  const c=carriage(rig,p,time),boss=p.actor==='boss',w=boss?p.wind:.3*p.wind,k=boss?p.push:.35*p.push;
  // Each font that opens takes a third of the mane. Rage lights it again.
  const heat=Math.max(p.rage,1-Math.max(p.lit,p.open))*c.alive;
  body.position.set(0,.4+.04*c.breath+.12*w-.1*k,-1.9+.35*k-.15*w-.12*p.hit);body.scale.set(1+.012*c.breath+.03*w,1,1+.018*c.breath+.05*w);body.rotation.set(-.1*w+.13*k-.05*p.hit+.2*c.bow,0,.3*c.bow);
  neck.rotation.set(-.32*w+.4*k-.16*p.hit-.2*c.settle+.75*c.bow,.1*sin(time*.55)+(p.actor==='left'?-.25:p.actor==='right'?.25:0)*p.push,.04*sin(time*.8));
  head.rotation.set(.05-.12*w+.1*k,.06*sin(time*.7),.06*sin(time*.5)+.12*p.hit);
  jaw.rotation.x=.06+.25*w+.72*k+.6*c.settle+.5*p.shock+.03*c.breath;
  neck.scale.setScalar(1.28);mane.rotation.z=.05*sin(time*.6)+.12*p.shock;mane.scale.setScalar(1+.07*w+.12*k+.1*p.shock);
  tongues.forEach((o,i)=>{const h=Math.max(.001,heat*(.82+.2*sin(time*7+i*1.7)+.12*sin(time*12.7+i*2.9)+.45*w+.35*k));o.rotation.z=-o.userData.a+.16*sin(time*4.3+i*1.3);o.scale.set(.7*heat+.3*h,h,.7*heat+.3*h)});
  tail.forEach((o,i)=>o.rotation.set(i===0?-.7:.24+.1*sin(time*1.7-i*.6),0,(i===0?-.65:.02)+.17*sin(time*1.4-i*.7)));flicker([brand,...smoke],time,c.alive*(.35+.65*heat+.3*k));
  arms.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id];
   const q=handOn(p,id,shift(rest[id],0,.1,.05),{height:2.7}),a=[s*1.12,1.75+.04*c.breath,-1.35];
   reach(o.upper,o.lower,o.elbow,a,shift(q,0,.3,-.08),shift(lerp(a,q,.5),s*.9,.2,-2),1.15,1.15);
   for(const x of [o.lower,o.elbow,o.paw])x.visible=gone<.97;o.lower.scale.x=o.lower.scale.z=Math.max(.01,1-gone);
   o.paw.position.set(...q);o.paw.scale.setScalar(Math.max(.01,1-.8*gone));o.paw.rotation.set(p.actor===id?-1.1*p.wind+.2*p.push:0,s*-.08,s*.4*gone+.2*p.hurt[id]);flicker(o.fires,time+i,(1-gone)*(.5+.5*heat)*c.alive*(1+(p.actor===id?.8*p.wind:0)))});
 };
 return {root:r.root,rig,pose,anchors:{boss:[neck,[0,.1,.9]],head:[head,[0,-.05,.85]],left:[arms[0].paw,[0,.2,.4]],right:[arms[1].paw,[0,.2,.4]]}};
}
