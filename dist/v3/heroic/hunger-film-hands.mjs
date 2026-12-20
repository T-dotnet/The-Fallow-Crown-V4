// Oran changes his grip for this exchange. Keep his existing articulated
// pauldrons and vambraces down to the cuff. The key-bearing fists stay in
// the rig, hidden, so the main scene still owns their geometry.
import {Euler,Quaternion,Vector3} from '../../shrine/vendor/three.module.min.js';
import {group,shift,METAL,GLOW,LEATHER,STEEL} from '../../shrine/forge.mjs';
import {cast,leaf,brass,saffron,pale,stone} from '../../lantern/crown-work.mjs';

const steel='678798',leather='522935',edge='a77a54';
export const vec=a=>new Vector3(...a);
export const orient=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'));
export const point=(node,at=[0,0,0])=>node.localToWorld(vec(at)).toArray();

// Orient two linked bones of arbitrary bind directions. Solve in the
// shoulder parent's space. The wrist keeps its own orientation throughout.
export function reach(upper,elbow,hand,wrist,pole,rotation){
 const dir=vec(wrist).sub(upper.position),a=elbow.position.length(),b=hand.position.length();
 const l=Math.max(Math.abs(a-b)+1e-5,Math.min(dir.length(),a+b-1e-5));
 dir.normalize();
 const bend=vec(pole);
 bend.addScaledVector(dir,-bend.dot(dir)).normalize();
 const d=(l*l+a*a-b*b)/(2*l);
 const mid=dir.clone().multiplyScalar(d).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-d*d)));
 const fore=dir.multiplyScalar(l).sub(mid).normalize();
 upper.quaternion.setFromUnitVectors(elbow.position.clone().normalize(),mid.normalize());
 const joint=new Quaternion().setFromUnitVectors(hand.position.clone().normalize(),fore);
 elbow.quaternion.copy(upper.quaternion).invert().multiply(joint);
 hand.quaternion.copy(joint.invert().multiply(rotation));
}

function glove(m,s){
 m.oval([-s*.029,0,0],[.072,.043,.063],leather,LEATHER,12,7);
 m.oval([-s*.022,-.021,0],[.071,.029,.068],steel,STEEL,10,5);
 for(const d of [-1,1]){
  m.tube([[-s*.073,-.013,d*.047],[-s*.017,-.008,d*.069],[s*.029,-.021,d*.049]],
   [.006,.009,.006],saffron,METAL,5);
 }
 m.tube([[s*.013,0,.052],[-s*.05,.01,.082],[-s*.079,.023,.079],[-s*.094,.03,.066]],
  [.026,.024,.021,.015],leather,LEATHER,8);
 m.rod([-s*.049,.013,.081],[-s*.072,.021,.08],.026,.024,brass,METAL,8);
}
function digit(m,path,band=false){
 const r=[.017,.016,.014,.011];
 m.tube(path,r,leather,LEATHER,9);
 for(let i=0;i<3;i++){
  const a=path[i],b=path[i+1];
  const p=t=>a.map((v,j)=>v+(b[j]-v)*t);
  m.rod(p(.09),p(.81),r[i]+.001,r[i+1]+.001,band?brass:steel,band?METAL:STEEL,8);
  m.rod(p(.23),p(.33),r[i]+.0015,r[i]+.0015,band?leaf:edge,METAL,8);
 }
 m.oval(path[3],[.012,.013,.012],leather,LEATHER,8,5);
}
function grip(m){
 digit(m,[[-.067,.01,.032],[-.117,.027,.039],[-.151,.042,.024],[-.166,.055,.013]],true);
 digit(m,[[-.074,.016,.001],[-.113,.043,-.006],[-.151,.065,-.017],[-.177,.066,-.012]]);
 for(let i=0;i<2;i++){
  const z=-.025-i*.026;
  digit(m,[[-.065,.017,z],[-.109,.011,z],[-.119,.046,z],[-.086,.058,z]]);
 }
 stone(m,[-.112,.024,.057],.011,.013);
}
function extend(m){
 digit(m,[[-.064,.006,.034],[-.109,-.017,.037],[-.138,-.058,.031],[-.158,-.093,.025]],true);
 for(let i=0;i<3;i++){
  const z=.001-i*.025;
  digit(m,[[-.061,.012,z],[-.097,0,z],[-.1,-.027,z],[-.069,-.041,z]]);
 }
}
function palm(m){
 for(let i=0;i<4;i++){
  const z=(i-1.42)*.027,h=.017*i,w=.181-.012*Math.abs(i-1);
  digit(m,[[.064,.003,z],[.112,.009,z*1.04],[w-.022,.022+h*.21,z*1.15],[w,.038+h*.31,z*1.2]],i===2);
 }
 for(let i=0;i<3;i++){
  const x=.017+i*.015;
  m.tube([[x,.038,-.023],[x+.009,.043,0],[x-.004,.034,.029]],[.0014,.002,.001],edge,LEATHER,4);
 }
}

export function hands(body,paint){
 const pinch=[-.172,.089,0],finger=[-.158,-.106,.025],centre=[.05,.041,.002];
 function fit(s){
  const key=body.getObjectByName(s===1?'Master key':'Granary keys'),original=key.parent;
  original.visible=false;
  const elbow=original.parent,upper=elbow.parent,hand=group(elbow,original.position.toArray());
  cast(hand,paint,'Oran · signet and glove',m=>glove(m,s));
  const closed=s===1&&cast(hand,paint,'Oran · holding the grain',grip);
  const open=cast(hand,paint,s===1?'Oran · two knocks':'Oran · an empty palm',s===1?extend:palm);
  function pose(at,rotation,knock=false){
   const tip=s===1?knock?finger:pinch:centre;
   const wrist=vec(at).sub(vec(tip).applyQuaternion(rotation));
   reach(upper,elbow,hand,wrist.toArray(),[s*.48,-1,.16],rotation);
   if(closed){closed.visible=!knock;open.visible=knock}
   return point(hand,tip);
  }
  return pose;
 }
 return {right:fit(1),left:fit(-1)};
}

// A plump, grooved wheat berry with the beard of the husk still attached.
// The seam remains dark even when the bevel catches the sun.
export function kernel(torso,paint){
 return cast(torso,paint,'The last grain of the first harvest',m=>{
  const shell=[[-.034,.001,.001],[-.029,.01,.009],[-.018,.016,.012],
   [-.002,.018,.014],[.014,.016,.011],[.026,.009,.008],[.033,.001,.001]];
  m.lathe([0,0,0],shell,i=>[brass,saffron,'e98622',saffron,leaf,pale][i],METAL,12);
  for(const d of [-1,1]){
   const line=shell.map(([y,,r])=>[.0035*Math.sin(79*y),y,(r+.001)*d]);
   m.tube(line,[.0004,.0016,.0023,.0027,.002,.0012,.0002],'a34518',LEATHER,5);
   m.tube(line.map(p=>shift(p,.003,0,0)),[.0001,.001,.0016,.0016,.0013,.0009,.0001],'ffed82',GLOW,5);
   m.tube([[d*.016,-.009,0],[d*.013,.019,.001],[d*.003,.036,.002],[d*.007,.052,.003]],
    [.0022,.0027,.0013,.0003],leaf,METAL,5);
  }
 });
}
