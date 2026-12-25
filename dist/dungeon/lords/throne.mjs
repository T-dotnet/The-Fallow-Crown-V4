// The Crawling Throne. Nobody has sat here for a thousand years, so it
// learned to walk, and then to eat.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 bone,bonePiece,skull,chain,band,scroll,rivets,tassel,rosette,shingles} from '../bodies/craft.mjs';
import {reach,carriage,handOn,motes} from './stage.mjs';

const wood='4a1f2e',crimson='a3203f',rose='e8566a',steel='b4bfd8',dark='241019',eye='ffc93d';
export function throne(art,rest){
 const r=figure(art,'The Crawling Throne'),{base:rig,part}=r;
 const seat=part(rig,'Seat',[0,1.5,-1.7],m=>{
  m.box([0,-.55,-.1],[2.7,.75,2.0],wood,ENAMEL);m.box([0,-.9,-.1],[2.9,.14,2.2],gold,METAL);m.box([0,-.2,-.1],[2.9,.12,2.2],gold,METAL);
  for(let i=0;i<7;i++){const x=(i-3)*.38;m.panel([[x-.15,-.8,.93],[x+.15,-.8,.93],[x+.15,-.32,.93],[x-.15,-.32,.93]],i%2?crimson:'6d2538',ENAMEL,.03,gilt);stud(m,[x,-.56,.96],.045,.08,i%2?eye:gilt,!!(i%2))}
  // Arm rests end in roaring lions of bone.
  for(const s of sides){m.tube([[s*1.35,-.1,-.9],[s*1.42,.75,-.8],[s*1.42,.9,.2],[s*1.4,.78,.95]],[.17,.17,.17,.21],gold,METAL,11,true);m.tube([[s*1.42,1.02,-.7],[s*1.42,1.09,.2],[s*1.41,.98,.8]],.09,crimson,CLOTH,9,true);m.tube([[s*1.38,.7,.75],[s*1.36,.2,.88],[s*1.4,-.2,.8]],[.13,.1,.15],gold,METAL,9,true);skull(m,[s*1.41,.86,1.12],.36,{eye,c:'f3dfae'});for(let i=0;i<9;i++){const a=i*TAU/9;vane(m,[s*1.41+.12*sin(a),.9+.12*cos(a),1.0],[s*1.41+.36*sin(a),.9+.36*cos(a),.9],.07,[0,0,1],[brass,gold,gilt])}scroll(m,[s*1.44,.35,.3],s,.22,gilt,rose);tassel(m,[s*1.42,.75,1.0],.6,crimson)}
  for(let i=0;i<13;i++){const a=(i-6)*.22;m.tube([[a,-.95,.95],[a*1.03,-1.2,1.0],[a,-1.35-.2*Math.abs(sin(i*2)),.96]],[.1,.075,.004],i%2?crimson:rose,CLOTH,6,true)}
 });
 // The cushion is the upper jaw, the footboard is the lower one.
 const gullet=part(seat,'Gullet',[0,.0,.1],m=>{m.oval([0,-.02,.1],[1.12,.3,.85],'2a0612',ENAMEL,20,9);m.oval([0,-.05,.45],[.75,.17,.5],'ff4a3c',GLOW,16,7)});
 const tongue=[];let last=gullet;for(let i=0;i<5;i++){last=part(last,'Tongue',i?[0,0,.4]:[0,.0,.3],m=>{m.tube([zero,[0,.02,.2],[0,0,.42]],[.3-.05*i,.29-.05*i,.25-.05*i],i%2?'d8324f':'c42847',CLOTH,11,true);if(i<4)for(let j=0;j<3;j++)m.oval([(j-1)*.12,.22-.045*i,.2],[.04,.03,.04],'ff8c96',CLOTH,6,4)});tongue.push(last)}
 const jaw=part(seat,'Cushion jaw',[0,.12,-.85],m=>{
  m.lathe([0,.2,.9],[[-.16,1.15,.92],[0,1.28,1.03],[.16,1.2,.96],[.27,.8,.62]],crimson,CLOTH,26,0,.7);wire(m,line(40,u=>[1.27*sin(u*TAU),.2,.9+1.03*cos(u*TAU)]),.06,gilt);
  for(let i=0;i<12;i++){const a=i*TAU/12;stud(m,[.72*sin(a),.44,.9+.55*cos(a)],.05,.05,gilt)}for(const s of sides)tassel(m,[s*1.0,.2,1.7],.4,gilt);
  for(let i=0;i<13;i++){const a=(i-6)*.23,l=i%2?.36:.52;m.tube([[1.12*sin(a),.1,.9+.92*cos(a)],[1.14*sin(a),-.12,.92+.95*cos(a)],[1.04*sin(a),-l,.9+.86*cos(a)]],[.1,.085,.004],ivory,HORN,8,true)}
 });
 const lower=part(seat,'Lower teeth',zero,m=>{for(let i=0;i<12;i++){const a=(i-5.5)*.24;m.tube([[1.1*sin(a),-.18,.1+.88*cos(a)],[1.16*sin(a),.03,.12+.94*cos(a)],[1.06*sin(a),.28+.12*(i%2),.1+.88*cos(a)]],[.1,.08,.004],i%3?ivory:bone,HORN,8,true)}});
 const back=part(seat,'Back of the throne',[0,-.1,-.95],m=>{
  const P=[[-1.2,0],[1.2,0],[1.38,2.2],[1.22,3.3],[.62,3.95],[0,4.25],[-.62,3.95],[-1.22,3.3],[-1.38,2.2]];
  m.panel(P.map(([x,y])=>[x,y,0]),wood,ENAMEL,.32,gilt);m.panel(P.map(([x,y])=>[x*.8,.15+y*.87,.05]),crimson,CLOTH,.1,gilt);m.tube([...P.slice(1),P[0]].map(([x,y])=>[x,y,.05]),.12,gold,METAL,10);
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=(i-2)*.4+(j%2)*.2;if(Math.abs(x)<.95)stud(m,[x,.5+.34*j,.1],.04,.045,gilt)}
  // Portraits of everyone it has swallowed.
  for(const s of sides){for(let i=0;i<3;i++){skull(m,[s*1.38,1.0+.82*i,.14],.24,{eye:rose,c:'f3dfae'});vane(m,[s*1.4,1.3+.82*i,0],[s*2.0,1.65+.88*i,-.12],.13,[0,0,1],[brass,gold,gilt],[0,.1,0])}scroll(m,[s*.62,1.9,.13],s,.24,gilt,rose);scroll(m,[s*.85,3.2,.13],-s,.22,gilt,rose);m.lathe([s*1.3,3.35,0],[[0,.14],[.3,.09],[.42,.2],[.6,.17],[.75,.03]],gold,METAL,12);m.oval([s*1.3,4.2,0],[.1,.13,.1],rose,GLOW,10,7)}
  for(let i=0;i<9;i++){const a=(i-4)*.21;m.panel([[.75*sin(a)-.06,3.7+.3*cos(a),-.04],[.75*sin(a)+.06,3.7+.3*cos(a),-.04],[2.1*sin(a)+.02,3.75+(1.5+.35*(i%2))*cos(a),-.1],[2.1*sin(a)-.02,3.75+(1.5+.35*(i%2))*cos(a),-.1]],i%2?gold:steel,METAL,.05,gilt)}
  seal(m,[0,3.72,.13],.24,rose,12,true);
 });
 // A canopy with torn curtains, and a crown nobody dares to lift off.
 part(back,'Canopy',[0,3.55,-.12],m=>{
  for(const s of sides){const N=13,R=9,P=(i,j)=>{const u=i/R,v=j/N;return [s*(.35+1.75*v+.25*u*v),1.05-.75*v**1.5-4.1*u*(.35+.65*v)+(i===R?.28*Math.abs(sin(j*2.1)):0),-.22+.13*cos(v*22)*(.35+u)-.1*u]};for(let i=0;i<R;i++)for(let j=0;j<N;j++){const q=[P(i+1,j),P(i+1,j+1),P(i,j+1),P(i,j)],c=j===N-1||i===R-2?gilt:blend('5d1026',crimson,.5+.5*cos((j+.5)/N*22)),f=s>0?q:q.slice().reverse();m.quad(...f,c,c===gilt?METAL:CLOTH);m.quad(...f.slice().reverse(),'3a0a18',CLOTH)}
   m.tube(line(14,u=>P(0,u*N)),.075,gold,METAL,8);for(let i=0;i<5;i++)tassel(m,P(0,2+i*2.4),.38,i%2?rose:gilt)}
  m.lathe([0,1.2,.15],[[-.16,.5,.4],[-.1,.56,.45],[.12,.58,.47],[.17,.54,.43]],gold,METAL,24);for(const y of [1.08,1.34])band(m,[0,y,.15],.58,gilt,.035,.47);for(let i=0;i<9;i++){const a=i*TAU/9;vane(m,arc([0,1.32,.15],a,.52),arc([0,1.32,.15],a,.66,i%2?.45:.8),.12,[sin(a),0,cos(a)],[brass,gold,gilt],zero,gilt);stud(m,arc([0,1.2,.15],a,.56),.06,.1,i%2?rose:eye,true)}
 });
 // Smaller eyes open all over the wood.
 const watch=[[-.62,1.15,.17,.2],[.64,1.35,.17,.17],[-.95,2.2,.17,.14],[.98,2.45,.17,.15],[.12,1.55,.17,.13],[-.5,3.4,.17,.14],[.55,3.42,.17,.13]].map(([x,y,z,q],i)=>{const o=part(back,'Small eye',[x,y,z],m=>{m.oval(zero,[q*1.25,q*.9,q*.5],'fff3d6',ENAMEL,14,9);m.oval([0,0,q*.38],[q*.5,q*.55,q*.24],i%2?eye:'ff8a24',GLOW,10,7);m.oval([0,0,q*.56],[q*.13,q*.42,q*.1],night,ENAMEL,6,5);wire(m,line(20,u=>[q*1.35*sin(u*TAU),q*1.0*cos(u*TAU),.01]),q*.17,i%2?gilt:wood)});o.userData.i=i;return o});
 const orb=part(back,'Eye of the throne',[0,2.72,.2],m=>{
  m.oval(zero,[.74,.52,.26],'fff3d6',ENAMEL,24,15);for(let i=0;i<18;i++){const a=i*TAU/18;wire(m,[[.68*sin(a),.47*cos(a),.08],[.52*sin(a+.1),.37*cos(a+.1),.18],[.38*sin(a),.28*cos(a),.225]],.011,'c2273c',ENAMEL)}
  wire(m,line(32,u=>[.76*sin(u*TAU),.54*cos(u*TAU),.03]),.07,gilt);for(let i=0;i<15;i++){const a=(i-7)*.2;m.tube([[.74*sin(a),.54*cos(a),.06],[.9*sin(a),.72*cos(a),.16],[1.0*sin(a),.9*cos(a),.12]],[.045,.035,.004],i%2?gold:dark,i%2?METAL:HORN,6,true)}
 });
 const pupil=part(orb,'Pupil',[0,0,.2],m=>{m.oval(zero,[.27,.29,.1],'e07a1a',GLOW,18,10);m.oval([0,0,.04],[.2,.23,.08],eye,GLOW,14,9);m.oval([0,0,.1],[.065,.22,.03],night,ENAMEL,9,7);m.oval([-.09,.11,.12],[.04,.04,.02],'ffffff',GLOW,6,4)});
 const lids=sides.map(s=>part(orb,'Eyelid',zero,m=>{m.lathe([0,0,.0],[[0,.8,.32],[s*.2,.76,.35],[s*.42,.5,.3],[s*.57,.1,.12]],wood,CLOTH,22,0,.5);wire(m,line(20,u=>{const a=-PI/2+PI*u;return [.8*sin(a),0,.33*cos(a)]}),.04,gilt)}));
 // Eight sword blades carry it over the steps.
 const legs=sides.flatMap(s=>[0,1,2,3].map(i=>{
  const upper=part(rig,'Thigh of the throne',zero,m=>{m.tube([[0,.05,0],[0,-.4,0],[0,-1,0]],[.27,.24,.2],gold,METAL,13,true);for(const y of [-.2,-.6])band(m,[0,y,0],.26,rose,.035);rivets(m,[0,-.4,0],.245,9,.034);shingles(m,zero,[[-.3,.24,.24,.05],[-.68,.22,.22,.05]],8,[wood,crimson,gilt],{len:.24,w:.11})});
  const blade=part(rig,'Sword leg',zero,m=>{m.panel([[-.23,.02,0],[.23,.02,0],[.17,-.3,0],[.25,-.68,0],[0,-1.05,0],[-.25,-.68,0],[-.17,-.3,0]].reverse(),steel,STEEL,.1,'eef3ff');m.panel([[-.06,-.05,.06],[.06,-.05,.06],[.04,-.78,.06],[-.04,-.78,.06]].reverse(),'ff6a5c',GLOW,.02,steel);m.tube([[-.5,.16,0],[-.2,.0,0],[.2,.0,0],[.5,.16,0]],[.03,.11,.11,.03],gilt,METAL,9,true);stud(m,[0,.02,.12],.08,.13,rose,true)});
  const knee=part(rig,'Knee',zero,m=>{m.oval(zero,[.31,.31,.31],gold,METAL,16,10);band(m,zero,.32,rose,.035);m.rod(zero,[s*.15,.8,0],.15,.004,gilt,METAL,9);for(const k of sides)m.rod(zero,[s*.05+k*.3,.5,0],.09,.004,ivory,HORN,8);stud(m,[0,0,.3],.09,.14,rose,true)});
  return {s,i,upper,blade,knee,hip:[s*1.15,.75,-2.45+.5*i],foot:[s*(3.35+.35*sin(i*2)),-1.35,-3.8+1.05*i]};
 }));
 const arms=sides.map(s=>{
  const upper=part(rig,'Upper scythe arm',zero,m=>{m.tube([zero,[0,-.5,0],[0,-1,0]],[.36,.29,.26],crimson,ENAMEL,14,true);for(const y of [-.15,-.4,-.65,-.88])band(m,[0,y,0],.36-.08*Math.abs(y),gilt,.04);rosette(m,[0,-.06,.36],.17,gold,eye,8);for(let i=0;i<3;i++)m.rod([s*.2,-.12-.26*i,-.1],[s*.62,.05-.26*i,-.3],.09,.004,ivory,HORN,8)});
  const fore=part(rig,'Scythe forearm',zero,m=>{m.tube([zero,[0,-.5,0],[0,-1,0]],[.27,.23,.31],gold,METAL,14,true);for(let i=0;i<4;i++)m.rod([0,-.2-.18*i,-.12],[0,-.12-.18*i,-.42],.055,.004,ivory,HORN,7)});
  const elbow=part(rig,'Elbow of the throne',zero,m=>{m.oval(zero,[.38,.37,.38],gold,METAL,17,10);band(m,zero,.39,rose,.045);skull(m,[s*.08,.03,.34],.36,{eye,c:'f3dfae'});m.rod(zero,[s*.35,.5,-.1],.12,.004,gilt,METAL,8)});
  const claw=part(rig,'Reaping scythe',zero,m=>{
   m.oval([0,.18,0],[.27,.25,.27],gold,METAL,14,9);seal(m,[0,.2,.27],.17,eye,9,true);
   // A long crescent blade, bright on the inside edge.
   const n=16,arcs=[1.55,1.18].map((q,k)=>line(n,u=>{const a=-.35+2.05*u;return [s*(-q*sin(a)*(1-.0*u)+.18),.3+q*cos(a)*1.02-1.15+(k?.32*u:0),.12+.55*sin(PI*u*.7)]}));
   for(let i=0;i<n-1;i++){const [a,b]=arcs,q=[a[i],a[i+1],b[i+1],b[i]];for(const f of [q,q.slice().reverse()])m.quad(...f,i%2?steel:'cfd8ec',STEEL)}
   wire(m,arcs[0],line(n,u=>.05*(1-u)+.012),'eef3ff',METAL);wire(m,arcs[1],line(n,u=>.05*(1-u)+.01),'ff6a5c',GLOW);for(let i=2;i<n-3;i+=3)stud(m,lerp(arcs[0][i],arcs[1][i],.45),.055,.09,rose,true);
   for(let i=0;i<3;i++)m.tube([[(i-1)*.17,.05,.12],[(i-1)*.25,-.08,.42],[(i-1)*.27,-.3,.6]],[.1,.075,.004],ivory,HORN,8,true);
  });
  return {upper,fore,elbow,claw};
 });
 const dust=motes(r,rig,14,[rose,eye,'fff0c0'],{wide:3.4,tall:7,z:-1.8,size:.075});
 const pose=(time,p)=>{
  const c=carriage(rig,p,time),boss=p.actor==='boss',w=boss?p.wind:.3*p.wind,k=boss?p.push:.25*p.push;
  // It leaps off the dais to feed, then scuttles back.
  const lx=p.to[0]*.42*k*(boss?1:0),ly=(1.0*w+.9*k*(1-k))*(boss?1:0),lz=(boss?1.5:.3)*k;
  const at=[lx+.05*sin(time*1.1),1.5+.07*c.breath+ly-.9*c.bow,-1.7+lz-.15*p.hit];
  seat.position.set(...at);seat.rotation.set(-.2*w+.24*k-.08*p.hit+.18*c.bow,.05*sin(time*.6)-.1*lx,.025*sin(time*1.1)+.3*c.bow);
  jaw.rotation.x=-(.24+.05*c.breath+.95*w+.5*k*(1-k)*4*.4+.35*p.open+.4*p.shock+.8*c.settle)*(1-c.bow);jaw.rotation.x*=1-.55*k;
  tongue.forEach((o,i)=>{o.rotation.set((i?.16:-.1)+.13*sin(time*2-i*.7)-.25*w,.12*sin(time*1.5-i*.6),0);o.scale.setScalar(i?1:.35+.35*p.open+.55*w+.35*k)});
  gullet.scale.set(1,1+.3*w,1);
  back.rotation.set(-.04*c.breath-.12*w+.1*k,0,.02*sin(time*.9));const blink=Math.max(p.hit,c.bow,Math.max(0,sin(time*.7)*30-29)),open=(.72+.28*Math.max(p.open,w))*(1-blink);
  lids.forEach((o,i)=>{const s=sides[i];o.position.y=s*.62*open;o.scale.y=Math.max(.05,1-.8*open)});
  pupil.position.set(.17*sin(time*.6)*(1-k)+Math.max(-.2,Math.min(.2,p.to[0]*.05))*(w+k),-.05-.1*(w+k)+.05*sin(time*.8),.2);pupil.scale.setScalar(1-.25*w+.25*p.shock);
  watch.forEach(o=>{const i=o.userData.i,shut=Math.max(c.bow,sin(time*.8+i*2.3)>.93?1:0);o.scale.set(1,Math.max(.08,1-shut),1);o.rotation.set(.18*sin(time*.9+i),.35*sin(time*.6+i*1.4),0)});dust(time,c.alive,w+p.shock);
  legs.forEach((o,j)=>{const step=time*3+j*2.1,walk=Math.max(0,sin(step))*.12+(boss?k*(1-k)*2.4:0),hip=[o.hip[0]+lx,o.hip[1]+at[1]-1.5,o.hip[2]+lz-.0],foot=[o.foot[0]+lx*.9+.1*cos(step),o.foot[1]+walk+.8*ly-1.2*c.sink,o.foot[2]+lz*.9];
   foot[0]+=o.s*.7*c.bow;reach(o.upper,o.blade,o.knee,hip,foot,shift(lerp(hip,foot,.5),o.s*1.2,3,0),1.95,2.35)});
  arms.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id],q=handOn(p,id,shift(rest[id],0,.05+.05*sin(time*1.4+i*2),0),{height:3.1});
   const a=[s*1.35+lx,at[1]+1.25,at[2]-.75];reach(o.upper,o.fore,o.elbow,a,shift(q,0,.3,-.1),shift(lerp(a,q,.5),s*1.8,2.8,-.6),1.95,2.1);
   for(const x of [o.fore,o.elbow,o.claw])x.visible=gone<.97;o.fore.scale.x=o.fore.scale.z=Math.max(.01,1-gone);o.claw.position.set(...q);o.claw.scale.setScalar(1.22*Math.max(.01,1-.8*gone));
   const mine=p.actor===id;o.claw.rotation.set(-.15+(mine?-.7*p.wind+.5*p.push:0),s*(mine?.9*p.wind-1.5*p.push:0)+.05*sin(time+i),s*(.1+.6*gone))});
 };
 return {root:r.root,rig,pose,anchors:{boss:[orb,[0,-.05,.35]],head:[orb,[0,0,.35]],left:[arms[0].claw,[0,.2,.3]],right:[arms[1].claw,[0,.2,.3]]}};
}
