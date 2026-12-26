// The drowned bells, iron beetles and walking towers turn up again
// above ground as siege engines. Only their original sockets are used.
import {Matrix4,Quaternion,Vector3} from '../../../shrine/vendor/three.module.min.js';
import {PI,zero,sin,cos,mix,clamp,smooth,shift,lerp,gold,gilt,brass,METAL,HORN,STEEL,GLOW} from '../../../shrine/forge.mjs';
import {remake,engrave} from '../../../v2/glassfen/foes-craft.mjs';
import {hinge,link} from '../../../lantern/foes-work.mjs';
import {trot} from '../realm/footfalls.mjs';

const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const dark='172537',iron='445469',copper='bd572d',bellMetal='33706a',ivory='ffe0a4';

// Cast a short upper arm and a long, tapered tip on the two meshes
// formerly used for the rigid leg and its decoration. Both point down
// their local Y axis. The flanges and thorns turn with the links.
function joint(leg,bell){
 const shin=leg.getObjectByName(leg.name+' finery'),side=Math.sign(leg.position.x);
 const upper=bell?.342:.263,lower=bell?.649:.546;
 const armour=bell?bellMetal:iron,lining=bell?'74352d':dark;
 const row=Math.sign(leg.position.z),hip=leg.position.clone();
 leg.parent.add(shin);
 shin.name=bell?'Bronze talon':'Forged claw';
 remake(leg,m=>{
  m.rod(zero,[0,-upper,0],.066,.047,lining,STEEL,9);
  m.lathe(zero,[[-.85*upper,.047],[-.72*upper,.067],[-.68*upper,.073],
   [-.42*upper,.076],[-.35*upper,.071],[-.11*upper,.083],[.015,.058]],
   i=>i===1||i===3?gold:i===2?armour:lining,METAL,10);
  m.oval([0,-upper,0],[.073,.07,.073],bell?brass:copper,METAL,10,5);
  for(const k of [-1,1]){
   m.rod([0,-upper,k*.055],[0,-upper,k*.078],.046,.031,gilt,METAL,7);
   m.oval([0,-upper,k*.08],[.022,.022,.012],bell?'70e5ce':'ffa626',GLOW,7,4);
  }
 });
 remake(shin,m=>{
  const heel=[0,-lower,0];
  m.lathe(zero,[[-lower,.002],[-lower*.91,.019],[-lower*.76,.033],[-lower*.54,.039],
   [-lower*.37,.052],[-lower*.18,.063],[-lower*.159,.069],[-lower*.127,.069],
   [-lower*.105,.057],[.002,.053]],i=>i<2?dark:i===2||i===6?gold:i===4?lining:armour,STEEL,10,0,.82);
  const point=(u,x,z=0)=>shift(lerp(zero,heel,u),side*x,0,z);
  for(let i=0;i<3;i++){
   const u=.23+.16*i,x=.057-i*.008;
   m.tube([point(u+.09,x-.02),point(u,x+.008),point(u-.072,x+.053-i*.008)],
    [.026,.024,.001],bell?ivory:brass,bell?HORN:METAL,7);
  }
  m.tube([point(.159,.009,.068),point(.31,.009,.051),point(.61,.008,.037),point(.89,0,.021)],
   [.01,.008,.006,.001],bell?gold:copper,METAL,5);
 });
 return {hip,leg,shin,side,row,upper,lower};
}

// Lift alternating tripods. The rear and front pair on one side share
// their beat with the middle leg across the shell.
function insect(actor,bell){
 const {base,root}=actor;
 const parts=base.children.filter(o=>o.name===(bell?'Crab leg':'Leg')).map(leg=>joint(leg,bell));
 const trunk=base.getObjectByName(bell?'Bell':'Carapace');
 const head=base.getObjectByName(bell?'Clapper eye':'Anvil head');
 const wings=trunk.children.filter(o=>o.name==='Wing case');
 const local=new Matrix4(),point=new Vector3();
 return (time,state)=>{
  const {fall=0,step,reduce,phase=0}=state;
  const t=reduce?0:state.attack||0,walk=step?.footing;
  const alive=1-smooth(.01,.86,fall),move=reduce?0:(state.move||0)*alive;
  const track=move&&walk?.points?.length>1?trot(step.travel,walk.points.length-1,bell?1.97:2.18,walk,root):null;
  const clock=reduce?0:time+phase;
  const beat=track?PI*track.phase:clock*(bell?11:14);
  const brace=arc(t,.007,.164,.216,.379),release=arc(t,.53,.608,.664,.883);
  const idle=alive*(1-arc(t,.162,.4,.583,.94));
  const swing=reduce?0:idle*sin(clock*(bell?1.87:2.41));
  trunk.position.y+=move*(.036*sin(beat)**2-.015)-.053*brace-.036*release;
  trunk.rotation.z+=move*.061*sin(beat)+idle*(bell?-.071:.037);
  trunk.rotation.y+=idle*(bell?.093:-.058)+.05*move*cos(beat);
  if(bell){
   // Draw back the clapper, then let it swing past the lip and settle.
   head.position.z+=.081*idle-.083*brace+.066*release;
   head.rotation.x+=.17*swing+.19*brace-.29*release;
   head.rotation.y-=.17*idle;
   trunk.rotation.x+=-.088*idle+.091*brace-.097*release;
  }else{
   head.rotation.x+=.147*idle+.146*brace-.191*release;
   head.rotation.y-=.117*idle+.081*move*cos(beat-.42);
   wings.forEach((wing,i)=>{
    const side=i?1:-1;
    wing.rotation.z+=side*(.055*idle+.034*swing+.139*brace+.13*release+.058*move*sin(beat-.35*i));
    wing.rotation.x-=.055*idle;
   });
  }
  base.updateMatrix();actor.body_.updateMatrix();
  local.multiplyMatrices(actor.body_.matrix,base.matrix).invert();
  for(const {hip,leg,shin,side,row,upper,lower} of parts){
   const odd=(side===1)!==!!row;
   const x=side*((bell?.68:.574)+(row?0:.061));
   const z=row*(bell?.427:.449)-.058*side+(row===0?-.043:0);
   const mark=track?.foot(side,!!row,x,z,z,bell?.112:.118);
   const advance=arc(t,odd?.242:.368,odd?.441:.563,odd?.598:.704,odd?.823:.929);
   const off=arc(t,odd?.234:.342,odd?.329:.438,odd?.35:.47,odd?.456:.57);
   const back=arc(t,odd?.59:.693,odd?.69:.79,odd?.72:.81,odd?.834:.936);
   const stride=mark?.lift??(.099*move*Math.max(0,(odd?1:-1)*sin(beat)));
   const y=.003+stride+clamp(mark?.y||0,-.082,.157)+.109*off+.076*back;
   const contact=point.set(mark?.x??x,y,(mark?.z??z)+(bell?.089:.635)*advance).applyMatrix4(local);
   const A=[hip.x,hip.y+trunk.position.y-.42,hip.z];
   const B=contact.toArray();
   if(fall){
    const curl=smooth(.08,.93,fall);
    const end=[side*(bell?.651:.64-.218*smooth(.735,.949,fall)),bell?.035:.731+.129*cos(row*2.5),row*.326];
    for(let j=0;j<3;j++)B[j]=mix(B[j],end[j],curl);
   }
   // Each pivot slides a little along the rim as the shell lunges past
   // its feet. Keep the two cast pieces rigid and the knee bending up,
   // even when the overturned beetle's claws point at the ceiling.
   const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];
   const span=Math.hypot(dx,dy,dz);
   const slip=1-clamp(span,lower-upper+.009,upper+lower-.003)/span;
   for(let j=0;j<3;j++)A[j]=mix(A[j],B[j],slip);
   const knee=hinge(A,B,upper,lower,[-side*dy,side*dx,.084*row]);
   link(leg,A,knee,upper);
   link(shin,knee,B,lower);
  }
 };
}

