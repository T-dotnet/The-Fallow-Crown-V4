// The Sunken Choir. All poses are sampled from the encounter clock, so a
// camera cut, fast playback or a scrub through an attack gives the same pose.
import * as T from '../shrine/vendor/three.module.min.js';
import {bells} from './board.mjs';
import {group,clamp,smooth,mix,TAU,PI,sin,cos} from '../shrine/forge.mjs';
import {build,hand,boot,greave,thigh,sleeve,cuff,sides} from './foes-craft.mjs';
import {casque,hood,cuirass,apron,flank,mantle} from './foes-vestments.mjs';
import {reliquary,seal,setIcon,glaive,bow,arrow,quiver} from './foes-arms.mjs';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const down=V(0,-1),up=V(0,1),forward=V(0,0,1);
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const swing=(t,at,speed=32,decay=7)=>{const u=Math.max(t-at,0);return sin(u*speed)*Math.exp(-u*decay)*(1-smooth(.79,1,t))};
const relative=(p,root)=>p.clone().sub(root.position).applyQuaternion(root.quaternion.clone().invert());
const absolute=(p,root)=>p.clone().applyQuaternion(root.quaternion).add(root.position);
const edge=(g,p,q)=>{g.position.copy(p);g.quaternion.copy(q)};
// Support distance along the floor normal. Compute it from the real
// bevels, especially on the spear point, shield boss and curved bow.
function floor(mesh,q,origin,clearance=0){
 const u=up.clone().applyQuaternion(q.clone().invert());
 const pos=mesh.geometry.attributes.position.array;
 let y=0;
 for(let j=0;j<pos.length;j+=3)y=Math.min(y,pos[j]*u.x+pos[j+1]*u.y*mesh.scale.y+pos[j+2]*u.z);
 origin.y=Math.max(origin.y,clearance-y);
}
function settle(mesh,body){
 const axis=up.clone().applyQuaternion(body.quaternion.clone().invert());
 const local=V(0,-100,0);
 floor(mesh,body.quaternion.clone().multiply(mesh.quaternion),local,.003);
 const delta=local.y-body.position.y-axis.dot(mesh.position);
 if(delta>0)mesh.position.addScaledVector(axis,delta);
}

