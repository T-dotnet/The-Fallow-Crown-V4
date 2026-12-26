// The Gullet Lily. The corolla faces local +Z. Each whorl has its own hinge
// so the fangs meet over the throat while the outer petals are still open.
import {PI,TAU,sin,cos,shift,arc,lerp,rng,zero,blend,smooth,WOOD,LEAF,GLAZE,GLOW,gilt} from '../../shrine/forge.mjs';
import {figure} from '../../lantern/foes-work.mjs';
import {finish} from '../../dungeon/bodies/craft.mjs';
import {sheet} from './works.mjs';

const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const polar=(a,r,z)=>[r*sin(a),r*cos(a),z];
const cream='ffe0a2',wine='720c2b';

// Mottled lily tepals with a pleated edge, raised midrib and recurved tip.
export function petals(m,r,inner){
 const count=inner?7:9;
 for(let i=0;i<count;i++){
  const a=(i+(inner?.45:0))*TAU/count+r(-.07,.07),length=(inner?1.33:2)*r(.88,1.06);
  const curl=r(.33,.68),sweep=r(-.19,.19),col=r.pick(inner?['fa402e','ed2633','e94228']:['bc1333','9c153c','d2222e']);
  const at=(u,v)=>{
   const w=2*u-1,k=sin(PI*v),delta=w*(.11+.33*k**.71)*(1-.98*v**6);
   const d=.58+length*(v+.084*sin(PI*v))-.21*w*w*k;
   const z=(inner?.16:-.09)+curl*sin(PI*v)-.56*v**4+.17*w*w*k+.09*sin(w*7+i+10*v)*w*w+.05*cos(w*6)*k;
   return polar(a+delta+sweep*v*v,d,z);
  };
  const dye=(u,v)=>{
   const edge=Math.abs(2*u-1);
   const red=blend(wine,col,smooth(.04,.54,v)+.09*sin(u*31+i));
   const rim=smooth(.82,1,v+.09*edge+.051*sin(17*u+i));
   return blend(red,cream,Math.max(rim,edge>.93?.47:0));
  };
  sheet(m,at,dye,14,22,LEAF,true);
  const vein=(u,t)=>shift(at(u,t),0,0,.021);
  for(const u of [.16,.33,.5,.67,.84]){
   const line=samples(12,t=>vein(u+(.5-u)*.25*sin(PI*t),.08+.85*t));
   m.tube(line,samples(12,t=>(u===.5?.017:.008)*(1-.89*t)),u===.5?'ffa459':'ff6852',LEAF,4);
  }
  for(let j=0;j<36;j++){
   const t=r(.3,.96),u=r(.08,.92),w=r(.009,.032);
   m.oval(vein(u,t),[w,w*1.25,w*.69],t>.81?wine:j%3?cream:'ff942d',GLAZE,5,3);
  }
  if(inner){
   const line=samples(10,t=>polar(a+.39+.14*t,.72+.71*t,.26+.66*t+.15*sin(t*PI)));
   m.tube(line,.016,'ff991b',GLAZE,6);
   m.oval(line.at(-1),[.058,.087,.064],'ffbd24',GLOW,8,6);
  }
 }
}

export function throat(m,r){
 // The ridges spiral back into a dark hollow. Bright curved teeth are
 // rooted in individual fleshy lobes, staggered like a lamprey's.
 const funnel=(u,v)=>polar(TAU*u+.38*v,.055+.81*v,.68*v**1.3+.045*cos(24*TAU*u)*v);
 sheet(m,funnel,(u,v)=>blend('180d21',sin(24*TAU*u)>0?'75102d':'3c0e26',v),96,15,GLAZE,true);
 m.oval([0,0,-.27],[.95,.95,.41],'300e20',LEAF,36,16);
 for(let i=0;i<24;i++){
  const a=i*TAU/24,h=r(.87,1.08);
  const p=polar(a,.887,.49);
  m.oval(p,[.178,.169,.237],i%2?'ac2439':'8c173a',GLAZE,9,7);
  const tooth=samples(10,t=>polar(a+.17*t*t,.824-(i%2?.32:.49)*t**1.6*h,.64+.44*h*t-.26*t**3));
  const widths=samples(10,t=>.112*(1-.98*t));
  m.tube(tooth,widths,i%2?'f6bd77':'fff0c1',GLAZE,9,true);
  const lip=samples(9,t=>polar(a+.13*cos(t*PI),.825+.09*sin(t*PI),.675));
  m.tube(lip,.029,'ff7652',LEAF,5);
  const inner=samples(7,t=>polar(a+.11-.1*t,.533-.197*t*t,.39+.187*t));
  m.tube(inner,samples(7,t=>.059*(1-t*.95)),'c6694a',GLAZE,6,true);
 }
}

