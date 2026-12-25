// Cindermane, the Furnace Lion. Smiths cast him to guard the great fire,
// then forgot to put the fire out.
import {figure} from '../bodies/chisel.mjs';
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,
 iron,rust,ember,fire,flame,chain,band,scroll,rivets,shingles,rosette,flicker} from '../bodies/craft.mjs';
import {carriage,reach,handOn,motes} from './stage.mjs';

const soot='2b2833',plate='4a4452',copper='c0673a',hot='ff5a1c',bronze='c98540',pale='eeb877';
// A crack in the iron with the melt showing through.
const crack=(m,path,r=.045)=>{wire(m,path,line(path.length,u=>r*sin(PI*(.12+.76*u))+.006),hot,GLOW,5);wire(m,path.map(p=>shift(p,0,0,.02)),line(path.length,u=>r*.45*sin(PI*(.12+.76*u))+.002),fire,GLOW,4)};
export function cindermane(art,rest){
 const r=figure(art,'Cindermane · The Furnace Lion'),{base:rig,part}=r;
 const body=part(rig,'Furnace body',[0,.4,-1.9],m=>{
  // A deep chest, a high back and heavy haunches behind.
  m.lathe([0,.1,-.1],[[-1.7,1.2,.9],[-1.1,1.55,1.1],[-.2,1.75,1.25],[.7,1.85,1.25],[1.45,1.6,1.1],[2.05,1.05,.85],[2.4,.4,.4]],(j,i)=>(i*3+j)%7===0?rust:i%2?plate:soot,STEEL,28,0,.4);
  m.lathe([0,.35,-1.35],[[-2.0,1.5,1.5],[-1.0,1.85,1.75],[.2,1.75,1.6],[1.1,1.25,1.2],[1.7,.4,.5]],(j,i)=>(i+j)%3?soot:plate,STEEL,24,0,.5);
  for(const [y,q,z] of [[-1.25,1.55,1.14],[1.5,1.62,1.13]]){band(m,[0,y,-.1],q,copper,.075,z,48);rivets(m,[0,y+.15,-.1],q*.985,30,.045,gilt,z*.985)}
  // The firebox shows through a ribbed grate in his chest.
  m.oval([0,.15,.78],[.98,1.15,.38],hot,GLOW,26,16);m.oval([0,-.12,.98],[.7,.72,.26],fire,GLOW,20,12);m.oval([0,-.32,1.14],[.4,.4,.14],'fff3c4',GLOW,14,9);
  for(const s of sides){for(let i=0;i<6;i++)m.tube([[s*.05,1.2-.42*i,1.27],[s*.6,1.26-.42*i,1.24],[s*1.08,1.02-.39*i,.9],[s*1.38,.8-.36*i,.4]],[.06,.09,.1,.07],i%2?copper:iron,STEEL,11,true);
   // Scale mail runs over the ribs, split by glowing cracks.
   for(let j=0;j<5;j++)for(let i=0;i<4;i++){const a=s*(1.05+.3*i),y=1.35-.5*j,q=1.86-.1*Math.abs(j-1);vane(m,[q*sin(a),y,-.1+.72*q*cos(a)],[q*1.05*sin(a),y-.5,-.1+.75*q*cos(a)],.2,[sin(a),.1,cos(a)],[soot,(i+j)%3?plate:rust,copper],zero,(i+j)%2?gilt:false,ENAMEL)}
   crack(m,[[s*1.3,1.5,.72],[s*1.5,1.1,.62],[s*1.42,.7,.78],[s*1.62,.3,.6]],.06);crack(m,[[s*1.2,-.8,.85],[s*1.42,-1.0,.66],[s*1.36,-1.35,.62]],.05);
   // Haunches and hind feet.
   m.lathe([s*1.75,-.75,-.35],[[-.95,.5,.75],[-.3,.78,1.05],[.4,.68,.85],[.95,.25,.35]],plate,STEEL,20,0,.6);band(m,[s*1.75,-.5,-.35],.8,copper,.055,1.07);rosette(m,[s*1.95,-.25,.62],.27,copper,ember,12);crack(m,[[s*1.7,.15,.45],[s*1.95,-.1,.55],[s*2.2,-.7,.55]],.05);
   m.lathe([s*1.8,-1.55,.5],[[-.25,.5,.75],[0,.5,.72],[.24,.34,.48]],soot,STEEL,16,0,.5);for(let i=-1;i<=1;i++)m.tube([[s*1.8+i*.25,-1.55,1.15],[s*1.8+i*.28,-1.48,1.42],[s*1.8+i*.28,-1.75,1.62]],[.12,.1,.006],gilt,HORN,9,true)}
  m.tube([[0,1.55,1.2],[0,.5,1.4],[0,-1.2,1.22]],.075,gilt,METAL,9);seal(m,[0,1.42,1.2],.27,ember,12,true);
  // Broken chains still hang from the grate.
  for(const s of sides)chain(m,[s*.95,1.25,1.0],[s*1.25,-.6,1.15],11,.075,iron,.1);
  // Chimneys stand along his spine.
  for(let i=0;i<5;i++){const x=(i-2)*.62,h=.9+.45*(2-Math.abs(i-2));m.lathe([x,1.85-.12*Math.abs(i-2),-1.25],[[0,.26],[h*.4,.21],[h*.44,.27],[h*.52,.27],[h*.56,.2],[h,.18],[h+.06,.28],[h+.18,.26]],j=>j>5||j===2?copper:soot,STEEL,14)}
 });
 const smoke=[0,1,2,3,4].map(i=>part(body,'Chimney fire',[(i-2)*.62,1.95-.12*Math.abs(i-2)+.9+.45*(2-Math.abs(i-2)),-1.25],m=>flame(m,zero,1.0,.26,i%2?ember:hot)));
 const neck=part(body,'Neck',[0,1.55,.75],m=>{m.lathe([0,.1,-.1],[[-.6,.85,.75],[.1,.75,.68],[.6,.6,.55]],soot,STEEL,20,0,.4);for(let i=0;i<4;i++)band(m,[0,-.3+.25*i,-.1],.87-.06*i,i%2?gilt:copper,.05,.78-.05*i)});
 // Fire stands round the head in four rings, behind iron petals.
 const mane=part(neck,'Iron mane',[0,.72,.1],m=>{
  for(const [n,q,l,z,w] of [[24,.5,1.28,-.26,.2],[18,.46,.98,.0,.17]])for(let i=0;i<n;i++){const a=(i+.5*(n===18))*TAU/n,u=[sin(a),cos(a)],e=l+.14*(i%2);vane(m,[u[0]*q,u[1]*q,z+.12],[u[0]*e,u[1]*e,z-.1],w,[0,0,1],[soot,i%2?rust:copper,gilt],[0,0,.12],i%2?gilt:false,ENAMEL)}
  wire(m,line(48,u=>[.66*sin(u*TAU),.66*cos(u*TAU),.16]),.055,gilt);for(let i=0;i<24;i++){const a=(i+.5)*TAU/24;m.oval([.66*sin(a),.66*cos(a),.19],[.05,.05,.045],i%2?gilt:ember,i%2?METAL:GLOW,7,5)}
 });
 const tongues=[];for(const [n,q,h,z,c] of [[20,1.08,1.55,-.36,'d93a14'],[18,.96,1.15,-.2,hot],[16,.82,.82,-.02,ember],[14,.7,.5,.12,fire]])for(let i=0;i<n;i++){const a=(i+.5*(n%4>0))*TAU/n,big=h*(.85+.3*((i*.618)%1)),o=part(mane,'Mane flame',[q*sin(a),q*cos(a),z],m=>{m.lathe(zero,[[0,big*.1],[big*.18,big*.16],[big*.45,big*.115,big*.08,big*.06],[big*.74,big*.05,big*.04,-big*.05],[big,.003,.003,big*.05]],c,GLOW,8);if(c!==fire)m.lathe([0,.02,big*.06],[[0,big*.05],[big*.2,big*.085],[big*.55,.003,.003,big*.05]],c===hot?fire:ember,GLOW,6)});o.userData.a=a;tongues.push(o)}
 const head=part(neck,'Lion face',[0,.72,.42],m=>{
  // Broad skull, long muzzle, and a brow that never unclenches.
  m.oval([0,.1,0],[.66,.56,.6],'9a5a2c',METAL,24,15);m.tube([[0,-.02,.3],[0,-.04,.66],[0,-.03,1.02]],[.42,.36,.27],bronze,METAL,16,true);
  m.tube([[0,.6,.3],[0,.42,.58],[0,.24,.86],[0,.13,1.16]],[.17,.13,.14,.17],gold,METAL,13,true);
  m.panel([[-.24,.17,1.26],[.24,.17,1.26],[.13,.0,1.34],[0,-.05,1.36],[-.13,.0,1.34]].reverse(),night,ENAMEL,.09,soot);m.tube([[0,-.04,1.33],[0,-.16,1.28]],.024,night,ENAMEL,5);
  for(const s of sides){
   m.tube([[s*.05,.26,.72],[s*.22,.42,.64],[s*.46,.55,.42],[s*.66,.6,.12]],[.1,.14,.13,.03],gold,METAL,13,true);vane(m,[s*.42,.55,.44],[s*.98,.86,.1],.15,[0,.3,1],[copper,gold,gilt],[0,.06,0],gilt);
   // Slanted eyes, banked low.
   m.tube([[s*.13,.16,.68],[s*.28,.24,.63],[s*.48,.36,.46]],[.05,.115,.03],night,ENAMEL,11,true);m.tube([[s*.15,.17,.735],[s*.28,.235,.715],[s*.44,.325,.56]],[.02,.066,.01],hot,GLOW,9,true);m.tube([[s*.19,.185,.765],[s*.28,.23,.765],[s*.37,.28,.68]],[.012,.036,.006],'fff0a8',GLOW,7,true);m.oval([s*.275,.23,.795],[.016,.045,.012],night,ENAMEL,6,5);
   m.tube([[s*.14,.1,.76],[s*.34,.12,.66],[s*.56,.22,.4]],[.03,.075,.02],copper,METAL,9,true);
   // Lifted lip, folded nose and the pads his whiskers grow from.
   for(let i=0;i<3;i++)m.tube([[s*.1,.24-.03*i,1.0-.13*i],[s*.24,.17-.02*i,.98-.13*i],[s*.34,.03,.92-.12*i]],[.02,.038,.01],i%2?gold:copper,METAL,7,true);
   m.lathe([s*.2,-.1,1.04],[[-.17,.17,.17],[0,.25,.22],[.15,.15,.15]],pale,METAL,15,0,.7);for(let i=0;i<4;i++)m.oval([s*(.22+.07*(i%2)),-.02-.055*i,1.25],[.017,.017,.012],night,ENAMEL,5,3);for(let i=0;i<4;i++)m.tube([[s*.3,-.02-.06*i,1.12],[s*.66,.04-.12*i,1.1],[s*1.0,.16-.23*i,.86]],[.02,.017,.002],i%2?gilt:'fff0c8',METAL,5);
   // Cheek guards and torn iron ears.
   m.panel([[s*.42,.12,.5],[s*.72,.2,.12],[s*.7,-.3,.1],[s*.44,-.42,.42]][s>0?'reverse':'slice'](),rust,ENAMEL,.08,gilt);scroll(m,[s*.6,-.08,.36],s,.13,gilt,ember);crack(m,[[s*.5,-.1,.52],[s*.6,-.22,.42],[s*.56,-.36,.4]],.03);
   vane(m,[s*.52,.5,-.02],[s*.88,1.0,-.16],.24,[s*.3,.1,1],[soot,copper,gilt],[0,.05,.05],gilt,ENAMEL);m.oval([s*.66,.7,.05],[.08,.14,.04],hot,GLOW,8,6);
   // Horns poured from the same bronze.
   const H=[[s*.34,.56,-.02],[s*.62,.98,-.28],[s*1.02,1.2,-.36],[s*1.32,1.08,-.08],[s*1.4,.92,.3]];m.tube(H,[.19,.17,.135,.085,.006],soot,HORN,12,true);H.slice(0,4).forEach((p,i)=>{const q=[.2,.18,.145,.095][i];m.oval(p,[q,q*.62,q],i%2?gilt:copper,METAL,12,7)});
   m.tube([[s*.21,-.22,1.1],[s*.225,-.42,1.17],[s*.18,-.72,1.1]],[.085,.07,.005],ivory,HORN,11,true);for(let i=0;i<3;i++)m.rod([s*(.29+.02*i),-.22,.92-.17*i],[s*(.29+.02*i),-.4+.03*i,.92-.17*i],.05,.006,ivory,HORN,8);
  }
  for(let i=-2;i<=2;i++)m.rod([i*.066,-.22,1.17-.014*i*i],[i*.066,-.34,1.18-.014*i*i],.03,.01,ivory,HORN,7);
  m.oval([0,-.2,.55],[.3,.12,.42],hot,GLOW,16,9);
  // The smiths’ crown is riveted into the brow.
  for(let i=0;i<7;i++){const a=(i-3)*.32;vane(m,[.5*sin(a),.58,.45*cos(a)-.02],[.64*sin(a),1.02+.2*(i===3)-.05*Math.abs(i-3),.4*cos(a)-.08],.1,[0,0,1],[brass,gold,gilt],zero,gilt);stud(m,[.53*sin(a),.63,.49*cos(a)],.05,.085,ember,true)}
 });
 const jaw=part(head,'Jaw',[0,-.26,.2],m=>{
  m.tube([[-.42,.04,0],[-.36,-.1,.45],[-.2,-.15,.86],[0,-.16,.96],[.2,-.15,.86],[.36,-.1,.45],[.42,.04,0]],[.12,.14,.14,.15,.14,.14,.12],copper,METAL,13,true);m.oval([0,-.12,.45],[.32,.06,.44],hot,GLOW,16,7);
  m.tube([[0,-.05,.1],[0,.0,.45],[0,-.03,.78],[0,-.1,.92]],[.13,.16,.13,.03],'e8483a',CLOTH,12,true);for(const s of sides){m.tube([[s*.2,-.08,.82],[s*.215,.1,.88],[s*.19,.34,.84]],[.075,.06,.005],ivory,HORN,10,true);for(let i=0;i<3;i++)m.rod([s*.31,-.02,.66-.17*i],[s*.31,.13-.02*i,.66-.17*i],.045,.006,ivory,HORN,8)}for(let i=-1;i<=1;i++)m.rod([i*.09,-.04,.93],[i*.09,.07,.94],.03,.008,ivory,HORN,7);
  for(let i=0;i<11;i++){const x=(i-5)*.085;vane(m,[x,-.2,.78-.03*Math.abs(i-5)],[x*1.35,-.72-.09*(5-Math.abs(i-5)),.62],.085,[0,0,1],[soot,i%2?copper:rust,gilt],[0,0,.05],i%2?gilt:false,ENAMEL)}
 });
 const beard=[-2,-1,0,1,2].map(i=>part(jaw,'Beard flame',[i*.13,-.5-.07*(2-Math.abs(i)),.7],m=>{m.lathe(zero,[[-.62,.003,.003,.05],[-.36,.05],[-.1,.085],[0,.05]],i%2?ember:hot,GLOW,7);m.lathe([0,0,.04],[[-.34,.003],[-.1,.045],[0,.02]],fire,GLOW,6)}));
 const tail=[];let last=body;for(let i=0;i<7;i++){last=part(last,'Tail',i?[0,.42,-.04]:[1.5,-.8,-1.9],m=>{m.rod(zero,[0,.42,-.04],.2-.018*i,.18-.018*i,i%2?plate:rust,STEEL,13);m.oval(zero,[.225-.018*i,.13,.225-.018*i],gilt,METAL,13,7);m.rod([0,.18,-.12],[0,.42,-.46+.03*i],.08,.004,copper,METAL,8)});tail.push(last)}
 const brand=part(last,'Tail fire',[0,.42,0],m=>{flame(m,zero,1.35,.38,hot);for(let i=0;i<6;i++){const a=i*TAU/6;vane(m,zero,[.4*sin(a),.5,.4*cos(a)],.15,[sin(a),0,cos(a)],[soot,copper,gilt],zero,gilt)}});
 const arms=sides.map(s=>{
  const upper=part(rig,'Shoulder',zero,m=>{m.lathe(zero,[[-1,.36,.4],[-.62,.46,.5],[-.2,.66,.72],[.14,.6,.62],[.38,.22]],plate,STEEL,20,0,.6);
   for(let t=0;t<3;t++){const y=.2-.27*t,q=.7-.06*t;m.lathe([s*.08,y,0],[[-.2,q,q*1.08],[0,q*.95,q*1.02],[.18,q*.55,q*.6]],t%2?rust:soot,STEEL,20,0,.4);band(m,[s*.08,y-.17,0],q+.015,t%2?copper:gilt,.05,q*1.09);for(let i=0;i<3;i++)m.tube([[s*(.5-.04*t),y,.36-.36*i],[s*(.86-.05*t),y+.2,.4-.4*i],[s*(1.02-.06*t),y+.52,.36-.4*i]],[.13,.1,.005],t%2?gilt:copper,HORN,10,true)}
   rosette(m,[0,-.02,.72],.24,copper,ember,11);crack(m,[[.1,-.55,.5],[-.06,-.68,.47],[.08,-.86,.41]],.045)});
  const lower=part(rig,'Foreleg',zero,m=>{m.lathe(zero,[[-1,.43,.46],[-.7,.35,.38],[-.3,.41,.45],[0,.37,.4]],soot,STEEL,18,0,.5);for(const y of [-.14,-.46,-.82])band(m,[0,y,0],.43,y===-.46?gilt:copper,.05,.47);for(const x of [-.14,.13])crack(m,[[x,-.2,.44],[x+.08,-.36,.445],[x-.03,-.55,.42],[x+.05,-.72,.41]],.04);
   // A shackle, with the links he snapped.
   m.lathe([0,-.86,0],[[-.1,.5,.53],[0,.54,.57],[.1,.5,.53]],iron,STEEL,20);rivets(m,[0,-.86,0],.54,12,.045,gilt,.57);chain(m,[s*.5,-.86,0],[s*.72,-1.3,.12],5,.08,iron,.06)});
  const elbow=part(rig,'Elbow',zero,m=>{m.oval(zero,[.45,.42,.46],copper,METAL,18,11);for(let i=0;i<3;i++)m.rod([0,.1*(i-1),-.25],[s*.06*(i-1),.3*(i-1)+.1,-.95],.15,.004,gilt,METAL,9)});
  const paw=part(rig,'Burning paw',zero,m=>{
   m.lathe([0,.16,.0],[[-.28,.62,.7],[-.06,.7,.8],[.2,.6,.64],[.4,.34,.36]],plate,STEEL,22,0,.6);band(m,[0,.28,-.06],.56,gilt,.055,.62);
   for(let i=0;i<4;i++){const x=(i-1.5)*.33,z=.74-.05*Math.abs(i-1.5);m.oval([x,.04,z],[.21,.22,.3],i%2?copper:rust,METAL,14,9);m.oval([x,.2,z-.04],[.08,.05,.13],hot,GLOW,9,5);m.tube([[x,.08,z+.2],[x*1.05,.18,z+.5],[x*1.08,-.16,z+.82]],[.12,.1,.006],i%2?ivory:gilt,HORN,11,true)}
   m.oval([0,.44,.16],[.24,.1,.26],hot,GLOW,14,8);m.oval([0,.5,.18],[.13,.07,.14],fire,GLOW,11,6)});
  const fires=[0,1,2,3,4].map(i=>part(paw,'Paw fire',[(i-2)*.27,.28,-.2-.12*(i%2)],m=>flame(m,zero,.85,.21,i%2?ember:hot)));
  return {upper,lower,elbow,paw,fires};
 });
 const cinders=motes(r,rig,18,[ember,fire,hot],{wide:3,tall:7,z:-1.6,size:.085});
 const pose=(time,p)=>{
  const c=carriage(rig,p,time,10.5),boss=p.actor==='boss',w=boss?p.wind:.3*p.wind,k=boss?p.push:.35*p.push;
  // Each font that opens takes a third of the mane. Rage lights it again.
  const heat=Math.max(p.rage,1-Math.max(p.lit,p.open))*c.alive;
  body.position.set(0,.35+.05*c.breath+.25*w-.15*k-.35*c.bow,-1.95+.5*k-.2*w-.12*p.hit);body.scale.set(1+.012*c.breath+.03*w,1,1+.018*c.breath+.04*w);body.rotation.set(-.12*w+.15*k-.05*p.hit+.2*c.bow,0,.25*c.bow);
  // He carries his head low and swings it toward whatever he hunts.
  neck.rotation.set(.1-.42*w+.36*k-.16*p.hit-.24*c.settle+.75*c.bow,.1*sin(time*.55)+(p.actor==='left'?-.25:p.actor==='right'?.25:0)*p.push,.04*sin(time*.8));neck.position.z=.75+.35*k;
  head.rotation.set(.04-.16*w+.06*k,.06*sin(time*.7),.05*sin(time*.5)+.12*p.hit);
  jaw.rotation.x=.24+.2*w+.52*k+.5*c.settle+.4*p.shock+.04*c.breath;
  neck.scale.setScalar(1.42);mane.rotation.z=.04*sin(time*.6)+.12*p.shock;mane.scale.setScalar(1+.07*w+.12*k+.1*p.shock);
  tongues.forEach((o,i)=>{const h=Math.max(.001,heat*(.82+.2*sin(time*7+i*1.7)+.12*sin(time*12.7+i*2.9)+.45*w+.35*k));o.rotation.z=-o.userData.a+.16*sin(time*4.3+i*1.3);o.scale.set(.7*heat+.3*h,h,.7*heat+.3*h)});
  tail.forEach((o,i)=>o.rotation.set(i===0?-.55:.2+.09*sin(time*1.7-i*.6),0,(i===0?-.75:.06)+.16*sin(time*1.4-i*.7)));flicker([brand,...smoke],time,c.alive*(.35+.65*heat+.3*k));flicker(beard,time+2,c.alive*(.3+.7*heat+.4*k));cinders(time,c.alive*(.3+.7*heat),w+p.shock);
  arms.forEach((o,i)=>{const s=sides[i],id=i?'right':'left',gone=p.broken[id];
   const q=handOn(p,id,shift(rest[id],s*.12,.1,.05),{height:2.9}),a=[s*1.72,1.85+.05*c.breath+.2*w-.3*c.bow,-1.35+.35*k];
   reach(o.upper,o.lower,o.elbow,a,shift(q,0,.4,-.1),shift(lerp(a,q,.5),s*1.1,.3,-2),1.25,1.25);
   for(const x of [o.lower,o.elbow,o.paw])x.visible=gone<.97;o.lower.scale.x=o.lower.scale.z=Math.max(.01,1-gone);
   o.paw.position.set(...q);o.paw.scale.setScalar(Math.max(.01,1-.8*gone));o.paw.rotation.set(p.actor===id?-1.1*p.wind+.2*p.push:0,s*-.08,s*.4*gone+.2*p.hurt[id]);flicker(o.fires,time+i,(1-gone)*(.5+.5*heat)*c.alive*(1+(p.actor===id?.8*p.wind:0)))});
 };
 return {root:r.root,rig,pose,anchors:{boss:[neck,[0,.1,.9]],head:[head,[0,-.05,1.1]],left:[arms[0].paw,[0,.2,.4]],right:[arms[1].paw,[0,.2,.4]]}};
}
