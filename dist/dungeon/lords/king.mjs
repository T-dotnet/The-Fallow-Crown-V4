// The King Unbound. Under the cloak and the throne there was a man after
// all, made of gold where he used to be made of bone.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 bonePiece,ribs,robe,chain,band,scroll,rivets,shingles,tassel,rosette,fire,ember} from '../bodies/craft.mjs';
import {greatHand,reach,carriage,handOn,motes} from './stage.mjs';

const royal='26347e',deep='151a48',sky='5f7bd6',sun='ffe28a',light='fff6d0',old='f0d28a',shade='b88a3a';
export function king(art,rest){
 const r=figure(art,'The King Unbound'),{base:rig,part}=r;
 const cape=part(rig,'Cape of night',[0,3.1,-2.35],m=>{
  // The night sky, with the constellations of all his dead subjects.
  const N=22,R=15,P=(i,j)=>{const u=i/R,x=(j/N-.5)*2,f=1.05+2.0*u**.8;return [x*f,.35-6.4*u-.25*x*x*(1-u)-(i===R?.4*Math.abs(sin(j*1.7)):0),-.15-.75*u+.42*u*x*x+.17*u*cos(j*1.57)]};
  for(let i=0;i<R;i++)for(let j=0;j<N;j++){const q=[P(i+1,j),P(i+1,j+1),P(i,j+1),P(i,j)],v=.5+.5*cos((j+.5)*1.57),c=j===0||j===N-1||i===R-2?gilt:blend(blend(deep,royal,v),'4a2f8a',i/R*.5);m.quad(...q,c,c===gilt?METAL:CLOTH);m.quad(...q.slice().reverse(),deep,CLOTH)}
  let last;for(let i=0;i<30;i++){const a=2+Math.floor(11*((i*.618)%1)),b=2+Math.floor(18*((i*.381+.2)%1)),p=shift(P(a,b),0,0,.06);stud(m,p,.045+.035*(i%3===0),.09+.06*(i%3===0),i%4?light:'a9c4ff',true);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<1.5)wire(m,[last,p],.01,'8fa8ff',GLOW);last=p}
 });
 const body=part(rig,'Golden ribs',[0,1.0,-1.75],m=>{
  robe(m,[0,-4.0,0],[[0,1.7,1.25],[1.4,1.25,.95],[2.8,.75,.6],[3.6,.5,.42]],royal,{tear:.3,seed:2});
  for(let j=0;j<6;j++)m.oval([0,-.4+.22*j,-.18],[.16,.1,.16],j%2?old:gold,METAL,11,7);
  // Ribs, collar and breastbone.
  for(let i=0;i<6;i++){const y=1.95-.27*i,w=.98-.075*Math.abs(i-1);for(const s of sides)m.tube([[0,y-.05,-.35],[s*w*.7,y+.1,-.32],[s*w,y,.08],[s*w*.72,y-.16,.48],[s*.12,y-.2,.62]],[.08,.095,.095,.08,.055],i%2?old:gold,METAL,9,true)}
  m.panel([[-.12,2.0,.6],[.12,2.0,.6],[.09,.55,.66],[0,.3,.66],[-.09,.55,.66]].reverse(),gold,METAL,.08,gilt);for(let i=0;i<4;i++)stud(m,[0,1.8-.32*i,.68],.05,.09,i%2?sky:sun,true);
  for(const s of sides){m.tube([[0,2.12,.4],[s*.6,2.28,.3],[s*1.25,2.2,-.05]],[.08,.1,.11],gold,METAL,10,true);m.lathe([s*1.32,2.18,-.08],[[-.35,.42],[-.1,.52],[.15,.42],[.36,.12]],gold,METAL,18,0,.4);band(m,[s*1.32,1.86,-.08],.45,sky,.045);shingles(m,[s*1.32,2.1,-.08],[[.12,.4,.4,.13],[-.1,.47,.47,.15]],11,[shade,gold,light],{len:.4,w:.12,tag:METAL});rosette(m,[s*1.32,2.2,.38],.18,sky,sun,10);for(let i=0;i<3;i++)vane(m,[s*(1.35+.12*i),2.45,-.1],[s*(1.6+.4*i),3.15-.25*i,-.35],.12,[0,0,1],[shade,gold,light],[s*.05,.1,0],gilt)}
  m.lathe([0,-.25,.0],[[-.22,.66,.54],[-.05,.72,.58],[.12,.62,.5]],gold,METAL,20);seal(m,[0,-.27,.6],.22,sun,12,true);for(const s of sides){m.panel([[s*.12,-.4,.62],[s*.42,-.4,.55],[s*.62,-2.1,.98],[s*.36,-2.35,1.08],[s*.12,-2.1,1.08]][s>0?'reverse':'slice'](),'3b4fb0',CLOTH,.04,gilt);scroll(m,[s*.34,-1.1,.85],s,.14,gilt,sun);scroll(m,[s*.36,-1.6,.98],-s,.12,gilt,sun);tassel(m,[s*.36,-2.35,1.08],.4,gilt)}
 });
 // Parade armour hangs over the ribs and leaves the heart bare.
 part(body,'Parade armour',zero,m=>{
  for(const s of sides){
   const plates=[[[.5,2.1,.52],[1.1,1.95,.3],[1.18,1.45,.38],[.72,1.5,.72]],[[.72,1.44,.74],[1.17,1.4,.42],[1.02,.95,.46],[.66,.98,.74]],[[.6,.92,.72],[1.0,.9,.48],[.78,.4,.44],[.42,.42,.68]]];
   plates.forEach((q,i)=>m.panel(q.map(([x,y,z])=>[s*x,y,z])[s>0?'reverse':'slice'](),i%2?'3b4fb0':royal,ENAMEL,.09,gilt));scroll(m,[s*.88,1.72,.6],s,.15,gilt,sun);scroll(m,[s*.88,1.2,.68],-s,.11,gilt,sun);
   // Three tiers of pauldron, each with a rim of sun points.
   for(let t=0;t<3;t++){const x=s*(1.42+.16*t),y=2.5-.36*t,q=.68-.02*t;m.lathe([x,y,-.08],[[-.2,q,q*.92],[.05,q*.94,q*.88],[.24,q*.55,q*.55],[.33,.1]],t%2?royal:gold,t%2?ENAMEL:METAL,20,0,.6);band(m,[x,y-.18,-.08],q+.02,gilt,.045,q*.94);for(let i=0;i<9;i++){const a=s*(.1+i*.34);vane(m,[x+q*sin(a),y-.18,-.08+q*.92*cos(a)],[x+(q+.3)*sin(a),y-.36,-.08+(q+.28)*.92*cos(a)],.09,[0,1,0],[shade,gold,light],zero,gilt)}}
   m.lathe([s*1.5,2.62,.5],[[-.2,.05,.05],[-.1,.17,.08],[.06,.2,.1],[.2,.1,.05]],light,METAL,16,0,.6);for(const k of sides)m.oval([s*1.5+k*.07,2.63,.59],[.035,.022,.02],night,ENAMEL,6,4);for(let i=0;i<11;i++){const a=i*TAU/11;vane(m,[s*1.5+.18*sin(a),2.62+.18*cos(a),.5],[s*1.5+(.34+.08*(i%2))*sin(a),2.62+(.34+.08*(i%2))*cos(a),.47],.055,[0,0,1],['e0963a',sun,'ffffff'])}
   // Skirts of plate at the hip.
   for(let t=0;t<3;t++)for(let i=0;i<3;i++){const a=s*(.5+.42*i),y=-.42-.5*t,q=.8+.2*t,Q=(b,h,o)=>[(q+o)*1.02*sin(b),y+h,(q+o)*.78*cos(b)],w=.2-.012*t,c=(t+i)%2?gold:'3b4fb0';
    m.panel([Q(a-w,.04,0),Q(a+w,.04,0),Q(a+w*1.05,-.4,.13),Q(a,-.66,.2),Q(a-w*1.05,-.4,.13)].reverse(),c,(t+i)%2?METAL:ENAMEL,.06,gilt);stud(m,shift(Q(a,-.26,.13),0,0,.04),.05,.09,(t+i)%2?sky:sun,true)}
  }
  m.lathe([0,2.28,-.04],[[-.1,.72,.58],[.04,.62,.5],[.22,.5,.42],[.42,.56,.5]],gold,METAL,24,0,.5);band(m,[0,2.7,-.04],.57,gilt,.045,.51);for(let i=0;i<13;i++){const a=i*TAU/13;stud(m,[.62*sin(a),2.38,-.04+.5*cos(a)],.05,.08,i%2?sky:sun,true)}
 });
 const heart=part(body,'Sun heart',[0,1.3,.1],m=>{m.oval(zero,[.42,.42,.36],'ff9a2e',GLOW,18,12);m.oval([0,0,.1],[.3,.3,.3],sun,GLOW,14,10);m.oval([0,0,.24],[.15,.15,.18],'ffffff',GLOW,10,7);for(let i=0;i<14;i++){const a=i*TAU/14;vane(m,[.34*sin(a),.34*cos(a),.05],[(i%2?.62:.82)*sin(a),(i%2?.62:.82)*cos(a),0],.07,[0,0,1],['ff7a1a',fire,light],zero,false,GLOW)}});
 // Six fans of light, three to a side.
 const wings=sides.flatMap(s=>[0,1,2].map(j=>{const o=part(body,'Fan of light',[s*.75,1.95-.3*j,-.6],m=>{const l=[3.3,2.8,2.1][j],n=[7,6,5][j];for(let i=0;i<n;i++){const u=i/(n-1),a=s*((.42+.68*j)+.62*u),q=l*(1-.12*Math.abs(u-.45)),e=[q*sin(a),q*cos(a),-.35-.12*j-.04*i],b=lerp(zero,e,.13);vane(m,b,e,.17,[0,0,1],[j===2?ember:'e0963a',j===1?light:sun,'ffffff'],[0,.06,.05],gilt,i%2?GLOW:METAL);stud(m,shift(e,0,0,.03),.05,.09,i%2?'9fb8ff':light,true);if(i<n-1){const t=a+s*.31/(n-1),h=q*.62;vane(m,[.12*q*sin(t),.12*q*cos(t),.04],[h*sin(t),h*cos(t),-.12-.12*j],.19,[0,0,1],[royal,i%2?gold:sky,light],[0,.05,.05],gilt,METAL)}}m.oval(zero,[.2,.2,.13],gold,METAL,12,7)});o.userData={s,j};return o}));
 const neck=part(body,'Neck',[0,2.25,0],m=>{for(let i=0;i<4;i++){m.lathe([0,.12*i,-.02],[[-.05,.2],[0,.24],[.05,.2]],i%2?old:gold,METAL,14);}m.lathe([0,-.02,0],[[-.1,.62,.5],[.05,.5,.42],[.12,.3,.28]],gold,METAL,20);for(let i=0;i<11;i++)stud(m,[.55*sin((i-5)*.3),-.08,.45*cos((i-5)*.3)],.045,.08,i%2?sky:sun,true)});
 const head=part(neck,'Serene mask',[0,.85,.1],m=>{
  m.lathe([0,0,-.02],[[-.6,.12,.15],[-.42,.3,.34],[-.1,.45,.46],[.2,.48,.48],[.45,.38,.4],[.62,.12,.16]],old,METAL,26,0,.9);
  m.tube([[0,.24,.45],[0,.05,.52],[0,-.1,.55]],[.03,.045,.07],light,METAL,8,true);
  for(const s of sides){m.tube([[s*.05,.2,.46],[s*.2,.29,.41],[s*.37,.2,.28]],[.012,.03,.006],shade,METAL,7,true);m.tube([[s*.07,.06,.46],[s*.2,.02,.43],[s*.34,.07,.31]],[.012,.045,.008],night,ENAMEL,8,true);m.tube([[s*.08,.055,.475],[s*.2,.025,.455],[s*.32,.068,.33]],[.005,.02,.004],sun,GLOW,6,true);
   m.tube([[s*.21,-.0,.43],[s*.22,-.16,.4],[s*.2,-.34,.32]],[.008,.026,.012],sky,GLOW,6,true);m.oval([s*.47,-.02,0],[.06,.16,.09],gold,METAL,9,7);m.lathe([s*.5,-.32,.0],[[-.14,.01],[-.06,.05],[.05,.05],[.12,.015]],gilt,METAL,9);m.oval([s*.5,-.5,0],[.05,.07,.05],sun,GLOW,8,5);for(let i=0;i<4;i++)m.tube([[s*(.4-.03*i),.1-.1*i,-.2],[s*(.62-.03*i),-.25-.1*i,-.2],[s*(.5-.05*i),-.85-.12*i,-.1]],[.09,.075,.005],i%2?light:old,HORN,7,true)}
  m.tube([[-.11,-.27,.43],[0,-.3,.47],[.11,-.27,.43]],[.01,.035,.01],'9c4a2a',ENAMEL,7,true);m.lathe([0,-.52,.36],[[-.55,.004],[-.25,.05,.045],[0,.09,.07],[.05,.05]],gold,METAL,10);for(let i=0;i<4;i++)band(m,[0,-.6-.08*i,.36],.078-.011*i,sky,.014);seal(m,[0,.38,.44],.09,sun,8,true);
 });
 const crown=part(head,'Star crown',[0,.52,-.02],m=>{
  m.lathe(zero,[[-.1,.46],[0,.52],[.1,.5]],gold,METAL,26);band(m,[0,.1,0],.51,gilt,.035);band(m,[0,-.1,0],.48,gilt,.035);
  for(let i=0;i<12;i++){const a=i*TAU/12,h=i%2?.55:1.05;vane(m,arc(zero,a,.49,.08),arc(zero,a,.72+.1*(i%2),h),.095,[sin(a),0,cos(a)],[shade,gold,light],zero,gilt);stud(m,arc(zero,a,.735+.1*(i%2),h+.05),.075,.13,i%2?sky:light,true);stud(m,arc(zero,a,.53,0),.05,.07,i%2?sun:'ff7a88',true)}
 });
 const star=part(neck,'Nimbus',[0,1.15,-.45],m=>{wire(m,line(50,u=>[1.05*sin(u*TAU),1.05*cos(u*TAU),0]),.04,gilt);wire(m,line(50,u=>[1.18*sin(u*TAU),1.18*cos(u*TAU),0]),.02,light,GLOW);for(let i=0;i<24;i++){const a=i*TAU/24,l=i%6===0?1.95:i%2?1.35:1.6;vane(m,[1.12*sin(a),1.12*cos(a),0],[l*sin(a),l*cos(a),-.04],i%6===0?.1:.05,[0,0,1],['e0963a',sun,'ffffff'],zero,false,i%2?METAL:GLOW)}});
 const arms=sides.map(s=>{
  const upper=part(rig,'Royal upper arm',zero,m=>{bonePiece(m,zero,[0,-1,0],.17,old);m.lathe([0,-.3,0],[[-.38,.33],[-.1,.38],[.2,.42],[.34,.28]],royal,CLOTH,18,0,.5);for(const y of [-.66,-.18])band(m,[0,y,0],y<-.5?.33:.42,gilt,.042);for(let i=0;i<8;i++){const a=i*TAU/8;m.tube([[.32*sin(a),-.64,.32*cos(a)],[.4*sin(a),-.8,.4*cos(a)],[.34*sin(a),-.95,.34*cos(a)]],[.09,.07,.005],i%2?royal:'3b4fb0',CLOTH,7,true)}});
  const fore=part(rig,'Royal forearm',zero,m=>{for(const x of [-.075,.075])bonePiece(m,[x*1.3,0,0],[x*1.3,-1,0],.1,old);m.lathe([0,-.58,0],[[-.36,.34],[-.15,.28],[.2,.33],[.34,.4]],gold,METAL,18,0,.4);for(const y of [-.26,-.92])band(m,[0,y,0],y<-.5?.35:.4,sky,.042);stud(m,[0,-.56,.33],.11,.18,sun,true);for(let i=0;i<3;i++)vane(m,[s*.28,-.35-.2*i,0],[s*.72,-.12-.2*i,-.12],.1,[0,0,1],[shade,gold,light],zero,gilt)});
  const elbow=part(rig,'Royal elbow',zero,m=>{m.oval(zero,[.3,.3,.3],gold,METAL,16,10);seal(m,[0,0,.29],.17,sun,9,true);vane(m,zero,[s*.85,.35,-.25],.2,[0,0,1],[shade,gold,light])});
  const hand=greatHand(r,rig,s,{size:1.12,skin:old,nail:light,gem:'ffb347'});
  const arm=part(hand.root,s<0?'Sceptre':'Greatsword',[0,.38,.1],m=>{
   if(s<0){m.rod([0,-.6,0],[0,1.9,0],.06,.05,gold,METAL,11);for(let i=0;i<6;i++)band(m,[0,-.4+.38*i,0],.08,i%2?sky:gilt,.022);m.oval([0,2.25,0],[.27,.27,.27],'ff9a2e',GLOW,16,11);for(let i=0;i<4;i++){const a=i*TAU/4;m.tube([arc([0,1.88,0],a,.05),arc([0,2.2,0],a,.38),arc([0,2.58,0],a,.12),arc([0,2.75,0],a,.02)],[.04,.055,.04,.02],gold,METAL,8,true)}for(let i=0;i<12;i++){const a=i*TAU/12;vane(m,[.34*sin(a),2.25+.34*cos(a),0],[(.6+.15*(i%2))*sin(a),2.25+(.6+.15*(i%2))*cos(a),0],.07,[0,0,1],[shade,sun,light])}stud(m,[0,2.95,0],.09,.2,light,true);tassel(m,[0,1.75,.05],.5,sky)}
   else{m.rod([0,-.65,0],[0,.35,0],.06,.06,royal,CLOTH,10);for(let i=0;i<5;i++)band(m,[0,-.55+.2*i,0],.07,gilt,.018);stud(m,[0,-.76,0],.1,.16,sun,true);m.tube([[-.6,.62,0],[-.3,.42,0],[0,.4,0],[.3,.42,0],[.6,.62,0]],[.03,.08,.11,.08,.03],gold,METAL,10,true);seal(m,[0,.42,.1],.15,sun,10,true);
    m.panel([[-.2,.45,0],[.2,.45,0],[.17,1.4,0],[.24,2.6,0],[0,3.25,0],[-.24,2.6,0],[-.17,1.4,0]],light,METAL,.07,'ffffff');m.panel([[-.07,.5,.045],[.07,.5,.045],[.06,2.5,.045],[0,2.75,.045],[-.06,2.5,.045]],'ffb43e',GLOW,.02,gilt);for(let i=0;i<4;i++)stud(m,[0,.85+.45*i,.075],.045,.1,'ffffff',true);for(const k of sides)for(let i=0;i<3;i++)vane(m,[k*.17,1.3+.5*i,0],[k*.42,1.62+.5*i,0],.06,[0,0,1],['ff9a2e',sun,'ffffff'],zero,false,GLOW)}
  });
  return {upper,fore,elbow,hand,arm};
 });
 // Seven small worlds still keep their orbits round him.
 const worlds=Array.from({length:7},(_,i)=>part(rig,'Small world',zero,m=>{const q=.17+.05*(i%3),c=['ffb43e',sky,'e8566a','8fe0d0',light,'b48cff','ff8a24'][i];m.oval(zero,[q,q,q],c,i%2?ENAMEL:GLOW,16,11);if(i%3===1)wire(m,line(30,u=>[q*1.75*sin(u*TAU),q*.4*sin(u*TAU),q*1.75*cos(u*TAU)]),.025,gilt);else band(m,zero,q*1.03,gilt,.018)}));
 const glory=motes(r,rig,16,[sun,'ffffff','9fb8ff'],{wide:3.3,tall:8,low:-2,z:-1.9,size:.08});
 const pose=(time,p)=>{
  const c=carriage(rig,p,time,10.5),boss=p.actor==='boss',w=boss?p.wind:.3*p.wind,k=boss?p.push:.35*p.push;
  body.position.set(0,1+.1*c.breath+.35*w-.15*k-.6*c.bow,-1.75+.35*k-.12*p.hit);body.rotation.set(-.08*w+.14*k-.08*p.hit+.3*c.bow,(p.actor==='left'?.16:p.actor==='right'?-.16:0)*(p.wind-p.push),.02*sin(time*.8));
  cape.position.set(0,3.1+.1*c.breath+.35*w-.8*c.bow,-2.35+.2*k);cape.rotation.set(.04*sin(time*.9)+.1*w,0,.03*sin(time*.7));cape.scale.set(1+.13*w+.05*sin(time*1.2),1,1);
  glory(time,c.alive,w+p.shock+p.rage*.5);worlds.forEach((o,i)=>{const a=i*TAU/7+time*(.22+.04*i)+1.2*w,q=(3.1+.22*(i%3))*(1+.12*w-.3*k*(boss?1:0));o.position.set(q*sin(a),3.9+.9*sin(a*1+i)+.2*sin(time+i)-2.5*c.bow,-1.9+1.3*cos(a));o.scale.setScalar(Math.max(.01,c.rise*(1-c.bow)))});
  neck.scale.setScalar(1.32);neck.position.y=2.42;neck.rotation.set(.04-.12*w+.16*k-.2*p.hit+.45*c.bow,.08*sin(time*.5),.03*sin(time*.9));head.rotation.set(.04+.04*c.breath,.05*sin(time*.7),.12*c.bow);crown.position.y=.52+.035*sin(time*1.4)+.2*p.shock;crown.rotation.y=time*.12;
  star.rotation.z=time*.08+.7*w;star.scale.setScalar((1+.12*k+.1*p.rage+.03*c.breath)*Math.max(.01,1-c.bow));heart.rotation.z=-time*.4;heart.scale.setScalar((1+.1*sin(time*3)+.25*p.rage+.4*w)*Math.max(.01,1-.9*c.bow));
  wings.forEach(o=>{const {s,j}=o.userData,fold=1-c.rise+.8*c.bow;o.rotation.set(0,s*(.12+.12*sin(time*1.3-j*.5)-.25*w+.3*k),s*(-.22*w+.32*k+.05*sin(time*1.1+j)+.7*fold-.08*p.rage));o.scale.setScalar(Math.max(.01,(1+.08*p.rage+.1*w)*(1-.75*fold)))});
  arms.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id],mine=p.actor===id,q=handOn(p,id,shift(rest[id],0,.28+.05*sin(time*1.3+i*2),0),{height:2.9,drop:.25});
   const a=[s*1.5,3.25+.1*c.breath+.35*w-.6*c.bow,-1.8+.3*k];reach(o.upper,o.fore,o.elbow,a,shift(q,0,.08,-.35),shift(lerp(a,q,.5),s*2,.9,-1.2),1.75,1.75);
   for(const x of [o.upper,o.fore,o.elbow,o.hand.root])x.visible=gone<.97;o.fore.scale.x=o.fore.scale.z=Math.max(.01,1-gone);o.hand.root.position.set(...q);o.hand.root.scale.setScalar(Math.max(.01,1-.8*gone));
   o.hand.root.rotation.set(mine?-.75*p.wind+.35*p.push:-.1*w,s*-.1,s*.5*gone);o.hand.curl(.92,0);o.arm.rotation.set((mine?-.4*p.wind+1.35*p.push:.05*sin(time+i))-.3*w,0,s*-.42);o.arm.scale.setScalar(1.12)});
 };
 return {root:r.root,rig,pose,anchors:{boss:[heart,[0,0,.3]],head:[head,[0,0,.5]],left:[arms[0].hand.root,[0,.2,.1]],right:[arms[1].hand.root,[0,.2,.1]]}};
}
