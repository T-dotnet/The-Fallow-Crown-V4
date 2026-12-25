// The Storm Shroud. A coronation cloak with nobody inside it, holding up
// the crown out of habit. The storm has moved in.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 violet,chain,band,scroll,rivets,shingles,tassel,rosette,flicker} from '../bodies/craft.mjs';
import {greatHand,carriage,handOn,motes} from './stage.mjs';

const cloak='2c2358',plum='4a3590',lilac='8d74d8',spark='d9c8ff',steel='9aa6cc',ermine='efe8f6';
const wide=y=>y<0?2.15-.1*y:2.15-.36*y,deep=y=>y<0?1.35-.06*y:1.35-.2*y;
export function shroud(art,rest){
 const r=figure(art,'The Storm Shroud'),{base:rig,part}=r;
 const body=part(rig,'Cloak',[0,0,-1.9],m=>{
  // The back is one heavy bell of folds. The front is left open.
  const N=54,R=18,P=(i,j)=>{const u=i/R,y=-3.4+6.9*u,a=.52+(TAU-1.04)*j/N,f=1+(.1*(1-u)+.02)*cos(a*13+.8*sin(a*3));return [wide(y)*f*sin(a),y+(i?0:.7*Math.abs(sin(a*7))),deep(y)*f*cos(a)]};
  for(let i=0;i<R;i++)for(let j=0;j<N;j++){const v=.5+.5*cos((.52+(TAU-1.04)*(j+.5)/N)*13),q=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)],c=i===2?gilt:i===3?blend(cloak,gilt,.2):blend(tint(cloak,.7),plum,v);m.quad(...q,c,i===2?METAL:CLOTH);m.quad(...q.slice().reverse().map(([x,y,z])=>[x*.97,y,z*.97]),i%4===1?'3b2b86':'171032',CLOTH)}
  // Ermine runs down both open edges.
  for(const s of sides){const E=line(15,u=>{const y=-3.0+6.4*u;return [s*wide(y)*sin(.52)*1.02,y,deep(y)*cos(.52)*1.04]});m.tube(E,line(15,u=>.17+.03*sin(u*19)),ermine,CLOTH,9,true);E.forEach((p,i)=>{if(i%2)m.oval(shift(p,s*.05,0,.16),[.035,.09,.03],night,CLOTH,6,4)});for(let i=0;i<4;i++)scroll(m,shift(E[3+i*3],s*.42,0,-.1),s,.17,gilt,violet)}
  for(let i=0;i<26;i++){const a=.8+(TAU-1.6)*((i*.618)%1),y=-2.5+5*((i*.381)%1);stud(m,[wide(y)*1.05*sin(a),y,deep(y)*1.05*cos(a)],.05,.09,i%3?gilt:spark,i%3===0)}
 });
 const storm=part(body,'Storm heart',[0,.7,.35],m=>{
  m.oval(zero,[.62,.85,.45],'3d2b9a',GLOW,16,11);m.oval([0,0,.12],[.42,.6,.36],violet,GLOW,13,9);m.oval([0,0,.27],[.2,.32,.22],'ffffff',GLOW,10,7);
  for(let i=0;i<9;i++){const a=i*TAU/9;wire(m,line(7,u=>[(.4+1.1*u)*sin(a)+.13*sin(i*3+u*21),(.5+1.4*u)*cos(a)+.13*cos(i*5+u*17),.3-.3*u]),line(7,u=>.05*(1-u)+.004),i%2?spark:violet,GLOW,5)}
 });
 const tails=[];for(let i=0;i<13;i++){const a=.75+(TAU-1.5)*i/12,R=2.3;tails.push(part(body,'Torn hem',[R*sin(a),-2.7,1.45*cos(a)],m=>{const l=1.4+.7*sin(i*2.3)**2;m.tube([[0,.25,0],[.1*sin(a),-.4*l,.08*cos(a)],[.32*sin(a),-l,.3*cos(a)]],[.3,.22,.012],i%2?plum:cloak,CLOTH,9,true);m.tube([[.02,.2,.1*cos(a)],[.16*sin(a),-.5*l,.2*cos(a)],[.32*sin(a),-l*.92,.33*cos(a)]],[.03,.03,.005],i%3?lilac:gilt,i%3?CLOTH:METAL,5)}))}
 // It stands on its own weather.
 const clouds=Array.from({length:9},(_,i)=>{const a=(i-4)*.5,s=i%2?1:-1;return part(body,'Storm cloud',[2.0*sin(a),-3.3+.22*(i%2),.1+1.25*cos(a)],m=>{
  // Each bank is a pair of long curls, the way old maps draw weather.
  for(let k=0;k<3;k++){const q=.5-.1*k,P=line(20,u=>{const t=s*(u*TAU*1.25),v=q*(1-.72*u);return [s*(.15-.42*k)+v*sin(t),.3*k-.12+v*cos(t)*.8,.12*k-.3*u]});m.tube(P,line(20,u=>.17*(1-u)**.6+.035),[cloak,plum,lilac][k],CLOTH,9,true);wire(m,P.slice(0,15).map(p=>shift(p,0,.07,.13)),line(15,u=>.024*(1-u)+.004),k?spark:gilt,k?GLOW:METAL,5)}
  m.tube([[-.75,-.2,-.1],[0,-.05,.05],[.75,-.2,-.1]],[.05,.3,.05],'241a52',CLOTH,12,true);if(i%2)wire(m,[[0,-.2,.3],[.14,-.5,.36],[-.06,-.62,.34],[.12,-1.05,.36],[.02,-1.4,.3]],[.05,.06,.04,.04,.004],i%4===1?spark:violet,GLOW,5)})});
 // Old kings press their faces against the lining.
 const faces=[[-.74,2.05,.36],[.76,1.7,.32],[-.86,-.35,.42],[.88,-.65,.38],[0,-1.75,.5]].map(([x,y,z],i)=>part(body,'Old king',[x,y,.42],m=>{const q=(a,b,c)=>[a*z,b*z,c*z],c=i%2?'6f5cc0':'8674d2';
  m.lathe(zero,[[-1.35*z,.14*z,.14*z],[-.95*z,.42*z,.36*z],[-.3*z,.68*z,.5*z],[.35*z,.74*z,.54*z],[.95*z,.5*z,.4*z],[1.15*z,.08*z,.08*z]],c,CLOTH,20,0,.8);
  m.tube([q(0,.35,.5),q(0,.05,.66),q(0,-.12,.62)],[.07*z,.11*z,.06*z],lilac,CLOTH,8,true);
  for(const s of sides){m.oval(q(s*.29,.16,.44),[.2*z,.17*z,.12*z],night,ENAMEL,12,8);m.oval(q(s*.29,.13,.53),[.07*z,.07*z,.05*z],'ffffff',GLOW,7,5);m.tube([q(s*.06,.3,.56),q(s*.3,.5,.5),q(s*.6,.24,.3)],[.06*z,.11*z,.03*z],lilac,CLOTH,8,true);m.tube([q(s*.5,.0,.4),q(s*.42,-.4,.46),q(s*.2,-.72,.42)],[.05*z,.08*z,.03*z],lilac,CLOTH,7,true)}
  m.oval(q(0,-.55,.46),[.2*z,.34*z,.1*z],night,ENAMEL,14,9);m.oval(q(0,-.5,.5),[.1*z,.2*z,.07*z],violet,GLOW,9,7);
  m.lathe([0,.7*z,0],[[0,.66*z,.52*z],[.2*z,.7*z,.55*z]],gold,METAL,20);for(let j=0;j<9;j++){const a=j*TAU/9;vane(m,arc([0,.85*z,0],a,.62*z),arc([0,.85*z,0],a,.75*z,(j%2?.4:.75)*z),.14*z,[sin(a),0,cos(a)],[brass,gold,gilt],zero,gilt)}}));
 // Six thin hands hold the cloak open.
 for(const s of sides)for(let i=0;i<3;i++)part(body,'Holding hand',[s*(1.16+.1*i),2.0-1.55*i,1.32],m=>{m.oval([s*.05,0,0],[.15,.11,.08],steel,STEEL,10,7);for(let j=0;j<4;j++)m.tube([[s*.02,.09-.06*j,.05],[-s*.16,.1-.065*j,.13],[-s*.27,.08-.065*j,-.02]],[.035,.032,.004],j%2?steel:'cfd6ee',STEEL,6,true);band(m,[s*.2,0,0],.1,gilt,.025)});
 const sparks=motes(r,rig,16,[spark,violet,'ffffff'],{wide:3.2,tall:8,low:-2,z:-1.9,size:.08});
 const mantle=part(body,'Royal mantle',[0,3.1,0],m=>{
  m.lathe(zero,[[-.55,1.75,1.15],[-.2,1.62,1.08],[.3,1.12,.82],[.62,.66,.58]],plum,CLOTH,26,0,.6);
  shingles(m,zero,[[.42,.98,.74,.14],[.12,1.32,.94,.15],[-.2,1.6,1.1,.16]],26,['1d1540',plum,lilac],{len:.44,w:.12,tag:CLOTH});
  for(let i=0;i<24;i++){const a=i*TAU/24;m.oval([.74*sin(a),.62+.04*sin(i*2),.62*cos(a)],[.2,.17,.2],i%3?ermine:'d9cfe6',CLOTH,9,6);if(i%2)m.oval([.86*sin(a),.55,.76*cos(a)],[.03,.08,.03],night,CLOTH,5,3)}
  for(const s of sides){m.lathe([s*1.62,.05,.05],[[-.25,.58],[0,.64],[.22,.48],[.44,.14]],steel,STEEL,18,0,.5);for(let i=0;i<5;i++)m.tube([[s*(1.75+.05*i),-.05,.45-.22*i],[s*2.35,.12,.5-.25*i],[s*2.7,.55,.52-.27*i]],[.1,.08,.004],i%2?steel:'cfd6ee',STEEL,8,true);band(m,[s*1.62,-.17,.05],.51,gilt,.04);rivets(m,[s*1.62,-.05,.05],.52,12,.032);for(let i=0;i<3;i++)crystal(m,[s*(1.62+.18*(i-1)),.25,.05],[s*(1.9+.3*(i-1)),.95+.3*(i===1),-.1],.09,['4a3aa8',violet,'ffffff'],i,true);rosette(m,[s*1.62,.02,.57],.17,'6a5ac0',spark,9)}
  chain(m,[-1.0,.2,.78],[1.0,.2,.78],15,.07,gilt,.62);seal(m,[0,-.5,.95],.27,violet,12,true);for(const s of sides)tassel(m,[s*.24,-.72,.95],.55,lilac);
 });
 const head=part(body,'Empty hood',[0,4.1,.28],m=>{
  const rim=line(26,u=>{const a=u*TAU;return [.62*sin(a),.2+.78*cos(a)-.05,.42-.12*cos(a)]});
  m.lathe([0,.05,-.12],[[-.6,.6,.5],[0,.88,.72],[.5,.78,.66],[.95,.42,.42],[1.2,.08,.12]],cloak,CLOTH,24,0,.6);
  m.fan(rim.map(p=>shift(p,p[0]*-.04,0,.15)),'07051a',ENAMEL);m.tube([...rim,rim[1]].map(p=>shift(p,0,0,.15)),.1,plum,CLOTH,8);wire(m,rim.map(p=>shift(p,p[0]*.12,(p[1]-.15)*.1,.17)),.035,gilt);
  for(const s of sides){m.tube([[s*.1,.17,.63],[s*.26,.27,.63],[s*.44,.42,.56]],[.03,.085,.008],spark,GLOW,8,true);m.oval([s*.25,.25,.67],[.06,.045,.04],'ffffff',GLOW,8,5);for(let i=0;i<2;i++)m.tube([[s*.42,.4,.6],[s*(.7+.1*i),.62+.1*i,.45],[s*(.9+.25*i),.7+.35*i,.1]],[.035,.02,.003],violet,GLOW,5,true)}
  wire(m,[[-.28,-.12,.62],[-.16,-.17,.65],[-.08,-.1,.65],[0,-.18,.66],[.09,-.1,.65],[.17,-.17,.65],[.28,-.12,.62]],.025,violet,GLOW);
 });
 const crown=part(head,'Floating crown',[0,1.55,.0],m=>{
  m.lathe(zero,[[-.14,.7],[-.1,.74],[.1,.76],[.15,.72]],gold,METAL,28);band(m,[0,-.12,0],.76,gilt,.045);band(m,[0,.13,0],.78,gilt,.045);
  for(let i=0;i<9;i++){const a=i*TAU/9,b=arc(zero,a,.75,.12),h=i%2?.62:1.02;vane(m,b,arc(zero,a,.9,h),.15,[sin(a),0,cos(a)],[brass,gold,gilt],zero,gilt,METAL);stud(m,arc(zero,a,.79),.07,.1,i%2?'ff7a88':violet,true);m.oval(arc(zero,a,.92,h+.06),[.055,.075,.055],spark,GLOW,8,5);scroll(m,arc(zero,a+.35,.78,.24),1,.09,gilt,violet)}
 });
 const ring=part(body,'Ring of broken swords',[0,2.7,-.55],m=>{for(let i=0;i<14;i++){const a=i*TAU/14,u=[sin(a),cos(a)],v=[cos(a),-sin(a)],P=(x,y,z=0)=>[u[0]*y+v[0]*x,u[1]*y+v[1]*x,z],l=i%3===1?3.5:3.95;m.panel([P(-.1,2.45),P(-.09,l-.2),P(i%3===1?-.02:0,l),P(.09,l-(i%3===1?.38:.2)),P(.1,2.45)].reverse(),i%2?steel:'c9d2ea',STEEL,.045,'eef3ff');m.rod(P(0,2.08),P(0,2.45),.045,.045,'3a2246',CLOTH,8);m.tube([P(-.25,2.52),P(0,2.44),P(.25,2.52)],[.03,.055,.03],gilt,METAL,7);stud(m,P(0,2.02),.06,.09,violet,true)}wire(m,line(60,u=>[2.7*sin(u*TAU),2.7*cos(u*TAU),0]),.028,violet,GLOW)});
 const hands=sides.map(s=>{
  const hand=greatHand(r,rig,s,{size:1.08,skin:steel,nail:'e9edff',gem:violet});
  part(hand.root,'Gauntlet cuff',[0,.1,-.55],m=>{for(let i=0;i<5;i++){const z=-.16*i,q=.3+.07*i;wire(m,line(24,u=>[q*sin(u*TAU),q*.86*cos(u*TAU),z]),.07,i%2?gilt:steel,i%2?METAL:STEEL)}for(let i=0;i<10;i++){const a=i*TAU/10;m.tube([[.3*sin(a),.26*cos(a),0],[.46*sin(a),.4*cos(a),-.36],[.72*sin(a),.62*cos(a),-.86]],[.12,.13,.01],i%2?plum:steel,i%2?CLOTH:STEEL,7,true)}});
  const coil=part(hand.root,'Storm coil',[0,.42,.02],m=>{for(let j=0;j<4;j++)wire(m,line(24,u=>[(.36-.055*j)*sin(u*TAU),.14*j,(.36-.055*j)*cos(u*TAU)]),.045,j%2?gilt:'c0673a');m.rod([0,-.1,0],[0,.62,0],.07,.05,brass,METAL,9);m.oval([0,.74,0],[.17,.17,.17],violet,GLOW,13,9);m.oval([0,.74,0],[.1,.1,.18],'ffffff',GLOW,9,6)});
  const arcs=[0,1,2].map(i=>part(coil,'Arc',[0,.74,0],m=>wire(m,line(7,u=>[u*.62,.16*sin(u*13+i*2),.12*cos(u*11+i)]),line(7,u=>.028*(1-u)+.004),spark,GLOW,4)));
  const links=Array.from({length:11},(_,i)=>part(rig,'Link of office',zero,m=>{m.tube(line(13,u=>[i%2?.0:.17*sin(u*TAU),.23*cos(u*TAU),i%2?.17*sin(u*TAU):0]),.05,i%3===1?violet:gilt,i%3===1?GLOW:METAL,6)}));
  return {hand,coil,arcs,links};
 });
 const pose=(time,p)=>{
  const c=carriage(rig,p,time),boss=p.actor==='boss',w=boss?p.wind:.35*p.wind,k=boss?p.push:.35*p.push,charge=Math.max(.25,1-.75*p.lit)*c.alive;
  body.position.set(0,.12*c.breath+.35*w-.2*k-1.2*c.bow,-1.9+.4*k-.15*p.hit);body.rotation.set(-.08*w+.13*k-.08*p.hit+.2*c.bow,.05*sin(time*.5),.02*sin(time*.8));
  body.scale.set(1+.05*w-.35*c.sink,1-.3*c.sink,1+.05*w);
  mantle.rotation.set(0,.05*sin(time*.6),(p.actor==='left'?.1:p.actor==='right'?-.1:0)*p.push);head.rotation.set(.12-.25*w+.32*k-.2*p.hit,.13*sin(time*.55),.06*sin(time*.9));
  crown.position.y=1.55+.08*sin(time*1.3)+.35*w+.5*p.shock-1.6*smoothDrop(p.fall);crown.rotation.set(.1*sin(time)+1.1*smoothDrop(p.fall),time*.35,.06*cos(time*.8));
  ring.rotation.z=time*.12+2.2*w+1.1*p.shock;ring.scale.setScalar((.86+.05*c.breath+.22*k)*Math.max(.01,1-c.bow));ring.visible=c.bow<.98;
  storm.scale.setScalar((.55+.45*Math.max(p.open,charge)+.12*sin(time*5)*charge+.3*w)*Math.max(.01,1-c.bow));storm.rotation.z=time*.9;storm.position.z=.35+.4*p.open;
  clouds.forEach((o,i)=>{o.scale.setScalar((1+.08*sin(time*1.4+i*1.9)+.15*w)*Math.max(.01,1-c.bow));o.position.y=-3.35+.3*(i%3===0)+.1*sin(time*1.1+i*2.3)});
  faces.forEach((o,i)=>{o.position.z=.3+.26*sin(time*.9+i*1.8)+.25*k+.2*p.shock;o.rotation.set(.1*sin(time*.7+i),.25*sin(time*.6+i*2),.12*sin(time+i*3));o.scale.setScalar(1+.15*w)});sparks(time,c.alive,w+p.shock);
  tails.forEach((o,i)=>o.rotation.set(.16*sin(time*1.7+i*.9)+.3*w,0,.14*cos(time*1.4+i*1.1)));
  hands.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id],live=gone<.97,q=handOn(p,id,shift(rest[id],0,.3+.1*sin(time*1.5+i*2),0),{height:2.4,drop:.35});
   const a=[s*1.55,3.15+.12*c.breath,-1.7];o.hand.root.visible=live;o.hand.root.position.set(...q);o.hand.root.scale.setScalar(Math.max(.01,1-.8*gone));o.hand.root.rotation.set(p.actor===id?-.9*p.wind+.25*p.push:-.2,s*-.15,s*(.12+.5*gone));o.hand.curl(p.actor===id?.8*p.wind+.1*p.push:.22+.08*sin(time+i),p.push);
   o.coil.rotation.y=time*2*(1-gone);o.arcs.forEach((x,j)=>{x.rotation.set(time*7+j*2,j*TAU/3,sin(time*13+j*3));x.scale.setScalar((charge*(.55+.45*Math.abs(sin(time*9+j*2)))+.6*(p.actor===id?p.wind:0))*Math.max(.01,1-gone))});
   const b=shift(q,0,.1,-.95);o.links.forEach((x,j)=>{const u=(j+.5)/11,m=shift(lerp(a,b,u),0,-(.75-.6*(p.actor===id?p.push:0))*sin(PI*u)+.04*sin(time*2+j),0),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];x.visible=live;x.position.set(...m);x.position.y-=gone*2*u;x.rotation.set(Math.atan2(d[2],Math.hypot(d[1],d[0]))*.6,0,Math.atan2(-d[0],d[1])+.2*sin(time*1.6+j));x.scale.setScalar(Math.max(.01,1-gone))})});
 };
 return {root:r.root,rig,pose,anchors:{boss:[storm,[0,.1,.4]],head:[head,[0,.25,.6]],left:[hands[0].hand.root,[0,.15,.1]],right:[hands[1].hand.root,[0,.15,.1]]}};
}
const smoothDrop=f=>{const u=Math.max(0,Math.min(1,(f-.05)/.5));return u*u*(3-2*u)};