// The two leaf blades grow from the same crown. Each saw tooth extends
// past the edge along a lateral vein of the blade.
export function sickle(m,side){
 const at=(u,t)=>{
  const w=2*u-1,k=sin(PI*t),d=.57*k**.68*w;
  return [side*(.26+3.98*t+.13*k),.08+1.29*k+.11*t+.84*d-.17*w*w*k,.18+1.13*t*t-.55*d+.09*cos(w*4)*k];
 };
 sheet(m,at,(u,v)=>blend('124133','8fba31',.27+.4*v+.2*sin(38*v+Math.abs(2*u-1)*3)+.1*cos(24*u)),12,28,LEAF,true);
 m.tube(samples(24,t=>at(.5,t)),samples(24,t=>.14*(1-t)**2+.016),'b5c639',LEAF,7);
 for(const edge of [0,1]){
  const line=samples(24,t=>at(edge,t));
  m.tube(line,.021,'ffc244',GLAZE,5);
  for(let i=0;i<9;i++){
   const t=.17+.086*i,tip=shift(at(edge,t+.068),side*.208,(edge?1:-1)*.26,(edge?-1:1)*.165);
   const a=at(edge,t),b=at(edge,t+.082);
   m.tri(a,b,tip,'a6b831',LEAF);m.tri(tip,b,a,'6a8f31',LEAF);
   m.tube([a,tip,b],[.022,.007,.021],gilt,GLAZE,5);
   m.tube(samples(7,k=>shift(at(.5+(edge-.5)*k,t-.071+.105*k),0,.018,.024)),.012,'cee766',LEAF,4);
  }
 }
}

// One erupting root cluster is small enough to read on a single square.
export function briar(m,r){
 for(let i=0;i<4;i++){
  const a=i*TAU/4+r(-.34,.34),h=i===0?1.25:r(.62,1.01);
  const path=samples(16,t=>arc([0,0,0],a+.59*sin(t*PI),.16+.13*sin(PI*t)+.43*t**4,h*(sin(t*2.03)-.09)));
  m.tube(path,samples(16,t=>.121*(1-.97*t**2)),i%2?'85361d':'5b331c',WOOD,8,true);
  m.tube(path.map(p=>arc(p,a+.91,.086)),samples(16,t=>.026*(1-.99*t)),'d26927',LEAF,4);
  for(const j of [3,6,9,12]){
   const p=path[j],q=arc(p,a+(j%2?1:-1)*1.1,.174,.21);
   m.tube([p,shift(lerp(p,q,.5),0,-.041),q],[.076,.046,.002],'ffc16c',GLAZE,6);
  }
 }
 for(let j=0;j<7;j++){
  const a=j*TAU/7;
  m.tube([[0,.018,0],arc([0,.016,0],a+.29,.29),arc([0,.015,0],a,.48)],[.045,.021,.001],'ff671d',GLOW,4);
 }
}

function gulletLily(art){
 const rig=figure(art,'Gullet Lily'),{base,part}=rig,r=rng(268);
 part(base,'Twisting stalk',zero,m=>{
  for(let j=0;j<7;j++){
   const a=j*TAU/7;
   m.tube(samples(18,t=>arc([-.4*sin(t*PI),0,-.61*sin(t*PI)],a+2*t,.26+.64*(1-t)**8,2.33*t)),.172,j%2?'496b21':'294621',LEAF,8);
  }
 });
 const jaw=part(base,'Ring of teeth',[0,2.32,0],m=>throat(m,r));
 const outer=part(base,'Lily petals',zero,m=>petals(m,r,false));
 const inner=part(base,'Stamens',zero,m=>petals(m,r,true));
 rig.pose=({t,wind,push,hit,fall,closed=0})=>{
  const breath=sin(t*1.7),sway=.047*sin(t*.91);
  base.scale.setScalar(1-.99*fall);
  jaw.position.set(sway,2.32+.06*breath+.22*wind-.46*push,.68*push-.24*hit);
  jaw.rotation.set(-.56+.49*push-.16*hit,sway,.05*breath);
  jaw.scale.set(1+.09*wind+.08*closed,(1-.76*push+.13*wind)*(1-.76*closed),1+.1*closed);
  for(const [i,o] of [outer,inner].entries()){
   o.position.copy(jaw.position);
   o.rotation.copy(jaw.rotation);
   o.rotation.z+=(i?1:-1)*(.04*breath+.16*hit);
   const size=1-(i?.4:.17)*push+.055*wind+.025*breath;
   o.scale.set(size,size*(1-(i?.28:.08)*closed),1+push*.45+.24*closed);
  }
 };
 return finish(rig,[jaw,[0,0,.74]],[jaw,.5,.42,1.1]);
}

function leafRig(art,side){
 const rig=figure(art,'Leaf scythe'),{base,part}=rig;
 // Foot and health label sit on the vulnerable joint. The blade turns
 // about the flower's stem, three squares towards the middle.
 const blade=part(base,'Sickle',[-3*side,.4,0],m=>sickle(m,side));
 part(base,'Leaf joint',zero,m=>{
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   m.tube([arc(zero,a,.44,-.03),arc(zero,a+.36,.22,.32),[0,.77,.28],[-side*.29,1.24,.56]],[.076,.123,.084,.05],i%2?'71852e':'31602b',LEAF,7);
  }
 });
 rig.pose=({t,wind,push,hit,fall})=>{
  blade.rotation.set(.08*sin(t*1.93),side*(.18*wind-.96*push),side*(.04*sin(t*1.25)+.24*wind-.21*push+.12*hit));
  blade.scale.set(1+.36*push,1,1);
  base.scale.setScalar(1-.99*fall);
 };
 return finish(rig,[blade,[side*4,.15,1.32]],[base,1.4,0,1]);
}

export const lilyBodies={gulletLily,westLeaf:art=>leafRig(art,-1),eastLeaf:art=>leafRig(art,1)};