function chain(parent,origin,a,b){
 const top=group(parent,origin),middle=group(top,[0,-a,0]),end=group(middle,[0,-b,0]);
 return {top,middle,end,a,b};
}
// Analytic two-link IK, constrained to the manufactured length of each
// segment. Pole vectors set the direction of the elbow and kneecap.
function solve(chain,goal,pole,orientation){
 const {a,b,top,middle,end}=chain;
 const axis=goal.clone().sub(top.position);
 const L=clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001);
 if(axis.lengthSq()<1e-8)axis.set(0,-1,0);else axis.normalize();
 pole.addScaledVector(axis,-pole.dot(axis));
 if(pole.lengthSq()<1e-8)pole.set(1,0,0).addScaledVector(axis,-axis.x);
 const f=(L*L+a*a-b*b)/(2*L);
 const bend=axis.clone().multiplyScalar(f).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-f*f)));
 const lower=axis.multiplyScalar(L).sub(bend).normalize();
 const joint=Q().setFromUnitVectors(down,lower);
 top.quaternion.setFromUnitVectors(down,bend.clone().normalize());
 middle.quaternion.copy(top.quaternion).invert().multiply(joint);
 end.quaternion.copy(joint).invert().multiply(orientation);
 return bend.addScaledVector(lower,b).add(top.position);
}
function equip(art,rig,archer){
 const body=group(rig),head=group(body,[0,.594,.016]);
 build(body,art,m=>cuirass(m,archer),'Cuirass');
 build(head,art,archer?hood:casque,archer?'Shrike hood':'Visored bell');
 const cloak=group(body,[0,.519,-.133]);
 const fabric=build(cloak,art,m=>mantle(m,archer),'Processional mantle');
 const limbs=sides.map(side=>{
  const leg=chain(rig,[0,0,0],.438,.427);
  build(leg.top,art,m=>thigh(m,archer),'Cuisses');
  build(leg.middle,art,m=>greave(m,archer),'Greaves');
  const foot=build(leg.end,art,m=>boot(m,archer),'Boot');
  const arm=chain(body,[side*.267,.476,.014],.319,.339);
  build(arm.top,art,m=>sleeve(m,side,archer),'Pauldron');
  build(arm.middle,art,m=>cuff(m,side,archer),'Brace');
  build(arm.end,art,m=>hand(m,side,archer),'Gauntlet');
  const panel=build(body,art,m=>apron(m,side,archer),'Split tabard',[side*.07,.038,.157]);
  const tasset=build(body,art,m=>flank(m,side,archer),'Tassets',[side*.18,.026,0]);
  return {leg,arm,foot,panel,tasset,side};
 });
 if(!archer){
  const blade=build(rig,art,glaive,'Twin sun glaive');
  const shield=build(rig,art,reliquary,'The hallowed shield');
  const seals=sides.map((s,i)=>build(shield,art,seal,'Seal '+bells[i],[s*.151,-.518,.252]));
  return {body,head,cloak,limbs,fabric,blade,shield,seals,ready:setIcon(art,shield)};
 }
 const casework=build(body,art,quiver,'Kingfisher quiver',[-.094,.086,-.209]);
 casework.rotation.set(-.3,-.24,.54);
 const stave=build(rig,art,bow,'Yew bow');
 const shaft=build(rig,art,arrow,'Shaft');
 const stringGeo=new T.CylinderGeometry(.0039,.0039,1,4,1,true);
 const stringMat=new T.MeshBasicMaterial({color:0xe9ca89});
 const strings=sides.map(()=>{const s=new T.Mesh(stringGeo,stringMat);rig.add(s);return s});
 return {body,head,cloak,limbs,casework,fabric,stave,shaft,strings,ready:Promise.resolve()};
}
function sample(archer,time,reduced,pose){
 const {action='idle',kind='',dead=false}=pose;
 const clock=reduced?2.45:time;
 const p=clamp(pose.progress??1);
 const t=reduced?1:p;
 const move=action==='move',attack=action==='attack'||action==='spell';
 const cleave=!archer&&attack&&kind==='cleave',slam=!archer&&attack&&!cleave;
 const fire=archer&&attack;
 const fallen=action==='death'?t:dead?1:0;
 const drop=smooth(.03,.46,fallen),fall=smooth(.34,.94,fallen);
 const quiet=1-Math.max(drop,+reduced);
 const breath=.014*sin(clock*1.94)*quiet,wind=.019*sin(clock*2.39)*quiet;
 const step=move?TAU*(pose.travel??(pose.steps??1)*t):0;
 const gait=move?pulse(t,0,.085,.91,1):0;
 const stride=sin(step)*gait;
 const pain=action==='hurt'?pulse(t,0,.15,.23,.95):0;
 const stun=action==='stun'?smooth(0,.18,t)*(1-.26*smooth(.28,.99,t)):0;
 const lift=(cleave||slam)?pulse(t,.02,.322,.337,.465):0;
 const contact=(cleave||slam)?pulse(t,.32,.465,.576,.937):0;
 const smash=(cleave||slam)?swing(t,.455,34,8):0;
 const brace=action==='guard'?pulse(t,0,.147,.647,.965):0;
 const loose=fire?pulse(t,.03,.301,.37,.693):0;
 const pull=fire?pulse(t,.071,.348,.367,.531):0;
 const recoil=fire?swing(t,.37,46,12):0;
 const raised=action==='win'?pulse(t,0,.42,.785,1):0;
 const lean=clamp((pose.height??0)/Math.max(1,pose.distance??1),-.73,.73);
 const hip=V(.019*stride-.034*contact+.041*pain,
  .889+breath-.045*gait*Math.abs(cos(step))-.079*lift-.13*contact+.023*smash-.126*stun-.078*pain-.071*brace-.04*loose,
  .02*stride+.148*contact-.07*lift-.042*pain+.03*loose);
 hip.lerp(V(-.06,.526,-.129),drop).lerp(V(-.028,.255,-.27),fall);
 const yaw=(archer?-.28:.082)+wind+.094*stride+.52*lift-.33*contact-.69*loose+.13*pain-.11*brace;
 const tilt=(archer?.108:.038)+.097*gait+.059*lift+.316*contact-.116*smash-.29*pain+.51*stun+.112*brace-.141*raised;
 const torso=Q(tilt,yaw,.02*stride-.144*lift+.079*smash-.13*pain+.032*loose);
 torso.slerp(Q(.321,.055,-.125),drop).slerp(Q(-1.355,.015,.057),fall);
 const face=Q(.044+breath+.053*Math.sin(clock*1.2)*quiet+.44*stun-.19*pain+.12*lift-.20*contact-.12*raised-lean*loose,
  -.64*yaw+wind*3+.07*stun+.08*contact,.067*wind+.095*pain-.052*stun);
 face.slerp(Q(.32,-.22,.11),drop).slerp(Q(.301,-.47,.112),fall);
 return {hip,torso,face,clock,wind,breath,step,gait,stride,pain,stun,lift,contact,smash,brace,loose,pull,recoil,
  raised,fall,drop,fallen,cleave,slam,fire,lean,t};
}
function legsAndCloth(a,k){
 const {hip,torso,face,clock,wind,gait,step,stride,lift,contact,smash,drop,fall,pain,stun}=k;
 edge(a.body,hip,torso);a.head.quaternion.copy(face);
 const trail=(a.casework?.115:.22)+wind+.32*gait+.27*lift+.306*contact+.059*smash+.09*drop-.46*stun;
 a.cloak.rotation.set(trail,.111+wind*3+stride*.105,-.019+wind*2);
 a.cloak.position.set(0,.519,-.133);
 const fabric=a.fabric,geo=fabric.geometry.attributes.position;
 // Project the hem onto the stone as the upper body sinks to its knees.
 // Each frame starts from the original mesh to permit backwards seeks.
 if(!a.fold)a.fold=geo.array.slice();
 if(drop||stun||lift||contact||pain||k.brace||a.flex){
  const u=up.clone().applyQuaternion(a.body.quaternion.clone().multiply(a.cloak.quaternion).invert());
  const y=absolute(a.cloak.position,a.body).y;
  let changed=false;
  for(let i=0;i<geo.count;i++){
   const j=i*3,x=a.fold[j],z=a.fold[j+2],h=a.fold[j+1];
   const diff=Math.max(0,.008-y-u.x*x-u.y*h-u.z*z);
   geo.setXYZ(i,x+u.x*diff,h+u.y*diff,z+u.z*diff);
   if(diff)changed=true;
  }
  geo.needsUpdate=changed||a.flex;a.flex=changed;
 }
 if(a.casework){
  a.casework.position.set(-.094,.086,-.331-.125*gait);
  a.casework.rotation.set(-.184+fall*.39,-.24,.54+fall*.2);
  if(drop)settle(a.casework,a.body);
 }
 for(const {leg,foot,panel,tasset,side} of a.limbs){
  const lead=side>0?1:0;
  leg.top.position.copy(hip).add(V(side*.132,0,.008));
  const swing=side*stride,support=gait*Math.max(0,side*cos(step));
  const kick=lead*contact-(1-lead)*lift;
  const ankle=V(side*((a.shield?.315:.289)-.062*gait),.093+.154*support,.131*side+.237*swing+.118*kick);
  ankle.lerp(V(side*.263,.101,side>0?.258:-.42),drop).lerp(V(.271*side,.093,.436+.055*side),fall);
  const target=Q(-.13*support,.29*side-.146*gait*side,side*.02*support).slerp(Q(-1.02,side*.34,-.13*side),fall);
  if(support||fall)floor(foot,target,ankle);
  solve(leg,ankle,V(side*.38,.085,1),target);
  panel.rotation.set(-.203-.335*(contact+stun)-.253*(gait+swing)-.468*drop+.498*fall,.135*side+wind,-side*(.064+.019*stride));
  panel.position.set(side*.07,.038,.157);if(drop)settle(panel,a.body);
  tasset.rotation.set(-.12-.212*(contact+stun)-.16*(gait+swing)-.53*drop,.166*side+.234*stride,side*(.163+.05*pain));
 }
}
function arm(a,side,p,q,pole){
 const b=a.body;
 const end=solve(a.limbs[side===-1?0:1].arm,relative(p,b),pole,b.quaternion.clone().invert().multiply(q));
 return absolute(end,b);
}
function knight(a,k){
 const {hip,torso,stride,wind,breath,pain,stun,lift,contact,smash,brace,raised,drop,fall,cleave,t,lean}=k;
 const sweep=cleave?pulse(t,.315,.571,.639,.97):0;
 const left=V(.463-.277*brace+.103*contact,.11+breath+.188*brace+.133*lift+.067*stun+.045*stride,
  .391+.102*brace-.176*contact+.046*stride-.395*sweep);
 // Swing wide of the cuirass on the upswing. Draw the shield behind the
 // left hip at the end of a cleave so the glaive clears the painted face.
 const right=V(-.529-(cleave?.306:.166)*lift-.027*brace+.107*contact-.117*pain,
  .078+.527*lift+.111*contact+breath-.052*stride+.079*raised,
  .194+.219*contact+.113*brace-.052*stride-(cleave?.269:.141)*lift);
 const targetL=absolute(left,a.body).lerp(V(.459,.769,.377),drop).lerp(V(.53,.139,-.493),fall);
 const targetR=absolute(right,a.body).lerp(V(-.546,.646,.247),drop).lerp(V(-.471,.139,-.482),fall);
 const shield=Q(-.061+.093*brace-.155*contact-.27*stun-.075*pain,.286-.397*brace+.511*contact+.121*stride+wind,.081+.167*stun-.141*smash+.043*stride);
 shield.slerp(Q(-.44,.58,.22),drop).slerp(Q(-PI*.5,.31,0),fall);
 const blade=Q(-.777-.043*stride-.04*wind-(cleave?1.06:2.186)*lift-(cleave?.609:.083)*contact+.159*smash-.26*stun-1.33*raised-(cleave?lean*.47*contact:0),
  -.121-(cleave?.155:.062)*lift+(cleave?2.36*sweep-.81*contact:.246*contact),-.329+(cleave?.25:.716)*contact+.252*lift+.228*pain);
 blade.slerp(Q(-1.32,-.39,-.179),drop).slerp(Q(-PI*.5,.164,0),fall);
 if(stun||drop)floor(a.shield,shield,targetL,.007);
 const shieldPos=arm(a,1,targetL,shield,V(1,-.83,-.27));
 const bladePos=arm(a,-1,targetR,blade,V(-1,-.685,-.39));
 // Release the weapons as the body topples. Keep the point from passing
 // through the court when the Knight strikes from a stair.
 const release=smooth(.035,.55,fall);
 const shieldRest=V(.826,.084,-.539);
 const bladeRest=V(-.816,.073,-.026);
 shieldPos.lerp(shieldRest,release);bladePos.lerp(bladeRest,release);
 if(drop||stun)floor(a.shield,shield,shieldPos,.007);
 if(drop)floor(a.blade,blade,bladePos,.013);
 else {
  const tip=V(0,-1.273,0).applyQuaternion(blade);
  if(tip.y+bladePos.y<.02){
   const axis=tip.clone().cross(up).normalize();
   const turn=Math.acos(clamp((bladePos.y-.02)/1.273,-1,1))-Math.acos(clamp(-tip.y/1.273,-1,1));
   const before=blade.clone();
   blade.premultiply(Q().setFromAxisAngle(axis,turn));
   a.limbs[0].arm.end.quaternion.multiply(before.invert().multiply(blade));
  }
 }
 edge(a.shield,shieldPos,shield);edge(a.blade,bladePos,blade);
}
function archer(a,k){
 const {clock,wind,stride,breath,loose,pull,recoil,pain,stun,drop,fall,raised,lean,t,fire}=k;
 const left=V(.506,.246+.027*stride+breath-.104*stun,.305-.053*stride);
 const right=V(-.025,.283-.033*stride+breath,.307+.047*stride);
 const aimY=1.48+lean*.32;
 const targetL=absolute(left,a.body).lerp(V(.039,aimY+.078+.068*recoil,.736),loose)
  .lerp(V(.446,.529,.249),drop).lerp(V(.55,.126,-.448),fall);
 const targetR=absolute(right,a.body).lerp(V(-.083,.076+aimY,.137),pull)
  .lerp(V(-.34,.563,.257),drop).lerp(V(-.492,.143,-.402),fall);
 const bowPos=arm(a,1,targetL,Q(),V(.06,-1,-.24));
 const nock=arm(a,-1,targetR,Q(),V(-1,.31,-.27));
 const axis=bowPos.clone().sub(nock);
 const d=axis.length(),draw=axis.normalize();
 const direction=Q().setFromUnitVectors(forward,draw);
 direction.multiply(Q(0,0,-.26*(1-loose)-.11*recoil+.037*stride));
 const release=fire?pulse(t,.366,.435,.832,.963):0;
 const rest=smooth(.05,.81,fall);
 direction.slerp(Q(-.32,.68,.67),drop).slerp(Q(0,.419,-1.41),fall);
 a.limbs[1].arm.end.quaternion.multiply(direction.clone().slerp(Q(),rest));
 bowPos.lerp(V(.706,.087,-.227),rest);

 const drawLength=mix(d,.229,release);
 a.stave.scale.y=clamp(Math.sqrt(Math.max(.172,.332-(drawLength-.115)**2))/.548,.73,1);
 if(drop)floor(a.stave,direction,bowPos,.016);
 edge(a.stave,bowPos,direction);
 const stringPoint=bowPos.clone().sub(draw.clone().multiplyScalar(drawLength));
 if(drop>0)stringPoint.lerp(V(0,0,-.222).applyQuaternion(direction).add(bowPos),drop);
 for(let i=0;i<2;i++){
  const p=V(0,.548*sides[i]*a.stave.scale.y,-.106).applyQuaternion(direction).add(bowPos);
  const edge=a.strings[i];
  edge.position.copy(p).lerp(stringPoint,.5);
  edge.scale.y=p.distanceTo(stringPoint);
  edge.quaternion.setFromUnitVectors(up,stringPoint.clone().sub(p).normalize());
 }
 a.shaft.visible=!(fire&&t>=.371&&t<.95)&&drop<.13;
 edge(a.shaft,nock,Q().setFromUnitVectors(forward,draw));
}
export function enemy(art,kind){
 if(!['knight','cantor'].includes(kind))throw new Error('Unknown Choir foe '+kind);
 const small=kind==='cantor';
 const root=group(),rig=group(root);
 root.name=small?'Red Cantor':'Choir Knight';
 rig.scale.setScalar(small?.704:1);
 const a=equip(art,rig,small);
 const actor={root,rig,...a};
 actor.tick=(time=0,reduce=false,pose={})=>{
  const k=sample(small,time+(actor.id==='west'?1.47:actor.id==='east'?3.796:0),reduce,pose??{});
  legsAndCloth(a,k);
  if(small)archer(a,k);
  else{
   knight(a,k);
   for(const [i,disk] of a.seals.entries()){
    const broken=pose?.bells?.includes(bells[i]);
    disk.visible=!broken;
   }
  }
 };
 actor.tick(0);
 return actor;
}
