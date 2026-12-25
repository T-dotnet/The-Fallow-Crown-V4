// Othrak, the Tomb Warden. A mausoleum that stood up, with a dead bishop
// built into its roof and two hands that never belonged to him.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 bone,marrow,iron,teal,bonePiece,skull,jawBone,robe,rags,taper,flame,chain,rope,band,scroll,rivets,shingles,tassel,rosette,flicker} from '../bodies/craft.mjs';
import {STONE,group} from '../../shrine/forge.mjs';
import {greatHand,reach,carriage,handOn,motes} from './stage.mjs';

const slab='7d7898',light='a9a4bf',dark='47425f',lac='4a2a63';
const arch=(w,h,n=10)=>[[-w,0],...line(n,u=>{const a=PI*(1-u);return [w*cos(a),h-w*1.15+w*1.15*Math.sqrt(Math.max(0,1-cos(a)**2))]}),[w,0]];
function column(m,p,h,r){
 m.lathe(p,[[0,r*1.6],[.08,r*1.6],[.13,r*1.15],[.18,r],[h-.2,r*.88],[h-.14,r*1.2],[h-.05,r*1.65],[h,r*1.6]],(j,i)=>j===3?(i%2?light:slab):j%2?light:slab,STONE,14);
 for(const y of [.15,h-.17])band(m,shift(p,0,y,0),r*1.2,gilt,.022);
}
export function othrak(art,rest){
 const r=figure(art,'Othrak · The Tomb Warden'),{base:rig,part}=r;
 const body=part(rig,'Mausoleum',[0,0,-1.55],m=>{
  // Steps, walls and a deep doorway.
  for(let i=0;i<3;i++)m.box([0,-1.5+.22*i,0],[4.1-.34*i,.23,2.1-.2*i],i%2?slab:light,STONE);
  m.box([0,.55,-.28],[3.0,3.4,1.15],slab,STONE);
  for(let j=0;j<8;j++)for(let i=0;i<5;i++)for(const s of sides)m.box([s*(.93+.13*i+(j%2)*.06),-.85+.4*j,.31],[.24,.36,.05],[light,slab,'8d88a8','6d6889'][(i*3+j)%4],STONE);
  for(const s of sides){column(m,[s*1.62,-1,.42],3.1,.16);column(m,[s*.83,-1,.5],2.75,.12);m.box([s*1.4,1.93,.2],[.95,.18,.75],light,STONE)}
  const frame=arch(.78,2.65);wire(m,frame.map(([x,y])=>[x,y-1,.44]),.06,gilt,METAL,7);wire(m,frame.map(([x,y])=>[x*1.12,y*1.03-1,.4]),.035,brass);
  m.fan(arch(.74,2.6).map(([x,y])=>[x,y-1,.36]).reverse(),'0a0818',ENAMEL);
  // Pediment with a row of small saints looking down.
  m.panel([[-1.95,2.02,.5],[1.95,2.02,.5],[0,3.12,.5]],lac,ENAMEL,.55,gilt);m.tube([[-1.98,2.03,.54],[0,3.15,.54],[1.98,2.03,.54]].map((p,i)=>p),.05,gold,METAL,8);m.box([0,2.02,.5],[4.0,.13,.16],gold,METAL);
  seal(m,[0,2.42,.56],.27,teal,10,true);for(const s of sides){scroll(m,[s*.55,2.32,.56],s,.17,gilt,teal);scroll(m,[s*.95,2.2,.56],-s,.11,gilt,teal)}
  for(let i=-3;i<=3;i++)if(i)skull(m,[i*.46,1.86,.62],.13,{eye:i%2?teal:'ffe08a'});
  // Roof slates and a parapet of candles.
  for(let j=0;j<5;j++)for(let i=0;i<9;i++)for(const s of sides){const u=(j+.5)/5,x=s*(1.9*(1-u)),y=2.12+1.02*u;vane(m,[x-s*.0,y+.14,.42-.14*i],[x+s*.22,y-.09,.42-.14*i],.09,[s*.5,.85,0],[dark,blend(slab,lac,.35),light],zero,false,ENAMEL)}
  for(const s of sides)for(let i=0;i<6;i++)taper(m,[s*(2.05-.1*(i%2)),1.98,.4-.2*i],.24+.2*((i*.618)%1),.055);
  // Two bell towers lean on the walls, each with a lit lancet window.
  for(const s of sides){const x=s*2.62,z=-.35;
   m.lathe([x,0,z],[[-1.5,.66],[-1.3,.66],[-1.22,.54],[.95,.5],[1.0,.62],[1.12,.62],[1.18,.48],[1.95,.46],[2.0,.6],[2.12,.6]],(j,i)=>(i+j)%3?slab:light,STONE,12);
   m.lathe([x,2.1,z],[[0,.62],[.5,.42],[1.05,.2],[1.6,.02]],(j,i)=>(i+j)%2?dark:'5d4a78',ENAMEL,12);
   for(const y of [-1.24,1.06,2.06])band(m,[x,y,z],y<0?.58:.62,gilt,.035);m.rod([x,3.6,z],[x,4.15,z],.05,.004,gilt,METAL,8);stud(m,[x,3.72,z+.03],.1,.16,teal,true);
   for(const [y,h,q] of [[-.75,1.35,.53],[1.28,.62,.48]]){const P=arch(.17,h,8);m.fan(P.map(([a,b])=>[x+a,y+b,z+q+.015]).reverse(),y>0?'0a0818':teal,y>0?ENAMEL:GLOW);wire(m,P.map(([a,b])=>[x+a*1.25,y+b*1.05,z+q+.03]),.035,gilt,METAL,6)}
   m.lathe([x,1.36,z+.36],[[0,.15],[.05,.13],[.2,.08],[.28,.02]],gold,METAL,14);m.box([x,-.1,z+.56],[.36,.045,.03],gilt,METAL);
   for(let i=0;i<4;i++)taper(m,[x+s*.12*(i-1.5),-1.24,z+.62+.05*(i%2)],.26+.12*(i%3),.05);
   // Flying buttresses.
   for(let i=0;i<2;i++)m.tube([[s*2.2,.5+.8*i,.05],[s*1.95,1.0+.8*i,.1],[s*1.5,1.2+.8*i,.1]],.09,light,STONE,8)}
  // Stone mourners weep beside the door.
  for(const s of sides){const x=s*1.26,z=.86;m.lathe([x,-1.05,z],[[0,.33,.27],[.1,.29,.24],[.75,.2,.17],[1.05,.22,.17],[1.2,.12,.1]],(j,i)=>i%3?light:slab,STONE,16,0,.5);m.lathe([x,.1,z+.03],[[-.06,.13],[.1,.19],[.28,.15],[.4,.03]],light,STONE,14,0,.5);m.oval([x,.23,z+.15],[.1,.13,.06],'1b1530',ENAMEL,10,7);m.tube([[x-.18,-.12,z+.1],[x-.05,.02,z+.24],[x,.12,z+.26]],[.07,.055,.05],light,STONE,8,true);m.tube([[x+.18,-.12,z+.1],[x+.05,.02,z+.24],[x,.12,z+.26]],[.07,.055,.05],light,STONE,8,true);wire(m,[[x,.2,z+.2],[x+.01,-.3,z+.25],[x,-.85,z+.27]],[.012,.02,.006],teal,GLOW)}
 });
 const lights=sides.flatMap(s=>[0,2,4].map(i=>part(body,'Votive flame',[s*2.05,2.28+.2*((i*.618)%1)-.02,.4-.2*i],m=>flame(m,zero,.26,.075,teal))));
 const heart=part(body,'Soul lamp',[0,.35,.32],m=>{
  m.oval(zero,[.36,.44,.2],'0f5f55',ENAMEL,18,12);m.oval([0,.02,.08],[.27,.33,.18],teal,GLOW,14,9);skull(m,[0,.06,.22],.4,{eye:'ffffff',c:'c9fff0'});
  for(let i=0;i<9;i++){const a=i*TAU/9;m.tube([[.3*sin(a),.36*cos(a),.05],[.46*sin(a+.2),.55*cos(a+.2),.1],[.6*sin(a+.1),.72*cos(a+.1),.02]],[.045,.03,.004],i%2?teal:'b8fff0',GLOW,5,true)}
 });
 const doors=sides.map(s=>part(body,'Bronze door',[s*.75,-1,.47],m=>{
  const P=arch(.76,2.6).filter(([x])=>x*s>=-.02).map(([x,y])=>[x-s*.75,y,0]),q=s>0?[...P,[-.75,0,0]]:[[.75,0,0],...P];
  m.panel(s>0?[[-.75,0,0],[0,0,0],[0,1.72,0],[-.16,2.15,0],[-.4,2.42,0],[-.75,2.56,0]]:[[0,0,0],[.75,0,0],[.75,2.56,0],[.4,2.42,0],[.16,2.15,0],[0,1.72,0]],'2f5f63',ENAMEL,.09,gilt);
  for(let j=0;j<3;j++){const y=.4+.62*j;m.panel([[-s*.12,y-.24,.02],[-s*.63,y-.24,.02],[-s*.63,y+.24,.02],[-s*.12,y+.24,.02]][s>0?'reverse':'slice'](),'3f7f80',ENAMEL,.02,gilt);scroll(m,[-s*.26,y,.045],s,.11,gilt,teal);scroll(m,[-s*.5,y,.045],-s,.11,gilt,teal)}
  m.ring([-s*.63,1.05,.06],.07,.11,gilt,METAL,16,'xy');for(let i=0;i<7;i++)m.oval([-s*.045,.15+.24*i,.03],[.035,.035,.03],gilt,METAL,8,5);
 }));
 const bishop=part(body,'Shoulders of the bishop',[0,3.0,.12],m=>{
  robe(m,[0,-.35,0],[[0,1.25,.72],[.12,1.2,.68],[.55,.95,.52],[.95,.42,.32]],lac,{tear:.16,seed:3});
  shingles(m,[0,0,0],[[.52,.5,.38,.26],[.3,.74,.48,.24],[.06,.96,.56,.2]],22,['2f1a45','7a4a9c','c9a4e6'],{len:.42,w:.13,tag:CLOTH});
  for(const s of sides){m.lathe([s*1.12,.18,0],[[-.2,.4,.36],[0,.44,.4],[.2,.3,.27],[.34,.08]],light,STONE,14,0,.4);band(m,[s*1.12,.02,0],.43,gilt,.035,.39);rivets(m,[s*1.12,.1,0],.43,10,.03,gilt,.39);
   // Gravestones lean out of each shoulder.
   for(let i=0;i<3;i++){const x=s*(.86+.24*i),y=.4+.1*(i%2);m.panel(arch(.13,.46,6).map(([a,b])=>[x+a+s*b*.18*(i-.5),y+b,-.06-.1*i]),i%2?light:slab,STONE,.1,gilt);m.box([x+s*.04*(i-.5),y+.25,-.045-.1*i],[.03,.16,.015],gilt,METAL);m.box([x+s*.04*(i-.5),y+.28,-.045-.1*i],[.1,.03,.015],gilt,METAL)}
   chain(m,[s*1.0,.05,.4],[0,-.12,.72],12,.05,gilt,.12)}
  rosette(m,[0,-.1,.76],.17,'8a4fc0',teal,10);for(let i=0;i<5;i++){const x=(i-2)*.15,l=.42-.05*Math.abs(i-2);m.rod([x,-.2,.76],[x,-.2-l,.78],.022,.022,brass,METAL,7);m.ring([x,-.16,.77],.03,.06,gilt,METAL,12,'xy');m.box([x+.045,-.2-l+.05,.78],[.09,.05,.03],gilt,METAL)}
 });
 const halo=part(bishop,'Ring of graves',[0,1.35,-.5],m=>{
  wire(m,line(48,u=>[1.3*sin(u*TAU),1.3*cos(u*TAU),0]),.045,gilt);wire(m,line(48,u=>[1.12*sin(u*TAU),1.12*cos(u*TAU),0]),.022,teal,GLOW);
  for(let i=0;i<12;i++){const a=i*TAU/12,u=[sin(a),cos(a)],v=[cos(a),-sin(a)],P=(x,y)=>[u[0]*y+v[0]*x,u[1]*y+v[1]*x,.03];m.panel([P(-.11,1.32),P(-.12,1.62),P(-.07,1.74),P(0,1.78),P(.07,1.74),P(.12,1.62),P(.11,1.32)].reverse(),i%2?light:slab,STONE,.07,gilt);m.rod(P(0,1.4),P(0,1.65),.018,.018,gilt,METAL,5);m.rod(P(-.05,1.56),P(.05,1.56),.018,.018,gilt,METAL,5);const c=(i+.5)*TAU/12;vane(m,[1.3*sin(c),1.3*cos(c),0],[1.95*sin(c),1.95*cos(c),-.05],.06,[0,0,1],[brass,gold,gilt])}
 });
 const head=part(bishop,'Head of Othrak',[0,1.05,.3],m=>{
  skull(m,[0,.18,.12],1.02,{jaw:false,eye:teal,long:1.1});
  // Cowl and tall mitre.
  m.lathe([0,.02,-.2],[[-.42,.62,.5],[-.05,.72,.55],[.42,.62,.5],[.72,.3,.3]],lac,CLOTH,20,0,.6);wire(m,line(20,u=>{const a=-2.35+u*4.7;return [.62*sin(a),.16+.66*cos(a),.22-.1*Math.abs(sin(a))]}),.045,gilt);
  for(const z of [.1,-.22])m.panel([[-.44,.62,z],[.44,.62,z],[.52,1.05,z],[.26,1.6,z],[0,1.95,z],[-.26,1.6,z],[-.52,1.05,z]],z>0?'efe3c6':'b9a4cf',CLOTH,.09,gilt);
  m.box([0,.7,.12],[.92,.17,.07],gold,METAL);m.box([0,1.25,.125],[.12,1.0,.03],gold,METAL);m.box([0,1.22,.125],[.52,.11,.03],gold,METAL);stud(m,[0,1.22,.16],.1,.15,teal,true);for(let i=-3;i<=3;i++)stud(m,[i*.125,.7,.17],.035,.055,i%2?'8a4fc0':teal,true);for(const s of sides){scroll(m,[s*.27,.95,.13],s,.12,gilt,teal);m.oval([0,2.02,.04],[.06,.08,.06],teal,GLOW,9,6);tassel(m,[s*.5,.55,.0],.42,'8a4fc0')}
 });
 const jaw=part(head,'Jaw',[0,-.3,.3],m=>{jawBone(m,zero,1.02);for(let i=0;i<9;i++){const x=(i-4)*.075;m.tube([[x,-.08,.26-.02*Math.abs(i-4)],[x*1.1,-.35,.25],[x*.8,-.62-.09*Math.sin(i*2),.16]],[.05,.04,.004],i%2?'d9d6ea':'a6a2bf',CLOTH,6,true)}});
 const arms=sides.map(s=>{
  const upper=part(rig,'Upper arm',zero,m=>{m.tube([[0,.1,0],[.02,-.4,.03],[0,-1,0]],[.44,.4,.35],lac,CLOTH,14,true);for(let i=0;i<5;i++)band(m,[0,-.12-.19*i,0],.45-.02*i,i%2?gilt:'8a4fc0',.034);shingles(m,zero,[[-.1,.42,.42,.2],[-.36,.4,.4,.24]],14,['2f1a45','7a4a9c','c9a4e6'],{len:.2,w:.1,tag:CLOTH});for(let i=0;i<12;i++){const a=i*TAU/12;m.tube([[.33*sin(a),-.98,.33*cos(a)],[.4*sin(a),-1.08,.4*cos(a)],[.36*sin(a),-1.16-.05*(i%2),.36*cos(a)]],[.07,.06,.006],i%2?'efe3c6':'cbb8dc',CLOTH,6,true)}});
  const lower=part(rig,'Forearm',zero,m=>{bonePiece(m,[-.12,0,0],[-.11,-1,0],.13);bonePiece(m,[.12,0,0],[.11,-1,0],.13);for(const y of [-.1,-.62,-.78]){m.rod([0,y,0],[0,y-.09,0],.3,.3,iron,STEEL,18);band(m,[0,y-.045,0],.31,gilt,.032);for(let i=0;i<8;i++){const a=i*TAU/8;m.oval([.31*sin(a),y-.045,.31*cos(a)],[.04,.04,.04],i%2?teal:gilt,i%2?GLOW:METAL,7,5)}}chain(m,[.3,-.7,0],[.42,-1.05,.1],5,.045,iron,.05)});
  const elbow=part(rig,'Elbow',zero,m=>{m.oval(zero,[.36,.34,.36],light,STONE,18,11);band(m,zero,.37,gilt,.04);skull(m,[s*.12,.04,.3],.34,{eye:teal});for(let i=0;i<3;i++)m.rod([0,.1*(i-1),0],[s*(.7-.12*Math.abs(i-1)),.2+.2*(i-1),-.15],.12,.004,gilt,METAL,8)});
  return {upper,lower,elbow,hand:greatHand(r,rig,s,{size:1.42})};
 });
 // The dead wait their turn inside, and reach out when the door gives way.
 const dead=[0,1,2,3,4].map(i=>part(body,'Hand of the dead',[(i-2)*.27,-.55+.42*((i*.618)%1),.5],m=>{const s=i%2?1:-1;bonePiece(m,[0,-.1,-.5],[0,0,.1],.05,'c9fff0');m.oval([0,.02,.2],[.1,.05,.12],'c9fff0',HORN,8,6);for(let j=0;j<4;j++)m.tube([[(j-1.5)*.05,.02,.28],[(j-1.5)*.075,.09,.42],[(j-1.5)*.08,-.02,.54]],[.026,.022,.004],j%2?teal:'c9fff0',HORN,5,true);m.oval([0,.02,.02],[.07,.07,.03],teal,GLOW,8,5);m.tube([[s*.05,0,.16],[s*.16,.03,.26],[s*.16,-.03,.36]],[.026,.022,.004],'c9fff0',HORN,5,true)}));
 // Funeral candles circle the bishop.
 const candles=Array.from({length:9},(_,i)=>part(rig,'Funeral candle',zero,m=>{taper(m,[0,-.28,0],.42+.1*(i%3),.075);m.lathe([0,-.3,0],[[-.03,.05],[0,.14],[.04,.15]],gilt,METAL,12);flame(m,[0,.18+.1*(i%3),0],.34,.085,teal)}));
 const souls=motes(r,rig,14,[teal,'c9fff0','8a4fc0'],{wide:3.1,tall:7,z:-1.6,size:.085});
 const pose=(time,p)=>{
  const c=carriage(rig,p,time),boss=p.actor==='boss';
  const w=boss?p.wind:.35*p.wind,k=boss?p.push:.3*p.push;
  body.position.set(0,.05*c.breath-.12*k+.14*w,-1.55-.1*p.hit+.2*k);body.rotation.set(-.05*w+.09*k-.06*p.hit+.25*c.bow,0,.02*c.breath+.12*c.bow);
  bishop.rotation.set(-.12*w+.2*k-.12*p.hit+.35*c.bow,(p.actor==='left'?-.18:p.actor==='right'?.18:0)*(p.push-p.wind),.03*c.breath);
  head.rotation.set(.12-.22*w+.24*k-.18*p.hit-.12*c.settle+.5*c.bow,.09*sin(time*.6),.05*sin(time*.9)+.25*c.bow);
  jaw.rotation.x=.06+.32*w+.4*k+.35*c.settle+.3*p.shock+.03*c.breath;jaw.position.y=-.3-.1*(w+k);
  halo.rotation.z=time*.05+.8*w+.6*p.shock;halo.scale.setScalar(1+.06*k-.5*c.sink);
  doors.forEach((o,i)=>o.rotation.y=sides[i]*(.05+1.75*p.open+.3*p.shock+.12*k));heart.scale.setScalar(.72+.28*p.open+.05*c.breath+.12*p.rage);heart.position.z=.32+.28*p.open;
  arms.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id];
   const q=handOn(p,id,shift(rest[id],0,.12+.03*sin(time*1.6+i),0),{height:2.9});
   const a=[s*1.62,3.32+.05*c.breath,-1.45];reach(o.upper,o.lower,o.elbow,a,shift(q,0,.1,-.42),shift(lerp(a,q,.5),s*2.4,1.7,-.6),2.05,2.05);
   for(const x of [o.upper,o.lower,o.elbow,o.hand.root])x.visible=gone<.97;
   o.lower.scale.x=o.lower.scale.z=Math.max(.01,1-gone);o.hand.root.position.set(...q);o.hand.root.scale.setScalar(Math.max(.01,1-.8*gone));
   o.hand.root.rotation.set((p.actor===id?-.95*p.wind+.15*p.push:-.35*(boss?p.wind:0))+1.2*gone,s*-.12,s*.5*gone);o.hand.curl((p.actor===id?.15*p.wind+.75*p.push:.28+.08*sin(time*1.3+i*2))+.5*p.hurt[id],p.wind)});
  bishop.scale.setScalar(1.34);flicker(lights,time,c.alive);souls(time,c.alive,w+p.shock);
  dead.forEach((o,i)=>{const out=Math.max(p.open,.35*p.shock);o.visible=out>.02;o.scale.setScalar(Math.max(.01,out)*1.15);o.position.z=.3+.45*out+.12*sin(time*3+i*2);o.rotation.set(.25*sin(time*2.3+i),.2*sin(time*1.7+i*2),.2*(i-2)*.4)});
  candles.forEach((o,i)=>{const q=i*TAU/9+time*.22+1.4*w,far=2.75+.5*w-.4*k;o.position.set(far*sin(q),4.5+.18*sin(time*1.3+i*1.7)+.5*w-3*c.bow,-1.9+.95*cos(q));o.scale.setScalar(Math.max(.01,1.15*c.rise*(1-c.bow)));o.rotation.z=-.12*sin(q)});
 };
 return {root:r.root,rig,pose,anchors:{boss:[heart,[0,.1,.5]],head:[head,[0,.2,.8]],left:[arms[0].hand.root,[0,.1,.2]],right:[arms[1].hand.root,[0,.1,.2]]}};
}