// The rook marches on four stone piers. Slide the iron ram inside a
// socket in the base of the turret. The gate drops after the charge.
function tower(actor){
 const {base,root}=actor,keep=base.getObjectByName('Tower');
 const gate=keep.getObjectByName('Portcullis'),flag=keep.getObjectByName('Pennant');
 const piers=base.children.filter(o=>o.name==='Pier').map(leg=>{
  const side=Math.sign(leg.position.x),fore=leg.position.z>0;
  engrave(leg,m=>{
   m.lathe(zero,[[-.036,.101],[.018,.102],[.039,.08],[.134,.08],[.141,.088],[.181,.088]],
    j=>j===1||j===3?gold:iron,METAL,9);
   for(const s of [-1,1])m.rod([s*.077,-.29,.075],[s*.077,-.027,.075],.014,.01,gilt,METAL,6);
  });
  return {side,fore,leg};
 });
 const local=new Matrix4(),upright=new Quaternion(),toe=new Vector3();
 return (time,state)=>{
  const {step,fall=0,phase=0,reduce}=state;
  const t=reduce?0:state.attack||0,alive=1-smooth(0,.81,fall);
  const move=reduce?0:(state.move||0)*alive,walk=step?.footing;
  const road=move&&walk?.points?.length>1?trot(step.travel,walk.points.length-1,2.64,walk,root):null;
  const beat=road?PI*road.phase:(time+phase)*9;
  const ready=arc(t,.01,.16,.211,.383),drop=arc(t,.52,.57,.621,.871);
  const watch=(1-arc(t,.199,.399,.56,.91))*alive;
  keep.rotation.y+=-.107*watch+.094*ready-.063*drop;
  keep.rotation.x+=.039*watch+.044*ready+.097*drop;
  keep.position.y+=move*(.039*sin(beat)**2-.02)-.057*ready-.063*drop;
  keep.rotation.z+=.049*move*sin(beat);
  gate.position.y+=.045*watch-.163*drop;
  flag.rotation.z+=-.172*watch+.14*ready+.163*drop;
  flag.rotation.y+=.47*watch+.119*move*sin(beat-.78);
  base.updateMatrix();actor.body_.updateMatrix();
  local.multiplyMatrices(actor.body_.matrix,base.matrix).invert();
  upright.multiplyQuaternions(actor.body_.quaternion,base.quaternion).invert();
  for(const {side,fore,leg} of piers){
   const x=side*.229,z=(fore?.217:-.217)-.039*side;
   const p=road?.foot(side,fore,x,z,z,.109);
   // The four supports lock together for the sliding part of its attack.
   const glide=arc(t,.293,.523,.572,.971);
   const lift=p?.lift??(.092*move*Math.max(0,sin(beat)*side*(fore?1:-1)));
   const y=.003+lift+clamp(p?.y||0,-.078,.106);
   const roll=(p?.toe||0)*.49+fall*(fore?.72:-.47);
   leg.quaternion.copy(upright);
   leg.rotateX(roll);
   toe.set(0,-.31,0).applyQuaternion(leg.quaternion);
   leg.position.set((p?.x??x)+.095*side*fall,y+.14*Math.abs(sin(roll)),
    (p?.z??z)+.594*glide-.14*ready-.31*sin(roll)).applyMatrix4(local).sub(toe);
  }
 };
}

export function engineStride(actor){
 if(actor.type==='winterRook')return tower(actor);
 if(actor.type==='anvilBeetle'||actor.type==='drownedBell')return insect(actor,actor.type==='drownedBell');
}
